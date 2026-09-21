import { getRequestConfig } from 'next-intl/server';

/**
 * @fileOverview Jefis i18n Request Configuration.
 * Optimized for Next.js 15 with asynchronous locale resolution.
 * Protocol: fallbacks to 'en' if the coordinate is missing during pre-rendering.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  // Await the locale promise (Next.js 15 standard)
  const locale = (await requestLocale) || 'en';

  return {
    locale,
    // Dynamically load messages from the root messages node
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
