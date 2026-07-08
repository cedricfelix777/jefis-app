'use client';

import React, { useState, CSSProperties, useMemo, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    MessageCircle, 
    Heart, 
    Send, 
    Bookmark, 
    Share2,
    Loader2,
    Trash2
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { VerificationBadge } from './verification-badge';
import { UserActionsMenu } from './user-actions-menu';
import { RelativeTime } from './relative-time';
import { doc, updateDoc, arrayUnion, arrayRemove, increment as fsIncrement, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, update as rtdbUpdate, increment as rtdbIncrement, push } from 'firebase/database';
import { LazyVideo } from './lazy-video';
import { CommentsPanel } from './CommentsPanel';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { m, AnimatePresence } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';

const fontFamilies: Record<string, string> = {
    'font-1': 'var(--font-sans)',
    'font-2': 'var(--font-serif)',
    'font-3': 'var(--font-mono)',
};
  
const fontSizes: Record<string, string> = {
    'small': '0.75rem',
    'normal': '1rem',
    'big': '1.5rem',
};

const REACTION_EMOJIS = [
    { emoji: "❤️", label: "heart" },
    { emoji: "😂", label: "haha" },
    { emoji: "😮", label: "wow" },
    { emoji: "😢", label: "sad" },
    { emoji: "🔥", label: "fire" }
];

/**
 * @fileOverview Optimized Social Post Card.
 * Uses RTDB for high-frequency Reaction Node emoji pulses.
 */
export function SocialPostCard({ post }: { post: any }) {
    const { firestore, database, user } = useFirebase() || {};
    const { toast } = useToast();
    const router = useRouter();
    
    const liveLikes = useRTDBCounter(post.id, 'likesCount', post.likes || 0);

    const [isLikedLocally, setIsLikedLocally] = useState(false);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        if (user && post.likedBy) {
            setIsLikedLocally(post.likedBy.includes(user.uid));
        }
    }, [post.likedBy, user]);

    const handleToggleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !database) return router.push('/login');

        const wasLiked = isLikedLocally;
        const newLikeStatus = !wasLiked;
        
        setIsLikedLocally(newLikeStatus);
        audioManager.vibrate(newLikeStatus ? [40, 20] : 15);

        try {
            const rtdbPath = `counters/${post.id}`;
            await rtdbUpdate(ref(database), {
                [`${rtdbPath}/likesCount`]: rtdbIncrement(newLikeStatus ? 1 : -1)
            });

            const postRef = doc(firestore!, 'socialPosts', post.id);
            updateDocumentNonBlocking(postRef, {
                likes: fsIncrement(newLikeStatus ? 1 : -1),
                likedBy: newLikeStatus ? arrayUnion(user.uid) : arrayRemove(user.uid)
            });
        } catch (err) {
            setIsLikedLocally(wasLiked);
        }
    };

    const handleReaction = async (label: string, emoji: string) => {
        if (!user || !database) return router.push('/login');
        
        audioManager.vibrate(30);
        
        // RTDB Reaction Pulse: Built for exactly this high-frequency pattern
        const pulseRef = ref(database, `talkRoomStates/${post.id}/reactions`);
        const counterRef = ref(database, `counters/${post.id}/reactions/${label}`);
        
        try {
            await Promise.all([
                push(pulseRef, { emoji, userId: user.uid, userName: user.displayName, timestamp: Date.now() }),
                rtdbUpdate(ref(database), {
                    [`counters/${post.id}/reactions/${label}`]: rtdbIncrement(1),
                    [`counters/${post.id}/likesCount`]: rtdbIncrement(1)
                })
            ]);

            // Background Firestore Sync (Lazy)
            const postRef = doc(firestore!, 'socialPosts', post.id);
            updateDocumentNonBlocking(postRef, { 
                likes: fsIncrement(1), 
                [`reactions.${label}`]: fsIncrement(1)
            });
        } catch (error) { 
            console.warn("Reaction node skipped server sync", error);
        }
    };

    const handleSaveToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !firestore) return router.push('/login');
        
        audioManager.vibrate(30);
        const saveRef = doc(firestore, 'users', user.uid, 'savedItems', post.id);
        
        try {
            await setDoc(saveRef, {
                itemId: post.id,
                type: 'post',
                savedAt: serverTimestamp(),
                content: post.content?.substring(0, 100),
                userName: post.userName
            });
            setIsSaved(true);
            toast({ title: "Saved to Vault! 🔖" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Could not save post" });
        }
    }

    const handleShare = () => {
        audioManager.vibrate(20);
        const url = `${window.location.origin}/post/${post.id}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗" });
    };

    const contentStyle: CSSProperties = {
        fontWeight: post.contentStyle?.fontWeight || 'normal',
        fontStyle: post.contentStyle?.fontStyle || 'normal',
        fontFamily: fontFamilies[post.contentStyle?.fontFamily || 'font-1'],
        fontSize: fontSizes[post.contentStyle?.fontSize || 'normal'],
        textAlign: post.contentStyle?.textAlign || 'left',
    };

    return (
        <>
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
                <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card mb-8">
                    <CardHeader className="flex-row items-center gap-4 p-6">
                        <Link href={`/profile/${post.userId}`}>
                            <Avatar className="h-12 w-12 border-2 border-primary/10 shadow-sm">
                                <AvatarImage src={post.userAvatar} />
                                <AvatarFallback>{post.userName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <Link href={`/profile/${post.userId}`} className="font-black italic uppercase tracking-tighter text-sm hover:text-primary transition-colors">{post.userName}</Link>
                                <VerificationBadge status={post.userVerificationStatus === 'verified'} />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-30">
                                <RelativeTime date={post.createdAt} />
                            </p>
                        </div>
                        <UserActionsMenu reportedUserId={post.userId} reportedContentId={post.id} reportedContentType="post" />
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                        {post.content && (
                            <div className={cn("p-6 rounded-[2rem] mb-4 min-h-[120px] flex items-center justify-center relative overflow-hidden", post.contentBackgroundImageUrl ? "bg-cover bg-center text-white" : "bg-muted/30")} style={post.contentBackgroundImageUrl ? { backgroundImage: `url(${post.contentBackgroundImageUrl})` } : {}}>
                                {post.contentBackgroundImageUrl && <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />}
                                <p className="whitespace-pre-wrap relative z-10 w-full" style={contentStyle}>{post.content}</p>
                            </div>
                        )}
                        {post.mediaType === 'image' && post.mediaUrl && (
                            <div className="relative aspect-video w-full rounded-[2rem] overflow-hidden shadow-md border bg-muted">
                                <Image src={post.mediaUrl} alt="Post media" fill className="object-cover" sizes="(max-width: 640px) 100vw, 600px" unoptimized />
                            </div>
                        )}
                        {post.mediaType === 'video' && post.mediaUrl && (
                            <LazyVideo src={post.mediaUrl} className="aspect-video w-full rounded-[2rem] shadow-md border" controls playsInline />
                        )}
                        {post.caption && <p className="mt-4 text-sm font-medium italic opacity-80">"{post.caption}"</p>}
                    </CardContent>
                    <CardFooter className="flex justify-between items-center px-6 py-4 bg-muted/10">
                        <div className="flex items-center gap-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className={cn("rounded-full gap-2 transition-colors", isLikedLocally && "text-red-500 bg-red-50")} onClick={handleToggleLike}>
                                        <Heart className={cn("h-5 w-5", isLikedLocally && "fill-current")} />
                                        <span className="font-black text-[10px]">{liveLikes}</span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="top" className="flex gap-2 p-2 rounded-full bg-background shadow-2xl border-none">
                                    {REACTION_EMOJIS.map(r => (
                                        <button key={r.label} onClick={() => handleReaction(r.label, r.emoji)} className="text-xl p-1 transition-transform hover:scale-125 active:scale-90">{r.emoji}</button>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button variant="ghost" size="sm" className="rounded-full gap-2" onClick={() => setIsCommentsOpen(true)}>
                                <MessageCircle className="h-5 w-5" />
                                <span className="font-black text-[10px]">{post.commentsCount || 0}</span>
                            </Button>
                            
                            <Button variant="ghost" size="sm" className="rounded-full h-10 w-10" onClick={handleShare}>
                                <Share2 className="h-5 w-5" />
                            </Button>
                        </div>
                        
                        <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10 transition-colors", isSaved && "text-yellow-500 bg-yellow-50")} onClick={handleSaveToggle}>
                            <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} />
                        </Button>
                    </CardFooter>
                </Card>
            </div>

            <CommentsPanel 
                postId={post.id} 
                contentType="post" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                commentCount={post.commentsCount}
            />
        </>
    );
}
