import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import React from 'react';

/**
 * @fileOverview Localized Hub Entry Node.
 * Hardened for Next.js 15 Static Export.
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
  const { locale } = await props.params;
  unstable_setRequestLocale(locale);
  return <LocalePageView />;
}
