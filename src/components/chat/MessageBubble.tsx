'use client';

import React, { useRef } from 'react';
import { m, useMotionValue, useTransform } from 'framer-motion';
import { Reply, Check, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { audioManager } from '@/lib/audio-manager';

interface Message {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    status?: 'sent' | 'read';
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    reactions?: Record<string, string[]>;
    replyToId?: string;
    replyToText?: string;
}

interface MessageBubbleProps {
    message: Message;
    isMe: boolean;
    theme: any;
    onReply: (message: Message) => void;
    onLongPress: (message: Message) => void;
}

/**
 * @fileOverview High-Fidelity Interaction Node for Messages.
 * Implements Swipe-to-Reply and Long-Press triggers with spring physics.
 */
export function MessageBubble({ message, isMe, theme, onReply, onLongPress }: MessageBubbleProps) {
    const x = useMotionValue(0);
    const replyIconOpacity = useTransform(x, [0, 60], [0, 1]);
    const replyIconScale = useTransform(x, [0, 60], [0.5, 1.2]);
    
    const longPressTimer = useRef<NodeJS.Timeout | null>(null);

    const handleDragEnd = (_: any, info: any) => {
        if (info.offset.x > 50) {
            audioManager.vibrate(20);
            onReply(message);
        }
    };

    const handleTouchStart = () => {
        longPressTimer.current = setTimeout(() => {
            audioManager.vibrate([30, 10, 30]);
            onLongPress(message);
        }, 600);
    };

    const handleTouchEnd = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
        }
    };

    return (
        <div className={cn("relative w-full flex flex-col gap-1", isMe ? "items-end" : "items-start")}>
            {/* Background Reply Node */}
            {!isMe && (
                <m.div 
                    style={{ opacity: replyIconOpacity, scale: replyIconScale }}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -ml-8 text-primary pointer-events-none"
                >
                    <Reply className="h-5 w-5" />
                </m.div>
            )}

            <m.div
                drag={isMe ? false : "x"}
                dragConstraints={{ left: 0, right: 80 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                style={{ x }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleTouchStart}
                onMouseUp={handleTouchEnd}
                className={cn(
                    "rounded-[1.5rem] p-4 text-sm shadow-sm max-w-[85%] relative z-10 select-none",
                    isMe ? theme.bubbleMe : theme.bubbleThem,
                    isMe ? "rounded-tr-none" : "rounded-tl-none"
                )}
            >
                {/* Reply Context Node */}
                {message.replyToText && (
                    <div className="mb-2 p-2 rounded-xl bg-black/5 border-l-4 border-primary/40 text-[10px] italic opacity-60 line-clamp-2">
                        {message.replyToText}
                    </div>
                )}

                {message.mediaUrl && (
                    <div className="mb-2 relative rounded-xl overflow-hidden aspect-square w-full min-w-[120px] border bg-muted">
                        <img src={message.mediaUrl} alt="Media Node" className="w-full h-full object-cover" />
                    </div>
                )}
                
                {message.text && <p className="font-medium whitespace-pre-wrap leading-relaxed">{message.text}</p>}
                
                <div className="flex justify-end items-center mt-2 opacity-60 text-[8px] font-black uppercase gap-1">
                    {message.timestamp?.toDate ? format(message.timestamp.toDate(), 'h:mm a') : '...'}
                    {isMe && (message.status === 'read' ? <CheckCheck className="h-3 w-3 text-blue-400" /> : <Check className="h-3 w-3" />)}
                </div>

                {/* Reaction Pulse Display */}
                {message.reactions && Object.keys(message.reactions).length > 0 && (
                    <div className="absolute -bottom-2 flex gap-1 bg-background/80 backdrop-blur-md rounded-full px-2 py-0.5 shadow-lg border border-white/10 scale-90 translate-y-1">
                        {Object.entries(message.reactions).map(([emoji, users]) => (
                            <span key={emoji} className="text-[10px]">{emoji}</span>
                        ))}
                    </div>
                )}
            </m.div>
        </div>
    );
}
