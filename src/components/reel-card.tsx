'use client';

import { type Reel } from "@/lib/reels-data";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Edit3, Save, FastForward, Rewind, Bookmark, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { useFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { isAfter } from 'date-fns';
import { cn } from "@/lib/utils";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Textarea } from "./ui/textarea";
import { useLocalStorage } from "@/hooks/use-local-storage";

/**
 * @fileOverview Robust Reel Component.
 * Optimized for auto-play and full-screen vertical interaction.
 */

interface ReelCardProps {
    reel: Reel;
}

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editedCaption, setEditedCaption] = useState(reel.caption);
    const [progress, setProgress] = useState(0);
    const [seekFeedback, setSeekFeedback] = useState<'forward' | 'back' | null>(null);
    const [liked, setLiked] = useState(false);
    
    const [savedReels, setSavedReels] = useLocalStorage<string[]>('saved-reels', []);
    const isSaved = savedReels.includes(reel.id);

    const videoRef = useRef<HTMLVideoElement>(null);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);
    
    const { toast } = useToast();
    const { user, firestore } = useFirebase();

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;

        if (isPlaying) {
            video.pause();
            setIsPlaying(false);
        } else {
            // Browsers allow play if muted or after user interaction
            video.muted = isMuted;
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
        if (!video) return;
    
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              // Always start muted to ensure auto-play is allowed by browser
              video.muted = true;
              video.play().then(() => setIsPlaying(true)).catch(() => {});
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
    }, []);

    const isOwner = user?.uid === reel.user.id;

    return (
        <div className="relative h-full w-full bg-black overflow-hidden group/reel flex flex-col">
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                playsInline
                muted={isMuted}
                className="h-full w-full object-cover cursor-pointer"
                onClick={handleVideoInteraction}
            />
            
            {/* Feedback Overlays */}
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

            {/* Sidebar Controls */}
            <div className="absolute top-4 right-4 z-20 flex flex-col gap-3">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
            </div>

            {/* Overlay Gradient Content */}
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

            {/* Floating Actions */}
            <div className="absolute right-4 bottom-12 flex flex-col items-center gap-6 z-20">
                <ActionBtn icon={<Heart className={liked ? "fill-current" : ""} />} label={reel.likes + (liked ? 1 : 0)} onClick={() => setLiked(!liked)} active={liked} />
                <ActionBtn icon={<MessageCircle />} label={reel.commentsCount} onClick={() => {}} />
                <ActionBtn icon={<Bookmark className={isSaved ? "fill-current" : ""} />} label="Save" onClick={handleSaveToggle} active={isSaved} />
                <ActionBtn icon={<Share2 />} label="Share" onClick={() => {}} />
            </div>

            {/* Play Pause Indicator */}
            {!isPlaying && !seekFeedback && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="h-20 w-20 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center border border-white/10 animate-in zoom-in duration-200">
                        <Play className="h-10 w-10 text-white/80 fill-white/80 ml-1" />
                    </div>
                </div>
            )}

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-30">
                <div className="h-full bg-primary transition-all duration-100 ease-linear" style={{ width: `${progress}%` }} />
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
