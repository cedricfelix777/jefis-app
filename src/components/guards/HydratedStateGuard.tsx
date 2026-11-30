"use client";

import React, { useState, useEffect } from 'react';

interface HydratedStateGuardProps {
  children: React.ReactNode;
}

/**
 * @fileOverview High-Fidelity Hydration Guard for React 19.
 * Implements Proportional Skeleton Matching to eliminate CLS during the Next.js 15 handshake.
 * Prevents hydration mismatches from browser-only APIs.
 */
export function HydratedStateGuard({ children }: HydratedStateGuardProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Trigger identity pulse after client mount
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    /**
     * PROPORTIONAL WIREFRAME SKELETON
     * Matches the root flex-basis geometry to prevent layout jumps.
     */
    return (
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-background" aria-hidden="true">
        {/* Header Skeleton */}
        <div className="h-20 w-full bg-background border-b animate-pulse" />
        
        {/* Main Body Skeleton */}
        <main className="flex-1 pb-24 pt-20 h-full bg-background">
            <div className="container py-8 space-y-12">
                 <div className="h-48 w-full bg-muted/10 rounded-[3rem] animate-pulse" />
                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                    {[1,2,3,4].map(i => <div key={i} className="aspect-square bg-muted/5 rounded-[2rem] animate-pulse" />)}
                 </div>
            </div>
        </main>
        
        {/* Bottom Nav Skeleton */}
        <div className="h-16 w-full bg-background border-t fixed bottom-0 z-[100]" />
      </div>
    );
  }

  return <>{children}</>;
}
