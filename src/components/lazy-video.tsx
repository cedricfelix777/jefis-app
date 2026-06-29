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
 * Implements Hardware Recovery Protocol: Unmounts <video> when out of viewport.
 */
export function LazyVideo({ src, poster, className, ...props }: LazyVideoProps) {
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        } else {
          // GPU Recovery: Immediate unmount of the media stream
          setIsInView(false);
          setIsLoaded(false);
        }
      },
      { threshold: 0.1, rootMargin: '400px' } 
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
          className={cn("h-full w-full object-cover transition-opacity duration-500", isLoaded ? "opacity-100" : "opacity-0")}
          onLoadedData={() => setIsLoaded(true)}
          {...props}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
            {poster && <img src={poster} alt="Preview" className="absolute inset-0 h-full w-full object-cover opacity-40 blur-sm" />}
            <Play className="h-10 w-10 text-white/20" />
        </div>
      )}
      
      {!isLoaded && isInView && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        </div>
      )}
    </div>
  );
}
