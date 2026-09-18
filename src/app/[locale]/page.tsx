import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import React from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Hardened for Next.js 15 Static Export.
 * COMPLIANCE: Exporting force-static and generateStaticParams for mobile deployment.
 */

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  // Next.js 15: Await the params Promise
  const { locale } = await props.params;
  
  // Initialize the specific locale node for the static generation pulse
  unstable_setRequestLocale(locale);

  // Render the interactive client-side marketplace hub
  return <LocalePageView />;
}
