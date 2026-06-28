import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale } from './config';

export default getRequestConfig(async ({ requestLocale }) => {
  // Typically corresponds to the [locale] segment, resolved by the
  // middleware. Falls back to the default locale instead of calling
  // notFound() so that edge cases (e.g. middleware not running for a
  // given request) degrade gracefully instead of 404ing the whole app.
  const requested = await requestLocale;
  const locale = requested && locales.includes(requested as any) ? requested : defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
