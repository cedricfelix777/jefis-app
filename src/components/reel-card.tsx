'use client';

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Bookmark, FastForward, Rewind, Send, Trash2, Link as LinkIcon, MessageSquare, Loader2, Zap, AlertCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from "firebase/firestore";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { RelativeTime } from "./relative-time";
import { useChatStore, useInteractionStore } from "@/lib/store";
import { CHAT_THEMES } from "@/lib/theme-config";
import { moderateContent } from "@/ai/flows/moderation-flow";
import Hls from 'hls.js';

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Reels Player with HLS Support and Error Recovery.
 * Optimized for mobile with safe autoplay and viewport-only loading.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [progress, setProgress] = useState(0);
    const [seekFeedback, setSeekFeedback] = useState<'forward' | 'back' | null>(null);
    const [commentText, setCommentText] = useState("");
    const [isModerating, setIsModerating] = useState(false);
    const [hasLoadError, setHasLoadError] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const { activeThemeId } = useChatStore();
    const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;
    const [savedReels, setSavedReels] = useLocalStorage<string[]>('saved-reels', []);
    const isSaved = savedReels.includes(reel.id);
    const setIsReelPlaying = useInteractionStore(state => state.setIsReelPlaying);

    const liked = reel.likedBy?.includes(user?.uid);
    const comments = reel.recentComments || [];

    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);

    const initHls = () => {
        const video = videoRef.current;
        if (!video || !isActive) return;

        setHasLoadError(false);
        const videoSrc = reel.hlsUrl || reel.videoUrl;

        if (!videoSrc) {
            setHasLoadError(true);
            return;
        }

        if (Hls.isSupported() && videoSrc.includes('.m3u8')) {
            const hls = new Hls({
                autoStartLoad: true,
                capLevelToPlayerSize: true,
            });
            hlsRef.current = hls;
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                video.play().then(() => {
                    setIsPlaying(true);
                    setIsReelPlaying(true);
                }).catch((e) => console.warn("Autoplay block", e));
            });
            hls.on(Hls.Events.ERROR, (_, data) => {
                if (data.fatal) setHasLoadError(true);
            });
        } 
        else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = videoSrc;
            video.play().then(() => {
                setIsPlaying(true);
                setIsReelPlaying(true);
            }).catch(() => setHasLoadError(true));
        }
        else {
            video.src = videoSrc;
            video.play().then(() => {
                setIsPlaying(true);
                setIsReelPlaying(true);
            }).catch(() => setHasLoadError(true));
        }
    };

    useEffect(() => {
        if (isActive) {
            initHls();
        }
        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [isActive, reel.hlsUrl, reel.videoUrl]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        if (isActive) {
            const playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    setIsPlaying(true);
                    setIsReelPlaying(true);
                }).catch(() => {});
            }
        } else {
            video.pause();
            setIsPlaying(false);
            if (hlsRef.current) hlsRef.current.stopLoad();
        }
    }, [isActive, setIsReelPlaying]);

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;
        if (!video.paused) {
            video.pause();
            setIsPlaying(false);
            setIsReelPlaying(false);
        } else {
            video.play().then(() => {
                setIsPlaying(true);
                setIsReelPlaying(true);
            }).catch(() => {});
        }
    };

    const handleVideoInteraction = (e: React.MouseEvent<HTMLVideoElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const isLeftSide = x < rect.width / 2;

        if (e.detail === 2) {
            if (clickTimer.current) clearTimeout(clickTimer.current);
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

    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !firestore || !reel.id) return;
        const reelRef = doc(firestore, 'reels', reel.id);
        try {
            if (liked) {
                await updateDoc(reelRef, { 
                    likes: increment(-1),
                    likedBy: arrayRemove(user.uid)
                });
            } else {
                await updateDoc(reelRef, { 
                    likes: increment(1),
                    likedBy: arrayUnion(user.uid)
                });
                toast({ title: "Reel Liked! ❤️" });
            }
        } catch (e) { console.error(e); }
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !firestore || !commentText.trim()) return;
        setIsModerating(true);
        try {
            const safety = await moderateContent(commentText, 'comment');
            if (!safety.isSafe) {
                toast({ variant: 'destructive', title: "Safety Warning", description: safety.reason || "This comment violates community guidelines." });
                setIsModerating(false);
                return;
            }
            const commentObj = {
                id: Math.random().toString(36).substring(7),
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                text: safety.refinedText || commentText.trim(),
                createdAt: new Date().toISOString()
            };
            const reelRef = doc(firestore, 'reels', reel.id);
            await updateDoc(reelRef, {
                recentComments: arrayUnion(commentObj),
                commentsCount: increment(1)
            });
            setCommentText("");
            toast({ title: "Comment Broadcasted! ✨" });
        } catch (err) {
            toast({ variant: 'destructive', title: "Network mismatch" });
        } finally {
            setIsModerating(false);
        }
    };

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const handleTimeUpdate = () => setProgress((video.currentTime / video.duration) * 100);
        video.addEventListener('timeupdate', handleTimeUpdate);
        return () => video.removeEventListener('timeupdate', handleTimeUpdate);
    }, []);

    const sellerName = reel.sellerName || reel.userName || "Community Member";
    const sellerAvatar = reel.sellerAvatar || reel.userAvatar || "";
    const posterUrl = reel.thumbnailUrl || reel.thumbnail || "";

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            {hasLoadError ? (
                <div className="absolute inset-0 z-40 bg-zinc-900 flex flex-col items-center justify-center p-8 text-center gap-6 animate-in fade-in">
                    <div className="h-20 w-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                        <AlertCircle className="h-10 w-10 text-red-500/60" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-xl font-black italic uppercase tracking-tighter text-white">Signal Interrupted</h4>
                        <p className="text-xs text-white/40 font-medium uppercase tracking-widest leading-relaxed">Broadcast failed to reach your node. Check your connection.</p>
                    </div>
                    <Button onClick={initHls} variant="outline" className="rounded-full border-white/20 text-white gap-2 font-black uppercase text-[10px] tracking-widest h-11 px-8">
                        <RefreshCw className="h-3 w-3" /> Retry Transmission
                    </Button>
                </div>
            ) : (
                <video 
                    ref={videoRef}
                    className="h-full w-full object-cover cursor-pointer aspect-[9/16]"
                    loop
                    muted={isMuted}
                    playsInline
                    poster={posterUrl}
                    onClick={handleVideoInteraction}
                    onError={() => setHasLoadError(true)}
                />
            )}

            {seekFeedback && (
                <div className={cn("absolute top-1/2 -translate-y-1/2 z-30 pointer-events-none animate-in fade-in zoom-in-50", seekFeedback === 'back' ? "left-[15%]" : "right-[15%]")}>
                    <div className="flex flex-col items-center gap-2 text-white bg-black/40 p-6 rounded-full backdrop-blur-sm">
                        {seekFeedback === 'back' ? <Rewind className="h-10 w-10 fill-current" /> : <FastForward className="h-10 w-10 fill-current" />}
                        <span className="text-xs font-black">10s</span>
                    </div>
                </div>
            )}

            <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="h-10 w-10 rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                >
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 pt-24 bg-gradient-to-t from-black/90 via-transparent to-transparent z-10 pointer-events-none">
                <div className="flex flex-col gap-3 max-w-[85%] pointer-events-auto pb-4">
                    <Link href={`/profile/${reel.userId}`} className="flex items-center gap-3 w-fit group">
                        <Avatar className="h-12 w-12 border-2 border-primary shadow-lg">
                            <AvatarImage src={sellerAvatar} />
                            <AvatarFallback>{sellerName[0]}</AvatarFallback>
                        </Avatar>
                        <span className="font-black text-sm text-white tracking-tight group-hover:text-primary transition-colors">{sellerName}</span>
                    </Link>
                    <h3 className="font-bold text-white text-lg leading-tight">{reel.title || reel.caption}</h3>
                    <p className="text-sm text-white/80 line-clamp-2">{reel.description}</p>
                </div>
            </div>

            <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
                <div className="flex flex-col items-center gap-1">
                    <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10 shadow-2xl", liked && "text-red-500 border-red-500/50")} onClick={handleLike}>
                        <Heart className={cn("h-6 w-6", liked && "fill-current")} />
                    </Button>
                    <span className="text-[10px] font-black text-white uppercase">{reel.likes || 0}</span>
                </div>

                <Sheet onOpenChange={(open) => { if (open && isPlaying) togglePlay(); }}>
                    <SheetTrigger asChild>
                        <div className="flex flex-col items-center gap-1 cursor-pointer">
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10 shadow-2xl">
                                <MessageCircle className="h-6 w-6" />
                            </Button>
                            <span className="text-[10px] font-black text-white uppercase">{reel.commentsCount || 0}</span>
                        </div>
                    </SheetTrigger>
                    <SheetContent side="bottom" className={cn("h-[80vh] flex flex-col rounded-t-[2.5rem] border-none transition-all duration-700", currentTheme.container)}>
                        <SheetHeader className={cn("p-4 border-b transition-colors duration-500", currentTheme.header)}>
                            <SheetTitle className={cn("font-black italic uppercase tracking-tighter", currentTheme.textMain)}>Community Talk ({reel.commentsCount || 0})</SheetTitle>
                        </SheetHeader>
                        <ScrollArea className="flex-1 p-4">
                            <div className="space-y-6">
                                {comments.map((c: any) => (
                                    <div key={c.id} className="flex gap-3 group animate-in slide-in-from-bottom-2">
                                        <Avatar className="h-8 w-8 border">
                                            <AvatarImage src={c.userAvatar} />
                                            <AvatarFallback>{c.userName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className={cn("font-bold text-xs", currentTheme.textMain)}>{c.userName}</span>
                                                    <span className={cn("text-[9px] opacity-40 font-black uppercase", currentTheme.textMain)}>
                                                      <RelativeTime date={c.createdAt} />
                                                    </span>
                                                </div>
                                            </div>
                                            <p className={cn("text-sm p-3 rounded-2xl rounded-tl-none font-medium italic transition-all", currentTheme.bubbleThem)}>"{c.text}"</p>
                                        </div>
                                    </div>
                                ))}
                                {comments.length === 0 && (
                                    <div className="py-20 text-center opacity-30 italic">No comments yet.</div>
                                )}
                            </div>
                        </ScrollArea>
                        <div className={cn("p-4 border-t pb-10 transition-colors duration-500", currentTheme.header)}>
                            <form onSubmit={handleComment} className="flex gap-2">
                                <Input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Say something nice..." className={cn("rounded-full border-none h-11 transition-all", currentTheme.input, currentTheme.textMain)} disabled={isModerating} />
                                <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11 shadow-lg transition-all", currentTheme.button)} disabled={!commentText.trim() || isModerating}>
                                    {isModerating ? <Loader2 className="h-4 w-4 animate-spin text-white" /> : <Send className="h-4 w-4 text-white"/>}
                                </Button>
                            </form>
                        </div>
                    </SheetContent>
                </Sheet>

                <div className="flex flex-col items-center gap-1">
                    <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10 shadow-2xl", isSaved && "text-yellow-400 border-yellow-400/50")} onClick={() => {
                        if(isSaved) setSavedReels(savedReels.filter(id => id !== reel.id));
                        else setSavedReels([...savedReels, reel.id]);
                    }}>
                        <Bookmark className={cn("h-6 w-6", isSaved && "fill-current")} />
                    </Button>
                    <span className="text-[10px] font-black text-white uppercase">Save</span>
                </div>
            </div>

            {!isPlaying && !hasLoadError && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="h-20 w-20 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center border border-white/10 animate-in zoom-in duration-200">
                        <Play className="h-10 w-10 text-white/80 fill-white/80 ml-1" />
                    </div>
                </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10 z-30">
                <div className="h-full bg-primary transition-all duration-100" style={{ width: `${progress}%` }} />
            </div>
        </div>
    );
}
