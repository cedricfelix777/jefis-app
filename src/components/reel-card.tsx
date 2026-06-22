
'use client';

import React, { useState, useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { 
    Heart, 
    MessageCircle, 
    Volume2, 
    VolumeX, 
    Play, 
    Bookmark, 
    Send, 
    Loader2, 
    Zap, 
    Radio,
    Share2,
    AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
    doc, 
    updateDoc, 
    arrayUnion, 
    arrayRemove,
    increment, 
    setDoc, 
    serverTimestamp,
    runTransaction
} from "firebase/firestore";
import { CommentsPanel } from "./CommentsPanel";
import { LiveStream } from "./LiveStream";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';

const REACTION_EMOJIS = [
    { emoji: "❤️", label: "heart" },
    { emoji: "😂", label: "haha" },
    { emoji: "😮", label: "wow" },
    { emoji: "😢", label: "sad" },
    { emoji: "🔥", label: "fire" }
];

interface ReelCardProps {
    reel: any;
    isActive?: boolean;
}

/**
 * @fileOverview High-Fidelity Reel Node.
 * Re-engineered with ReactPlayer for multi-format stability.
 * Optimized with primary export to resolve build resolution errors.
 */
export function ReelCard({ reel, isActive }: ReelCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isLiveOpen, setIsLiveOpen] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState(false);
    
    const { firestore, user } = useFirebase();
    const { toast } = useToast();

    // Schema normalization
    const username = reel.username || reel.userName || "Member";
    const userPhoto = reel.userPhoto || reel.userAvatar || "";
    const likesCount = reel.likesCount ?? reel.likes ?? 0;
    const commentsCount = reel.commentsCount ?? 0;
    const sharesCount = reel.sharesCount ?? 0;

    // Like System State (Optimistic)
    const [isLikedLocal, setIsLikedLocal] = useState(false);
    const [localLikesCount, setLocalLikesCount] = useState(likesCount);

    useEffect(() => {
        if (user) {
            setIsLikedLocal(reel.likedBy?.includes(user.uid) || false);
        }
        setLocalLikesCount(likesCount);
    }, [reel.likedBy, user, likesCount]);

    const handleToggleLike = async () => {
        if (!user || !firestore) {
            toast({ title: "Session Required", description: "Please sign in to interact." });
            return;
        }

        const wasLiked = isLikedLocal;
        setIsLikedLocal(!wasLiked);
        setLocalLikesCount(prev => wasLiked ? prev - 1 : prev + 1);
        audioManager.vibrate(wasLiked ? 20 : [40, 30]);

        const reelRef = doc(firestore, 'reels', reel.id);
        
        try {
            await runTransaction(firestore, async (transaction) => {
                const reelDoc = await transaction.get(reelRef);
                if (!reelDoc.exists()) return;

                const data = reelDoc.data();
                const likedBy = data.likedBy || [];
                const isCurrentlyLiked = likedBy.includes(user.uid);

                if (isCurrentlyLiked) {
                    transaction.update(reelRef, {
                        likedBy: arrayRemove(user.uid),
                        likesCount: increment(-1)
                    });
                } else {
                    transaction.update(reelRef, {
                        likedBy: arrayUnion(user.uid),
                        likesCount: increment(1)
                    });
                }
            });
        } catch (e) {
            setIsLikedLocal(wasLiked);
            setLocalLikesCount(prev => wasLiked ? prev + 1 : prev - 1);
            toast({ variant: 'destructive', title: "Sync Timeout" });
        }
    };

    const handleReaction = async (label: string) => {
        if (!user || !firestore) return;
        audioManager.vibrate(30);
        const reelRef = doc(firestore, 'reels', reel.id);
        updateDoc(reelRef, {
            [`reactions.${label}`]: increment(1),
            likesCount: increment(1),
            likedBy: arrayUnion(user.uid)
        });
    };

    const handleShare = async () => {
        const url = `${window.location.origin}/reels?id=${reel.id}`;
        const shareData = {
            title: `Check out ${username}'s reel on Jefis!`,
            text: reel.caption || 'Immersive vertical loop in the Jefis Ecosystem.',
            url
        };

        audioManager.vibrate(20);

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(url);
                toast({ title: "Link Copied! 🔗", description: "Archived to clipboard for sharing." });
            }
            
            // Transaction to increment sharesCount
            if (firestore) {
                const reelRef = doc(firestore, 'reels', reel.id);
                await runTransaction(firestore, async (transaction) => {
                    const reelDoc = await transaction.get(reelRef);
                    if (!reelDoc.exists()) return;
                    transaction.update(reelRef, { 
                        sharesCount: increment(1) 
                    });
                });
            }
        } catch (e) {
            console.warn("Share transmission cancelled or failed.");
        }
    };

    const handleSave = async () => {
        if (!user || !firestore) return;
        audioManager.vibrate(30);
        const saveRef = doc(firestore, 'users', user.uid, 'savedItems', reel.id);
        setDoc(saveRef, {
            itemId: reel.id,
            type: 'reel',
            savedAt: serverTimestamp(),
            title: reel.title || reel.caption,
            thumbnail: reel.thumbnailUrl || ''
        }).then(() => {
            setIsSaved(true);
            toast({ title: "Saved! 🔖" });
        });
    };

    return (
        <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="relative h-full w-full aspect-[9/16] bg-zinc-950 overflow-hidden" onClick={() => setIsPlaying(!isPlaying)}>
                {(!isReady || !isActive) && isActive && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black">
                        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-zinc-900 p-8 text-center">
                        <AlertCircle className="h-12 w-12 text-destructive opacity-40" />
                        <p className="text-xs font-black uppercase text-white/40 tracking-widest">Transmission Interrupted</p>
                    </div>
                )}

                {isActive && (
                    <ReactPlayer
                        url={reel.hlsUrl || reel.videoUrl}
                        playing={isPlaying && isActive}
                        loop
                        muted={isMuted}
                        playsinline
                        width="100%"
                        height="100%"
                        style={{ objectFit: 'cover' }}
                        onReady={() => { setIsReady(true); setIsPlaying(true); }}
                        onError={() => setError(true)}
                        config={{
                            file: {
                                attributes: {
                                    className: "jefis-camera-preview",
                                    style: { objectFit: 'cover', width: '100%', height: '100%' }
                                }
                            }
                        }}
                    />
                )}

                {!isPlaying && isReady && !error && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <div className="h-20 w-20 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
                            <Play className="h-10 w-10 fill-current ml-1" />
                        </div>
                    </div>
                )}
                
                <div className="absolute bottom-0 left-0 right-0 z-20 p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                    <div className="flex items-center gap-3 mb-4 pointer-events-auto">
                        <Link href={`/profile/${reel.userId}`}>
                            <Avatar className="h-11 w-11 border-2 border-white shadow-xl">
                                <AvatarImage src={userPhoto} />
                                <AvatarFallback className="bg-primary text-white font-black italic">{username[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex flex-col">
                            <p className="text-white font-black italic uppercase tracking-tighter drop-shadow-md leading-none">{username}</p>
                            {reel.isLive && (
                                <span className="text-[7px] font-black uppercase bg-red-600 text-white px-1 py-0.5 rounded mt-1 animate-pulse self-start">Live</span>
                            )}
                        </div>
                    </div>
                    <p className="text-white text-sm font-medium drop-shadow-md line-clamp-2 pr-16 leading-relaxed italic">
                        "{reel.caption || reel.title || 'Broadcast moment'}"
                    </p>
                </div>

                <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-30 pb-[env(safe-area-inset-bottom)]" onClick={(e) => e.stopPropagation()}>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-12 w-12 rounded-full bg-red-600/20 text-red-500 border border-red-500/30"
                        onClick={() => setIsLiveOpen(true)}
                    >
                        <Radio className="h-6 w-6 animate-pulse" />
                    </Button>

                    <div className="flex flex-col items-center gap-1">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className={cn(
                                        "h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", 
                                        isLikedLocal && "text-red-500"
                                    )}
                                    onClick={handleToggleLike}
                                >
                                    <Heart className={cn("h-6 w-6", isLikedLocal && "fill-current")} />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent side="left" className="flex gap-2 p-2 rounded-full bg-black/80 backdrop-blur-md border-white/10">
                                {REACTION_EMOJIS.map(r => (
                                    <button key={r.label} onClick={() => handleReaction(r.label)} className="text-xl p-1 transition-transform active:scale-150">{r.emoji}</button>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{localLikesCount}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1" onClick={() => setIsCommentsOpen(true)}>
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                            <MessageCircle className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{commentsCount}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1" onClick={handleShare}>
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10">
                            <Share2 className="h-6 w-6" />
                        </Button>
                        <span className="text-[10px] font-black text-white drop-shadow-md">{sharesCount}</span>
                    </div>

                    <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/20 text-white border border-white/10", isSaved && "text-yellow-500")} onClick={handleSave}>
                        <Bookmark className={cn("h-6 w-6", isSaved && "fill-current")} />
                    </Button>

                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/20 text-white border border-white/10" onClick={() => setIsMuted(!isMuted)}>
                        {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                    </Button>
                </div>
            </div>

            <CommentsPanel 
                postId={reel.id} 
                contentType="reel" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                commentCount={commentsCount}
            />

            {isLiveOpen && (
                <LiveStream roomId={reel.id} onClose={() => setIsLiveOpen(false)} isHost={user?.uid === reel.userId} />
            )}
        </div>
    );
}
