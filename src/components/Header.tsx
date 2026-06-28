'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useSession, signOut } from 'next-auth/react';
import { Search, ShoppingBag, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import LocaleSwitcher from './LocaleSwitcher';
import { useCart } from '@/lib/cart-store';

export default function Header() {
  const t = useTranslations('nav');
  const { locale } = useParams() as { locale: 'ar' | 'fr' };
  const router = useRouter();
  const { data: session } = useSession();
  const { open, totalItems } = useCart();
  const [query, setQuery] = useState('');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/${locale}/products${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  }

  const role = (session?.user as any)?.role;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-sand/95 backdrop-blur">
      <div className="container-souq flex h-16 items-center gap-6">
        <Link href={`/${locale}`} className="flex items-center gap-2 flex-shrink-0">
          <span className="stamp border-ink text-ink">souq™</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <Link href={`/${locale}/products`} className="hover:text-gold-dark">
            {t('products')}
          </Link>
          <Link href={`/${locale}#categories`} className="hover:text-gold-dark">
            {t('categories')}
          </Link>
        </nav>

        <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-md ms-auto">
          <div className="relative w-full">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search')}
              className="w-full border border-line bg-white py-2 ps-9 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold/60"
            />
            <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-ink-light/50" />
          </div>
        </form>

        <div className="flex items-center gap-4 ms-auto sm:ms-0">
          <LocaleSwitcher current={locale} />

          {role === 'ADMIN' && (
            <Link href={`/${locale}/admin`} className="hidden sm:inline-flex" title={t('admin')}>
              <LayoutDashboard size={19} />
            </Link>
          )}

          {session ? (
            <div className="hidden sm:flex items-center gap-3">
              <Link href={`/${locale}/account`} title={t('account')}>
                <User size={19} />
              </Link>
              <button onClick={() => signOut({ callbackUrl: `/${locale}` })} title={t('logout')}>
                <LogOut size={19} />
              </button>
            </div>
          ) : (
            <Link href={`/${locale}/login`} className="hidden sm:block text-sm font-semibold hover:text-gold-dark">
              {t('login')}
            </Link>
          )}

          <button onClick={open} className="relative" aria-label={t('cart')}>
            <ShoppingBag size={21} />
            {totalItems() > 0 && (
              <span className="absolute -top-2 -end-2 flex h-5 w-5 items-center justify-center rounded-full bg-rust text-[10px] font-bold text-white">
                {totalItems()}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
