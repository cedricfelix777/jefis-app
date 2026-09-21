import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

/**
 * @fileOverview Jefis i18n Request Configuration.
 * Hardened: Next.js 15 requires awaiting requestLocale Promise.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  // Await the asynchronous locale signal
  let locale = await requestLocale;

  // 1. Validation Pulse: Ensure the locale exists in our routing manifest
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
