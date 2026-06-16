'use client';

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
    Zap, 
    MoreVertical,
    Clock,
    Gauge,
    Radio
} from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { doc, updateDoc, arrayUnion, arrayRemove, increment, setDoc, serverTimestamp } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useInteractionStore } from "@/lib/store";
import Hls from 'hls.js';
import { CommentsPanel } from "./CommentsPanel";
import { LiveStream } from "./LiveStream";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';

const REACTION_EMOJIS = [
    { emoji: "❤️", label: "heart" },
    { emoji: "😂", label: "haha" },
    { emoji: "😮", label: "wow" },
    { emoji: "😢", label: "sad" },
    { emoji: "🔥", label: "fire" }
];

const SPEEDS = [0.5, 1, 1.5, 2];

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Reel Node.
 * Hardened to load HLS adaptive bitrate streams when active.
 * Enforces playsInline and muted for mobile autoplay compliance.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isLiveOpen, setIsLiveOpen] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [isSaved, setIsSaved] = useState(false);
    const [isReady, setIsReady] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);

    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const viewLoggedRef = useRef(false);

    const liked = reel.likedBy?.includes(user?.uid);

    // 1. View Logging Logic (3s Threshold)
    useEffect(() => {
        if (isActive && !viewLoggedRef.current && firestore) {
            const timer = setTimeout(() => {
                const reelRef = doc(firestore, 'reels', reel.id);
                updateDoc(reelRef, { views: increment(1) })
                    .catch(() => console.warn("View log silenced"));
                viewLoggedRef.current = true;
            }, 3000);
            return () => clearTimeout(timer);
        }
        if (!isActive) viewLoggedRef.current = false;
    }, [isActive, firestore, reel.id]);

    const initHls = () => {
        const video = videoRef.current;
        if (!video || !isActive) return;
        const videoSrc = reel.hlsUrl || reel.videoUrl;
        
        setIsReady(false);

        if (Hls.isSupported() && (videoSrc?.includes('.m3u8') || reel.hlsUrl)) {
            // Cleanup previous if exists
            if (hlsRef.current) hlsRef.current.destroy();

            const hls = new Hls({ 
                autoStartLoad: true, 
                capLevelToPlayerSize: true,
                lowLatencyMode: true 
            });
            hlsRef.current = hls;
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                video.play().then(() => { 
                    setIsPlaying(true); 
                    setIsReelPlaying(true); 
                    setIsReady(true);
                }).catch((e) => {
                    console.warn("Autoplay failed:", e);
                });
            });
        } else {
            video.src = videoSrc;
            video.load();
            video.play().then(() => { 
                setIsPlaying(true); 
                setIsReelPlaying(true); 
                setIsReady(true);
            }).catch((e) => {
                console.warn("Autoplay failed:", e);
            });
        }
    };

    useEffect(() => {
        if (isActive) {
            initHls();
        } else {
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.src = ""; 
            }
            setIsPlaying(false);
            setIsReady(false);
        }
        return () => { 
            if (hlsRef.current) hlsRef.current.destroy(); 
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackSpeed;
        }
    }, [playbackSpeed]);

    const togglePlay = () => {
        if (!videoRef.current) return;
        if (isPlaying) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleReaction = async (label: string) => {
        if (!user || !firestore) return toast({ title: "Login required" });
        
        audioManager.vibrate(30);
        const reelRef = doc(firestore, 'reels', reel.id);
        
        updateDoc(reelRef, {
            [`reactions.${label}`]: increment(1),
            likedBy: arrayUnion(user.uid)
        }).catch(async (e) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: reelRef.path,
                operation: 'update'
            }));
        });
    };

    const handleSave = async () => {
        if (!user || !firestore) return;
        
        audioManager.vibrate(30);
        const saveRef = doc(firestore, 'users', user.uid, 'savedItems', reel.id);
        
        setDoc(saveRef, {
            itemId: reel.id,
            type: 'reel',
            savedAt: serverTimestamp(),
            title: reel.title,
            thumbnail: reel.thumbnailUrl
        }).then(() => {
            setIsSaved(true);
            toast({ title: "Saved to Collection 🔖" });
        }).catch(async (e) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: saveRef.path,
                operation: 'create'
            }));
        });
    };

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            {!isReady && isActive && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black">
                    <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                </div>
            )}

            <video 
                ref={videoRef} 
                className={cn(
                    "h-full w-full object-cover cursor-pointer transition-opacity duration-500",
                    isReady ? "opacity-100" : "opacity-0"
                )} 
                loop 
                muted={isMuted} 
                playsInline 
                autoPlay={isActive}
                onClick={togglePlay} 
            />

            {!isPlaying && isReady && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <div className="h-20 w-20 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                        <Play className="h-10 w-10 fill-current ml-1" />
                    </div>
                </div>
            )}
            
            <div className="absolute bottom-24 left-4 right-16 z-20 space-y-4 pointer-events-none">
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : -20 }}
                    className="flex items-center gap-3"
                >
                    <Link href={`/profile/${reel.userId}`} className="pointer-events-auto">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-lg">
                            <AvatarImage src={reel.userAvatar} />
                            <AvatarFallback>{reel.userName?.[0]}</AvatarFallback>
                        </Avatar>
                    </Link>
                    <div className="flex flex-col">
                        <p className="text-white font-black italic uppercase tracking-tighter drop-shadow-md leading-none">{reel.userName}</p>
                        {reel.isLive && (
                            <span className="text-[7px] font-black uppercase bg-red-600 text-white px-1 py-0.5 rounded mt-0.5 animate-pulse">Live</span>
                        )}
                    </div>
                </motion.div>
                <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isActive ? 1 : 0 }}
                    className="text-white text-sm font-medium drop-shadow-md line-clamp-2"
                >
                    "{reel.title || 'Broadcast moment'}"
                </motion.p>
            </div>

            <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
                <motion.div whileTap={{ scale: 0.8 }}>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-12 w-12 rounded-full bg-red-600/20 text-red-500 border border-red-500/30"
                        onClick={() => setIsLiveOpen(true)}
                    >
                        <Radio className="h-6 w-6 animate-pulse" />
                    </Button>
                </motion.div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <motion.div whileTap={{ scale: 0.8 }} className="flex flex-col items-center gap-1 cursor-pointer">
                            <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", liked && "text-red-500")}>
                                <motion.div
                                    animate={{ scale: liked ? [1, 1.4, 1] : 1 }}
                                    transition={{ type: "spring", stiffness: 500 }}
                                >
                                    <Heart className={cn("h-6 w-6", liked && "fill-current")} />
                                </motion.div>
                            </Button>
                            <span className="text-[10px] font-black text-white drop-shadow-md">{reel.likes || 0}</span>
                        </motion.div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="left" className="flex gap-2 p-2 rounded-full bg-black/80 backdrop-blur-md border-white/10">
                        {REACTION_EMOJIS.map(r => (
                            <motion.button 
                                key={r.label} 
                                onClick={() => handleReaction(r.label)} 
                                className="text-xl p-1"
                                whileHover={{ scale: 1.3 }}
                                whileTap={{ scale: 0.8 }}
                            >
                                {r.emoji}
                            </motion.button>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                <motion.div whileTap={{ scale: 0.8 }}>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                                <Gauge className="h-6 w-6" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="left" className="rounded-2xl bg-black/80 backdrop-blur-md text-white border-white/10">
                            {SPEEDS.map(s => (
                                <DropdownMenuItem key={s} onClick={() => setPlaybackSpeed(s)} className="text-xs font-black uppercase justify-center hover:bg-white/10">
                                    {s}x
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </motion.div>

                <motion.div whileTap={{ scale: 0.8 }} className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setIsCommentsOpen(true)}>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                        <MessageCircle className="h-6 w-6" />
                    </Button>
                    <span className="text-[10px] font-black text-white drop-shadow-md">{reel.commentsCount || 0}</span>
                </motion.div>

                <motion.div whileTap={{ scale: 0.8 }}>
                    <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", isSaved && "text-yellow-500")} onClick={handleSave}>
                        <Bookmark className={cn("h-6 w-6", isSaved && "fill-current")} />
                    </Button>
                </motion.div>

                <motion.div whileTap={{ scale: 0.8 }}>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={() => setIsMuted(!isMuted)}>
                        {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                    </Button>
                </motion.div>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                commentCount={reel.commentsCount}
            />

            {isLiveOpen && (
                <LiveStream roomId={reel.id} onClose={() => setIsLiveOpen(false)} isHost={user?.uid === reel.userId} />
            )}
        </div>
    );
}
