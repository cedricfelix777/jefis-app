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
    Radio,
    Share2,
    AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
    doc, 
    updateDoc, 
    arrayUnion, 
    arrayRemove,
    increment, 
    setDoc, 
    serverTimestamp,
    runTransaction
} from "firebase/firestore";
import Hls from 'hls.js';
import { CommentsPanel } from "./CommentsPanel";
import { LiveStream } from "./LiveStream";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';

const REACTION_EMOJIS = [
    { emoji: "❤️", label: "heart" },
    { emoji: "😂", label: "haha" },
    { emoji: "😮", label: "wow" },
    { emoji: "😢", label: "sad" },
    { emoji: "🔥", label: "fire" }
];

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Reel Node.
 * Rebuilt Like System: TikTok-style optimistic toggle with atomic transitions.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [mounted, setMounted] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isLiveOpen, setIsLiveOpen] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [isSaved, setIsSaved] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();

    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const viewLoggedRef = useRef(false);

    // Schema normalization
    const username = reel.username || reel.userName || "Member";
    const userPhoto = reel.userPhoto || reel.userAvatar || "";
    const likesCount = reel.likesCount ?? reel.likes ?? 0;
    const commentsCount = reel.commentsCount ?? 0;

    // Like System State (Optimistic)
    const [isLikedLocal, setIsLikedLocal] = useState(false);
    const [localLikesCount, setLocalLikesCount] = useState(likesCount);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Sync local state with reel prop changes
    useEffect(() => {
        if (user) {
            setIsLikedLocal(reel.likedBy?.includes(user.uid) || false);
        }
        setLocalLikesCount(likesCount);
    }, [reel.likedBy, user, likesCount]);

    useEffect(() => {
        if (isActive && !viewLoggedRef.current && firestore) {
            const timer = setTimeout(() => {
                const reelRef = doc(firestore, 'reels', reel.id);
                updateDoc(reelRef, { views: increment(1) })
                    .catch(() => console.warn("View log limited"));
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
        setError(false);

        const playVideo = async () => {
            try {
                await video.play();
                setIsPlaying(true);
                setIsReady(true);
            } catch (e) {
                console.warn("Safety First Player: Autoplay blocked.", e);
                setIsPlaying(false);
                setIsReady(true);
            }
        };

        if (Hls.isSupported() && (videoSrc?.includes('.m3u8') || reel.hlsUrl)) {
            if (hlsRef.current) hlsRef.current.destroy();

            const hls = new Hls({ 
                autoStartLoad: true, 
                capLevelToPlayerSize: true,
                lowLatencyMode: true 
            });
            hlsRef.current = hls;
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, playVideo);
            hls.on(Hls.Events.ERROR, () => setError(true));
        } else {
            video.src = videoSrc;
            video.load();
            video.onloadeddata = playVideo;
            video.onerror = () => setError(true);
        }
    };

    useEffect(() => {
        if (isActive && mounted) {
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
    }, [isActive, mounted, reel.hlsUrl, reel.videoUrl]);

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
            videoRef.current.play().catch(e => console.warn(e));
        }
        setIsPlaying(!isPlaying);
    };

    const handleToggleLike = async () => {
        if (!user || !firestore) {
            toast({ title: "Session Required", description: "Please sign in to interact with reels." });
            return;
        }

        const wasLiked = isLikedLocal;
        
        // 1. Optimistic UI update
        setIsLikedLocal(!wasLiked);
        setLocalLikesCount(prev => wasLiked ? prev - 1 : prev + 1);
        audioManager.vibrate(wasLiked ? 20 : [40, 30]);

        // 2. Atomic Firestore Transaction
        const reelRef = doc(firestore, 'reels', reel.id);
        
        try {
            await runTransaction(firestore, async (transaction) => {
                const reelDoc = await transaction.get(reelRef);
                if (!reelDoc.exists()) return;

                const data = reelDoc.data();
                const likedBy = data.likedBy || [];
                const isCurrentlyLiked = likedBy.includes(user.uid);

                if (isCurrentlyLiked) {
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
            // 3. Rollback on failure
            setIsLikedLocal(wasLiked);
            setLocalLikesCount(prev => wasLiked ? prev + 1 : prev - 1);
            toast({ variant: 'destructive', title: "Ecosystem Sync Timeout" });
        }
    };

    const handleReaction = async (label: string) => {
        if (!user || !firestore) return toast({ title: "Login required" });
        audioManager.vibrate(30);
        const reelRef = doc(firestore, 'reels', reel.id);
        updateDoc(reelRef, {
            [`reactions.${label}`]: increment(1),
            likesCount: increment(1),
            likedBy: arrayUnion(user.uid)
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
            title: reel.title || reel.caption,
            thumbnail: reel.thumbnailUrl || ''
        }).then(() => {
            setIsSaved(true);
            toast({ title: "Saved to Collection 🔖" });
        });
    };

    const handleShare = () => {
        const url = `${window.location.origin}/reels?id=${reel.id}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗" });
    };

    if (!mounted) return null;

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950 overflow-hidden">
                {(!isReady || !isActive) && isActive && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-zinc-900 p-8 text-center">
                        <AlertCircle className="h-12 w-12 text-destructive opacity-40" />
                        <p className="text-xs font-black uppercase text-white/40 tracking-widest leading-relaxed">Transmission Interrupted</p>
                    </div>
                )}

                <video 
                    ref={videoRef} 
                    className={cn(
                        "h-full w-full object-cover cursor-pointer transition-opacity duration-500 jefis-camera-preview",
                        isReady ? "opacity-100" : "opacity-0"
                    )} 
                    loop 
                    muted={isMuted} 
                    playsInline 
                    autoPlay={isActive}
                    onClick={togglePlay} 
                />

                {!isPlaying && isReady && !error && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <div className="h-20 w-20 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                            <Play className="h-10 w-10 fill-current ml-1" />
                        </div>
                    </div>
                )}
                
                <div className="absolute bottom-0 left-0 right-0 z-20 p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : -20 }}
                        className="flex items-center gap-3 mb-4 pointer-events-auto"
                    >
                        <Link href={`/profile/${reel.userId}`}>
                            <Avatar className="h-11 w-11 border-2 border-white shadow-xl">
                                <AvatarImage src={userPhoto} />
                                <AvatarFallback className="bg-primary text-white font-black italic">{username[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex flex-col">
                            <p className="text-white font-black italic uppercase tracking-tighter drop-shadow-md leading-none">{username}</p>
                            {reel.isLive && (
                                <span className="text-[7px] font-black uppercase bg-red-600 text-white px-1 py-0.5 rounded mt-1 animate-pulse self-start">Live</span>
                            )}
                        </div>
                    </motion.div>
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isActive ? 1 : 0 }}
                        className="text-white text-sm font-medium drop-shadow-md line-clamp-2 pr-16 leading-relaxed italic"
                    >
                        "{reel.caption || reel.title || 'Broadcast moment'}"
                    </motion.p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-30 pb-[env(safe-area-inset-bottom)]">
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
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className={cn(
                                        "h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", 
                                        isLikedLocal && "text-red-500"
                                    )}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleToggleLike();
                                    }}
                                >
                                    <motion.div
                                        animate={{ scale: isLikedLocal ? [1, 1.4, 1] : 1 }}
                                        transition={{ type: "spring", stiffness: 500, damping: 12 }}
                                    >
                                        <Heart className={cn("h-6 w-6", isLikedLocal && "fill-current")} />
                                    </motion.div>
                                </Button>
                                <span className="text-[10px] font-black text-white drop-shadow-md">{localLikesCount}</span>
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

                    <motion.div whileTap={{ scale: 0.8 }} className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setIsCommentsOpen(true)}>
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                            <MessageCircle className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{commentsCount}</span>
                    </motion.div>

                    <motion.div whileTap={{ scale: 0.8 }}>
                        <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", isSaved && "text-yellow-500")} onClick={handleSave}>
                            <Bookmark className={cn("h-6 w-6", isSaved && "fill-current")} />
                        </Button>
                    </motion.div>

                    <motion.div whileTap={{ scale: 0.8 }}>
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={handleShare}>
                            <Share2 className="h-5 w-5" />
                        </Button>
                    </motion.div>

                    <motion.div whileTap={{ scale: 0.8 }}>
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={() => setIsMuted(!isMuted)}>
                            {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                        </Button>
                    </motion.div>
                </div>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                commentCount={commentsCount}
            />

            {isLiveOpen && (
                <LiveStream roomId={reel.id} onClose={() => setIsLiveOpen(false)} isHost={user?.uid === reel.userId} />
            )}
        </div>
    );
}
