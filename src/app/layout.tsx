import type { Metadata, Viewport } from 'next';
import './globals.css';

/**
 * @fileOverview Absolute Root Layout Shell.
 * 
 * CRITICAL: This node acts as a minimal pass-through for Next.js.
 * We avoid nesting <html> and <body> tags here to prevent duplicate tags
 * and 'ChunkLoadError' when the localized sub-layout mounts.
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
