
'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Send, 
  Loader2, 
  MessageCircle, 
  Heart, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  increment, 
  collection, 
  query, 
  orderBy, 
  serverTimestamp,
  deleteDoc
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { RelativeTime } from './relative-time';
import { CommentQuickReplies } from './CommentQuickReplies';
import { moderateContent } from '@/ai/flows/moderation-flow';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { audioManager } from '@/lib/audio-manager';

interface CommentsPanelProps {
    postId: string;
    contentType: 'listing' | 'post' | 'reel';
    isOpen: boolean;
    onClose: () => void;
    commentCount?: number;
}

/**
 * @fileOverview High-Fidelity Slide-in Comments Panel.
 * Behavioral mimicry of Instagram/TikTok for deep engagement.
 * Optimized with dedicated collection path for Reels.
 */
export function CommentsPanel({ postId, contentType, isOpen, onClose, commentCount = 0 }: CommentsPanelProps) {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [commentText, setCommentText] = useState("");
    const [isModerating, setIsModerating] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(false);
    const [replyTo, setReplyTo] = useState<{ id: string, name: string } | null>(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    // Path normalization: Requirements specify reelComments/{reelId}/comments for Reels
    const isReel = contentType === 'reel';
    const commentsPath = isReel 
        ? `reelComments/${postId}/comments`
        : `${contentType === 'listing' ? 'listings' : 'socialPosts'}/${postId}/comments`;
    
    const commentsQuery = useMemoFirebase(() => {
        if (!firestore || !postId) return null;
        return query(collection(firestore, commentsPath), orderBy('datePublished', 'desc'));
    }, [firestore, postId, commentsPath]);

    const { data: comments, isLoading } = useCollection(commentsQuery);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!user || !firestore || !commentText.trim()) return;

        audioManager.vibrate(30);
        setIsModerating(true);
        try {
            const safety = await moderateContent(commentText, 'comment');
            if (!safety.isSafe) {
                toast({ variant: 'destructive', title: "Safety Warning", description: safety.reason });
                setIsModerating(false);
                return;
            }

            const commentObj = {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                text: safety.refinedText || commentText.trim(),
                datePublished: serverTimestamp(),
                replyTo: replyTo ? replyTo.id : null,
                replyToName: replyTo ? replyTo.name : null
            };

            const parentDocRef = doc(firestore, isReel ? 'reels' : (contentType === 'listing' ? 'listings' : 'socialPosts'), postId);
            
            await Promise.all([
                addDocumentNonBlocking(collection(firestore, commentsPath), commentObj),
                updateDoc(parentDocRef, { 
                    commentsCount: increment(1)
                })
            ]);

            setCommentText("");
            setReplyTo(null);
            setShowQuickReplies(false);
        } catch (err) {
            toast({ variant: 'destructive', title: "Transmission Failed" });
        } finally {
            setIsModerating(false);
        }
    };

    const handleDelete = async (commentId: string) => {
        if (!firestore || !user) return;
        
        audioManager.vibrate(20);
        const commentRef = doc(firestore, commentsPath, commentId);
        const parentDocRef = doc(firestore, isReel ? 'reels' : (contentType === 'listing' ? 'listings' : 'socialPosts'), postId);

        try {
            await Promise.all([
                deleteDoc(commentRef),
                updateDoc(parentDocRef, { 
                    commentsCount: increment(-1) 
                })
            ]);
            toast({ title: "Comment Purged" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Removal Failed" });
        }
    };

    const handleReply = (comment: any) => {
        setReplyTo({ id: comment.id, name: comment.userName });
        setCommentText(`@${comment.userName} `);
        setShowQuickReplies(true);
    };

    if (!isMounted) return null;

    const panel = (
        <>
            <div 
                className={cn(
                    "fixed inset-0 z-[1000] bg-black/60 transition-opacity duration-300 ease-in-out",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
            />

            <div 
                className={cn(
                    "fixed z-[1001] bg-background shadow-2xl transition-transform duration-300 ease-in-out flex flex-col",
                    "bottom-0 left-0 right-0 h-[75vh] rounded-t-[2.5rem]",
                    "md:top-0 md:right-0 md:left-auto md:h-full md:w-[380px] md:rounded-none",
                    isOpen ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-x-full"
                )}
            >
                <div className="flex justify-center pt-3 pb-1 md:hidden" onClick={onClose}>
                    <div className="w-12 h-1.5 rounded-full bg-muted cursor-pointer" />
                </div>

                <header className="p-6 border-b flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <MessageCircle className="h-5 w-5 text-primary" />
                        <h2 className="font-black italic uppercase tracking-tighter text-xl">
                            Comments ({comments?.length || commentCount})
                        </h2>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose}>
                        <X className="h-5 w-5" />
                    </Button>
                </header>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-6">
                        {isLoading ? (
                            <div className="flex justify-center py-10">
                                <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                            </div>
                        ) : comments && comments.length > 0 ? (
                            comments.map((comment: any) => (
                                <div key={comment.id} className={cn(
                                    "flex gap-4 group animate-in fade-in slide-in-from-bottom-2",
                                    comment.replyTo && "ml-8 opacity-90 scale-[0.98]"
                                )}>
                                    <Avatar className="h-9 w-9 shrink-0 border-2 border-primary/5">
                                        <AvatarImage src={comment.userAvatar} />
                                        <AvatarFallback className="bg-muted text-[10px] font-black">{comment.userName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-bold">{comment.userName}</p>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[9px] font-black uppercase opacity-30">
                                                    <RelativeTime date={comment.datePublished} />
                                                </span>
                                                {(user?.uid === comment.userId || isAdmin) && (
                                                    <button onClick={() => handleDelete(comment.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Trash2 className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-sm leading-relaxed font-medium text-foreground/80">
                                            {comment.text}
                                        </p>
                                        <div className="flex items-center gap-4 pt-1">
                                            <button 
                                                onClick={() => handleReply(comment)}
                                                className="text-[9px] font-black uppercase text-primary/60 hover:text-primary transition-colors"
                                            >
                                                Reply
                                            </button>
                                            <button className="flex items-center gap-1 text-[9px] font-black uppercase opacity-20 hover:opacity-100 transition-opacity">
                                                <Heart className="h-2.5 w-2.5" /> Like
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-20 text-center space-y-4">
                                <div className="h-16 w-16 bg-muted/40 rounded-full flex items-center justify-center mx-auto">
                                    <MessageCircle className="h-8 w-8 opacity-10" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-black italic uppercase tracking-tighter opacity-40">No Talk Yet</h4>
                                    <p className="text-xs text-muted-foreground italic">Be the first to share your vibe. 🌿</p>
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <footer className="p-4 border-t bg-background pb-10 md:pb-6">
                    {replyTo && (
                        <div className="mb-2 px-3 py-1.5 bg-primary/5 rounded-full flex items-center justify-between animate-in zoom-in">
                            <span className="text-[10px] font-black uppercase text-primary tracking-widest italic">Replying to {replyTo.name}</span>
                            <button onClick={() => { setReplyTo(null); setCommentText(''); }}><X className="h-3 w-3 opacity-40" /></button>
                        </div>
                    )}
                    
                    {showQuickReplies && <CommentQuickReplies onSelect={(text) => setCommentText(prev => prev + text)} />}
                    
                    <form onSubmit={handleSend} className="flex gap-2 items-center mt-2">
                        <Input 
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                            onFocus={() => setShowQuickReplies(true)}
                            placeholder={user ? "Add your thought..." : "Sign in to comment"}
                            disabled={!user}
                            className="rounded-full h-11 border-none bg-muted/50 px-6 font-medium shadow-inner"
                        />
                        <Button 
                            type="submit" 
                            size="icon" 
                            className="h-11 w-11 rounded-full shadow-lg shrink-0 bg-primary hover:bg-primary/90"
                            disabled={!commentText.trim() || isModerating || !user}
                        >
                            {isModerating ? <Loader2 className="h-4 w-4 animate-spin text-white" /> : <Send className="h-4 w-4 text-white" />}
                        </Button>
                    </form>
                </footer>
            </div>
        </>
    );

    return createPortal(panel, document.body);
}

function isAdmin() {
    // Basic local check, Firestore rules will enforce actual authority
    return false;
}
