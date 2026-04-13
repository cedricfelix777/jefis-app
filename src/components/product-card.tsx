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
import { Heart, Laptop, MapPin, Smartphone, Star, HardDrive, Shirt, Home, Wrench, ShoppingCart, Car, Briefcase, XCircle, Bookmark, FolderHeart } from "lucide-react";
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
    // Detect two-finger tap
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
        return <Laptop className="mr-1 h-4 w-4" />;
      case 'Accessory':
      case 'Gadget':
        return <Star className="mr-1 h-4 w-4" />;
      case 'Appliance':
          return <Home className="mr-1 h-4 w-4" />;
      case 'Furniture':
          return <ShoppingCart className="mr-1 h-4 w-4" />;
      case 'Clothes':
          return <Shirt className="mr-1 h-4 w-4" />;
      case 'Cars and Motors':
          return <Car className="mr-1 h-4 w-4" />;
      case 'Services':
          return <Briefcase className="mr-1 h-4 w-4" />;
      case 'Shoes':
          return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1 h-4 w-4"><path d="M4 21V19.5C4 18.12 5.12 17 6.5 17H12.5C13.88 17 15 18.12 15 19.5V21"/><path d="M19 12h-2.5a.5.5 0 0 1 0-1H19a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1a.5.5 0 0 1 .5-.5.5.5 0 0 1 .5.5v1.5a2 2 0 0 1-2 2h-1.5"/></svg>;
      case 'Hardware':
          return <Wrench className="mr-1 h-4 w-4" />;
      case 'Phone':
      default:
        return <Smartphone className="mr-1 h-4 w-4" />;
    }
  }

  return (
    <div className="relative">
        <Link href={`/phones/${product.id}`} className="group" onClick={handleDoubleTap} onTouchStart={handleTouchStart}>
        <Card className={cn(
            "h-full flex flex-col overflow-hidden transition-all duration-500 ease-in-out hover:shadow-xl hover:-translate-y-1",
            product.status === 'sold-out' && 'opacity-60',
            isSaving && "scale-90 translate-y-20 opacity-50 blur-sm pointer-events-none"
            )}>
            <CardHeader className="p-0">
            <div className="relative h-64 w-full">
                <Image
                src={product.imageUrls[0]}
                alt={`${product.brand} ${product.model}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className={cn(
                    "object-cover transition-transform duration-300 ease-in-out group-hover:scale-105",
                    product.status === 'sold-out' && 'grayscale'
                    )}
                data-ai-hint={product.imageHints[0]}
                />
                <div className="absolute top-2 right-2 flex flex-col gap-2">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70"
                        onClick={handleSaveToggle}
                    >
                        <Bookmark className={cn("h-4 w-4", isSaved && "fill-current text-yellow-400")} />
                    </Button>
                    {product.status === 'sold-out' ? (
                        <Badge className="bg-destructive text-destructive-foreground" variant="destructive">
                            <XCircle className="mr-2 h-4 w-4" />
                            Sold Out
                        </Badge>
                    ) : (
                        <Badge variant={product.condition === 'New' ? 'default' : 'secondary'}>
                            {product.condition}
                        </Badge>
                    )}
                </div>
            </div>
            </CardHeader>
            <CardContent className="flex-grow p-4">
            <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
                <div className="flex items-center">
                {getCategoryIcon()}
                <span>{product.subCategory ? `${product.category} / ${product.subCategory}` : product.category}</span>
                </div>
                <RelativeTime date={product.postedAt} />
            </div>
            <CardTitle className="text-lg font-headline mb-2 truncate">
                {product.brand} {product.model}
            </CardTitle>
            <div className="flex items-center text-sm text-muted-foreground mb-2">
                <MapPin className="mr-1 h-4 w-4" />
                <span>{product.seller.location}</span>
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
                <Heart className="mr-1 h-4 w-4 text-destructive" />
                <span>{product.likes} likes</span>
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-2 flex-col items-start gap-2">
            <p className="text-xl font-bold text-primary">
                {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency }).format(product.price)}
            </p>
            <div className="flex-wrap gap-2 flex">
                {product.storage && <Badge variant="outline">{product.storage}</Badge>}
                {product.color && <Badge variant="outline">{product.color}</Badge>}
            </div>
            </CardFooter>
        </Card>
        </Link>

        {isSaving && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
                <div className="animate-out fade-out zoom-out-50 duration-700 fill-mode-forwards flex flex-col items-center">
                    <FolderHeart className="h-16 w-16 text-primary animate-bounce" />
                    <span className="text-primary font-bold text-xs uppercase tracking-tighter">Saving...</span>
                </div>
            </div>
        )}
    </div>
  );
}
