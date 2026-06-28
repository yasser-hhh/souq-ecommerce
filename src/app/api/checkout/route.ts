import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { stripe, isStripeConfigured } from '@/lib/stripe';

const schema = z.object({
  locale: z.enum(['ar', 'fr']).default('ar'),
  address: z.object({
    fullName: z.string().min(1),
    phone: z.string().min(1),
    city: z.string().min(1),
    line1: z.string().min(1),
    line2: z.string().optional()
  }),
  items: z
    .array(z.object({ productId: z.string(), quantity: z.number().min(1) }))
    .min(1)
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });

  const userId = (session.user as any).id;
  const { address, items, locale } = parsed.data;

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } }
  });

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || product.stock < item.quantity) {
      return NextResponse.json({ error: 'OUT_OF_STOCK' }, { status: 409 });
    }
  }

  const totalCents = items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId)!;
    return sum + product.priceCents * item.quantity;
  }, 0);

  const savedAddress = await prisma.address.create({
    data: { userId, ...address }
  });

  const order = await prisma.order.create({
    data: {
      userId,
      addressId: savedAddress.id,
      totalCents,
      status: isStripeConfigured ? 'PENDING' : 'PAID',
      items: {
        create: items.map((item) => {
          const product = products.find((p) => p.id === item.productId)!;
          return { productId: item.productId, quantity: item.quantity, priceCents: product.priceCents };
        })
      }
    }
  });

  await Promise.all(
    items.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      })
    )
  );

  if (isStripeConfigured && stripe) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        return {
          quantity: item.quantity,
          price_data: {
            currency: 'mad',
            unit_amount: product.priceCents,
            product_data: { name: locale === 'ar' ? product.nameAr : product.nameFr }
          }
        };
      }),
      success_url: `${siteUrl}/${locale}/checkout/success?order=${order.id}`,
      cancel_url: `${siteUrl}/${locale}/checkout`,
      metadata: { orderId: order.id }
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: checkoutSession.id }
    });

    return NextResponse.json({ orderId: order.id, stripeUrl: checkoutSession.url });
  }

  return NextResponse.json({ orderId: order.id });
}
