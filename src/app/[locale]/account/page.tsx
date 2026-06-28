import { getServerSession } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/format';

export default async function AccountPage({ params: { locale } }: { params: { locale: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect(`/${locale}/login?next=/${locale}/account`);

  const t = await getTranslations({ locale });
  const orders = await prisma.order.findMany({
    where: { userId: (session.user as any).id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="container-souq py-10">
      <h1 className="font-display text-2xl font-bold mb-2">{t('account.title')}</h1>
      <p className="text-ink-light/60 mb-8">{session.user?.name} · {session.user?.email}</p>

      <h2 className="font-semibold mb-4">{t('account.ordersTitle')}</h2>
      {orders.length === 0 ? (
        <p className="text-ink-light/50">{t('account.noOrders')}</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border border-line bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-mono font-bold">#{order.id.slice(-8).toUpperCase()}</span>
                <span className="stamp border-ink text-ink">{t(`order.status.${order.status}`)}</span>
              </div>
              <div className="flex justify-between text-sm text-ink-light/60 mb-3">
                <span>{new Date(order.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-MA' : 'fr-MA')}</span>
                <span className="font-mono font-semibold text-ink">{formatPrice(order.totalCents, locale)}</span>
              </div>
              <ul className="text-sm text-ink-light/70 space-y-1">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity}× {locale === 'ar' ? item.product.nameAr : item.product.nameFr}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
