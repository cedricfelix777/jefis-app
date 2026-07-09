import React from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized UI Injection Node.
 * Manages translation dictionaries while inheriting the document shell from root.
 * Optimized for Static Export with generateStaticParams.
 */

export function generateStaticParams() {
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
  const { locale } = await params;

  return (
    <NextIntlClientProvider locale={locale} messages={{}}>
      {children}
    </NextIntlClientProvider>
  );
}
