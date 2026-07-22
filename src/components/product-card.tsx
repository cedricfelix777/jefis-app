'use client';

import React, { memo, useMemo, useState, useEffect } from 'react';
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
import { Bookmark, MapPin, Heart } from "lucide-react";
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
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from "firebase/database";

/**
 * @fileOverview Optimized Product Card for 1M DAU.
 * Features: RTDB Interaction Pulse to prevent Firestore write contention.
 */
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const { database, user } = useFirebase() || {};
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  
  // High-Frequency Pulse Sync (RTDB)
  const liveLikes = useRTDBCounter(product.id, 'likesCount', product.likes || 0);
  const [isLikedLocally, setIsLikedLocally] = useState(false);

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
        toast({ title: "Removed from Saved" });
    } else {
        setSavedItems([...(Array.isArray(savedItems) ? savedItems : []), product.id]);
        toast({ title: "Product Saved! 🔖" });
    }
  }

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || !database) return;

    const wasLiked = isLikedLocally;
    setIsLikedLocally(!wasLiked);
    audioManager.vibrate(wasLiked ? 10 : [40, 20]);

    try {
        // SCALING PROTOCOL: Atomic increment in RTDB to handle high-concurrency virality
        await rtdbUpdate(ref(database), {
            [`counters/${product.id}/likesCount`]: rtdbIncrement(wasLiked ? -1 : 1)
        });
    } catch (err) {
        setIsLikedLocally(wasLiked);
    }
  };

  const imageToDisplay = useMemo(() => {
    const primary = product.images?.[0] || product.imageUrls?.[0];
    return resolveSafeImageUrl(primary);
  }, [product.images, product.imageUrls]);

  const sellerName = useMemo(() => {
    return product.sellerName || product.seller?.displayName || "Merchant";
  }, [product.sellerName, product.seller]);

  return (
    <div className="h-full animate-in fade-in duration-500 fill-mode-both">
        <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-2 relative bg-card active:scale-[0.98] rounded-[1.8rem]">
            <Link 
              href={`/phones/${product.id}`} 
              prefetch={false}
              className="flex-1 flex flex-col"
            >
                <CardHeader className="p-0 relative">
                    <div className="relative aspect-square w-full bg-muted">
                        <Image 
                          src={imageToDisplay} 
                          alt={product.title || product.model} 
                          fill 
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-105" 
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                        />
                        
                        <div className="absolute top-3 right-3 flex flex-col gap-2">
                            <Button 
                              variant="secondary" 
                              size="icon" 
                              className="h-8 w-8 rounded-full bg-black/40 text-white backdrop-blur-md border-none" 
                              onClick={handleSaveToggle}
                            >
                                <Bookmark className={cn("h-3.5 w-3.5 transition-transform duration-300", isSaved && "fill-current text-yellow-400 scale-125")} />
                            </Button>
                            <ReportButton 
                                reportedUserId={product.userId || product.sellerId || product.seller?.id || ''} 
                                contentId={product.id} 
                                contentType="listing"
                                showLabel={false}
                                className="h-8 w-8 bg-black/40 text-white backdrop-blur-md border-none p-0 flex items-center justify-center"
                            />
                        </div>
                        
                        <div className="absolute bottom-3 left-3">
                            <Badge className="bg-primary/90 backdrop-blur-sm font-black uppercase italic tracking-tighter text-[9px] px-2 py-0.5 rounded-lg border-none shadow-lg">
                                {product.category || 'Item'}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow p-4 space-y-3">
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                            <span>{product.brand || 'Original'}</span>
                            <span className="flex items-center gap-1">
                                <Heart className={cn("h-2.5 w-2.5", isLikedLocally && "fill-current text-red-500")} /> 
                                {liveLikes.toLocaleString()}
                            </span>
                        </div>
                        <CardTitle className="text-lg font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                            {product.title || product.model || "Untitled Listing"}
                        </CardTitle>
                    </div>

                    <div className="flex items-center justify-between">
                        <p className="text-xl font-black text-primary tracking-tighter">
                            {product.currency || 'TZS'} {product.price?.toLocaleString() || '0'}
                        </p>
                        <Badge variant="outline" className="h-4 rounded-md text-[8px] font-black uppercase border-primary/20 text-primary px-1.5">{product.condition || 'Used'}</Badge>
                    </div>

                    <div className="pt-3 border-t border-dashed flex items-center justify-between">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <Avatar className="h-6 w-6 border shadow-sm shrink-0">
                                <AvatarImage src={product.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[8px] font-black italic">{sellerName[0]}</AvatarFallback>
                            </Avatar>
                            <span className="text-[9px] font-black tracking-tight leading-none truncate">{sellerName}</span>
                        </div>
                        <VerificationBadge status={!!product.seller?.verifiedStatus} />
                    </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                    <div className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground opacity-50 truncate">
                        <MapPin className="h-3 w-3 text-primary shrink-0" />
                        <span className="truncate">{product.location?.city || product.seller?.location || "Unknown"}</span>
                    </div>
                </CardFooter>
            </Link>
        </Card>
    </div>
  );
});