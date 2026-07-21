'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, MessageCircle, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  serverTimestamp, 
  doc, 
  increment as fsIncrement,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from 'firebase/database';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { RelativeTime } from '@/components/relative-time';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { audioManager } from '@/lib/audio-manager';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

interface CommentPopupDrawerProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
  ownerId?: string;
}

/**
 * @fileOverview High-Fidelity Reactive Comments Drawer.
 * Features: Optimistic UI Updates, Bottom-Sheet Animation, Virtualized Scrolling.
 */
export function CommentPopupDrawer({ postId, isOpen, onClose, ownerId }: CommentPopupDrawerProps) {
  const { firestore, database, user } = useFirebase() || {};
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [optimisticComments, setOptimisticComments] = useState<any[]>([]);

  // 1. Synchronize Data Nodes
  const commentsPath = `socialPosts/${postId}/comments`;
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !postId) return null;
    return query(collection(firestore, commentsPath), orderBy('datePublished', 'desc'));
  }, [firestore, postId]);

  const { data: dbComments, isLoading } = useCollection(commentsQuery);

  // Optimistic Merge: Combines real-time DB data with local "pending" nodes
  const allComments = useMemo(() => {
    const filteredOptimistic = optimisticComments.filter(
      oc => !dbComments.some(dbc => dbc.text === oc.text && dbc.userId === oc.userId)
    );
    return [...filteredOptimistic, ...dbComments];
  }, [dbComments, optimisticComments]);

  // 2. Transmission Protocol
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore || !database || !commentText.trim()) return;

    const text = commentText.trim();
    setCommentText("");
    audioManager.vibrate(30);
    
    // OPTIMISTIC PULSE: Instant local feedback (0ms lag)
    const tempId = `temp-${Date.now()}`;
    const optimisticComment = {
      id: tempId,
      userId: user.uid,
      userName: user.displayName || "Member",
      userAvatar: user.photoURL || "",
      text: text,
      datePublished: new Date(), 
      isOptimistic: true
    };
    
    setOptimisticComments(prev => [optimisticComment, ...prev]);
    setIsSending(true);

    try {
      const commentObj = {
        userId: user.uid,
        userName: user.displayName || "Member",
        userAvatar: user.photoURL || "",
        text: text,
        datePublished: serverTimestamp(),
      };

      // Atomic Cloud & Pulse Update
      await Promise.all([
        addDocumentNonBlocking(collection(firestore, commentsPath), commentObj),
        updateDoc(doc(firestore, 'socialPosts', postId), { commentsCount: fsIncrement(1) }),
        rtdbUpdate(ref(database), { [`counters/${postId}/commentsCount`]: rtdbIncrement(1) })
      ]);
      
    } catch (err) {
      toast({ variant: 'destructive', title: "Signal Cut", description: "Comment failed to archive." });
      setOptimisticComments(prev => prev.filter(c => c.id !== tempId));
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (commentId: string) => {
      if (!firestore || !database || !user) return;
      audioManager.vibrate(20);
      try {
          await Promise.all([
              deleteDoc(doc(firestore, commentsPath, commentId)),
              updateDoc(doc(firestore, 'socialPosts', postId), { commentsCount: fsIncrement(-1) }),
              rtdbUpdate(ref(database), { [`counters/${postId}/commentsCount`]: rtdbIncrement(-1) })
          ]);
          toast({ title: "Comment Purged" });
      } catch (e) {
          toast({ variant: 'destructive', title: "Removal Failed" });
      }
  };

  const CommentRow = ({ index, style }: { index: number, style: React.CSSProperties }) => {
    const comment = allComments[index];
    const isMe = user?.uid === comment.userId;

    return (
      <div style={style} className="px-8 py-4 border-b border-muted/20">
        <div className={cn(
            "flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300", 
            comment.isOptimistic && "opacity-50"
        )}>
          <Avatar className="h-10 w-10 shrink-0 border-2 border-primary/5 shadow-sm">
            <AvatarImage src={comment.userAvatar} />
            <AvatarFallback className="bg-muted text-[10px] font-black italic">{comment.userName?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
               <p className="text-sm font-black italic uppercase tracking-tighter leading-none">{comment.userName}</p>
               <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase opacity-30">
                        <RelativeTime date={comment.datePublished} />
                    </span>
                    {isMe && !comment.isOptimistic && (
                        <button onClick={() => handleDelete(comment.id)} className="text-red-500/40 hover:text-red-500 transition-colors">
                            <Trash2 className="h-3 w-3" />
                        </button>
                    )}
               </div>
            </div>
            <p className="text-sm leading-relaxed font-medium text-foreground/80 italic">
              "{comment.text}"
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Prevent SSR Hydration Mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
      setMounted(true);
      if (isOpen) document.body.style.overflow = 'hidden';
      else document.body.style.overflow = '';
      return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Layer */}
          <m.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] bg-black/70 backdrop-blur-[4px]"
            onClick={onClose}
          />
          
          {/* Immersive Slide-Up Sheet */}
          <m.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-[2001] bg-background rounded-t-[3.5rem] shadow-[0_-20px_80px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col h-[80vh] md:h-[85vh] border-t border-white/5"
          >
            {/* Mobile Drag Handle Node */}
            <div className="w-full flex justify-center py-5 shrink-0" onClick={onClose}>
                <div className="w-14 h-1.5 rounded-full bg-muted-foreground/20 cursor-pointer hover:bg-primary/40 transition-colors" />
            </div>

            <header className="px-10 pb-6 border-b flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        <MessageCircle className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Thoughts</h2>
                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-40 mt-1">Ecosystem Side-Channel</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full bg-muted/20" onClick={onClose}>
                    <X className="h-5 w-5" />
                </Button>
            </header>

            {/* Virtualized Discussion Node */}
            <div className="flex-1 min-h-0 bg-muted/5 relative">
                {isLoading && allComments.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-20 gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-[11px] font-black uppercase tracking-[0.4em] italic">Synchronizing Signals</p>
                    </div>
                ) : allComments.length > 0 ? (
                    <AutoSizer>
                        {({ height, width }) => (
                            <List
                                height={height}
                                width={width}
                                itemCount={allComments.length}
                                itemSize={100}
                                className="scrollbar-hide"
                            >
                                {CommentRow}
                            </List>
                        )}
                    </AutoSizer>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-40 gap-6">
                        <div className="h-20 w-20 rounded-[2.5rem] bg-muted flex items-center justify-center shadow-inner">
                            <MessageCircle className="h-10 w-10 opacity-20" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-xl font-black italic uppercase tracking-tighter">Frequency Silent</h3>
                            <p className="text-sm font-medium italic">"Be the first to anchor a thought to this transmission."</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Sticky Floating Input Node */}
            <footer className="p-8 border-t bg-background/90 backdrop-blur-xl pb-12 shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                <form onSubmit={handleSend} className="flex items-center gap-3 max-w-3xl mx-auto">
                    <Input 
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        placeholder="Establish transmission..."
                        className="rounded-full h-14 bg-muted/40 border-none px-8 font-bold italic text-lg shadow-inner focus-visible:ring-1 focus-visible:ring-primary/20"
                        disabled={isSending}
                    />
                    <Button 
                        type="submit" 
                        size="icon" 
                        className="rounded-full h-14 w-14 bg-primary shadow-2xl shrink-0 transition-all active:scale-90 hover:scale-105"
                        disabled={!commentText.trim() || isSending}
                    >
                        {isSending ? <Loader2 className="h-5 w-5 animate-spin text-white" /> : <Send className="h-5 w-5 text-white" />}
                    </Button>
                </form>
                <div className="mt-4 flex items-center justify-center gap-2 opacity-20">
                    <ShieldCheck className="h-3 w-3 text-primary" />
                    <span className="text-[8px] font-black uppercase tracking-[0.3em]">Encrypted Channel Node</span>
                </div>
            </footer>
          </m.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
