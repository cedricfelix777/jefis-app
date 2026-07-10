import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Wrapped in Suspense to satisfy static export constraints for dynamic hooks like useSearchParams.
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
    <Suspense fallback={<div className="h-screen w-full bg-black flex items-center justify-center"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <LocalePageView />
    </Suspense>
  );
}
