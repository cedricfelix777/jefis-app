'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from './ui/button';
import { Sparkles, Loader2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInteractionStore } from '@/lib/store';
import { createResilientLoader } from '@/lib/safe-dynamic';

const Chatbot = dynamic(
  createResilientLoader(() => import('@/components/chatbot').then(mod => mod.Chatbot)), 
  {
    loading: () => (
      <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center gap-4 bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Connecting to Estel...</p>
      </div>
    ),
    ssr: false 
  }
);

export function ChatbotWidget() {
  const [isMounted, setIsMounted] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const isReelPlaying = useInteractionStore(state => state.isReelPlaying);

  useEffect(() => {
    setIsMounted(true);
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  if (!isMounted) return null;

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
              "will-change-[transform,opacity]"
            )}
          >
            <div className="absolute inset-0 rounded-full border-2 border-white/10 border-dashed" />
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
