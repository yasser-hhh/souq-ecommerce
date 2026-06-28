'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Minus, Plus } from 'lucide-react';
import { useCart } from '@/lib/cart-store';

export default function ProductActions({
  product
}: {
  product: {
    id: string;
    slug: string;
    nameAr: string;
    nameFr: string;
    priceCents: number;
    image: string;
    stock: number;
  };
}) {
  const t = useTranslations('product');
  const { locale } = useParams() as { locale: string };
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="label-souq !mb-0">{t('quantity')}</span>
        <div className="flex items-center border border-line">
          <button
            className="p-2 hover:bg-ink hover:text-sand"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            <Minus size={14} />
          </button>
          <span className="w-10 text-center text-sm font-mono">{qty}</span>
          <button
            className="p-2 hover:bg-ink hover:text-sand"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <button
        disabled={product.stock === 0}
        onClick={() => {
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
            qty
          );
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
        className="btn-primary mt-5 w-full sm:w-auto sm:px-12"
      >
        {added ? `✓ ${t('addedToCart')}` : t('addToCart')}
      </button>
    </div>
  );
}
