
import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as HotToaster } from 'react-hot-toast';
import { ThemeProvider } from '@/components/theme-provider';
import { SiteHeader } from '@/components/site-header';
import { FirebaseClientProvider } from '@/firebase';
import { BottomNav } from '@/components/bottom-nav';
import { ServiceWorkerRegistrar } from '@/components/service-worker-registrar';
import { SwipeWrapper } from '@/components/swipe-wrapper';
import { CategoryNav } from '@/components/category-nav';
import { LifestyleWidget } from '@/components/lifestyle-widget';
import { SubCategoryNav } from '@/components/sub-category-nav';
import { ChatbotWidget } from '@/components/chatbot-widget';
import { CallProvider } from '@/components/call-provider';
import { ShortcutProvider } from '@/components/shortcut-provider';
import { ComplianceProvider } from '@/components/compliance-provider';
import { LoginAlert } from '@/components/login-alert';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { PermissionsFlow } from '@/components/onboarding/PermissionsFlow';
import { FeatureTour } from '@/components/onboarding/FeatureTour';
import { PersonalisationFlow } from '@/components/onboarding/PersonalisationFlow';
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
  title: {
    default: 'Jefis | Digital Lifestyle Ecosystem',
    template: '%s | Jefis'
  },
  description: 'The high-performance platform for commerce, social interaction, and tactical gaming across East Africa.',
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    locale: 'en_TZ',
    url: 'https://jefis-ecosystem.web.app',
    siteName: 'Jefis | Digital Lifestyle Ecosystem',
    title: 'Jefis | Digital Lifestyle Ecosystem',
    description: 'Unified commerce, social interaction, and tactical gaming in one ecosystem.',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Jefis Ecosystem Branding',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jefis | Digital Lifestyle Ecosystem',
    description: 'Unified commerce, social, and gaming.',
    images: ['/logo.png'],
  },
  appleWebApp: {
    title: 'Jefis Ecosystem',
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  themeColor: '#d9480f',
  width: 'device-width',
  initialScale: 1,
};

function GlobalLoadingFallback() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-[9999]">
      <div className="relative animate-in zoom-in duration-500 flex flex-col items-center gap-6">
          <div className="relative h-24 w-24 rounded-full overflow-hidden shadow-2xl border-4 border-primary/20 animate-pulse">
            <Image src="/logo.png" alt="Jefis" fill className="object-cover" />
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
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <head>
        <link rel="manifest" href="/manifest.json" />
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
                  <PermissionsFlow />
                  <FeatureTour />
                  <PersonalisationFlow />
                  <div className="relative flex min-h-screen flex-col overflow-hidden">
                    <SiteHeader />
                    <div className="fixed top-16 z-30 w-full border-b bg-background/95 backdrop-blur-sm">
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
                    <div className="fixed bottom-20 right-4 z-40 flex flex-col gap-4">
                      <ChatbotWidget />
                      <LifestyleWidget />
                    </div>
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
