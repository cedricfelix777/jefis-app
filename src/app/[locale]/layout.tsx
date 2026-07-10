import React, { use } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { TopBar } from '@/components/layout/TopBar';
import { FirebaseClientProvider } from '@/firebase';
import { BottomNav } from '@/components/layout/BottomNav';
import { ComplianceProvider } from '@/components/compliance-provider';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { LazyMotion, domMax } from 'framer-motion';

/**
 * @fileOverview Localized Provider Hub (Next.js 15 Static Optimized).
 * 1. Safely unwraps params and messages using React 19 use() hook.
 * 2. Anchors all feature providers (Firebase, Theme, Auth).
 * 3. Strictly nested under the root layout to avoid tag duplication.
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
  // 1. Unwrap the params Promise safely using React's use() hook for Next.js 15
  const { locale } = use(params);
  
  // 2. Enable static pre-rendering for the localized layout node
  unstable_setRequestLocale(locale);
  
  // 3. Provide messages to the client-side provider for hydration safety
  const messages = use(getMessages());

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <FirebaseClientProvider>
          <AuthLoadingBarrier>
            <GlobalErrorBoundary>
              <LazyMotion features={domMax} strict>
                <ComplianceProvider>
                  <HydratedStateGuard>
                    <DeferredBackgroundServices />
                    <div className="relative flex min-h-screen flex-col overflow-hidden">
                      <TopBar />
                      <main className="flex-1 pb-24 pt-16 h-full overflow-y-auto">
                        {children}
                      </main>
                      <BottomNav />
                    </div>
                  </HydratedStateGuard>
                  <Toaster />
                </ComplianceProvider>
              </LazyMotion>
            </GlobalErrorBoundary>
          </AuthLoadingBarrier>
        </FirebaseClientProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
