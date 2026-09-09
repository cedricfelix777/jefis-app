
import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { Suspense } from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Hardened: Enforced force-static and dynamicParams: false to ensure
 * all locale chunks are pre-compiled and available for deployment.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'sw' },
    { locale: 'fr' }
  ];
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // Next.js 15 Protocol: Await route parameters
  const { locale } = await props.params;
  
  // Initialize the specific locale node
  unstable_setRequestLocale(locale);

  return (
    <Suspense fallback={
        <div className="h-screen w-full bg-background flex flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20">Syncing Local Node</p>
        </div>
    }>
        <LocalePageView />
    </Suspense>
  );
}
