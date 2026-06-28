'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import Image from 'next/image';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import { formatPrice } from '@/lib/format';
import { useParams } from 'next/navigation';

export default function CartDrawer() {
  const t = useTranslations('cart');
  const { locale } = useParams() as { locale: string };
  const { lines, isOpen, close, remove, setQuantity, totalCents } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/40" onClick={close} />
      <div className="relative ms-auto h-full w-full max-w-md bg-sand shadow-2xl flex flex-col animate-in">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold">{t('title')}</h2>
          <button onClick={close} aria-label={t('close') ?? 'close'}>
            <X size={20} />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-ink-light/70">{t('empty')}</p>
            <Link href={`/${locale}/products`} onClick={close} className="btn-secondary">
              {t('emptyCta')}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {lines.map((line) => (
                <div key={line.productId} className="flex gap-3 border-b border-line/70 pb-4">
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden bg-white">
                    <Image src={line.image} alt="" fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {locale === 'ar' ? line.nameAr : line.nameFr}
                    </p>
                    <p className="text-xs text-ink-light/60 mt-0.5">
                      {formatPrice(line.priceCents, locale)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        className="border border-line p-1 hover:bg-ink hover:text-sand"
                        onClick={() => setQuantity(line.productId, line.quantity - 1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-6 text-center text-sm">{line.quantity}</span>
                      <button
                        className="border border-line p-1 hover:bg-ink hover:text-sand"
                        onClick={() => setQuantity(line.productId, line.quantity + 1)}
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        className="ms-auto text-rust/80 hover:text-rust"
                        onClick={() => remove(line.productId)}
                        aria-label={t('remove')}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line px-5 py-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span>{t('subtotal')}</span>
                <span className="font-mono">{formatPrice(totalCents(), locale)}</span>
              </div>
              <div className="flex justify-between text-sm text-ink-light/60">
                <span>{t('shipping')}</span>
                <span>{t('shippingFree')}</span>
              </div>
              <div className="ticket-divider" />
              <div className="flex justify-between text-base font-bold">
                <span>{t('total')}</span>
                <span className="font-mono">{formatPrice(totalCents(), locale)}</span>
              </div>
              <Link
                href={`/${locale}/checkout`}
                onClick={close}
                className="btn-gold w-full mt-2"
              >
                {t('checkout')}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
