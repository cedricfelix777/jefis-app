'use client';

import { useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Native Redirect Node (Static Optimized).
 * In a static export (Capacitor), server-side redirects do not function.
 * This client-side node handles the immediate transition to the localized hub
 * while ensuring zero flash of white space.
 */
export default function RootPage() {
  const router = useRouter();

  useLayoutEffect(() => {
    // Immediate transition to the localized entry node (defaulting to English)
    // Note: /en/ is used to match trailingSlash protocol in next.config.ts
    router.replace('/en/');
  }, [router]);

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
    />
  );
}
