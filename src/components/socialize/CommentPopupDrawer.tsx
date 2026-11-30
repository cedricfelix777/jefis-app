"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, MessageCircle, Trash2, ShieldCheck } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, increment as fsIncrement, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from 'firebase/database';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { RelativeTime } from '@/components/relative-time';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { audioManager } from '@/lib/audio-manager';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

export function CommentPopupDrawer({ postId, isOpen, onClose, ownerId }: any) {
  const { firestore, database, user } = useFirebase() || {};
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const commentsPath = `socialPosts/${postId}/comments`;
  const commentsQuery = useMemoFirebase(() => (firestore && postId ? query(collection(firestore, commentsPath), orderBy('datePublished', 'desc')) : null), [firestore, postId, commentsPath]);
  const { data: dbComments, isLoading } = useCollection(commentsQuery);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore || !database || !commentText.trim()) return;

    const text = commentText.trim();
    setCommentText("");
    setIsSending(true);

    try {
      await Promise.all([
        addDocumentNonBlocking(collection(firestore, commentsPath), { userId: user.uid, userName: user.displayName, userAvatar: user.photoURL, text, datePublished: serverTimestamp() }),
        updateDoc(doc(firestore, 'socialPosts', postId), { commentsCount: fsIncrement(1) }),
        rtdbUpdate(ref(database), { [`counters/${postId}/commentsCount`]: rtdbIncrement(1) })
      ]);
    } catch (err) { toast({ variant: 'destructive', title: "Signal Cut" }); }
    finally { setIsSending(false); }
  };

  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
        <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[2000] bg-black/70 backdrop-blur-[4px]" onClick={onClose} />
        <m.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="fixed bottom-0 left-0 right-0 z-[2001] bg-background rounded-t-[3.5rem] flex flex-col h-[80vh]">
            <header className="px-10 py-6 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <MessageCircle className="text-primary" />
                    <h2 className="font-black italic uppercase tracking-tighter text-xl">Thoughts</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}><X /></Button>
            </header>
            <div className="flex-1 overflow-hidden">
                {isLoading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" /></div> : (
                    <ScrollArea className="h-full px-10 py-6">
                        {dbComments?.map((c: any) => (
                            <div key={c.id} className="flex gap-4 mb-6">
                                <Avatar><AvatarImage src={c.userAvatar}/><AvatarFallback>{c.userName?.[0]}</AvatarFallback></Avatar>
                                <div className="flex-1">
                                    <p className="text-sm font-bold">{c.userName}</p>
                                    <p className="text-sm italic">"{c.text}"</p>
                                </div>
                            </div>
                        ))}
                    </ScrollArea>
                )}
            </div>
            <footer className="p-8 border-t bg-background pb-12">
                <form onSubmit={handleSend} className="flex gap-3">
                    <Input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Establish transmission..." className="rounded-full h-14 bg-muted/40" />
                    <Button type="submit" size="icon" className="rounded-full h-14 w-14 bg-primary" disabled={isSending}><Send className="text-white" /></Button>
                </form>
                <div className="mt-4 flex items-center justify-center gap-2 opacity-20">
                    <ShieldCheck className="h-3 w-3 text-primary" />
                    <span className="text-[8px] font-black uppercase tracking-[0.4em]">Encrypted Channel Node</span>
                </div>
            </footer>
        </m.div>
    </AnimatePresence>,
    document.body
  );
}

function ScrollArea({ children, className }: any) {
    return <div className={cn("overflow-y-auto", className)}>{children}</div>;
}
