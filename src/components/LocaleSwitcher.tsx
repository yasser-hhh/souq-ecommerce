'use client';

import { usePathname, useRouter } from 'next/navigation';
import { locales, localeLabel, type Locale } from '@/i18n/config';

export default function LocaleSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(locale: Locale) {
    const segments = pathname.split('/');
    segments[1] = locale;
    router.push(segments.join('/'));
  }

  return (
    <div className="flex items-center gap-1 text-xs font-semibold">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          <button
            onClick={() => switchTo(l)}
            className={
              l === current
                ? 'text-ink underline underline-offset-4'
                : 'text-ink-light/60 hover:text-ink'
            }
          >
            {localeLabel[l]}
          </button>
          {i < locales.length - 1 && <span className="text-line">/</span>}
        </span>
      ))}
    </div>
  );
}
