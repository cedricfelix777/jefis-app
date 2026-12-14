import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from '@/components/LocalePageView';
import { routing } from '@/i18n/routing';

/**
 * @fileOverview Localized Hub Entry Node.
 * Strictly configured for Static Rendering in Next.js 15.
 */

// 1. Tell Next.js exactly what pages to pre-build for mobile static export
export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// 2. Main Page component handling Next.js 15 Async Params safely
export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // Await the parameters to comply with Next.js 15 App Router rules
  const { locale } = await props.params;
  
  // High-Fidelity Sync: Force next-intl to use the route parameter 
  // instead of looking for dynamic server headers at build time.
  unstable_setRequestLocale(locale);

  // Render the interactive client-side marketplace hub
  return <LocalePageView />;
}
