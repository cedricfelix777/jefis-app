
'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useDoc, useFirebase, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { type Comment as CommentType } from "@/lib/data";
import { products } from "@/lib/data";
import { collection, serverTimestamp, query, orderBy, doc, where } from "firebase/firestore";
import { MapPin, Phone as PhoneIcon, Send, Laptop, Star, Smartphone, Heart, Share2, UserPlus, Check, MessageSquare, ThumbsUp, PhoneCall } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter, useParams } from "next/navigation";
import { useState } from "react";
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const product = products.find((p) => p.id === id);
  const router = useRouter();
  const { firestore, user } = useFirebase();
  const { toast } = useToast();

  const [message, setMessage] = useState("");
  const [liked, setLiked] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const currentUserProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: currentUserProfile } = useDoc<{ bio?: string }>(currentUserProfileRef);

  const followDocRef = useMemoFirebase(() => {
    if (!user || !product) return null;
    return doc(firestore, 'users', user.uid, 'following', product.seller.id);
  }, [firestore, user, product]);

  const { data: followDoc } = useDoc(followDocRef);
  const isFollowing = !!followDoc;

  const commentsQuery = useMemoFirebase(() => {
    if (!product || !firestore) return null;
    const commentsCollectionRef = collection(firestore, 'phoneListings', product.id, 'comments');
    return query(commentsCollectionRef, orderBy('datePublished', 'asc'));
  }, [firestore, product]);

  const { data: comments, isLoading: commentsLoading } = useCollection<CommentType>(commentsQuery);

  const topLevelComments = React.useMemo(() => comments?.filter(c => !c.parentCommentId), [comments]);
  const replies = React.useMemo(() => comments?.filter(c => c.parentCommentId), [comments]);

  if (!product) {
    notFound();
  }

  const showLoginToast = () => {
    toast({
        variant: "destructive",
        title: "Authentication Required",
        description: "Please log in to perform this action.",
    });
    router.push('/login');
  }
  
  const checkBio = () => {
    if (!currentUserProfile?.bio) {
        toast({
            variant: "destructive",
            title: "Profile Incomplete",
            description: "Please complete your bio before you can interact.",
            // TODO: Add action to go to edit profile page
        });
        return false;
    }
    return true;
  }

  const handleSendMessage = () => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;
    if (!message.trim() || !commentsQuery || !product) return;

    const newComment = {
        text: message,
        userId: user.uid,
        userName: user.displayName || "Anonymous",
        userAvatar: user.photoURL || "",
        phoneListingId: product.id,
        datePublished: serverTimestamp(),
        parentCommentId: replyingTo,
        likes: 0,
    };
    addDocumentNonBlocking(commentsQuery.converter ? commentsQuery.withConverter(null) : commentsQuery, newComment);

    // Also send a notification to the product seller
    if (user.uid !== product.seller.id) {
        const sellerNotifRef = collection(firestore, 'users', product.seller.id, 'notifications');
        addDocumentNonBlocking(sellerNotifRef, {
            type: 'comment',
            content: `${user.displayName || 'Someone'} commented on your post: "${product.brand} ${product.model}"`,
            timestamp: serverTimestamp(),
            isRead: false,
        });
    }

    setMessage("");
    setReplyingTo(null);
  }
  
  const handleLikeComment = (comment: CommentType) => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;
    if (!commentsQuery) return;
  
    const commentRef = doc(commentsQuery.converter ? commentsQuery.withConverter(null) : commentsQuery, comment.id);
    updateDocumentNonBlocking(commentRef, { likes: (comment.likes || 0) + 1 });

    // Send notification to the comment author
     if (comment.userId !== user.uid) {
        const commentAuthorNotifRef = collection(firestore, 'users', comment.userId, 'notifications');
        addDocumentNonBlocking(commentAuthorNotifRef, {
            type: 'like',
            content: `${user.displayName || 'Someone'} liked your comment: "${comment.text.substring(0, 30)}..."`,
            timestamp: serverTimestamp(),
            isRead: false,
        });
    }
  };

  const handleStartCall = () => {
    if (!user || !product) return showLoginToast();
    if (!checkBio()) return;

    toast({
        title: "Starting Call...",
        description: `Calling ${product.seller.name}. This is a prototype feature.`,
    });

    // In a real app, this would initiate a WebRTC call.
    // Here we'll simulate a missed call after a timeout.
    setTimeout(() => {
        // Send a "missed call" notification to the seller
        if (!user || !product) return;
        const sellerNotifRef = collection(firestore, 'users', product.seller.id, 'notifications');
        addDocumentNonBlocking(sellerNotifRef, {
            type: 'missed_call',
            content: `You have a missed call from ${user.displayName || 'a user'}.`,
            timestamp: serverTimestamp(),
            isRead: false,
        });

        toast({
            variant: "destructive",
            title: "Call Not Answered",
            description: `${product.seller.name} did not answer. They will be notified of your missed call.`,
        });
    }, 2 * 60 * 1000); // 2 minute timeout
  };

  const handleMessageSeller = () => {
     if (!user) return showLoginToast();
     document.getElementById('comments-section')?.focus();
  }


  const handleLike = () => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;

    // This is a local state update, for a real feature, this should be in Firestore
    const newLikedState = !liked;
    setLiked(newLikedState);
    product.likes += newLikedState ? 1 : -1;
    
    // Notify the seller
    if (newLikedState && user.uid !== product.seller.id) {
        const sellerNotifRef = collection(firestore, 'users', product.seller.id, 'notifications');
        addDocumentNonBlocking(sellerNotifRef, {
            type: 'like',
            content: `${user.displayName || 'Someone'} liked your post: "${product.brand} ${product.model}"`,
            timestamp: serverTimestamp(),
            isRead: false,
        });
    }
  }

  const handleFollowToggle = () => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;
    if (!followDocRef || !product) return;

    if (isFollowing) {
        // Unfollow
        deleteDocumentNonBlocking(followDocRef);
        toast({
            title: "Unfollowed",
            description: `You are no longer following ${product.seller.name}.`,
        });
    } else {
        // Follow
        setDocumentNonBlocking(followDocRef, {
            followingId: product.seller.id,
            followerId: user?.uid,
            timestamp: serverTimestamp()
        }, {});
        toast({
            title: "Followed",
            description: `You are now following ${product.seller.name}.`,
        });
    }
  }

  const handleShare = async () => {
    if (!product) return;
    const shareData = {
      title: `${product.brand} ${product.model}`,
      text: `Check out this ${product.brand} ${product.model} on Simu Ze2!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error sharing:', error);
        navigator.clipboard.writeText(window.location.href);
        toast({
          title: 'Link Copied',
          description: 'Sharing failed, so the link was copied to your clipboard.',
        });
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link Copied',
        description: 'The product link has been copied to your clipboard.',
      });
    }
  };

  const getCategoryIcon = () => {
    switch (product.category) {
      case 'Laptop':
        return <Laptop className="mr-2 h-5 w-5 text-muted-foreground" />;
      case 'Accessory':
        return <Star className="mr-2 h-5 w-5 text-muted-foreground" />;
      case 'Phone':
      default:
        return <Smartphone className="mr-2 h-5 w-5 text-muted-foreground" />;
    }
  }

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4 pb-24">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <Carousel className="w-full">
            <CarouselContent>
                {product.imageUrls.map((url, index) => (
                    <CarouselItem key={index}>
                        <div className="relative aspect-[3/4] rounded-lg overflow-hidden shadow-lg">
                            <Image
                                src={url}
                                alt={`${product.brand} ${product.model} - image ${index + 1}`}
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                                data-ai-hint={product.imageHints[index]}
                            />
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious className="left-4" />
            <CarouselNext className="right-4" />
        </Carousel>

        <div className="flex flex-col gap-6">
          <div>
            <div className="flex items-center text-muted-foreground text-sm mb-2">
                {getCategoryIcon()}
                <span>{product.category}</span>
                <span className="mx-2">•</span>
                <time dateTime={product.postedAt}>{formatDistanceToNow(new Date(product.postedAt), { addSuffix: true })}</time>
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold font-headline">{product.brand} {product.model}</h1>
            <p className="text-2xl font-bold text-primary mt-2">
              {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency }).format(product.price)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant={product.status === 'New' ? 'default' : 'secondary'}>{product.status}</Badge>
                <Badge variant="outline">{product.color}</Badge>
                <Badge variant="outline">{product.storage}</Badge>
            </div>
          </div>
          
          <p className="text-foreground/80 leading-relaxed">{product.description}</p>
          
          <Card>
            <CardHeader className='flex-row items-center justify-between'>
              <CardTitle>Seller Information</CardTitle>
              <Button variant={isFollowing ? 'default': 'outline'} size="sm" onClick={handleFollowToggle} disabled={!user || user?.uid === product.seller.id}>
                {isFollowing ? <Check className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Link href={`/profile/${product.seller.id}`} className="flex items-center gap-3 group">
                    <Avatar>
                    <AvatarImage src={product.seller.avatarUrl} alt={product.seller.name} data-ai-hint={product.seller.avatarHint} />
                    <AvatarFallback>{product.seller.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-semibold group-hover:underline">{product.seller.name}</span>
                </Link>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{product.seller.location}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${product.seller.contact}`} className="hover:underline">{product.seller.contact}</a>
              </div>
            </CardContent>
          </Card>
          <div className="grid grid-cols-3 items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="lg" className="col-span-1">Contact</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleMessageSeller}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  <span>Send a Message</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleStartCall}>
                  <PhoneCall className="mr-2 h-4 w-4" />
                  <span>Start a Call</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button size="lg" variant="outline" onClick={handleLike} className="col-span-1">
              <Heart className={`mr-2 h-5 w-5 ${liked ? 'fill-destructive text-destructive' : ''}`} />
              {liked ? 'Unlike' : 'Like'} ({product.likes})
            </Button>
             <Button size="lg" variant="outline" onClick={handleShare} className="col-span-1">
              <Share2 className="mr-2 h-5 w-5" />
              Share
            </Button>
          </div>
        </div>
      </div>
      
      <Separator className="my-12" />

      <div id="comments-section">
        <h2 className="text-2xl font-bold font-headline mb-6">Comments</h2>
        <div className="space-y-6">
          {commentsLoading && <p>Loading comments...</p>}
          {topLevelComments && topLevelComments.map(comment => (
            <div key={comment.id}>
              <CommentItem 
                comment={comment}
                onReply={setReplyingTo}
                onLikeComment={() => handleLikeComment(comment)}
              />
              <div className="ml-10 mt-4 space-y-4 border-l-2 pl-4">
                {replies?.filter(r => r.parentCommentId === comment.id).map(reply => (
                  <CommentItem 
                    key={reply.id} 
                    comment={reply}
                    onReply={setReplyingTo}
                    onLikeComment={() => handleLikeComment(reply)}
                  />
                ))}
              </div>
            </div>
          ))}
          {(!comments || comments.length === 0) && !commentsLoading && <p className="text-center text-muted-foreground py-8">No comments yet. Be the first to comment!</p>}
        </div>

        <div className="mt-8 flex items-start gap-4">
            <Avatar>
                <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || ""} />
                <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="relative flex-1">
                 {replyingTo && (
                    <div className="text-sm text-muted-foreground mb-2">
                        Replying to {comments?.find(c => c.id === replyingTo)?.userName || 'a comment'}
                        <Button variant="link" size="sm" onClick={() => setReplyingTo(null)}>Cancel</Button>
                    </div>
                )}
                <Textarea 
                    placeholder={user ? "Write a comment..." : "Please log in to write a comment..."}
                    className="pr-12"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                    disabled={!user}
                />
                <Button variant="ghost" size="icon" className="absolute right-2 top-2 h-8 w-8" onClick={handleSendMessage} disabled={!user || !message.trim()}>
                    <Send className="h-4 w-4"/>
                    <span className="sr-only">Send message</span>
                </Button>
            </div>
        </div>
        {!user && <p className="text-sm text-muted-foreground mt-2">Please <Link href="/login" className="underline">log in</Link> to comment.</p>}
      </div>
    </div>
  );
}

function CommentItem({ comment, onReply, onLikeComment }: { comment: CommentType, onReply: (id: string) => void, onLikeComment: () => void }) {
    return (
        <div className="flex items-start gap-3">
            <Link href={`/profile/${comment.userId}`}>
                <Avatar className="h-8 w-8 border">
                    <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                    <AvatarFallback>{comment.userName?.charAt(0) || 'A'}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <Link href={`/profile/${comment.userId}`} className="font-semibold text-sm hover:underline">{comment.userName}</Link>
                    <span className="text-xs text-muted-foreground">
                        {comment.datePublished?.toDate ? formatDistanceToNow(comment.datePublished.toDate(), { addSuffix: true }) : 'Just now'}
                    </span>
                </div>
                <p className="text-sm text-foreground/90">{comment.text}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={onLikeComment}>
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        {comment.likes || 0}
                    </Button>
                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => onReply(comment.id)}>
                        <MessageSquare className="h-3 w-3 mr-1" />
                        Reply
                    </Button>
                </div>
            </div>
        </div>
    );
}

    