'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Heart, Share2, Eye, Send, ThumbsUp, Bookmark, File as FileIcon, FileArchive, FileSpreadsheet, FileText, Presentation, Download, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, CSSProperties, useRef, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';
import { VerificationBadge } from './verification-badge';
import { UserActionsMenu } from './user-actions-menu';
import { RelativeTime } from './relative-time';
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from 'firebase/firestore';
import { moderateContent } from '@/ai/flows/moderation-flow';
import { LazyVideo } from './lazy-video';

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

const getFileIcon = (fileName?: string) => {
    if (!fileName) return <FileIcon className="h-10 w-10 text-muted-foreground" />;
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'pdf': return <FileText className="h-10 w-10 text-destructive" />;
        case 'zip':
        case 'rar': return <FileArchive className="h-10 w-10 text-primary" />;
        case 'docx':
        case 'doc': return <FileText className="h-10 w-10 text-blue-500" />;
        case 'xlsx':
        case 'xls':
        case 'csv': return <FileSpreadsheet className="h-10 w-10 text-green-500" />;
        case 'pptx':
        case 'ppt': return <Presentation className="h-10 w-10 text-orange-500" />;
        default: return <FileIcon className="h-10 w-10 text-muted-foreground" />;
    }
}

export function SocialPostCard({ post }: { post: any }) {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-social-posts', []);
    const [commentText, setCommentText] = useState("");
    const [isModerating, setIsModerating] = useState(false);
    const lastTap = useRef<number>(0);

    const isLiked = post.likedBy?.includes(user?.uid);
    const isSaved = savedItems.includes(post.id);
    const comments = post.comments || [];

    // Attachment validation: strictly check for real cloud URLs
    const hasValidAttachment = post.mediaType === 'file' && post.mediaUrl && post.mediaUrl.startsWith('http') && !post.mediaUrl.includes('localhost');

    const handleSaveToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        let newSavedItems;
        if (isSaved) {
            newSavedItems = savedItems.filter(id => id !== post.id);
            toast({ title: "Unsaved", description: "Post removed from your saved items." });
        } else {
            newSavedItems = [...savedItems, post.id];
            toast({ title: "Saved!", description: "Post added to your saved items." });
        }
        setSavedItems(newSavedItems);
    }

    const handleLike = async (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (!user || !firestore) return router.push('/login');
        
        const postRef = doc(firestore, 'socialPosts', post.id);
        try {
            if (isLiked) {
                await updateDoc(postRef, {
                    likes: increment(-1),
                    likedBy: arrayRemove(user.uid)
                });
            } else {
                await updateDoc(postRef, {
                    likes: increment(1),
                    likedBy: arrayUnion(user.uid)
                });
                toast({ title: "Liked! ❤️" });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleCommentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore || !commentText.trim()) return;

        setIsModerating(true);
        try {
            const safety = await moderateContent(commentText, 'comment');
            if (!safety.isSafe) {
                toast({ variant: 'destructive', title: "Safety Warning", description: safety.reason });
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

            const postRef = doc(firestore, 'socialPosts', post.id);
            await updateDoc(postRef, {
                comments: arrayUnion(commentObj),
                commentsCount: increment(1)
            });

            setCommentText("");
            toast({ title: "Comment broadcasted! ✨" });
        } catch (err) {
            toast({ variant: 'destructive', title: "Sync failed" });
        } finally {
            setIsModerating(false);
        }
    };

    const deleteComment = async (comment: any) => {
        if (!user || !firestore) return;
        try {
            const postRef = doc(firestore, 'socialPosts', post.id);
            await updateDoc(postRef, {
                comments: arrayRemove(comment),
                commentsCount: increment(-1)
            });
            toast({ title: "Comment removed" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Delete failed" });
        }
    };

    const handleVideoDoubleTap = (e: React.MouseEvent) => {
        const now = Date.now();
        if (now - lastTap.current < 300) {
            if (!isLiked) handleLike();
        }
        lastTap.current = now;
    };

    const contentStyle: CSSProperties = {
        fontWeight: post.contentStyle?.fontWeight || 'normal',
        fontStyle: post.contentStyle?.fontStyle || 'normal',
        fontFamily: fontFamilies[post.contentStyle?.fontFamily || 'font-1'],
        fontSize: fontSizes[post.contentStyle?.fontSize || 'normal'],
        textAlign: post.contentStyle?.textAlign || 'left',
    };

    return (
        <Card onClick={handleVideoDoubleTap} className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card mb-8">
            <CardHeader className="flex-row items-center gap-4 p-6">
                <Link href={`/profile/${post.userId}`}>
                    <Avatar className="h-12 w-12 border-2 border-primary/10 shadow-sm">
                        <AvatarImage src={post.userAvatar} alt={post.userName} />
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
                 <UserActionsMenu
                  reportedUserId={post.userId}
                  reportedContentId={post.id}
                  reportedContentType="post"
                />
            </CardHeader>
            <CardContent className="px-6 pb-6">
                {post.content && (
                    <div
                        className={cn(
                            "p-6 rounded-[2rem] mb-4 min-h-[120px] flex items-center justify-center relative overflow-hidden",
                            post.contentBackgroundImageUrl ? "bg-cover bg-center text-white" : "bg-muted/30"
                        )}
                        style={post.contentBackgroundImageUrl ? { backgroundImage: `url(${post.contentBackgroundImageUrl})` } : {}}
                    >
                        {post.contentBackgroundImageUrl && <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />}
                        <p 
                            className="whitespace-pre-wrap relative z-10 w-full" 
                            style={contentStyle}
                        >
                            {post.content}
                        </p>
                    </div>
                )}
                
                {post.mediaType === 'image' && post.mediaUrl && (
                    <div className="relative aspect-video w-full rounded-[2rem] overflow-hidden shadow-md border bg-muted">
                        <Image 
                          src={post.mediaUrl} 
                          alt="Post media" 
                          fill 
                          className="object-cover" 
                          sizes="(max-width: 640px) 100vw, 600px"
                        />
                    </div>
                )}
                {post.mediaType === 'video' && post.mediaUrl && (
                    <LazyVideo 
                      src={post.mediaUrl} 
                      className="aspect-video w-full rounded-[2rem] shadow-md border"
                      controls 
                      playsInline 
                    />
                )}
                {hasValidAttachment && post.mediaMetadata && (
                    <div className="border-2 border-dashed rounded-3xl p-5 flex items-center justify-between gap-4 bg-muted/10 transition-all hover:bg-muted/20 animate-in fade-in">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="h-14 w-14 rounded-2xl bg-background flex items-center justify-center shadow-inner">
                                {getFileIcon(post.mediaMetadata.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-black uppercase italic tracking-tighter text-sm truncate">{post.mediaMetadata.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] font-black uppercase text-primary/60 px-2 py-0.5 rounded-full bg-primary/5 border border-primary/10">
                                        {post.mediaMetadata.size ? `${(post.mediaMetadata.size / (1024 * 1024)).toFixed(2)} MB` : 'Size unknown'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        {post.allowDownload !== false && (
                            <Button asChild variant="ghost" size="icon" className="rounded-full h-12 w-12 shrink-0 bg-primary/10 text-primary hover:bg-primary hover:text-white shadow-sm">
                                <a href={post.mediaUrl} download={post.mediaMetadata.name} target="_blank" rel="noopener noreferrer">
                                    <Download className="h-6 w-6" />
                                </a>
                            </Button>
                        )}
                    </div>
                )}

                 {post.caption && <p className="mt-4 text-sm font-medium italic opacity-80">"{post.caption}"</p>}
            </CardContent>
            <CardFooter className="flex justify-between items-center px-6 py-4 bg-muted/10">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" onClick={handleLike} className={cn("rounded-full gap-2", isLiked && "text-red-500 bg-red-50")}>
                        <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
                        <span className="font-black text-[10px]">{post.likes || 0}</span>
                    </Button>
                    <Sheet>
                        <SheetTrigger asChild>
                             <Button variant="ghost" size="sm" className="rounded-full gap-2">
                                <MessageCircle className="h-5 w-5" />
                                <span className="font-black text-[10px]">{comments.length}</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-[80vh] flex flex-col rounded-t-[3rem] border-none shadow-2xl">
                            <SheetHeader className="text-left p-6 border-b">
                                <SheetTitle className="text-2xl font-black italic uppercase tracking-tighter">Community Talk ({comments.length})</SheetTitle>
                            </SheetHeader>
                            <ScrollArea className="flex-1 p-6">
                                <div className="space-y-6">
                                    {comments.length > 0 ? comments.map((comment: any) => (
                                        <div key={comment.id} className="flex items-start gap-4 group">
                                            <Avatar className="h-10 w-10 border shadow-sm">
                                                <AvatarImage src={comment.userAvatar} />
                                                <AvatarFallback>{comment.userName?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className='flex-1 space-y-1'>
                                                <div className="flex items-center justify-between">
                                                    <span className="font-bold text-sm">{comment.userName}</span>
                                                    {user?.uid === comment.userId && (
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteComment(comment)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                                <p className='text-sm bg-muted/40 p-4 rounded-2xl rounded-tl-none font-medium italic'>"{comment.text}"</p>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="py-20 text-center opacity-20 italic">No community talk yet. 🌿</div>
                                    )}
                                </div>
                            </ScrollArea>
                            <div className="p-6 border-t bg-background pb-12">
                                <form className="flex items-center gap-3 max-w-2xl mx-auto" onSubmit={handleCommentSubmit}>
                                    <Avatar className="h-10 w-10 border shrink-0">
                                        <AvatarImage src={user?.photoURL || undefined} />
                                        <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                    </Avatar>
                                    <Input 
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        placeholder="Add to the conversation..." 
                                        className="flex-1 rounded-full h-12 border-none bg-muted/50 px-6 font-medium" 
                                        disabled={!user || isModerating} 
                                    />
                                    <Button type="submit" size="icon" className="rounded-full h-12 w-12 shadow-lg shrink-0" disabled={!user || !commentText.trim() || isModerating}>
                                        {isModerating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                    </Button>
                                </form>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isSaved && "text-yellow-500 bg-yellow-50")} onClick={handleSaveToggle}>
                        <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} />
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
