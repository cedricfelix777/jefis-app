'use client';

import Image, { ImageProps } from 'next/image';
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Universal Safe Image Node.
 * Optimized with asynchronous decoding to prevent Main Thread blocking.
 * Integrated Media Purging: Unmounts node when scrolled out of view.
 */

const DEFAULT_BLUR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const SafeImage: React.FC<Omit<ImageProps, 'alt'> & { alt?: string }> = ({ 
    alt = 'Ecosystem Node', 
    className, 
    priority = false, 
    ...props 
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isInView, setIsInView] = useState(priority); // Priority images (heros) are in-view by default
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If priority is true, we don't virtualize this specific node to prevent flicker
    if (priority) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { 
        rootMargin: '200px', // Pre-hydrate 200px before entry
        threshold: 0.01 
      }
    );

    if (containerRef.current) {
        observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden bg-muted/5", className)}>
      {isInView ? (
        <Image
          alt={alt}
          placeholder="blur"
          blurDataURL={DEFAULT_BLUR}
          decoding="async" // Offloads decoding from Main Thread
          priority={priority}
          onLoad={() => setIsLoading(false)}
          className={cn(
            "transition-all duration-700 ease-out",
            isLoading ? "scale-105 blur-2xl opacity-0" : "scale-100 blur-0 opacity-100",
            props.fill ? "object-cover" : ""
          )}
          {...props}
        />
      ) : (
        /* Structural Placeholder Node: Zero weight, prevents CLS */
        <div className="absolute inset-0 bg-muted/5 pointer-events-none" />
      )}
      {isLoading && isInView && (
        <div className="absolute inset-0 bg-muted/10 animate-pulse pointer-events-none" />
      )}
    </div>
  );
};
