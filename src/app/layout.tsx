'use client';

import React, { Suspense } from 'react';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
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
 * @fileOverview Absolute Root Base Shell for Jefis.
 * Consolidates document markers and primary navigation.
 * Bars are rendered here to ensure visibility across all route segments.
 */

const ptSans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const notoSerif = Noto_Serif({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' });
const courierPrime = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <body className={cn(
        'min-h-screen bg-background font-sans antialiased',
        ptSans.variable,
        notoSerif.variable,
        courierPrime.variable
      )}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <FirebaseClientProvider>
            <GlobalErrorBoundary>
              <LazyMotion features={domMax} strict>
                <ComplianceProvider>
                  <HydratedStateGuard>
                    <DeferredBackgroundServices />
                    <div className="relative flex min-h-screen flex-col overflow-hidden">
                      {/* Navigation bars are rendered outside the barrier to prevent "Flash of No Nav" */}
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
      </body>
    </html>
  );
}
