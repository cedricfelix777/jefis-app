'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import '@livekit/components-styles';
import { cn } from '@/lib/utils';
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
 * @fileOverview Root Layout Architecture (Mobile Optimized).
 * Refactored to Client Component to prevent white-screen freezes in Capacitor.
 * Corrected LiveKit CSS import to standard package entry point.
 */

const ptSans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const notoSerif = Noto_Serif({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' });
const courierPrime = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 1. Instant Paint Protocol: Return minimal black shell if not yet mounted
  if (!isMounted) {
    return (
      <html lang="en" suppressHydrationWarning className="scrollbar-hide">
        <head>
          <title>JEFIS | Digital Lifestyle Ecosystem</title>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
        </head>
        <body style={{ background: '#000' }} suppressHydrationWarning />
      </html>
    );
  }

  // 2. Full Hydration Node: Render provider tree only after mounting
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <head>
        <title>JEFIS | Digital Lifestyle Ecosystem</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      </head>
      <body 
        className={cn('min-h-screen bg-background font-sans antialiased', ptSans.variable, notoSerif.variable, courierPrime.variable)}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <FirebaseClientProvider>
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
                            <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
                              {children}
                            </Suspense>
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
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
