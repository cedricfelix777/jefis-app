
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDoc, useFirebase, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { products, type Comment as CommentType, type Review } from "@/lib/data";
import { collection, serverTimestamp, query, orderBy, doc } from "firebase/firestore";
import { MapPin, Phone as PhoneIcon, Send, Share2, MessageSquare, ArrowLeft, ShieldCheck, Star, ShoppingBag, Calendar } from "lucide-react";
import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { formatDistanceToNow, format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { VerificationBadge } from '@/components/verification-badge';
import { cn } from "@/lib/utils";

const PLACEHOLDER_IMAGE = "/images/placeholder-listing.png";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const productDocRef = useMemoFirebase(() => (firestore && id ? doc(firestore, 'phoneListings', id) : null), [firestore, id]);
  const { data: dbProduct, isLoading: isProductLoading } = useDoc<any>(productDocRef);

  const product = useMemo(() => dbProduct || products.find(p => p.id === id), [dbProduct, id]);
  const [commentText, setCommentText] = useState("");

  const commentsQuery = useMemoFirebase(() => {
    if (!id || !firestore) return null;
    return query(collection(firestore, 'phoneListings', id, 'comments'), orderBy('datePublished', 'asc'));
  }, [firestore, id]);
  const { data: comments } = useCollection<CommentType>(commentsQuery);

  if (isProductLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!product) return notFound();

  const isHighValue = ['Cars and Motors', 'PC'].includes(product.category);
  const seller = product.seller;

  const handlePostComment = async () => {
    if (!user) return router.push('/login');
    if (!commentText.trim()) return;
    
    await addDocumentNonBlocking(collection(firestore!, 'phoneListings', id, 'comments'), {
        text: commentText,
        userId: user.uid,
        userName: user.displayName || "Anonymous",
        userAvatar: user.photoURL || "",
        datePublished: serverTimestamp(),
    });
    setCommentText("");
    toast({ title: "Comment posted!" });
  };

  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-32 animate-in fade-in duration-500">
      
      {isHighValue && seller?.verifiedStatus && (
        <div className="mb-8 bg-blue-600 text-white p-6 rounded-[2.5rem] flex items-center justify-between shadow-2xl border-4 border-white/10 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><ShieldCheck className="h-32 w-32" /></div>
            <div className="flex items-center gap-4 relative z-10">
                <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                    <ShieldCheck className="h-8 w-8" />
                </div>
                <div>
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter">Verified Business Partner</h2>
                    <p className="text-xs font-bold uppercase opacity-80 tracking-widest">Transaction Security Guaranteed</p>
                </div>
            </div>
            <Badge variant="outline" className="text-white border-white/40 h-8 px-4 relative z-10 font-black uppercase italic tracking-tighter">Identity Cleared</Badge>
        </div>
      )}

      <Button variant="ghost" onClick={() => router.back()} className="mb-8 rounded-full h-12 px-6 gap-2"><ArrowLeft className="h-4 w-4" /> Back to Market</Button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
            <div className="relative aspect-square sm:aspect-video rounded-[3rem] overflow-hidden shadow-2xl border-4 border-muted/20 bg-muted">
                <Image src={product.imageUrls?.[0] || PLACEHOLDER_IMAGE} alt={product.model} fill className="object-cover" />
            </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
                <Badge variant="outline" className="rounded-full px-4 border-primary/20 text-primary font-black uppercase tracking-tighter italic">{product.category}</Badge>
                <Badge variant="secondary" className="rounded-full px-4 font-bold">{product.condition}</Badge>
            </div>
            <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none mb-2">
                {product.brand} <span className="text-primary">{product.model}</span>
            </h1>
            <p className="text-4xl font-black text-primary tracking-tighter">
                {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency || 'TZS', maximumFractionDigits: 0 }).format(product.price)}
            </p>
          </div>
          
          <p className="text-lg leading-relaxed text-foreground/80 font-medium">{product.description}</p>
          
          <Card className="rounded-[2.5rem] border-none bg-muted/40 shadow-inner overflow-hidden">
            <CardHeader className="p-8 pb-4 flex flex-row items-center gap-4">
                <Avatar className="h-16 w-16 border-4 border-background shadow-lg">
                    <AvatarImage src={seller?.avatarUrl} />
                    <AvatarFallback>{seller?.displayName?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                    <h4 className="font-black italic uppercase tracking-tighter text-xl leading-none mb-1">{seller?.displayName}</h4>
                    <div className="flex items-center gap-2">
                        <VerificationBadge status={seller?.verifiedStatus} isLarge />
                        <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-0.5 rounded-full">
                            <Star className="h-3 w-3 text-yellow-600 fill-current" />
                            <span className="text-xs font-black">{seller?.averageRating || 'N/A'}</span>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-8 pt-4 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-background/60 p-4 rounded-2xl border border-white/50 text-center shadow-sm">
                        <ShoppingBag className="h-5 w-5 mx-auto mb-2 text-primary opacity-40" />
                        <p className="text-[10px] font-black uppercase text-muted-foreground">Total Sales</p>
                        <p className="text-2xl font-black">{seller?.totalSales || 0}</p>
                    </div>
                    <div className="bg-background/60 p-4 rounded-2xl border border-white/50 text-center shadow-sm">
                        <Calendar className="h-5 w-5 mx-auto mb-2 text-primary opacity-40" />
                        <p className="text-[10px] font-black uppercase text-muted-foreground">Joined</p>
                        <p className="text-lg font-black">{seller?.joinedAt ? format(new Date(seller.joinedAt), 'MMM yyyy') : 'Recently'}</p>
                    </div>
                </div>
                <Button variant="outline" className="w-full h-12 rounded-2xl font-black uppercase tracking-tighter text-primary border-primary/20" onClick={() => router.push(`/profile/${seller?.id}`)}>View Full Seller Profile</Button>
                <div className="flex gap-3 pt-2">
                    <Button className="flex-1 h-14 rounded-2xl text-lg font-black italic uppercase shadow-xl bg-primary" onClick={() => router.push(`/messages/${seller?.id}`)}>Message</Button>
                    <Button variant="secondary" className="h-14 w-14 rounded-2xl p-0 shadow-md border-2 border-background" onClick={() => window.location.href = `tel:${seller?.contact}`}><PhoneIcon className="h-6 w-6" /></Button>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-24 space-y-12">
        <h3 className="text-3xl font-black italic uppercase tracking-tighter">Community <span className="text-primary">Chat</span></h3>
        <div className="space-y-6">
            {comments?.map(c => (
                <div key={c.id} className="flex gap-4 group">
                    <Avatar className="h-10 w-10 border-2 border-primary/10">
                        <AvatarImage src={c.userAvatar} />
                        <AvatarFallback>{c.userName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-sm">{c.userName}</span>
                            <span className="text-[10px] font-black uppercase opacity-30">{c.datePublished?.toDate ? formatDistanceToNow(c.datePublished.toDate(), { addSuffix: true }) : 'Now'}</span>
                        </div>
                        <p className="text-sm bg-muted/30 p-4 rounded-2xl rounded-tl-none font-medium italic">"{c.text}"</p>
                    </div>
                </div>
            ))}
            {(!comments || comments.length === 0) && <p className="text-center text-muted-foreground py-12 italic border-2 border-dashed rounded-[2rem]">No comments yet. Be the first to ask!</p>}
        </div>
        
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/80 backdrop-blur-xl border-t z-40">
            <div className="max-w-4xl mx-auto flex gap-3">
                <Input placeholder="Ask the seller a question..." className="h-12 rounded-full px-6 border-none bg-muted shadow-inner" value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                <Button size="icon" className="h-12 w-12 rounded-full shadow-lg shrink-0" onClick={handlePostComment}><Send className="h-5 w-5" /></Button>
            </div>
        </div>
      </div>
    </div>
  );
}

function Loader2({ className }: any) {
    return <svg className={cn("animate-spin h-10 w-10 text-primary", className)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
}
