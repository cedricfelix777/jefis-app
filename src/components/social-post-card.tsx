'use client';

import type { SocialPost } from '@/lib/social-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Heart, Share2, Eye, Send, ThumbsUp, Bookmark, File as FileIcon, FileArchive, FileSpreadsheet, FileText, Presentation, Download } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { useState, CSSProperties, useRef } from 'react';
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

const formatFileSize = (bytes?: number) => {
    if (bytes === undefined) return '';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}


export function SocialPostCard({ post }: { post: SocialPost }) {
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(post.likes);
    const [commentText, setCommentText] = useState("");
    const { user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-social-posts', []);
    const lastTap = useRef<number>(0);

    const isSaved = savedItems.includes(post.id);

    const handleSaveToggle = () => {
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

    const checkAuth = () => {
        if (!user) {
            toast({
                variant: 'destructive',
                title: 'Please log in',
                description: 'You need to be logged in to interact with posts.',
            });
            router.push('/login');
            return false;
        }
        return true;
    };

    const handleDoubleTap = (e: React.MouseEvent | React.TouchEvent) => {
        const now = Date.now();
        const DOUBLE_TAP_DELAY = 300;
        if (now - lastTap.current < DOUBLE_TAP_DELAY) {
            e.preventDefault();
            e.stopPropagation();
            if (!liked) handleLike();
            toast({
                title: "Liked!",
                description: `You double-tapped to like ${post.userName}'s post.`,
            });
        }
        lastTap.current = now;
    };

    const sendPushNotification = async (receiverId: string, title: string, body: string, data?: any) => {
        try {
            await fetch('/api/send-notification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ receiverId, title, body, data }),
            });
        } catch (err) {
            console.error("Push notification failed:", err);
        }
    };

    const handleLike = () => {
        if (!checkAuth()) return;
        const newLiked = !liked;
        setLiked(newLiked);
        setLikeCount(newLiked ? likeCount + 1 : likeCount - 1);
        
        if (newLiked && post.userId !== user?.uid) {
            sendPushNotification(
                post.userId,
                "New Like",
                `${user?.displayName || 'Someone'} liked your post.`,
                { postId: post.id, type: 'post_like' }
            );
        }
    };

    const handleCommentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!checkAuth()) return;
        if (!commentText.trim()) return;

        // In a real app, save to Firestore here. For now, trigger notification.
        if (post.userId !== user?.uid) {
            sendPushNotification(
                post.userId,
                "New Comment",
                `${user?.displayName || 'Someone'} commented on your post: "${commentText.substring(0, 30)}..."`,
                { postId: post.id, type: 'post_comment' }
            );
        }

        toast({ title: "Comment posted!" });
        setCommentText("");
    }
    
    const handleShare = async () => {
        const shareData = {
          title: `Post by ${post.userName}`,
          text: post.content,
          url: window.location.origin + '/socialize', // In a real app, you'd link to the specific post
        };
        try {
          await navigator.share(shareData);
        } catch (err) {
          navigator.clipboard.writeText(shareData.url);
          toast({
            title: "Link Copied",
            description: "Sharing failed, so a link was copied to your clipboard.",
          });
        }
      };

      const contentStyle: CSSProperties = {
        fontWeight: post.contentStyle?.fontWeight || 'normal',
        fontStyle: post.contentStyle?.fontStyle || 'normal',
        color: post.contentStyle?.color || 'hsl(var(--foreground))',
        fontFamily: fontFamilies[post.contentStyle?.fontFamily || 'font-1'],
        fontSize: fontSizes[post.contentStyle?.fontSize || 'normal'],
        textDecoration: post.contentStyle?.textDecoration || 'none',
        backgroundColor: post.contentStyle?.backgroundColor || 'transparent',
      };
    
      const captionStyle: CSSProperties = {
        fontWeight: post.captionStyle?.fontWeight || 'normal',
        fontStyle: post.captionStyle?.fontStyle || 'normal',
        color: post.captionStyle?.color || 'hsl(var(--foreground))',
        fontFamily: fontFamilies[post.captionStyle?.fontFamily || 'font-1'],
        fontSize: fontSizes[post.captionStyle?.fontSize || 'small'],
        textDecoration: post.captionStyle?.textDecoration || 'none',
        backgroundColor: post.captionStyle?.backgroundColor || 'transparent',
      };

    return (
        <Card onClick={handleDoubleTap}>
            <CardHeader className="flex-row items-center gap-4">
                <Link href={`/profile/${post.userId}`}>
                    <Avatar>
                        <AvatarImage src={post.userAvatar} alt={post.userName} />
                        <AvatarFallback>{post.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <Link href={`/profile/${post.userId}`} className="font-semibold hover:underline">{post.userName}</Link>
                        <VerificationBadge status={post.userVerificationStatus} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                    </p>
                </div>
                 <UserActionsMenu
                  reportedUserId={post.userId}
                  reportedContentId={post.id}
                  reportedContentType="post"
                />
            </CardHeader>
            <CardContent>
                {post.content && (
                    <div
                        className="p-4 rounded-lg mb-4 bg-cover bg-center min-h-[100px] flex items-center justify-center"
                        style={{ backgroundImage: post.contentBackgroundImageUrl ? `url(${post.contentBackgroundImageUrl})` : 'none' }}
                    >
                        <p 
                            className="whitespace-pre-wrap" 
                            style={{ 
                                ...contentStyle,
                                color: post.contentBackgroundImageUrl ? '#FFFFFF' : contentStyle.color,
                                backgroundColor: post.contentBackgroundImageUrl ? 'rgba(0,0,0,0.4)' : contentStyle.backgroundColor,
                                padding: post.contentBackgroundImageUrl ? '1rem' : 0,
                                borderRadius: post.contentBackgroundImageUrl ? '0.5rem' : 0,
                                width: '100%',
                                textAlign: 'center',
                            }}
                        >
                            {post.content}
                        </p>
                    </div>
                )}
                
                {post.mediaType === 'image' && post.mediaUrl && (
                    <div className="relative aspect-video w-full rounded-lg overflow-hidden">
                        <Image src={post.mediaUrl} alt="Post image" fill className="object-cover" />
                    </div>
                )}
                {post.mediaType === 'video' && post.mediaUrl && (
                    <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
                        <video src={post.mediaUrl} className="w-full h-full object-contain" controls playsInline />
                    </div>
                )}
                {post.mediaType === 'file' && post.mediaUrl && post.mediaMetadata && (
                    <div className="border rounded-lg p-4 flex items-center gap-4 bg-muted/50">
                        {getFileIcon(post.mediaMetadata.name)}
                        <div className="flex-1">
                            <p className="font-semibold truncate">{post.mediaMetadata.name}</p>
                            <p className="text-sm text-muted-foreground">{formatFileSize(post.mediaMetadata.size)}</p>
                        </div>
                        <Button asChild variant="outline" size="icon">
                            <a href={post.mediaUrl} download={post.mediaMetadata.name}>
                                <Download className="h-5 w-5" />
                            </a>
                        </Button>
                    </div>
                )}

                 {post.caption && <p className="mt-2 text-sm" style={captionStyle}>{post.caption}</p>}
            </CardContent>
            <CardFooter className="flex justify-between items-center border-t pt-4">
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="h-5 w-5" />
                    <span>{post.views.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={handleLike}>
                        <Heart className={`mr-2 h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                        {likeCount}
                    </Button>
                    <Sheet>
                        <SheetTrigger asChild>
                             <Button variant="ghost" size="sm">
                                <MessageCircle className="mr-2 h-5 w-5" />
                                {post.comments?.length || 0}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-[80vh] flex flex-col">
                            <SheetHeader className="text-left">
                                <SheetTitle>Comments ({post.comments?.length || 0})</SheetTitle>
                            </SheetHeader>
                            <ScrollArea className="flex-1 -mx-6 px-6">
                                <div className="space-y-4 py-4">
                                    {post.comments && post.comments.length > 0 ? post.comments.map((comment: any) => (
                                        <div key={comment.id} className="flex items-start gap-3">
                                            <Avatar className="h-8 w-8 border">
                                                <AvatarImage src={comment.user.avatarUrl} alt={comment.user.name} />
                                                <AvatarFallback>{comment.user.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className='flex-1'>
                                                <p><span className="font-semibold text-sm hover:underline">{comment.user.name}</span> <span className='text-sm'>{comment.text}</span></p>
                                                <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                                                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => {}}>
                                                        <ThumbsUp className={`h-3 w-3 mr-1`} />
                                                        0
                                                    </Button>
                                                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => {}}>
                                                        Reply
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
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
                                    <Input 
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        placeholder="Add a comment..." 
                                        className="flex-1" 
                                        disabled={!user} 
                                    />
                                    <Button type="submit" size="icon" disabled={!user || !commentText.trim()}>
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </form>
                            </div>
                        </SheetContent>
                    </Sheet>
                    <Button variant="ghost" size="sm" onClick={handleShare}>
                        <Share2 className="mr-2 h-5 w-5" />
                        Share
                    </Button>
                     <Button variant="ghost" size="sm" onClick={handleSaveToggle}>
                        <Bookmark className={cn("mr-2 h-5 w-5", isSaved && "fill-yellow-400 text-yellow-400")} />
                        Save
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
