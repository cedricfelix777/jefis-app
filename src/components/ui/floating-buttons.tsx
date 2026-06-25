'use client';

import React from 'react';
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

/**
 * Strict Dynamic Import: Defer the Chatbot Widget until after initial load.
 * This component is in the Root Layout, so deferring it is critical for TBT optimization.
 */
const ChatbotWidget = dynamic(() => import('@/components/chatbot-widget').then(mod => mod.ChatbotWidget), {
    ssr: false
});

export function FloatingButtons() {
    const { scrollY, isReelPlaying } = useInteractionStore();
    const { showChatbot } = useFloatingVisibility(scrollY, isReelPlaying);

    return (
        <TooltipProvider>
            <div className="fixed inset-0 pointer-events-none z-[100]">
                {/* Estel AI Chatbot Button */}
                <AnimatePresence>
                    {showChatbot && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.5, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.5, y: 20 }}
                            transition={{ type: "spring", stiffness: 400, damping: 15 }}
                            className="fixed bottom-24 right-4 pointer-events-auto"
                        >
                            <Tooltip delayDuration={300}>
                                <TooltipTrigger asChild>
                                    <div className="relative group">
                                        <ChatbotWidget />
                                        <div className="absolute -top-1 -right-1 h-5 w-5 bg-primary rounded-full border-2 border-background flex items-center justify-center text-[7px] font-black text-white shadow-sm animate-pulse">
                                            AI
                                        </div>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="left" className="rounded-xl font-black uppercase text-[10px] tracking-widest px-4 py-2 bg-primary text-white border-none shadow-2xl mr-2">
                                    Consult Estel
                                </TooltipContent>
                            </Tooltip>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </TooltipProvider>
    );
}
