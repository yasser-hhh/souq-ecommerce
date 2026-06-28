'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import { formatPrice } from '@/lib/format';

export default function CartPage() {
  const t = useTranslations('cart');
  const { locale } = useParams() as { locale: string };
  const { lines, remove, setQuantity, totalCents } = useCart();

  if (lines.length === 0) {
    return (
      <div className="container-souq py-24 text-center">
        <p className="text-ink-light/60 mb-5">{t('empty')}</p>
        <Link href={`/${locale}/products`} className="btn-secondary">
          {t('emptyCta')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container-souq py-10">
      <h1 className="font-display text-2xl font-bold mb-8">{t('title')}</h1>
      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {lines.map((line) => (
            <div key={line.productId} className="flex gap-4 border border-line bg-white p-4">
              <div className="relative h-24 w-24 flex-shrink-0 bg-sand-dim">
                <Image src={line.image} alt="" fill className="object-cover" />
              </div>
              <div className="flex-1">
                <Link href={`/${locale}/products/${line.slug}`} className="font-semibold hover:text-gold-dark">
                  {locale === 'ar' ? line.nameAr : line.nameFr}
                </Link>
                <p className="mt-1 font-mono text-sm">{formatPrice(line.priceCents, locale)}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center border border-line">
                    <button className="p-1.5 hover:bg-ink hover:text-sand" onClick={() => setQuantity(line.productId, line.quantity - 1)}>
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-sm">{line.quantity}</span>
                    <button className="p-1.5 hover:bg-ink hover:text-sand" onClick={() => setQuantity(line.productId, line.quantity + 1)}>
                      <Plus size={13} />
                    </button>
                  </div>
                  <button onClick={() => remove(line.productId)} className="flex items-center gap-1 text-xs text-rust/80 hover:text-rust">
                    <Trash2 size={13} /> {t('remove')}
                  </button>
                </div>
              </div>
              <p className="font-mono font-bold">{formatPrice(line.priceCents * line.quantity, locale)}</p>
            </div>
          ))}
          <Link href={`/${locale}/products`} className="inline-block text-sm font-semibold underline underline-offset-4">
            {t('continueShopping')}
          </Link>
        </div>

        <div className="border border-line bg-white p-5 h-fit">
          <div className="flex justify-between text-sm mb-2">
            <span>{t('subtotal')}</span>
            <span className="font-mono">{formatPrice(totalCents(), locale)}</span>
          </div>
          <div className="flex justify-between text-sm text-ink-light/60 mb-3">
            <span>{t('shipping')}</span>
            <span>{t('shippingFree')}</span>
          </div>
          <div className="ticket-divider mb-3" />
          <div className="flex justify-between text-lg font-bold mb-5">
            <span>{t('total')}</span>
            <span className="font-mono">{formatPrice(totalCents(), locale)}</span>
          </div>
          <Link href={`/${locale}/checkout`} className="btn-gold w-full">
            {t('checkout')}
          </Link>
        </div>
      </div>
    </div>
  );
}
