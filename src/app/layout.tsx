import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { SiteHeader } from '@/components/site-header';
import { FirebaseClientProvider } from '@/firebase';
import { BottomNav } from '@/components/bottom-nav';
import { ServiceWorkerRegistrar } from '@/components/service-worker-registrar';
import { SwipeWrapper } from '@/components/swipe-wrapper';

export const metadata: Metadata = {
  title: 'Simu Ze2',
  description: 'Find the best phone deals from wholesalers and retailers.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body
        className={cn('min-h-screen bg-background font-body antialiased')}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            <ServiceWorkerRegistrar />
            <div className="relative flex min-h-screen flex-col overflow-x-hidden">
              <SiteHeader />
              <main className="flex-1 pb-24 pt-16 h-full">
                <SwipeWrapper>{children}</SwipeWrapper>
              </main>
              <BottomNav />
            </div>
            <Toaster />
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
