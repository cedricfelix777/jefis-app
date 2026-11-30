"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface ProportionalSkeletonProps {
    variant?: 'feed' | 'hero' | 'sidebar' | 'circle';
    className?: string;
}

/**
 * @fileOverview Proportional Wireframe Skeleton.
 * Prevents Layout Shift (CLS) by matching the exact geometry of heavy components 
 * during dynamic hydration.
 */
export function ProportionalSkeleton({ variant = 'feed', className }: ProportionalSkeletonProps) {
    if (variant === 'feed') {
        return (
            <div className={cn("grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6", className)}>
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="aspect-square rounded-[1.8rem] bg-muted/10 animate-pulse border-2 border-muted/5" />
                ))}
            </div>
        );
    }

    if (variant === 'hero') {
        return <div className={cn("h-64 w-full rounded-[3rem] bg-muted/20 animate-pulse", className)} />;
    }

    if (variant === 'circle') {
        return (
            <div className={cn("flex gap-4 overflow-hidden", className)}>
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-16 w-16 rounded-full bg-muted/20 animate-pulse shrink-0" />
                ))}
            </div>
        );
    }

    return <div className={cn("w-full bg-muted/10 animate-pulse rounded-2xl", className)} />;
}
