'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Loader2, Share2, Music2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';
import { m, AnimatePresence } from 'framer-motion';
import { useFirebase } from '@/firebase';
import { ref, update as rtdbUpdate, increment as rtdbIncrement, push } from 'firebase/database';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

const REACTION_EMOJIS = ["❤️", "🔥", "😂", "💯", "🙌"];

/**
 * @fileOverview High-Fidelity Adaptive Reel Node.
 * Optimized with Dynamic HLS.js loading and a 200ms "Stabilization Gate" 
 * to prevent HLS thrashing during rapid vertical flicking.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const { database, user } = useFirebase() || {};
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    
    const liveLikes = useRTDBCounter(reel.id, 'likesCount', reel.likesCount || 0);
    const liveComments = useRTDBCounter(reel.id, 'commentsCount', reel.commentsCount || 0);

    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<any>(null);
    const initTimer = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!isActive) {
            if (initTimer.current) clearTimeout(initTimer.current);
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

        // Anti-Thrash Protocol: Delay HLS initialization by 200ms
        // If user continues scrolling before 200ms, the effect cleans up and prevents CPU spike.
        initTimer.current = setTimeout(async () => {
            const Hls = (await import('hls.js')).default;

            if (src.includes('.m3u8')) {
                if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = src;
                } else if (Hls.isSupported()) {
                    const hls = new Hls({
                        capLevelToPlayerSize: true,
                        autoStartLoad: true,
                        startLevel: 0,
                    });
                    hls.loadSource(src);
                    hls.attachMedia(video);
                    hlsRef.current = hls;
                }
            } else {
                video.src = src;
            }

            video.play().catch(() => {});
        }, 200);

        return () => {
            if (initTimer.current) clearTimeout(initTimer.current);
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    const handleLike = async () => {
        if (!user || !database) return;
        const wasLiked = isLiked;
        setIsLiked(!wasLiked);
        audioManager.vibrate(wasLiked ? 10 : [40, 20]);

        try {
            await rtdbUpdate(ref(database), {
                [`counters/${reel.id}/likesCount`]: rtdbIncrement(wasLiked ? -1 : 1)
            });
        } catch (e) {
            setIsLiked(wasLiked);
        }
    };

    const handleEmojiPulse = (emoji: string) => {
        if (!user || !database) return;
        audioManager.vibrate(10);
        const pulseRef = ref(database, `talkRoomStates/${reel.id}/reactions`);
        push(pulseRef, { emoji, userId: user.uid, userName: user.displayName, timestamp: Date.now() });
    };

    return (
        <div className="relative h-full w-full bg-black flex items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950">
                {!isActive ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                        {reel.thumbnailUrl ? (
                            <img src={reel.thumbnailUrl} alt="Poster" className="h-full w-full object-cover opacity-40 blur-md" />
                        ) : (
                            <div className="h-full w-full bg-zinc-900 animate-pulse" />
                        )}
                        <Loader2 className="absolute h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                ) : (
                    <>
                        <video 
                            ref={videoRef} 
                            loop 
                            muted
                            playsInline 
                            preload="metadata"
                            className={cn(
                                "h-full w-full object-cover z-10 transition-opacity duration-700 ease-out jefis-camera-preview", 
                                isReady ? "opacity-100" : "opacity-0"
                            )} 
                            onLoadedData={() => setIsReady(true)} 
                        />
                        {!isReady && (
                            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                                <div className="flex flex-col items-center gap-4">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Syncing Adaptive Stream</p>
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className="absolute bottom-0 left-0 right-0 z-40 p-8 pt-32 bg-gradient-to-t from-black via-black/80 to-transparent pb-safe">
                    <div className="flex items-center gap-4 mb-5">
                        <div className="p-0.5 rounded-[1.2rem] border-2 border-primary">
                            <Avatar className="h-12 w-12 rounded-[1.1rem] border-2 border-black">
                                <AvatarImage src={reel.userPhoto} className="object-cover" />
                                <AvatarFallback className="bg-zinc-800 text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="space-y-0.5">
                             <p className="text-white text-base font-black italic uppercase tracking-tighter shadow-black drop-shadow-md">{reel.username}</p>
                             <div className="flex items-center gap-2">
                                <span className="bg-primary/20 backdrop-blur-md px-2 py-0.5 rounded-lg text-[8px] font-black text-primary border border-primary/20 uppercase tracking-widest">PRO Node</span>
                                {reel.type === 'business' && <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-1"><Music2 className="h-2 w-2"/> Original Audio</span>}
                             </div>
                        </div>
                    </div>
                    <p className="text-white text-sm font-medium line-clamp-3 italic opacity-90 pr-16 leading-relaxed">"{reel.caption}"</p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-50">
                    <div className="flex flex-col items-center gap-1">
                        <button 
                            className={cn(
                                "h-14 w-14 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10 transition-all flex items-center justify-center",
                                isLiked && "text-red-500 border-red-500/20 bg-red-500/10"
                            )} 
                            onClick={handleLike}
                        >
                            <Heart className={cn("h-7 w-7", isLiked && "fill-current")} />
                        </button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{liveLikes}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <button 
                            className="h-14 w-14 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10 flex items-center justify-center" 
                            onClick={() => setIsCommentsOpen(true)}
                        >
                            <MessageCircle className="h-7 w-7" />
                        </button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{liveComments}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                        {REACTION_EMOJIS.map(emoji => (
                            <button 
                                key={emoji} 
                                onClick={() => handleEmojiPulse(emoji)}
                                className="h-10 w-10 rounded-full bg-black/20 backdrop-blur-md border border-white/5 flex items-center justify-center text-lg hover:scale-125 transition-transform"
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <CommentsPanel postId={reel.id} contentType="reel" isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} />
        </div>
    );
}
