import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Configured for Static Rendering in Next.js 15 with Suspense for dynamic hook safety.
 * This boundary is CRITICAL for static exports using useSearchParams.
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
    <Suspense fallback={
        <div className="container py-8 space-y-12">
            <div className="h-12 w-full bg-muted animate-pulse rounded-full" />
            <div className="grid grid-cols-2 gap-8">
                <div className="h-48 bg-muted animate-pulse rounded-[3rem]" />
                <div className="h-48 bg-muted animate-pulse rounded-[3rem]" />
            </div>
            <div className="grid grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="aspect-square bg-muted animate-pulse rounded-[2.5rem]" />
                ))}
            </div>
        </div>
    }>
        <LocalePageView />
    </Suspense>
  );
}
