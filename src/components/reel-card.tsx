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
    Bookmark, 
    Send, 
    Loader2, 
    Share2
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
    serverTimestamp,
    setDoc
} from "firebase/firestore";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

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
        setIsLiked(!wasLiked);
        setLikesCount(prev => wasLiked ? prev - 1 : prev + 1);
        audioManager.vibrate(wasLiked ? 20 : [40, 30]);

        const reelRef = doc(firestore, 'reels', reel.id);
        
        try {
            await runTransaction(firestore, async (transaction) => {
                const reelDoc = await transaction.get(reelRef);
                if (!reelDoc.exists()) return;

                if (wasLiked) {
                    transaction.update(reelRef, {
                        likedBy: arrayRemove(user.uid),
                        likesCount: increment(-1)
                    });
                } else {
                    transaction.update(reelRef, {
                        likedBy: arrayUnion(user.uid),
                        likesCount: increment(1)
                    });
                }
            });
        } catch (e) {
            setIsLiked(wasLiked);
            setLikesCount(prev => wasLiked ? prev + 1 : prev - 1);
            toast({ variant: 'destructive', title: "Sync Failed" });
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
                await runTransaction(firestore, async (transaction) => {
                    transaction.update(reelRef, { sharesCount: increment(1) });
                });
                setSharesCount(prev => prev + 1);
            }
        } catch (e) { console.warn("Share aborted"); }
    };

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950 overflow-hidden" onClick={() => setIsPlaying(!isPlaying)}>
                {(!isReady || !isActive) && isActive && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                )}

                {isActive && (
                    <ReactPlayer
                        url={reel.hlsUrl || reel.videoUrl}
                        playing={isPlaying && isActive}
                        loop
                        muted={isMuted}
                        playsinline
                        width="100%"
                        height="100%"
                        style={{ objectFit: 'cover' }}
                        onReady={() => { setIsReady(true); setIsPlaying(true); }}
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

                {!isPlaying && isReady && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <div className="h-20 w-20 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
                            <Play className="h-10 w-10 fill-current ml-1" />
                        </div>
                    </div>
                )}
                
                <div className="absolute bottom-0 left-0 right-0 z-20 p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                    <div className="flex items-center gap-3 mb-4 pointer-events-auto">
                        <Link href={`/profile/${reel.userId}`}>
                            <Avatar className="h-11 w-11 border-2 border-white shadow-xl">
                                <AvatarImage src={reel.userPhoto} />
                                <AvatarFallback className="bg-primary text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <p className="text-white font-black italic uppercase tracking-tighter drop-shadow-md">{reel.username}</p>
                    </div>
                    <p className="text-white text-sm font-medium drop-shadow-md line-clamp-2 pr-16 leading-relaxed italic">
                        "{reel.caption || 'Broadcast moment'}"
                    </p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-30" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", isLiked && "text-red-500")}
                            onClick={handleToggleLike}
                        >
                            <Heart className={cn("h-6 w-6", isLiked && "fill-current")} />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{likesCount}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={() => setIsCommentsOpen(true)}>
                            <MessageCircle className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{reel.commentsCount || 0}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={handleShare}>
                            <Share2 className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{sharesCount}</span>
                    </div>

                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={() => setIsMuted(!isMuted)}>
                        {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                    </Button>
                </div>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
            />
        </div>
    );
}