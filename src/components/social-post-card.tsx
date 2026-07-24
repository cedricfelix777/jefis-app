'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    MessageCircle, 
    Heart, 
    Send, 
    Bookmark, 
    Loader2,
    Trash2,
    Share2
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { VerificationBadge } from './verification-badge';
import { UserActionsMenu } from './user-actions-menu';
import { RelativeTime } from './relative-time';
import { doc, arrayUnion, arrayRemove, increment as fsIncrement, serverTimestamp, setDoc } from 'firebase/firestore';
import { ref, update as rtdbUpdate, increment as rtdbIncrement, push } from 'firebase/database';
import { LazyVideo } from './lazy-video';
import { SafeImage } from './SafeImage';
import { CommentPopupDrawer } from './socialize/CommentPopupDrawer';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { m } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';

const fontFamilies: Record<string, string> = {
    'font-1': 'var(--font-sans)',
    'font-2': 'var(--font-serif)',
    'font-3': 'var(--font-mono)',
};

const REACTION_EMOJIS = [
    { emoji: "❤️", label: "heart" },
    { emoji: "😂", label: "haha" },
    { emoji: "😮", label: "wow" },
    { emoji: "😢", label: "sad" },
    { emoji: "🔥", label: "fire" }
];

/**
 * @fileOverview High-Fidelity Social Post Card.
 * Hardened: Added defensive rendering nodes to prevent crashes on malformed data.
 * Implemented: contain-content for optimized rendering boundaries.
 */
export function SocialPostCard({ post }: { post: any }) {
    const { firestore, database, user } = useFirebase() || {};
    const { toast } = useToast();
    const router = useRouter();
    
    // Default Fallbacks for malformed posts
    const postId = post?.id || 'unknown';
    const postUserId = post?.userId || 'system';
    const userName = post?.userName || 'Member';
    const userAvatar = post?.userAvatar || '';
    
    const liveLikes = useRTDBCounter(postId, 'likesCount', post?.likes || 0);
    const liveCommentsCount = useRTDBCounter(postId, 'commentsCount', post?.commentsCount || 0);

    const [isLikedLocally, setIsLikedLocally] = useState(false);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);
    
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (user && post?.likedBy) {
            setIsLikedLocally(post.likedBy.includes(user.uid));
        }
    }, [post?.likedBy, user]);

    const slides = useMemo(() => {
        if (!post) return [];
        const s = [];
        if (post.mediaType === 'video' && post.mediaUrl) s.push({ type: 'video', url: post.mediaUrl });
        if (Array.isArray(post.images)) post.images.slice(0, 6).forEach(url => s.push({ type: 'image', url }));
        else if (post.mediaType === 'image' && post.mediaUrl) s.push({ type: 'image', url: post.mediaUrl });
        return s;
    }, [post]);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const width = e.currentTarget.offsetWidth;
        const left = e.currentTarget.scrollLeft;
        const index = Math.round(left / width);
        if (index !== activeIndex) setActiveIndex(index);
    };

    const handleToggleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !database || !post) return router.push('/login');

        const wasLiked = isLikedLocally;
        const newLikeStatus = !wasLiked;
        
        setIsLikedLocally(newLikeStatus);
        audioManager.vibrate(newLikeStatus ? [40, 20] : 15);

        try {
            await rtdbUpdate(ref(database), {
                [`counters/${postId}/likesCount`]: rtdbIncrement(newLikeStatus ? 1 : -1)
            });

            const postRef = doc(firestore!, 'socialPosts', postId);
            updateDocumentNonBlocking(postRef, {
                likes: fsIncrement(newLikeStatus ? 1 : -1),
                likedBy: newLikeStatus ? arrayUnion(user.uid) : arrayRemove(user.uid)
            });
        } catch (err) {
            setIsLikedLocally(wasLiked);
        }
    };

    const handleReaction = async (label: string, emoji: string) => {
        if (!user || !database || !post) return router.push('/login');
        audioManager.vibrate(30);
        const pulseRef = ref(database, `talkRoomStates/${postId}/reactions`);
        try {
            await Promise.all([
                push(pulseRef, { emoji, userId: user.uid, userName: user.displayName, timestamp: Date.now() }),
                rtdbUpdate(ref(database), {
                    [`counters/${postId}/reactions/${label}`]: rtdbIncrement(1),
                    [`counters/${postId}/likesCount`]: rtdbIncrement(1)
                })
            ]);
            updateDocumentNonBlocking(doc(firestore!, 'socialPosts', postId), { 
                likes: fsIncrement(1), 
                [`reactions.${label}`]: fsIncrement(1)
            });
        } catch (error) { 
            console.warn("Reaction node sync deferred", error);
        }
    };

    const handleSaveToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !firestore || !post) return router.push('/login');
        audioManager.vibrate(30);
        const saveRef = doc(firestore, 'users', user.uid, 'savedItems', postId);
        try {
            await setDoc(saveRef, {
                itemId: postId,
                type: 'post',
                savedAt: serverTimestamp(),
                userName: userName
            });
            setIsSaved(true);
            toast({ title: "Saved to Vault! 🔖" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Save Failed" });
        }
    };

    const handleShare = () => {
        audioManager.vibrate(20);
        const url = `${window.location.origin}/post/${postId}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗" });
    };

    if (!post) return null;

    const captionText = post.content || post.caption || '';
    const shouldTruncate = captionText.length > 90 && !isExpanded;

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both contain-content w-full">
            <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card mb-8">
                <CardHeader className="flex-row items-center gap-3 p-5">
                    <Link href={`/profile/${postUserId}`}>
                        <Avatar className="h-10 w-10 border-2 border-primary/10 shadow-sm">
                            <AvatarImage src={userAvatar} />
                            <AvatarFallback className="bg-muted font-black italic">{userName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                            <Link href={`/profile/${postUserId}`} className="font-black italic uppercase tracking-tighter text-sm hover:text-primary transition-colors truncate">
                                {userName}
                            </Link>
                            <VerificationBadge status={post.userVerificationStatus === 'verified'} />
                        </div>
                        <p className="text-[9px] font-black uppercase tracking-widest opacity-30 mt-0.5">
                            <RelativeTime date={post.createdAt} />
                        </p>
                    </div>
                    <UserActionsMenu reportedUserId={postUserId} reportedContentId={postId} reportedContentType="post" />
                </CardHeader>

                <CardContent className="p-0 relative">
                    {slides.length > 0 ? (
                        <div className="relative w-full">
                            <div 
                                ref={scrollRef}
                                onScroll={handleScroll}
                                className="snap-x snap-mandatory overflow-x-auto flex scrollbar-hide h-full w-full bg-black aspect-square"
                            >
                                {slides.map((slide, idx) => (
                                    <div key={idx} className="snap-start snap-always shrink-0 w-full h-full relative">
                                        {slide.type === 'video' ? (
                                            <LazyVideo src={slide.url} className="h-full w-full object-cover jefis-camera-preview" autoPlayInView loop muted playsInline />
                                        ) : (
                                            <SafeImage src={slide.url} alt="Social node" fill unoptimized className="object-cover" sizes="(max-width: 640px) 100vw, 600px" />
                                        )}
                                    </div>
                                ))}
                            </div>
                            
                            {slides.length > 1 && (
                                <div className="absolute -bottom-6 left-0 right-0 flex justify-center gap-1.5 z-20">
                                    {slides.map((_, i) => (
                                        <div key={i} className={cn("h-1 rounded-full transition-all duration-300", activeIndex === i ? "w-4 bg-primary shadow-lg" : "w-1 bg-muted/40")} />
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : post.content && (
                        <div className={cn(
                            "p-10 min-h-[260px] flex items-center justify-center text-center relative overflow-hidden bg-muted/20",
                            post.contentBackgroundImageUrl && "bg-cover bg-center text-white"
                        )} style={post.contentBackgroundImageUrl ? { backgroundImage: `url(${post.contentBackgroundImageUrl})` } : {}}>
                            {post.contentBackgroundImageUrl && <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />}
                            <p className="text-xl relative z-10 font-black uppercase tracking-tighter" style={{ fontFamily: fontFamilies[post.contentStyle?.fontFamily || 'font-1'] }}>
                                "{post.content}"
                            </p>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex flex-col items-start p-5 pt-10 gap-4">
                    <div className="flex justify-between items-center w-full">
                        <div className="flex items-center gap-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className={cn("transition-transform active:scale-90", isLikedLocally && "text-red-500")}>
                                        <Heart className={cn("h-7 w-7", isLikedLocally && "fill-current")} onClick={handleToggleLike} />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="top" className="flex gap-2 p-2 rounded-full bg-background/95 backdrop-blur-xl shadow-2xl border-none animate-in zoom-in-95">
                                    {REACTION_EMOJIS.map(r => (
                                        <button key={r.label} onClick={() => handleReaction(r.label, r.emoji)} className="text-2xl p-1 transition-transform hover:scale-125 active:scale-90">{r.emoji}</button>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <button className="transition-transform active:scale-90" onClick={() => setIsCommentsOpen(true)}>
                                <MessageCircle className="h-7 w-7" />
                            </button>
                            
                            <button className="transition-transform active:scale-90" onClick={handleShare}>
                                <Send className="h-7 w-7" />
                            </button>
                        </div>
                        
                        <button className="transition-transform active:scale-90" onClick={handleSaveToggle}>
                            <Bookmark className={cn("h-7 w-7", isSaved && "fill-current text-yellow-500")} />
                        </button>
                    </div>

                    <div className="space-y-1">
                        <p className="text-sm font-black italic tracking-tighter">
                            {liveLikes.toLocaleString()} Liked transmissions
                        </p>
                        
                        <div className="text-sm leading-snug">
                            <span className="font-black italic uppercase tracking-tighter mr-2">{userName}</span>
                            <span className="font-medium text-foreground/90 italic">
                                {isExpanded ? captionText : captionText.slice(0, 90)}
                            </span>
                            {shouldTruncate && (
                                <button onClick={() => setIsExpanded(true)} className="ml-1 text-muted-foreground font-black uppercase text-[10px] tracking-widest hover:text-primary transition-colors">...more</button>
                            )}
                        </div>

                        {liveCommentsCount > 0 && (
                            <button onClick={() => setIsCommentsOpen(true)} className="text-muted-foreground text-xs font-bold uppercase tracking-tighter mt-1 hover:text-primary transition-colors">
                                View all {liveCommentsCount} thoughts
                            </button>
                        )}
                    </div>
                </CardFooter>
            </Card>

            <CommentPopupDrawer 
                postId={postId} 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                ownerId={postUserId}
            />
        </div>
    );
}
