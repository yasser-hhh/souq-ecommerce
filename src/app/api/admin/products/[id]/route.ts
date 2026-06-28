import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/require-admin';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });

  const data = await req.json();
  const product = await prisma.product.update({
    where: { id: params.id },
    data: {
      slug: data.slug,
      nameAr: data.nameAr,
      nameFr: data.nameFr,
      descriptionAr: data.descriptionAr,
      descriptionFr: data.descriptionFr,
      priceCents: Number(data.priceCents),
      stock: Number(data.stock),
      image: data.image,
      categoryId: data.categoryId
    }
  });

  return NextResponse.json(product);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });

  await prisma.product.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
