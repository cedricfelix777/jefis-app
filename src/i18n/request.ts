import {getRequestConfig} from 'next-intl/server';

/**
 * @fileOverview Jefis i18n Request Configuration.
 * Mandatory node for next-intl in Next.js 15 App Router.
 * Resolves locale-based messages for static pre-rendering.
 */
export default getRequestConfig(async ({requestLocale}) => {
  // Next.js 15 Protocol: Await the requestLocale Promise
  let locale = await requestLocale;

  // Validate locale node coordinate, fallback to English
  const supportedLocales = ['en', 'fr', 'sw'];
  if (!locale || !supportedLocales.includes(locale)) {
    locale = 'en';
  }

  return {
    locale,
    // Dynamically load the message dictionary for this locale
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
