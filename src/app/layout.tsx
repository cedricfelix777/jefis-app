import type { Metadata, Viewport } from 'next';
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
import { AuthRouteGuard } from '@/components/guards/AuthRouteGuard';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { LazyMotion, domMax } from 'framer-motion';
import { Suspense } from 'react';
import { AppProviders } from '@/components/providers/AppProviders';
import { AppTour } from '@/components/onboarding/AppTour';

/**
 * @fileOverview Root Layout Architecture (Static Optimized).
 * Standardized Provider Tree: Theme -> Firebase -> App Logic -> Hydration Guard.
 * HARDENED: Includes global ChunkLoadError monitor to ensure resilience in proxied environments.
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <head>
        {/* RESILIENCE NODE: Capture ChunkLoadErrors globally and refresh manifest if sync is lost */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('error', function(event) {
                var isChunkError = event.message && (
                  event.message.indexOf('ChunkLoadError') !== -1 || 
                  event.message.indexOf('Loading chunk') !== -1 ||
                  event.message.indexOf('Failed to fetch dynamically') !== -1
                );
                if (isChunkError) {
                  console.warn('🌿 Jefis Sync: Manifest mismatch detected. Re-aligning ecosystem nodes...');
                  window.location.reload();
                }
              }, true);
            `,
          }}
        />
      </head>
      <body className={cn('min-h-screen bg-background font-sans antialiased', ptSans.variable, notoSerif.variable, courierPrime.variable)}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <FirebaseClientProvider>
            <AppProviders>
              <AuthLoadingBarrier>
                <GlobalErrorBoundary>
                  <LazyMotion features={domMax} strict>
                    <ComplianceProvider>
                      <HydratedStateGuard>
                          <AuthRouteGuard>
                              <DeferredBackgroundServices />
                              <AppTour />
                              <div className="relative flex min-h-screen flex-col overflow-hidden">
                                <Suspense fallback={<div className="h-20 w-full bg-background/50 border-b animate-pulse" />}>
                                  <TopBar />
                                </Suspense>
                                
                                <main className="flex-1 pb-24 pt-20 h-full overflow-y-auto">
                                  {children}
                                </main>
                                
                                <Suspense fallback={<div className="h-16 w-full bg-background/50 border-t animate-pulse fixed bottom-0" />}>
                                  <BottomNav />
                                </Suspense>
                              </div>
                          </AuthRouteGuard>
                      </HydratedStateGuard>
                      <Toaster />
                    </ComplianceProvider>
                  </LazyMotion>
                </GlobalErrorBoundary>
              </AuthLoadingBarrier>
            </AppProviders>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
