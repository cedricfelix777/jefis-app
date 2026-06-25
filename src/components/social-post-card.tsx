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
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from 'firebase/database';
import { LazyVideo } from './lazy-video';
import { CommentsPanel } from './CommentsPanel';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from 'framer-motion';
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
 * @fileOverview Refined Social Post Card.
 * Enhanced with RTDB for high-frequency counters (Likes).
 */
export function SocialPostCard({ post }: { post: any }) {
    const { firestore, database, user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    
    // 1. High-Frequency Counter Node (RTDB)
    const liveLikes = useRTDBCounter(post.id, 'likesCount', post.likes || 0);

    // 2. Optimistic User State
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
        
        // INSTANT UI SYNC
        setIsLikedLocally(newLikeStatus);
        audioManager.vibrate(newLikeStatus ? [40, 20] : 15);

        try {
            // 1. High-Speed Counter Update (RTDB)
            const rtdbPath = `counters/${post.id}`;
            await rtdbUpdate(ref(database), {
                [`${rtdbPath}/likesCount`]: rtdbIncrement(newLikeStatus ? 1 : -1)
            });

            // 2. Archival Node Sync (Firestore)
            const postRef = doc(firestore!, 'socialPosts', post.id);
            updateDocumentNonBlocking(postRef, {
                likes: fsIncrement(newLikeStatus ? 1 : -1),
                likedBy: newLikeStatus ? arrayUnion(user.uid) : arrayRemove(user.uid)
            });
        } catch (err) {
            setIsLikedLocally(wasLiked);
            toast({ variant: 'destructive', title: "Ecosystem Re-sync required" });
        }
    };

    const handleReaction = async (label: string) => {
        if (!user || !database) return router.push('/login');
        
        audioManager.vibrate(30);
        
        try {
            // High-frequency RTDB update
            const rtdbPath = `counters/${post.id}`;
            await rtdbUpdate(ref(database), {
                [`${rtdbPath}/likesCount`]: rtdbIncrement(1),
                [`${rtdbPath}/reactions/${label}`]: rtdbIncrement(1)
            });

            // Firestore archival sync
            const postRef = doc(firestore!, 'socialPosts', post.id);
            updateDocumentNonBlocking(postRef, { 
                likes: fsIncrement(1), 
                likedBy: arrayUnion(user.uid),
                [`reactions.${label}`]: fsIncrement(1)
            });
            toast({ title: `Reacted with ${label}! ✨` });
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
        toast({ title: "Link Copied! 🔗", description: "Share this link in your messages." });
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
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, ease: "easeOut" }}
            >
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
                                <Image src={post.mediaUrl} alt="Post media" fill className="object-cover" sizes="(max-width: 640px) 100vw, 600px" />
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
                                    <motion.div whileTap={{ scale: 0.9 }}>
                                        <Button variant="ghost" size="sm" className={cn("rounded-full gap-2 transition-colors", isLikedLocally && "text-red-500 bg-red-50")} onClick={handleToggleLike}>
                                            <motion.div
                                                animate={{ scale: isLikedLocally ? [1, 1.3, 1] : 1 }}
                                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                            >
                                                <Heart className={cn("h-5 w-5", isLikedLocally && "fill-current")} />
                                            </motion.div>
                                            <span className="font-black text-[10px]">{liveLikes}</span>
                                        </Button>
                                    </motion.div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="top" className="flex gap-2 p-2 rounded-full bg-background shadow-2xl border-none">
                                    {REACTION_EMOJIS.map(r => (
                                        <motion.button 
                                            key={r.label} 
                                            onClick={() => handleReaction(r.label)} 
                                            className="text-xl p-1"
                                            whileHover={{ scale: 1.3 }}
                                            whileTap={{ scale: 0.8 }}
                                        >
                                            {r.emoji}
                                        </motion.button>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <motion.div whileTap={{ scale: 0.9 }}>
                                <Button variant="ghost" size="sm" className="rounded-full gap-2" onClick={() => setIsCommentsOpen(true)}>
                                    <MessageCircle className="h-5 w-5" />
                                    <span className="font-black text-[10px]">{post.commentsCount || 0}</span>
                                </Button>
                            </motion.div>
                            
                            <motion.div whileTap={{ scale: 0.9 }}>
                                <Button variant="ghost" size="sm" className="rounded-full h-10 w-10" onClick={handleShare}>
                                    <Share2 className="h-5 w-5" />
                                </Button>
                            </motion.div>
                        </div>
                        
                        <motion.div whileTap={{ scale: 0.9 }}>
                            <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10 transition-colors", isSaved && "text-yellow-500 bg-yellow-50")} onClick={handleSaveToggle}>
                                <motion.div
                                    animate={{ scale: isSaved ? [1, 1.2, 1] : 1 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                >
                                    <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} />
                                </motion.div>
                            </Button>
                        </motion.div>
                    </CardFooter>
                </Card>
            </motion.div>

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
