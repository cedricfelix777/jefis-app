'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2, Play } from 'lucide-react';

interface LazyVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  poster?: string;
  className?: string;
  autoPlayInView?: boolean;
}

/**
 * @fileOverview High-fidelity Lazy Loading Video Component.
 * Implements Hardware Recovery Protocol: Unmounts <video> node when out of viewport.
 * Refined for aggressive media purging to maintain flat memory usage.
 */
export function LazyVideo({ src, poster, className, autoPlayInView = false, ...props }: LazyVideoProps) {
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        } else {
          // GPU Recovery: Immediate unmount of the media stream node
          setIsInView(false);
          setIsLoaded(false);
        }
      },
      { 
        threshold: 0.1, 
        rootMargin: '400px' // Hydrate slightly earlier than entry
      } 
    );

    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden bg-zinc-900", className)}>
      {isInView ? (
        <video
          src={src}
          poster={poster}
          muted
          playsInline
          loop
          autoPlay={autoPlayInView}
          className={cn("h-full w-full object-cover transition-opacity duration-500", isLoaded ? "opacity-100" : "opacity-0")}
          onLoadedData={() => setIsLoaded(true)}
          {...props}
        />
      ) : (
        /* Memory Purging Placeholder: Structural only, zero JS execution */
        <div className="absolute inset-0 flex items-center justify-center">
            {poster && (
                <img 
                    src={poster} 
                    alt="Video structural placeholder" 
                    className="absolute inset-0 h-full w-full object-cover opacity-40 blur-sm grayscale" 
                />
            )}
            <div className="relative z-10 p-4 rounded-full bg-white/5 backdrop-blur-md">
                <Play className="h-10 w-10 text-white/20" />
            </div>
        </div>
      )}
      
      {!isLoaded && isInView && (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary opacity-40" />
        </div>
      )}
    </div>
  );
}
