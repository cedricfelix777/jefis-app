'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonLoaderProps {
  count?: number;
  className?: string;
  variant?: 'card' | 'list' | 'reel';
}

/**
 * @fileOverview High-Fidelity Ecosystem Skeleton Loader.
 * Features synchronized pulsing nodes to maintain visual integrity during data sync.
 * Optimized with exact marketplace card ratios to eliminate "Layout Shift" latency.
 */
export function SkeletonLoader({ count = 3, className, variant = 'card' }: SkeletonLoaderProps) {
  return (
    <div className={cn("w-full p-4 animate-in fade-in duration-500", className)}>
      <div className={cn(
        "grid gap-6",
        variant === 'card' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
      )}>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="space-y-4">
            {variant === 'reel' ? (
                <div className="aspect-[9/16] w-full rounded-[3rem] bg-muted/40 animate-pulse border-4 border-muted/20" />
            ) : variant === 'card' ? (
                <div className="bg-card rounded-[2.5rem] border-2 border-muted/20 overflow-hidden shadow-sm">
                    <div className="aspect-square bg-muted/40 animate-pulse" />
                    <div className="p-6 space-y-5">
                        <div className="flex justify-between items-center">
                            <div className="h-2 w-1/4 rounded-full bg-muted animate-pulse" />
                            <div className="h-2 w-1/6 rounded-full bg-muted animate-pulse" />
                        </div>
                        <div className="h-5 w-5/6 rounded-lg bg-muted animate-pulse" />
                        <div className="flex gap-2">
                             <div className="h-8 w-24 rounded-xl bg-muted animate-pulse" />
                             <div className="h-8 w-16 rounded-xl bg-muted animate-pulse opacity-40" />
                        </div>
                        <div className="pt-4 border-t border-dashed flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                                <div className="h-3 w-20 rounded-full bg-muted animate-pulse opacity-60" />
                            </div>
                            <div className="h-3 w-16 rounded-full bg-muted animate-pulse opacity-20" />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex items-center gap-4 p-5 bg-muted/10 rounded-3xl border border-dashed">
                    <div className="h-14 w-14 rounded-2xl bg-muted animate-pulse" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 w-1/3 rounded-full bg-muted animate-pulse" />
                        <div className="h-2 w-1/4 rounded-full bg-muted animate-pulse opacity-60" />
                    </div>
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
