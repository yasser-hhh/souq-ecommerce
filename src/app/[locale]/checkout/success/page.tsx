import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';

export default async function CheckoutSuccessPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { order?: string };
}) {
  const t = await getTranslations({ locale, namespace: 'order' });

  return (
    <div className="container-souq py-24 text-center">
      <CheckCircle2 size={52} className="mx-auto text-forest mb-5" />
      <h1 className="font-display text-2xl font-bold">{t('confirmedTitle')}</h1>
      {searchParams.order && (
        <p className="mt-2 text-ink-light/70">
          {t('confirmedBody')} <span className="font-mono font-bold">#{searchParams.order.slice(-8).toUpperCase()}</span>
        </p>
      )}
      <Link href={`/${locale}/account`} className="btn-primary mt-8 inline-flex">
        {t('viewOrders')}
      </Link>
    </div>
  );
}
