'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Native Redirect Node (Static Optimized).
 * Hardened: Switched to useEffect to prevent main-thread blockage during router init.
 */
export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    // Identity Pulse: Push to localized hub once router coordinate is ready
    router.replace('/en/');
  }, [router]);

  return (
    <div 
      className="h-screen w-screen bg-background flex flex-col items-center justify-center gap-4" 
      aria-hidden="true"
    >
        <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin opacity-20" />
        <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-20">Mapping Coordinates</span>
    </div>
  );
}
