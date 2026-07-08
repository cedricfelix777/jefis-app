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
 * @fileOverview High-Fidelity Lazy Video Hub.
 * Implements Hardware Recovery: Physically unmounts the <video> tag when not active.
 * Uses IntersectionObserver at 0.6 threshold to determine playback focus.
 */
export function LazyVideo({ src, poster, className, autoPlayInView = false, ...props }: LazyVideoProps) {
  const [isActive, setIsActive] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsActive(true);
        } else {
          // GPU Recovery: Immediate physical unmount of the media stream
          setIsActive(false);
          setIsLoaded(false);
        }
      },
      { 
        threshold: 0.6, // Higher threshold for playback focus 
        rootMargin: '10% 0px' // Hydrate slightly early
      } 
    );

    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isActive && autoPlayInView && videoRef.current) {
        // Manual Play Protocol
        videoRef.current.play().catch(() => {
            // Silenced: browser often blocks autoplay until interaction
        });
    }
  }, [isActive, autoPlayInView]);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden bg-zinc-900 h-full w-full", className)}>
      <AnimatePresence mode="wait">
        {isActive ? (
          <m.video
            key="video-node"
            ref={videoRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoaded ? 1 : 0 }}
            exit={{ opacity: 0 }}
            src={src}
            poster={poster}
            muted
            playsInline
            loop
            preload="metadata"
            autoPlay={false}
            className="h-full w-full object-cover"
            onLoadedData={() => setIsLoaded(true)}
            {...props}
          />
        ) : (
          /* Structural Placeholder: Ensures scroll position is maintained */
          <m.div 
            key="poster-node"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {poster ? (
              <img 
                src={poster} 
                alt="Video placeholder" 
                className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale-[0.3]" 
                loading="eager" // Preload next nodes in scroll direction
              />
            ) : (
              <div className="absolute inset-0 bg-muted/10 animate-pulse" />
            )}
            <div className="relative z-10 p-4 rounded-full bg-white/5 backdrop-blur-md border border-white/10">
              <Play className="h-8 w-8 text-white/40" />
            </div>
          </m.div>
        )}
      </AnimatePresence>
      
      {!isLoaded && isActive && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/20">
          <Loader2 className="h-8 w-8 animate-spin text-primary opacity-40" />
        </div>
      )}
    </div>
  );
}

// Ensure framer-motion is available for smooth unmounting transitions
import { m, AnimatePresence } from 'framer-motion';
