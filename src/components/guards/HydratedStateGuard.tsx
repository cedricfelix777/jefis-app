'use client';

import React, { useState, useEffect } from 'react';

interface HydratedStateGuardProps {
  children: React.ReactNode;
}

/**
 * @fileOverview High-Fidelity Hydration Guard.
 * Hardened to prevent Next.js 15 "Internal Node Failure" by ensuring 
 * the DOM tree remains stable during the hydration handshake.
 */
export function HydratedStateGuard({ children }: HydratedStateGuardProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Identity Pulse: Confirm hydration node is verified.
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    /**
     * Stable Geometric Shell.
     * Matches layout background exactly to prevent "flicker" while 
     * the client-side JS takes control of the DOM.
     */
    return (
      <div 
        className="w-full min-h-screen bg-background" 
        aria-hidden="true"
      />
    );
  }

  return <>{children}</>;
}
