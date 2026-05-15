
'use client';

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
import { Heart, MapPin, Bookmark, Star, Globe, Zap, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { VerificationBadge } from "./verification-badge";
import { RelativeTime } from "./relative-time";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogDescription,
    DialogFooter
} from "./ui/dialog";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import { RFQRequestModal } from "./rfq/request-modal";

const PLACEHOLDER_IMAGE = "/images/placeholder-listing.png";

function OfferCountdown({ endDate }: { endDate: any }) {
    const [timeLeft, setTimeLeft] = useState<{ d: number, h: number, m: number, s: number } | null>(null);

    useEffect(() => {
        const target = endDate?.toDate ? endDate.toDate() : new Date(endDate);
        const timer = setInterval(() => {
            const now = new Date();
            const diff = target.getTime() - now.getTime();
            if (diff <= 0) {
                setTimeLeft(null);
                clearInterval(timer);
                return;
            }
            setTimeLeft({
                d: Math.floor(diff / (1000 * 60 * 60 * 24)),
                h: Math.floor((diff / (1000 * 60 * 60)) % 24),
                m: Math.floor((diff / 1000 / 60) % 60),
                s: Math.floor((diff / 1000) % 60)
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [endDate]);

    if (!timeLeft) return <span className="text-destructive font-bold">Expired</span>;

    return (
        <span className="font-mono">
            {timeLeft.d > 0 && `${timeLeft.d}d `}{timeLeft.h}h {timeLeft.m}m {timeLeft.s}s
        </span>
    );
}

export function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  const isSaved = savedItems.includes(product.id);

  const hasActiveOffer = product.offer && product.offer.active;
  const hasFixedPrice = product.hasFixedPrice !== false;

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    let newSavedItems;
    if (isSaved) {
        newSavedItems = savedItems.filter(id => id !== product.id);
        toast({ title: "Removed from Saved" });
    } else {
        newSavedItems = [...savedItems, product.id];
        toast({ title: "Product Saved! 🔖" });
    }
    setSavedItems(newSavedItems);
  }

  const imageToDisplay = product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls[0] 
    : PLACEHOLDER_IMAGE;

  return (
    <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 group-hover:border-primary/20 relative">
        <div className="flex-1 flex flex-col">
            <CardHeader className="p-0 relative">
                <Link href={product.category === 'rental' ? `/rental/${product.id}` : `/phones/${product.id}`}>
                    <div className="relative aspect-square w-full">
                        <Image src={imageToDisplay} alt={product.model} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                        
                        {hasActiveOffer && (
                            <Dialog>
                                <DialogTrigger asChild>
                                    <button 
                                        className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-[#A32D2D] text-white flex flex-col items-center justify-center shadow-lg border-2 border-white z-20 transition-transform duration-200 group-hover:scale-110"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <span className="text-[10px] font-black leading-none">{product.offer?.discountPercent}%</span>
                                        <span className="text-[6px] font-black uppercase leading-none">OFF</span>
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="rounded-[2rem] max-w-xs border-none shadow-2xl p-0 overflow-hidden">
                                    <div className="bg-[#A32D2D] p-6 text-white text-center space-y-2">
                                        <Zap className="mx-auto h-8 w-8 mb-2 animate-pulse" />
                                        <h3 className="text-3xl font-black italic uppercase tracking-tighter">
                                            {product.offer?.discountPercent ? `${product.offer.discountPercent}% OFF` : `TZS ${product.offer?.discountAmount?.toLocaleString()} OFF`}
                                        </h3>
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-80">{product.offer?.reason}</p>
                                    </div>
                                    <div className="p-8 space-y-6">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Expires In</p>
                                            <div className="bg-muted/50 p-3 rounded-xl border border-dashed text-center">
                                                <OfferCountdown endDate={product.offer?.endDate} />
                                            </div>
                                        </div>
                                        {product.offer?.criteria && (
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Criteria</p>
                                                <p className="text-xs font-bold italic text-center text-foreground/80 leading-relaxed">"{product.offer.criteria}"</p>
                                            </div>
                                        )}
                                        <Button className="w-full h-12 rounded-xl font-black uppercase tracking-tighter bg-[#A32D2D] hover:bg-[#8B2626]" asChild>
                                            <Link href={product.category === 'rental' ? `/rental/${product.id}` : `/phones/${product.id}`}>View Full Listing</Link>
                                        </Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        )}

                        <div className="absolute top-3 right-3 flex flex-col gap-2">
                            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-black/40 text-white backdrop-blur-md border-none" onClick={handleSaveToggle}>
                                <Bookmark className={cn("h-4 w-4", isSaved && "fill-current text-yellow-400")} />
                            </Button>
                            <Badge className="font-black uppercase italic tracking-tighter bg-primary shadow-lg">{product.condition}</Badge>
                        </div>
                    </div>
                </Link>
            </CardHeader>
            <CardContent className="flex-grow p-4 space-y-3">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                    <span>{product.brand}</span>
                    <span>{product.postedAt ? <RelativeTime date={product.postedAt} /> : ''}</span>
                </div>
                <Link href={product.category === 'rental' ? `/rental/${product.id}` : `/phones/${product.id}`}>
                    <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                        {product.model}
                    </CardTitle>
                </Link>
                <div className="flex flex-col">
                    {hasFixedPrice ? (
                        hasActiveOffer ? (
                            <div className="space-y-0.5">
                                <p className="text-xs text-muted-foreground line-through opacity-50">
                                    {product.currency || 'TZS'} {product.price.toLocaleString()}
                                </p>
                                <p className="text-2xl font-black text-[#A32D2D] tracking-tighter">
                                    {product.currency || 'TZS'} {
                                        (product.offer?.discountPercent 
                                            ? product.price * (1 - product.offer.discountPercent / 100) 
                                            : product.price - (product.offer?.discountAmount || 0)
                                        ).toLocaleString()
                                    }
                                </p>
                            </div>
                        ) : (
                            <p className="text-2xl font-black text-primary tracking-tighter">
                                {product.currency || 'TZS'} {product.price.toLocaleString()}
                            </p>
                        )
                    ) : (
                        <div className="pt-1">
                            <RFQRequestModal product={product}>
                                <Button variant="outline" className="w-full h-10 rounded-xl font-black uppercase italic tracking-tighter border-primary/20 text-primary gap-2 hover:bg-primary/5">
                                    <FileText className="h-4 w-4" /> Request Quote
                                </Button>
                            </RFQRequestModal>
                        </div>
                    )}
                </div>

                <div className="pt-2 border-t flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border">
                            <AvatarImage src={product.seller?.avatarUrl} />
                            <AvatarFallback>{product.seller?.displayName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold leading-none">{product.seller?.displayName}</span>
                            <div className="flex items-center gap-1 mt-0.5">
                                <Star className="h-2 w-2 text-yellow-500 fill-current" />
                                <span className="text-[8px] font-black">{product.seller?.averageRating || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                    <VerificationBadge status={product.seller?.verifiedStatus} />
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex flex-col items-start gap-2 border-t pt-3 mt-1">
                <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-primary">
                    <Globe className="h-3 w-3" />
                    {product.seller?.country || 'Tanzania'}
                </div>
                <div className="flex items-center justify-between w-full text-[10px] font-bold opacity-60">
                    <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {product.seller?.location}</div>
                    <div className="flex items-center gap-1"><Heart className="h-3 w-3 fill-primary text-primary" /> {product.likes}</div>
                </div>
            </CardFooter>
        </div>
    </Card>
  );
}
