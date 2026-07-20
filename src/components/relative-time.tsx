'use client';

import { useState, useEffect, useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Hydration-Safe Time Node.
 * Hardened: Calculation is strictly deferred to post-mount 
 * to eliminate Next.js 15 server/client timestamp mismatches.
 */
export function RelativeTime({ date }: { date: string | Date | number | any }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Identity Pulse: Only allow time calculation after client-side mount.
    // This resolves the #1 cause of hydration mismatches in Next.js 15.
    setMounted(true);
  }, []);

  const timeString = useMemo(() => {
    if (!mounted || !date) return "...";
    
    try {
      // 1. Resolve date node safely from Firestore or JS Date
      const dateObj = date?.toDate ? date.toDate() : (typeof date === 'string' || typeof date === 'number' ? new Date(date) : date);
      
      if (!dateObj || isNaN(dateObj.getTime())) {
          return "recently";
      }

      // 2. High-precision distance calculation
      return formatDistanceToNow(dateObj, { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  }, [date, mounted]);

  // Use suppressHydrationWarning as a secondary guard for micro-second drifts
  return (
    <span 
        suppressHydrationWarning 
        className={cn("transition-opacity duration-300", !mounted && "opacity-0")}
    >
        {timeString}
    </span>
  );
}
