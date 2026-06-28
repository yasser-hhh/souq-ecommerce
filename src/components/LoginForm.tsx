'use client';

import { useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function LoginForm() {
  const t = useTranslations('auth');
  const { locale } = useParams() as { locale: string };
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const res = await signIn('credentials', { redirect: false, email, password });
    setSubmitting(false);
    if (res?.error) {
      setError(t('invalidCredentials'));
      return;
    }
    router.push(searchParams.get('next') || `/${locale}/account`);
  }

  return (
    <div className="w-full max-w-sm border border-line bg-white p-7">
      <h1 className="font-display text-xl font-bold mb-6">{t('loginTitle')}</h1>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label-souq">{t('email')}</label>
          <input required type="email" className="input-souq" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label-souq">{t('password')}</label>
          <input required type="password" className="input-souq" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="text-sm text-rust">{error}</p>}
        <button disabled={submitting} className="btn-primary w-full">
          {t('loginCta')}
        </button>
      </form>
      <p className="mt-5 text-sm text-ink-light/60">
        {t('noAccount')}{' '}
        <Link href={`/${locale}/register`} className="font-semibold text-ink underline underline-offset-4">
          {t('createOne')}
        </Link>
      </p>
      <p className="mt-4 text-xs text-ink-light/40 font-mono">demo: admin@souq.test / admin1234</p>
    </div>
  );
}
