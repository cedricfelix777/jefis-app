'use client';

import { useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Native Redirect Node (Static Optimized).
 * Fixed: Replaced black background with bg-background to prevent "dead" screen during transition.
 */
export default function RootPage() {
  const router = useRouter();

  useLayoutEffect(() => {
    router.replace('/en/');
  }, [router]);

  return (
    <div 
      className="h-screen w-screen bg-background flex items-center justify-center" 
      aria-hidden="true"
    />
  );
}
