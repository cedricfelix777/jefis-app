
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Bookmark, FastForward, Rewind, Send, Trash2, Link as LinkIcon, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { collection, query, orderBy, serverTimestamp, doc, setDoc, deleteDoc, updateDoc, increment } from "firebase/firestore";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { RelativeTime } from "./relative-time";
import { useChatStore } from "@/lib/store";
import { CHAT_THEMES } from "@/lib/theme-config";

interface ReelCardProps {
    reel: any;
}

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [progress, setProgress] = useState(0);
    const [seekFeedback, setSeekFeedback] = useState<'forward' | 'back' | null>(null);
    const [liked, setLiked] = useState(false);
    const [commentText, setCommentText] = useState("");
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const { activeThemeId } = useChatStore();
    const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;
    const [savedReels, setSavedReels] = useLocalStorage<string[]>('saved-reels', []);
    const isSaved = savedReels.includes(reel.id);

    const videoRef = useRef<HTMLVideoElement>(null);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);

    const commentsRef = useMemoFirebase(() => {
        if (!firestore || !reel.id) return null;
        return collection(firestore, 'reels', reel.id, 'comments');
    }, [firestore, reel.id]);

    const commentsQuery = useMemoFirebase(() => {
        if (!commentsRef) return null;
        return query(commentsRef, orderBy('createdAt', 'desc'));
    }, [commentsRef]);

    const { data: comments } = useCollection(commentsQuery);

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
        if (!user) {
            toast({ title: "Please login to interact! 🌿" });
            return;
        }
        if (!firestore || !reel.id) return;

        const reelRef = doc(firestore, 'reels', reel.id);
        const likeRef = doc(firestore, 'reels', reel.id, 'likes', user.uid);

        try {
            if (liked) {
                await deleteDoc(likeRef);
                await updateDoc(reelRef, { likes: increment(-1) });
                setLiked(false);
            } else {
                await setDoc(likeRef, { userId: user.uid, createdAt: serverTimestamp() });
                await updateDoc(reelRef, { likes: increment(1) });
                setLiked(true);
                toast({ title: "Added to likes! ❤️" });
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            toast({ title: "Please login to comment!" });
            return;
        }
        if (!commentText.trim() || !commentsRef) return;

        try {
            await setDoc(doc(commentsRef), {
                userId: user.uid,
                userName: user.displayName || "Community Member",
                userAvatar: user.photoURL || "",
                text: commentText.trim(),
                createdAt: serverTimestamp()
            });
            await updateDoc(doc(firestore!, 'reels', reel.id), { comments: increment(1) });
            setCommentText("");
            toast({ title: "Comment posted! ✨" });
        } catch (err) {
            toast({ variant: 'destructive', title: "Comment failed" });
        }
    };

    const deleteComment = async (commentId: string) => {
        if (!user || !firestore || !reel.id) return;
        try {
            await deleteDoc(doc(firestore, 'reels', reel.id, 'comments', commentId));
            await updateDoc(doc(firestore, 'reels', reel.id), { comments: increment(-1) });
            toast({ title: "Comment removed" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Delete failed" });
        }
    };

    const handleShare = (platform: string) => {
        const url = window.location.origin + '/reels?id=' + reel.id;
        const text = `Check out this 9:16 reel from ${reel.sellerName || reel.user?.name} on Simu Ze2!`;
        
        switch (platform) {
            case 'copy':
                navigator.clipboard.writeText(url);
                toast({ title: "Link copied! 🔗" });
                break;
            case 'whatsapp':
                window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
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

    const sellerName = reel.sellerName || reel.user?.name || "Community Member";
    const sellerAvatar = reel.sellerAvatar || reel.user?.avatarUrl || "";

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center">
            <video 
                ref={videoRef}
                src={reel.videoUrl}
                className="h-full w-full object-cover cursor-pointer aspect-[9/16]"
                loop
                muted={isMuted}
                playsInline
                autoPlay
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
                <div className="flex flex-col gap-3 max-w-[85%] pointer-events-auto">
                    <Link href={`/profile/${reel.sellerId || reel.userId}`} className="flex items-center gap-3 w-fit group">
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
                            <SheetTitle className={cn("font-black italic uppercase tracking-tighter", currentTheme.textMain)}>Community Talk ({comments?.length || 0})</SheetTitle>
                        </SheetHeader>
                        <ScrollArea className="flex-1 p-4">
                            <div className="space-y-6">
                                {comments?.map((c: any) => (
                                    <div key={c.id} className="flex gap-3 group">
                                        <Avatar className="h-8 w-8 border">
                                            <AvatarImage src={c.userAvatar} />
                                            <AvatarFallback>{c.userName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className={cn("font-bold text-xs", currentTheme.textMain)}>{c.userName}</span>
                                                    <span className={cn("text-[9px] opacity-40 font-black uppercase", currentTheme.textMain)}>
                                                      {c.createdAt?.toDate ? <RelativeTime date={c.createdAt.toDate()} /> : 'Now'}
                                                    </span>
                                                </div>
                                                {user?.uid === c.userId && (
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteComment(c.id)}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}
                                            </div>
                                            <p className={cn("text-sm p-3 rounded-2xl rounded-tl-none font-medium italic transition-all", currentTheme.bubbleThem)}>"{c.text}"</p>
                                        </div>
                                    </div>
                                ))}
                                {(!comments || comments.length === 0) && (
                                    <div className="py-20 text-center opacity-30 italic">No comments yet.</div>
                                )}
                            </div>
                        </ScrollArea>
                        <div className={cn("p-4 border-t pb-10 transition-colors duration-500", currentTheme.header)}>
                            <form onSubmit={handleComment} className="flex gap-2">
                                <Input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Say something nice..." className={cn("rounded-full border-none h-11 transition-all", currentTheme.input, currentTheme.textMain)} />
                                <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11 shadow-lg transition-all", currentTheme.button)} disabled={!commentText.trim()}><Send className="h-4 w-4 text-white"/></Button>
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

            {!isPlaying && !seekFeedback && (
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
    );
}
