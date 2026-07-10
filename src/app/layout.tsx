import type { Metadata, Viewport } from 'next';
import './globals.css';

/**
 * @fileOverview Absolute Root Layout Shell.
 * 
 * CRITICAL: This node acts as a minimal pass-through for Next.js.
 * To resolve 'ChunkLoadError' and 'Hydration Mismatch', we avoid nesting <html> 
 * and <body> tags here, as they are provided by the localized layout in [locale]/layout.tsx.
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
  // Pass-through node to prevent duplicate <html> tags across the hierarchy.
  return children;
}
