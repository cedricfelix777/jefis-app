import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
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
import { Suspense } from 'react';

/**
 * @fileOverview Root Layout Architecture for Jefis.
 * Optimized for React 19 Concurrent rendering.
 * Enabled Partial Prerendering (PPR) for instant static shell delivery.
 */

// Opt into Partial Prerendering
export const experimental_ppr = true;

const ptSans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const notoSerif = Noto_Serif({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' });
const courierPrime = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'JEFIS | Digital Lifestyle Ecosystem',
  description: 'A high-performance all-in-one platform for the GLOBAL DIGITAL COMMUNITY.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <body className={cn('min-h-screen bg-background font-sans antialiased', ptSans.variable, notoSerif.variable, courierPrime.variable)}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <FirebaseClientProvider>
            <AuthLoadingBarrier>
              <GlobalErrorBoundary>
                <LazyMotion features={domMax} strict>
                  <ComplianceProvider>
                    <HydratedStateGuard>
                        <DeferredBackgroundServices />
                        <div className="relative flex min-h-screen flex-col overflow-hidden">
                          {/* Navigation nodes wrapped in Suspense for PPR static shell support */}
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
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
