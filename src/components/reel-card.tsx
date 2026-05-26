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
    Gauge
} from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { doc, updateDoc, arrayUnion, arrayRemove, increment, setDoc } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useInteractionStore } from "@/lib/store";
import Hls from 'hls.js';
import { CommentsPanel } from "./CommentsPanel";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
 * Hardened to only load video source when active, preventing bandwidth exhaustion.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [isSaved, setIsSaved] = useState(false);
    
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
        
        // Use standard video loading if HLS isn't explicitly provided or supported
        if (Hls.isSupported() && videoSrc?.includes('.m3u8')) {
            const hls = new Hls({ autoStartLoad: true, capLevelToPlayerSize: true });
            hlsRef.current = hls;
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                video.play().then(() => { 
                    setIsPlaying(true); 
                    setIsReelPlaying(true); 
                }).catch(() => {});
            });
        } else {
            // Lazy set src only when active
            video.src = videoSrc;
            video.play().then(() => { 
                setIsPlaying(true); 
                setIsReelPlaying(true); 
            }).catch(() => {});
        }
    };

    useEffect(() => {
        if (isActive) {
            initHls();
        } else {
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.src = ""; // Flush source to free memory
            }
            setIsPlaying(false);
        }
        return () => { 
            if (hlsRef.current) hlsRef.current.destroy(); 
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    // Speed Control Effect
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackSpeed;
        }
    }, [playbackSpeed]);

    const handleReaction = async (label: string) => {
        if (!user || !firestore) return toast({ title: "Login required" });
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
        toast({ title: `Reacted with ${label}!` });
    };

    const handleSave = async () => {
        if (!user || !firestore) return;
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
            <video 
                ref={videoRef} 
                className="h-full w-full object-cover cursor-pointer" 
                loop 
                muted={isMuted} 
                playsInline 
                loading="lazy"
                onClick={() => setIsPlaying(!isPlaying)} 
            />
            
            {/* Reel Info */}
            <div className="absolute bottom-24 left-4 right-16 z-20 space-y-4 pointer-events-none">
                <div className="flex items-center gap-3">
                    <Link href={`/profile/${reel.userId}`} className="pointer-events-auto">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-lg">
                            <AvatarImage src={reel.userAvatar} />
                            <AvatarFallback>{reel.userName?.[0]}</AvatarFallback>
                        </Avatar>
                    </Link>
                    <p className="text-white font-black italic uppercase tracking-tighter drop-shadow-md">{reel.userName}</p>
                </div>
                <p className="text-white text-sm font-medium drop-shadow-md line-clamp-2">"{reel.title || 'Broadcast moment'}"</p>
                
                {reel.description?.includes(':') && (
                    <div className="flex gap-2 pointer-events-auto">
                         <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px] font-black uppercase">
                            <Clock className="h-2 w-2 mr-1" /> Chapters Available
                         </Badge>
                    </div>
                )}
            </div>

            {/* Sidebar Actions */}
            <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <div className="flex flex-col items-center gap-1 cursor-pointer">
                            <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", liked && "text-red-500")}>
                                <Heart className={cn("h-6 w-6", liked && "fill-current")} />
                            </Button>
                            <span className="text-[10px] font-black text-white drop-shadow-md">{reel.likes || 0}</span>
                        </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="left" className="flex gap-2 p-2 rounded-full bg-black/80 backdrop-blur-md border-white/10">
                        {REACTION_EMOJIS.map(r => (
                            <button key={r.label} onClick={() => handleReaction(r.label)} className="text-xl hover:scale-125 transition-transform active:scale-90">
                                {r.emoji}
                            </button>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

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

                <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setIsCommentsOpen(true)}>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                        <MessageCircle className="h-6 w-6" />
                    </Button>
                    <span className="text-[10px] font-black text-white drop-shadow-md">{reel.commentsCount || 0}</span>
                </div>

                <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", isSaved && "text-yellow-500")} onClick={handleSave}>
                    <Bookmark className={cn("h-6 w-6", isSaved && "fill-current")} />
                </Button>

                <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={() => setIsMuted(!isMuted)}>
                    {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                </Button>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                commentCount={reel.commentsCount}
            />
        </div>
    );
}
