
'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCollection, useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { products } from "@/lib/data";
import { collection, serverTimestamp, query, orderBy, doc } from "firebase/firestore";
import { MapPin, Phone as PhoneIcon, Send, Laptop, Star, Smartphone, Heart, Share2, UserPlus, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter, useParams } from "next/navigation";
import { useState } from "react";
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';


export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const product = products.find((p) => p.id === id);
  const router = useRouter();
  const { firestore, user } = useFirebase();
  const { toast } = useToast();

  const [message, setMessage] = useState("");
  const [liked, setLiked] = useState(false);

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

  const messagesCollectionRef = useMemoFirebase(() => {
    if (!user || !product) return null;
    const conversationId = [user.uid, product.seller.id].sort().join('_');
    return collection(firestore, 'messages', conversationId, 'chats');
  }, [firestore, user, product]);

  const { data: messages, isLoading: messagesLoading } = useCollection<{
    text: string;
    senderId: string;
    timestamp: any;
    userName: string;
    userAvatar: string;
  }>(
    messagesCollectionRef ? query(messagesCollectionRef, orderBy('timestamp', 'asc')) : null
  );


  if (!product) {
    notFound();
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
    if (!user) return router.push('/login');
    if (!checkBio()) return;
    if (!message.trim() || !messagesCollectionRef) return;

    addDocumentNonBlocking(messagesCollectionRef, {
        text: message,
        senderId: user.uid,
        timestamp: serverTimestamp(),
        userName: user.displayName || "Anonymous",
        userAvatar: user.photoURL || "",
    })
    setMessage("");
  }

  const handleContactSeller = () => {
    if (!user) {
        router.push('/login');
        return;
    }
    document.getElementById('chat-section')?.focus();
  }

  const handleLike = () => {
    if (!user) return router.push('/login');
    if (!checkBio()) return;

    setLiked(!liked);
    if (!liked) {
      product.likes += 1;
    } else {
      product.likes -=1;
    }
  }

  const handleFollowToggle = () => {
    if (!user) return router.push('/login');
    if (!checkBio()) return;
    if (!followDocRef) return;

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
              <Button variant={isFollowing ? 'default': 'outline'} size="sm" onClick={handleFollowToggle} disabled={!user || user.uid === product.seller.id}>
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
            <Button size="lg" className="col-span-1" onClick={handleContactSeller}>Contact</Button>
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

      <div id="chat-section">
        <h2 className="text-2xl font-bold font-headline mb-6">Chat with Seller</h2>
        <div className="space-y-6 h-96 overflow-y-auto pr-4 border rounded-lg p-4">
          {messagesLoading && <p>Loading messages...</p>}
          {messages && messages.map(msg => (
            <div key={msg.id} className={`flex items-start gap-4 ${msg.senderId === user?.uid ? 'justify-end' : ''}`}>
               {msg.senderId !== user?.uid && (
                <Link href={`/profile/${msg.senderId}`}>
                    <Avatar>
                        <AvatarImage src={msg.userAvatar} alt={msg.userName} />
                        <AvatarFallback>{msg.userName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                </Link>
                )}
              <div className={`rounded-lg px-4 py-2 max-w-lg ${msg.senderId === user?.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                <p className="text-sm">{msg.text}</p>
                 <p className="text-xs text-right mt-1 opacity-70">{msg.timestamp?.toDate().toLocaleTimeString()}</p>
              </div>
               {msg.senderId === user?.uid && (
                 <Link href={`/profile/${user.uid}`}>
                    <Avatar>
                        <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ""} />
                        <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                </Link>
                )}
            </div>
          ))}
           {!messages && !messagesLoading && <p className="text-center text-muted-foreground">No messages yet. Start the conversation!</p>}
        </div>

        <div className="mt-8 flex items-start gap-4">
            <Avatar>
                <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || ""} />
                <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="relative flex-1">
                <Textarea 
                    placeholder="Write a message..." 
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
        {!user && <p className="text-sm text-muted-foreground mt-2">Please <Link href="/login" className="underline">log in</Link> to send a message.</p>}
      </div>
    </div>
  );
}

    