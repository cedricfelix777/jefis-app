'use client';

import React, { useContext, useState, useEffect } from 'react';
import { FirebaseContext } from '@/firebase/provider';
import Image from 'next/image';

/**
 * @fileOverview Hardened Auth Barrier with Safety Release.
 * Uses a 5-second tactical timeout to prevent the "Infinite Loading" loop.
 * If identity sync takes too long, the barrier force-hydrates the application.
 */

function GlobalLoadingFallback() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-[9999]">
      <div className="relative animate-in zoom-in duration-500 flex flex-col items-center gap-6">
          <div className="relative h-24 w-24 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-primary/20 animate-pulse bg-background">
            <Image 
              src="/logo.png" 
              alt="Jefis" 
              fill 
              sizes="96px" 
              className="object-cover" 
              priority 
              unoptimized 
            />
          </div>
          <div className="flex flex-col items-center gap-1">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary">Jefis</h2>
            <div className="h-1 w-24 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-progress-indefinite" />
            </div>
            <p className="text-[8px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-40 mt-2">Synchronizing Node...</p>
          </div>
      </div>
      <style jsx global>{`
        @keyframes progress-indefinite {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-progress-indefinite {
          animation: progress-indefinite 1.5s infinite linear;
          width: 100%;
        }
      `}</style>
    </div>
  );
}

export function AuthLoadingBarrier({ children }: { children: React.ReactNode }) {
    const context = useContext(FirebaseContext);
    const [isForced, setIsForced] = useState(false);

    useEffect(() => {
        // SAFETY RELEASE PROTOCOL:
        // Force hydration after 5 seconds if auth signal is hanging
        const timer = setTimeout(() => {
            if (context?.isUserLoading) {
                console.warn("Jefis Sync: Auth handshake delayed. Engaging Safety Release Node.");
                setIsForced(true);
            }
        }, 5000);
        return () => clearTimeout(timer);
    }, [context?.isUserLoading]);
    
    // If services are missing or loading, show branded fallback unless forced
    if (!context || !context.areServicesAvailable || (context.isUserLoading && !isForced)) {
        return <GlobalLoadingFallback />;
    }
    
    return <>{children}</>;
}
