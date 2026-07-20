'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

/**
 * @fileOverview High-Fidelity Hydration-Safe Time Node.
 * Strictly defers time calculation to the client to eliminate SSR mismatches.
 */
export function RelativeTime({ date }: { date: string | Date | number | any }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Neural Placeholder: Matches server output to prevent hydration jerk
  if (!mounted || !date) {
    return <span className="opacity-40 italic">...</span>;
  }

  try {
    const dateObj = date?.toDate ? date.toDate() : (typeof date === 'string' || typeof date === 'number' ? new Date(date) : date);
    
    if (!dateObj || isNaN(dateObj.getTime())) {
        return <span className="italic opacity-40">recently</span>;
    }

    return <>{formatDistanceToNow(dateObj, { addSuffix: true })}</>;
  } catch (e) {
    return <span className="italic opacity-40">recently</span>;
  }
}
