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
import { Heart, MapPin, Bookmark, MessageSquare, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getPlaceholderImage } from "@/lib/placeholder-images";
import { useRouter } from 'next/navigation';
import { VerificationBadge } from './verification-badge';

const PLACEHOLDER_IMAGE = getPlaceholderImage('market-placeholder');

/**
 * @fileOverview High-Density Rental Card (4:3 Ratio).
 * Synchronized with the high-fidelity Marketplace Grid protocol (w-[155px]).
 */
export function RentalCard({ rental }: { rental: Product }) {
  const { toast } = useToast();
  const router = useRouter();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  const isSaved = savedItems.includes(rental.id);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
        setSavedItems(savedItems.filter(id => id !== rental.id));
    } else {
        setSavedItems([...savedItems, rental.id]);
        toast({ title: "Property Saved! 🔖" });
    }
  };

  const mainImage = (rental.images && rental.images.length > 0) ? rental.images[0] : (rental.imageUrls?.[0] || PLACEHOLDER_IMAGE);

  return (
    <div className="layout-isolate h-full w-[155px] sm:w-[200px] flex-shrink-0 snap-start">
        <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border border-muted/20 relative bg-card rounded-[1.2rem]">
            <Link href={`/rental/${rental.id}`} className="flex-1 flex flex-col">
                <CardHeader className="p-0 relative">
                    <div className="relative aspect-[4/3] w-full bg-muted">
                        <Image src={mainImage} alt={rental.model} fill unoptimized sizes="155px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        
                        <div className="absolute top-1.5 left-1.5 z-10">
                            <div className="bg-black/85 backdrop-blur-md px-1.5 py-0.5 rounded-md shadow-lg border border-white/10">
                                <p className="text-[8px] sm:text-[10px] font-black text-primary tracking-tighter leading-none">
                                    {rental.currency} {rental.price?.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {rental.seller?.verifiedStatus && (
                             <div className="absolute bottom-1.5 right-1.5 z-20">
                                <div className="bg-green-600 text-white p-0.5 rounded-full shadow-lg border border-white/20">
                                    <ShieldCheck className="h-2.5 w-2.5" />
                                </div>
                             </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="flex-grow p-2 space-y-1.5">
                    <div className="space-y-0.5">
                        <CardTitle className="text-[10px] sm:text-xs font-black italic uppercase tracking-tighter leading-tight line-clamp-2 min-h-[2.4em] group-hover:text-primary transition-colors">
                            {rental.model || rental.title}
                        </CardTitle>
                        <div className="flex items-center gap-1 text-[7px] text-muted-foreground font-bold uppercase truncate">
                            <MapPin className="h-2 w-2 text-primary shrink-0" />
                            <span className="truncate">{rental.location?.city || rental.seller?.location}</span>
                        </div>
                    </div>
                    <div className="flex gap-1 overflow-hidden">
                        <span className="bg-muted/50 px-1 py-0.5 rounded-[4px] text-[6px] font-black uppercase border whitespace-nowrap">{rental.roomType || 'Rental'}</span>
                    </div>
                </CardContent>
                <CardFooter className="p-2 pt-0 border-t border-dashed mt-auto">
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1 min-w-0">
                            <Avatar className="h-4 w-4 border shrink-0">
                                <AvatarImage src={rental.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[5px] font-black uppercase">L</AvatarFallback>
                            </Avatar>
                            <span className="text-[7px] font-black tracking-tight truncate opacity-40 italic">{rental.seller?.displayName || "Host"}</span>
                        </div>
                        <Button variant="ghost" size="icon" className={cn("h-5 w-5 rounded-full", isSaved ? "text-primary" : "text-muted-foreground/20")} onClick={handleSaveToggle}>
                            <Bookmark className={cn("h-3 w-3", isSaved && "fill-current")} />
                        </Button>
                    </div>
                </CardFooter>
            </Link>
        </Card>
    </div>
  );
}