'use client';

import { useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Native Redirect Node.
 * In a static export (Capacitor), server-side redirects do not function.
 * This client-side node detects the environment and pushes to the localized hub.
 */
export default function RootPage() {
  const router = useRouter();

  useLayoutEffect(() => {
    // Immediate transition to the localized entry node
    router.replace('/en/');
  }, [router]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#1a0a2e]">
      <div className="relative h-20 w-20 rounded-3xl overflow-hidden shadow-2xl border-4 border-primary/20 animate-pulse bg-background">
         <img src="/logo.png" alt="Jefis" className="w-full h-full object-cover" />
      </div>
      <p className="mt-6 text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Syncing Ecosystem Node</p>
    </div>
  );
}
