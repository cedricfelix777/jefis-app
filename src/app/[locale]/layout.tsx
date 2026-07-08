'use client';

import React from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized Route Group Wrapper.
 * Refactored to a pure Injection Wrapper. Document markers are anchored at the root layout
 * to prevent Hydraulic Lock and hydration mismatches.
 */

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = React.use(params);

  return (
    <NextIntlClientProvider locale={locale} messages={{}}>
      {children}
    </NextIntlClientProvider>
  );
}
