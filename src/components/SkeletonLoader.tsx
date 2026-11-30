"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonLoaderProps {
  count?: number;
  className?: string;
  variant?: 'card' | 'list' | 'reel';
}

/**
 * @fileOverview High-Fidelity Ecosystem Skeleton Loader.
 * Matches the updated high-density grid layout: 2 cols on mobile, 5 on desktop.
 * Optimized with exact 4:3 and 9:16 aspect ratio nodes to achieve CLS = 0.
 */
export function SkeletonLoader({ count = 4, className, variant = 'card' }: SkeletonLoaderProps) {
  return (
    <div className={cn("w-full p-0 animate-in fade-in duration-300", className)}>
      <div className={cn(
        "grid gap-2 sm:gap-4",
        variant === 'card' ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5" : "grid-cols-1"
      )}>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="space-y-4">
            {variant === 'reel' ? (
                <div className="aspect-[9/16] w-full rounded-[3rem] bg-muted/20 animate-pulse border-2 border-muted/10" />
            ) : variant === 'card' ? (
                <div className="bg-card rounded-[1rem] sm:rounded-[1.8rem] border-2 border-muted/10 overflow-hidden shadow-sm h-full">
                    {/* ASPECT MATCH: Ensures the image container doesn't jump during hydration */}
                    <div className="aspect-[4/3] bg-muted/20 animate-pulse" />
                    <div className="p-3 space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="h-2 w-1/4 rounded-full bg-muted/30 animate-pulse" />
                            <div className="h-2 w-1/6 rounded-full bg-muted/20 animate-pulse" />
                        </div>
                        <div className="h-3 w-5/6 rounded-lg bg-muted/30 animate-pulse" />
                        <div className="flex gap-2">
                             <div className="h-6 w-16 rounded-xl bg-muted/20 animate-pulse" />
                        </div>
                        <div className="pt-2 border-t border-dashed flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-4 rounded-full bg-muted/20 animate-pulse" />
                                <div className="h-1.5 w-12 rounded-full bg-muted/10 animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex items-center gap-4 p-5 bg-muted/10 rounded-3xl border border-dashed">
                    <div className="h-14 w-14 rounded-2xl bg-muted/20 animate-pulse" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 w-1/3 rounded-full bg-muted/30 animate-pulse" />
                        <div className="h-2 w-1/4 rounded-full bg-muted/10 animate-pulse" />
                    </div>
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}