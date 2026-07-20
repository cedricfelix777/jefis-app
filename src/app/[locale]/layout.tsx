import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';

/**
 * @fileOverview Localized UI Injection Node.
 * Optimized for Next.js 15: Strictly awaits params before execution 
 * to prevent asynchronous hydration deadlocks.
 */

export async function generateStaticParams() {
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
  // Next.js 15 Protocol: Await params to establish the locale node context.
  // Directly accessing params without await triggers hydration mismatches in v15.
  const { locale } = await params;
  
  // Enable static pre-rendering for the localized layout node
  unstable_setRequestLocale(locale);
  
  // Provide messages to the client-side provider for hydration safety
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
