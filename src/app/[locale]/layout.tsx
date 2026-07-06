'use client';

import React from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized Route Group Wrapper.
 * Injects internationalized dictionaries while inheriting the global 
 * navigation framework from the absolute root layout.
 */

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Unwrap params Promise as per Next.js 15 standard
  const { locale } = React.use(params);

  return (
    <NextIntlClientProvider locale={locale} messages={{}}>
      {children}
    </NextIntlClientProvider>
  );
}
