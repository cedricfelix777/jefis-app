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
import { MapPin, Phone as PhoneIcon, Send, MessageSquare, ArrowLeft, ShieldCheck, Star, ShoppingBag, Calendar, Tag, Plus, X, Loader2, Zap, FileText } from "lucide-react";
import { SafeImage as Image } from "@/components/SafeImage";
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
import { RFQRequestModal } from '@/components/rfq/request-modal';
import { CommentQuickReplies } from '@/components/CommentQuickReplies';
import { getPlaceholderImage } from "@/lib/placeholder-images";

const PLACEHOLDER_IMAGE = getPlaceholderImage('market-placeholder');

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const { activeThemeId } = useChatStore();
  const currentTheme = CHAT_THEMES[activeThemeId] || CHAT_THEMES.default;

  const productDocRef = useMemoFirebase(() => (firestore && id ? doc(firestore, 'listings', id) : null), [firestore, id]);
  const { data: dbProduct, isLoading: isProductLoading, error: productError } = useDoc<any>(productDocRef);
  const product = useMemo(() => dbProduct || products.find(p => p.id === id), [dbProduct, id]);
  
  const [commentText, setCommentText] = useState("");
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [isTagMgrOpen, setIsTagMgrOpen] = useState(false);
  const [newTagType, setNewTagType] = useState<JefisTagType>('Sale');
  const [newTagExpiry, setNewTagExpiry] = useState('');
  const [newTagDetails, setNewTagDetails] = useState('');
  const [isOfferEditOpen, setIsOfferEditOpen] = useState(false);
  const [localOfferData, setLocalOfferData] = useState<OfferData | null>(null);

  const commentsQuery = useMemoFirebase(() => {
    if (!id || !firestore) return null;
    return query(collection(firestore, 'listings', id, 'comments'), orderBy('datePublished', 'asc'));
  }, [firestore, id]);
  const { data: comments } = useCollection<CommentType>(commentsQuery);

  const handlePostComment = async () => {
    if (!user) return router.push('/login');
    if (!commentText.trim()) return;
    try {
        await addDocumentNonBlocking(collection(firestore!, 'listings', id, 'comments'), {
            text: commentText,
            userId: user.uid,
            userName: user.displayName || "Anonymous",
            userAvatar: user.photoURL || "",
            datePublished: serverTimestamp(),
        });
        setCommentText("");
        setShowQuickReplies(false);
        toast({ title: "Comment posted!" });
    } catch (e) { toast({ variant: 'destructive', title: "Could not post comment" }); }
  };

  const handleAddTag = async () => {
    if (!productDocRef || !newTagExpiry || !newTagDetails) return;
    const currentTags = product.jefisTags || [];
    const updatedTags = [...currentTags, { id: Math.random().toString(36).substring(7), type: newTagType, expiryDate: newTagExpiry, details: newTagDetails }];
    await updateDoc(productDocRef, { jefisTags: updatedTags });
    setNewTagExpiry(''); setNewTagDetails(''); setIsTagMgrOpen(false);
  };

  if (isProductLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!product) return null;

  const isOwner = user?.uid === product.userId;
  const seller = product.seller;
  const title = product.title || product.model;
  const hasOffer = product.offer && product.offer.active;

  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-32 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="rounded-full h-12 px-6 gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>
        {isOwner && (
            <Button variant="outline" className="rounded-full h-12 px-6 gap-2 border-primary/20 text-primary" onClick={() => setIsTagMgrOpen(true)}><Tag className="h-4 w-4" /> Manage Tags</Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
            <div className="relative aspect-square sm:aspect-video rounded-[3rem] overflow-hidden shadow-2xl border-4 border-muted/20 bg-muted">
                <Image src={product.images?.[0] || PLACEHOLDER_IMAGE} alt={title} fill sizes="(max-width: 1024px) 100vw, 800px" unoptimized className="object-cover" />
            </div>
        </div>
        <div className="lg:col-span-5 space-y-8">
            <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">{product.brand} <span className="text-primary">{product.model}</span></h1>
            <p className="text-5xl font-black text-primary tracking-tighter">TZS {product.price.toLocaleString()}</p>
            <p className="text-lg leading-relaxed text-foreground/80 font-medium">{product.description}</p>
            <Card className="rounded-[2.5rem] border-none bg-muted/40 shadow-inner p-8 flex flex-row items-center gap-4">
                <Avatar className="h-16 w-16 border-4 border-background shadow-lg"><AvatarImage src={seller?.avatarUrl} /></Avatar>
                <div>
                    <h4 className="font-black italic uppercase tracking-tighter text-xl">{seller?.displayName}</h4>
                    <VerificationBadge status={seller?.verifiedStatus} isLarge />
                </div>
            </Card>
        </div>
      </div>

      <div className="mt-24 space-y-12">
        <h3 className="text-3xl font-black italic uppercase tracking-tighter">Community <span className="text-primary">Chat</span></h3>
        <div className={cn("space-y-6 p-8 rounded-[3rem]", currentTheme.container)}>
            {comments?.map(c => (
                <div key={c.id} className="flex gap-4 group">
                    <Avatar className="h-10 w-10"><AvatarImage src={c.userAvatar} /></Avatar>
                    <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                            <span className={cn("font-bold text-sm", currentTheme.textMain)}>{c.userName}</span>
                            <button onClick={() => setShowQuickReplies(true)} className="text-[10px] font-black uppercase text-primary/60">Reply</button>
                        </div>
                        <p className={cn("text-sm p-4 rounded-2xl rounded-tl-none font-medium italic", currentTheme.bubbleThem)}>"{c.text}"</p>
                    </div>
                </div>
            ))}
        </div>
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/80 backdrop-blur-xl border-t z-40">
            <div className="max-w-4xl mx-auto space-y-4">
                {showQuickReplies && <CommentQuickReplies onSelect={(text) => setCommentText(prev => prev + text)} />}
                <div className="flex gap-3">
                    <Input placeholder="Ask a question..." className="h-12 rounded-full px-6 border-none bg-muted shadow-inner" value={commentText} onChange={(e) => setCommentText(e.target.value)} onFocus={() => setShowQuickReplies(true)} />
                    <Button size="icon" className="h-12 w-12 rounded-full shadow-lg shrink-0" onClick={handlePostComment}><Send className="h-5 w-5" /></Button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
