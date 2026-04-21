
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
import { Heart, Laptop, MapPin, Smartphone, Star, HardDrive, Shirt, Home, Wrench, ShoppingCart, Car, Briefcase, XCircle, Bookmark, FolderHeart, Zap } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useState, useEffect, useRef, type TouchEvent } from "react";

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;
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

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
        e.preventDefault();
        if (!isSaved) {
            handleSaveToggle();
        } else {
            toast({ title: "Already Saved", description: "This item is in your list." });
        }
    }
  };

  const handleDoubleTap = (e: React.MouseEvent | React.TouchEvent) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
        e.preventDefault();
        e.stopPropagation();
        toast({
            title: "Liked!",
            description: `You double-tapped to like ${product.brand} ${product.model}`,
        });
    }
    lastTap.current = now;
  };

  const getCategoryIcon = () => {
    switch (product.category) {
      case 'Laptop':
      case 'PC':
        return <Laptop className="mr-1 h-3.5 w-3.5" />;
      case 'Accessory':
      case 'Gadget':
        return <Star className="mr-1 h-3.5 w-3.5" />;
      case 'Appliance':
          return <Home className="mr-1 h-3.5 w-3.5" />;
      case 'Furniture':
          return <ShoppingCart className="mr-1 h-3.5 w-3.5" />;
      case 'Clothes':
          return <Shirt className="mr-1 h-3.5 w-3.5" />;
      case 'Cars and Motors':
          return <Car className="mr-1 h-3.5 w-3.5" />;
      case 'Services':
          return <Briefcase className="mr-1 h-3.5 w-3.5" />;
      case 'Shoes':
          return <Zap className="mr-1 h-3.5 w-3.5" />;
      case 'Hardware':
          return <Wrench className="mr-1 h-3.5 w-3.5" />;
      case 'Phone':
      default:
        return <Smartphone className="mr-1 h-3.5 w-3.5" />;
    }
  }

  return (
    <div className="relative h-full flex flex-col">
        <Link href={`/phones/${product.id}`} className="group flex-1" onClick={handleDoubleTap} onTouchStart={handleTouchStart}>
        <Card className={cn(
            "h-full flex flex-col overflow-hidden transition-all duration-300 ease-out hover:shadow-2xl hover:-translate-y-2 border-2 group-hover:border-primary/20 bg-card active:scale-[0.98]",
            product.status === 'sold-out' && 'opacity-60',
            isSaving && "scale-90 translate-y-20 opacity-50 blur-sm pointer-events-none"
            )}>
            <CardHeader className="p-0">
            <div className="relative aspect-square sm:aspect-[4/3] md:aspect-square w-full">
                <Image
                src={product.imageUrls[0]}
                alt={`${product.brand} ${product.model}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className={cn(
                    "object-cover transition-transform duration-700 ease-in-out group-hover:scale-110",
                    product.status === 'sold-out' && 'grayscale'
                    )}
                data-ai-hint={product.imageHints[0]}
                />
                
                {/* Visual Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="h-9 w-9 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-primary transition-colors border border-white/10"
                        onClick={handleSaveToggle}
                    >
                        <Bookmark className={cn("h-4.5 w-4.5", isSaved && "fill-current text-yellow-400")} />
                    </Button>
                    {product.status === 'sold-out' ? (
                        <Badge className="bg-destructive text-destructive-foreground font-black tracking-tighter italic uppercase" variant="destructive">
                            Sold Out
                        </Badge>
                    ) : (
                        <Badge variant={product.condition === 'New' ? 'default' : 'secondary'} className="font-bold shadow-lg">
                            {product.condition}
                        </Badge>
                    )}
                </div>
            </div>
            </CardHeader>
            <CardContent className="flex-grow p-4 md:p-5 space-y-3">
            <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">
                <div className="flex items-center bg-muted/50 px-2 py-0.5 rounded-full">
                    {getCategoryIcon()}
                    <span className="truncate max-w-[100px]">{product.subCategory || product.category}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-primary animate-pulse" />
                    <RelativeTime date={product.postedAt} />
                </div>
            </div>
            
            <CardTitle className="text-lg md:text-xl font-headline font-bold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {product.brand} {product.model}
            </CardTitle>
            
            <div className="flex items-center text-xs font-medium text-muted-foreground/80">
                <MapPin className="mr-1.5 h-3.5 w-3.5 text-primary" />
                <span className="truncate">{product.seller.location}</span>
            </div>
            </CardContent>
            
            <CardFooter className="p-4 md:p-5 pt-0 flex flex-col items-start gap-4">
                <div className="w-full h-px bg-gradient-to-r from-primary/10 via-transparent to-transparent" />
                <div className="flex justify-between items-center w-full">
                    <p className="text-xl md:text-2xl font-black text-primary tracking-tighter">
                        {new Intl.NumberFormat('en-TZ', { 
                            style: 'currency', 
                            currency: product.currency,
                            maximumFractionDigits: 0 
                        }).format(product.price)}
                    </p>
                    <div className="flex items-center gap-1 bg-primary/5 px-2 py-1 rounded-lg">
                        <Heart className="h-3 w-3 text-destructive fill-destructive" />
                        <span className="text-[10px] font-black text-primary">{product.likes}</span>
                    </div>
                </div>
            </CardFooter>
        </Card>
        </Link>

        {isSaving && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
                <div className="animate-out fade-out zoom-out-50 duration-700 fill-mode-forwards flex flex-col items-center">
                    <div className="bg-primary/20 p-8 rounded-full backdrop-blur-md">
                        <FolderHeart className="h-16 w-16 text-primary animate-bounce" />
                    </div>
                    <span className="text-primary font-black text-xs uppercase tracking-[0.2em] mt-2">Item Secured</span>
                </div>
            </div>
        )}
    </div>
  );
}
