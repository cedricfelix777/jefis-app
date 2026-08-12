'use client';

import { useState, useEffect, useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';

/**
 * @fileOverview High-Fidelity Hydration-Safe Time Node.
 * Hardened to prevent Next.js 15 hydration mismatches by deferring dynamic calculations
 * until after the client-side mount. 
 */
export function RelativeTime({ date }: { date: string | Date | number | any }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const timeString = useMemo(() => {
    if (!date) return "recently";
    
    try {
      let dateObj: Date;

      if (date?.toDate) {
        dateObj = date.toDate();
      } else if (date instanceof Date) {
        dateObj = date;
      } else if (typeof date === 'string' || typeof date === 'number') {
        dateObj = new Date(date);
      } else {
        return "recently";
      }
      
      if (isNaN(dateObj.getTime())) {
          return "recently";
      }

      return formatDistanceToNow(dateObj, { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  }, [date]);

  // Server-side and Initial Client Pass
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
        className="animate-in fade-in duration-500"
    >
        {timeString}
    </span>
  );
}
