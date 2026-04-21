
'use client';

import { type Reel } from "@/lib/reels-data";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Send, Download, Share2, ThumbsUp, Volume2, VolumeX, Play, Edit3, Save, X } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "./ui/card";
import { useState, useRef, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { type Comment } from "@/lib/data";
import { useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, isAfter } from 'date-fns';
import { cn } from "@/lib/utils";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Textarea } from "./ui/textarea";

interface ReelCardProps {
    reel: Reel;
}

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editedCaption, setEditedCaption] = useState(reel.caption);
    const videoRef = useRef<HTMLVideoElement>(null);
    const { toast } = useToast();
    const router = useRouter();
    const { user, firestore } = useFirebase();

    const currentUserProfileRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);
    const { data: currentUserProfile } = useDoc<{ bio?: string }>(currentUserProfileRef);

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

    const toggleMute = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    }

    const handleSaveCaption = async () => {
        // Logic: 15 min window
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
              if (video.src) {
                const playPromise = video.play();
                if (playPromise !== undefined) {
                  playPromise
                    .then(() => setIsPlaying(true))
                    .catch(error => {
                      if (error.name === 'AbortError' || error.name === 'NotSupportedError') {
                        return;
                      }
                    });
                }
              }
            } else {
              video.pause();
              setIsPlaying(false);
            }
          },
          { threshold: 0.6 }
        );
    
        observer.observe(video);
    
        return () => {
          observer.unobserve(video);
        };
    }, [isMuted]);

    const isOwner = user?.uid === reel.user.id;

    return (
        <div className="relative h-full w-full bg-black overflow-hidden group/reel">
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                playsInline
                preload="metadata"
                muted={isMuted}
                className="h-full w-full object-cover cursor-pointer"
                onClick={togglePlay}
            />
            
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 border-white/10" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
                {isOwner && (
                    <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 border-white/10" onClick={() => setIsEditing(true)}>
                        <Edit3 className="h-5 w-5" />
                    </Button>
                )}
            </div>

            <div className="absolute bottom-0 left-0 right-0 text-white p-6 pb-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                <div className="flex flex-col gap-3 max-w-[85%]">
                    <Link href={`/profile/${reel.user.id}`} className="flex items-center gap-3 group">
                        <Avatar className="h-11 w-11 border-2 border-primary">
                            <AvatarImage src={reel.user.avatarUrl} alt={reel.user.name} />
                            <AvatarFallback>{reel.user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm group-hover:text-primary transition-colors">{reel.user.name}</span>
                            <span className="text-[10px] text-white/70">Original Audio</span>
                        </div>
                    </Link>
                    
                    {isEditing ? (
                        <div className="flex flex-col gap-2 bg-black/40 p-2 rounded-lg backdrop-blur-md animate-in zoom-in-95">
                            <Textarea 
                                value={editedCaption} 
                                onChange={e => setEditedCaption(e.target.value)} 
                                className="bg-transparent border-white/20 text-white text-sm" 
                            />
                            <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}><X className="h-3 w-3 mr-1"/> Cancel</Button>
                                <Button size="sm" onClick={handleSaveCaption}><Save className="h-3 w-3 mr-1"/> Save</Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm line-clamp-2 leading-snug">
                            {reel.caption}
                            {reel.isEdited && <span className="text-[9px] italic ml-2 opacity-60">(edited)</span>}
                        </p>
                    )}
                </div>
            </div>

            <div className="absolute right-3 bottom-24 flex flex-col items-center gap-6 text-white z-10">
                <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 active:scale-90" onClick={() => {}}>
                    <div className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 shadow-xl">
                        <Heart className="h-7 w-7" />
                    </div>
                    <span className="text-xs font-black">{reel.likes}</span>
                </Button>
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1">
                            <div className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 shadow-xl">
                                <MessageCircle className="h-7 w-7" />
                            </div>
                            <span className="text-xs font-black">{reel.commentsCount}</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[70vh] rounded-t-3xl p-0 overflow-hidden">
                        <SheetHeader className="p-4 border-b">
                            <SheetTitle className="text-lg font-bold">Comments</SheetTitle>
                        </SheetHeader>
                    </SheetContent>
                </Sheet>
                <Button variant="ghost" size="icon" className="text-white">
                    <div className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/10">
                        <Share2 className="h-7 w-7" />
                    </div>
                </Button>
            </div>

            {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div className="h-20 w-20 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center">
                        <Play className="h-10 w-10 text-white/80 fill-white/80" />
                    </div>
                </div>
            )}
        </div>
    )
}
