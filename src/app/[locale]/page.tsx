import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Strictly configured for Static Rendering in Next.js 15.
 * Wrapped in Suspense to satisfy static export constraints for search parameters.
 */

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  
  // High-Fidelity Sync: Force static rendering for the localized route
  unstable_setRequestLocale(locale);

  return (
    <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
        <LocalePageView />
    </Suspense>
  );
}
