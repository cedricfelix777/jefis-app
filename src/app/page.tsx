'use client';

import { useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

/**
 * @fileOverview Native Redirect Node.
 * In a static export (Capacitor), server-side redirects do not function.
 * This client-side node detects the environment and pushes to the localized hub.
 */
export default function RootPage() {
  const router = useRouter();

  useLayoutEffect(() => {
    // Immediate transition to the localized entry node (defaulting to English)
    router.replace('/en/');
  }, [router]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#050505]">
      <div className="relative h-24 w-24 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-primary/20 animate-pulse bg-background">
         <Image 
            src="/logo.png" 
            alt="Jefis" 
            fill 
            className="object-cover"
            priority
            unoptimized
         />
      </div>
      <p className="mt-8 text-[10px] font-black uppercase tracking-[0.4em] text-white/20 animate-pulse">Syncing Ecosystem Node</p>
    </div>
  );
}
