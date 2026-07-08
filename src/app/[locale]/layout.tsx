'use client';

import React from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized Route Group Wrapper.
 * Injects internationalized dictionaries while inheriting the global 
 * document markers from the absolute root layout.
 * Resolves 'Hydraulic Lock' by removing nested html/body tags.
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
