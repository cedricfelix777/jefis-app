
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

interface ReelCardProps {
    reel: Reel;
}

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(true);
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
            } else {
                videoRef.current.play().catch(() => {});
            }
            setIsPlaying(!isPlaying);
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
              // Ensure video is muted for autoplay to work reliably across browsers
              video.muted = isMuted;
              const playPromise = video.play();
              if (playPromise !== undefined) {
                playPromise.catch(error => {
                  // Silent catch for NotSupportedError or AbortError
                  if (error.name !== 'AbortError' && error.name !== 'NotSupportedError') {
                    console.error("Video playback error:", error);
                  }
                });
              }
              setIsPlaying(true);
            } else {
              video.pause();
              setIsPlaying(false);
            }
          },
          {
            rootMargin: '0px',
            threshold: 0.5,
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
        <div className="relative h-[calc(100vh-8rem)] w-full rounded-lg overflow-hidden group/reel">
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                playsInline
                muted={isMuted}
                className="h-full w-full object-cover cursor-pointer"
                onClick={togglePlay}
            />
            
            <div className="absolute top-4 right-4 z-10">
                <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
            </div>

            <div className="absolute bottom-0 left-0 right-0 text-white p-4 bg-gradient-to-t from-black/80 to-transparent">
                <Link href={`/profile/${reel.user.id}`} className="flex items-center gap-2 mb-2 group">
                    <Avatar className="h-8 w-8 border-2 border-transparent group-hover:border-primary transition-colors">
                        <AvatarImage src={reel.user.avatarUrl} alt={reel.user.name} data-ai-hint={reel.user.avatarHint} />
                        <AvatarFallback>{reel.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-bold group-hover:text-primary transition-colors">{reel.user.name}</span>
                </Link>
                <p className="text-sm mb-2">{reel.caption}</p>
                {reel.product && (
                     <Link href={`/phones/${reel.product.id}`}>
                        <Card className="bg-white/20 backdrop-blur-sm border-white/30 mb-4 hover:bg-white/30 transition-colors">
                            <CardContent className="p-2 flex items-center gap-2">
                                <div className="bg-white/20 p-2 rounded-md">
                                    <Send className="h-4 w-4 text-white" />
                                </div>
                                <div className="text-white">
                                    <p className="text-xs font-bold">{reel.product.name}</p>
                                    <p className="text-xs opacity-80">View Product</p>
                                </div>
                            </CardContent>
                        </Card>
                     </Link>
                )}
            </div>
            <div className="absolute right-2 bottom-20 flex flex-col items-center gap-4 text-white">
                <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 hover:bg-white/20 hover:text-white" onClick={handleLike}>
                    <Heart className="h-7 w-7" />
                    <span className="text-xs">{reel.likes}</span>
                </Button>
                 <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 hover:bg-white/20 hover:text-white">
                            <MessageCircle className="h-7 w-7" />
                            <span className="text-xs">{reel.commentsCount}</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[80vh] flex flex-col">
                        <SheetHeader className="text-left">
                            <SheetTitle>Comments ({reel.commentsCount})</SheetTitle>
                        </SheetHeader>
                        <ScrollArea className="flex-1 -mx-6 px-6">
                            <div className="space-y-4 py-4">
                                {reel.comments.length > 0 ? reel.comments.map(comment => (
                                    <CommentItem key={comment.id} comment={comment} onLike={checkAuthAndBio} onReply={checkAuthAndBio} />
                                )) : (
                                    <p className="text-muted-foreground text-center py-8">No comments yet.</p>
                                )}
                            </div>
                        </ScrollArea>
                        <div className="mt-auto border-t -mx-6 px-4 pt-4 bg-background">
                            <form className="flex items-center gap-2" onSubmit={handleCommentSubmit}>
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={user?.photoURL || undefined} />
                                    <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <Input name="comment-input" placeholder="Add a comment..." className="flex-1" disabled={!user} />
                                <Button type="submit" size="icon" disabled={!user}>
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>
                    </SheetContent>
                </Sheet>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white" onClick={handleShare}>
                    <Share2 className="h-7 w-7" />
                </Button>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 hover:text-white" onClick={handleDownload}>
                    <Download className="h-7 w-7" />
                </Button>
            </div>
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
                    <span className="text-xs text-muted-foreground">
                        {comment.datePublished ? formatDistanceToNow(new Date(comment.datePublished), { addSuffix: true }) : ''}
                    </span>
                </div>
                <p className="text-sm">{comment.text}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={handleLike}>
                        <ThumbsUp className={`h-3 w-3 mr-1 ${liked ? 'text-primary fill-primary' : ''}`} />
                        {likes}
                    </Button>
                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={handleReply}>
                        <MessageSquare className="h-3 w-3 mr-1" />
                        Reply
                    </Button>
                </div>
            </div>
        </div>
    )
}
