import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Optimized by React Performance Architect for instant mobile responsiveness.
 * Implements strict Suspense boundaries to prevent UI freezing during state hydration.
 */

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // 1. Await dynamic routing parameters cleanly for Next.js 15
  const { locale } = await props.params;
  
  // 2. Pass resolved locale into unstable_setRequestLocale for static rendering safety
  unstable_setRequestLocale(locale);

  return (
    // 3. Wrap content structure in a strict Suspense boundary to prevent UI freezing
    // during search parameter hydration in the Marketplace Feed.
    <Suspense fallback={<div style={{ background: '#000', height: '100vh', width: '100vw' }} />}>
        <LocalePageView />
    </Suspense>
  );
}
