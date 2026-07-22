import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Hardened: Implemented Suspense boundary to prevent SSR hydration bailouts due to useSearchParams().
 */

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // Next.js 15 Protocol: Await route parameters
  const { locale } = await props.params;
  
  unstable_setRequestLocale(locale);

  return (
    <Suspense fallback={<div className="h-screen w-full bg-background flex items-center justify-center"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
        <LocalePageView />
    </Suspense>
  );
}