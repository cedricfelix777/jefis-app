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
 * @fileOverview Root Layout Architecture (Static Optimized).
 * Hardened with AuthRouteGuard and AppProviders for high-fidelity state.
 */
export const metadata: Metadata = {
  title: 'JEFIS | Digital Lifestyle Ecosystem',
  description: 'A high-performance all-in-one platform for the GLOBAL DIGITAL COMMUNITY.',
  manifest: '/manifest.json',
  robots: {
    index: false,
    follow: false,
  },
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
  viewportFit: 'cover',
  themeColor: '#D9480F',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://firebasestorage.googleapis.com" />
        
        {/* INSTANT-RENDER SPLASH */}
        <style dangerouslySetInnerHTML={{ __html: `
          #jefis-initial-splash {
            position: fixed;
            inset: 0;
            background: #fdf2f0; /* Default light surface */
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            transition: opacity 0.4s ease-out;
          }
          .dark #jefis-initial-splash {
            background: #09090b;
          }
          .splash-logo {
            width: 70px;
            height: 70px;
            border-radius: 20px;
            background: #d9480f;
            box-shadow: 0 0 40px rgba(217, 72, 15, 0.3);
            animation: jefisPulse 1.8s infinite ease-in-out;
          }
          @keyframes jefisPulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(0.92); opacity: 0.7; }
          }
          .hydrated #jefis-initial-splash {
            opacity: 0;
            pointer-events: none;
          }
        `}} />
      </head>
      <body className={cn('min-h-screen bg-background font-sans antialiased selection:bg-primary/20', ptSans.variable, notoSerif.variable, courierPrime.variable)}>
        <div id="jefis-initial-splash">
          <div className="splash-logo" />
        </div>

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
        
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('load', () => {
            document.documentElement.classList.add('hydrated');
          });
        `}} />
      </body>
    </html>
  );
}
