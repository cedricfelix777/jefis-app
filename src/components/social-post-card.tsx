'use client';

import React, { useState, useMemo, useEffect, useRef, memo, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    MessageCircle, 
    Heart, 
    Bookmark, 
    Sparkles
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { cn } from '@/lib/utils';
import { VerificationBadge } from './verification-badge';
import { UserActionsMenu } from './user-actions-menu';
import { RelativeTime } from './relative-time';
import { LazyVideo } from './lazy-video';
import { SafeImage } from './SafeImage';
import { CommentPopupDrawer } from './socialize/CommentPopupDrawer';
import { audioManager } from '@/lib/audio-manager';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';
import { useInView } from 'react-intersection-observer';
import { useBatchedViews } from '@/hooks/use-batched-views';
import { useUserReactions } from '@/context/UserReactionsContext';
import { m } from 'framer-motion';
import { GuestWriteGuard } from './guards/GuestWriteGuard';

/**
 * @fileOverview High-Fidelity Social Media Card.
 * Optimized with React.memo and prefetch suppression.
 */
export const SocialPostCard = memo(function SocialPostCard({ post }: { post: any }) {
    const { user } = useFirebase() || {};
    const { toast } = useToast();
    const router = useRouter();
    
    const id = post.id || post.postId;
    const author = post.author || {};
    const userName = author.name || post.userName || 'Member';
    const userAvatar = author.avatar || post.userAvatar || '';
    const userId = post.userId || post.authorId || author.id || 'guest';
    
    const { hasLiked, toggleLike } = useUserReactions();
    const isLiked = hasLiked(id);
    
    const liveLikes = useRTDBCounter(id, 'likesCount', post.reactionsCount || post.likes || 0);
    const liveCommentsCount = useRTDBCounter(id, 'commentsCount', post.commentsCount || 0);

    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);
    
    const scrollRef = useRef<HTMLDivElement>(null);
    
    const { ref: inViewRef, inView } = useInView({ threshold: 0.5, triggerOnce: true });
    const { recordView } = useBatchedViews({ collectionName: 'social_posts' });

    useEffect(() => {
        if (inView && id) {
            recordView(id);
        }
    }, [inView, id, recordView]);

    const slides = useMemo(() => {
        const s = [];
        const mediaUrls = post.mediaUrls || [];
        if (post.type === 'video' && mediaUrls[0]) s.push({ type: 'video', url: mediaUrls[0] });
        else if (Array.isArray(mediaUrls)) mediaUrls.forEach(url => s.push({ type: 'image', url }));
        return s;
    }, [post]);

    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        const width = e.currentTarget.offsetWidth;
        const left = e.currentTarget.scrollLeft;
        const index = Math.round(left / width);
        if (index !== activeIndex) setActiveIndex(index);
    }, [activeIndex]);

    const handleToggleLike = useCallback(async (e: React.MouseEvent) => {
        e.stopPropagation();
        audioManager.vibrate(20);
        await toggleLike(id, 'social_posts');
    }, [id, toggleLike]);

    const handleToggleSave = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setIsSaved(!isSaved); 
        toast({ title: isSaved ? "Removed" : "Saved to Vault! ✨" });
    }, [isSaved, toast]);

    if (!post) return null;

    const contentText = post.content || '';
    const isFramez = post.type === 'framez' || (slides.length === 0 && contentText.length < 150);

    return (
        <m.div ref={inViewRef} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="contain-content w-full mb-6">
            <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border relative bg-card active:scale-[0.98] rounded-[1rem] sm:rounded-[1.8rem] border-muted/20">
                <CardHeader className="flex-row items-center gap-3 p-5 pb-4">
                    <Link 
                        href={`/profile/${userId}/`} 
                        prefetch={false}
                        onClick={(e) => e.stopPropagation()} 
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none"
                    >
                        <Avatar className="h-10 w-10 border-2 border-primary/10 shadow-sm group-hover:border-primary transition-all">
                            <AvatarImage src={userAvatar} className="object-cover" />
                            <AvatarFallback className="bg-muted font-black italic">{userName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="font-black italic uppercase tracking-tighter text-sm hover:text-primary transition-colors truncate">
                                    {userName}
                                </span>
                                <VerificationBadge status={!!author.isVerified} />
                                <span className="text-[10px] text-muted-foreground opacity-40 ml-1">•</span>
                                <span className="text-[9px] font-bold text-muted-foreground uppercase">{author.handle || 'Member'}</span>
                            </div>
                            <p className="text-[9px] font-black uppercase tracking-widest opacity-30 mt-0.5">
                                <RelativeTime date={post.timestamp || post.createdAt} />
                            </p>
                        </div>
                    </Link>
                    <UserActionsMenu reportedUserId={userId} reportedContentId={id} reportedContentType="post" />
                </CardHeader>

                <CardContent className="p-0 relative">
                    {slides.length > 0 ? (
                        <div className="relative w-full overflow-hidden aspect-[4/5]">
                            <div ref={scrollRef} onScroll={handleScroll} className="snap-x snap-mandatory overflow-x-auto flex scrollbar-hide h-full w-full bg-zinc-950 relative">
                                {slides.map((slide, idx) => (
                                    <div key={idx} className="snap-start snap-always shrink-0 w-full h-full relative">
                                        {slide.type === 'video' ? (
                                            <LazyVideo src={slide.url} className="h-full w-full object-cover jefis-camera-preview" autoPlayInView loop muted playsInline />
                                        ) : (
                                            <SafeImage src={slide.url} alt="Social node" fill unoptimized className="object-cover" />
                                        )}
                                    </div>
                                ))}
                            </div>
                            {slides.length > 1 && (
                                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-20">
                                    {slides.map((_, i) => (
                                        <div key={i} className={cn("h-1 rounded-full transition-all duration-300", activeIndex === i ? "w-4 bg-primary shadow-lg" : "w-1 bg-white/40")} />
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : isFramez && (
                        <div className="p-10 aspect-[4/5] flex items-center justify-center text-center bg-gradient-to-br from-primary/10 via-background to-muted/20">
                            <div className="relative z-10 space-y-4">
                                <Sparkles className="h-6 w-6 text-primary/40 mx-auto animate-pulse" />
                                <p className="text-2xl font-black italic uppercase tracking-tighter leading-tight drop-shadow-sm">"{contentText}"</p>
                            </div>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex flex-col items-start p-5 pt-6 gap-4">
                    <div className="flex justify-between items-center w-full">
                        <div className="flex items-center gap-5">
                            <GuestWriteGuard actionLabel="react to this post">
                                <button className={cn("transition-transform active:scale-90", isLiked && "text-red-500")} onClick={handleToggleLike}>
                                    <Heart className={cn("h-7 w-7", isLiked && "fill-current")} />
                                </button>
                            </GuestWriteGuard>
                            <GuestWriteGuard actionLabel="comment on this post">
                                <button className="transition-transform active:scale-90" onClick={() => setIsCommentsOpen(true)}>
                                    <MessageCircle className="h-7 w-7" />
                                </button>
                            </GuestWriteGuard>
                        </div>
                        <button className="transition-transform active:scale-90" onClick={handleToggleSave}>
                            <Bookmark className={cn("h-7 w-7", isSaved && "fill-current text-yellow-400")} />
                        </button>
                    </div>

                    <div className="space-y-1 w-full">
                        <p className="text-sm font-black italic tracking-tighter">{liveLikes.toLocaleString()} Signal endorsements</p>
                        {!isFramez && (
                            <div className="text-sm leading-snug">
                                <Link href={`/profile/${userId}/`} prefetch={false} onClick={(e) => e.stopPropagation()} className="font-black italic uppercase tracking-tighter mr-2 hover:text-primary transition-colors">{userName}</Link>
                                <span className="font-medium text-foreground/90 italic">{isExpanded ? contentText : contentText.slice(0, 90)}</span>
                                {contentText.length > 90 && !isExpanded && (
                                    <button onClick={() => setIsExpanded(true)} className="ml-1 text-muted-foreground font-black uppercase text-[10px] tracking-widest">...more</button>
                                )}
                            </div>
                        )}
                        <button onClick={() => setIsCommentsOpen(true)} className="text-muted-foreground text-[10px] font-black uppercase tracking-widest hover:text-primary transition-colors flex items-center gap-2 pt-2">
                            Open discussion node ({liveCommentsCount})
                        </button>
                    </div>
                </CardFooter>
            </Card>

            <CommentPopupDrawer postId={id} isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} ownerId={userId} />
        </m.div>
    );
}, (prev, next) => (prev.post.id || prev.post.postId) === (next.post.id || next.post.postId));
