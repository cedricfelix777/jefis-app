'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  useDoc, 
  useFirebase, 
  useMemoFirebase, 
  useCollection, 
  addDocumentNonBlocking
} from "@/firebase";
import { products, type Comment as CommentType } from "@/lib/data";
import { events } from "@/lib/events-data";
import { collection, serverTimestamp, query, orderBy, doc, updateDoc, increment, setDoc, deleteDoc } from "firebase/firestore";
import { 
  MapPin, 
  Phone as PhoneIcon, 
  Send, 
  MessageSquare, 
  ArrowLeft, 
  Heart, 
  Share2, 
  UserPlus, 
  Loader2, 
  Zap, 
  UserCheck,
  CheckCircle2,
  Calendar,
  Ticket,
  ShieldCheck
} from "lucide-react";
import { SafeImage as Image } from "@/components/SafeImage";
import { notFound, useRouter } from "next/navigation";
import { useToast } from '@/hooks/use-toast';
import { VerificationBadge } from '@/components/verification-badge';
import { cn } from "@/lib/utils";
import { RelativeTime } from '@/components/relative-time';
import { 
    Carousel, 
    CarouselContent, 
    CarouselItem, 
    CarouselNext, 
    CarouselPrevious 
} from "@/components/ui/carousel";
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Link } from '@/navigation';

/**
 * @fileOverview Unified Listing Detail Page.
 * Normalizes both physical products and virtual event nodes for high-fidelity rendering.
 * Utilizes Hybrid Sync (SWR) for instantaneous data retrieval.
 */
export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  // 1. Fetch Product Node (SWR-powered useDoc)
  const productDocRef = useMemoFirebase(() => (firestore && id && !id.startsWith('evt-') ? doc(firestore, 'listings', id) : null), [firestore, id]);
  const { data: dbProduct, isLoading: isProductLoading } = useDoc<any>(productDocRef);
  
  const product = useMemo(() => {
      if (dbProduct) return dbProduct;
      const mockProduct = products.find(p => p.id === id);
      if (mockProduct) return mockProduct;

      // Handle virtual event normalization
      const event = events.find(e => e.id === id);
      if (event) {
          return {
              id: event.id,
              title: event.title,
              model: event.title,
              brand: "Ecosystem Event",
              category: 'event',
              price: event.price,
              currency: event.currency || 'TZS',
              images: [event.imageUrl],
              description: `Experience ${event.title} at ${event.venue}. This is a verified community transmission node. Join us for a high-performance cultural or professional session. Organizer: ${event.organizer}. Date/Time: ${event.time}.`,
              location: { city: event.venue.split(',').pop()?.trim() || 'Dar es Salaam', area: event.venue },
              condition: 'Upcoming',
              storage: 'Ticket Node',
              color: 'Live',
              seller: {
                  id: 'organizer-node',
                  displayName: event.organizer,
                  avatarUrl: `https://picsum.photos/seed/${event.id}/200`,
                  verifiedStatus: true,
                  location: event.venue,
                  averageRating: 5.0
              }
          };
      }
      return null;
  }, [dbProduct, id]);

  // 2. State & Status
  const [commentText, setCommentText] = useState("");
  const sellerId = product?.userId || product?.seller?.id;
  
  // Follow logic (Hybrid Sync)
  const followRef = useMemoFirebase(() => {
    if (!user || !firestore || !sellerId || user.uid === sellerId) return null;
    return doc(firestore, 'users', user.uid, 'following', sellerId);
  }, [user, firestore, sellerId]);
  const { data: followRecord } = useDoc(followRef);
  const isFollowing = !!followRecord;

  // Comments Feed (Hybrid Sync useCollection)
  const commentsQuery = useMemoFirebase(() => {
    if (!id || !firestore) return null;
    return query(collection(firestore, 'listings', id, 'comments'), orderBy('datePublished', 'desc'));
  }, [firestore, id]);
  const { data: comments } = useCollection<CommentType>(commentsQuery);

  if (isProductLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;
  if (!product) return notFound();

  const isOwner = user?.uid === product.userId;
  const seller = product.seller;
  const images = product.images || product.imageUrls || [];
  const title = product.title || product.model;

  const handleLike = async () => {
    if (!user) return router.push('/login');
    audioManager.vibrate(50);
    const postRef = doc(firestore!, 'listings', id);
    await updateDoc(postRef, { likes: increment(1) });
    toast({ title: "Saved to Interests! ❤️" });
  };

  const handleFollow = async () => {
    if (!user) return router.push('/login');
    if (!followRef || !sellerId) return;
    
    audioManager.vibrate(30);
    if (isFollowing) {
        await deleteDoc(followRef);
        toast({ title: "Unfollowed" });
    } else {
        await setDoc(followRef, {
            followedAt: serverTimestamp(),
            name: seller?.displayName || 'Merchant',
            avatarUrl: seller?.avatarUrl || ''
        });
        toast({ title: `Following ${seller?.displayName}! 🌿` });
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast({ title: "Link Copied! 🔗", description: "Share this link in your messages." });
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    if (!commentText.trim()) return;

    try {
        await addDocumentNonBlocking(collection(firestore!, 'listings', id, 'comments'), {
            text: commentText,
            userId: user.uid,
            userName: user.displayName || "Member",
            userAvatar: user.photoURL || "",
            datePublished: serverTimestamp(),
        });
        setCommentText("");
        toast({ title: "Transmission Sent! ✨" });
    } catch (e) {
        toast({ variant: 'destructive', title: "Signal Cut" });
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-700">
        <header className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2 text-muted-foreground hover:text-primary">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <div className="flex gap-2">
                <Button variant="outline" size="icon" className="rounded-full h-10 w-10 border-primary/20 text-primary" onClick={handleShare}>
                    <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className={cn("rounded-full h-10 w-10 border-primary/20", isFollowing && "bg-primary/10")} onClick={handleFollow} disabled={isOwner}>
                    {isFollowing ? <UserCheck className="h-4 w-4 text-primary" /> : <UserPlus className="h-4 w-4 text-primary" />}
                </Button>
            </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left: Immersive Media Stage */}
            <div className="lg:col-span-7 space-y-6">
                <Card className="rounded-[3rem] overflow-hidden border-none shadow-2xl bg-zinc-950 aspect-square md:aspect-video relative group border-4 border-muted/20">
                    <Carousel className="w-full h-full">
                        <CarouselContent className="h-full">
                            {images.map((url: string, index: number) => (
                                <CarouselItem key={index} className="h-full relative flex items-center justify-center">
                                    <Image 
                                        src={url} 
                                        alt={`${title} - image ${index + 1}`} 
                                        fill 
                                        unoptimized
                                        className="object-contain"
                                    />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        {images.length > 1 && (
                            <>
                                <CarouselPrevious className="left-4 bg-black/40 text-white border-white/20 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                                <CarouselNext className="right-4 bg-black/40 text-white border-white/20 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                            </>
                        )}
                    </Carousel>
                    <div className="absolute top-6 left-6 pointer-events-none">
                         <Badge className="bg-primary/90 backdrop-blur-md px-4 py-2 font-black italic uppercase tracking-tighter shadow-xl">
                            {product.category?.replace('-', ' ')}
                         </Badge>
                    </div>
                </Card>
            </div>

            {/* Right: Core Specs & Actions */}
            <div className="lg:col-span-5 space-y-8">
                <div className="space-y-4">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-primary tracking-[0.3em] opacity-60">{product.brand}</p>
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">{product.model}</h1>
                        </div>
                        <div className="text-right">
                             <p className="text-4xl font-black text-primary tracking-tighter">
                                {product.currency || 'TZS'} {product.price?.toLocaleString()}
                             </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="rounded-full px-5 py-2 font-black uppercase italic tracking-tighter bg-primary/5 border-primary/20 text-primary">
                            {product.condition || 'Used'}
                        </Badge>
                        {product.storage && (
                            <Badge variant="outline" className="rounded-full px-5 py-2 font-black uppercase border-muted-foreground/10 text-muted-foreground">
                                {product.storage}
                            </Badge>
                        )}
                        {product.color && (
                            <Badge variant="outline" className="rounded-full px-5 py-2 font-black uppercase border-muted-foreground/10 text-muted-foreground">
                                {product.color}
                            </Badge>
                        )}
                    </div>
                </div>

                <Card className="rounded-[2.5rem] border-none shadow-2xl bg-muted/20 p-8 space-y-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-24 w-24" /></div>
                    <div className="flex items-center gap-5 relative z-10">
                        <Link href={`/profile/${sellerId}`}>
                            <Avatar className="h-16 w-16 border-4 border-background shadow-xl">
                                <AvatarImage src={seller?.avatarUrl} />
                                <AvatarFallback className="text-xl font-black italic">{seller?.displayName?.[0]}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <Link href={`/profile/${sellerId}`} className="font-black italic uppercase tracking-tighter text-xl hover:text-primary transition-colors">{seller?.displayName || 'Merchant'}</Link>
                                <VerificationBadge status={seller?.verifiedStatus} />
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase opacity-40 tracking-widest mt-1">
                                <MapPin className="h-3 w-3 text-primary" /> {product.location?.city || seller?.location} • <RelativeTime date={product.createdAt || product.postedAt} />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 relative z-10">
                        <Button className="h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-primary gap-2 transition-all active:scale-95" onClick={() => router.push(`/messages/${sellerId}`)}>
                            <MessageSquare className="h-5 w-5" /> Message
                        </Button>
                        <Button variant="outline" className="h-16 rounded-2xl font-black uppercase italic tracking-widest border-2 border-primary/20 text-primary gap-2 transition-all active:scale-95" onClick={() => seller?.contact && (window.location.href = `tel:${seller.contact}`)}>
                            <PhoneIcon className="h-5 w-5" /> Start Call
                        </Button>
                    </div>
                </Card>

                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">Description</h3>
                    <div className="bg-muted/10 p-8 rounded-[2.5rem] border-2 border-dashed border-primary/10">
                        <p className="text-base font-medium leading-relaxed italic opacity-80 whitespace-pre-wrap">
                            "{product.description || 'No detailed history provided for this node.'}"
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between px-2 pt-6 border-t border-dashed">
                    <div className="flex items-center gap-8">
                        <button onClick={handleLike} className="flex items-center gap-2 group transition-all">
                            <Heart className={cn("h-7 w-7 transition-all group-hover:scale-125", product.likedBy?.includes(user?.uid) ? "fill-red-500 text-red-500" : "text-muted-foreground opacity-30")} />
                            <span className="text-lg font-black italic tracking-tighter">{product.likes || 0}</span>
                        </button>
                        <div className="flex items-center gap-2">
                            <MessageSquare className="h-7 w-7 text-muted-foreground opacity-30" />
                            <span className="text-lg font-black italic tracking-tighter">{comments?.length || 0}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20">
                        <ShieldCheck className="h-5 w-5 text-green-500" />
                        <span className="text-[10px] font-black uppercase text-green-600 tracking-widest">Secured Link</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Public Discussion Portal */}
        <section className="mt-24 space-y-8 max-w-4xl mx-auto">
            <div className="flex items-center gap-4 px-2">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <MessageSquare className="h-6 w-6" />
                </div>
                <div>
                    <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Public Discussion</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Verified Community Transmission</p>
                </div>
            </div>

            <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                <CardContent className="p-0">
                    <ScrollArea className="h-[500px]">
                        <div className="p-10 space-y-10">
                            {comments?.map((c: any) => (
                                <div key={c.id} className="flex gap-5 group animate-in fade-in slide-in-from-bottom-2">
                                    <Avatar className="h-12 w-12 border-2 border-primary/5 shadow-md">
                                        <AvatarImage src={c.userAvatar} />
                                        <AvatarFallback className="font-black italic">{c.userName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-black italic uppercase tracking-tighter">{c.userName}</p>
                                            <span className="text-[9px] font-black uppercase opacity-30 tracking-widest">
                                                <RelativeTime date={c.datePublished} />
                                            </span>
                                        </div>
                                        <div className="p-6 rounded-[1.8rem] rounded-tl-none bg-muted/30 relative">
                                            <p className="text-sm font-medium italic leading-relaxed">"{c.text}"</p>
                                            <div className="absolute top-2 right-4 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="text-[9px] font-black uppercase text-primary/60 hover:text-primary">Helpful</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {(!comments || comments.length === 0) && (
                                <div className="py-24 text-center opacity-30 italic flex flex-col items-center gap-6">
                                    <Zap className="h-16 w-16 text-primary animate-pulse" />
                                    <div className="space-y-1">
                                        <h4 className="text-xl font-black uppercase tracking-[0.2em]">Signal Silent</h4>
                                        <p className="text-sm">Be the first to inquire about this node.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>

                    <div className="p-8 border-t bg-muted/20">
                        <form onSubmit={(e) => { e.preventDefault(); handlePostComment(e); }} className="flex gap-4">
                            <Input 
                                placeholder="Establish inquiry node... (e.g. Is price negotiable?)" 
                                value={commentText}
                                onChange={e => setCommentText(e.target.value)}
                                className="h-16 rounded-[1.5rem] border-none bg-background shadow-inner px-8 font-medium text-lg" 
                            />
                            <Button type="submit" size="icon" className="h-16 w-16 rounded-[1.5rem] shadow-xl bg-primary shrink-0 transition-all active:scale-90" disabled={!commentText.trim()}>
                                <Send className="h-6 w-6 text-white" />
                            </Button>
                        </form>
                    </div>
                </CardContent>
            </Card>
        </section>
    </div>
  );
}
