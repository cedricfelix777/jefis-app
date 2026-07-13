import React, { use } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';

/**
 * @fileOverview Localized Provider Node (Next.js 15 Static Optimized).
 * Refactored to remove HTML and Body tags as they are managed by the absolute root layout.
 * This prevents duplicate shell tags which causes Hydration Mismatches and ChunkLoadErrors.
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
  params: Promise<{ locale: string }>;
}) {
  // Next.js 15: Unwrap the params Promise safely using React's use() hook
  const { locale } = use(params);
  
  // Enable static pre-rendering for the localized layout node
  unstable_setRequestLocale(locale);
  
  // Provide messages to the client-side provider for hydration safety
  const messages = use(getMessages());

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {/* 
        Children are rendered here without nested <html> or <body> tags.
        Providers like Theme and Firebase are located in the Absolute Root.
      */}
      {children}
    </NextIntlClientProvider>
  );
}
