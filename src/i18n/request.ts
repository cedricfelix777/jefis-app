import {getRequestConfig} from 'next-intl/server';
import {notFound} from 'next/navigation';

/**
 * @fileOverview Jefis i18n Request Node.
 * Handles server-side message retrieval for static rendering.
 */

// Supported locales for the ecosystem
const locales = ['en', 'sw', 'fr'];

export default getRequestConfig(async ({requestLocale}) => {
  const locale = await requestLocale;
  
  // Validate that the incoming locale node is supported
  if (!locale || !locales.includes(locale as any)) notFound();
 
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default
  };
});
