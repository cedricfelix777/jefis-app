import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';

/**
 * @fileOverview Localized UI Injection Node.
 * Manages translation dictionaries while inheriting the document shell from root.
 * Optimized for Static Export with generateStaticParams.
 */

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Next.js 15: Await params before using unstable_setRequestLocale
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
