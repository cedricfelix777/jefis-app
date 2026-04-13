'use client';

import { type Reel } from "@/lib/reels-data";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Send, Download, Share2, ThumbsUp, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "./ui/card";
import { useState, useRef, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { type Comment } from "@/lib/data";
import { useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from 'date-fns';
import { cn } from "@/lib/utils";

interface ReelCardProps {
    reel: Reel;
}

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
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

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
    
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              video.muted = isMuted;
              // Only attempt play if we have a source
              if (video.src) {
                const playPromise = video.play();
                if (playPromise !== undefined) {
                  playPromise
                    .then(() => setIsPlaying(true))
                    .catch(error => {
                      // Silently ignore transient playback errors common during scrolling
                      if (
                        error.name === 'AbortError' || 
                        error.name === 'NotSupportedError'
                      ) {
                        return;
                      }
                      console.error("Video autoplay error:", error);
                    });
                }
              }
            } else {
              video.pause();
              setIsPlaying(false);
            }
          },
          {
            threshold: 0.6,
          }
        );
    
        observer.observe(video);
    
        return () => {
          observer.unobserve(video);
        };
    }, [isMuted]);

    const checkAuthAndBio = () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "Authentication Required",
                description: "Please log in to perform this action.",
            });
            router.push('/login');
            return false;
        }
        if (!currentUserProfile?.bio) {
            toast({
                variant: "destructive",
                title: "Profile Incomplete",
                description: "Please complete your bio before you can interact.",
            });
            return false;
        }
        return true;
    }

    const handleLike = () => {
        if (!checkAuthAndBio()) return;
        toast({ title: "Liked!"});
    }

    const handleCommentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkAuthAndBio()) return;
        const input = e.currentTarget.elements.namedItem('comment-input') as HTMLInputElement;
        if (input && input.value) {
            toast({ title: "Comment posted!"});
            input.value = "";
        }
    }


    const handleShare = async () => {
        const shareData = {
          title: `Check out this reel from ${reel.user.name}`,
          text: reel.caption,
          url: window.location.href,
        };
        try {
          await navigator.share(shareData);
        } catch (err) {
          navigator.clipboard.writeText(window.location.href);
          toast({
            title: "Link Copied",
            description: "Sharing failed, so the link was copied to your clipboard.",
          });
        }
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = reel.videoUrl;
        link.download = `reel_${reel.id}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({
            title: "Download Started",
            description: "Your video is downloading.",
        });
    }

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
            
            <div className="absolute top-4 right-4 z-10">
                <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
            </div>

            <div className="absolute bottom-0 left-0 right-0 text-white p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                <Link href={`/profile/${reel.user.id}`} className="flex items-center gap-2 mb-2 group">
                    <div className="relative">
                        <Avatar className="h-10 w-10 border-2 border-primary">
                            <AvatarImage src={reel.user.avatarUrl} alt={reel.user.name} data-ai-hint={reel.user.avatarHint} />
                            <AvatarFallback>{reel.user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </div>
                    <span className="font-bold text-sm drop-shadow-md group-hover:text-primary transition-colors">{reel.user.name}</span>
                </Link>
                <p className="text-sm mb-4 drop-shadow-sm line-clamp-2">{reel.caption}</p>
                {reel.product && (
                     <Link href={`/phones/${reel.product.id}`}>
                        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-4 hover:bg-white/20 transition-colors">
                            <CardContent className="p-2 flex items-center gap-3">
                                <div className="bg-primary p-2 rounded-lg">
                                    <Send className="h-4 w-4 text-white" />
                                </div>
                                <div className="text-white min-w-0">
                                    <p className="text-xs font-black truncate">{reel.product.name}</p>
                                    <p className="text-[10px] opacity-80 font-bold uppercase tracking-wider">Tap to View Deal</p>
                                </div>
                            </CardContent>
                        </Card>
                     </Link>
                )}
            </div>

            <div className="absolute right-2 bottom-20 flex flex-col items-center gap-6 text-white z-10">
                <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 hover:bg-white/10 transition-transform active:scale-90" onClick={handleLike}>
                    <div className="p-2 rounded-full bg-black/20 backdrop-blur-sm">
                        <Heart className="h-7 w-7" />
                    </div>
                    <span className="text-xs font-bold drop-shadow-md">{reel.likes}</span>
                </Button>
                 <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 hover:bg-white/10">
                            <div className="p-2 rounded-full bg-black/20 backdrop-blur-sm">
                                <MessageCircle className="h-7 w-7" />
                            </div>
                            <span className="text-xs font-bold drop-shadow-md">{reel.commentsCount}</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[70vh] flex flex-col rounded-t-3xl">
                        <SheetHeader className="text-left border-b pb-4">
                            <SheetTitle>Comments ({reel.commentsCount})</SheetTitle>
                        </SheetHeader>
                        <ScrollArea className="flex-1 -mx-6 px-6">
                            <div className="space-y-6 py-6">
                                {reel.comments.length > 0 ? reel.comments.map(comment => (
                                    <CommentItem key={comment.id} comment={comment} onLike={checkAuthAndBio} onReply={checkAuthAndBio} />
                                )) : (
                                    <div className="py-20 text-center text-muted-foreground">
                                        <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-20" />
                                        <p>No comments yet. Start the conversation!</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                        <div className="mt-auto border-t -mx-6 px-4 pt-4 bg-background pb-8">
                            <form className="flex items-center gap-3" onSubmit={handleCommentSubmit}>
                                <Avatar className="h-9 w-9 border">
                                    <AvatarImage src={user?.photoURL || undefined} />
                                    <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <Input name="comment-input" placeholder="Add a comment..." className="flex-1 rounded-full bg-muted border-none" disabled={!user} />
                                <Button type="submit" size="icon" className="rounded-full h-9 w-9" disabled={!user}>
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>
                    </SheetContent>
                </Sheet>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={handleShare}>
                    <div className="p-2 rounded-full bg-black/20 backdrop-blur-sm">
                        <Share2 className="h-7 w-7" />
                    </div>
                </Button>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={handleDownload}>
                    <div className="p-2 rounded-full bg-black/20 backdrop-blur-sm">
                        <Download className="h-7 w-7" />
                    </div>
                </Button>
            </div>

            {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="h-20 w-20 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center animate-pulse">
                        <Volume2 className="h-10 w-10 text-white/50" />
                    </div>
                </div>
            )}
        </div>
    )
}


function CommentItem({ comment, onLike, onReply }: { comment: Comment, onLike: () => boolean, onReply: () => boolean }) {
    const [liked, setLiked] = useState(false);
    const [likes, setLikes] = useState(comment.likes || 0);

    const handleLike = () => {
        if (!onLike()) return;
        setLiked(!liked);
        setLikes(liked ? likes - 1 : likes + 1);
    }

    const handleReply = () => {
        if (!onReply()) return;
    }
    
    return (
        <div className="flex items-start gap-3">
             <Link href={`/profile/${comment.userId}`}>
                <Avatar className="h-8 w-8 border">
                    <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                    <AvatarFallback>{comment.userName?.charAt(0)}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <Link href={`/profile/${comment.userId}`} className="font-semibold text-sm hover:underline">{comment.userName}</Link>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold">
                        {comment.datePublished ? formatDistanceToNow(new Date(comment.datePublished), { addSuffix: true }) : ''}
                    </span>
                </div>
                <p className="text-sm mt-1 text-foreground/90">{comment.text}</p>
                <div className="flex items-center gap-4 mt-2 text-[10px] text-muted-foreground font-bold">
                    <button className={cn("flex items-center gap-1 hover:text-primary transition-colors", liked && "text-primary")} onClick={handleLike}>
                        <ThumbsUp className={cn("h-3 w-3", liked && "fill-current")} />
                        {likes} LIKES
                    </button>
                    <button className="hover:text-primary transition-colors" onClick={handleReply}>
                        REPLY
                    </button>
                </div>
            </div>
        </div>
    )
}
