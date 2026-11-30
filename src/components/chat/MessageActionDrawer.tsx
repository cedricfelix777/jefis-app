"use client";

import React from 'react';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle,
    SheetDescription
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { 
    Reply, 
    MessageSquare, 
    Copy, 
    Trash2, 
    ShieldAlert,
    Share2,
    CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { safeCopyToClipboard } from '@/lib/utils/clipboard';
import { useToast } from '@/hooks/use-toast';

interface MessageActionDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    message: any;
    isMe: boolean;
    isGroup: boolean;
    onAction: (action: string, emoji?: string) => void;
}

const REACTIONS = ["❤️", "😂", "😮", "😢", "🙏", "👍"];

/**
 * @fileOverview Messenger-style Action Center.
 * Features mobile-native reaction bar and tactical message utilities.
 */
export function MessageActionDrawer({ isOpen, onClose, message, isMe, isGroup, onAction }: MessageActionDrawerProps) {
    const { toast } = useToast();

    if (!message) return null;

    const handleReaction = (emoji: string) => {
        audioManager.vibrate(10);
        onAction('react', emoji);
        onClose();
    };

    const handleAction = async (type: string) => {
        audioManager.vibrate(20);
        if (type === 'copy') {
            const success = await safeCopyToClipboard(message.text || '');
            if (success) {
                toast({ title: "Copied to Clipboard ✨" });
            } else {
                toast({ variant: 'destructive', title: "Copy Failed" });
            }
        } else {
            onAction(type);
        }
        onClose();
    };

    return (
        <Sheet open={isOpen} onOpenChange={(v) => !v && onClose()}>
            <SheetContent side="bottom" className="rounded-t-[2.5rem] border-none p-0 overflow-hidden bg-background max-h-[85vh] z-[2000] shadow-2xl">
                <div className="w-full flex justify-center py-4 shrink-0" onClick={onClose}>
                    <div className="w-12 h-1.5 rounded-full bg-muted cursor-pointer" />
                </div>

                <div className="p-8 pt-2 space-y-8">
                    {/* Reaction Bar Node */}
                    <div className="flex justify-between items-center bg-muted/30 p-4 rounded-[2rem] border border-dashed animate-in zoom-in-95">
                        {REACTIONS.map(emoji => (
                            <button 
                                key={emoji} 
                                onClick={() => handleReaction(emoji)}
                                className="text-3xl transition-transform hover:scale-125 active:scale-90"
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>

                    {/* Action Grid Node */}
                    <div className="grid gap-3">
                        <ActionButton 
                            icon={<Reply className="h-5 w-5" />} 
                            label="Reply" 
                            onClick={() => handleAction('reply')} 
                        />
                        
                        {isGroup && !isMe && (
                            <ActionButton 
                                icon={<MessageSquare className="h-5 w-5" />} 
                                label="Reply Privately" 
                                desc="Start a direct signal with sender"
                                onClick={() => handleAction('reply_private')} 
                                className="text-primary bg-primary/5"
                            />
                        )}

                        <ActionButton 
                            icon={<Copy className="h-5 w-5" />} 
                            label="Copy Text" 
                            onClick={() => handleAction('copy')} 
                        />

                        <ActionButton 
                            icon={<Share2 className="h-5 w-5" />} 
                            label="Forward Node" 
                            onClick={() => handleAction('forward')} 
                        />

                        <div className="h-px bg-muted my-2" />

                        <ActionButton 
                            icon={<Trash2 className="h-5 w-5" />} 
                            label={isMe ? "Delete for Everyone" : "Delete for Me"} 
                            onClick={() => handleAction('delete')} 
                            className="text-red-500 hover:bg-red-50"
                        />
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-4 opacity-20">
                        <ShieldAlert className="h-3 w-3" />
                        <span className="text-[8px] font-black uppercase tracking-[0.4em]">Signal Interaction Protocol v1.2</span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function ActionButton({ icon, label, desc, onClick, className }: any) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "flex items-center gap-4 w-full p-4 rounded-2xl transition-all active:scale-[0.98] hover:bg-muted group",
                className
            )}
        >
            <div className="h-11 w-11 rounded-xl bg-background flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
                {icon}
            </div>
            <div className="text-left">
                <p className="font-black italic uppercase tracking-tighter text-sm">{label}</p>
                {desc && <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">{desc}</p>}
            </div>
        </button>
    );
}
