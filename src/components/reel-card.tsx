'use client';

import React, { useState, useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Loader2 } from "lucide-react";
import { Link } from "@/navigation";
import { useFirebase } from "@/firebase";
import { cn } from "@/lib/utils";
import { doc, updateDoc, increment } from "firebase/firestore";
import { CommentsPanel } from "./CommentsPanel";
import { audioManager } from '@/lib/audio-manager';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview AUDIT: Memory-Efficient Reel Card.
 * Implements GPU Recovery: Unmounts HLS stream and <video> node when inactive.
 * Uses strict conditional rendering to recover mobile hardware memory.
 * 
 * AUDIT LOG:
 * - Added webkit-playsinline and playsInline for consistent mobile safari delivery.
 * - Adjusted hls.js config for faster initial buffering.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    
    const { firestore, user } = useFirebase() || {};
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);

    // 1. Hardware Recovery: Only initialize media if active
    useEffect(() => {
        if (!isActive) {
            // Instant memory recovery for mobile nodes
            if (hlsRef.current) { 
                hlsRef.current.destroy(); 
                hlsRef.current = null; 
            }
            setIsReady(false);
            return;
        }

        const video = videoRef.current;
        if (!video) return;

        // Use HLS URL if ready, otherwise fallback to source MP4 (though feed filters for ready)
        const src = reel.hlsUrl || reel.videoUrl;
        if (!src) return;

        if (src.includes('.m3u8')) {
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Native Safari HLS
                video.src = src;
            } else if (Hls.isSupported()) {
                const hls = new Hls({ 
                    capLevelToPlayerSize: true, 
                    autoStartLoad: true,
                    maxBufferLength: 30, // Optimized for vertical scrolling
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

    // 2. Playback Control
    useEffect(() => {
        if (videoRef.current) {
            if (isActive) {
                videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            } else {
                videoRef.current.pause();
                setIsPlaying(false);
            }
        }
    }, [isActive]);

    return (
        <div className="relative h-full w-full bg-black flex items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950" onClick={() => { setIsPlaying(!isPlaying); if (videoRef.current) isPlaying ? videoRef.current.pause() : videoRef.current.play(); }}>
                {/* 3. Render Proxy: Skeleton if inactive, Video if active */}
                {!isActive ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                        {reel.thumbnailUrl && <img src={reel.thumbnailUrl} alt="Cover" className="h-full w-full object-cover opacity-30 blur-lg" />}
                        <Loader2 className="h-8 w-8 animate-spin text-white/10" />
                    </div>
                ) : (
                    <>
                        <video 
                            ref={videoRef} 
                            loop 
                            muted={isMuted} 
                            playsInline 
                            webkit-playsinline="true"
                            className="h-full w-full object-cover z-10" 
                            onLoadedData={() => setIsReady(true)} 
                        />
                        {!isReady && (
                            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black">
                                <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                            </div>
                        )}
                        {!isPlaying && isReady && (
                            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/20">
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
