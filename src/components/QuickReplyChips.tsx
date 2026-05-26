'use client';

import React from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const QUICK_REPLIES = [
    "👍 OK",
    "On my way",
    "I'll check",
    "Yes!",
    "No thanks",
    "Send me the details",
    "How much?",
    "Available?"
];

interface QuickReplyChipsProps {
    onSelect: (text: string) => void;
    isVisible: boolean;
}

/**
 * @fileOverview Horizontal scrollable quick reply chips for Conversations.
 * Provides instant phrase nodes for high-speed communication.
 */
export function QuickReplyChips({ onSelect, isVisible }: QuickReplyChipsProps) {
    if (!isVisible) return null;

    return (
        <div className="w-full bg-background/50 backdrop-blur-sm border-t py-3 animate-in slide-in-from-bottom-2 duration-300">
            <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-2 px-4">
                    {QUICK_REPLIES.map((reply) => (
                        <Button
                            key={reply}
                            variant="outline"
                            size="sm"
                            className="rounded-full bg-background border-primary/20 text-primary font-black uppercase italic text-[10px] tracking-tighter h-8 px-4 hover:bg-primary/5 shadow-sm active:scale-95 transition-all"
                            onClick={() => onSelect(reply)}
                        >
                            {reply}
                        </Button>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" className="hidden" />
            </ScrollArea>
        </div>
    );
}
