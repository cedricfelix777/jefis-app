import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

/**
 * @fileOverview Jefis i18n Request Configuration.
 * Hardened: Next.js 15 requires awaiting requestLocale Promise.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
