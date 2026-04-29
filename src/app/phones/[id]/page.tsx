'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useDoc, useFirebase, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { type Comment as CommentType, products, type JefisTag, type JefisTagType } from "@/lib/data";
import { collection, serverTimestamp, query, orderBy, doc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { MapPin, Phone as PhoneIcon, Send, Share2, MessageSquare, ArrowLeft, Tag, Calendar as CalendarIcon, Info, X, Trash2, Plus, Loader2 } from "lucide-react";
import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { VerificationBadge } from '@/components/verification-badge';
import { UserActionsMenu } from '@/components/user-actions-menu';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return <span className="opacity-50">...</span>;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user, storage } = useFirebase();

  // Firestore Data Hook for real-time updates of the product itself (labels etc)
  const productDocRef = useMemoFirebase(() => (firestore && id ? doc(firestore, 'phoneListings', id) : null), [firestore, id]);
  
  // Wrapped useDoc with error catching
  const { data: dbProduct, isLoading: isProductLoading, error: productError } = useDoc<any>(productDocRef);

  // If useDoc throws an error (e.g., permission denied), Next.js catches it in error.tsx
  if (productError) {
      throw productError;
  }

  // Fallback to static data if not in Firestore (demo compatibility)
  const product = useMemo(() => dbProduct || products.find(p => p.id === id), [dbProduct, id]);

  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [activeTag, setActiveTag] = useState<JefisTag | null>(null);
  
  // Tag Editor State
  const [showAddTag, setShowAddTag] = useState(false);
  const [newTagType, setNewTagType] = useState<JefisTagType>('Sale');
  const [newTagExpiry, setNewTagExpiry] = useState('');
  const [newTagDetails, setNewTagDetails] = useState('');

  const commentsQuery = useMemoFirebase(() => {
    if (!id || !firestore) return null;
    return query(
        collection(firestore, 'phoneListings', id, 'comments'),
        orderBy('datePublished', 'asc')
    );
  }, [firestore, id]);

  const { data: comments } = useCollection<CommentType>(commentsQuery);

  // Trigger notFound() if loading is done and no product is found
  useEffect(() => {
      if (!isProductLoading && !product) {
          notFound();
      }
  }, [isProductLoading, product]);

  if (isProductLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;
  if (!product) return null; // Let useEffect trigger notFound

  const isOwner = user?.uid === product?.userId || user?.uid === product?.seller?.id;

  const handleSendMessage = async () => {
    if (!user) return router.push('/login');
    const commentsCollectionRef = id && firestore ? collection(firestore, 'phoneListings', id, 'comments') : null;
    if (!message.trim() || !commentsCollectionRef) return;

    setIsUploading(true);
    try {
        await addDocumentNonBlocking(commentsCollectionRef, {
            text: message,
            userId: user.uid,
            userName: user.displayName || "Anonymous",
            userAvatar: user.photoURL || "",
            phoneListingId: id,
            datePublished: serverTimestamp(),
            likes: 0,
        });
        setMessage("");
        toast({ title: "Comment published!" });
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not post comment.' });
    } finally {
        setIsUploading(false);
    }
  }

  const handleAddJefisTag = async () => {
    if (!newTagExpiry || !newTagDetails || !productDocRef) return;
    const newTag: JefisTag = {
        id: Math.random().toString(36).substring(7),
        type: newTagType,
        expiryDate: newTagExpiry,
        details: newTagDetails
    };
    const currentTags = product.jefisTags || [];
    const updatedTags = [...currentTags, newTag];
    updateDocumentNonBlocking(productDocRef, { jefisTags: updatedTags });
    toast({ title: "Jefis Tag Added ✨" });
    setShowAddTag(false);
    setNewTagExpiry('');
    setNewTagDetails('');
  };

  const handleDeleteJefisTag = (tagId: string) => {
      if (!productDocRef) return;
      const updatedTags = (product.jefisTags || []).filter((t: JefisTag) => t.id !== tagId);
      updateDocumentNonBlocking(productDocRef, { jefisTags: updatedTags });
      toast({ title: "Tag Deleted" });
  };

  const getTagColor = (type: JefisTagType) => {
      switch (type) {
          case 'Sale': return 'bg-orange-600';
          case 'Discount': return 'bg-blue-600';
          case 'Promotion': return 'bg-green-600';
          case 'Markdown': return 'bg-purple-600';
          default: return 'bg-primary';
      }
  }

  return (
    <div className="container max-w-7xl mx-auto py-6 md:py-12 px-4 pb-32 animate-in fade-in duration-500">
      <div className="mb-8 flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex items-center gap-2">
            {isOwner && (
                <Dialog open={showAddTag} onOpenChange={setShowAddTag}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="rounded-full gap-2 border-primary/20 text-primary">
                            <Tag className="h-4 w-4" /> Manage Jefis Tags
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem]">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Add Jefis Tag</DialogTitle>
                            <DialogDescription>Attach dynamic labels to your listing image.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase">Tag Type</Label>
                                <Select value={newTagType} onValueChange={(v: any) => setNewTagType(v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Sale">Sale</SelectItem>
                                        <SelectItem value="Discount">Discount</SelectItem>
                                        <SelectItem value="Promotion">Promotion</SelectItem>
                                        <SelectItem value="Markdown">Markdown</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase">Expiry Date</Label>
                                <Input type="date" value={newTagExpiry} onChange={e => setNewTagExpiry(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase">Offer Details</Label>
                                <Input placeholder="e.g. Buy 1 Get 1 Free!" value={newTagDetails} onChange={e => setNewTagDetails(e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button className="w-full rounded-xl h-12" onClick={handleAddJefisTag}>Attach Digital Label</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
            <Button variant="outline" size="icon" className="rounded-full" onClick={() => {}}>
                <Share2 className="h-4 w-4" />
            </Button>
            <UserActionsMenu reportedUserId={product.userId || product.seller.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-16">
        {/* Gallery Section with Jefis Tags Overlay */}
        <div className="lg:col-span-7 space-y-6">
            <div className="relative group">
                <Carousel className="w-full">
                    <CarouselContent>
                        {product.imageUrls?.map((url: string, index: number) => (
                            <CarouselItem key={index}>
                                <div className="relative aspect-square sm:aspect-video lg:aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-muted/30 bg-muted">
                                    <Image
                                        src={url}
                                        alt={`${product.brand} ${product.model}`}
                                        fill
                                        priority={index === 0}
                                        className="object-cover"
                                    />
                                    {/* Jefis Tags Overlay */}
                                    <div className="absolute top-6 left-6 flex flex-col gap-3 z-30 pointer-events-auto">
                                        {product.jefisTags?.map((tag: JefisTag) => (
                                            <div key={tag.id} className="flex items-center gap-1 group/tag">
                                                <Button 
                                                    className={cn("h-9 rounded-full px-5 font-black uppercase italic tracking-tighter text-[10px] shadow-2xl border-2 border-white/20 animate-in slide-in-from-left-4 transition-all hover:scale-110", getTagColor(tag.type))}
                                                    onClick={() => setActiveTag(tag)}
                                                >
                                                    {tag.type}
                                                </Button>
                                                {isOwner && (
                                                    <Button 
                                                        variant="destructive" 
                                                        size="icon" 
                                                        className="h-6 w-6 rounded-full opacity-0 group-hover/tag:opacity-100 transition-opacity" 
                                                        onClick={() => handleDeleteJefisTag(tag.id)}
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </Button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    {product.imageUrls?.length > 1 && (
                        <div className="hidden sm:block">
                            <CarouselPrevious className="left-6 h-12 w-12 bg-background/80 backdrop-blur" />
                            <CarouselNext className="right-6 h-12 w-12 bg-background/80 backdrop-blur" />
                        </div>
                    )}
                </Carousel>
            </div>
            
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {product.imageUrls?.map((url: string, index: number) => (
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
                <RelativeTime date={product.postedAt?.toDate ? product.postedAt.toDate() : product.postedAt} />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-foreground leading-[0.9]">
                {product.brand} <br />
                <span className="text-primary">{product.model}</span>
            </h1>
            
            <p className="text-3xl font-black text-primary tracking-tighter">
              {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency || 'TZS', maximumFractionDigits: 0 }).format(product.price)}
            </p>
          </div>
          
          <p className="text-lg leading-relaxed text-foreground/80 font-medium">
            {product.description}
          </p>
          
          <Card className="rounded-[2rem] border-none bg-muted/40 shadow-inner p-2">
            <CardHeader className='flex-row items-center justify-between p-6 pb-2'>
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14 border-4 border-background shadow-lg">
                    <AvatarImage src={product.seller?.avatarUrl} />
                    <AvatarFallback>{(product.seller?.name || 'S')[0]}</AvatarFallback>
                </Avatar>
                <div>
                    <h4 className="font-black italic uppercase tracking-tighter text-lg">{product.seller?.name || 'Verified Seller'}</h4>
                    <VerificationBadge status={product.seller?.verificationStatus || 'verified'} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 text-sm font-bold opacity-70">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{product.location || product.seller?.location}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                  <Button className="rounded-2xl h-14 text-lg font-black italic uppercase tracking-tighter uppercase shadow-xl bg-primary" onClick={() => router.push(`/messages/${[user?.uid, (product.userId || product.seller.id)].sort().join('_')}`)}>
                    <MessageSquare className="mr-2 h-5 w-5" /> Message
                  </Button>
                  <Button variant="secondary" className="rounded-2xl h-14 text-lg font-black italic uppercase tracking-tighter uppercase shadow-md bg-background border-2" onClick={() => window.location.href = `tel:${product.contact || product.seller?.contact}`}>
                    <PhoneIcon className="mr-2 h-5 w-5" /> Call
                  </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Jefis Tag Details Popup */}
      <Dialog open={!!activeTag} onOpenChange={(open) => !open && setActiveTag(null)}>
          <DialogContent className="rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl">
              <div className={cn("p-12 text-center text-white space-y-6", activeTag ? getTagColor(activeTag.type) : "bg-primary")}>
                  <div className="bg-white/20 h-16 w-16 rounded-3xl mx-auto flex items-center justify-center backdrop-blur-md">
                      <Tag className="h-8 w-8 text-white" />
                  </div>
                  <div>
                      <h2 className="text-6xl font-black italic uppercase tracking-tighter">{activeTag?.type}</h2>
                      <p className="text-white/80 font-bold uppercase tracking-widest text-sm mt-2">Active Digital Label</p>
                  </div>
                  <div className="bg-black/10 p-6 rounded-[2rem] border border-white/10">
                      <p className="text-xl font-bold leading-relaxed">"{activeTag?.details}"</p>
                  </div>
                  <div className="flex items-center justify-center gap-3 bg-white text-black px-6 py-3 rounded-full w-fit mx-auto shadow-xl">
                      <CalendarIcon className="h-4 w-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Offers Ends: {activeTag?.expiryDate}</span>
                  </div>
              </div>
              <div className="p-4 bg-background flex justify-center">
                  <Button variant="ghost" className="font-bold text-muted-foreground uppercase text-xs" onClick={() => setActiveTag(null)}>Close Details</Button>
              </div>
          </DialogContent>
      </Dialog>
      
      <Separator className="my-16" />

      <section id="comments" className="max-w-4xl mx-auto space-y-12">
        <h2 className="text-3xl font-black italic uppercase tracking-tighter">Community <span className="text-primary">Chat</span></h2>
        <div className="space-y-8">
          {comments?.map(comment => (
            <div key={comment.id} className="flex gap-4">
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
                <Input 
                    placeholder="Ask a question..." 
                    className="rounded-full h-12 bg-muted/50 border-none px-6" 
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                />
                <Button size="icon" className="rounded-full h-12 w-12 shrink-0 shadow-lg" onClick={handleSendMessage} disabled={isUploading}>
                    <Send className="h-5 w-5" />
                </Button>
            </div>
        </div>
      </section>
    </div>
  );
}
