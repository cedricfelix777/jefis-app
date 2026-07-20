'use client';

import React, { useState, useEffect } from 'react';

interface HydratedStateGuardProps {
  children: React.ReactNode;
}

/**
 * @fileOverview High-Fidelity Hydration Guard for Jefis Ecosystem.
 * Ensures the UI enters the "Visible" state immediately after client-side hydration.
 */
export function HydratedStateGuard({ children }: HydratedStateGuardProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Neural Pulse: Execute mounting immediately to prevent "Deadlock" freezes.
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    /**
     * Stable Geometric Structural Placeholder.
     * Matches layout dimensions with zero opacity to anchor the DOM tree.
     */
    return (
      <div 
        className="w-full min-h-screen opacity-0 pointer-events-none bg-background" 
        aria-hidden="true"
      />
    );
  }

  return <>{children}</>;
}
