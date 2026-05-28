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
                <div className="bg-card rounded-[2.5rem] border-2 overflow-hidden">
                    <div className="aspect-square bg-muted/40 animate-pulse" />
                    <div className="p-5 space-y-4">
                        <div className="flex justify-between">
                            <div className="h-2 w-1/4 rounded bg-muted animate-pulse" />
                            <div className="h-2 w-1/5 rounded bg-muted animate-pulse" />
                        </div>
                        <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                        <div className="flex gap-2">
                             <div className="h-3 w-20 rounded bg-muted animate-pulse" />
                             <div className="h-3 w-16 rounded bg-muted animate-pulse" />
                        </div>
                        <div className="pt-4 border-t flex justify-between">
                            <div className="flex gap-2">
                                <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                                <div className="h-3 w-24 rounded bg-muted mt-2 animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex items-center gap-4 p-4 bg-muted/10 rounded-2xl">
                    <div className="h-12 w-12 rounded-2xl bg-muted animate-pulse" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 w-1/3 rounded bg-muted animate-pulse" />
                        <div className="h-2 w-1/4 rounded bg-muted animate-pulse opacity-60" />
                    </div>
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

