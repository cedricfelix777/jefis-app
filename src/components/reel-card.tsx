'use client';

import React, { useState, useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Loader2, Share2, Music2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';
import { m, AnimatePresence } from 'framer-motion';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Adaptive Reel Node.
 * Implements Hardware Recovery Protocol: Physically unmounts <video> when inactive.
 * Utilizes HLS.js for sub-second adaptive bitrate switching.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);

    useEffect(() => {
        if (!isActive) {
            // Memory Recovery: Destroy HLS instance and unmount video stream
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
            setIsReady(false);
            return;
        }

        const video = videoRef.current;
        if (!video) return;

        // Prioritize Adaptive HLS Playlist over Source MP4
        const src = reel.hlsUrl || reel.videoUrl;
        if (!src) return;

        if (src.includes('.m3u8')) {
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Native Safari HLS Support
                video.src = src;
            } else if (Hls.isSupported()) {
                const hls = new Hls({
                    capLevelToPlayerSize: true,
                    autoStartLoad: true,
                    startLevel: 0, // Always start with lowest bitrate (360p) for zero-lag boot
                    abrEwmaDefaultEstimate: 500000,
                });
                hls.loadSource(src);
                hls.attachMedia(video);
                hlsRef.current = hls;
            }
        } else {
            video.src = src;
        }

        // Manual Play Protocol (Bypasses autoplay restrictions)
        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                // Interacted required or browser throttled
            });
        }

        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    const handleLike = () => {
        setIsLiked(!isLiked);
        audioManager.vibrate(isLiked ? 10 : [40, 20]);
    };

    return (
        <div className="relative h-full w-full bg-black flex items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950">
                {!isActive ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                        {reel.thumbnailUrl ? (
                            <img 
                                src={reel.thumbnailUrl} 
                                alt="Poster" 
                                className="h-full w-full object-cover opacity-40 blur-md" 
                            />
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
                        <AnimatePresence>
                            {!isReady && (
                                <m.div 
                                    initial={{ opacity: 0 }} 
                                    animate={{ opacity: 1 }} 
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm"
                                >
                                    <div className="flex flex-col items-center gap-4">
                                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Syncing Adaptive Stream</p>
                                    </div>
                                </m.div>
                            )}
                        </AnimatePresence>
                    </>
                )}

                {/* Information Overlay */}
                <div className="absolute bottom-0 left-0 right-0 z-40 p-8 pt-32 bg-gradient-to-t from-black via-black/80 to-transparent pb-safe">
                    <div className="flex items-center gap-4 mb-5">
                        <div className="p-0.5 rounded-[1.2rem] border-2 border-primary">
                            <Avatar className="h-12 w-12 rounded-[1.1rem] border-2 border-black">
                                <AvatarImage src={reel.userPhoto} className="object-cover" />
                                <AvatarFallback className="bg-zinc-800 text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="space-y-0.5">
                             <p className="text-white text-base font-black italic uppercase tracking-tighter shadow-black drop-shadow-md">
                                {reel.username}
                             </p>
                             <div className="flex items-center gap-2">
                                <span className="bg-primary/20 backdrop-blur-md px-2 py-0.5 rounded-lg text-[8px] font-black text-primary border border-primary/20 uppercase tracking-widest">PRO Node</span>
                                {reel.type === 'business' && <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-1"><Music2 className="h-2 w-2"/> Original Audio</span>}
                             </div>
                        </div>
                    </div>
                    <p className="text-white text-sm font-medium line-clamp-3 italic opacity-90 pr-16 leading-relaxed">
                        "{reel.caption}"
                    </p>
                </div>

                {/* Tactical Actions */}
                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-50">
                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={cn(
                                "h-14 w-14 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10 transition-all",
                                isLiked && "text-red-500 border-red-500/20 bg-red-500/10"
                            )} 
                            onClick={handleLike}
                        >
                            <Heart className={cn("h-7 w-7", isLiked && "fill-current")} />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{reel.likesCount || 0}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-14 w-14 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10" 
                            onClick={() => setIsCommentsOpen(true)}
                        >
                            <MessageCircle className="h-7 w-7" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{reel.commentsCount || 0}</span>
                    </div>

                    <Button variant="ghost" size="icon" className="h-14 w-14 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10">
                        <Share2 className="h-7 w-7" />
                    </Button>
                </div>
            </div>
            <CommentsPanel postId={reel.id} contentType="reel" isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} />
        </div>
    );
}
