'use client';

import React, { Suspense } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { ThemeProvider } from '@/components/theme-provider';
import { FirebaseClientProvider } from '@/firebase';
import { TopBar } from '@/components/layout/TopBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import { Toaster } from '@/components/ui/toaster';
import { LazyMotion, domMax } from 'framer-motion';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { ComplianceProvider } from '@/components/compliance-provider';

/**
 * @fileOverview Localized Ecosystem Engine.
 * Refactored to act as a pure injection wrapper.
 * Satisfies Next.js 15 async params and eliminates redundant document markers.
 */

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Safe extraction of locale node from Next.js 15 params promise
  const { locale } = React.use(params);

  return (
    <NextIntlClientProvider locale={locale} messages={{}}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <FirebaseClientProvider>
          <GlobalErrorBoundary>
            <LazyMotion features={domMax} strict>
              <ComplianceProvider>
                <HydratedStateGuard>
                  <DeferredBackgroundServices />
                  <div className="relative flex min-h-screen flex-col overflow-hidden">
                    <Suspense fallback={<div className="h-16 w-full bg-background/50 border-b animate-pulse" />}>
                      <TopBar />
                    </Suspense>
                    
                    <main className="flex-1 pb-24 pt-16 h-full overflow-y-auto">
                      <AuthLoadingBarrier>
                        {children}
                      </AuthLoadingBarrier>
                    </main>
                    
                    <Suspense fallback={<div className="h-16 w-full bg-background/50 border-t animate-pulse fixed bottom-0" />}>
                      <BottomNav />
                    </Suspense>
                  </div>
                </HydratedStateGuard>
                <Toaster />
              </ComplianceProvider>
            </LazyMotion>
          </GlobalErrorBoundary>
        </FirebaseClientProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
