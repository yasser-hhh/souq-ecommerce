import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import CategoryCard from '@/components/CategoryCard';
import { Truck, ShieldCheck, RotateCcw } from 'lucide-react';

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale });

  const [categories, featured] = await Promise.all([
    prisma.category.findMany({ include: { _count: { select: { products: true } } } }),
    prisma.product.findMany({
      where: { featured: true },
      take: 8,
      include: { reviews: true }
    })
  ]);

  const featuredWithRating = featured.map((p) => ({
    ...p,
    avgRating: p.reviews.length
      ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
      : 0
  }));

  return (
    <div>
      <section className="border-b border-line bg-ink text-sand">
        <div className="container-souq grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="stamp border-gold text-gold mb-5">{t('home.heroEyebrow')}</p>
            <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {t('home.heroTitle')}
            </h1>
            <p className="mt-5 max-w-md text-sand/70">{t('home.heroSubtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/products`} className="btn-gold">
                {t('home.heroCta')}
              </Link>
              <Link href={`/${locale}#categories`} className="border border-sand/40 px-6 py-3 text-sm font-semibold hover:bg-sand/10">
                {t('home.heroSecondaryCta')}
              </Link>
            </div>
          </div>
          <div className="relative hidden aspect-[4/3] lg:block">
            <Image
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=900&q=80"
              alt=""
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section id="categories" className="container-souq py-14">
        <h2 className="font-display text-xl font-bold mb-6">{t('home.categoriesTitle')}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <CategoryCard key={c.id} slug={c.slug} count={c._count.products} />
          ))}
        </div>
      </section>

      <section className="container-souq py-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold">{t('home.featured')}</h2>
          <Link href={`/${locale}/products`} className="text-sm font-semibold underline underline-offset-4">
            {t('nav.products')}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featuredWithRating.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-sand-dim">
        <div className="container-souq grid gap-8 py-14 sm:grid-cols-3">
          {[
            { Icon: Truck, title: t('home.why1Title'), body: t('home.why1Body') },
            { Icon: ShieldCheck, title: t('home.why2Title'), body: t('home.why2Body') },
            { Icon: RotateCcw, title: t('home.why3Title'), body: t('home.why3Body') }
          ].map(({ Icon, title, body }) => (
            <div key={title} className="flex flex-col items-start gap-3">
              <Icon size={26} className="text-gold-dark" />
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-ink-light/70">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
