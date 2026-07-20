'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useFloatingVisibility } from '@/hooks/use-floating-visibility';
import { useInteractionStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { 
    Tooltip, 
    TooltipContent, 
    TooltipProvider, 
    TooltipTrigger 
} from '@/components/ui/tooltip';
import { m, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';

/**
 * @fileOverview High-Performance Floating Interface Controller.
 * Optimized with property-targeted atomic selectors.
 * Non-critical widget mounting is deferred to a browser idle callback.
 */
const ChatbotWidget = dynamic(() => import('@/components/chatbot-widget').then(mod => mod.ChatbotWidget), {
    ssr: false,
    loading: () => <div className="h-16 w-16 rounded-full bg-muted/20 animate-pulse border-4 border-background shadow-xl" />
});

export function FloatingButtons() {
    const [mounted, setMounted] = useState(false);
    const [isIdleReady, setIsIdleReady] = useState(false);

    // Atomic Selector Pattern: Bind only to specific numeric/boolean nodes to prevent full-tree re-renders
    const scrollY = useInteractionStore(state => state.scrollY);
    const isReelPlaying = useInteractionStore(state => state.isReelPlaying);
    
    const { showChatbot } = useFloatingVisibility(scrollY, isReelPlaying);

    useEffect(() => {
        setMounted(true);
        
        // Stagger activation Protocol: Only wake up neural pulses when the main thread is idle
        // Timeout reduced from 4000ms to 1500ms for faster tactical response
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            (window as any).requestIdleCallback(() => {
                setIsIdleReady(true);
            }, { timeout: 1500 });
        } else {
            const timer = setTimeout(() => setIsIdleReady(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    if (!mounted) return null;

    return (
        <TooltipProvider>
            <div className="fixed inset-0 pointer-events-none z-[130]">
                <AnimatePresence initial={false}>
                    {showChatbot && isIdleReady && (
                        <m.div 
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            layout="position"
                            transition={{ type: "spring", damping: 20, stiffness: 300 }}
                            className="fixed bottom-24 right-4 pointer-events-auto"
                        >
                            <Tooltip delayDuration={300}>
                                <TooltipTrigger asChild>
                                    <div className="relative group">
                                        <ChatbotWidget />
                                        <div className="absolute -top-1 -right-1 h-7 w-7 bg-[#9C27B0] rounded-full border-2 border-background flex items-center justify-center shadow-lg animate-pulse z-[210]">
                                            <Zap className="h-3.5 w-3.5 text-white fill-current" />
                                        </div>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="left" className="rounded-xl font-black uppercase text-[10px] tracking-widest px-4 py-2 bg-gradient-to-r from-primary to-[#9C27B0] text-white border-none shadow-2xl mr-2 italic">
                                    Consult Estel AI
                                </TooltipContent>
                            </Tooltip>
                        </m.div>
                    )}
                </AnimatePresence>
            </div>
        </TooltipProvider>
    );
}
