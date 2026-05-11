
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDoc, useFirebase, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { products, type Comment as CommentType, type JefisTag, type JefisTagType } from "@/lib/data";
import { collection, serverTimestamp, query, orderBy, doc, updateDoc, Timestamp } from "firebase/firestore";
import { MapPin, Phone as PhoneIcon, Send, Share2, MessageSquare, ArrowLeft, ShieldCheck, Star, ShoppingBag, Calendar, Tag, Plus, X, Info, Loader2, Zap, Settings2, Lock } from "lucide-react";
import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { VerificationBadge } from '@/components/verification-badge';
import { cn } from "@/lib/utils";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RelativeTime } from '@/components/relative-time';
import { useChatStore } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { OfferPublishSection, type OfferData } from '@/components/offer-publish-section';
import Link from 'next/link';

const PLACEHOLDER_IMAGE = "/images/placeholder-listing.png";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const { activeThemeId } = useChatStore();
  const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;

  const productDocRef = useMemoFirebase(() => {
    // Fix: Only create ref if user is authenticated
    return (firestore && user && id) ? doc(firestore, 'phoneListings', id) : null;
  }, [firestore, user, id]);

  const { data: dbProduct, isLoading: isProductLoading, error: productError } = useDoc<any>(productDocRef);

  const product = useMemo(() => dbProduct || products.find(p => p.id === id), [dbProduct, id]);
  const [commentText, setCommentText] = useState("");

  // Jefis Tag Management State
  const [isTagMgrOpen, setIsTagMgrOpen] = useState(false);
  const [newTagType, setNewTagType] = useState<JefisTagType>('Sale');
  const [newTagExpiry, setNewTagExpiry] = useState('');
  const [newTagDetails, setNewTagDetails] = useState('');

  // Offer Management State
  const [isOfferEditOpen, setIsOfferEditOpen] = useState(false);
  const [localOfferData, setLocalOfferData] = useState<OfferData | null>(null);

  const commentsQuery = useMemoFirebase(() => {
    if (!id || !firestore || !user) return null;
    return query(collection(firestore, 'phoneListings', id, 'comments'), orderBy('datePublished', 'asc'));
  }, [firestore, user, id]);
  const { data: comments } = useCollection<CommentType>(commentsQuery);

  useEffect(() => {
    if (user && !isProductLoading && (!product || productError)) {
      notFound();
    }
  }, [isProductLoading, product, productError, user]);

  if (!user) {
    return (
        <div className="container max-w-4xl mx-auto py-32 px-4 flex flex-col items-center justify-center text-center space-y-10">
            <div className="relative">
                <div className="h-28 w-28 rounded-[2.5rem] bg-primary/10 flex items-center justify-center text-primary shadow-xl">
                    <Lock className="h-12 w-12" />
                </div>
                <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-background rounded-full border-4 border-background flex items-center justify-center text-yellow-500 shadow-md">
                    <Zap className="h-5 w-5 fill-current" />
                </div>
            </div>
            <div className="space-y-4">
                <h1 className="text-5xl font-black italic uppercase tracking-tighter">Locked Listing</h1>
                <p className="text-xl text-muted-foreground max-w-md mx-auto leading-relaxed">
                    This marketplace item is reserved for Simu Ze2 members. Sign in to view details, contact the seller, and check offers.
                </p>
            </div>
            <Button size="lg" className="rounded-2xl px-16 h-16 text-xl font-black uppercase italic shadow-2xl shadow-primary/20 bg-primary" asChild>
                <Link href="/login">Sign In to Unlock</Link>
            </Button>
        </div>
    );
  }

  if (isProductLoading) return <div className="h-screen flex items-center justify-center bg-background"><div className="flex flex-col items-center gap-4"><Loader2 className="animate-spin h-10 w-10 text-primary" /><p className="text-[10px] font-black uppercase tracking-widest opacity-40">Verifying Listing Access</p></div></div>;
  if (!product || productError) return null;

  const isHighValue = ['Cars and Motors', 'PC'].includes(product.category);
  const isOwner = user?.uid === product.userId;
  const seller = product.seller;

  const handleUpdateOffer = async () => {
      if (!productDocRef) return;
      let finalOffer = null;
      if (localOfferData) {
          finalOffer = {
              active: true,
              discountPercent: localOfferData.discountType === 'percent' ? localOfferData.discountValue : undefined,
              discountAmount: localOfferData.discountType === 'fixed' ? localOfferData.discountValue : undefined,
              endDate: Timestamp.fromDate(new Date(localOfferData.endDate)),
              reason: localOfferData.reason,
              criteria: localOfferData.criteria,
              createdAt: serverTimestamp()
          };
      }
      
      try {
          await updateDoc(productDocRef, { offer: finalOffer });
          setIsOfferEditOpen(false);
          toast({ title: "Offer Updated! ✨" });
      } catch (e) {
          toast({ variant: 'destructive', title: "Failed to update offer" });
      }
  };

  const handlePostComment = async () => {
    if (!user) return router.push('/login');
    if (!commentText.trim()) return;
    
    try {
        await addDocumentNonBlocking(collection(firestore!, 'phoneListings', id, 'comments'), {
            text: commentText,
            userId: user.uid,
            userName: user.displayName || "Anonymous",
            userAvatar: user.photoURL || "",
            datePublished: serverTimestamp(),
        });
        setCommentText("");
        toast({ title: "Comment posted!" });
    } catch (e) {
        toast({ variant: 'destructive', title: "Could not post comment" });
    }
  };

  const handleAddTag = async () => {
    if (!productDocRef || !newTagExpiry || !newTagDetails) return;
    try {
        const currentTags = product.jefisTags || [];
        const updatedTags = [...currentTags, {
            id: Math.random().toString(36).substring(7),
            type: newTagType,
            expiryDate: newTagExpiry,
            details: newTagDetails
        }];
        await updateDoc(productDocRef, { jefisTags: updatedTags });
        setNewTagExpiry('');
        setNewTagDetails('');
        toast({ title: "Tag Added! ✨" });
    } catch (e) {
        toast({ variant: 'destructive', title: "Failed to update tags" });
    }
  };

  const handleDeleteTag = async (tagId: string) => {
    if (!productDocRef) return;
    try {
        const updatedTags = (product.jefisTags || []).filter((t: any) => t.id !== tagId);
        await updateDoc(productDocRef, { jefisTags: updatedTags });
        toast({ title: "Tag Removed" });
    } catch (e) {
        toast({ variant: 'destructive', title: "Failed to delete tag" });
    }
  };

  const hasOffer = product.offer && product.offer.active;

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

      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="rounded-full h-12 px-6 gap-2"><ArrowLeft className="h-4 w-4" /> Back to Market</Button>
        <div className="flex gap-3">
            {isOwner && (
                <>
                    <Dialog open={isOfferEditOpen} onOpenChange={setIsOfferEditOpen}>
                        <DialogTrigger asChild>
                            <Button className={cn(
                                "rounded-full h-12 px-6 font-black uppercase tracking-tighter italic gap-2 transition-all",
                                hasOffer ? "bg-[#A32D2D] hover:bg-[#8B2626] text-white" : "variant-outline border-primary/20 text-primary"
                            )}>
                                <Zap className="h-4 w-4" /> {hasOffer ? 'Active Offer until ' + format(product.offer.endDate?.toDate ? product.offer.endDate.toDate() : new Date(product.offer.endDate), 'MMM dd') : 'No Active Offer'}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md rounded-[2rem]">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Manage Listing Offer</DialogTitle>
                            </DialogHeader>
                            <div className="py-6 space-y-8">
                                <OfferPublishSection onOfferChange={setLocalOfferData} />
                                <Button className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-lg" onClick={handleUpdateOffer}>
                                    Save Offer Changes
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isTagMgrOpen} onOpenChange={setIsTagMgrOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-full h-12 px-6 border-primary/20 text-primary font-black uppercase tracking-tighter italic gap-2">
                                <Tag className="h-4 w-4" /> Manage Jefis Tags
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md rounded-[2rem]">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Business Labels</DialogTitle>
                            </DialogHeader>
                            <div className="py-6 space-y-6">
                                <div className="bg-muted/40 p-4 rounded-3xl space-y-4">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">New Label</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Select value={newTagType} onValueChange={(v: any) => setNewTagType(v)}>
                                            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Sale">Sale</SelectItem>
                                                <SelectItem value="Discount">Discount</SelectItem>
                                                <SelectItem value="Promotion">Promotion</SelectItem>
                                                <SelectItem value="Markdown">Markdown</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Input type="date" value={newTagExpiry} onChange={e => setNewTagExpiry(e.target.value)} className="rounded-xl" />
                                    </div>
                                    <Input placeholder="Offer details (e.g. 15% off)" value={newTagDetails} onChange={e => setNewTagDetails(e.target.value)} className="rounded-xl" />
                                    <Button className="w-full rounded-xl gap-2" onClick={handleAddTag} disabled={!newTagExpiry || !newTagDetails}><Plus className="h-4 w-4"/> Attach Label</Button>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Active Labels ({product.jefisTags?.length || 0})</p>
                                    <div className="space-y-2">
                                        {product.jefisTags?.map((tag: JefisTag) => (
                                            <div key={tag.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-2xl border">
                                                <div>
                                                    <p className="text-xs font-black uppercase text-primary">{tag.type}</p>
                                                    <p className="text-xs font-medium">{tag.details}</p>
                                                </div>
                                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/5" onClick={() => handleDeleteTag(tag.id)}><X className="h-4 w-4"/></Button>
                                            </div>
                                        ))}
                                        {(!product.jefisTags || product.jefisTags.length === 0) && <p className="text-center py-4 text-xs italic opacity-40">No labels attached yet.</p>}
                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
            <div className="relative aspect-square sm:aspect-video rounded-[3rem] overflow-hidden shadow-2xl border-4 border-muted/20 bg-muted">
                <Image src={product.imageUrls?.[0] || PLACEHOLDER_IMAGE} alt={product.model} fill className="object-cover" />
                
                {hasOffer && (
                    <div className="absolute top-6 right-6 w-16 h-16 rounded-full bg-[#A32D2D] text-white flex flex-col items-center justify-center shadow-2xl border-4 border-white animate-bounce z-10">
                        <span className="text-xl font-black leading-none">{product.offer.discountPercent}%</span>
                        <span className="text-[8px] font-black uppercase leading-none">OFF</span>
                    </div>
                )}

                <div className="absolute top-6 left-6 flex flex-wrap gap-2 z-10">
                    {product.jefisTags?.map((tag: any) => (
                        <Dialog key={tag.id}>
                            <DialogTrigger asChild>
                                <button className={cn(
                                    "px-4 py-2 rounded-full text-[10px] font-black uppercase italic tracking-tighter shadow-xl transition-all hover:scale-110 active:scale-95 border-2 border-white/20 backdrop-blur-md",
                                    tag.type === 'Sale' ? "bg-orange-500/90 text-white" :
                                    tag.type === 'Discount' ? "bg-blue-600/90 text-white" :
                                    tag.type === 'Promotion' ? "bg-green-600/90 text-white" : "bg-purple-600/90 text-white"
                                )}>
                                    {tag.type}
                                </button>
                            </DialogTrigger>
                            <DialogContent className="max-w-xs rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden">
                                <div className={cn(
                                    "p-6 text-white text-center space-y-2",
                                    tag.type === 'Sale' ? "bg-orange-500" :
                                    tag.type === 'Discount' ? "bg-blue-600" :
                                    tag.type === 'Promotion' ? "bg-green-600" : "bg-purple-600"
                                )}>
                                    <Tag className="mx-auto h-8 w-8 mb-2" />
                                    <h3 className="text-2xl font-black italic uppercase tracking-tighter">{tag.type} OFFER</h3>
                                </div>
                                <div className="p-8 space-y-6">
                                    <div className="bg-muted/50 p-5 rounded-2xl border border-dashed text-center">
                                        <p className="text-sm font-bold italic leading-relaxed">"{tag.details}"</p>
                                    </div>
                                    <div className="flex items-center justify-center gap-3 text-xs font-black uppercase tracking-widest text-muted-foreground">
                                        <Calendar className="h-4 w-4 text-primary" />
                                        <span>Ends: {tag.expiryDate}</span>
                                    </div>
                                    <Button className="w-full rounded-xl font-black uppercase tracking-tighter" onClick={() => router.push(`/messages/${seller?.id}`)}>Claim Offer</Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    ))}
                </div>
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
            
            {hasOffer ? (
                <div className="flex items-end gap-4">
                    <p className="text-5xl font-black text-[#A32D2D] tracking-tighter">
                        {product.currency || 'TZS'} {
                            (product.offer.discountPercent 
                                ? product.price * (1 - product.offer.discountPercent / 100) 
                                : product.price - (product.offer.discountAmount || 0)
                            ).toLocaleString()
                        }
                    </p>
                    <p className="text-xl font-bold text-muted-foreground line-through opacity-40 mb-1.5">
                        {product.currency || 'TZS'} {product.price.toLocaleString()}
                    </p>
                </div>
            ) : (
                <p className="text-5xl font-black text-primary tracking-tighter">
                    {product.currency || 'TZS'} {product.price.toLocaleString()}
                </p>
            )}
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
        <div className={cn("space-y-6 p-8 rounded-[3rem] transition-all duration-700", currentTheme.container)}>
            {comments?.map(c => (
                <div key={c.id} className="flex gap-4 group">
                    <Avatar className="h-10 w-10 border-2 border-primary/10">
                        <AvatarImage src={c.userAvatar} />
                        <AvatarFallback>{c.userName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className={cn("font-bold text-sm", currentTheme.textMain)}>{c.userName}</span>
                                <span className={cn("text-[10px] font-black uppercase opacity-30", currentTheme.textMain)}>
                                  {c.datePublished?.toDate ? <RelativeTime date={c.datePublished.toDate()} /> : 'Now'}
                                </span>
                            </div>
                            {user?.uid === c.userId && (
                                <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive opacity-0 group-hover:opacity-100" onClick={async () => {
                                    if (firestore) {
                                        const commentRef = doc(firestore, 'phoneListings', id, 'comments', c.id);
                                        await updateDoc(commentRef, { deleted: true });
                                        toast({ title: "Comment removed" });
                                    }
                                }}>
                                    <X className="h-3 w-3" />
                                </Button>
                            )}
                        </div>
                        <p className={cn("text-sm p-4 rounded-2xl rounded-tl-none font-medium italic transition-all duration-500", currentTheme.bubbleThem)}>"{c.text}"</p>
                    </div>
                </div>
            ))}
            {(!comments || comments.length === 0) && <p className={cn("text-center py-12 italic border-2 border-dashed rounded-[2rem] transition-all", currentTheme.textMain, currentTheme.header)}>No comments yet. Be the first to ask!</p>}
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
