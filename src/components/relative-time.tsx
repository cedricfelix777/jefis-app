'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

/**
 * @fileOverview A hydration-safe relative time component.
 * Prevents "Hydration failed" errors by ensuring the time-dependent string
 * is only rendered on the client after mounting.
 */

export function RelativeTime({ date }: { date: string | Date | number }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <span className="opacity-0">...</span>;
  }

  try {
    const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
    return <>{formatDistanceToNow(dateObj, { addSuffix: true })}</>;
  } catch (e) {
    return <>recently</>;
  }
}
