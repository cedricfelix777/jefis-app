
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
import { Heart, MapPin, Bookmark, Star, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { VerificationBadge } from "./verification-badge";
import { RelativeTime } from "./relative-time";

const PLACEHOLDER_IMAGE = "/images/placeholder-listing.png";

export function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  const isSaved = savedItems.includes(product.id);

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

  const formattedPrice = new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: product.currency || 'TZS', 
    maximumFractionDigits: 0 
  }).format(product.price);

  return (
    <Link href={`/phones/${product.id}`} className="group h-full">
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 group-hover:border-primary/20">
        <CardHeader className="p-0 relative">
          <div className="relative aspect-square w-full">
            <Image src={imageToDisplay} alt={product.model} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute top-3 right-3 flex flex-col gap-2">
                <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-black/40 text-white backdrop-blur-md border-none" onClick={handleSaveToggle}>
                    <Bookmark className={cn("h-4 w-4", isSaved && "fill-current text-yellow-400")} />
                </Button>
                <Badge className="font-black uppercase italic tracking-tighter bg-primary shadow-lg">{product.condition}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4 space-y-3">
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
            <span>{product.brand}</span>
            <span>{product.postedAt ? <RelativeTime date={product.postedAt} /> : ''}</span>
          </div>
          <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
            {product.model}
          </CardTitle>
          <p className="text-2xl font-black text-primary tracking-tighter">
            {product.currency || 'TZS'} {product.price.toLocaleString()}
          </p>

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
      </Card>
    </Link>
  );
}
