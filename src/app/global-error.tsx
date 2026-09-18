'use client';

import React from 'react';

/**
 * @fileOverview Global Error Boundary for the Jefis Ecosystem.
 * Next.js 15 Requirement: Root-level error boundaries MUST define <html> and <body> tags
 * as they replace the entire root layout when a crash occurs.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-[#09090B] flex items-center justify-center min-h-screen p-6 font-sans">
        <div className="max-w-md w-full text-center space-y-8 animate-in fade-in duration-700">
          <div className="p-8 rounded-[3rem] bg-[#D9480F]/10 border-2 border-[#D9480F]/20 shadow-2xl">
            <h2 className="text-4xl font-black italic uppercase tracking-tighter text-[#D9480F] mb-4">
              System <br/> Fragmented
            </h2>
            <p className="text-white/60 font-medium italic leading-relaxed mb-8">
              &quot;A critical coordinate mismatch occurred in the ecosystem core. Integrity has been maintained.&quot;
            </p>
            <button 
              onClick={() => reset()} 
              className="w-full h-16 rounded-[1.5rem] bg-[#D9480F] text-white font-black uppercase italic tracking-widest shadow-xl shadow-[#D9480F]/20 active:scale-95 transition-all"
            >
              Re-Sync Node
            </button>
          </div>
          <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.4em]">
            Error Hash: {error.digest || 'Internal Transmission Failure'}
          </p>
        </div>
      </body>
    </html>
  );
}