'use client';

import React from 'react';
import { cn } from "@/lib/utils";
import { Megaphone } from "lucide-react";

interface TickerTapeProps {
  items: string[];
  className?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'destructive';
}

/**
 * @fileOverview High-Fidelity Ticker Tape.
 * Optimized with will-change: transform to minimize repaints.
 */
export function TickerTape({ items, className, variant = 'primary' }: TickerTapeProps) {
  if (!items || items.length === 0) return null;

  const variantStyles = {
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    accent: "bg-accent text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground",
  };

  return (
    <div className={cn(
      "w-full overflow-hidden whitespace-nowrap flex items-center h-10 border-y shadow-sm group",
      variantStyles[variant],
      className
    )}>
      <div className="flex items-center px-4 bg-inherit z-10 font-bold gap-2 border-r">
        <Megaphone className="h-4 w-4 animate-bounce" />
        <span className="uppercase tracking-tighter text-xs">Alerts</span>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div className="inline-block animate-marquee group-hover:[animation-play-state:paused] will-change-transform">
          <div className="flex items-center">
            {items.map((item, i) => (
              <span key={i} className="mx-12 font-medium text-sm flex items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-current mr-3 opacity-50" />
                {item}
              </span>
            ))}
            {/* Duplicate items for seamless looping */}
            {items.map((item, i) => (
              <span key={`dup-${i}`} className="mx-12 font-medium text-sm flex items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-current mr-3 opacity-50" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}