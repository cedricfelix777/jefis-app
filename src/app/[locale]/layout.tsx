import React, { use } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';

/**
 * @fileOverview Localized UI Injection Node (Next.js 15 Static Optimized).
 * Unwraps the params promise using React's use() hook to satisfy App Router internals.
 */

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; // Declared as a Promise for Next.js 15
}) {
  // 1. Unwrap the params Promise safely using React's use() hook
  const { locale } = use(params);
  
  // 2. Enable static pre-rendering for the localized layout node
  unstable_setRequestLocale(locale);
  
  // 3. Provide messages to the client-side provider for hydration safety
  // Note: getMessages() is used here as this is still a server component pass
  const messages = use(getMessages());

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
