import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';

/**
 * @fileOverview Localized Hub Entry Node.
 * Strictly configured for Static Rendering in Next.js 15.
 */

// 1. Define supported language coordinates for static pre-rendering
export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

// 2. Main Page component handling Next.js 15 Async Params safely
export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // Await the parameters to comply with Next.js 15 App Router rules
  const { locale } = await props.params;
  
  // High-Fidelity Sync: Force static request locale to match pre-rendered paths
  // This stops the build engine from seeking dynamic network headers.
  unstable_setRequestLocale(locale);

  // Render the interactive client-side marketplace hub
  return <LocalePageView />;
}
