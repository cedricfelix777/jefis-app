import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as HotToaster } from 'react-hot-toast';
import { ThemeProvider } from '@/components/theme-provider';
import { TopBar } from '@/components/layout/TopBar';
import { FirebaseClientProvider } from '@/firebase';
import { BottomNav } from '@/components/layout/BottomNav';
import { ServiceWorkerRegistrar } from '@/components/service-worker-registrar';
import { SwipeWrapper } from '@/components/swipe-wrapper';
import { CategoryNav } from '@/components/category-nav';
import { SubCategoryNav } from '@/components/sub-category-nav';
import { CallProvider } from '@/components/call-provider';
import { ShortcutProvider } from '@/components/shortcut-provider';
import { ComplianceProvider } from '@/components/compliance-provider';
import { LoginAlert } from '@/components/login-alert';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { PermissionsFlow } from '@/components/onboarding/PermissionsFlow';
import { FeatureTour } from '@/components/onboarding/FeatureTour';
import { PersonalisationFlow } from '@/components/onboarding/PersonalisationFlow';
import { FloatingButtons } from '@/components/ui/floating-buttons';
import { InteractionListener } from '@/components/interaction-listener';
import { Suspense } from 'react';
import Image from 'next/image';

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-sans',
});

const notoSerif = Noto_Serif({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-serif',
});

const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://jefis-ecosystem.web.app'),
  title: 'Jefis | Digital Lifestyle Ecosystem',
  description: 'The high-performance Digital Lifestyle Ecosystem for commerce, social interaction, and tactical gaming across East Africa.',
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' }
    ],
    apple: '/apple-touch-icon.png',
    shortcut: '/favicon.ico',
  },
  openGraph: {
    title: 'Jefis | Digital Lifestyle Ecosystem',
    description: 'Unified commerce, social, and gaming.',
    url: 'https://jefis-ecosystem.web.app',
    siteName: 'Jefis',
    images: [
      {
        url: 'https://jefis-ecosystem.web.app/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Jefis Branding',
      },
    ],
    locale: 'en_TZ',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jefis | Digital Lifestyle Ecosystem',
    description: 'Unified commerce, social, and gaming.',
    images: ['https://jefis-ecosystem.web.app/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#d9480f' },
    { media: '(prefers-color-scheme: dark)', color: '#1a0a2e' },
  ],
  width: 'device-width',
  initialScale: 1,
};

function GlobalLoadingFallback() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-[9999]">
      <div className="relative animate-in zoom-in duration-500 flex flex-col items-center gap-6">
          <div className="relative h-24 w-24 rounded-full overflow-hidden shadow-2xl border-4 border-primary/20 animate-pulse bg-background">
            <Image src="/logo.png" alt="Jefis" fill className="object-cover" priority />
          </div>
          <div className="flex flex-col items-center gap-1">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary">Jefis</h2>
            <div className="h-1 w-24 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-progress-indefinite" />
            </div>
          </div>
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const skipOnboarding = process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true';

  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        
        {/* Apple Splash Screens synchronized with generation script */}
        <link rel="apple-touch-startup-image" media="(device-width: 390px)" href="/splash-iphone14.png" />
        <link rel="apple-touch-startup-image" media="(device-width: 414px)" href="/splash-iphoneX.png" />
        <link rel="apple-touch-startup-image" href="/apple-touch-icon.png" />
        
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Jefis" />
      </head>
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased',
          ptSans.variable,
          notoSerif.variable,
          courierPrime.variable
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            <GlobalErrorBoundary>
              <ShortcutProvider>
                <ComplianceProvider>
                  <ServiceWorkerRegistrar />
                  <CallProvider />
                  <LoginAlert />
                  <InteractionListener />
                  {!skipOnboarding && (
                    <>
                      <PermissionsFlow />
                      <FeatureTour />
                      <PersonalisationFlow />
                    </>
                  )}
                  <div className="relative flex min-h-screen flex-col overflow-hidden">
                    <TopBar />
                    <div className="fixed top-16 z-30 w-full border-b bg-background/95 backdrop-blur-sm shadow-sm">
                      <CategoryNav />
                      <SubCategoryNav />
                    </div>
                    <main className="flex-1 pb-24 pt-40 h-full overflow-y-auto overflow-x-hidden">
                      <SwipeWrapper>
                        <Suspense fallback={<GlobalLoadingFallback />}>
                          {children}
                        </Suspense>
                      </SwipeWrapper>
                    </main>
                    <FloatingButtons />
                    <BottomNav />
                  </div>
                  <Toaster />
                  <HotToaster position="top-center" reverseOrder={false} />
                </ComplianceProvider>
              </ShortcutProvider>
            </GlobalErrorBoundary>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
