
'use client';

import { Reel } from "@/app/reels/page";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, Send } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "./ui/card";
import { useState, useRef, useEffect } from "react";

interface ReelCardProps {
    reel: Reel;
}

export function ReelCard({ reel }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(true);
    const videoRef = useRef<HTMLVideoElement>(null);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
    
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              video.play();
              setIsPlaying(true);
            } else {
              video.pause();
              setIsPlaying(false);
            }
          },
          {
            rootMargin: '0px',
            threshold: 0.5, // 50% of the video must be visible to play
          }
        );
    
        observer.observe(video);
    
        return () => {
          observer.unobserve(video);
        };
      }, []);

    return (
        <div className="relative h-[calc(100vh-8rem)] w-full rounded-lg overflow-hidden">
            <video
                ref={videoRef}
                src={reel.videoUrl}
                loop
                playsInline
                className="h-full w-full object-cover"
                onClick={togglePlay}
            />
            <div className="absolute bottom-0 left-0 right-0 text-white p-4 bg-gradient-to-t from-black/60 to-transparent">
                <div className="flex items-center gap-2 mb-2">
                    <Avatar className="h-8 w-8 border">
                        <AvatarImage src={reel.user.avatarUrl} alt={reel.user.name} data-ai-hint={reel.user.avatarHint} />
                        <AvatarFallback>{reel.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-bold">{reel.user.name}</span>
                </div>
                <p className="text-sm mb-2">{reel.caption}</p>
                {reel.product && (
                     <Link href={`/phones/${reel.product.id}`}>
                        <Card className="bg-white/20 backdrop-blur-sm border-white/30 mb-4">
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
                <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 hover:bg-white/20 hover:text-white">
                    <Heart className="h-7 w-7" />
                    <span className="text-xs">{reel.likes}</span>
                </Button>
                <Button variant="ghost" size="icon" className="text-white flex-col h-auto gap-1 hover:bg-white/20 hover:text-white">
                    <MessageCircle className="h-7 w-7" />
                    <span className="text-xs">{reel.comments}</span>
                </Button>
            </div>
        </div>
    )
}
