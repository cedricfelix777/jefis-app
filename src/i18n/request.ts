import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

/**
 * @fileOverview Jefis i18n Request Configuration.
 * Hardened for Next.js 15: Resolves requestLocale Promise and establishes 
 * a dynamic message transmission node for static pre-rendering.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  // Next.js 15 Protocol: Await the locale coordinate
  let locale = await requestLocale;

  // Fallback to default if signal is missing or invalid
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
