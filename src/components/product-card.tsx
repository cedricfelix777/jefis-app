'use client';

import React, { memo, useMemo, useEffect } from 'react';
import { SafeImage as Image } from "@/components/SafeImage";
import { Link } from '@/navigation';
import type { Product } from "@/lib/data";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bookmark, MapPin, Heart, MessageSquare, Zap, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { VerificationBadge } from "./verification-badge";
import { RelativeTime } from "./relative-time";
import { ReportButton } from "./report-button";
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

/**
 * @fileOverview High-Density Product Card (4:3 Ratio).
 * Hardened: Wrapped Like and Chat buttons in GuestWriteGuard for Spec 16 permissions.
 */
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useFirebase() || {};
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  
  const { hasLiked, toggleLike } = useUserReactions();
  const isLiked = hasLiked(product.id);
  const liveLikes = useRTDBCounter(product.id, 'likesCount', product.likes || 0);

  const { ref: inViewRef, inView } = useInView({ threshold: 0.5, triggerOnce: true });
  const { recordView } = useBatchedViews({ collectionName: 'listings' });

  useEffect(() => {
    if (inView && product.id) {
        recordView(product.id);
    }
  }, [inView, product.id, recordView]);

  const isSaved = useMemo(() => {
    if (!Array.isArray(savedItems)) return false;
    return savedItems.includes(product.id);
  }, [savedItems, product.id]);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    audioManager.vibrate(30);
    if (isSaved) {
        setSavedItems(savedItems.filter(id => id !== product.id));
    } else {
        setSavedItems([...(Array.isArray(savedItems) ? savedItems : []), product.id]);
        toast({ title: "Product Saved! 🔖" });
    }
  }

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    audioManager.vibrate(20);
    await toggleLike(product.id, 'listings');
  };

  const handleChat = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const sellerId = product.userId || product.seller?.id;
      if (sellerId) router.push(`/messages/${sellerId}`);
  };

  const imageToDisplay = useMemo(() => {
    const primary = product.images?.[0] || product.imageUrls?.[0];
    return resolveSafeImageUrl(primary);
  }, [product.images, product.imageUrls]);

  const sellerName = useMemo(() => {
    return product.sellerName || product.seller?.displayName || "Merchant";
  }, [product.sellerName, product.seller]);

  const sellerId = product.userId || product.seller?.id || '';

  return (
    <div ref={inViewRef} className="h-full animate-in fade-in duration-500 fill-mode-both contain-content">
        <Card className={cn(
            "group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border relative bg-card active:scale-[0.98] rounded-[1rem] sm:rounded-[1.8rem]",
            product.isFeatured ? "border-primary/40 shadow-lg ring-2 ring-primary/5" : "border-muted/20"
        )}>
            <div className="absolute top-2 right-2 z-30 pointer-events-auto">
                <UserActionsMenu reportedUserId={sellerId} reportedContentId={product.id} reportedContentType="listing" />
            </div>

            <Link 
              href={`/phones/${product.id}`} 
              prefetch={false}
              className="flex-1 flex flex-col"
            >
                <CardHeader className="p-0 relative">
                    <div className="relative aspect-[4/3] w-full bg-muted">
                        <Image 
                          src={imageToDisplay} 
                          alt={product.title || product.model} 
                          fill 
                          unoptimized
                          className="object-cover transition-transform duration-700 group-hover:scale-105" 
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 250px"
                        />
                        
                        {product.isFeatured && (
                            <div className="absolute top-2 left-12 z-20">
                                <div className="bg-primary text-white px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1 border border-white/20 animate-in zoom-in duration-500">
                                    <Sparkles className="h-2 w-2" /> Featured
                                </div>
                            </div>
                        )}

                        <div className="absolute top-2 left-2 z-10">
                            <div className="bg-black/80 backdrop-blur-md px-2 py-1 rounded-lg shadow-lg border border-white/10">
                                <p className="text-[10px] sm:text-xs font-black text-primary tracking-tighter leading-none">
                                    {product.currency || 'TZS'} {product.price?.toLocaleString() || '0'}
                                </p>
                            </div>
                        </div>

                        <div className="absolute bottom-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              variant="secondary" 
                              size="icon" 
                              className="h-7 w-7 rounded-full bg-black/40 text-white backdrop-blur-md border-none" 
                              onClick={handleSaveToggle}
                            >
                                <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-current text-yellow-400")} />
                            </Button>
                        </div>
                        
                        <div className="absolute bottom-2 left-2 flex gap-1">
                            <Badge className="bg-white/10 backdrop-blur-md text-white text-[7px] font-black uppercase px-1.5 py-0.5 border-none">
                                {product.category || 'Item'}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow p-2.5 space-y-2">
                    <div className="space-y-0.5">
                        <div className="flex justify-between items-center text-[7px] font-black uppercase text-muted-foreground opacity-60">
                            <span className="truncate max-w-[60%]">{product.brand || 'Original'}</span>
                            <GuestWriteGuard actionLabel="like this product">
                                <button className="flex items-center gap-0.5 group/like" onClick={handleLike}>
                                    <Heart className={cn("h-2 w-2 transition-colors", isLiked ? "fill-red-500 text-red-500" : "group-hover/like:text-primary")} /> 
                                    <span className={cn(isLiked && "text-red-500")}>{liveLikes}</span>
                                </button>
                            </GuestWriteGuard>
                        </div>
                        <CardTitle className="text-[11px] sm:text-[14px] font-black italic uppercase tracking-tighter leading-tight line-clamp-2 min-h-[2.4em] group-hover:text-primary transition-colors">
                            {product.title || product.model || "Untitled Listing"}
                        </CardTitle>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 min-w-0 flex-1">
                            <MapPin className="h-2.5 w-2.5 text-primary shrink-0" />
                            <span className="text-[8px] font-bold text-muted-foreground truncate uppercase">{product.location?.city || "Ecosystem"}</span>
                        </div>
                        <GuestWriteGuard actionLabel="message the seller">
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 rounded-full bg-primary/5 text-primary hover:bg-primary hover:text-white"
                                onClick={handleChat}
                            >
                                <MessageSquare className="h-3.5 w-3.5" />
                            </Button>
                        </GuestWriteGuard>
                    </div>
                </CardContent>
                <CardFooter className="p-2.5 pt-0 border-t border-dashed mt-auto">
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <Avatar className="h-5 w-5 border shadow-xs shrink-0">
                                <AvatarImage src={product.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[6px] font-black italic">{sellerName[0]}</AvatarFallback>
                            </Avatar>
                            <span className="text-[8px] font-black tracking-tight truncate">{sellerName}</span>
                        </div>
                        <VerificationBadge status={!!product.seller?.verifiedStatus} className="scale-75 origin-right" />
                    </div>
                </CardFooter>
            </Link>
        </Card>
    </div>
  );
});
