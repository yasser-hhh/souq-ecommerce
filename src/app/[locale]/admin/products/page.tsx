import { getServerSession } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminProductsTable from '@/components/AdminProductsTable';

export default async function AdminProductsPage({ params: { locale } }: { params: { locale: string } }) {
  const session = await getServerSession(authOptions);
  const t = await getTranslations({ locale });

  if (!session) redirect(`/${locale}/login?next=/${locale}/admin/products`);
  if ((session.user as any).role !== 'ADMIN') {
    return <div className="container-souq py-20 text-center text-rust">{t('admin.accessDenied')}</div>;
  }

  const [products, categories] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.category.findMany()
  ]);

  return (
    <div className="container-souq py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-bold">{t('admin.products')}</h1>
        <nav className="flex gap-4 text-sm font-semibold">
          <Link href={`/${locale}/admin`} className="hover:underline">{t('admin.dashboard')}</Link>
          <Link href={`/${locale}/admin/products`} className="underline underline-offset-4">{t('admin.products')}</Link>
          <Link href={`/${locale}/admin/orders`} className="hover:underline">{t('admin.orders')}</Link>
        </nav>
      </div>
      <AdminProductsTable initialProducts={products} categories={categories} locale={locale} />
    </div>
  );
}
