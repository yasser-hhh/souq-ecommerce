import { getTranslations } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';

export default async function ProductsPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { category?: string; q?: string };
}) {
  const t = await getTranslations({ locale });
  const categories = await prisma.category.findMany();

  const where: any = {};
  if (searchParams.category) {
    const cat = categories.find((c) => c.slug === searchParams.category);
    if (cat) where.categoryId = cat.id;
  }
  if (searchParams.q) {
    where.OR = [
      { nameAr: { contains: searchParams.q } },
      { nameFr: { contains: searchParams.q } }
    ];
  }

  const products = await prisma.product.findMany({
    where,
    include: { reviews: true },
    orderBy: { createdAt: 'desc' }
  });

  const withRating = products.map((p) => ({
    ...p,
    avgRating: p.reviews.length ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : 0
  }));

  return (
    <div className="container-souq py-10">
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <a
          href={`/${locale}/products`}
          className={`stamp ${!searchParams.category ? 'border-ink text-ink' : 'border-line text-ink-light/50'}`}
        >
          {t('nav.products')}
        </a>
        {categories.map((c) => (
          <a
            key={c.slug}
            href={`/${locale}/products?category=${c.slug}`}
            className={`stamp ${searchParams.category === c.slug ? 'border-ink text-ink' : 'border-line text-ink-light/50'}`}
          >
            {t(`categories.${c.slug}`)}
          </a>
        ))}
      </div>

      {withRating.length === 0 ? (
        <p className="text-ink-light/60 py-20 text-center">{t('cart.empty')}</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {withRating.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
