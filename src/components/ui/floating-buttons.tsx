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
import { motion, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';

/**
 * @fileOverview Optimized Floating Interface Controller.
 * Neural pulse animations are deferred until mount to preserve hydration performance.
 */
const ChatbotWidget = dynamic(() => import('@/components/chatbot-widget').then(mod => mod.ChatbotWidget), {
    ssr: false,
    loading: () => <div className="h-16 w-16 rounded-full bg-muted/20 animate-pulse border-4 border-background shadow-xl" />
});

export function FloatingButtons() {
    const [mounted, setMounted] = useState(false);
    const { scrollY, isReelPlaying } = useInteractionStore();
    const { showChatbot } = useFloatingVisibility(scrollY, isReelPlaying);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <TooltipProvider>
            <div className="fixed inset-0 pointer-events-none z-[130]">
                <AnimatePresence>
                    {showChatbot && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            layout="position" // Optimized layout property
                            transition={{ duration: 0.2 }}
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
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </TooltipProvider>
    );
}