'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2, Play } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';

interface LazyVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  poster?: string;
  className?: string;
  autoPlayInView?: boolean;
}

/**
 * @fileOverview High-Fidelity Lazy Video Hub with Anti-Thrash Logic.
 * 1. Pre-mounts (metadata only) when 400px off-screen.
 * 2. Playback logic only stabilizes at 0.6 threshold with a 150ms scroll-velocity check.
 * HARDENED: Unified rootMargin to 400px for consistent pre-hydration.
 */
export function LazyVideo({ src, poster, className, autoPlayInView = false, ...props }: LazyVideoProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Stage 1: Pre-loading Observer (Healthy Margin)
    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsMounted(true);
        } else {
          setIsMounted(false);
          setIsLoaded(false);
        }
      },
      { rootMargin: '400px 0px', threshold: 0.01 }
    );

    // Stage 2: Playback Observer (Strict Visibility)
    const playObserver = new IntersectionObserver(
      ([entry]) => {
        if (debounceTimer.current) clearTimeout(debounceTimer.current);

        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          // Anti-Thrash: Only consider "visible" if user stops on the node for 150ms
          debounceTimer.current = setTimeout(() => {
            setIsVisible(true);
          }, 150);
        } else {
          setIsVisible(false);
        }
      },
      { threshold: 0.6 }
    );

    if (containerRef.current) {
        preloadObserver.observe(containerRef.current);
        playObserver.observe(containerRef.current);
    }

    return () => {
        preloadObserver.disconnect();
        playObserver.disconnect();
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  useEffect(() => {
    if (isVisible && autoPlayInView && videoRef.current && isLoaded) {
        videoRef.current.play().catch(() => {});
    } else if (!isVisible && videoRef.current) {
        videoRef.current.pause();
    }
  }, [isVisible, autoPlayInView, isLoaded]);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden bg-zinc-900 h-full w-full", className)}>
      <AnimatePresence mode="wait">
        {isMounted ? (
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
      
      {!isLoaded && isMounted && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/20">
          <Loader2 className="h-8 w-8 animate-spin text-primary opacity-40" />
        </div>
      )}
    </div>
  );
}
