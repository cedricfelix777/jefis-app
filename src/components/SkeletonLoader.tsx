'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonLoaderProps {
  count?: number;
  className?: string;
}

/**
 * @fileOverview Universal High-Fidelity Skeleton Loader.
 * Provides pulsing placeholder nodes for data-fetching components.
 */
export function SkeletonLoader({ count = 3, className }: SkeletonLoaderProps) {
  return (
    <div className={cn("space-y-6 w-full p-4 animate-in fade-in duration-500", className)}>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-muted animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 rounded-full bg-muted animate-pulse" />
              <div className="h-2 w-1/4 rounded-full bg-muted animate-pulse opacity-60" />
            </div>
          </div>
          <div className="h-48 w-full rounded-[2.5rem] bg-muted animate-pulse" />
        </div>
      ))}
    </div>
  );
}
