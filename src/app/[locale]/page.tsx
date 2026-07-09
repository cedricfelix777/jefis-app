// src/app/[locale]/page.tsx
import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';

/**
 * @fileOverview Localized Hub Entry Node.
 * Strictly configured for Static Rendering in Next.js 15.
 */

// 1. Tell Next.js exactly what pages to pre-build for mobile
export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' } // Swahili support for your Tanzanian environment
  ];
}

// 2. Main Page component handling Next.js 15 Async Params safely
export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // Await the parameters to comply with Next.js 15 rules
  const { locale } = await props.params;
  
  // Force next-intl to use the route parameter instead of looking for server headers
  unstable_setRequestLocale(locale);

  // Render your interactive client-side app layout view safely
  return <LocalePageView />;
}
