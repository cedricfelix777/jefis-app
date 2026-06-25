'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from './ui/button';
import { Sparkles, Loader2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Strict Dynamic Import for Estel AI.
 * Defer the AI/Chat logic until the member actively initiates a session.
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

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id="ai-chatbot-button"
          variant="default"
          className="h-16 w-16 rounded-full shadow-[0_0_40px_rgba(217,72,15,0.4)] transition-all hover:scale-110 active:scale-95 bg-primary text-white border-4 border-background relative group overflow-hidden"
        >
          {/* Electric "Jefis Ring" Effect */}
          <div className="absolute inset-0 rounded-full border-2 border-white/30 border-dashed animate-[spin_10s_linear_infinite] opacity-40" />
          <div className="absolute inset-2 rounded-full border border-white/20 animate-[spin_15s_linear_infinite_reverse] opacity-20" />
          
          {/* Subtle Electric Background Pulse */}
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
          
          <div className="relative z-10 flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.9)] animate-pulse" />
          </div>
          <span className="sr-only">Open Chatbot</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] h-[70vh] p-0 border-0 rounded-[2.5rem] overflow-hidden" align="end" sideOffset={12}>
        <div className="h-full w-full flex flex-col bg-card shadow-2xl overflow-hidden border-4 border-background">
           <div className="p-6 border-b bg-primary text-white text-center space-y-1">
                <div className="flex justify-center mb-1">
                   <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                      <Zap className="h-5 w-5 text-white animate-pulse" />
                   </div>
                </div>
                <h3 className="font-black italic uppercase tracking-tighter text-xl">Estel Intelligence</h3>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Ecosystem Pulse Sync Active</p>
            </div>
            <Chatbot />
        </div>
      </PopoverContent>
    </Popover>
  );
}
