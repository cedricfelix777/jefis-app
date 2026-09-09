'use client';

import React, { memo, useMemo, useEffect, useState } from 'react';
import { SafeImage as Image } from "@/components/SafeImage";
import { Link } from '@/navigation';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bookmark, MapPin, Heart, MessageSquare, Zap, Sparkles, ShieldCheck, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { VerificationBadge } from "./verification-badge";
import { RelativeTime } from "./relative-time";
import { audioManager } from '@/lib/audio-manager';
import { resolveSafeImageUrl } from "@/lib/placeholder-images";
import { useRTDBCounter } from "@/hooks/use-rtdb-counter";
import { useFirebase } from "@/firebase";
import { useRouter } from 'next/navigation';
import { useInView } from 'react-intersection-observer';
import { useBatchedViews } from '@/hooks/use-batched-views';
import { useUserReactions } from '@/context/UserReactionsContext';
import { GuestWriteGuard } from './guards/GuestWriteGuard';
import { UserActionsMenu } from './user-actions-menu';
import { RFQRequestModal } from './rfq/request-modal';

/**
 * @fileOverview High-Fidelity Product Card (4:3 Ratio).
 * ALIGNED: Optimized for /marketplace_items horizontal rails.
 * FEATURES: Emerald Verification Shield, Orange Promoted Border, and B2B RFQ node.
 */
export const ProductCard = memo(function ProductCard({ product }: { product: any }) {
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useFirebase() || {};
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  
  const { hasLiked, toggleLike } = useUserReactions();
  const id = product.id || product.itemId;
  const isLiked = hasLiked(id);
  
  const liveLikes = useRTDBCounter(id, 'likesCount', product.likes || 0);

  const { ref: inViewRef, inView } = useInView({ threshold: 0.5, triggerOnce: true });
  const { recordView } = useBatchedViews({ collectionName: 'marketplace_items' });

  useEffect(() => {
    if (inView && id) {
        recordView(id);
    }
  }, [inView, id, recordView]);

  const isSaved = useMemo(() => {
    if (!Array.isArray(savedItems)) return false;
    return savedItems.includes(id);
  }, [savedItems, id]);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    audioManager.vibrate(30);
    if (isSaved) {
        setSavedItems(savedItems.filter(sid => sid !== id));
    } else {
        setSavedItems([...(Array.isArray(savedItems) ? savedItems : []), id]);
        toast({ title: "Product Saved! 🔖" });
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    audioManager.vibrate(20);
    await toggleLike(id, 'marketplace_items');
  };

  const handleChat = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const sellerId = product.userId || product.sellerId || product.seller?.id;
      if (sellerId) router.push(`/messages/${sellerId}`);
  };

  const imageToDisplay = useMemo(() => {
    const primary = product.mediaUrls?.[0] || product.images?.[0] || product.imageUrls?.[0];
    return resolveSafeImageUrl(primary);
  }, [product.mediaUrls, product.images, product.imageUrls]);

  const sellerName = product.posterName || product.sellerName || product.seller?.displayName || "Merchant";
  const sellerId = product.userId || product.sellerId || product.seller?.id || '';

  return (
    <div ref={inViewRef} className="h-full w-[260px] sm:w-[280px] flex-shrink-0 snap-start animate-in fade-in duration-500 fill-mode-both contain-content">
        <Card className={cn(
            "group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl border relative bg-card active:scale-[0.98] rounded-[2rem] border-muted/20",
            (product.isPromoted || product.isFeatured) && "border-primary/60 ring-2 ring-primary/10"
        )}>
            {/* Contextual Actions Menu */}
            <div className="absolute top-3 right-3 z-30 pointer-events-auto">
                <UserActionsMenu reportedUserId={sellerId} reportedContentId={id} reportedContentType="listing" className="bg-background/40 backdrop-blur-md" />
            </div>

            <Link href={`/phones/${id}`} prefetch={false} className="flex-1 flex flex-col">
                <CardHeader className="p-0 relative">
                    {/* MEDIA CONTAINER: Strict 4:3 Aspect Ratio */}
                    <div className="relative aspect-[4/3] w-full bg-muted overflow-hidden">
                        <Image src={imageToDisplay} alt={product.title} fill unoptimized className="object-cover transition-transform duration-1000 group-hover:scale-110" />
                        
                        {/* FEATURED NODE INDICATOR */}
                        {(product.isPromoted || product.isFeatured) && (
                            <div className="absolute top-3 left-3 z-20">
                                <div className="bg-primary text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl flex items-center gap-1.5 border border-white/20 animate-pulse">
                                    <Sparkles className="h-2.5 w-2.5 fill-current" /> Promoted
                                </div>
                            </div>
                        )}

                        {/* PRICE TAG OVERLAY */}
                        <div className="absolute bottom-3 left-3 z-10">
                            <div className="bg-[#09090B]/80 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-xl border border-white/10">
                                <p className="text-xs sm:text-sm font-black text-primary tracking-tighter leading-none font-mono">
                                    {product.currency || 'TZS'} {product.price?.toLocaleString() || '0'}
                                </p>
                            </div>
                        </div>

                        {/* EMERALD VERIFICATION SHIELD */}
                        {product.isVerified && (
                             <div className="absolute bottom-3 right-3 z-20">
                                <div className="bg-green-600 text-white p-1.5 rounded-full shadow-lg border-2 border-white/20">
                                    <ShieldCheck className="h-4 w-4" />
                                </div>
                             </div>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="flex-grow p-5 space-y-4">
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-[8px] font-black uppercase text-muted-foreground opacity-60">
                            <span className="truncate max-w-[60%]">{product.category || 'General'}</span>
                            <GuestWriteGuard actionLabel="like this product">
                                <button className="flex items-center gap-1 group/like" onClick={handleLike}>
                                    <Heart className={cn("h-3 w-3 transition-colors", isLiked ? "fill-red-500 text-red-500" : "group-hover/like:text-primary")} /> 
                                    <span className={cn("font-mono", isLiked && "text-red-500")}>{liveLikes}</span>
                                </button>
                            </GuestWriteGuard>
                        </div>
                        <CardTitle className="text-base font-black italic uppercase tracking-tighter leading-tight line-clamp-2 min-h-[2.6em] group-hover:text-primary transition-colors">
                            {product.title || "Untitled Listing"}
                        </CardTitle>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                            <MapPin className="h-3 w-3 text-primary shrink-0" />
                            <span className="text-[10px] font-bold text-muted-foreground truncate uppercase">{product.location?.city || product.location || "Ecosystem"}</span>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="secondary" size="icon" className={cn("h-8 w-8 rounded-full border-none transition-all active:scale-90", isSaved ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")} onClick={handleSaveToggle}>
                                <Bookmark className={cn("h-4 w-4", isSaved && "fill-current")} />
                            </Button>
                            <GuestWriteGuard actionLabel="message the seller">
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-primary/5 text-primary hover:bg-primary/10 active:scale-90" onClick={handleChat}>
                                    <MessageSquare className="h-4 w-4" />
                                </Button>
                            </GuestWriteGuard>
                        </div>
                    </div>
                    
                    {/* B2B RFQ NODE TRIGGER */}
                    {product.rfqEnabled && (
                        <div className="pt-2 border-t border-dashed border-muted/50">
                            <RFQRequestModal product={product}>
                                <Button variant="outline" className="w-full h-10 rounded-xl font-black uppercase italic tracking-tighter text-[9px] gap-2 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all">
                                    <FileText className="h-3.5 w-3.5" /> Request B2B Quote
                                </Button>
                            </RFQRequestModal>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="p-5 pt-0 mt-auto">
                    <div className="flex items-center justify-between w-full border-t border-dashed pt-4">
                        <div className="flex items-center gap-2 min-w-0">
                            <Avatar className="h-6 w-6 border-2 border-primary/5 shadow-xs shrink-0">
                                <AvatarImage src={product.posterAvatar || product.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[8px] font-black italic">{sellerName[0]}</AvatarFallback>
                            </Avatar>
                            <span className="text-[9px] font-black tracking-tight truncate opacity-60 italic">{sellerName}</span>
                        </div>
                        <span className="text-[8px] font-black uppercase opacity-30 tracking-widest">
                            <RelativeTime date={product.createdAt || product.postedAt} />
                        </span>
                    </div>
                </CardFooter>
            </Link>
        </Card>
    </div>
  );
});

