'use client';

import { useState, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from './ui/button';
import { Bot } from 'lucide-react';
import { Chatbot } from './chatbot';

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
          variant="default"
          className="h-14 w-14 rounded-full shadow-lg"
        >
          <Bot className="h-7 w-7" />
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
