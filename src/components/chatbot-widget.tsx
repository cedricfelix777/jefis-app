"use client";

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview Optimized Estel AI Widget with Hardware Recovery.
 * HARDENED: Implemented hardware-accelerated layer isolation and visibility-based 
 * animation pausing to eliminate GPU idle load and battery drain on mobile nodes.
 */
const Chatbot = dynamic(() => import('@/components/chatbot').then(mod => mod.Chatbot), {
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center gap-4 bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Connecting to Estel...</p>
    </div>
  ),
  ssr: false 
});

export function ChatbotWidget() {
  const [isMounted, setIsMounted] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const isReelPlaying = useInteractionStore(state => state.isReelPlaying);

  useEffect(() => {
    setIsMounted(true);

    // Hardware Node Observer: Pause animations when the widget is off-screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) observer.observe(containerRef.current);
    
    // Memory Hygiene: Explicit teardown of the observer node
    return () => observer.disconnect();
  }, []);

  if (!isMounted) return null;

  // Render Strategy: Stop infinite animation pulse if hidden, off-screen, or media is playing
  const shouldAnimate = isInView && !isReelPlaying;

  return (
    <div ref={containerRef} className="contain-content">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="ai-chatbot-button"
            variant="default"
            className={cn(
              "h-16 w-16 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95 bg-gradient-to-br from-primary to-[#9C27B0] text-white border-4 border-background relative group overflow-hidden",
              "will-change-[transform,opacity]" // CHROMIUM OPTIMIZATION: Force separate GPU layer
            )}
          >
            {/* Static Decorative Rings */}
            <div className="absolute inset-0 rounded-full border-2 border-white/10 border-dashed" />
            
            {/* Conditional Pulse Node: Only executes if in viewport to save CPU/Battery */}
            {shouldAnimate && (
                <div className="absolute inset-0 bg-white/10 animate-pulse transition-opacity duration-1000" />
            )}
            
            <div className="relative z-10 flex items-center justify-center">
              <Sparkles className={cn("h-8 w-8 text-white", shouldAnimate && "animate-pulse")} />
            </div>
            <span className="sr-only">Open Chatbot</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          className="w-[94vw] sm:w-[450px] h-[82vh] sm:h-[75vh] max-h-[calc(100vh-100px)] p-0 border-0 rounded-[2.5rem] overflow-hidden z-[200] shadow-2xl" 
          align="end" 
          sideOffset={12}
          alignOffset={-4}
        >
          <div className="h-full w-full flex flex-col bg-card shadow-2xl overflow-hidden border-4 border-background">
             <div className="p-6 border-b bg-gradient-to-r from-primary to-[#9C27B0] text-white text-center space-y-1 shrink-0">
                  <div className="flex justify-center mb-1">
                     <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                        <Zap className={cn("h-5 w-5 text-white", shouldAnimate && "animate-pulse")} />
                     </div>
                  </div>
                  <h3 className="font-black italic uppercase tracking-tighter text-xl">Estel Intelligence</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Ecosystem Pulse Sync Active</p>
              </div>
              <div className="flex-1 overflow-hidden">
                  <Chatbot />
              </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
