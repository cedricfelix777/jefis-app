
'use client';

import type { SocialPost } from '@/lib/social-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Heart, Share2, MoreHorizontal, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { useState } from 'react';

export function SocialPostCard({ post }: { post: SocialPost }) {
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(post.likes);

    const handleLike = () => {
        setLiked(!liked);
        setLikeCount(liked ? likeCount - 1 : likeCount + 1);
        // In a real app, this would also trigger a non-blocking update to Firestore
    };

    return (
        <Card>
            <CardHeader className="flex-row items-center gap-4">
                <Link href={`/profile/${post.userId}`}>
                    <Avatar>
                        <AvatarImage src={post.userAvatar} alt={post.userName} />
                        <AvatarFallback>{post.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                </Link>
                <div className="flex-1">
                    <Link href={`/profile/${post.userId}`} className="font-semibold hover:underline">{post.userName}</Link>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                    </p>
                </div>
                <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-5 w-5" />
                </Button>
            </CardHeader>
            <CardContent>
                {post.content && <p className="mb-4 whitespace-pre-wrap">{post.content}</p>}
                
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

            </CardContent>
            <CardFooter className="flex justify-between items-center border-t pt-4">
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="h-5 w-5" />
                    <span>{post.views.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={handleLike}>
                        <Heart className={`mr-2 h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                        {likeCount}
                    </Button>
                    <Button variant="ghost" size="sm">
                        <MessageCircle className="mr-2 h-5 w-5" />
                        {post.comments?.length || 0}
                    </Button>
                    <Button variant="ghost" size="sm">
                        <Share2 className="mr-2 h-5 w-5" />
                        Share
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}

