'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function Footer() {
  const t = useTranslations();
  const { locale } = useParams() as { locale: string };
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <footer className="border-t border-line mt-20">
      <div className="container-souq py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="stamp border-ink text-ink">souq™</span>
          <p className="mt-3 text-sm text-ink-light/70 max-w-xs">{t('brand.tagline')}</p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-ink-light/60 mb-3">
            {t('nav.categories')}
          </h4>
          <ul className="space-y-2 text-sm">
            {['electronics', 'fashion', 'home', 'beauty', 'sports', 'books'].map((c) => (
              <li key={c}>
                <a href={`/${locale}/products?category=${c}`} className="hover:text-gold-dark">
                  {t(`categories.${c}`)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-ink-light/60 mb-3">
            {t('footer.about')}
          </h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-gold-dark">{t('footer.about')}</a></li>
            <li><a href="#" className="hover:text-gold-dark">{t('footer.contact')}</a></li>
            <li><a href="#" className="hover:text-gold-dark">{t('footer.terms')}</a></li>
            <li><a href="#" className="hover:text-gold-dark">{t('footer.privacy')}</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-ink-light/60 mb-3">
            {t('home.newsletterTitle')}
          </h4>
          <p className="text-sm text-ink-light/70 mb-3">{t('home.newsletterBody')}</p>
          {sent ? (
            <p className="text-sm font-semibold text-forest">✓</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="flex"
            >
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('home.newsletterPlaceholder')}
                className="flex-1 border border-line bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60"
              />
              <button className="bg-ink text-sand px-4 text-sm font-semibold">
                {t('home.newsletterCta')}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="ticket-divider" />
      <div className="container-souq py-5 text-xs text-ink-light/50 flex justify-between">
        <span>© {new Date().getFullYear()} Souq. {t('footer.rights')}.</span>
      </div>
    </footer>
  );
}
