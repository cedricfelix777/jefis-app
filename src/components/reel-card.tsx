'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { 
    Heart, 
    MessageCircle, 
    Loader2, 
    Share2, 
    Music2, 
    Sparkles, 
    Volume2, 
    VolumeX,
    UserPlus,
    Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';
import { m, AnimatePresence } from 'framer-motion';
import { useFirebase } from '@/firebase';
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from 'firebase/database';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { useRTDBCounter } from '@/hooks/use-rtdb-counter';
import { useRouter } from 'next/navigation';
import { useBatchedViews } from '@/hooks/use-batched-views';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity 9:16 Adaptive Reel Node.
 * Optimized with high-intent view recording (2s threshold) and atomic counters.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const { firestore, database, user } = useFirebase() || {};
    const router = useRouter();
    
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [showHeart, setShowHeart] = useState<{ x: number, y: number, id: number } | null>(null);
    
    const lastTap = useRef(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<any>(null);
    const hasCountedView = useRef(false);

    const liveLikes = useRTDBCounter(reel.id, 'likesCount', reel.likesCount || 0);
    const liveComments = useRTDBCounter(reel.id, 'commentsCount', reel.commentsCount || 0);
    
    // Optimized View Recording
    const { recordView } = useBatchedViews({ collectionName: 'reels' });

    // 1. High-Intent Impression Lifecycle
    // Record view ONLY after 2 seconds of active watch time
    useEffect(() => {
        const video = videoRef.current;
        if (!video || !isActive || !reel.id) return;

        const handleTimeUpdate = () => {
            if (video.currentTime >= 2 && !hasCountedView.current) {
                recordView(reel.id);
                hasCountedView.current = true; // Count once per session
            }
        };

        video.addEventListener('timeupdate', handleTimeUpdate);
        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
        };
    }, [isActive, reel.id, recordView]);

    // Reset view counter if the component unmounts or is recycled
    useEffect(() => {
        return () => {
            hasCountedView.current = false;
        };
    }, [reel.id]);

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

        const initHls = async () => {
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
        };

        initHls();

        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    const handleInteraction = (e: React.MouseEvent) => {
        const now = Date.now();
        if (now - lastTap.current < 300) {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            setShowHeart({ x, y, id: now });
            if (!isLiked) handleLike();
            
            setTimeout(() => setShowHeart(null), 1000);
        } else {
            setIsMuted(!isMuted);
            audioManager.vibrate(10);
        }
        lastTap.current = now;
    };

    const handleLike = async () => {
        if (!user || !database || !firestore) return router.push('/login');
        const wasLiked = isLiked;
        setIsLiked(!wasLiked);
        audioManager.vibrate(wasLiked ? 10 : [40, 20]);

        try {
            await Promise.all([
                rtdbUpdate(ref(database), {
                    [`counters/${reel.id}/likesCount`]: rtdbIncrement(wasLiked ? -1 : 1)
                }),
                updateDoc(doc(firestore, 'reels', reel.id), {
                    likesCount: increment(wasLiked ? -1 : 1)
                })
            ]);
        } catch (e) {
            setIsLiked(wasLiked);
        }
    };

    return (
        <div className="relative h-full w-full bg-black overflow-hidden flex items-center justify-center">
            <div 
                className="relative h-full w-full aspect-[9/16] bg-zinc-950 cursor-pointer"
                onClick={handleInteraction}
            >
                <video 
                    ref={videoRef} 
                    loop 
                    muted={isMuted}
                    playsInline 
                    preload="metadata"
                    className={cn(
                        "h-full w-full object-cover z-10 transition-opacity duration-500 jefis-camera-preview", 
                        isReady ? "opacity-100" : "opacity-0"
                    )} 
                    onLoadedData={() => setIsReady(true)} 
                />

                <AnimatePresence>
                    {!isReady && (
                        <m.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-20 flex items-center justify-center bg-black"
                        >
                            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                        </m.div>
                    )}
                    
                    {showHeart && (
                        <m.div
                            key={showHeart.id}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1.5, opacity: 1 }}
                            exit={{ scale: 2, opacity: 0, y: -100 }}
                            className="absolute z-[60] pointer-events-none text-red-500"
                            style={{ left: showHeart.x - 40, top: showHeart.y - 40 }}
                        >
                            <Heart className="h-20 w-20 fill-current drop-shadow-2xl" />
                        </m.div>
                    )}
                </AnimatePresence>

                <div className="absolute bottom-0 left-0 right-0 z-40 p-6 pt-32 bg-gradient-to-t from-black via-black/80 to-transparent">
                    <div className="flex flex-col gap-4 max-w-[85%]">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <Avatar className="h-11 w-11 border-2 border-white/20 shadow-xl">
                                    <AvatarImage src={reel.userPhoto} className="object-cover" />
                                    <AvatarFallback className="bg-zinc-800 text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                                </Avatar>
                                <div className="absolute -bottom-1 -right-1 bg-primary text-white rounded-full p-0.5 border-2 border-black">
                                    <Plus className="h-2.5 w-2.5" />
                                </div>
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-white text-sm font-black italic uppercase tracking-tighter shadow-black drop-shadow-md">
                                    @{reel.username}
                                </p>
                            </div>
                            <Button variant="ghost" size="sm" className="h-7 rounded-full bg-white/10 text-white text-[9px] font-black uppercase px-3 backdrop-blur-md">Follow</Button>
                        </div>
                        
                        <p className="text-white text-sm font-medium line-clamp-2 leading-relaxed opacity-90 italic">
                            "{reel.caption}"
                        </p>

                        <div className="flex items-center gap-2 bg-black/20 backdrop-blur-md self-start px-3 py-1 rounded-full border border-white/5">
                            <Music2 className="h-3 w-3 text-white/60" />
                            <div className="overflow-hidden w-32">
                                <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest whitespace-nowrap animate-marquee">
                                    {reel.audioTitle || "Original Audio Node • Jefis Studios"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-50">
                    <ActionButton 
                        icon={<Heart className={cn("h-7 w-7", isLiked && "fill-current")} />} 
                        label={liveLikes.toLocaleString()} 
                        onClick={handleLike}
                        active={isLiked}
                        activeColor="text-red-500"
                    />

                    <ActionButton 
                        icon={<MessageCircle className="h-7 w-7" />} 
                        label={liveComments.toLocaleString()} 
                        onClick={() => setIsCommentsOpen(true)} 
                    />

                    <ActionButton 
                        icon={<Share2 className="h-7 w-7" />} 
                        label="Share" 
                        onClick={() => {}} 
                    />

                    <ActionButton 
                        icon={<Sparkles className="h-7 w-7" />} 
                        label="Assist" 
                        onClick={() => router.push('/chatbot')}
                        className="bg-indigo-600/40 text-indigo-400"
                    />

                    <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="h-10 w-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/60"
                    >
                        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                </div>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)} 
                ownerId={reel.userId}
            />
            
            <style jsx global>{`
                @keyframes marquee {
                    0% { transform: translateX(100%); }
                    100% { transform: translateX(-100%); }
                }
                .animate-marquee {
                    animation: marquee 10s linear infinite;
                }
            `}</style>
        </div>
    );
}

function ActionButton({ icon, label, onClick, active = false, activeColor = "text-primary", className }: any) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <button 
                className={cn(
                    "h-14 w-14 rounded-full bg-black/40 text-white backdrop-blur-xl border border-white/10 shadow-2xl flex items-center justify-center transition-all active:scale-90",
                    active && cn(activeColor, "bg-white/10 border-current"),
                    className
                )} 
                onClick={onClick}
            >
                {icon}
            </button>
            <span className="text-[10px] font-black text-white drop-shadow-lg uppercase tracking-tighter">
                {label}
            </span>
        </div>
    );
}
