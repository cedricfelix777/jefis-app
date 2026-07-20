'use client';

import { useState, useEffect, useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';

/**
 * @fileOverview High-Fidelity Hydration-Safe Time Node.
 * Hardened: Calculation is strictly memoized and deferred to post-mount 
 * to eliminate Next.js 15 server/client timestamp mismatches.
 */
export function RelativeTime({ date }: { date: string | Date | number | any }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const timeString = useMemo(() => {
    if (!mounted || !date) return "...";
    
    try {
      const dateObj = date?.toDate ? date.toDate() : (typeof date === 'string' || typeof date === 'number' ? new Date(date) : date);
      
      if (!dateObj || isNaN(dateObj.getTime())) {
          return "recently";
      }

      return formatDistanceToNow(dateObj, { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  }, [date, mounted]);

  return <span className={cn(!mounted && "opacity-40 italic")}>{timeString}</span>;
}

import { cn } from '@/lib/utils';
