'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { 
    X, 
    Send, 
    MessageCircle, 
    Heart, 
    ChevronDown, 
    Loader2, 
    Reply,
    Smile,
    ShieldCheck
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCommentEngine, type CommentNode } from '@/hooks/useCommentEngine';
import { RelativeTime } from '@/components/relative-time';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

interface CommentDrawerProps {
    postId: string;
    isOpen: boolean;
    onClose: () => void;
    collectionName?: string;
}

/**
 * @fileOverview High-Fidelity Threaded Comment Drawer.
 * Hardened with Cursor-Based Pagination and zero-latency input sync.
 */
export function CommentDrawer({ postId, isOpen, onClose, collectionName }: CommentDrawerProps) {
    const { 
        rootComments, 
        repliesMap, 
        isLoading, 
        isLoadingMore,
        hasMore,
        fetchMore,
        fetchReplies, 
        sendComment, 
        toggleLike 
    } = useCommentEngine(postId, collectionName);

    const [inputText, setInputText] = useState('');
    const [replyingTo, setReplyingTo] = useState<CommentNode | null>(null);
    const [expandedThreads, setExpandedThreads] = useState<Set<string>>(new Set());
    
    const inputRef = useRef<HTMLInputElement>(null);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const parentId = replyingTo?.parentId || replyingTo?.id || null;
        const mention = replyingTo && (replyingTo.depth > 0 || !!replyingTo.parentId) ? replyingTo.userName : undefined;

        await sendComment(inputText, parentId, mention);
        setInputText('');
        setReplyingTo(null);
    };

    const toggleThread = useCallback((parentId: string) => {
        const next = new Set(expandedThreads);
        if (next.has(parentId)) {
            next.delete(parentId);
        } else {
            next.add(parentId);
            fetchReplies(parentId);
        }
        setExpandedThreads(next);
    }, [expandedThreads, fetchReplies]);

    const handleReplyTrigger = useCallback((comment: CommentNode) => {
        setReplyingTo(comment);
        inputRef.current?.focus();
        audioManager.vibrate(10);
    }, []);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <m.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-[2px]"
                    />

                    <m.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className={cn(
                            "fixed bottom-0 left-0 right-0 z-[1001] bg-background/95 backdrop-blur-xl border-t shadow-2xl overflow-hidden flex flex-col",
                            "h-[85vh] md:h-full md:w-[400px] md:right-0 md:left-auto md:rounded-l-[3rem] md:rounded-tr-none rounded-t-[3rem]"
                        )}
                    >
                        <header className="p-6 border-b flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                    <MessageCircle className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black italic uppercase tracking-tighter leading-none">Thoughts</h2>
                                    <p className="text-[9px] font-black uppercase text-muted-foreground opacity-40 mt-1.5 tracking-widest">Ecosystem Signal Hub</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-primary/5">
                                <X className="h-5 w-5" />
                            </Button>
                        </header>

                        <ScrollArea className="flex-1">
                            <div className="p-6 space-y-8 pb-32">
                                {isLoading ? (
                                    <div className="py-20 flex flex-col items-center justify-center opacity-20 gap-4">
                                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em]">Syncing Archive</p>
                                    </div>
                                ) : (
                                    <>
                                        {rootComments.map(comment => (
                                            <div key={comment.id} className="space-y-4">
                                                <CommentItem 
                                                    comment={comment} 
                                                    onLike={() => toggleLike(comment.id)} 
                                                    onReply={() => handleReplyTrigger(comment)} 
                                                />
                                                
                                                {comment.replyCount > 0 && (
                                                    <div className="pl-12">
                                                        <button 
                                                            onClick={() => toggleThread(comment.id)}
                                                            className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline flex items-center gap-2"
                                                        >
                                                            <div className="h-px w-6 bg-primary/20" />
                                                            {expandedThreads.has(comment.id) ? 'Hide Replies' : `View ${comment.replyCount} replies`}
                                                            <ChevronDown className={cn("h-3 w-3 transition-transform", expandedThreads.has(comment.id) && "rotate-180")} />
                                                        </button>

                                                        <AnimatePresence>
                                                            {expandedThreads.has(comment.id) && (
                                                                <m.div 
                                                                    initial={{ opacity: 0, height: 0 }}
                                                                    animate={{ opacity: 1, height: 'auto' }}
                                                                    exit={{ opacity: 0, height: 0 }}
                                                                    className="mt-6 space-y-6 overflow-hidden"
                                                                >
                                                                    {(repliesMap[comment.id] || []).map(reply => (
                                                                        <CommentItem 
                                                                            key={reply.id} 
                                                                            comment={reply} 
                                                                            onLike={() => toggleLike(reply.id)}
                                                                            onReply={() => handleReplyTrigger(reply)}
                                                                        />
                                                                    ))}
                                                                </m.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {hasMore && (
                                            <div className="pt-4 flex justify-center">
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    onClick={fetchMore}
                                                    disabled={isLoadingMore}
                                                    className="rounded-full h-10 px-8 font-black uppercase text-[10px] tracking-widest text-primary hover:bg-primary/5"
                                                >
                                                    {isLoadingMore ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                                    Load older thoughts
                                                </Button>
                                            </div>
                                        )}
                                    </>
                                )}
                                {rootComments.length === 0 && !isLoading && (
                                    <div className="py-32 text-center opacity-20 italic">
                                        <MessageCircle className="h-12 w-12 mx-auto mb-4" />
                                        <p className="text-sm font-medium">Be the first to establish a signal node. 🌿</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>

                        <footer className="p-6 border-t bg-background shrink-0 pb-10">
                            {replyingTo && (
                                <div className="mb-4 p-3 bg-primary/5 rounded-2xl flex items-center justify-between animate-in slide-in-from-bottom-2">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <Reply className="h-3.5 w-3.5 text-primary shrink-0" />
                                        <p className="text-[10px] font-bold text-muted-foreground truncate italic">
                                            Replying to <span className="text-primary font-black uppercase">@{replyingTo.userName}</span>
                                        </p>
                                    </div>
                                    <button onClick={() => setReplyingTo(null)} className="text-muted-foreground hover:text-red-500">
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}
                            <form onSubmit={handleSend} className="flex gap-2 items-center">
                                <div className="relative flex-1 group">
                                    <Smile className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    <Input 
                                        ref={inputRef}
                                        value={inputText}
                                        onChange={e => setInputText(e.target.value)}
                                        placeholder="Establish transmission..."
                                        className="rounded-full h-12 pl-11 bg-muted/50 border-none shadow-inner font-medium placeholder:italic"
                                    />
                                </div>
                                <Button 
                                    type="submit" 
                                    size="icon" 
                                    disabled={!inputText.trim()}
                                    className="h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 transition-transform active:scale-90"
                                >
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                            <div className="mt-4 flex items-center justify-center gap-2 opacity-20">
                                <ShieldCheck className="h-3 w-3 text-primary" />
                                <span className="text-[8px] font-black uppercase tracking-[0.3em]">Encrypted Signal Processing</span>
                            </div>
                        </footer>
                    </m.div>
                </>
            )}
        </AnimatePresence>
    );
}

function CommentItem({ comment, onLike, onReply }: { comment: CommentNode, onLike: () => void, onReply: () => void }) {
    return (
        <div className={cn(
            "flex gap-4 group transition-opacity",
            comment.isOptimistic && "opacity-50"
        )}>
            <Avatar className="h-10 w-10 border-2 border-primary/5 shadow-sm shrink-0">
                <AvatarImage src={comment.userAvatar} className="object-cover" />
                <AvatarFallback className="font-black italic text-xs">{comment.userName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black italic uppercase tracking-tighter">{comment.userName}</h4>
                    <span className="text-[9px] font-black uppercase opacity-30">
                        <RelativeTime date={comment.createdAt} />
                    </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-foreground/80 italic break-words">
                    {comment.text}
                </p>
                <div className="flex items-center gap-6 pt-1">
                    <button 
                        onClick={onLike}
                        className="flex items-center gap-1.5 text-[9px] font-black uppercase text-muted-foreground hover:text-primary transition-colors"
                    >
                        <Heart className={cn("h-3.5 w-3.5", comment.likes > 0 && "fill-current text-primary")} />
                        {comment.likes > 0 ? comment.likes : 'Like'}
                    </button>
                    <button 
                        onClick={onReply}
                        className="text-[9px] font-black uppercase text-muted-foreground hover:text-primary transition-colors"
                    >
                        Reply
                    </button>
                </div>
            </div>
        </div>
    );
}
