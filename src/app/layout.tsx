import type { Metadata, Viewport } from 'next';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import '@livekit/components-styles';
import { cn } from '@/lib/utils';
import { Suspense } from 'react';

/**
 * @fileOverview Absolute Root Layout Shell.
 * Objectives:
 * 1. Provide the mandatory HTML/Body structure required by Next.js.
 * 2. Load global fonts and CSS variables.
 * 3. Minimal execution to prevent ChunkLoadErrors during boot.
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <body className={cn(
        'min-h-screen bg-background font-sans antialiased',
        ptSans.variable,
        notoSerif.variable,
        courierPrime.variable
      )}>
        <Suspense fallback={<div className="h-screen w-screen bg-black" />}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
