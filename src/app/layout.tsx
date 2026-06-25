import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as HotToaster } from 'react-hot-toast';
import { ThemeProvider } from '@/components/theme-provider';
import { TopBar } from '@/components/layout/TopBar';
import { FirebaseClientProvider, logFirebaseInfo } from '@/firebase';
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
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';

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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://jefis.app'),
  title: 'JEFIS | Digital Lifestyle Ecosystem',
  description: 'A high-performance all-in-one platform for commerce, social interaction, tactical gaming, and strategic lifestyle management for the GLOBAL DIGITAL COMMUNITY.',
  
  // Manifest link
  manifest: '/manifest.json',
  
  // Apple Web App
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'JEFIS'
  },
  
  // Format detection
  formatDetection: {
    telephone: false
  },
  
  // Icons
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' }
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180' }
    ],
    shortcut: ['/favicon.ico']
  },
  
  // OpenGraph for social media
  openGraph: {
    type: 'website',
    url: 'https://jefis.app',
    title: 'JEFIS - Digital Lifestyle Ecosystem',
    description: 'Commerce, social, gaming, and lifestyle tools for the GLOBAL DIGITAL COMMUNITY',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'JEFIS App Preview'
      }
    ]
  },
  
  // Twitter Card
  twitter: {
    card: 'summary_large_image',
    title: 'JEFIS - Digital Lifestyle Ecosystem',
    description: 'All-in-one platform for the GLOBAL DIGITAL COMMUNITY',
    images: ['/og-image.png']
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#9C27B0'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const skipOnboarding = process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true';

  // Initialize performance node logging
  if (typeof window !== 'undefined') {
    logFirebaseInfo();
  }

  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <head>
        {/* DNS Pre-resolution nodes for high-speed ecosystem discovery */}
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://picsum.photos" />
        <link rel="dns-prefetch" href="https://assets.mixkit.co" />
        <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
        <link rel="dns-prefetch" href="https://storage.googleapis.com" />
        
        {/* Establish early TLS handshakes for media streams */}
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://picsum.photos" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://assets.mixkit.co" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://firebaseapp.com" />
        <link rel="preconnect" href="https://firebaseappcheck.googleapis.com" />

        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="JEFIS" />
        
        <meta name="theme-color" content="#9C27B0" />
        <meta name="msapplication-TileColor" content="#9C27B0" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="64x64" href="/favicon-64x64.png" />
        
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" crossOrigin="use-credentials" />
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
            <AuthLoadingBarrier>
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
                          {children}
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
            </AuthLoadingBarrier>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
