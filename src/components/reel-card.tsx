
'use client';

import { type Reel } from "@/lib/reels-data";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Bookmark, FastForward, Rewind, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface ReelCardProps {
    reel: Reel;
}

/**
 * @fileOverview Immersive Reel Component.
 * Optimized with error handling and dynamic profile routing.
 */

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [progress, setProgress] = useState(0);
    const [seekFeedback, setSeekFeedback] = useState<'forward' | 'back' | null>(null);
    const [liked, setLiked] = useState(false);
    const [videoError, setVideoError] = useState(false);
    
    const [savedReels, setSavedReels] = useLocalStorage<string[]>('saved-reels', []);
    const isSaved = savedReels.includes(reel.id);

    const videoRef = useRef<HTMLVideoElement>(null);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);
    
    const { toast } = useToast();

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video || videoError) return;

        if (!video.paused) {
            video.pause();
            setIsPlaying(false);
        } else {
            video.play()
                .then(() => setIsPlaying(true))
                .catch(err => console.warn("Playback prevented:", err));
        }
    };

    const handleVideoInteraction = (e: React.MouseEvent<HTMLVideoElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const isLeftSide = x < rect.width / 2;

        if (e.detail === 2) {
            if (clickTimer.current) clearTimeout(clickTimer.current);
            clickTimer.current = null;
            
            if (videoRef.current) {
                if (isLeftSide) {
                    videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
                    setSeekFeedback('back');
                } else {
                    videoRef.current.currentTime = Math.min(videoRef.current.duration, videoRef.current.currentTime + 10);
                    setSeekFeedback('forward');
                }
                setTimeout(() => setSeekFeedback(null), 600);
            }
        } else {
            if (clickTimer.current) clearTimeout(clickTimer.current);
            clickTimer.current = setTimeout(() => {
                togglePlay();
                clickTimer.current = null;
            }, 250);
        }
    };

    const toggleMute = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    }

    const handleSaveToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isSaved) {
            setSavedReels(savedReels.filter(id => id !== reel.id));
            toast({ title: "Removed from Saved" });
        } else {
            setSavedReels([...savedReels, reel.id]);
            toast({ title: "Saved! 🔖" });
        }
    };

    useEffect(() => {
        const video = videoRef.current;
        if (!video || videoError) return;
    
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              video.muted = isMuted;
              video.play().then(() => setIsPlaying(true)).catch(() => {
                  // Fallback for strict browser policies
                  video.muted = true;
                  setIsMuted(true);
                  video.play().then(() => setIsPlaying(true)).catch(() => {});
              });
            } else {
              video.pause();
              setIsPlaying(false);
            }
          },
          { threshold: 0.6 }
        );
    
        const handleTimeUpdate = () => {
            if (video.duration) {
                setProgress((video.currentTime / video.duration) * 100);
            }
        };

        video.addEventListener('timeupdate', handleTimeUpdate);
        observer.observe(video);
        
        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
            observer.unobserve(video);
        };
    }, [isMuted, videoError]);

    if (videoError) {
        return (
            <div className="h-full w-full bg-slate-900 flex flex-col items-center justify-center text-white gap-4 p-8 text-center border-x border-white/5">
                <AlertCircle className="h-12 w-12 text-slate-500" />
                <p className="text-sm font-bold uppercase tracking-widest opacity-60">Video unavailable</p>
                <p className="text-xs text-slate-400">This content couldn't be streamed. Swipe for the next Reel.</p>
            </div>
        );
    }

    return (
        <div className="relative h-full w-full bg-black overflow-hidden group/reel flex flex-col">
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                playsInline
                muted={isMuted}
                preload="auto"
                className="h-full w-full object-cover cursor-pointer"
                onClick={handleVideoInteraction}
                onError={() => setVideoError(true)}
            />
            
            {seekFeedback && (
                <div className={cn(
                    "absolute top-1/2 -translate-y-1/2 z-30 pointer-events-none animate-in fade-in zoom-in-50 duration-200",
                    seekFeedback === 'back' ? "left-[15%]" : "right-[15%]"
                )}>
                    <div className="flex flex-col items-center gap-2 text-white bg-black/40 p-6 rounded-full backdrop-blur-sm">
                        {seekFeedback === 'back' ? <Rewind className="h-10 w-10 fill-current" /> : <FastForward className="h-10 w-10 fill-current" />}
                        <span className="text-xs font-black">10s</span>
                    </div>
                </div>
            )}

            <div className="absolute top-4 right-4 z-20 flex flex-col gap-3">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 pt-24 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10">
                <div className="flex flex-col gap-4 max-w-[85%]">
                    <Link href={`/profile/${reel.user.id}`} className="flex items-center gap-3 group w-fit">
                        <Avatar className="h-12 w-12 border-2 border-primary shadow-lg">
                            <AvatarImage src={reel.user.avatarUrl} />
                            <AvatarFallback>{reel.user.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="font-black text-sm text-white tracking-tight group-hover:text-primary transition-colors">{reel.user.name}</span>
                    </Link>
                    <p className="text-sm text-white leading-relaxed font-medium line-clamp-2">{reel.caption}</p>
                </div>
            </div>

            <div className="absolute right-4 bottom-12 flex flex-col items-center gap-6 z-20">
                <ActionBtn icon={<Heart className={liked ? "fill-current" : ""} />} label={reel.likes + (liked ? 1 : 0)} onClick={() => setLiked(!liked)} active={liked} />
                <ActionBtn icon={<MessageCircle />} label={reel.commentsCount} onClick={() => {}} />
                <ActionBtn icon={<Bookmark className={isSaved ? "fill-current" : ""} />} label="Save" onClick={handleSaveToggle} active={isSaved} />
                <ActionBtn icon={<Share2 />} label="Share" onClick={() => {}} />
            </div>

            {!isPlaying && !seekFeedback && !videoError && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="h-20 w-20 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center border border-white/10 animate-in zoom-in duration-200">
                        <Play className="h-10 w-10 text-white/80 fill-white/80 ml-1" />
                    </div>
                </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-30">
                <div className="h-full bg-primary transition-all duration-100" style={{ width: `${progress}%` }} />
            </div>
        </div>
    )
}

function ActionBtn({ icon, label, onClick, active }: any) {
    return (
        <div className="flex flex-col items-center gap-1">
            <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                    "h-12 w-12 rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10 shadow-2xl transition-all",
                    active && "text-primary border-primary/50"
                )}
                onClick={onClick}
            >
                {icon}
            </Button>
            <span className="text-[10px] font-black text-white uppercase drop-shadow-md">{label}</span>
        </div>
    )
}
