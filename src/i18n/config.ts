export const locales = ['ar', 'fr'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ar';

export const localeDir: Record<Locale, 'rtl' | 'ltr'> = {
  ar: 'rtl',
  fr: 'ltr'
};

export const localeLabel: Record<Locale, string> = {
  ar: 'العربية',
  fr: 'Français'
};
