'use client';

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Bookmark, FastForward, Rewind, Send, Trash2, Link as LinkIcon, MessageSquare, Loader2 } from "lucide-react";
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
import { useChatStore } from "@/lib/store";
import { CHAT_THEMES } from "@/lib/theme-config";
import { moderateContent } from "@/ai/flows/moderation-flow";

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [progress, setProgress] = useState(0);
    const [seekFeedback, setSeekFeedback] = useState<'forward' | 'back' | null>(null);
    const [commentText, setCommentText] = useState("");
    const [isModerating, setIsModerating] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const { activeThemeId } = useChatStore();
    const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;
    const [savedReels, setSavedReels] = useLocalStorage<string[]>('saved-reels', []);
    const isSaved = savedReels.includes(reel.id);

    const liked = reel.likedBy?.includes(user?.uid);
    const comments = reel.recentComments || [];

    const videoRef = useRef<HTMLVideoElement>(null);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);

    // Effect to handle play/pause based on viewport visibility
    useEffect(() => {
        if (!videoRef.current) return;
        if (isActive) {
            videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
        } else {
            videoRef.current.pause();
            setIsPlaying(false);
        }
    }, [isActive]);

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;
        if (!video.paused) {
            video.pause();
            setIsPlaying(false);
        } else {
            video.play().then(() => setIsPlaying(true)).catch(() => {});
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

    const deleteComment = async (comment: any) => {
        if (!user || !firestore || !reel.id) return;
        try {
            const reelRef = doc(firestore, 'reels', reel.id);
            await updateDoc(reelRef, {
                recentComments: arrayRemove(comment),
                commentsCount: increment(-1)
            });
            toast({ title: "Comment removed" });
        } catch (e) { toast({ variant: 'destructive', title: "Delete failed" }); }
    };

    const handleShare = (platform: string) => {
        const url = window.location.origin + '/reels?id=' + reel.id;
        const text = `Check out this reel from ${reel.sellerName || reel.userName} on Jefis!`;
        switch (platform) {
            case 'copy':
                navigator.clipboard.writeText(url);
                toast({ title: "Link copied! 🔗" });
                break;
            case 'whatsapp':
                window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, '_blank');
                break;
        }
        if (firestore && reel.id) updateDoc(doc(firestore, 'reels', reel.id), { shares: increment(1) }).catch(() => {});
    };

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const handleTimeUpdate = () => setProgress((video.currentTime / video.duration) * 100);
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('play', handlePlay);
        video.addEventListener('pause', handlePause);
        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
            video.removeEventListener('play', handlePlay);
            video.removeEventListener('pause', handlePause);
        };
    }, []);

    const sellerName = reel.sellerName || reel.userName || "Community Member";
    const sellerAvatar = reel.sellerAvatar || reel.userAvatar || "";

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <video 
                ref={videoRef}
                src={isActive ? reel.videoUrl : ""} // Lazy load source
                className="h-full w-full object-cover cursor-pointer aspect-[9/16]"
                loop
                muted={isMuted}
                playsInline
                onClick={handleVideoInteraction}
            />

            {seekFeedback && (
                <div className={cn("absolute top-1/2 -translate-y-1/2 z-30 pointer-events-none animate-in fade-in zoom-in-50", seekFeedback === 'back' ? "left-[15%]" : "right-[15%]")}>
                    <div className="flex flex-col items-center gap-2 text-white bg-black/40 p-6 rounded-full backdrop-blur-sm">
                        {seekFeedback === 'back' ? <Rewind className="h-10 w-10 fill-current" /> : <FastForward className="h-10 w-10 fill-current" />}
                        <span className="text-xs font-black">10s</span>
                    </div>
                </div>
            )}

            <div className="absolute top-4 right-4 z-20">
                <Button variant="ghost" size="icon" className="rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10" onClick={() => setIsMuted(!isMuted)}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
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

                <Sheet>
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
                                                {user?.uid === c.userId && (
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteComment(c)}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}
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

                <Dialog>
                    <DialogTrigger asChild>
                        <div className="flex flex-col items-center gap-1 cursor-pointer">
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 backdrop-blur-md text-white border border-white/10 shadow-2xl">
                                <Share2 className="h-6 w-6" />
                            </Button>
                            <span className="text-[10px] font-black text-white uppercase">{reel.shares || 0}</span>
                        </div>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2rem] max-w-xs p-0 overflow-hidden border-none shadow-2xl bg-card">
                        <div className="bg-primary p-6 text-white text-center space-y-2">
                            <Share2 className="mx-auto h-8 w-8 mb-2" />
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Share Reel</h3>
                        </div>
                        <div className="p-6 grid grid-cols-1 gap-3">
                            <Button variant="outline" className="h-12 rounded-xl gap-3 font-bold" onClick={() => handleShare('copy')}><LinkIcon className="h-4 w-4"/> Copy Link</Button>
                            <Button variant="outline" className="h-12 rounded-xl gap-3 font-bold border-green-200 text-green-600 hover:bg-green-50" onClick={() => handleShare('whatsapp')}><MessageSquare className="h-4 w-4"/> WhatsApp</Button>
                        </div>
                    </DialogContent>
                </Dialog>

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

            {!isPlaying && (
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