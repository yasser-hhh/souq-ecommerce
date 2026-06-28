'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { Star } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import { useTranslations } from 'next-intl';
import { useCart } from '@/lib/cart-store';

export type ProductCardData = {
  id: string;
  slug: string;
  nameAr: string;
  nameFr: string;
  priceCents: number;
  compareAtCents: number | null;
  image: string;
  stock: number;
  avgRating?: number;
};

export default function ProductCard({ product }: { product: ProductCardData }) {
  const { locale } = useParams() as { locale: 'ar' | 'fr' };
  const t = useTranslations('product');
  const add = useCart((s) => s.add);
  const name = locale === 'ar' ? product.nameAr : product.nameFr;
  const onSale = product.compareAtCents && product.compareAtCents > product.priceCents;

  return (
    <div className="group relative flex flex-col border border-line bg-white">
      <Link href={`/${locale}/products/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-sand-dim">
        <Image
          src={product.image}
          alt={name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(min-width: 1024px) 280px, 45vw"
        />
        {onSale && (
          <span className="absolute top-2 start-2 bg-rust text-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest">
            %
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-sand text-xs font-bold uppercase tracking-widest">
            {t('outOfStock')}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <Link href={`/${locale}/products/${product.slug}`} className="text-sm font-semibold leading-snug line-clamp-2 hover:text-gold-dark">
          {name}
        </Link>

        {product.avgRating !== undefined && product.avgRating > 0 && (
          <div className="mt-1 flex items-center gap-1 text-gold-dark">
            <Star size={12} fill="currentColor" />
            <span className="text-xs text-ink-light/60">{product.avgRating.toFixed(1)}</span>
          </div>
        )}

        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-sm font-bold">{formatPrice(product.priceCents, locale)}</span>
          {onSale && (
            <span className="font-mono text-xs text-ink-light/40 line-through">
              {formatPrice(product.compareAtCents as number, locale)}
            </span>
          )}
        </div>

        <button
          disabled={product.stock === 0}
          onClick={() =>
            add(
              {
                productId: product.id,
                slug: product.slug,
                nameAr: product.nameAr,
                nameFr: product.nameFr,
                priceCents: product.priceCents,
                image: product.image,
                stock: product.stock
              },
              1
            )
          }
          className="btn-secondary mt-3 w-full !py-2 text-xs"
        >
          {t('addToCart')}
        </button>
      </div>
    </div>
  );
}
