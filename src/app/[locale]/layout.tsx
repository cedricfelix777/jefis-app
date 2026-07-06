'use client';

import React, { Suspense } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { TopBar } from '@/components/layout/TopBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { ComplianceProvider } from '@/components/compliance-provider';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { LazyMotion, domMax } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';

/**
 * @fileOverview Localized UI Framework Wrapper.
 * Restores navigation nodes (TopBar/BottomNav) and essential ecosystem guards.
 * Standardized for Next.js 15 async params.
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
      <AuthLoadingBarrier>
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
                    {children}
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
      </AuthLoadingBarrier>
    </NextIntlClientProvider>
  );
}
