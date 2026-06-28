import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Star } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/format';
import ProductActions from '@/components/ProductActions';
import ReviewForm from '@/components/ReviewForm';
import ProductCard from '@/components/ProductCard';

export default async function ProductPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  const t = await getTranslations({ locale });

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { reviews: { include: { user: true }, orderBy: { createdAt: 'desc' } }, category: true }
  });
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, NOT: { id: product.id } },
    take: 4,
    include: { reviews: true }
  });
  const relatedWithRating = related.map((p) => ({
    ...p,
    avgRating: p.reviews.length ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : 0
  }));

  const avgRating = product.reviews.length
    ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
    : 0;

  const name = locale === 'ar' ? product.nameAr : product.nameFr;
  const description = locale === 'ar' ? product.descriptionAr : product.descriptionFr;

  return (
    <div className="container-souq py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square border border-line bg-white">
          <Image src={product.image} alt={name} fill className="object-cover" priority />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-light/50">
            {t(`categories.${product.category.slug}`)}
          </p>
          <h1 className="font-display text-2xl font-bold mt-1">{name}</h1>

          {product.reviews.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-gold-dark">
              <Star size={14} fill="currentColor" />
              <span className="text-sm text-ink-light/70">
                {avgRating.toFixed(1)} · {product.reviews.length} {t('product.reviews')}
              </span>
            </div>
          )}

          <p className="mt-4 font-mono text-2xl font-bold">{formatPrice(product.priceCents, locale)}</p>

          <p className="mt-1 text-sm font-semibold">
            {product.stock === 0
              ? t('product.outOfStock')
              : product.stock < 6
                ? t('product.lowStock')
                : t('product.inStock')}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-ink-light/80">{description}</p>

          <div className="mt-6">
            <ProductActions
              product={{
                id: product.id,
                slug: product.slug,
                nameAr: product.nameAr,
                nameFr: product.nameFr,
                priceCents: product.priceCents,
                image: product.image,
                stock: product.stock
              }}
            />
          </div>

          <p className="mt-4 text-xs text-ink-light/40 font-mono">
            {t('product.sku')}: {product.id.slice(-8).toUpperCase()}
          </p>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-display text-lg font-bold mb-5">{t('product.reviews')}</h2>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-ink-light/50 mb-6">{t('product.noReviews')}</p>
        ) : (
          <div className="space-y-4 mb-6 max-w-md">
            {product.reviews.map((r) => (
              <div key={r.id} className="border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{r.user.name}</span>
                  <span className="flex items-center gap-1 text-gold-dark text-xs">
                    <Star size={12} fill="currentColor" /> {r.rating}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-ink-light/70">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
        <ReviewForm productId={product.id} />
      </section>

      {relatedWithRating.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-lg font-bold mb-5">{t('product.relatedProducts')}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {relatedWithRating.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
