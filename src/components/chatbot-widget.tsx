'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from './ui/button';
import { Sparkles, Loader2 } from 'lucide-react';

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
          className="h-14 w-14 rounded-full shadow-2xl transition-transform hover:scale-110 active:scale-95 bg-primary text-white border-4 border-background"
        >
          <Sparkles className="h-7 w-7 animate-pulse" />
          <span className="sr-only">Open Chatbot</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] h-[70vh] p-0 border-0 rounded-xl" align="end">
        <div className="h-full w-full flex flex-col bg-card rounded-lg shadow-2xl overflow-hidden">
           <div className="p-4 border-b bg-background">
                <h3 className="font-headline text-lg">Chat with Estel</h3>
                <p className="text-sm text-muted-foreground">Your AI assistant.</p>
            </div>
            <Chatbot />
        </div>
      </PopoverContent>
    </Popover>
  );
}
