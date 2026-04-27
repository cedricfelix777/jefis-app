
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
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                videoRef.current.play().catch(() => {});
                setIsPlaying(true);
            }
        }
    };

    const handleVideoInteraction = (e: React.MouseEvent<HTMLVideoElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const isLeftSide = x < rect.width / 2;

        if (e.detail === 2) {
            // Double click detected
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
            // Single click potential - wait a moment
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
            toast({ title: "Saved to Collection! 🔖" });
        }
    };

    const handleLikeToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setLiked(!liked);
        if (!liked) {
            if (window.navigator.vibrate) window.navigator.vibrate(50);
        }
    };

    const handleSaveCaption = async () => {
        const createdAt = reel.createdAt ? new Date(reel.createdAt) : new Date();
        const now = new Date();
        if (isAfter(now, new Date(createdAt.getTime() + 15 * 60 * 1000))) {
            toast({ variant: 'destructive', title: "Window closed", description: "Captions can only be edited within 15 minutes." });
            setIsEditing(false);
            return;
        }

        if (!firestore) return;
        const reelRef = doc(firestore, 'reels', reel.id);
        updateDocumentNonBlocking(reelRef, {
            caption: editedCaption,
            isEdited: true,
            lastEditedAt: serverTimestamp()
        });
        setIsEditing(false);
        toast({ title: "Caption updated" });
    };

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
    
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              video.muted = isMuted;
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
    }, [isMuted]);

    const isOwner = user?.uid === reel.user.id;

    return (
        <div className="relative h-full w-full bg-black overflow-hidden group/reel flex flex-col">
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                playsInline
                preload="auto"
                muted={isMuted}
                className="h-full w-full object-cover cursor-pointer"
                onClick={handleVideoInteraction}
            />
            
            {/* Seeking Feedback Overlays */}
            {seekFeedback === 'back' && (
                <div className="absolute left-[15%] top-1/2 -translate-y-1/2 z-30 pointer-events-none animate-in fade-in zoom-in-50 duration-200">
                    <div className="flex flex-col items-center gap-2 text-white bg-black/40 p-6 rounded-full backdrop-blur-sm">
                        <Rewind className="h-10 w-10 fill-current" />
                        <span className="text-xs font-black">10s</span>
                    </div>
                </div>
            )}
            {seekFeedback === 'forward' && (
                <div className="absolute right-[15%] top-1/2 -translate-y-1/2 z-30 pointer-events-none animate-in fade-in zoom-in-50 duration-200">
                    <div className="flex flex-col items-center gap-2 text-white bg-black/40 p-6 rounded-full backdrop-blur-sm">
                        <FastForward className="h-10 w-10 fill-current" />
                        <span className="text-xs font-black">10s</span>
                    </div>
                </div>
            )}

            {/* Top Right Controls */}
            <div className="absolute top-4 right-4 z-20 flex flex-col gap-3">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
                {isOwner && (
                    <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10" onClick={() => setIsEditing(true)}>
                        <Edit3 className="h-5 w-5" />
                    </Button>
                )}
            </div>

            {/* Bottom Content Area */}
            <div className="absolute bottom-0 left-0 right-0 p-6 pt-20 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10">
                <div className="flex flex-col gap-4 max-w-[80%]">
                    <Link href={`/profile/${reel.user.id}`} className="flex items-center gap-3 group w-fit">
                        <Avatar className="h-12 w-12 border-2 border-primary shadow-lg transition-transform group-hover:scale-105">
                            <AvatarImage src={reel.user.avatarUrl} alt={reel.user.name} />
                            <AvatarFallback>{reel.user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="font-black text-sm text-white tracking-tight group-hover:text-primary transition-colors">{reel.user.name}</span>
                            <span className="text-[10px] uppercase font-black tracking-widest text-white/60">Original Audio</span>
                        </div>
                    </Link>
                    
                    {isEditing ? (
                        <div className="flex flex-col gap-3 bg-black/60 p-4 rounded-2xl backdrop-blur-2xl border border-white/10 animate-in zoom-in-95 duration-200">
                            <Textarea 
                                value={editedCaption} 
                                onChange={e => setEditedCaption(e.target.value)} 
                                className="bg-transparent border-none text-white text-sm min-h-[80px] p-0 focus-visible:ring-0"
                                placeholder="Edit caption..."
                                autoFocus
                            />
                            <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" onClick={() => setIsEditing(false)}>Cancel</Button>
                                <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={handleSaveCaption}><Save className="h-3.5 w-3.5 mr-1.5"/> Save</Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <p className="text-sm text-white leading-relaxed font-medium line-clamp-3">
                                {reel.caption}
                                {reel.isEdited && <span className="text-[10px] italic ml-2 opacity-50 font-normal">(edited)</span>}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Floating Action Buttons */}
            <div className="absolute right-4 bottom-12 flex flex-col items-center gap-5 z-20">
                <div className="flex flex-col items-center gap-1.5">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className={cn(
                            "h-12 w-12 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10 shadow-2xl active:scale-90 transition-all",
                            liked && "text-red-500 border-red-500/50"
                        )}
                        onClick={handleLikeToggle}
                    >
                        <Heart className={cn("h-6 w-6", liked && "fill-current")} />
                    </Button>
                    <span className="text-[11px] font-black text-white drop-shadow-md">{reel.likes + (liked ? 1 : 0)}</span>
                </div>

                <div className="flex flex-col items-center gap-1.5">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10 shadow-2xl active:scale-90 transition-transform">
                                <MessageCircle className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-[70vh] rounded-t-[2.5rem] bg-background p-0 border-t-0 overflow-hidden">
                            <SheetHeader className="p-6 border-b">
                                <SheetTitle className="text-xl font-black italic uppercase tracking-tighter">Comments</SheetTitle>
                            </SheetHeader>
                            <div className="flex flex-col items-center justify-center h-full p-8 text-muted-foreground">
                                <MessageCircle className="h-12 w-12 mb-4 opacity-10" />
                                <p className="text-sm font-medium italic">Join the conversation... 🌿</p>
                            </div>
                        </SheetContent>
                    </Sheet>
                    <span className="text-[11px] font-black text-white drop-shadow-md">{reel.commentsCount}</span>
                </div>

                <div className="flex flex-col items-center gap-1.5">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className={cn(
                            "h-12 w-12 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10 shadow-2xl active:scale-90 transition-all",
                            isSaved && "text-yellow-400 border-yellow-400/50"
                        )}
                        onClick={handleSaveToggle}
                    >
                        <Bookmark className={cn("h-6 w-6", isSaved && "fill-current")} />
                    </Button>
                    <span className="text-[11px] font-black text-white drop-shadow-md">{isSaved ? "Saved" : "Save"}</span>
                </div>

                <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/30 backdrop-blur-xl text-white border border-white/10 shadow-2xl active:scale-90 transition-transform">
                    <Share2 className="h-6 w-6" />
                </Button>
            </div>

            {/* Play/Pause Center Indicator */}
            {!isPlaying && !seekFeedback && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div className="h-20 w-20 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center border border-white/10 animate-in zoom-in duration-200">
                        <Play className="h-10 w-10 text-white/80 fill-white/80 ml-1" />
                    </div>
                </div>
            )}

            {/* Visual Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-30">
                <div 
                    className="h-full bg-primary transition-all duration-100 ease-linear" 
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    )
}
