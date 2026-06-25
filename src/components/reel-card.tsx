'use client';

import React, { useState, useEffect } from 'react';
import ReactPlayer from 'react-player';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { 
    Heart, 
    MessageCircle, 
    Volume2, 
    VolumeX, 
    Play, 
    Send, 
    Loader2, 
    Share2,
    Zap,
    CloudRain
} from "lucide-react";
import Link from "next/link";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
    doc, 
    runTransaction,
    increment, 
    arrayUnion, 
    arrayRemove,
} from "firebase/firestore";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Reel Card.
 * Hardened with Optimistic UI updates for the Global Digital Community.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();

    // Optimistic interaction state
    const [isLiked, setIsLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(reel.likesCount || 0);
    const [sharesCount, setSharesCount] = useState(reel.sharesCount || 0);

    useEffect(() => {
        if (user) {
            setIsLiked(reel.likedBy?.includes(user.uid) || false);
        }
    }, [reel.likedBy, user]);

    const handleToggleLike = async () => {
        if (!user || !firestore) {
            toast({ title: "Session Required", description: "Please sign in to interact." });
            return;
        }

        const wasLiked = isLiked;
        const newLikeStatus = !wasLiked;

        // INSTANT UI SYNC (Optimistic)
        setIsLiked(newLikeStatus);
        setLikesCount(prev => newLikeStatus ? prev + 1 : Math.max(0, prev - 1));
        audioManager.vibrate(newLikeStatus ? [40, 20] : 15);

        const reelRef = doc(firestore, 'reels', reel.id);
        
        try {
            // Background node update
            await runTransaction(firestore, async (transaction) => {
                const reelDoc = await transaction.get(reelRef);
                if (!reelDoc.exists()) return;

                if (newLikeStatus) {
                    transaction.update(reelRef, {
                        likedBy: arrayUnion(user.uid),
                        likesCount: increment(1)
                    });
                } else {
                    transaction.update(reelRef, {
                        likedBy: arrayRemove(user.uid),
                        likesCount: increment(-1)
                    });
                }
            });
        } catch (e) {
            // Rollback Logic
            setIsLiked(wasLiked);
            setLikesCount(prev => wasLiked ? prev + 1 : Math.max(0, prev - 1));
            toast({ variant: 'destructive', title: "Signal Weak: Interaction Failed" });
        }
    };

    const handleShare = async () => {
        const url = `${window.location.origin}/reels?id=${reel.id}`;
        audioManager.vibrate(20);

        try {
            if (navigator.share) {
                await navigator.share({
                    title: `Reel by ${reel.username}`,
                    url
                });
            } else {
                await navigator.clipboard.writeText(url);
                toast({ title: "Link Copied! 🔗" });
            }
            
            if (firestore) {
                const reelRef = doc(firestore, 'reels', reel.id);
                // Non-blocking update for share count
                runTransaction(firestore, async (transaction) => {
                    transaction.update(reelRef, { sharesCount: increment(1) });
                }).catch(() => {});
                setSharesCount(prev => prev + 1);
            }
        } catch (e) { console.warn("Share aborted"); }
    };

    const isPending = reel.status === 'pending';

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950 overflow-hidden" onClick={() => setIsPlaying(!isPlaying)}>
                {(!isReady || !isActive) && isActive && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                )}

                {isPending && isActive && (
                    <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center text-white p-8 text-center gap-6 animate-in fade-in">
                        <div className="h-20 w-20 rounded-[2rem] bg-primary/10 border-2 border-dashed border-primary/40 flex items-center justify-center shadow-2xl">
                             <CloudRain className="h-10 w-10 text-primary animate-bounce" />
                        </div>
                        <div className="space-y-2">
                             <h4 className="text-xl font-black italic uppercase tracking-tighter">Synchronizing Signal</h4>
                             <p className="text-xs text-white/40 font-medium leading-relaxed italic">
                                "Our engine is processing your MP4 node for high-fidelity adaptive streaming. It will be ready in the global feed shortly."
                             </p>
                        </div>
                        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                            <Loader2 className="h-3 w-3 animate-spin text-primary" />
                            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Status: Archive Optimization</span>
                        </div>
                    </div>
                )}

                {isActive && (
                    <ReactPlayer
                        url={reel.hlsUrl || reel.videoUrl}
                        playing={isPlaying && isActive && !isPending}
                        loop
                        muted={isMuted}
                        playsinline
                        width="100%"
                        height="100%"
                        style={{ objectFit: 'cover' }}
                        onReady={() => { setIsReady(true); if(!isPending) setIsPlaying(true); }}
                        config={{
                            file: {
                                attributes: {
                                    className: "jefis-camera-preview",
                                    style: { objectFit: 'cover', width: '100%', height: '100%' }
                                }
                            }
                        }}
                    />
                )}

                {!isPlaying && isReady && !isPending && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 bg-black/20">
                        <div className="h-20 w-20 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
                            <Play className="h-10 w-10 fill-current ml-1" />
                        </div>
                    </div>
                )}
                
                <div className="absolute bottom-0 left-0 right-0 z-20 p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none pb-[calc(2rem+env(safe-area-inset-bottom))]">
                    <div className="flex items-center gap-3 mb-4 pointer-events-auto">
                        <Link href={`/profile/${reel.userId}`} onClick={(e) => e.stopPropagation()}>
                            <Avatar className="h-11 w-11 border-2 border-white shadow-xl">
                                <AvatarImage src={reel.userPhoto} />
                                <AvatarFallback className="bg-primary text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex flex-col pointer-events-auto">
                            <Link href={`/profile/${reel.userId}`} onClick={(e) => e.stopPropagation()} className="text-white font-black italic uppercase tracking-tighter drop-shadow-lg text-shadow-md">
                                {reel.username}
                            </Link>
                            <div className="flex items-center gap-1 bg-primary/20 backdrop-blur-sm px-2 py-0.5 rounded-full border border-primary/40 w-fit mt-1">
                                <Zap className="h-2 w-2 text-primary animate-pulse" />
                                <span className="text-[7px] font-black text-white uppercase tracking-widest">Verified Signal</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-white text-sm font-medium drop-shadow-lg line-clamp-3 pr-20 leading-relaxed italic text-shadow-sm">
                        "{reel.caption || 'Broadcast moment'}"
                    </p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-30" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10 backdrop-blur-md transition-all active:scale-90", isLiked && "text-red-500 bg-red-500/10")}
                            onClick={handleToggleLike}
                        >
                            <Heart className={cn("h-6 w-6", isLiked && "fill-current")} />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{likesCount}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10 backdrop-blur-md transition-all active:scale-90" 
                            onClick={() => setIsCommentsOpen(true)}
                        >
                            <MessageCircle className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{reel.commentsCount || 0}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10 backdrop-blur-md transition-all active:scale-90" 
                            onClick={handleShare}
                        >
                            <Share2 className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{sharesCount}</span>
                    </div>

                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-full bg-black/20 text-white border border-white/10 backdrop-blur-md" 
                        onClick={() => setIsMuted(!isMuted)}
                    >
                        {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </Button>
                </div>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
            />

            <style jsx>{`
                .text-shadow-md {
                    text-shadow: 0 2px 4px rgba(0,0,0,0.5);
                }
                .text-shadow-sm {
                    text-shadow: 0 1px 2px rgba(0,0,0,0.5);
                }
            `}</style>
        </div>
    );
}