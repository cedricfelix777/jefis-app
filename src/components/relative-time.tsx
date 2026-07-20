'use client';

import { useState, useEffect, useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Hydration-Safe Time Node.
 * Hardened to prevent Next.js 15 hydration mismatches by deferring dynamic calculations
 * until after the client-side mount. Uses a layout-stable skeleton to prevent CLS.
 * 
 * Logic:
 * 1. Server/Initial Client: Renders a predictable skeleton bar.
 * 2. Post-Mount: Calculates and fades in the relative time string.
 */
export function RelativeTime({ date }: { date: string | Date | number | any }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Identity Pulse: Trigger hydration verified state.
    setMounted(true);
  }, []);

  const timeString = useMemo(() => {
    if (!date) return null;
    
    try {
      // Resolve date node safely from Firestore (.toDate()) or standard JS formats.
      const dateObj = date?.toDate ? date.toDate() : (typeof date === 'string' || typeof date === 'number' ? new Date(date) : date);
      
      if (!dateObj || isNaN(dateObj.getTime())) {
          return "recently";
      }

      return formatDistanceToNow(dateObj, { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  }, [date]);

  // Server-side and Initial Client Pass: Stable skeleton shell to prevent CLS
  if (!mounted) {
    return (
      <span 
        aria-hidden="true"
        className="inline-block w-16 h-3 bg-muted/20 animate-pulse rounded-full align-middle mb-0.5" 
      />
    );
  }

  return (
    <span 
        suppressHydrationWarning 
        className="animate-in fade-in duration-500 transition-opacity"
    >
        {timeString || "recently"}
    </span>
  );
}
