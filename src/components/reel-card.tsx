'use client';

import React, { useState, useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { 
    Heart, 
    MessageCircle, 
    Volume2, 
    VolumeX, 
    Play, 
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
    increment as fsIncrement, 
    arrayUnion, 
    arrayRemove,
} from "firebase/firestore";
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from "firebase/database";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Reel Node with Virtualization.
 * Completely unmounts the <video> and HLS buffer when not active to recover GPU memory.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    
    const { firestore, database, user } = useFirebase() || {};
    const { toast } = useToast();
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);

    const liveLikes = useRTDBCounter(reel.id, 'likesCount', reel.likesCount || 0);
    const [isLiked, setIsLiked] = useState(false);

    useEffect(() => {
        if (user) {
            setIsLiked(reel.likedBy?.includes(user.uid) || false);
        }
    }, [reel.likedBy, user]);

    // HLS Virtualization Protocol: Unmount everything when not active
    useEffect(() => {
        if (!isActive) {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
            setIsReady(false);
            return;
        }

        const video = videoRef.current;
        if (!video) return;

        const src = reel.hlsUrl || reel.videoUrl;
        if (!src) return;

        if (src.includes('.m3u8')) {
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
            } else if (Hls.isSupported()) {
                const hls = new Hls({
                    capLevelToPlayerSize: true,
                    autoStartLoad: true
                });
                hls.loadSource(src);
                hls.attachMedia(video);
                hlsRef.current = hls;
            }
        } else {
            video.src = src;
        }

        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    useEffect(() => {
        if (videoRef.current) {
            if (isActive && isPlaying) {
                videoRef.current.play().catch(() => setIsPlaying(false));
            } else {
                videoRef.current.pause();
            }
        }
    }, [isActive, isPlaying]);

    const handleToggleLike = async () => {
        if (!user || !database || !firestore) return;

        const wasLiked = isLiked;
        const newLikeStatus = !wasLiked;
        setIsLiked(newLikeStatus);
        audioManager.vibrate(newLikeStatus ? [40, 20] : 15);

        try {
            const rtdbPath = `counters/${reel.id}`;
            await rtdbUpdate(ref(database), {
                [`${rtdbPath}/likesCount`]: rtdbIncrement(newLikeStatus ? 1 : -1)
            });

            const reelRef = doc(firestore, 'reels', reel.id);
            await runTransaction(firestore, async (transaction) => {
                const reelDoc = await transaction.get(reelRef);
                if (!reelDoc.exists()) return;
                if (newLikeStatus) {
                    transaction.update(reelRef, {
                        likedBy: arrayUnion(user.uid),
                        likesCount: fsIncrement(1)
                    });
                } else {
                    transaction.update(reelRef, {
                        likedBy: arrayRemove(user.uid),
                        likesCount: fsIncrement(-1)
                    });
                }
            });
        } catch (e) {
            setIsLiked(wasLiked);
            toast({ variant: 'destructive', title: "Sync Failed" });
        }
    };

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950 overflow-hidden" onClick={() => setIsPlaying(!isPlaying)}>
                
                {/* Hardware Recovery Placeholder: Rendered when not active */}
                {!isActive && (
                    <div className="absolute inset-0 z-0 bg-zinc-900 flex items-center justify-center">
                        {reel.thumbnailUrl && <img src={reel.thumbnailUrl} alt="Preview" className="h-full w-full object-cover opacity-40 blur-lg" />}
                        <Loader2 className="absolute h-8 w-8 animate-spin text-white/20" />
                    </div>
                )}

                {isActive && (
                    <>
                        <video
                            ref={videoRef}
                            loop
                            muted={isMuted}
                            playsInline
                            className="h-full w-full object-cover relative z-10"
                            onLoadedData={() => setIsReady(true)}
                        />
                        {!isReady && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black">
                                <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                            </div>
                        )}
                    </>
                )}

                {!isPlaying && isReady && isActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 bg-black/20">
                        <div className="h-20 w-20 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
                            <Play className="h-10 w-10 fill-current ml-1" />
                        </div>
                    </div>
                )}
                
                <div className="absolute bottom-0 left-0 right-0 z-40 p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none pb-[calc(2rem+env(safe-area-inset-bottom))]">
                    <div className="flex items-center gap-3 mb-4 pointer-events-auto">
                        <Link href={`/profile/${reel.userId}`} onClick={(e) => e.stopPropagation()}>
                            <Avatar className="h-11 w-11 border-2 border-white shadow-xl">
                                <AvatarImage src={reel.userPhoto} />
                                <AvatarFallback className="bg-primary text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex flex-col pointer-events-auto">
                            <Link href={`/profile/${reel.userId}`} onClick={(e) => e.stopPropagation()} className="text-white font-black italic uppercase tracking-tighter">
                                {reel.username}
                            </Link>
                        </div>
                    </div>
                    <p className="text-white text-sm font-medium line-clamp-3 pr-20 leading-relaxed italic">
                        "{reel.caption || 'Broadcast moment'}"
                    </p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-50" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10 backdrop-blur-md", isLiked && "text-red-500 bg-red-500/10")}
                            onClick={handleToggleLike}
                        >
                            <Heart className={cn("h-6 w-6", isLiked && "fill-current")} />
                        </Button>
                        <span className="text-[10px] font-black text-white">{liveLikes}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10 backdrop-blur-md" 
                            onClick={() => setIsCommentsOpen(true)}
                        >
                            <MessageCircle className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white">{reel.commentsCount || 0}</span>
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
        </div>
    );
}
