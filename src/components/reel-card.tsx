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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";
import { RelativeTime } from "./relative-time";
import { useChatStore, useInteractionStore } from "@/lib/store";
import { CHAT_THEMES } from "@/lib/theme-config";
import { moderateContent } from "@/ai/flows/moderation-flow";
import Hls from 'hls.js';
import { CommentQuickReplies } from "./CommentQuickReplies";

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
    const [showQuickReplies, setShowQuickReplies] = useState(false);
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
        const x = e.clientX - rect.left;
        if (e.detail === 2) {
            if (clickTimer.current) clearTimeout(clickTimer.current);
            if (videoRef.current) {
                if (x < rect.width / 2) videoRef.current.currentTime -= 10;
                else videoRef.current.currentTime += 10;
                setSeekFeedback(x < rect.width / 2 ? 'back' : 'forward');
                setTimeout(() => setSeekFeedback(null), 600);
            }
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

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !firestore || !commentText.trim()) return;
        setIsModerating(true);
        try {
            const safety = await moderateContent(commentText, 'comment');
            if (!safety.isSafe) { toast({ variant: 'destructive', title: "Safety Warning", description: safety.reason }); setIsModerating(false); return; }
            const commentObj = {
                id: Math.random().toString(36).substring(7),
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                text: safety.refinedText || commentText.trim(),
                createdAt: new Date().toISOString()
            };
            await updateDoc(doc(firestore, 'reels', reel.id), { recentComments: arrayUnion(commentObj), commentsCount: increment(1) });
            setCommentText("");
            setShowQuickReplies(false);
        } catch (err) { toast({ variant: 'destructive', title: "Network mismatch" }); }
        finally { setIsModerating(false); }
    };

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <video ref={videoRef} className="h-full w-full object-cover cursor-pointer" loop muted={isMuted} playsInline onClick={handleVideoInteraction} />
            <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
                <div className="flex flex-col items-center gap-1">
                    <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", liked && "text-red-500")} onClick={handleLike}><Heart className={cn("h-6 w-6", liked && "fill-current")} /></Button>
                    <span className="text-[10px] font-black text-white">{reel.likes || 0}</span>
                </div>
                <Sheet onOpenChange={(o) => { if (o && isPlaying) togglePlay(); setShowQuickReplies(false); }}>
                    <SheetTrigger asChild>
                        <div className="flex flex-col items-center gap-1 cursor-pointer">
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10"><MessageCircle className="h-6 w-6" /></Button>
                            <span className="text-[10px] font-black text-white">{reel.commentsCount || 0}</span>
                        </div>
                    </SheetTrigger>
                    <SheetContent side="bottom" className={cn("h-[80vh] flex flex-col rounded-t-[2.5rem] border-none", currentTheme.container)}>
                        <SheetHeader className={cn("p-4 border-b", currentTheme.header)}><SheetTitle className={cn("font-black italic uppercase tracking-tighter", currentTheme.textMain)}>Community Talk ({reel.commentsCount || 0})</SheetTitle></SheetHeader>
                        <ScrollArea className="flex-1 p-4">
                            <div className="space-y-6">
                                {comments.map((c: any) => (
                                    <div key={c.id} className="flex gap-3">
                                        <Avatar className="h-8 w-8"><AvatarImage src={c.userAvatar} /></Avatar>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <span className={cn("font-bold text-xs", currentTheme.textMain)}>{c.userName}</span>
                                                <button onClick={() => setShowQuickReplies(true)} className="text-[10px] font-black uppercase text-primary/60">Reply</button>
                                            </div>
                                            <p className={cn("text-sm p-3 rounded-2xl rounded-tl-none font-medium italic", currentTheme.bubbleThem)}>"{c.text}"</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                        <div className={cn("p-4 border-t pb-10", currentTheme.header)}>
                            {showQuickReplies && <CommentQuickReplies onSelect={(t) => setCommentText(p => p + t)} />}
                            <form onSubmit={handleComment} className="flex gap-2 mt-4">
                                <Input value={commentText} onChange={e => setCommentText(e.target.value)} onFocus={() => setShowQuickReplies(true)} placeholder="Say something nice..." className={cn("rounded-full border-none h-11", currentTheme.input, currentTheme.textMain)} disabled={isModerating} />
                                <Button type="submit" size="icon" className={cn("rounded-full h-11 w-11 shadow-lg", currentTheme.button)} disabled={!commentText.trim() || isModerating}>
                                    {isModerating ? <Loader2 className="h-4 w-4 animate-spin text-white" /> : <Send className="h-4 w-4 text-white"/>}
                                </Button>
                            </form>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
    );
}
