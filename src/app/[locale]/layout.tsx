import { CapacitorUpdater } from "@capgo/capacitor-updater";
import React from 'react';
import { unstable_setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';

/**
 * @fileOverview Localized UI Injection Node.
 * Simplified to pass children directly down without nesting duplicate providers.
 * Optimized for Static Export with generateStaticParams.
 */

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Next.js 15 Protocol: Await the locale coordinate
  const { locale } = await params;
  
  // Enable static pre-rendering for the localized segment
  unstable_setRequestLocale(locale);

  return <>{children}</>;
}
