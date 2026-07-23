'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";
import { Megaphone } from "lucide-react";
import { usePathname } from 'next/navigation';
import { useInteractionStore } from '@/lib/store';

interface TickerTapeProps {
  items: string[];
  className?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'destructive';
}

/**
 * @fileOverview High-Fidelity Ticker Tape with Hardware Recovery.
 * HARDENED: Optimized with animation-play-state pausing when off-screen or during
 * media-heavy Reel playback to eliminate GPU battery drain.
 */
export function TickerTape({ items, className, variant = 'primary' }: TickerTapeProps) {
  const pathname = usePathname();
  const isReelPlaying = useInteractionStore(state => state.isReelPlaying);
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Visibility Observer: Pause marquee if scrolled out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0 }
    );

    if (containerRef.current) observer.observe(containerRef.current);
    
    // Memory Hygiene: Teardown observer node
    return () => observer.disconnect();
  }, []);

  if (!items || items.length === 0) return null;

  const variantStyles = {
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    accent: "bg-accent text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground",
  };

  // Strategic Pause Logic: Conserve mobile hardware resources during intensive tasks
  const isPaused = !isVisible || isReelPlaying || pathname.includes('/reels') || pathname.includes('/gaming');

  return (
    <div 
      ref={containerRef}
      className={cn(
        "w-full overflow-hidden whitespace-nowrap flex items-center h-10 border-y shadow-sm group",
        variantStyles[variant],
        className
      )}
    >
      <div className="flex items-center px-4 bg-inherit z-10 font-bold gap-2 border-r">
        <Megaphone className={cn("h-4 w-4", !isPaused && "animate-bounce")} />
        <span className="uppercase tracking-tighter text-xs">Alerts</span>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div 
          className={cn(
            "inline-block animate-marquee group-hover:[animation-play-state:paused] will-change-transform",
          )}
          style={{ 
            animationPlayState: isPaused ? 'paused' : 'running',
            // HARDENED: Use native CSS variable for zero-latency pause in layout engine
            WebkitAnimationPlayState: isPaused ? 'paused' : 'running'
          } as React.CSSProperties}
        >
          <div className="flex items-center">
            {items.map((item, i) => (
              <span key={i} className="mx-12 font-medium text-sm flex items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-current mr-3 opacity-50" />
                {item}
              </span>
            ))}
            {/* Duplicate items for seamless looping node */}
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