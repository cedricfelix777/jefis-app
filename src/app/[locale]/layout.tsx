'use client';

import React, { use } from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized UI Injection Node (Next.js 15 Static Optimized).
 * Updated to look exactly as requested: unwrapping params as a Promise.
 */

export default function RootLayout({
  children,
  params,
  messages,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; // Declared as a Promise for Next.js 15
  messages: any;
}) {
  // Unwrap the params Promise safely using React's use() hook
  const { locale } = use(params);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body suppressHydrationWarning className="bg-background">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
