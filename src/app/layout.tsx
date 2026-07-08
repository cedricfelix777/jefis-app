import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';
import { ThemeProvider } from '@/components/theme-provider';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import { Toaster } from '@/components/ui/toaster';
import { TopBar } from '@/components/layout/TopBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Suspense } from 'react';
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';

/**
 * @fileOverview Absolute Root Layout for Jefis.
 * Optimized for Static Navigation: The shell loads instantly while content segments 
 * are deferred to the Auth and Hydration barriers.
 */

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(
        'min-h-screen bg-background font-sans antialiased',
        ptSans.variable,
        notoSerif.variable,
        courierPrime.variable
      )}>
        <FirebaseClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <GlobalErrorBoundary>
              {/* Strategic System Deferral: Interactive services load in idle time */}
              <DeferredBackgroundServices />
              
              <div className="relative flex min-h-screen flex-col overflow-hidden">
                {/* 1. Static Shell: Loads instantly without waiting for data or auth */}
                <Suspense fallback={<div className="h-16 w-full bg-background/50 border-b animate-pulse" />}>
                  <TopBar />
                </Suspense>
                
                <main className="flex-1 pb-24 pt-16 h-full overflow-y-auto">
                  {/* 2. Guarded Content: Only the segment content waits for hydration and auth */}
                  <HydratedStateGuard>
                    <AuthLoadingBarrier>
                      {children}
                    </AuthLoadingBarrier>
                  </HydratedStateGuard>
                </main>
                
                <Suspense fallback={<div className="h-16 w-full bg-background/50 border-t animate-pulse fixed bottom-0" />}>
                  <BottomNav />
                </Suspense>
              </div>
              <Toaster />
            </GlobalErrorBoundary>
          </ThemeProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
