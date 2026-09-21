import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';

/**
 * @fileOverview Localized UI Injection Node.
 * Optimized for Static Export with generateStaticParams.
 */

export async function generateStaticParams() {
  // Mobile Deployment Protocol: Define all supported locale coordinates
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Next.js 15: Await params Promise before use
  const { locale } = await params;
  
  // Enable static pre-rendering for localized nodes
  unstable_setRequestLocale(locale);
  
  // High-Fidelity Sync: Fetch messages dictionary
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
