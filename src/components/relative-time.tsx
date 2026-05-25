'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

/**
 * @fileOverview A high-fidelity hydration-safe relative time component.
 * Ensures that time strings are only rendered on the client to prevent SSR mismatches.
 */
export function RelativeTime({ date }: { date: string | Date | number | any }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !date) {
    return <span className="opacity-0">...</span>;
  }

  try {
    // Handle Firestore Timestamps
    const dateObj = date?.toDate ? date.toDate() : (typeof date === 'string' || typeof date === 'number' ? new Date(date) : date);
    
    // Safety check for invalid dates
    if (isNaN(dateObj.getTime())) {
        return <span className="italic">recently</span>;
    }

    return <>{formatDistanceToNow(dateObj, { addSuffix: true })}</>;
  } catch (e) {
    return <span className="italic">recently</span>;
  }
}
