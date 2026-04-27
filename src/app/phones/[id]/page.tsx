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
import { MapPin, Phone as PhoneIcon, Send, Laptop, Star, Smartphone, Heart, Share2, UserPlus, Check, MessageSquare, ThumbsUp, PhoneCall, Home, Wrench, ShoppingCart, Trash2, Archive, Car, Briefcase, Video, Image as ImageIcon, Link as LinkIcon, Pin, X, Play, ExternalLink, Reply, Info, ArrowLeft, MoreHorizontal } from "lucide-react";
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
    if (!mounted) return <span className="opacity-50">...</span>;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Correctly unwrap params for Next.js 15
  const { id } = React.use(params);
  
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

  const commentsQuery = useMemoFirebase(() => {
    if (!product || !firestore) return null;
    return query(
        collection(firestore, 'phoneListings', product.id, 'comments'),
        orderBy('datePublished', 'asc')
    );
  }, [firestore, product?.id]);

  const { data: comments, isLoading: commentsLoading } = useCollection<CommentType>(commentsQuery);

  if (!product) notFound();

  const handleSendMessage = async () => {
    if (!user) return router.push('/login');
    const commentsCollectionRef = product && firestore ? collection(firestore, 'phoneListings', product.id, 'comments') : null;
    if ((!message.trim() && !commentFile && !linkUrl.trim()) || !commentsCollectionRef) return;

    setIsUploading(true);
    try {
        let mediaUrl = "";
        let mediaType: 'image' | 'video' | undefined;

        if (commentFile) {
            const fileRef = ref(storage, `comment-media/${product.id}/${Date.now()}-${commentFile.name}`);
            const uploadResult = await uploadBytes(fileRef, commentFile);
            mediaUrl = await getDownloadURL(uploadResult.ref);
            mediaType = commentFile.type.startsWith('video/') ? 'video' : 'image';
        }

        await addDocumentNonBlocking(commentsCollectionRef, {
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
        });

        setMessage("");
        setReplyingTo(null);
        setCommentFile(null);
        setCommentFilePreview(null);
        setLinkUrl("");
        setShowLinkInput(false);
        toast({ title: "Comment published!" });
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not post comment.' });
    } finally {
        setIsUploading(false);
    }
  }

  const isOwner = user?.uid === product.seller.id;

  return (
    <div className="container max-w-7xl mx-auto py-6 md:py-12 px-4 pb-32 animate-in fade-in duration-500">
      <div className="mb-8 flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="rounded-full" onClick={() => {}}>
                <Share2 className="h-4 w-4" />
            </Button>
            <UserActionsMenu reportedUserId={product.seller.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-16">
        {/* Gallery Section */}
        <div className="lg:col-span-7 space-y-6">
            <Carousel className="w-full">
                <CarouselContent>
                    {product.imageUrls.map((url, index) => (
                        <CarouselItem key={index}>
                            <div className="relative aspect-square sm:aspect-video lg:aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-muted/30">
                                <Image
                                    src={url}
                                    alt={`${product.brand} ${product.model}`}
                                    fill
                                    priority={index === 0}
                                    className="object-cover"
                                    data-ai-hint={product.imageHints[index]}
                                />
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                {product.imageUrls.length > 1 && (
                    <div className="hidden sm:block">
                        <CarouselPrevious className="left-6 h-12 w-12 bg-background/80 backdrop-blur" />
                        <CarouselNext className="right-6 h-12 w-12 bg-background/80 backdrop-blur" />
                    </div>
                )}
            </Carousel>
            
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {product.imageUrls.map((url, index) => (
                    <div key={index} className="h-20 w-20 rounded-xl overflow-hidden flex-shrink-0 border-2 border-primary/20">
                        <Image src={url} alt="Thumbnail" width={80} height={80} className="h-full w-full object-cover" />
                    </div>
                ))}
            </div>
        </div>

        {/* Content Section */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                <Badge variant="outline" className="rounded-full border-primary/20 text-primary">{product.category}</Badge>
                <span className="mx-1">•</span>
                <RelativeTime date={product.postedAt} />
                {product.status === 'sold-out' && (
                    <Badge variant="destructive" className="ml-auto rounded-full font-black">Sold Out</Badge>
                )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-foreground leading-[0.9]">
                {product.brand} <br />
                <span className="text-primary">{product.model}</span>
            </h1>
            
            <p className="text-3xl font-black text-primary tracking-tighter">
              {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency, maximumFractionDigits: 0 }).format(product.price)}
            </p>
            
            <div className="flex flex-wrap gap-3 pt-2">
                <Badge variant="secondary" className="h-8 px-4 font-bold text-xs uppercase shadow-sm">Condition: {product.condition}</Badge>
                <Badge variant="secondary" className="h-8 px-4 font-bold text-xs uppercase shadow-sm">Color: {product.color}</Badge>
                <Badge variant="secondary" className="h-8 px-4 font-bold text-xs uppercase shadow-sm">Storage: {product.storage}</Badge>
            </div>
          </div>
          
          <p className="text-lg leading-relaxed text-foreground/80 font-medium">
            {product.description}
          </p>
          
          <Card className="rounded-[2rem] border-none bg-muted/40 shadow-inner p-2">
            <CardHeader className='flex-row items-center justify-between p-6 pb-2'>
              <div className="flex items-center gap-3">
                <Link href={`/profile/${product.seller.id}`} className="group relative">
                    <Avatar className="h-14 w-14 border-4 border-background shadow-lg transition-transform group-hover:scale-105">
                        <AvatarImage src={product.seller.avatarUrl} />
                        <AvatarFallback>{product.seller.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 bg-green-500 h-4 w-4 rounded-full border-2 border-background" />
                </Link>
                <div>
                    <Link href={`/profile/${product.seller.id}`} className="font-black italic uppercase tracking-tighter text-lg hover:text-primary transition-colors block">
                        {product.seller.name}
                    </Link>
                    <VerificationBadge status={product.seller.verificationStatus} />
                </div>
              </div>
              {!isOwner && (
                  <Button variant="outline" size="sm" className="rounded-full font-bold uppercase text-[10px] tracking-widest h-8 px-4">
                    Follow
                  </Button>
              )}
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 text-sm font-bold opacity-70">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Located in {product.seller.location}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                  <Button className="rounded-2xl h-14 text-lg font-black italic tracking-tighter uppercase shadow-xl bg-primary" onClick={() => router.push(`/messages/${[user?.uid, product.seller.id].sort().join('_')}`)}>
                    <MessageSquare className="mr-2 h-5 w-5" /> Message
                  </Button>
                  <Button variant="secondary" className="rounded-2xl h-14 text-lg font-black italic tracking-tighter uppercase shadow-md bg-background border-2" onClick={() => window.location.href = `tel:${product.seller.contact}`}>
                    <PhoneIcon className="mr-2 h-5 w-5" /> Call
                  </Button>
              </div>
            </CardContent>
          </Card>
          
          {isOwner && (
             <div className="bg-red-500/5 border-2 border-dashed border-red-500/20 p-6 rounded-[2rem] space-y-4">
                <p className="text-xs font-black uppercase text-red-500 tracking-widest text-center">Seller Management Zone</p>
                <div className="grid grid-cols-2 gap-4">
                    <Button size="lg" className="rounded-xl font-bold">Mark Sold</Button>
                    <Button size="lg" variant="destructive" className="rounded-xl font-bold">Delete Post</Button>
                </div>
             </div>
          )}
        </div>
      </div>
      
      <Separator className="my-16" />

      <section id="comments" className="max-w-4xl mx-auto space-y-12">
        <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black italic uppercase tracking-tighter">Community <span className="text-primary">Chat</span></h2>
            <Badge variant="outline" className="rounded-full px-4">{comments?.length || 0} Responses</Badge>
        </div>

        <div className="space-y-8">
          {comments?.map(comment => (
            <div key={comment.id} className="flex gap-4 group">
                <Avatar className="h-10 w-10 border-2 border-primary/10">
                    <AvatarImage src={comment.userAvatar} />
                    <AvatarFallback>{comment.userName[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                        <span className="font-bold text-sm">{comment.userName}</span>
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-40"><RelativeTime date={comment.datePublished?.toDate()} /></span>
                    </div>
                    <p className="text-sm font-medium bg-muted/30 p-4 rounded-2xl rounded-tl-none">{comment.text}</p>
                </div>
            </div>
          ))}
        </div>

        <div className="bg-background/80 backdrop-blur-xl border-t fixed bottom-16 md:bottom-20 left-0 right-0 p-4 z-40">
            <div className="max-w-4xl mx-auto flex items-center gap-3">
                <Avatar className="h-10 w-10 hidden sm:block">
                    <AvatarImage src={user?.photoURL || undefined} />
                </Avatar>
                <Input 
                    placeholder="Ask a question about this item..." 
                    className="rounded-full h-12 bg-muted/50 border-none px-6" 
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                />
                <Button size="icon" className="rounded-full h-12 w-12 shrink-0 shadow-lg" onClick={handleSendMessage}>
                    <Send className="h-5 w-5" />
                </Button>
            </div>
        </div>
      </section>
    </div>
  );
}