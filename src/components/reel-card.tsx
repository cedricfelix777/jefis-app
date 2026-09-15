'use client';

import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { 
    Heart, 
    MessageCircle, 
    Loader2, 
    Share2, 
    Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';
import { m, AnimatePresence } from 'framer-motion';
import { useFirebase } from '@/firebase';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';
import { useRouter } from 'next/navigation';
import { useBatchedViews } from '@/hooks/use-batched-views';
import { useUserReactions } from '@/context/UserReactionsContext';
import { UserActionsMenu } from './user-actions-menu';
import Link from 'next/link';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
    shouldPreload?: boolean;
}

/**
 * @fileOverview High-Fidelity 9:16 Adaptive Reel Node.
 * Optimized with React.memo and prefetch suppression.
 */
export const ReelCard = memo(function ReelCard({ reel, isActive, shouldPreload = false }: ReelCardProps) {
    const { user } = useFirebase() || {};
    const router = useRouter();
    
    const id = reel.id || reel.reelId;
    const { hasLiked, toggleLike } = useUserReactions();
    const isLiked = hasLiked(id);
    const liveLikes = useRTDBCounter(id, 'likesCount', reel.likeCount || reel.likesCount || 0);
    const liveComments = useRTDBCounter(id, 'commentsCount', reel.commentCount || reel.commentsCount || 0);
    
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [showHeart, setShowHeart] = useState<{ x: number, y: number, id: number } | null>(null);
    
    const lastTap = useRef(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const hasCountedView = useRef(false);

    const { recordView } = useBatchedViews({ collectionName: 'reels_posts', flushIntervalMs: 20000 });

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        if (isActive) {
            video.muted = isMuted;
            video.play().catch(() => {
                video.muted = true;
                video.play().catch(() => {});
            });
        } else {
            video.pause();
            video.currentTime = 0;
            video.muted = true;
            hasCountedView.current = false;
        }
    }, [isActive, isMuted]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !isActive || !id) return;
        const handleTimeUpdate = () => {
            if (video.currentTime >= 2 && !hasCountedView.current) {
                recordView(id);
                hasCountedView.current = true;
            }
        };
        video.addEventListener('timeupdate', handleTimeUpdate);
        return () => video.removeEventListener('timeupdate', handleTimeUpdate);
    }, [isActive, id, recordView]);

    const handleInteraction = useCallback((e: React.MouseEvent) => {
        const now = Date.now();
        if (now - lastTap.current < 300) {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            setShowHeart({ x, y, id: now });
            if (!isLiked) toggleLike(id, 'reels_posts');
            setTimeout(() => setShowHeart(null), 1000);
        } else {
            setIsMuted(!isMuted);
            audioManager.vibrate(10);
        }
        lastTap.current = now;
    }, [id, isLiked, isMuted, toggleLike]);

    const handleCommentToggle = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setIsCommentsOpen(true);
    }, []);

    const handleLikeToggle = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        toggleLike(id, 'reels_posts');
    }, [id, toggleLike]);

    const username = reel.sellerHandle || reel.username || 'Member';
    const sellerId = reel.userId || reel.sellerId || reel.authorId || 'guest';

    return (
        <div className="relative h-full w-full bg-black overflow-hidden flex items-center justify-center">
            <div className="relative h-full w-full bg-zinc-950 cursor-pointer" onClick={handleInteraction}>
                <video 
                    ref={videoRef} 
                    src={reel.videoUrl}
                    loop 
                    muted={isMuted}
                    playsInline 
                    preload={shouldPreload ? "auto" : "none"} 
                    className={cn("h-full w-full object-cover z-10 transition-opacity duration-500 jefis-camera-preview", isReady ? "opacity-100" : "opacity-0")} 
                    onLoadedData={() => setIsReady(true)} 
                />

                <AnimatePresence>
                    {!isReady && (
                        <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex items-center justify-center bg-black">
                            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                        </m.div>
                    )}
                    {showHeart && (
                        <m.div key={showHeart.id} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1.5, opacity: 1 }} exit={{ scale: 2, opacity: 0, y: -100 }} className="absolute z-[60] pointer-events-none text-red-500" style={{ left: showHeart.x - 40, top: showHeart.y - 40 }}>
                            <Heart className="h-20 w-20 fill-current drop-shadow-2xl" />
                        </m.div>
                    )}
                </AnimatePresence>

                <div className="absolute top-20 right-6 z-50 pointer-events-auto">
                    <UserActionsMenu reportedUserId={sellerId} reportedContentId={id} reportedContentType="reel" className="text-white h-10 w-10 bg-black/40 backdrop-blur-md" />
                </div>

                <div className="absolute bottom-0 left-0 right-0 z-40 p-6 pt-32 bg-gradient-to-t from-black via-black/80 to-transparent">
                    <div className="flex flex-col gap-4 max-w-[85%]">
                        <Link 
                            href={`/profile/${sellerId}/`} 
                            prefetch={false}
                            onClick={(e) => e.stopPropagation()} 
                            className="flex items-center gap-3 pointer-events-auto hover:opacity-80 transition-opacity z-40 focus:outline-none"
                        >
                            <Avatar className="h-11 w-11 border-2 border-white/20 shadow-xl ring-2 ring-primary/20">
                                <AvatarImage src={reel.userPhoto || reel.posterAvatar} className="object-cover" />
                                <AvatarFallback className="bg-zinc-800 text-white font-black italic">{username[0]}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-0.5">
                                <p className="text-white text-sm font-black italic uppercase tracking-tighter shadow-black drop-shadow-md group-hover:text-primary transition-colors">{username}</p>
                            </div>
                        </Link>
                        <p className="text-white text-sm font-medium line-clamp-2 leading-relaxed opacity-90 italic">"{reel.caption}"</p>
                        {reel.attachedItemId && (
                            <Button variant="secondary" size="sm" className="h-8 rounded-full bg-primary/20 backdrop-blur-md border border-primary/40 text-primary text-[9px] font-black uppercase self-start px-4 pointer-events-auto" onClick={(e) => { e.stopPropagation(); router.push(`/phones/${reel.attachedItemId}/`); }}>
                                <Zap className="h-3 w-3 mr-1.5 fill-current" /> View Specs
                            </Button>
                        )}
                    </div>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-50 pointer-events-auto">
                    <ActionButton icon={<Heart className={cn("h-7 w-7", isLiked && "fill-current")} />} label={liveLikes.toLocaleString()} onClick={handleLikeToggle} active={isLiked} activeColor="text-red-500" />
                    <ActionButton icon={<MessageCircle className="h-7 w-7" />} label={liveComments.toLocaleString()} onClick={handleCommentToggle} />
                    <ActionButton icon={<Share2 className="h-7 w-7" />} label="Share" onClick={(e: any) => e.stopPropagation()} />
                </div>
            </div>

            <CommentsPanel postId={id} contentType="reel" isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} ownerId={sellerId} />
        </div>
    );
}, (prev, next) => (prev.reel.id || prev.reel.reelId) === (next.reel.id || next.reel.reelId));

function ActionButton({ icon, label, onClick, active = false, activeColor = "text-primary", className }: any) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <button className={cn("h-14 w-14 rounded-full bg-black/40 text-white backdrop-blur-xl border border-white/10 shadow-2xl flex items-center justify-center transition-all active:scale-90", active && cn(activeColor, "bg-white/10 border-current"), className)} onClick={onClick}>
                {icon}
            </button>
            <span className="text-[10px] font-black text-white drop-shadow-lg uppercase tracking-tighter">{label}</span>
        </div>
    );
}
