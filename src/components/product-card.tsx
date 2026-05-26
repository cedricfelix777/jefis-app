'use client';

import React, { memo, useMemo } from 'react';
import Image from "next/image";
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

const PLACEHOLDER_IMAGE = "/images/placeholder-listing.png";

/**
 * @fileOverview Optimized Product Card with Next.js Image optimization (sizes).
 */
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  const isSaved = useMemo(() => savedItems.includes(product.id), [savedItems, product.id]);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
        setSavedItems(savedItems.filter(id => id !== product.id));
        toast({ title: "Removed from Saved" });
    } else {
        setSavedItems([...savedItems, product.id]);
        toast({ title: "Product Saved! 🔖" });
    }
  }

  const imageToDisplay = product.images?.[0] || product.imageUrls?.[0] || PLACEHOLDER_IMAGE;
  const listingTitle = product.title || product.model || "Untitled Listing";
  const sellerName = product.sellerName || product.seller?.displayName || "Merchant";

  // Defensive currency display logic to prevent "toUpperCase is not a function"
  const displayCurrency = useMemo(() => {
    if (product && typeof product.currency === 'string') {
      return product.currency.toUpperCase();
    }
    return 'TZS';
  }, [product.currency]);

  return (
    <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 relative bg-card">
        <Link href={`/phones/${product.id}`} className="flex-1 flex flex-col">
            <CardHeader className="p-0 relative">
                <div className="relative aspect-square w-full bg-muted">
                    <Image 
                      src={imageToDisplay} 
                      alt={listingTitle} 
                      fill 
                      className="object-cover transition-transform duration-700 group-hover:scale-110" 
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 350px"
                    />
                    
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <Button variant="secondary" size="icon" className="h-9 w-9 rounded-full bg-black/40 text-white backdrop-blur-md border-none" onClick={handleSaveToggle}>
                            <Bookmark className={cn("h-4 w-4", isSaved && "fill-current text-yellow-400")} />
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
                        <span>{product.createdAt ? <RelativeTime date={product.createdAt} /> : (product.postedAt ? <RelativeTime date={product.postedAt} /> : '')}</span>
                    </div>
                    <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                        {listingTitle}
                    </CardTitle>
                </div>

                <div className="flex items-center justify-between">
                    <p className="text-2xl font-black text-primary tracking-tighter">
                        {displayCurrency} {product.price?.toLocaleString() || '0'}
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
  );
});