'use client';

import React from 'react';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';
import { ThemeProvider } from '@/components/theme-provider';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toast';
import { Toaster as UIToaster } from '@/components/ui/toaster';
import { TopBar } from '@/components/layout/TopBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Suspense } from 'react';
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { LazyMotion, domMax } from 'framer-motion';

/**
 * @fileOverview Absolute Root Layout for Jefis.
 * Optimized for Static Export with Suspense boundaries to handle Next.js 15 dynamic hooks.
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
        <FirebaseClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <GlobalErrorBoundary>
              <LazyMotion features={domMax} strict>
                <HydratedStateGuard>
                  <DeferredBackgroundServices />
                  
                  <div className="relative flex min-h-screen flex-col overflow-hidden">
                    <Suspense fallback={<div className="h-16 w-full bg-background/50 border-b animate-pulse" />}>
                      <TopBar />
                    </Suspense>
                    
                    <main className="flex-1 pb-24 pt-16 h-full overflow-y-auto">
                      <AuthLoadingBarrier>
                        {/* CRITICAL: Suspense boundary for static export compatibility with useSearchParams */}
                        <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
                            {children}
                        </Suspense>
                      </AuthLoadingBarrier>
                    </main>
                    
                    <Suspense fallback={<div className="h-16 w-full bg-background/50 border-t animate-pulse fixed bottom-0" />}>
                      <BottomNav />
                    </Suspense>
                  </div>
                  <UIToaster />
                </HydratedStateGuard>
              </LazyMotion>
            </GlobalErrorBoundary>
          </ThemeProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
