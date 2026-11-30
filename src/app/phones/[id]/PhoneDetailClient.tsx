"use client";

import React, { useState, useMemo } from 'react';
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
  ShieldCheck,
  FileText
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
import { safeCopyToClipboard } from '@/lib/utils/clipboard';
import { RFQRequestModal } from '@/components/rfq/request-modal';

/**
 * @fileOverview High-Fidelity Marketplace Detail Client.
 * Refactored to support diverse categories: Cars, Machinery, Materials, and Tech.
 */
export function PhoneDetailClient({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase() || {};

  const [commentText, setCommentText] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  const productDocRef = useMemoFirebase(() => (firestore && id && !id.startsWith('evt-') ? doc(firestore, 'marketplace_items', id) : null), [firestore, id]);
  const { data: dbProduct, isLoading: isProductLoading } = useDoc<any>(productDocRef);
  
  const product = useMemo(() => {
      if (dbProduct) return dbProduct;
      const mockProduct = products.find(p => p.id === id);
      if (mockProduct) return mockProduct;

      const event = events.find(e => e.id === id);
      if (event) {
          return {
              id: event.id,
              title: event.title,
              brand: "Ecosystem Event",
              category: 'event',
              price: event.price,
              currency: event.currency || 'TZS',
              images: [event.imageUrl],
              description: `Experience ${event.title} at ${event.venue}. Verified community node.`,
              location: { city: event.venue.split(',').pop()?.trim() || 'Zanzibar', area: event.venue },
              seller: {
                  id: 'organizer-node',
                  displayName: event.organizer,
                  avatarUrl: `https://picsum.photos/seed/${event.id}/200`,
                  verifiedStatus: true,
              }
          };
      }
      return null;
  }, [dbProduct, id]);

  const sellerId = product?.userId || product?.seller?.id;
  
  const followRef = useMemoFirebase(() => {
    if (!user || !firestore || !sellerId || user.uid === sellerId) return null;
    return doc(firestore, 'users', user.uid, 'following', sellerId);
  }, [user, firestore, sellerId]);
  const { data: followRecord } = useDoc(followRef);
  const isFollowing = !!followRecord;

  const commentsQuery = useMemoFirebase(() => {
    if (!id || !firestore) return null;
    return query(collection(firestore, 'marketplace_items', id, 'comments'), orderBy('datePublished', 'desc'));
  }, [firestore, id]);
  const { data: comments } = useCollection<CommentType>(commentsQuery);

  if (isProductLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;
  if (!product) return notFound();

  const isOwner = user?.uid === product.userId;
  const seller = product.seller;
  const images = product.images || product.imageUrls || [];
  const title = product.title || product.model;

  const handleFollow = async () => {
    if (!user || !followRef || !sellerId) return router.push('/login');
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

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-700">
        <header className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2 text-muted-foreground hover:text-primary">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <div className="flex gap-2">
                <Button variant="outline" size="icon" className={cn("rounded-full h-10 w-10 border-primary/20", isFollowing && "bg-primary/10")} onClick={handleFollow} disabled={isOwner}>
                    {isFollowing ? <UserCheck className="h-4 w-4 text-primary" /> : <UserPlus className="h-4 w-4 text-primary" />}
                </Button>
            </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7 space-y-6">
                <Card className="rounded-[3rem] overflow-hidden border-none shadow-2xl bg-zinc-950 aspect-square md:aspect-[4/3] relative group border-4 border-muted/20">
                    <Carousel className="w-full h-full">
                        <CarouselContent className="h-full">
                            {images.map((url: string, index: number) => (
                                <CarouselItem key={index} className="h-full relative flex items-center justify-center">
                                    <Image src={url} alt={`${title} - image ${index + 1}`} fill unoptimized className="object-cover" />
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
                </Card>
            </div>

            <div className="lg:col-span-5 space-y-8">
                <div className="space-y-4">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-primary tracking-[0.3em] opacity-60">{product.brand || product.category}</p>
                            <h1 className="text-4xl font-black italic uppercase tracking-tighter leading-none">{title}</h1>
                        </div>
                        <div className="text-right">
                             <p className="text-3xl font-black text-primary tracking-tighter">
                                {product.currency || 'TZS'} {product.price?.toLocaleString()}
                             </p>
                             {product.unit && <p className="text-[10px] font-bold uppercase opacity-40">{product.unit}</p>}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Badge variant="outline" className="rounded-full px-5 py-2 font-black uppercase italic tracking-tighter bg-primary/5 border-primary/20 text-primary">
                            {product.condition || 'Verified Node'}
                        </Badge>
                    </div>
                </div>

                <Card className="rounded-[2.5rem] border-none shadow-2xl bg-muted/20 p-8 space-y-8 relative overflow-hidden group">
                    <div className="flex items-center gap-5 relative z-10">
                        <Link href={`/profile/${sellerId}`}>
                            <Avatar className="h-16 w-16 border-4 border-background shadow-xl">
                                <AvatarImage src={seller?.avatarUrl} className="object-cover" />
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

                    <div className="grid grid-cols-1 gap-4 relative z-10">
                        <Button className="h-16 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-primary gap-2 transition-all active:scale-95" onClick={() => router.push(`/messages/${sellerId}`)}>
                            <MessageSquare className="h-5 w-5" /> Inquire Privately
                        </Button>
                        {product.rfqEnabled && (
                            <RFQRequestModal product={product}>
                                <Button variant="outline" className="h-16 rounded-2xl font-black uppercase italic tracking-widest border-2 border-primary/20 text-primary gap-2 transition-all active:scale-95">
                                    <FileText className="h-5 w-5" /> Request B2B Quote
                                </Button>
                            </RFQRequestModal>
                        )}
                    </div>
                </Card>

                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">Product Description</h3>
                    <div className="bg-muted/10 p-8 rounded-[2.5rem] border-2 border-dashed border-primary/10">
                        <p className="text-base font-medium leading-relaxed italic opacity-80 whitespace-pre-wrap">
                            "{product.description || 'No detailed node description provided.'}"
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <section className="mt-24 space-y-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Public Inquiry</h3>
                <span className="text-[10px] font-black uppercase opacity-30">{comments?.length || 0} Transmission Nodes</span>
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
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {(!comments || comments.length === 0) && (
                                <div className="py-20 text-center opacity-20 italic">
                                    <p className="font-black uppercase text-xs">No public inquiries established.</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </section>
    </div>
  );
}
