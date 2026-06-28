import { getServerSession } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/format';
import { AlertTriangle } from 'lucide-react';

export default async function AdminDashboard({ params: { locale } }: { params: { locale: string } }) {
  const session = await getServerSession(authOptions);
  const t = await getTranslations({ locale });

  if (!session) redirect(`/${locale}/login?next=/${locale}/admin`);
  if ((session.user as any).role !== 'ADMIN') {
    return <div className="container-souq py-20 text-center text-rust">{t('admin.accessDenied')}</div>;
  }

  const [orders, productCount, lowStock] = await Promise.all([
    prisma.order.findMany(),
    prisma.product.count(),
    prisma.product.findMany({ where: { stock: { lt: 6 } }, take: 6 })
  ]);

  const revenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.totalCents, 0);

  return (
    <div className="container-souq py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-bold">{t('admin.title')}</h1>
        <nav className="flex gap-4 text-sm font-semibold">
          <Link href={`/${locale}/admin`} className="underline underline-offset-4">{t('admin.dashboard')}</Link>
          <Link href={`/${locale}/admin/products`} className="hover:underline">{t('admin.products')}</Link>
          <Link href={`/${locale}/admin/orders`} className="hover:underline">{t('admin.orders')}</Link>
        </nav>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-10">
        <div className="border border-line bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-light/50">{t('admin.totalRevenue')}</p>
          <p className="mt-2 font-mono text-2xl font-bold">{formatPrice(revenue, locale)}</p>
        </div>
        <div className="border border-line bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-light/50">{t('admin.totalOrders')}</p>
          <p className="mt-2 font-mono text-2xl font-bold">{orders.length}</p>
        </div>
        <div className="border border-line bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-light/50">{t('admin.totalProducts')}</p>
          <p className="mt-2 font-mono text-2xl font-bold">{productCount}</p>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="border border-rust/40 bg-rust/5 p-5">
          <p className="flex items-center gap-2 font-semibold text-rust mb-3">
            <AlertTriangle size={16} /> {t('admin.lowStockAlert')}
          </p>
          <ul className="text-sm space-y-1">
            {lowStock.map((p) => (
              <li key={p.id} className="flex justify-between">
                <span>{locale === 'ar' ? p.nameAr : p.nameFr}</span>
                <span className="font-mono">{p.stock}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
