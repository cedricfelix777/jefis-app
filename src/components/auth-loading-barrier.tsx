'use client';

import React from 'react';
import { useFirebase } from '@/firebase';
import Image from 'next/image';

function GlobalLoadingFallback() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-[9999]">
      <div className="relative animate-in zoom-in duration-500 flex flex-col items-center gap-6">
          <div className="relative h-24 w-24 rounded-full overflow-hidden shadow-2xl border-4 border-primary/20 animate-pulse bg-background">
            <Image src="/logo.png" alt="Jefis" fill className="object-cover" priority />
          </div>
          <div className="flex flex-col items-center gap-1">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary">Jefis</h2>
            <div className="h-1 w-24 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-progress-indefinite" />
            </div>
          </div>
      </div>
    </div>
  );
}

export function AuthLoadingBarrier({ children }: { children: React.ReactNode }) {
    const services = useFirebase();
    
    // If services are not initialized or user state is still resolving
    if (!services || services.isUserLoading) {
        return <GlobalLoadingFallback />;
    }
    
    return <>{children}</>;
}
