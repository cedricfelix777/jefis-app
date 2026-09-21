import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

/**
 * @fileOverview Jefis i18n Request Configuration.
 * Awaits the requestLocale Promise (Next.js 15) and loads the corresponding message node.
 * Verified for Static Export compatibility.
 */
export default getRequestConfig(async ({ requestLocale }) => {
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
