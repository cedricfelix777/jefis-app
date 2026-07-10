import React, { use } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, unstable_setRequestLocale } from 'next-intl/server';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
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
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { LazyMotion, domMax } from 'framer-motion';

/**
 * @fileOverview Localized UI Root Node (Next.js 15 Static Optimized).
 * Refactored to exactly match the requested structure using React 19 use() hook.
 * Anchors the HTML shell to prevent duplicate tags and hydration crashes.
 */

const ptSans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const notoSerif = Noto_Serif({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' });
const courierPrime = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' });

export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; // Declared as a Promise for Next.js 15
}) {
  // 3. Unwrap the params Promise safely using React's use() hook
  const { locale } = use(params);
  
  // Enable static pre-rendering for the localized layout node
  unstable_setRequestLocale(locale);
  
  // 4. Provide messages to the client-side provider for hydration safety
  // In Next.js 15 Server Components, we can unwrap this promise too
  const messages = use(getMessages());

  return (
    <html lang={locale} suppressHydrationWarning className="scrollbar-hide">
      <body suppressHydrationWarning className={cn(
        'min-h-screen bg-background font-sans antialiased',
        ptSans.variable,
        notoSerif.variable,
        courierPrime.variable
      )}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <FirebaseClientProvider>
              <AuthLoadingBarrier>
                <GlobalErrorBoundary>
                  <LazyMotion features={domMax} strict>
                    <ComplianceProvider>
                      <HydratedStateGuard>
                        <DeferredBackgroundServices />
                        <div className="relative flex min-h-screen flex-col overflow-hidden">
                          <TopBar />
                          <main className="flex-1 pb-24 pt-16 h-full overflow-y-auto">
                            {children}
                          </main>
                          <BottomNav />
                        </div>
                      </HydratedStateGuard>
                      <Toaster />
                    </ComplianceProvider>
                  </LazyMotion>
                </GlobalErrorBoundary>
              </AuthLoadingBarrier>
            </FirebaseClientProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}