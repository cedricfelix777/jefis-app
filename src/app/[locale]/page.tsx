import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Configured for Static Rendering in Next.js 15 with Suspense for dynamic hook safety.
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
  unstable_setRequestLocale(locale);

  return (
    <Suspense fallback={<div className="p-8"><div className="h-64 w-full bg-muted animate-pulse rounded-[3rem]" /></div>}>
        <LocalePageView />
    </Suspense>
  );
}
