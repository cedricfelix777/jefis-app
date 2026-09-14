'use client';

import React, { memo, useMemo, useEffect } from 'react';
import { SafeImage as Image } from "@/components/SafeImage";
import { Link } from '@/navigation';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bookmark, MapPin, Heart, ShieldCheck, Sparkles } from "lucide-react";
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
import { useInView } from 'react-intersection-observer';
import { useBatchedViews } from '@/hooks/use-batched-views';
import { useUserReactions } from '@/context/UserReactionsContext';
import { GuestWriteGuard } from './guards/GuestWriteGuard';
import { UserActionsMenu } from './user-actions-menu';

/**
 * @fileOverview High-Density Product Card (4:3 Ratio).
 * ALIGNED: Mapping interactions directly to user profiles.
 */
export const ProductCard = memo(function ProductCard({ product }: { product: any }) {
  const { toast } = useToast();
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
        toast({ title: "Saved! 🔖" });
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    audioManager.vibrate(20);
    await toggleLike(id, 'marketplace_items');
  };

  const imageToDisplay = useMemo(() => {
    const primary = product.mediaUrls?.[0] || product.images?.[0] || product.imageUrls?.[0];
    return resolveSafeImageUrl(primary);
  }, [product.mediaUrls, product.images, product.imageUrls]);

  const sellerName = product.posterName || product.sellerName || product.seller?.displayName || "Merchant";
  const sellerId = product.userId || product.sellerId || product.authorId || product.seller?.id || 'guest';

  return (
    <div ref={inViewRef} className="h-full w-[155px] sm:w-[200px] flex-shrink-0 snap-start animate-in fade-in duration-500 fill-mode-both contain-content">
        <Card className={cn(
            "group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border relative bg-card active:scale-[0.98] rounded-[1.2rem] border-muted/20",
            (product.isPromoted || product.isFeatured) && "border-primary/60 ring-2 ring-primary/5"
        )}>
            {/* Contextual Actions Menu (Mini) */}
            <div className="absolute top-2 right-2 z-30 pointer-events-auto">
                <UserActionsMenu reportedUserId={sellerId} reportedContentId={id} reportedContentType="listing" className="bg-background/60 backdrop-blur-md h-7 w-7" />
            </div>

            {/* SEPARATE NAVIGATION NODES (To avoid nested links) */}
            <div className="flex-1 flex flex-col">
                <Link href={`/phones/${id}`} prefetch={false} className="flex-1 flex flex-col">
                    <CardHeader className="p-0 relative">
                        {/* MEDIA CONTAINER: Strict 4:3 Aspect Ratio */}
                        <div className="relative aspect-[4/3] w-full bg-muted overflow-hidden">
                            <Image src={imageToDisplay} alt={product.title} fill unoptimized className="object-cover transition-transform duration-1000 group-hover:scale-110" />
                            
                            {/* FEATURED NODE INDICATOR (Compact) */}
                            {(product.isPromoted || product.isFeatured) && (
                                <div className="absolute top-2 left-2 z-20">
                                    <div className="bg-primary text-white p-1 rounded-full shadow-lg border border-white/20 animate-pulse">
                                        <Sparkles className="h-2 w-2 fill-current" />
                                    </div>
                                </div>
                            )}

                            {/* PRICE TAG OVERLAY (Dense) */}
                            <div className="absolute bottom-2 left-2 z-10">
                                <div className="bg-[#09090B]/85 backdrop-blur-md px-2 py-1 rounded-lg shadow-xl border border-white/10">
                                    <p className="text-[9px] sm:text-xs font-black text-primary tracking-tighter leading-none font-mono">
                                        {product.currency || 'TZS'} {product.price?.toLocaleString() || '0'}
                                    </p>
                                </div>
                            </div>

                            {/* EMERALD VERIFICATION SHIELD (Compact) */}
                            {product.isVerified && (
                                <div className="absolute bottom-2 right-2 z-20">
                                    <div className="bg-green-600 text-white p-0.5 rounded-full shadow-lg border-2 border-white/20">
                                        <ShieldCheck className="h-2.5 w-2.5" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="flex-grow p-2.5 space-y-2">
                        <div className="space-y-0.5">
                            <div className="flex justify-between items-center text-[7px] font-black uppercase text-muted-foreground opacity-60">
                                <span className="truncate max-w-[60%]">{product.category || 'General'}</span>
                                <GuestWriteGuard actionLabel="like this product">
                                    <button className="flex items-center gap-1 group/like" onClick={handleLike}>
                                        <Heart className={cn("h-2.5 w-2.5 transition-colors", isLiked ? "fill-red-500 text-red-500" : "group-hover/like:text-primary")} /> 
                                        <span className={cn("font-mono text-[8px]", isLiked && "text-red-500")}>{liveLikes}</span>
                                    </button>
                                </GuestWriteGuard>
                            </div>
                            <CardTitle className="text-[11px] sm:text-sm font-black italic uppercase tracking-tighter leading-tight line-clamp-2 min-h-[2.4em] group-hover:text-primary transition-colors">
                                {product.title || "Untitled Listing"}
                            </CardTitle>
                        </div>

                        <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1 min-w-0 flex-1">
                                <MapPin className="h-2.5 w-2.5 text-primary shrink-0" />
                                <span className="text-[8px] font-bold text-muted-foreground truncate uppercase">{product.location?.city || product.location || "Ecosystem"}</span>
                            </div>
                            <Button variant="ghost" size="icon" className={cn("h-6 w-6 rounded-full border-none transition-all active:scale-90 shrink-0", isSaved ? "text-primary" : "text-muted-foreground/30")} onClick={handleSaveToggle}>
                                <Bookmark className={cn("h-3 w-3", isSaved && "fill-current")} />
                            </Button>
                        </div>
                    </CardContent>
                </Link>

                <CardFooter className="p-2.5 pt-0 mt-auto pointer-events-auto">
                    <div className="flex items-center justify-between w-full border-t border-dashed pt-2">
                        {/* GLOBAL PROFILE NAVIGATION TRIGGER (Wrapped with stopPropagation) */}
                        <Link 
                            href={`/profile/${sellerId}`} 
                            onClick={(e) => e.stopPropagation()} 
                            className="flex items-center gap-1 min-w-0 hover:opacity-80 transition-opacity z-10"
                        >
                            <Avatar className="h-4 w-4 border shadow-xs shrink-0">
                                <AvatarImage src={product.posterAvatar || product.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[6px] font-black italic">{sellerName[0]}</AvatarFallback>
                            </Avatar>
                            <span className="text-[7px] font-black tracking-tight truncate opacity-40 italic">{sellerName}</span>
                        </Link>
                        <span className="text-[7px] font-black uppercase opacity-20 tracking-widest">
                            <RelativeTime date={product.createdAt || product.postedAt} />
                        </span>
                    </div>
                </CardFooter>
            </div>
        </Card>
    </div>
  );
});