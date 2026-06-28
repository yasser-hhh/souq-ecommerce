'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function RegisterPage() {
  const t = useTranslations('auth');
  const { locale } = useParams() as { locale: string };
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error === 'EMAIL_TAKEN' ? t('emailTaken') : t('invalidCredentials'));
      setSubmitting(false);
      return;
    }
    await signIn('credentials', { redirect: false, email, password });
    setSubmitting(false);
    router.push(`/${locale}/account`);
  }

  return (
    <div className="container-souq flex justify-center py-16">
      <div className="w-full max-w-sm border border-line bg-white p-7">
        <h1 className="font-display text-xl font-bold mb-6">{t('registerTitle')}</h1>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label-souq">{t('name')}</label>
            <input required className="input-souq" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label-souq">{t('email')}</label>
            <input required type="email" className="input-souq" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label-souq">{t('password')}</label>
            <input required minLength={8} type="password" className="input-souq" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-rust">{error}</p>}
          <button disabled={submitting} className="btn-primary w-full">
            {t('registerCta')}
          </button>
        </form>
        <p className="mt-5 text-sm text-ink-light/60">
          {t('haveAccount')}{' '}
          <Link href={`/${locale}/login`} className="font-semibold text-ink underline underline-offset-4">
            {t('signIn')}
          </Link>
        </p>
      </div>
    </div>
  );
}
