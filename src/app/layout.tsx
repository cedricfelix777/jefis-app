import type { Metadata, Viewport } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Suspense } from 'react';

/**
 * @fileOverview Absolute Root Layout Shell.
 * Objectives:
 * 1. Provide the mandatory entry point for Next.js.
 * 2. Act as a pass-through for localized sub-layouts to prevent nested <html> tags.
 * 3. Minimal execution to resolve ChunkLoadErrors.
 */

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
  // Pass-through node: localized layouts in [locale]/layout.tsx will provide html/body tags
  return children;
}
