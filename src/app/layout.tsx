import React from 'react';

/**
 * @fileOverview Absolute Root Pass-through (Next.js 15 Static Optimized).
 * Refactored to a minimal node to prevent "Hydration Lock" caused by nested HTML tags.
 * The primary shell with <html> and <body> is handled in the localized [locale]/layout.tsx.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
