'use client';

import { useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Native Redirect Node (Static Optimized).
 * Refactored into a Client Component to prevent white screen freeze during static export.
 * Ensures the app immediately transitions to the localized hub on mobile hardware.
 */
export default function RootPage() {
  const router = useRouter();

  useLayoutEffect(() => {
    // Immediate transition to the localized entry node
    // Using '/en/' with trailing slash to match next.config.ts protocol
    router.replace('/en/');
  }, [router]);

  // Minimal fallback to prevent "white flash" before hydration
  return (
    <main 
      style={{ 
        backgroundColor: '#000', 
        height: '100vh', 
        width: '100vw', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }} 
      aria-hidden="true"
    />
  );
}
