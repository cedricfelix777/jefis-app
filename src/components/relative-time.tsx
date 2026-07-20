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
    // Identity Pulse: Only allow time calculation after client-side mount
    setMounted(true);
  }, []);

  const timeString = useMemo(() => {
    if (!mounted || !date) return "...";
    
    try {
      // 1. Resolve date node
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

  // Use suppressHydrationWarning for the specific span to handle micro-second drifts
  return (
    <span 
        suppressHydrationWarning 
        className={cn(!mounted && "opacity-40 italic")}
    >
        {timeString}
    </span>
  );
}
