'use client';

import React, { useState, useEffect } from 'react';

interface HydratedStateGuardProps {
  children: React.ReactNode;
}

/**
 * @fileOverview High-Fidelity Hydration Guard.
 * Implements Proportional Skeleton Matching to eliminate CLS during the Next.js 15 handshake.
 */
export function HydratedStateGuard({ children }: HydratedStateGuardProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    /**
     * PROPORTIONAL WIREFRAME SKELETON
     * Matches the root flex-basis geometry of layout.tsx:
     * Header: 64px, Main: flex-1, BottomNav: 64px.
     */
    return (
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-background" aria-hidden="true">
        {/* Header Skeleton */}
        <div className="h-16 w-full bg-background border-b animate-pulse" />
        
        {/* Main Body Skeleton */}
        <main className="flex-1 pb-24 pt-16 h-full bg-background" />
        
        {/* Bottom Nav Skeleton */}
        <div className="h-16 w-full bg-background border-t fixed bottom-0 z-[100]" />
      </div>
    );
  }

  return <>{children}</>;
}