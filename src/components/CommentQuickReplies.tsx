'use client';

import React, { useMemo } from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

const DEFAULT_COMMENT_REPLIES = [
    "😂 Haha",
    "🔥 Fire!",
    "Facts!",
    "I agree",
    "Where to buy?",
    "Nice!",
    "💯"
];

interface CommentQuickRepliesProps {
    onSelect: (text: string) => void;
}

/**
 * @fileOverview Reusable Quick Reply component for Comments.
 * Fetches user-defined replies from Firestore or uses ecosystem defaults.
 */
export function CommentQuickReplies({ onSelect }: CommentQuickRepliesProps) {
    const { user, firestore } = useFirebase();

    const settingsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'settings', 'commentReplies');
    }, [user, firestore]);

    const { data: settings } = useDoc<any>(settingsRef);

    const replies = useMemo(() => {
        if (settings?.replies && Array.isArray(settings.replies) && settings.replies.length > 0) {
            return settings.replies;
        }
        return DEFAULT_COMMENT_REPLIES;
    }, [settings]);

    return (
        <div className="w-full bg-background/80 backdrop-blur-md py-2 border-b animate-in slide-in-from-bottom-1">
            <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-2 px-4">
                    {replies.map((reply: string, i: number) => (
                        <Button
                            key={`${reply}-${i}`}
                            variant="secondary"
                            size="sm"
                            className="rounded-full h-8 px-4 text-[10px] font-black uppercase tracking-tighter shadow-sm hover:bg-primary hover:text-white transition-all active:scale-95"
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
