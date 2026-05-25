'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2, Play } from 'lucide-react';

interface LazyVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  poster?: string;
  className?: string;
}

/**
 * @fileOverview High-fidelity Lazy Loading Video Component.
 * Uses IntersectionObserver to prevent bandwidth consumption for videos outside the viewport.
 */
export function LazyVideo({ src, poster, className, ...props }: LazyVideoProps) {
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' } // Start loading when video is within 200px of viewport
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden bg-black", className)}>
      {isInView ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          className={cn(
            "h-full w-full object-cover transition-opacity duration-500",
            isLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoadedData={() => setIsLoaded(true)}
          {...props}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
            {poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 blur-sm" />}
            <Play className="h-10 w-10 text-white/20" />
        </div>
      )}
      
      {!isLoaded && isInView && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
        </div>
      )}
    </div>
  );
}
