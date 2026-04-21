import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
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
    default: 'Simu Ze2 | Electronics Marketplace & Social Hub',
    template: '%s | Simu Ze2'
  },
  description: 'Find the best deals on phones, laptops, and gadgets in Tanzania. Connect with verified sellers, watch business reels, and join the community.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Simu Ze2',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'Simu Ze2',
    title: 'Simu Ze2 | Premium Electronics Marketplace',
    description: 'Discover verified sellers and the best tech deals across Tanzania.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1592323360850-e317605f0526?w=1200&h=630&q=80',
        width: 1200,
        height: 630,
        alt: 'Simu Ze2 Marketplace Preview',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Simu Ze2 | Tech Marketplace',
    description: 'The heartbeat of electronics in Tanzania.',
    images: ['https://images.unsplash.com/photo-1592323360850-e317605f0526?w=1200&h=630&q=80'],
  },
};

export const viewport: Viewport = {
  themeColor: '#d9480f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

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
              <ShortcutProvider>
                <ServiceWorkerRegistrar />
                <CallProvider />
                <div className="relative flex min-h-screen flex-col overflow-hidden">
                  <SiteHeader />
                  <div className="fixed top-16 z-30 w-full border-b bg-background/95 backdrop-blur-sm">
                    <CategoryNav />
                    <SubCategoryNav />
                  </div>
                  <main className="flex-1 pb-24 pt-40 h-full overflow-y-auto">
                    <SwipeWrapper>{children}</SwipeWrapper>
                  </main>
                  <div className="fixed bottom-20 right-4 z-40 flex flex-col gap-4">
                    <ChatbotWidget />
                    <LifestyleWidget />
                  </div>
                  <BottomNav />
                </div>
                <Toaster />
              </ShortcutProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}