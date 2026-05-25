'use client';

import React, { useState } from 'react';
import { useFloatingVisibility } from '@/hooks/use-floating-visibility';
import { useInteractionStore } from '@/lib/store';
import { ChatbotWidget } from '@/components/chatbot-widget';
import { LifestyleWidget } from '@/components/lifestyle-widget';
import { cn } from '@/lib/utils';
import { 
    Tooltip, 
    TooltipContent, 
    TooltipProvider, 
    TooltipTrigger 
} from '@/components/ui/tooltip';

/**
 * @fileOverview High-Fidelity Floating Button Container.
 * Manages positioning, animations, and tooltips for Estel and Lifestyle Tools.
 */
export function FloatingButtons() {
    const { scrollY, isReelPlaying } = useInteractionStore();
    const { showChatbot, showLifestyle } = useFloatingVisibility(scrollY, isReelPlaying);

    return (
        <TooltipProvider>
            <div className="fixed inset-0 pointer-events-none z-[100]">
                {/* 1. Lifestyle Tools Button (Top Position) */}
                <div 
                    className={cn(
                        "fixed bottom-36 right-4 transition-all duration-300 ease-in-out pointer-events-auto",
                        showLifestyle ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
                    )}
                >
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            <div className="relative group">
                                <LifestyleWidget />
                                <div className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-background flex items-center justify-center text-[8px] font-black text-white shadow-sm">
                                    🌿
                                </div>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="rounded-xl font-black uppercase text-[10px] tracking-widest px-4 py-2 bg-indigo-950 text-white border-none shadow-2xl mr-2">
                            Lifestyle Suite
                        </TooltipContent>
                    </Tooltip>
                </div>

                {/* 2. Estel AI Chatbot Button (Bottom Position) */}
                <div 
                    className={cn(
                        "fixed bottom-24 right-4 transition-all duration-300 ease-in-out pointer-events-auto",
                        showChatbot ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
                    )}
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
                </div>
            </div>
        </TooltipProvider>
    );
}
