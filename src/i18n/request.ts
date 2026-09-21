import {getRequestConfig} from 'next-intl/server';
import {routing} from './routing';

/**
 * @fileOverview Jefis i18n Request Pulse.
 * Synchronizes localized messages with the App Router lifecycle.
 * Next.js 15: Strictly awaits requestLocale Promise.
 */
export default getRequestConfig(async ({requestLocale}) => {
  let locale = await requestLocale;

  // Validate locale node coordinate
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
