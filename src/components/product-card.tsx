'use client';

import React, { memo, useMemo } from 'react';
import { SafeImage as Image } from "@/components/SafeImage";
import Link from "next/link";
import type { Product } from "@/lib/data";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Bookmark, Star, Zap, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { VerificationBadge } from "./verification-badge";
import { RelativeTime } from "./relative-time";
import { ReportButton } from "./report-button";
import { motion } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';
import { getPlaceholderImage, resolveSafeImageUrl } from "@/lib/placeholder-images";

const FALLBACK_IMAGE = getPlaceholderImage('market-placeholder');

/**
 * @fileOverview Optimized Product Card.
 * Pruned expensive animations to improve feed responsiveness for the Global Community.
 * Uses native CSS transitions for interaction states to reduce Main Thread blockage.
 */
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  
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

  const imageToDisplay = useMemo(() => {
    const primary = product.images?.[0] || product.imageUrls?.[0];
    return resolveSafeImageUrl(primary);
  }, [product.images, product.imageUrls]);

  const listingTitle = useMemo(() => {
    return product.title || product.model || "Untitled Listing";
  }, [product.title, product.model]);

  const sellerName = useMemo(() => {
    return product.sellerName || product.seller?.displayName || "Merchant";
  }, [product.sellerName, product.seller]);

  return (
    <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "50px" }}
        transition={{ duration: 0.3 }}
        className="h-full"
    >
        <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-2 relative bg-card active:scale-[0.98]">
            <Link href={`/phones/${product.id}`} className="flex-1 flex flex-col">
                <CardHeader className="p-0 relative">
                    <div className="relative aspect-square w-full bg-muted">
                        <Image 
                          src={imageToDisplay} 
                          alt={listingTitle} 
                          fill 
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-105" 
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 350px"
                        />
                        
                        <div className="absolute top-4 right-4 flex flex-col gap-2">
                            <Button 
                              variant="secondary" 
                              size="icon" 
                              className="h-9 w-9 rounded-full bg-black/40 text-white backdrop-blur-md border-none" 
                              onClick={handleSaveToggle}
                            >
                                <Bookmark className={cn("h-4 w-4 transition-transform duration-300", isSaved && "fill-current text-yellow-400 scale-125")} />
                            </Button>
                            <ReportButton 
                                reportedUserId={product.userId || product.sellerId || product.seller?.id || ''} 
                                contentId={product.id} 
                                contentType="listing"
                                className="h-9 w-9 bg-black/40 text-white backdrop-blur-md border-none p-0 flex items-center justify-center hover:bg-red-500/80"
                            />
                        </div>
                        
                        <div className="absolute bottom-4 left-4">
                            <Badge className="bg-primary font-black uppercase italic tracking-tighter text-[10px] px-3 py-1">
                                {product.category || 'Product'}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow p-5 space-y-4">
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                            <span>{product.brand || product.category || 'Item'}</span>
                            <span>{product.createdAt ? <RelativeTime date={product.createdAt} /> : ''}</span>
                        </div>
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                            {listingTitle}
                        </CardTitle>
                    </div>

                    <div className="flex items-center justify-between">
                        <p className="text-2xl font-black text-primary tracking-tighter">
                            {product.currency || 'TZS'} {product.price?.toLocaleString() || '0'}
                        </p>
                        <Badge variant="outline" className="rounded-lg text-[9px] font-black uppercase border-primary/20 text-primary">{product.condition || 'Used'}</Badge>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7 border shadow-sm">
                                <AvatarImage src={product.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[10px] font-black italic">{sellerName[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black tracking-tight leading-none">{sellerName}</span>
                                <div className="flex items-center gap-1 mt-0.5">
                                    <Star className="h-2 w-2 text-yellow-500 fill-current" />
                                    <span className="text-[8px] font-black">{product.seller?.averageRating || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                        <VerificationBadge status={!!product.seller?.verifiedStatus} />
                    </div>
                </CardContent>
                <CardFooter className="p-5 pt-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground opacity-60">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span className="truncate">{product.location?.city || product.seller?.location || "Unknown"}</span>
                    </div>
                </CardFooter>
            </Link>
        </Card>
    </motion.div>
  );
});
