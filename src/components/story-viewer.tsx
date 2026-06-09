'use client';

import { useState, useEffect, useRef } from 'react';
import { updateDoc, doc, arrayUnion, serverTimestamp, increment } from 'firebase/firestore';
import { useFirebase } from '@/firebase';
import { 
    X, 
    Heart, 
    MessageCircle, 
    Send, 
    Loader2, 
    Clock, 
    ShieldCheck, 
    Trash2 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RelativeTime } from '@/components/relative-time';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface StoryViewerProps {
    story: any;
    onClose: () => void;
    currentUserId: string;
}

/**
 * @fileOverview Full-screen immersive Story Viewer.
 * Features progress tracking, real-time likes/comments, and view logging.
 */
export function StoryViewer({ story, onClose, currentUserId }: StoryViewerProps) {
    const { firestore, user } = useFirebase();
    const [hasLiked, setHasLiked] = useState(story.likes?.includes(currentUserId));
    const [comments, setComments] = useState(story.comments || []);
    const [newComment, setNewComment] = useState('');
    const [timeLeft, setTimeLeft] = useState(24);
    const [progress, setProgress] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    // 1. Log View on Mount
    useEffect(() => {
        if (!firestore || !story.userId || !story.id) return;
        const storyRef = doc(firestore, 'users', story.userId, 'stories', story.id);
        
        updateDoc(storyRef, {
            views: arrayUnion({ userId: currentUserId, viewedAt: new Date() }),
            viewsCount: increment(1)
        }).catch(err => console.warn("View logging limited", err));
    }, [firestore, story.userId, story.id, currentUserId]);

    // 2. Progress & Expiry Logic
    useEffect(() => {
        const expiresAt = story.expiresAt?.toDate ? story.expiresAt.toDate() : new Date(story.expiresAt);
        const duration = 7000; // 7 seconds per story
        const interval = 50;
        const step = (interval / duration) * 100;

        const timer = setInterval(() => {
            const now = new Date();
            const hoursLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / 3600000);
            setTimeLeft(Math.max(0, hoursLeft));

            if (hoursLeft <= 0) {
                clearInterval(timer);
                onClose();
                return;
            }

            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(timer);
                    onClose();
                    return 100;
                }
                return prev + step;
            });
        }, interval);

        return () => clearInterval(timer);
    }, [story.expiresAt, onClose]);

    const handleLike = async () => {
        if (!hasLiked && firestore) {
            setHasLiked(true);
            const storyRef = doc(firestore, 'users', story.userId, 'stories', story.id);
            await updateDoc(storyRef, {
                likes: arrayUnion(currentUserId)
            });
        }
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !firestore) return;

        const commentObj = {
            userId: currentUserId,
            userName: user?.displayName || 'Member',
            userAvatar: user?.photoURL || '',
            text: newComment.trim(),
            createdAt: new Date()
        };

        const storyRef = doc(firestore, 'users', story.userId, 'stories', story.id);
        await updateDoc(storyRef, {
            comments: arrayUnion(commentObj),
            commentsCount: increment(1)
        });

        setComments([commentObj, ...comments]);
        setNewComment('');
    };

    const isOwner = currentUserId === story.userId;

    return (
        <div className="fixed inset-0 z-[2000] bg-black flex items-center justify-center animate-in fade-in duration-300">
            <div className="relative w-full max-w-lg h-full md:h-[95vh] bg-zinc-900 shadow-2xl flex flex-col overflow-hidden md:rounded-[3rem]">
                
                {/* Progress Bar */}
                <div className="absolute top-4 left-0 right-0 z-50 px-4">
                    <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full bg-white transition-all duration-75" style={{ width: `${progress}%` }} />
                    </div>
                </div>

                {/* Header */}
                <header className="absolute top-8 left-0 right-0 z-50 px-6 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-xl">
                            <AvatarImage src={story.userAvatar} />
                            <AvatarFallback className="bg-primary text-white font-black italic">{story.userName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="drop-shadow-md">
                            <p className="text-white text-sm font-black italic uppercase tracking-tighter leading-none">{story.userName}</p>
                            <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest mt-0.5 flex items-center gap-1.5">
                                <Clock className="h-2.5 w-2.5" /> Expires in {timeLeft}h
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {isOwner && (
                            <Button variant="ghost" size="icon" className="text-white hover:bg-red-500/20" onClick={() => {}}>
                                <Trash2 className="h-5 w-5" />
                            </Button>
                        )}
                        <Button variant="ghost" size="icon" className="text-white rounded-full hover:bg-white/10" onClick={onClose}>
                            <X className="h-6 w-6" />
                        </Button>
                    </div>
                </header>

                {/* Media Content */}
                <div className="flex-1 relative bg-black">
                    {story.mediaType === 'video' ? (
                        <video src={story.mediaUrl} autoPlay playsInline loop className="h-full w-full object-cover" />
                    ) : (
                        <Image src={story.mediaUrl} alt="Story content" fill sizes="100vw" className="object-cover" />
                    )}
                </div>

                {/* Interaction Footer */}
                <footer className="p-6 bg-gradient-to-t from-black via-black/80 to-transparent z-40 space-y-6">
                    {story.caption && (
                        <p className="text-white text-lg font-medium italic leading-relaxed text-center px-4 animate-in slide-in-from-bottom-2">
                            "{story.caption}"
                        </p>
                    )}
                    
                    <div className="flex items-center gap-3">
                        <div className="flex-1 flex gap-2">
                            <form onSubmit={handleComment} className="flex-1 flex gap-2">
                                <Input 
                                    placeholder="Reply to moment..." 
                                    value={newComment}
                                    onChange={e => setNewComment(e.target.value)}
                                    className="rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/40 h-12 px-6 focus-visible:ring-1" 
                                />
                                <Button type="submit" size="icon" className="h-12 w-12 rounded-full bg-primary text-white shadow-xl shrink-0" disabled={!newComment.trim()}>
                                    <Send className="h-5 w-5" />
                                </Button>
                            </form>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={cn("h-12 w-12 rounded-full border border-white/10 transition-all", hasLiked ? "text-red-500 bg-red-500/10 border-red-500/20" : "text-white bg-white/5")}
                            onClick={handleLike}
                        >
                            <Heart className={cn("h-6 w-6", hasLiked && "fill-current")} />
                        </Button>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <ShieldCheck className="h-3 w-3 text-green-500" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Secure Ecosystem Delivery</span>
                         </div>
                         <span className="text-[9px] font-black uppercase tracking-widest text-white/40">{story.viewsCount || 0} Views</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
