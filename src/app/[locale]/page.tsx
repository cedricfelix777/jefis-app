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

interface PageProps {
    params: Promise<{ locale: string }>;
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  unstable_setRequestLocale(locale);
  return <LocalePageView />;
}
