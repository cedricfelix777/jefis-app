'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useFloatingVisibility } from '@/hooks/use-floating-visibility';
import { useInteractionStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { m, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';

/**
 * @fileOverview High-Performance Floating Interface Controller.
 * Hardened with high z-index to ensure visibility above sheets and dialogs.
 * Implements strict unmounting for the Reels section to ensure immersive playback.
 */
const ChatbotWidget = dynamic(() => import('@/components/chatbot-widget').then(mod => mod.ChatbotWidget), {
    ssr: false,
    loading: () => <div className="h-16 w-16 rounded-full bg-muted/20 animate-pulse border-4 border-background shadow-xl" />
});

export function FloatingButtons() {
    const [mounted, setMounted] = useState(false);
    const [isIdleReady, setIsIdleReady] = useState(false);

    const scrollY = useInteractionStore(state => state.scrollY);
    const isReelPlaying = useInteractionStore(state => state.isReelPlaying);
    
    const { showChatbot } = useFloatingVisibility(scrollY, isReelPlaying);

    useEffect(() => {
        setMounted(true);
        // Delay entrance to ensure main thread focuses on layout hydration
        const timer = setTimeout(() => setIsIdleReady(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed inset-0 pointer-events-none z-[130]">
            <AnimatePresence>
                {showChatbot && isIdleReady && (
                    <m.div 
                        key="estel-ai-node"
                        initial={{ opacity: 0, scale: 0.5, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5, y: 20 }}
                        className="fixed bottom-24 right-4 pointer-events-auto"
                    >
                        <div className="relative group">
                            <ChatbotWidget />
                            <div className="absolute -top-1 -right-1 h-7 w-7 bg-[#9C27B0] rounded-full border-2 border-background flex items-center justify-center shadow-lg animate-pulse z-[210]">
                                <Zap className="h-3.5 w-3.5 text-white fill-current" />
                            </div>
                        </div>
                    </m.div>
                )}
            </AnimatePresence>
        </div>
    );
}
