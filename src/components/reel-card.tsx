
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Volume2, VolumeX, Play, Bookmark, FastForward, Rewind, Send, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from "firebase/firestore";
import { useInteractionStore } from "@/lib/store";
import Hls from 'hls.js';
import { CommentsPanel } from "./CommentsPanel";

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);

    const liked = reel.likedBy?.includes(user?.uid);

    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);

    const initHls = () => {
        const video = videoRef.current;
        if (!video || !isActive) return;
        const videoSrc = reel.hlsUrl || reel.videoUrl;
        if (Hls.isSupported() && videoSrc?.includes('.m3u8')) {
            const hls = new Hls({ autoStartLoad: true, capLevelToPlayerSize: true });
            hlsRef.current = hls;
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                video.play().then(() => { setIsPlaying(true); setIsReelPlaying(true); }).catch(() => {});
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = videoSrc;
            video.play().then(() => { setIsPlaying(true); setIsReelPlaying(true); }).catch(() => {});
        } else {
            video.src = videoSrc;
            video.play().then(() => { setIsPlaying(true); setIsReelPlaying(true); }).catch(() => {});
        }
    };

    useEffect(() => {
        if (isActive) initHls();
        else {
            if (videoRef.current) videoRef.current.pause();
            setIsPlaying(false);
        }
        return () => { if (hlsRef.current) hlsRef.current.destroy(); };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;
        if (!video.paused) { video.pause(); setIsPlaying(false); setIsReelPlaying(false); }
        else { video.play().then(() => { setIsPlaying(true); setIsReelPlaying(true); }).catch(() => {}); }
    };

    const handleVideoInteraction = (e: React.MouseEvent<HTMLVideoElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.detail === 2) {
            if (clickTimer.current) clearTimeout(clickTimer.current);
            // Double tap like logic could go here
        } else {
            if (clickTimer.current) clearTimeout(clickTimer.current);
            clickTimer.current = setTimeout(() => { togglePlay(); clickTimer.current = null; }, 250);
        }
    };

    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !firestore) return;
        const reelRef = doc(firestore, 'reels', reel.id);
        if (liked) await updateDoc(reelRef, { likes: increment(-1), likedBy: arrayRemove(user.uid) });
        else await updateDoc(reelRef, { likes: increment(1), likedBy: arrayUnion(user.uid) });
    };

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <video ref={videoRef} className="h-full w-full object-cover cursor-pointer" loop muted={isMuted} playsInline onClick={handleVideoInteraction} />
            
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
            </div>

            {/* Sidebar Actions */}
            <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
                <div className="flex flex-col items-center gap-1">
                    <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", liked && "text-red-500")} onClick={handleLike}>
                        <Heart className={cn("h-6 w-6", liked && "fill-current")} />
                    </Button>
                    <span className="text-[10px] font-black text-white drop-shadow-md">{reel.likes || 0}</span>
                </div>
                <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setIsCommentsOpen(true)}>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                        <MessageCircle className="h-6 w-6" />
                    </Button>
                    <span className="text-[10px] font-black text-white drop-shadow-md">{reel.commentsCount || 0}</span>
                </div>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10"
                    onClick={() => setIsMuted(!isMuted)}
                >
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
