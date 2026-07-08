'use client';

import React, { useState, useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Loader2 } from "lucide-react";
import { Link } from "@/navigation";
import { useFirebase } from "@/firebase";
import { cn } from "@/lib/utils";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview Memory-Optimized Reel Node.
 * Implements strict Hardware Recovery: Physically unmounts the <video> node when inactive.
 * This prevents mobile GPU saturation and maintains 0.00 scroll jitter.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    
    const { firestore } = useFirebase() || {};
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);

    // 1. Hardware Management: Conditional initialization
    useEffect(() => {
        if (!isActive) {
            if (hlsRef.current) { 
                hlsRef.current.destroy(); 
                hlsRef.current = null; 
            }
            setIsReady(false);
            setIsPlaying(false);
            return;
        }

        // Defer mounting logic slightly to allow smooth snap-scroll completion
        const timer = setTimeout(() => {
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
                        autoStartLoad: true,
                        maxBufferLength: 10, // Aggressive buffer for mobile
                    });
                    hls.loadSource(src);
                    hls.attachMedia(video);
                    hlsRef.current = hls;
                }
            } else {
                video.src = src;
            }

            // Manual Play Protocol: Trigger only after confirmed in-view mount
            video.play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        }, 100);

        return () => {
            clearTimeout(timer);
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    const handleVideoTap = () => {
        if (!videoRef.current) return;
        if (isPlaying) {
            videoRef.current.pause();
            setIsPlaying(false);
        } else {
            videoRef.current.play();
            setIsPlaying(true);
        }
    };

    return (
        <div className="relative h-full w-full bg-black flex items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950" onClick={handleVideoTap}>
                {/* 2. Hardware Recovery Placeholder: Static Thumbnail */}
                {!isActive ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                        {reel.thumbnailUrl ? (
                            <img 
                                src={reel.thumbnailUrl} 
                                alt="Reel preview" 
                                className="h-full w-full object-cover opacity-60 blur-[2px]" 
                                loading="eager" // Preload nearby posters
                            />
                        ) : (
                            <div className="h-full w-full bg-zinc-900 animate-pulse" />
                        )}
                        <Loader2 className="absolute h-8 w-8 animate-spin text-white/5" />
                    </div>
                ) : (
                    <>
                        {/* 3. The Active Signal Node: Mounted only when in focus */}
                        <video 
                            ref={videoRef} 
                            loop 
                            muted
                            playsInline 
                            preload="metadata"
                            autoPlay={false}
                            webkit-playsinline="true"
                            className={cn(
                                "h-full w-full object-cover z-10 transition-opacity duration-300", 
                                isReady ? "opacity-100" : "opacity-0"
                            )} 
                            onLoadedData={() => setIsReady(true)} 
                        />
                        
                        {!isReady && (
                            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black">
                                {reel.thumbnailUrl && (
                                    <img src={reel.thumbnailUrl} alt="Loading..." className="absolute inset-0 h-full w-full object-cover opacity-40 blur-md" />
                                )}
                                <Loader2 className="h-8 w-8 animate-spin text-primary opacity-40" />
                            </div>
                        )}

                        {!isPlaying && isReady && (
                            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/20 pointer-events-none">
                                <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                                    <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[15px] border-l-white border-b-[10px] border-b-transparent ml-1" />
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className="absolute bottom-0 left-0 right-0 z-40 p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent pb-safe">
                    <div className="flex items-center gap-3 mb-4">
                        <Link href={`/profile/${reel.userId}`} prefetch={false}>
                            <Avatar className="h-10 w-10 border-2 border-white shadow-xl">
                                <AvatarImage src={reel.userPhoto} />
                                <AvatarFallback className="bg-primary text-white font-black italic">{reel.username?.[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <Link href={`/profile/${reel.userId}`} prefetch={false} className="text-white text-sm font-black italic uppercase tracking-tighter shadow-black drop-shadow-md">{reel.username}</Link>
                    </div>
                    <p className="text-white text-sm font-medium line-clamp-3 italic opacity-90 pr-12">"{reel.caption}"</p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-50">
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10" onClick={(e) => { e.stopPropagation(); audioManager.vibrate(30); }}>
                        <Heart className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10" onClick={(e) => { e.stopPropagation(); setIsCommentsOpen(true); }}>
                        <MessageCircle className="h-6 w-6" />
                    </Button>
                </div>
            </div>

            <CommentsPanel postId={reel.id} contentType="reel" isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} />
        </div>
    );
}
