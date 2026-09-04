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

const ptSans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const notoSerif = Noto_Serif({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' });
const courierPrime = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' });

/**
 * @fileOverview Production-Ready Hybrid Metadata Node.
 * Hardened for native wrapper environments (Capacitor/Median).
 */
export const metadata: Metadata = {
  title: 'JEFIS | Digital Lifestyle Ecosystem',
  description: 'A high-performance all-in-one platform for the GLOBAL DIGITAL COMMUNITY.',
  manifest: '/manifest.json',
  // ANTI-INDEXING PROTOCOL: Prevent crawling of internal ecosystem nodes
  robots: {
    index: false,
    follow: false,
  },
  // STANDALONE CAPABILITY: Enable full-screen hybrid behavior
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Jefis',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // VIEWPORT FIT: Essential for edge-to-edge mobile notches
  viewportFit: 'cover',
  themeColor: '#D9480F',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <head>
        {/* PRECONNECT NODES: Speed up handshake with critical assets */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://firebasestorage.googleapis.com" />
        
        {/* INSTANT-RENDER SPLASH: Inline CSS ensures zero-latency feedback */}
        <style dangerouslySetInnerHTML={{ __html: `
          #jefis-initial-splash {
            position: fixed;
            inset: 0;
            background: #09090b;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            transition: opacity 0.5s ease-out;
          }
          .splash-logo {
            width: 80px;
            height: 80px;
            border-radius: 24px;
            background: #d9480f;
            box-shadow: 0 0 40px rgba(217, 72, 15, 0.3);
            animation: pulse 2s infinite ease-in-out;
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(0.95); opacity: 0.8; }
          }
          .hydrated #jefis-initial-splash {
            opacity: 0;
            pointer-events: none;
          }
        `}} />
      </head>
      <body className={cn('min-h-screen bg-background font-sans antialiased selection:bg-primary/20', ptSans.variable, notoSerif.variable, courierPrime.variable)}>
        {/* INITIAL SPLASH NODE */}
        <div id="jefis-initial-splash">
          <div className="splash-logo" />
        </div>

        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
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
        
        {/* HYDRATION OBSERVER: Signal the splash screen to fade */}
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('load', () => {
            document.documentElement.classList.add('hydrated');
          });
        `}} />
      </body>
    </html>
  );
}
