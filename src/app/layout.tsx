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
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-body',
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
  title: {
    default: 'Jefis | Digital Lifestyle Ecosystem',
    template: '%s | Jefis'
  },
  description: 'Your all-in-one platform for commerce, social, gaming, and lifestyle',
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    locale: 'en_TZ',
    url: 'https://jefis-ecosystem.web.app',
    siteName: 'Jefis | Digital Lifestyle Ecosystem',
    title: 'Jefis | Digital Lifestyle Ecosystem',
    description: 'Your all-in-one platform for commerce, social, gaming, and lifestyle',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Jefis | Digital Lifestyle Ecosystem',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jefis | Digital Lifestyle Ecosystem',
    description: 'Your all-in-one platform for commerce, social, gaming, and lifestyle',
    images: ['/logo.png'],
  },
  appleWebApp: {
    title: 'Jefis | Digital Lifestyle Ecosystem',
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  themeColor: '#d9480f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

function NavFallback() {
  return <div className="h-12 w-full bg-muted/10 animate-pulse" />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body
        className={cn(
          'min-h-screen bg-background font-body antialiased',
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
                  <div className="relative flex min-h-screen flex-col overflow-hidden">
                    <Suspense fallback={<div className="h-16 w-full bg-background border-b" />}>
                      <SiteHeader />
                    </Suspense>
                    <div className="fixed top-16 z-30 w-full border-b bg-background/95 backdrop-blur-sm">
                      <Suspense fallback={<NavFallback />}>
                        <CategoryNav />
                      </Suspense>
                      <Suspense fallback={<NavFallback />}>
                        <SubCategoryNav />
                      </Suspense>
                    </div>
                    <main className="flex-1 pb-24 pt-40 h-full overflow-y-auto">
                      <SwipeWrapper>
                        <Suspense fallback={
                          <div className="flex h-full items-center justify-center bg-background min-h-[60vh]">
                            <div className="relative animate-in zoom-in duration-500">
                                <Image src="/logo.png" alt="Jefis" width={80} height={80} className="rounded-full shadow-2xl animate-pulse" />
                                <div className="absolute inset-0 blur-2xl bg-primary/20 -z-10 animate-pulse" />
                            </div>
                          </div>
                        }>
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
