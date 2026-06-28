export function formatPrice(cents: number, locale: string, currency = 'MAD') {
  const amount = cents / 100;
  if (currency === 'MAD') {
    const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-MA' : 'fr-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
    return locale === 'ar' ? `${formatted} د.م.` : `${formatted} MAD`;
  }
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

export function localized<T extends Record<string, any>>(
  obj: T,
  field: string,
  locale: string
) {
  const key = `${field}${locale === 'ar' ? 'Ar' : 'Fr'}`;
  return obj[key] ?? obj[`${field}Ar`];
}
