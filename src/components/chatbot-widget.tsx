
'use client';

import { Button } from './ui/button';
import { Bot } from 'lucide-react';
import Link from 'next/link';

export function ChatbotWidget() {
  return (
    <Link href="/chatbot" passHref>
        <Button
          variant="outline"
          className="h-14 w-14 rounded-full shadow-lg bg-background/80 backdrop-blur-sm border-primary/50"
        >
          <div className="relative">
            <Bot className="h-7 w-7 text-primary" />
            <span className="absolute -bottom-1 -right-2 text-xs font-bold text-accent bg-accent/20 px-1 py-0.5 rounded-full border border-accent">AI</span>
          </div>
          <span className="sr-only">Chat with AI</span>
        </Button>
    </Link>
  );
}
