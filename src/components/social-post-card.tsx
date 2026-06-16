'use client';

import React, { useState, CSSProperties, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    MessageCircle, 
    Heart, 
    Send, 
    Bookmark, 
    File as FileIcon, 
    FileArchive, 
    FileSpreadsheet, 
    FileText, 
    Presentation, 
    Download, 
    Loader2,
    Share2
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';
import { VerificationBadge } from './verification-badge';
import { UserActionsMenu } from './user-actions-menu';
import { RelativeTime } from './relative-time';
import { doc, updateDoc, arrayUnion, arrayRemove, increment, setDoc, serverTimestamp } from 'firebase/firestore';
import { LazyVideo } from './lazy-video';
import { CommentsPanel } from './CommentsPanel';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';

const fontFamilies: Record<string, string> = {
    'font-1': 'var(--font-sans)',
    'font-2': 'var(--font-serif)',
    'font-3': 'var(--font-mono)',
};
  
const fontSizes: Record<string, string> = {
    'small': '0.75rem',
    'normal': '1rem',
    'big': '1.5rem',
};

const REACTION_EMOJIS = [
    { emoji: "❤️", label: "heart" },
    { emoji: "😂", label: "haha" },
    { emoji: "😮", label: "wow" },
    { emoji: "😢", label: "sad" },
    { emoji: "🔥", label: "fire" }
];

export function SocialPostCard({ post }: { post: any }) {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    const isLiked = post.likedBy?.includes(user?.uid);

    const handleSaveToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !firestore) return router.push('/login');
        
        audioManager.vibrate(30);
        const saveRef = doc(firestore, 'users', user.uid, 'savedItems', post.id);
        
        try {
            await setDoc(saveRef, {
                itemId: post.id,
                type: 'post',
                savedAt: serverTimestamp(),
                content: post.content?.substring(0, 100),
                userName: post.userName
            });
            setIsSaved(true);
            toast({ title: "Saved to Vault! 🔖" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Could not save post" });
        }
    }

    const handleReaction = async (label: string) => {
        if (!user || !firestore) return router.push('/login');
        
        audioManager.vibrate(30);
        const postRef = doc(firestore, 'socialPosts', post.id);
        
        try {
            await updateDoc(postRef, { 
                likes: increment(1), 
                likedBy: arrayUnion(user.uid),
                [`reactions.${label}`]: increment(1)
            });
            toast({ title: `Reacted with ${label}! ✨` });
        } catch (error) { console.error(error); }
    };

    const handleShare = () => {
        audioManager.vibrate(20);
        const url = `${window.location.origin}/post/${post.id}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗", description: "Share this link in your messages." });
    };

    const contentStyle: CSSProperties = {
        fontWeight: post.contentStyle?.fontWeight || 'normal',
        fontStyle: post.contentStyle?.fontStyle || 'normal',
        fontFamily: fontFamilies[post.contentStyle?.fontFamily || 'font-1'],
        fontSize: fontSizes[post.contentStyle?.fontSize || 'normal'],
        textAlign: post.contentStyle?.textAlign || 'left',
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, ease: "easeOut" }}
            >
                <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card mb-8">
                    <CardHeader className="flex-row items-center gap-4 p-6">
                        <Link href={`/profile/${post.userId}`}>
                            <Avatar className="h-12 w-12 border-2 border-primary/10 shadow-sm">
                                <AvatarImage src={post.userAvatar} />
                                <AvatarFallback>{post.userName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <Link href={`/profile/${post.userId}`} className="font-black italic uppercase tracking-tighter text-sm hover:text-primary transition-colors">{post.userName}</Link>
                                <VerificationBadge status={post.userVerificationStatus === 'verified'} />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-30">
                                <RelativeTime date={post.createdAt} />
                            </p>
                        </div>
                        <UserActionsMenu reportedUserId={post.userId} reportedContentId={post.id} reportedContentType="post" />
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                        {post.content && (
                            <div className={cn("p-6 rounded-[2rem] mb-4 min-h-[120px] flex items-center justify-center relative overflow-hidden", post.contentBackgroundImageUrl ? "bg-cover bg-center text-white" : "bg-muted/30")} style={post.contentBackgroundImageUrl ? { backgroundImage: `url(${post.contentBackgroundImageUrl})` } : {}}>
                                {post.contentBackgroundImageUrl && <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />}
                                <p className="whitespace-pre-wrap relative z-10 w-full" style={contentStyle}>{post.content}</p>
                            </div>
                        )}
                        {post.mediaType === 'image' && post.mediaUrl && (
                            <div className="relative aspect-video w-full rounded-[2rem] overflow-hidden shadow-md border bg-muted">
                                <Image src={post.mediaUrl} alt="Post media" fill className="object-cover" sizes="(max-width: 640px) 100vw, 600px" />
                            </div>
                        )}
                        {post.mediaType === 'video' && post.mediaUrl && (
                            <LazyVideo src={post.mediaUrl} className="aspect-video w-full rounded-[2rem] shadow-md border" controls playsInline />
                        )}
                        {post.caption && <p className="mt-4 text-sm font-medium italic opacity-80">"{post.caption}"</p>}
                    </CardContent>
                    <CardFooter className="flex justify-between items-center px-6 py-4 bg-muted/10">
                        <div className="flex items-center gap-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <motion.div whileTap={{ scale: 0.9 }}>
                                        <Button variant="ghost" size="sm" className={cn("rounded-full gap-2 transition-colors", isLiked && "text-red-500 bg-red-50")}>
                                            <motion.div
                                                animate={{ scale: isLiked ? [1, 1.3, 1] : 1 }}
                                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                            >
                                                <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
                                            </motion.div>
                                            <span className="font-black text-[10px]">{post.likes || 0}</span>
                                        </Button>
                                    </motion.div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="top" className="flex gap-2 p-2 rounded-full bg-background shadow-2xl border-none">
                                    {REACTION_EMOJIS.map(r => (
                                        <motion.button 
                                            key={r.label} 
                                            onClick={() => handleReaction(r.label)} 
                                            className="text-xl p-1"
                                            whileHover={{ scale: 1.3 }}
                                            whileTap={{ scale: 0.8 }}
                                        >
                                            {r.emoji}
                                        </motion.button>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <motion.div whileTap={{ scale: 0.9 }}>
                                <Button variant="ghost" size="sm" className="rounded-full gap-2" onClick={() => setIsCommentsOpen(true)}>
                                    <MessageCircle className="h-5 w-5" />
                                    <span className="font-black text-[10px]">{post.commentsCount || 0}</span>
                                </Button>
                            </motion.div>
                            
                            <motion.div whileTap={{ scale: 0.9 }}>
                                <Button variant="ghost" size="sm" className="rounded-full h-10 w-10" onClick={handleShare}>
                                    <Share2 className="h-5 w-5" />
                                </Button>
                            </motion.div>
                        </div>
                        
                        <motion.div whileTap={{ scale: 0.9 }}>
                            <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10 transition-colors", isSaved && "text-yellow-500 bg-yellow-50")} onClick={handleSaveToggle}>
                                <motion.div
                                    animate={{ scale: isSaved ? [1, 1.2, 1] : 1 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                >
                                    <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} />
                                </motion.div>
                            </Button>
                        </motion.div>
                    </CardFooter>
                </Card>
            </motion.div>

            <CommentsPanel 
                postId={post.id} 
                contentType="post" 
                isOpen={isCommentsOpen} 
                onClose={() => setIsCommentsOpen(false)}
                commentCount={post.commentsCount}
            />
        </>
    );
}