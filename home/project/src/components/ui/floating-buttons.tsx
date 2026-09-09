'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Bot, MessageCircle } from 'lucide-react';

// Safely lazy-load the chat interface on the client side only
const ChatbotWidget = dynamic(
  () =>
    import('@/components/chatbot').then(
      (mod) => mod.Chatbot || (mod as any).default
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-12 h-12 rounded-full bg-emerald-600/50 animate-pulse flex items-center justify-center shadow-lg">
        <Bot className="w-6 h-6 text-white/70" />
      </div>
    ),
  }
);

interface FloatingButtonsProps {
  showChatbot?: boolean;
}

export function FloatingButtons({ showChatbot = true }: FloatingButtonsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-auto">
      {/* Floating Chatbot Widget Container */}
      {showChatbot && isOpen && (
        <div className="mb-2 w-[350px] sm:w-[400px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[70vh] rounded-2xl shadow-2xl border border-border bg-background overflow-hidden transition-all duration-300">
          <ChatbotWidget />
        </div>
      )}

      {/* Floating Trigger Toggle Button */}
      {showChatbot && (
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle ESTEL Assistant"
          className="relative group flex items-center justify-center w-14 h-14 rounded-full bg-emerald-600 text-white shadow-xl hover:bg-emerald-500 hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
        >
          {isOpen ? (
            <MessageCircle className="w-6 h-6 transform rotate-90 transition-transform duration-200" />
          ) : (
            <Bot className="w-6 h-6 transition-transform duration-200 group-hover:rotate-12" />
          )}

          {/* Pulse Status Indicator */}
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-background"></span>
          </span>
        </button>
      )}
    </div>
  );
}

export default FloatingButtons;
