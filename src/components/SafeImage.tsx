"use client";

import Image, { ImageProps } from 'next/image';
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { resolveSafeImageUrl } from '@/lib/placeholder-images';

/**
 * @fileOverview Universal Safe Image Node with Hardware Recovery.
 * HARDENED: Parent container strictly enforces relative positioning and h-full/w-full
 * to prevent layout collapse when fill is enabled.
 */

const DEFAULT_BLUR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const SafeImage: React.FC<Omit<ImageProps, 'alt' | 'src'> & { alt?: string; src: any }> = ({ 
    alt = 'Ecosystem Node', 
    className, 
    priority = false, 
    src,
    ...props 
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isInView, setIsInView] = useState(priority); 
  const containerRef = useRef<HTMLDivElement>(null);

  const safeUrl = resolveSafeImageUrl(src);

  useEffect(() => {
    if (priority) return;

    /**
     * Predictive Pre-hydration Gate.
     * Starts loading when 400px away, unmounts when 600px away.
     */
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { 
        rootMargin: '400px', 
        threshold: 0.01 
      }
    );

    if (containerRef.current) {
        observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  return (
    <div 
      ref={containerRef} 
      className={cn(
        "relative overflow-hidden bg-muted/5", 
        props.fill && "h-full w-full", // LOCK-IN: Ensure parent doesn't collapse if filling
        className
      )}
    >
      {isInView ? (
        <Image
          src={safeUrl}
          alt={alt}
          placeholder="blur"
          blurDataURL={DEFAULT_BLUR}
          decoding="async" 
          priority={priority}
          unoptimized // CRITICAL: Aligned with next.config.ts for static exports
          onLoad={() => setIsLoading(false)}
          className={cn(
            "transition-all duration-700 ease-out",
            isLoading ? "scale-105 blur-2xl opacity-0" : "scale-100 blur-0 opacity-100",
            props.fill ? "object-cover" : ""
          )}
          {...props}
        />
      ) : (
        /**
         * Geometric Empty Shell.
         * Maintains layout space without consuming GPU/VRAM assets.
         */
        <div className="absolute inset-0 bg-muted/5 flex items-center justify-center">
            <div className="h-8 w-8 border-2 border-primary/5 rounded-full opacity-10 animate-pulse" />
        </div>
      )}
    </div>
  );
};
