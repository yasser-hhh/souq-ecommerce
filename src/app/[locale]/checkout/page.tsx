'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useCart } from '@/lib/cart-store';
import { formatPrice } from '@/lib/format';

export default function CheckoutPage() {
  const t = useTranslations('checkout');
  const tAuth = useTranslations('auth');
  const { locale } = useParams() as { locale: string };
  const router = useRouter();
  const { data: session, status } = useSession();
  const { lines, totalCents, clear } = useCart();
  const [form, setForm] = useState({ fullName: '', phone: '', city: '', line1: '', line2: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (status === 'loading') return null;

  if (!session) {
    return (
      <div className="container-souq py-20 text-center">
        <p className="mb-5 text-ink-light/70">{tAuth('signIn')}</p>
        <Link href={`/${locale}/login?next=/${locale}/checkout`} className="btn-primary">
          {tAuth('loginCta')}
        </Link>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container-souq py-20 text-center text-ink-light/60">{t('orderSummary')}</div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          address: form,
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity }))
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'error');

      if (data.stripeUrl) {
        window.location.href = data.stripeUrl;
        return;
      }
      clear();
      router.push(`/${locale}/checkout/success?order=${data.orderId}`);
    } catch (err: any) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="container-souq py-10">
      <h1 className="font-display text-2xl font-bold mb-8">{t('title')}</h1>
      <form onSubmit={submit} className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="border border-line bg-white p-5">
            <h2 className="font-semibold mb-4">{t('shippingTitle')}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-souq">{t('fullName')}</label>
                <input required className="input-souq" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div>
                <label className="label-souq">{t('phone')}</label>
                <input required className="input-souq" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="label-souq">{t('city')}</label>
                <input required className="input-souq" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <label className="label-souq">{t('address')}</label>
                <input required className="input-souq" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label-souq">{t('addressLine2')}</label>
                <input className="input-souq" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="border border-line bg-white p-5">
            <h2 className="font-semibold mb-3">{t('paymentTitle')}</h2>
            <p className="text-sm text-ink-light/60">{t('mockPaymentNotice')}</p>
          </div>
        </div>

        <div className="border border-line bg-white p-5 h-fit">
          <h2 className="font-semibold mb-4">{t('orderSummary')}</h2>
          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {lines.map((l) => (
              <div key={l.productId} className="flex justify-between text-sm">
                <span className="truncate pe-2">
                  {l.quantity}× {locale === 'ar' ? l.nameAr : l.nameFr}
                </span>
                <span className="font-mono flex-shrink-0">{formatPrice(l.priceCents * l.quantity, locale)}</span>
              </div>
            ))}
          </div>
          <div className="ticket-divider mb-3" />
          <div className="flex justify-between font-bold mb-5">
            <span>{t('orderSummary')}</span>
            <span className="font-mono">{formatPrice(totalCents(), locale)}</span>
          </div>
          {error && <p className="text-sm text-rust mb-3">{error}</p>}
          <button disabled={submitting} className="btn-gold w-full">
            {submitting ? t('processing') : t('placeOrder')}
          </button>
        </div>
      </form>
    </div>
  );
}
