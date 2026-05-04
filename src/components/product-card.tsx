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
import { Heart, Laptop, MapPin, Smartphone, Star, Car, Home, Bookmark } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useState, useEffect, useRef } from "react";

const PLACEHOLDER_IMAGE = "/images/placeholder-listing.png";

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted || !date) return null;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  const isSaved = savedItems.includes(product.id);
  const lastTap = useRef<number>(0);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveToggle = (e?: React.MouseEvent) => {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }

    let newSavedItems;
    if (isSaved) {
        newSavedItems = savedItems.filter(id => id !== product.id);
        toast({ title: "Unsaved", description: "Product removed from your saved items." });
    } else {
        newSavedItems = [...savedItems, product.id];
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 800);
        toast({ title: "Saved!", description: "Product added to your saved items." });
    }
    setSavedItems(newSavedItems);
  }

  const handleDoubleTap = (e: React.MouseEvent | React.TouchEvent) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
        e.preventDefault();
        e.stopPropagation();
        toast({
            title: "Liked!",
            description: `You liked ${product.brand} ${product.model}`,
        });
    }
    lastTap.current = now;
  };

  const getCategoryIcon = () => {
    switch (product.category) {
      case 'Laptop':
      case 'PC':
        return <Laptop className="mr-1 h-3.5 w-3.5" />;
      case 'Appliance':
          return <Home className="mr-1 h-3.5 w-3.5" />;
      case 'Cars and Motors':
          return <Car className="mr-1 h-3.5 w-3.5" />;
      case 'Phone':
      default:
        return <Smartphone className="mr-1 h-3.5 w-3.5" />;
    }
  }

  const imageToDisplay = product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls[0] 
    : PLACEHOLDER_IMAGE;

  return (
    <div className="relative h-full flex flex-col">
        <Link href={`/phones/${product.id}`} className="group flex-1" onClick={handleDoubleTap}>
        <Card className={cn(
            "h-full flex flex-col overflow-hidden transition-all duration-300 ease-out hover:shadow-2xl hover:-translate-y-2 border-2 group-hover:border-primary/20 bg-card active:scale-[0.98]",
            product.status === 'sold-out' && 'opacity-60',
            isSaving && "scale-90 translate-y-20 opacity-50 blur-sm pointer-events-none"
            )}>
            <CardHeader className="p-0">
            <div className="relative aspect-square sm:aspect-[4/3] md:aspect-square w-full">
                <Image
                src={imageToDisplay}
                alt={`${product.brand} ${product.model}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className={cn(
                    "object-cover transition-transform duration-700 ease-in-out group-hover:scale-110",
                    product.status === 'sold-out' && 'grayscale'
                    )}
                />
                
                <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="h-9 w-9 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-primary transition-colors border border-white/10"
                        onClick={handleSaveToggle}
                    >
                        <Bookmark className={cn("h-4.5 w-4.5", isSaved && "fill-current text-yellow-400")} />
                    </Button>
                    <Badge variant={product.condition === 'New' ? 'default' : 'secondary'} className="font-bold shadow-lg">
                        {product.condition}
                    </Badge>
                </div>
            </div>
            </CardHeader>
            <CardContent className="flex-grow p-4 space-y-3">
            <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">
                <div className="flex items-center bg-muted/50 px-2 py-0.5 rounded-full">
                    {getCategoryIcon()}
                    <span className="truncate max-w-[100px]">{product.subCategory || product.category}</span>
                </div>
                {product.postedAt && <RelativeTime date={product.postedAt} />}
            </div>
            
            <CardTitle className="text-lg font-headline font-bold leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                {product.brand} {product.model}
            </CardTitle>
            
            <p className="text-xl font-black text-primary tracking-tighter">
                {new Intl.NumberFormat('en-TZ', { 
                    style: 'currency', 
                    currency: product.currency || 'TZS',
                    maximumFractionDigits: 0 
                }).format(product.price)}
            </p>

            <div className="pt-2 border-t flex items-center justify-between">
                <Link href={`/profile/${product.seller?.id || product.userId}`} className="flex items-center gap-2 group/seller" onClick={(e) => e.stopPropagation()}>
                    <Avatar className="h-6 w-6 border">
                        <AvatarImage src={product.seller?.avatarUrl} />
                        <AvatarFallback className="text-[10px]">{product.seller?.name ? product.seller.name[0] : 'S'}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold truncate max-w-[80px] group-hover/seller:text-primary transition-colors">{product.seller?.name || 'Seller'}</span>
                        <div className="flex items-center gap-1">
                            <Star className="h-2 w-2 text-yellow-500 fill-current" />
                            <span className="text-[8px] font-black">{product.seller?.rating || 'N/A'}</span>
                        </div>
                    </div>
                </Link>
                {product.seller?.verificationStatus === 'verified' && (
                    <Badge className="bg-green-500 text-[8px] h-4 px-1.5 font-black uppercase">Verified</Badge>
                )}
            </div>
            </CardContent>
            
            <CardFooter className="p-4 pt-0 flex items-center justify-between">
                <div className="flex items-center text-[10px] font-medium text-muted-foreground/80">
                    <MapPin className="mr-1 h-3 w-3 text-primary" />
                    <span>{product.seller?.location || 'Tanzania'}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Heart className="h-3 w-3 text-destructive fill-destructive" />
                    <span className="text-[10px] font-black">{product.likes || 0}</span>
                </div>
            </CardFooter>
        </Card>
        </Link>
    </div>
  );
}
