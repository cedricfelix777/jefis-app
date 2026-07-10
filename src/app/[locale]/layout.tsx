'use client';

import React, { useState, useEffect } from 'react';
import { NextIntlClientProvider } from 'next-intl';

/**
 * @fileOverview Localized UI Injection Node (Mobile Optimized).
 * Refactored to Client Component with mounting guard to ensure zero-lag hydration.
 */

export default function LocaleLayout({
  children,
  params,
  messages,
}: {
  children: React.ReactNode;
  params: { locale: string };
  messages: any;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div style={{ background: '#000', height: '100vh', width: '100vw' }} />;
  }

  return (
    <NextIntlClientProvider locale={params.locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
