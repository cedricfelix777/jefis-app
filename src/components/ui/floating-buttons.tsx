'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useFloatingVisibility } from '@/hooks/use-floating-visibility';
import { useInteractionStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { m, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useScrollDirection } from '@/hooks/use-scroll-direction';

/**
 * @fileOverview High-Performance Floating Interface Controller.
 * Implements Spec 16: Dynamic Scroll Visibility.
 * Hardened with resilient dynamic import to prevent hydration crashes.
 */
const ChatbotWidget = dynamic(
    () => import('@/components/chatbot-widget').then(mod => mod.ChatbotWidget || mod),
    {
        ssr: false,
        loading: () => <div className="h-16 w-16 rounded-full bg-muted/20 animate-pulse border-4 border-background shadow-xl" />
    }
);

export function FloatingButtons() {
    const [mounted, setMounted] = useState(false);
    const [isIdleReady, setIsIdleReady] = useState(false);

    const scrollY = useInteractionStore(state => state.scrollY);
    const isReelPlaying = useInteractionStore(state => state.isReelPlaying);
    
    // Spec 16: Detect scroll direction to toggle visibility
    const isScrollingDown = useScrollDirection(20, 80);
    
    const { showChatbot } = useFloatingVisibility(scrollY, isReelPlaying);

    useEffect(() => {
        setMounted(true);
        // Defer entry to ensure main UI thread has finished hydration
        const timer = setTimeout(() => setIsIdleReady(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    if (!mounted) return null;

    // Spec 16 Logic: Hide when scrolling down or in Reels
    const isVisible = showChatbot && !isScrollingDown;

    return (
        <div className="fixed inset-0 pointer-events-none z-[130]">
            <AnimatePresence>
                {isVisible && isIdleReady && (
                    <m.div 
                        key="estel-ai-node"
                        initial={{ opacity: 0, scale: 0.5, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5, y: 20 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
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
