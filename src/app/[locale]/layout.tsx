'use client';

import React from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized UI Injection Node.
 * Manages translation dictionaries while inheriting the document shell from root.
 * Optimized for Static Export with generateStaticParams.
 */

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'sw' }];
}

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
