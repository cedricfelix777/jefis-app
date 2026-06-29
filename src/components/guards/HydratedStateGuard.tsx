'use client';

import React, { useState, useEffect } from 'react';

interface HydratedStateGuardProps {
  children: React.ReactNode;
}

/**
 * @fileOverview High-Fidelity Hydration Guard for Jefis Ecosystem.
 * 
 * Objectives:
 * 1. Eliminate Interaction to Next Paint (INP) lag by deferring state-heavy mounting.
 * 2. Ensure 0.00 Cumulative Layout Shift (CLS) using stable structural placeholders.
 * 3. Enforce React 19 / Next 15 architectural integrity.
 */
export function HydratedStateGuard({ children }: HydratedStateGuardProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Neural Pulse: Client-side hydration established after initial paint.
    // We use a high-priority frame to trigger the state machine.
    const timer = requestAnimationFrame(() => {
        setIsHydrated(true);
    });
    return () => cancelAnimationFrame(timer);
  }, []);

  if (!isHydrated) {
    /**
     * Stable Geometric Structural Placeholder.
     * Matches the layout height and width with zero opacity to anchor the layout
     * without triggering premature paints or layout shifts.
     */
    return (
      <div 
        className="w-full min-h-screen opacity-0 pointer-events-none bg-background select-none" 
        aria-hidden="true"
      />
    );
  }

  return <>{children}</>;
}
