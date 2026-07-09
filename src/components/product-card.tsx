'use client';

import React, { memo, useMemo } from 'react';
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
import { Bookmark, Star, MapPin } from "lucide-react";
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

/**
 * @fileOverview Optimized Product Card.
 * Uses native CSS animations and prefetch deferral to minimize network saturation.
 * Now includes Layout Isolation for off-screen render skipping.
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

  const sellerName = useMemo(() => {
    return product.sellerName || product.seller?.displayName || "Merchant";
  }, [product.sellerName, product.seller]);

  return (
    <div className="h-full animate-in fade-in duration-500 fill-mode-both layout-isolate">
        <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-2 relative bg-card active:scale-[0.98]">
            <Link 
              href={`/phones/${product.id}`} 
              prefetch={false} // Defer loading detail chunks until member interacts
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
                                className="h-9 w-9 bg-black/40 text-white backdrop-blur-md border-none p-0 flex items-center justify-center"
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
                            <span>{product.brand || 'Item'}</span>
                            <span>{product.createdAt ? <RelativeTime date={product.createdAt} /> : ''}</span>
                        </div>
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                            {product.title || product.model || "Untitled Listing"}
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
                            <span className="text-[10px] font-black tracking-tight leading-none truncate max-w-[80px]">{sellerName}</span>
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
    </div>
  );
});