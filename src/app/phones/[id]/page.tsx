'use client';

import React, { useEffect, useState, useRef, type TouchEvent } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useDoc, useFirebase, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { type Comment as CommentType, products } from "@/lib/data";
import { collection, serverTimestamp, query, orderBy, doc, where } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { MapPin, Phone as PhoneIcon, Send, Laptop, Star, Smartphone, Heart, Share2, UserPlus, Check, MessageSquare, ThumbsUp, PhoneCall, HardDrive, Shirt, Home, Wrench, ShoppingCart, Trash2, Archive, Car, Briefcase, Video, Image as ImageIcon, Link as LinkIcon, Pin, X, Play, ExternalLink, Reply } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { VerificationBadge } from '@/components/verification-badge';
import { UserActionsMenu } from '@/components/user-actions-menu';
import { Input } from '@/components/ui/input';
import { cn } from "@/lib/utils";

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return <span>...</span>;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

export default function ProductDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = React.use(props.params);
  const product = products.find((p) => p.id === id);
  const router = useRouter();
  const { firestore, user, storage } = useFirebase();
  const { toast } = useToast();

  const [message, setMessage] = useState("");
  const [liked, setLiked] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [commentFile, setCommentFile] = useState<File | null>(null);
  const [commentFilePreview, setCommentFilePreview] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentUserProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: currentUserProfile } = useDoc<{ bio?: string }>(currentUserProfileRef);

  const followDocRef = useMemoFirebase(() => {
    if (!user || !product || user.uid === product.seller.id) return null;
    return doc(firestore, 'users', user.uid, 'following', product.seller.id);
  }, [firestore, user, product]);

  const { data: followDoc } = useDoc(followDocRef);
  const isFollowing = !!followDoc;

  const commentsCollectionRef = useMemoFirebase(() => {
    if (!product || !firestore) return null;
    return collection(firestore, 'phoneListings', product.id, 'comments');
  }, [firestore, product]);

  const commentsQuery = useMemoFirebase(() => {
    if (!commentsCollectionRef) return null;
    return query(commentsCollectionRef, orderBy('datePublished', 'asc'));
  }, [commentsCollectionRef]);

  const { data: comments, isLoading: commentsLoading } = useCollection<CommentType>(commentsQuery);

  const processedComments = React.useMemo(() => {
    if (!comments) return [];
    const topLevel = comments.filter(c => !c.parentCommentId);
    return topLevel.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
  }, [comments]);

  const replies = React.useMemo(() => comments?.filter(c => c.parentCommentId), [comments]);

  if (!product) {
    notFound();
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        setCommentFile(file);
        setCommentFilePreview(URL.createObjectURL(file));
    }
  };

  const clearFile = () => {
    setCommentFile(null);
    setCommentFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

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
        });
        return false;
    }
    return true;
  }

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

  const handleSendMessage = async () => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;
    if ((!message.trim() && !commentFile && !linkUrl.trim()) || !commentsCollectionRef) return;

    setIsUploading(true);
    let mediaUrl = "";
    let mediaType: 'image' | 'video' | undefined;

    try {
        if (commentFile) {
            const fileRef = ref(storage, `comment-media/${product.id}/${Date.now()}-${commentFile.name}`);
            const uploadResult = await uploadBytes(fileRef, commentFile);
            mediaUrl = await getDownloadURL(uploadResult.ref);
            mediaType = commentFile.type.startsWith('video/') ? 'video' : 'image';
        }

        const newComment = {
            text: message,
            userId: user.uid,
            userName: user.displayName || "Anonymous",
            userAvatar: user.photoURL || "",
            phoneListingId: product.id,
            datePublished: serverTimestamp(),
            parentCommentId: replyingTo,
            likes: 0,
            mediaUrl,
            mediaType,
            linkUrl: linkUrl.trim() || undefined,
            isPinned: false,
        };
        
        addDocumentNonBlocking(commentsCollectionRef, newComment);

        if (user.uid !== product.seller.id) {
            const sellerNotifRef = collection(firestore, 'users', product.seller.id, 'notifications');
            addDocumentNonBlocking(sellerNotifRef, {
                type: 'comment',
                content: `${user.displayName || 'Someone'} commented on your post: "${product.brand} ${product.model}"`,
                timestamp: serverTimestamp(),
                isRead: false,
            });
            
            sendPushNotification(
                product.seller.id,
                "New Comment",
                `${user.displayName || 'Someone'} commented on your ${product.brand} ${product.model}`,
                { productId: product.id, type: 'comment' }
            );
        }

        setMessage("");
        setReplyingTo(null);
        clearFile();
        setLinkUrl("");
        setShowLinkInput(false);
    } catch (e) {
        console.error("Comment post error:", e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not post comment.' });
    } finally {
        setIsUploading(false);
    }
  }
  
  const handleLikeComment = (comment: CommentType) => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;
    if (!commentsCollectionRef) return;
  
    const commentRef = doc(commentsCollectionRef, comment.id);
    updateDocumentNonBlocking(commentRef, { likes: (comment.likes || 0) + 1 });

     if (comment.userId !== user.uid) {
        const commentAuthorNotifRef = collection(firestore, 'users', comment.userId, 'notifications');
        addDocumentNonBlocking(commentAuthorNotifRef, {
            type: 'like',
            content: `${user.displayName || 'Someone'} liked your comment: "${comment.text.substring(0, 30)}..."`,
            timestamp: serverTimestamp(),
            isRead: false,
        });
        
        sendPushNotification(
            comment.userId,
            "Comment Liked",
            `${user.displayName || 'Someone'} liked your comment.`,
            { productId: product.id, type: 'like' }
        );
    }
  };

  const handleTogglePin = (comment: CommentType) => {
    if (!user || user.uid !== product.seller.id || !commentsCollectionRef) return;
    const commentRef = doc(commentsCollectionRef, comment.id);
    updateDocumentNonBlocking(commentRef, { isPinned: !comment.isPinned });
    toast({ title: comment.isPinned ? "Comment unpinned" : "Comment pinned" });
  };

  const handleStartCall = () => {
    if (!product || !product.seller.contact) return;
    window.location.href = `tel:${product.seller.contact}`;
  };
  
  const handleStartVideoCall = async () => {
    if (!user || !firestore || !product) return showLoginToast();
    const callsCollection = collection(firestore, 'calls');
    const newCall = {
        callerId: user.uid,
        callerName: user.displayName,
        callerAvatar: user.photoURL,
        receiverId: product.seller.id,
        receiverName: product.seller.name,
        receiverAvatar: product.seller.avatarUrl,
        participants: [user.uid, product.seller.id],
        status: 'offered',
        type: 'video',
        createdAt: serverTimestamp(),
    };
    const docRef = await addDocumentNonBlocking(callsCollection, newCall);
    if(docRef) {
      router.push(`/call/${docRef.id}`);
    }
  }

  const handleMessageSeller = () => {
    if (!user || !product) return showLoginToast();
    if (user.uid === product.seller.id) {
        toast({ title: "This is your own listing." });
        return;
    }
    const conversationId = [user.uid, product.seller.id].sort().join('_');
    router.push(`/messages/${conversationId}`);
  }

  const handleMarkAsSold = () => {
    if (!user || !product || !firestore) return;
    const productDocRef = doc(firestore, 'phoneListings', product.id);
    updateDocumentNonBlocking(productDocRef, { status: 'sold-out' });
    toast({ title: "Listing updated", description: "Item marked as sold out." });
  }

  const handleDeletePost = () => {
    if (!user || !product || !firestore) return;
    const productDocRef = doc(firestore, 'phoneListings', product.id);
    deleteDocumentNonBlocking(productDocRef);
    toast({ title: "Post Deleted", description: "Your listing has been removed." });
    router.push('/');
  }


  const handleLike = () => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;

    const newLikedState = !liked;
    setLiked(newLikedState);
    product.likes += newLikedState ? 1 : -1;
    
    if (newLikedState && user.uid !== product.seller.id) {
        const sellerNotifRef = collection(firestore, 'users', product.seller.id, 'notifications');
        addDocumentNonBlocking(sellerNotifRef, {
            type: 'like',
            content: `${user.displayName || 'Someone'} liked your post: "${product.brand} ${product.model}"`,
            timestamp: serverTimestamp(),
            isRead: false,
        });
        
        sendPushNotification(
            product.seller.id,
            "New Like",
            `${user.displayName || 'Someone'} liked your ${product.brand} ${product.model}`,
            { productId: product.id, type: 'like' }
        );
    }
  }

  const handleFollowToggle = () => {
    if (!user) return showLoginToast();
    if (!checkBio()) return;
    if (!followDocRef || !product) return;

    if (isFollowing) {
        deleteDocumentNonBlocking(followDocRef);
        toast({
            title: "Unfollowed",
            description: `You are no longer following ${product.seller.name}.`,
        });
    } else {
        setDocumentNonBlocking(followDocRef, {
            followingId: product.seller.id,
            followerId: user?.uid,
            timestamp: serverTimestamp()
        }, {});
        toast({
            title: "Followed",
            description: `You are now following ${product.seller.name}.`,
        });
        
        sendPushNotification(
            product.seller.id,
            "New Follower",
            `${user.displayName || 'Someone'} started following you!`,
            { followerId: user?.uid, type: 'follow' }
        );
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
        case 'PC':
          return <Laptop className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Accessory':
        case 'Gadget':
          return <Star className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Appliance':
            return <Home className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Furniture':
            return <ShoppingCart className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Clothes':
            return <Shirt className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Cars and Motors':
            return <Car className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Services':
            return <Briefcase className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Shoes':
            return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5 text-muted-foreground"><path d="M4 21V19.5C4 18.12 5.12 17 6.5 17H12.5C13.88 17 15 18.12 15 19.5V21"/><path d="M19 12h-2.5a.5.5 0 0 1 0-1H19a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1a.5.5 0 0 1 .5-.5.5.5 0 0 1 .5.5v1.5a2 2 0 1 1-2 2h-1.5"/></svg>;
        case 'Hardware':
            return <Wrench className="mr-2 h-5 w-5 text-muted-foreground" />;
        case 'Phone':
        default:
          return <Smartphone className="mr-2 h-5 w-5 text-muted-foreground" />;
    }
  }

  const SellerProfileLink = ({ children }: { children: React.ReactNode }) => {
    const handleClick = (e: React.MouseEvent) => {
        if (!user) {
            e.preventDefault();
            router.push('/login');
        }
    };

    return (
        <Link 
            href={`/profile/${product.seller.id}`} 
            onClick={handleClick} 
            className="flex items-center gap-3 group"
        >
            {children}
        </Link>
    );
};
  
  const isOwner = user?.uid === product.seller.id;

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
            {product.imageUrls.length > 1 && (
                <>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                </>
            )}
        </Carousel>

        <div className="flex flex-col gap-6">
          <div>
            <div className="flex items-center text-muted-foreground text-sm mb-2">
                {getCategoryIcon()}
                <span>{product.category}</span>
                <span className="mx-2">•</span>
                <RelativeTime date={product.postedAt} />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold font-headline">{product.brand} {product.model}</h1>
            <p className="text-2xl font-bold text-primary mt-2">
              {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency }).format(product.price)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant={product.condition === 'New' ? 'default' : 'secondary'}>{product.condition}</Badge>
                <Badge variant="outline">{product.color}</Badge>
                <Badge variant="outline">{product.storage}</Badge>
            </div>
          </div>
          
          <p className="text-foreground/80 leading-relaxed">{product.description}</p>
          
          <Card>
            <CardHeader className='flex-row items-center justify-between'>
              <div className="flex items-center gap-2">
                <CardTitle>Seller Information</CardTitle>
                <VerificationBadge status={product.seller.verificationStatus} />
              </div>
              <div className="flex items-center gap-2">
                {!isOwner && (
                  <Button variant={isFollowing ? 'default': 'outline'} size="sm" onClick={handleFollowToggle} disabled={!user}>
                    {isFollowing ? <Check className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                )}
                 <UserActionsMenu reportedUserId={product.seller.id} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <SellerProfileLink>
                    <Avatar>
                        <AvatarImage src={product.seller.avatarUrl} alt={product.seller.name} data-ai-hint={product.seller.avatarHint} />
                        <AvatarFallback>{product.seller.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-semibold group-hover:underline">{product.seller.name}</span>
                </SellerProfileLink>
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
          {isOwner ? (
             <div className="grid grid-cols-2 gap-4">
                <Button size="lg" onClick={handleMarkAsSold} variant="outline">
                    <Archive className="mr-2 h-4 w-4" /> Mark as Sold
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button size="lg" variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Post
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your
                            listing and remove its data from our servers.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeletePost}>Continue</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
             </div>
          ) : (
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
                    <span>Start an Audio Call</span>
                  </DropdownMenuItem>
                   <DropdownMenuItem onClick={handleStartVideoCall}>
                    <Video className="mr-2 h-4 w-4" />
                    <span>Start a Video Call</span>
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
          )}
        </div>
      </div>
      
      <Separator className="my-12" />

      <div id="comments-section">
        <h2 className="text-2xl font-bold font-headline mb-6">Comments</h2>
        <div className="space-y-6">
          {commentsLoading && <p>Loading comments...</p>}
          {processedComments.map(comment => (
            <div key={comment.id}>
              <CommentItem 
                comment={comment}
                onReply={setReplyingTo}
                onLikeComment={() => handleLikeComment(comment)}
                onTogglePin={() => handleTogglePin(comment)}
                isSeller={user?.uid === product.seller.id}
              />
              <div className="ml-10 mt-4 space-y-4 border-l-2 pl-4">
                {replies?.filter(r => r.parentCommentId === comment.id).map(reply => (
                  <CommentItem 
                    key={reply.id} 
                    comment={reply}
                    onReply={setReplyingTo}
                    onLikeComment={() => handleLikeComment(reply)}
                    onTogglePin={() => handleTogglePin(reply)}
                    isSeller={user?.uid === product.seller.id}
                  />
                ))}
              </div>
            </div>
          ))}
          {(!comments || comments.length === 0) && !commentsLoading && <p className="text-center text-muted-foreground py-8">No comments yet. Be the first to comment!</p>}
        </div>

        <div className="mt-8 flex flex-col gap-4">
            <div className="flex items-start gap-4">
                <Avatar>
                    <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || ""} />
                    <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    {replyingTo && (
                        <div className="text-sm text-muted-foreground flex items-center justify-between bg-muted p-2 rounded-t-lg">
                            <span>Replying to {comments?.find(c => c.id === replyingTo)?.userName || 'a comment'}</span>
                            <Button variant="ghost" size="sm" className="h-auto p-0" onClick={() => setReplyingTo(null)}><X className="h-3 w-3"/></Button>
                        </div>
                    )}
                    <div className="relative">
                        <Textarea 
                            placeholder={user ? "Write a comment..." : "Please log in to write a comment..."}
                            className={cn("pr-12 min-h-[100px]", replyingTo && "rounded-t-none")}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            disabled={!user || isUploading}
                        />
                        <Button variant="ghost" size="icon" className="absolute right-2 bottom-2 h-8 w-8" onClick={handleSendMessage} disabled={!user || isUploading || (!message.trim() && !commentFile && !linkUrl.trim())}>
                            {isUploading ? <Archive className="animate-spin h-4 w-4"/> : <Send className="h-4 w-4"/>}
                        </Button>
                    </div>
                    
                    {commentFilePreview && (
                        <div className="relative w-24 h-24 rounded-md overflow-hidden group">
                            {commentFile?.type.startsWith('video/') ? (
                                <video src={commentFilePreview} className="w-full h-full object-cover" />
                            ) : (
                                <Image src={commentFilePreview} alt="Preview" fill className="object-cover" />
                            )}
                            <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={clearFile}>
                                <X className="h-3 w-3" />
                            </Button>
                        </div>
                    )}

                    {showLinkInput && (
                        <div className="flex items-center gap-2">
                            <Input 
                                placeholder="Paste a link here..." 
                                value={linkUrl} 
                                onChange={(e) => setLinkUrl(e.target.value)}
                                className="h-8 text-xs"
                            />
                            <Button variant="ghost" size="sm" onClick={() => { setLinkUrl(""); setShowLinkInput(false); }}><X className="h-4 w-4"/></Button>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="h-8" onClick={() => fileInputRef.current?.click()} disabled={!user || isUploading}>
                            <ImageIcon className="h-4 w-4 mr-2" />
                            Photo
                        </Button>
                        <Button variant="outline" size="sm" className="h-8" onClick={() => fileInputRef.current?.click()} disabled={!user || isUploading}>
                            <Video className="h-4 w-4 mr-2" />
                            Video
                        </Button>
                        <Button variant="outline" size="sm" className="h-8" onClick={() => setShowLinkInput(true)} disabled={!user || isUploading}>
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Link
                        </Button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*,video/*" 
                            onChange={handleFileSelect} 
                        />
                    </div>
                </div>
            </div>
        </div>
        {!user && <p className="text-sm text-muted-foreground mt-2">Please <Link href="/login" className="underline">log in</Link> to comment.</p>}
      </div>
    </div>
  );
}

function CommentItem({ comment, onReply, onLikeComment, onTogglePin, isSeller }: { 
    comment: CommentType, 
    onReply: (id: string) => void, 
    onLikeComment: () => void,
    onTogglePin: () => void,
    isSeller: boolean
}) {
    const touchStart = useRef<number | null>(null);
    const [swipeOffset, setSwipeOffset] = useState(0);
    const [hasTriggeredHaptic, setHasTriggeredHaptic] = useState(false);

    const handleTouchStart = (e: TouchEvent) => {
        touchStart.current = e.targetTouches[0].clientX;
        setHasTriggeredHaptic(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (touchStart.current === null) return;
        const currentX = e.targetTouches[0].clientX;
        const diff = currentX - touchStart.current;
        
        if (diff > 0) {
            const offset = Math.min(diff, 100);
            setSwipeOffset(offset);
            
            if (offset >= 60 && !hasTriggeredHaptic) {
                if (window.navigator.vibrate) window.navigator.vibrate(10);
                setHasTriggeredHaptic(true);
            }
        }
    };

    const handleTouchEnd = () => {
        if (swipeOffset >= 60) {
            onReply(comment.id);
        }
        setSwipeOffset(0);
        touchStart.current = null;
    };

    return (
        <div 
            className={cn("flex items-start gap-3 p-3 rounded-lg transition-all relative", comment.isPinned ? "bg-primary/5 border border-primary/20" : "")}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ transform: `translateX(${swipeOffset}px)`, transition: touchStart.current ? 'none' : 'transform 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28)' }}
        >
            {swipeOffset > 20 && (
                <div className="absolute -left-10 top-1/2 -translate-y-1/2 opacity-50">
                    <Reply className={cn("h-5 w-5", swipeOffset >= 60 ? "text-primary opacity-100 scale-110" : "text-muted-foreground")} />
                </div>
            )}

            <Link href={`/profile/${comment.userId}`}>
                <Avatar className="h-8 w-8 border">
                    <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                    <AvatarFallback>{comment.userName?.charAt(0) || 'A'}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href={`/profile/${comment.userId}`} className="font-semibold text-sm hover:underline">{comment.userName}</Link>
                        {comment.isPinned && (
                            <Badge variant="secondary" className="text-[8px] h-4 gap-1 px-1">
                                <Pin className="h-2 w-2 fill-current" /> Pinned
                            </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                            {comment.datePublished?.toDate ? <RelativeTime date={comment.datePublished.toDate()} /> : 'Just now'}
                        </span>
                    </div>
                    {isSeller && (
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onTogglePin}>
                            <Pin className={cn("h-3 w-3", comment.isPinned ? "fill-primary text-primary" : "text-muted-foreground")} />
                        </Button>
                    )}
                </div>
                
                <p className="text-sm text-foreground/90 whitespace-pre-wrap">{comment.text}</p>

                {comment.mediaUrl && (
                    <div className="max-w-xs rounded-md overflow-hidden bg-muted">
                        {comment.mediaType === 'video' ? (
                            <video src={comment.mediaUrl} controls className="w-full" />
                        ) : (
                            <div className="relative aspect-video">
                                Image src={comment.mediaUrl} alt="Comment media" fill className="object-cover" />
                            </div>
                        )}
                    </div>
                )}

                {comment.linkUrl && (
                    <a href={comment.linkUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-blue-500 hover:underline max-w-xs truncate">
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        {comment.linkUrl}
                    </a>
                )}

                <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={onLikeComment}>
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        {comment.likes || 0}
                    </Button>
                    {!comment.parentCommentId && (
                        <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => onReply(comment.id)}>
                            <MessageSquare className="h-3 w-3 mr-1" />
                            Reply
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
