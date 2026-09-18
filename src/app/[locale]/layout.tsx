import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';

/**
 * @fileOverview Localized UI Injection Node.
 * Optimized for Next.js 15: Strictly awaits params before execution 
 * to prevent asynchronous hydration deadlocks.
 */

export const dynamic = "force-static";

export async function generateStaticParams() {
  return [{ locale: "en" }, { locale: "sw" }];
}
