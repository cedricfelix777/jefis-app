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
 * Synchronized with the high-fidelity Marketplace Grid protocol.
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

  const handleChat = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const sellerId = rental.userId || rental.seller?.id;
      if (sellerId) router.push(`/messages/${sellerId}`);
  };

  const mainImage = (rental.images && rental.images.length > 0) ? rental.images[0] : (rental.imageUrls?.[0] || PLACEHOLDER_IMAGE);

  return (
    <div className="layout-isolate h-full">
        <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border border-muted/20 relative bg-card rounded-[1rem] sm:rounded-[1.8rem]">
            <Link href={`/rental/${rental.id}`} className="flex-1 flex flex-col">
                <CardHeader className="p-0 relative">
                    {/* MEDIA CONTAINER: Strict 4:3 Aspect Ratio */}
                    <div className="relative aspect-[4/3] w-full bg-muted">
                        <Image src={mainImage} alt={rental.model} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 250px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        
                        {/* PRICE OVERLAY */}
                        <div className="absolute top-2 left-2 z-10">
                            <div className="bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-lg border border-white/10">
                                <p className="text-[10px] sm:text-xs font-black text-primary tracking-tighter leading-none">
                                    {rental.currency} {rental.price?.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="secondary" size="icon" className="h-7 w-7 rounded-full bg-black/40 text-white backdrop-blur-md border-none" onClick={handleSaveToggle}>
                                <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-current text-yellow-400")} />
                            </Button>
                        </div>

                        <div className="absolute bottom-2 left-2">
                            <Badge className="bg-primary shadow-xl font-black italic uppercase tracking-tighter text-[7px] px-1.5 py-0.5 border-none">
                                {rental.subCategory?.replace('-', ' ') || 'Rental'}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow p-2.5 space-y-2">
                    <div className="space-y-0.5">
                        <CardTitle className="text-[11px] sm:text-[14px] font-black italic uppercase tracking-tighter leading-tight line-clamp-2 min-h-[2.4em] group-hover:text-primary transition-colors">
                            {rental.model || rental.title}
                        </CardTitle>
                        <div className="flex items-center gap-1 text-[8px] text-muted-foreground font-bold uppercase truncate">
                            <MapPin className="h-2.5 w-2.5 text-primary shrink-0" />
                            <span className="truncate">{rental.location?.city || rental.seller?.location}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-1">
                            <span className="bg-muted/50 px-1.5 py-0.5 rounded text-[7px] font-black uppercase border">{rental.roomsAvailable || 1} Unit</span>
                            <span className="bg-green-50 text-green-600 px-1.5 py-0.5 rounded text-[7px] font-black uppercase border border-green-100">{rental.condition || 'Verified'}</span>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 rounded-full bg-primary/5 text-primary"
                            onClick={handleChat}
                        >
                            <MessageSquare className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </CardContent>
                <CardFooter className="p-2.5 pt-0 border-t border-dashed mt-auto">
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <Avatar className="h-5 w-5 border shrink-0">
                                <AvatarImage src={rental.seller?.avatarUrl} />
                                <AvatarFallback className="bg-muted text-[5px] font-black uppercase">L</AvatarFallback>
                            </Avatar>
                            <span className="text-[8px] font-black tracking-tight truncate">{rental.seller?.displayName || "Landlord"}</span>
                        </div>
                        <VerificationBadge status={!!rental.seller?.verifiedStatus} className="scale-75 origin-right" />
                    </div>
                </CardFooter>
            </Link>
        </Card>
    </div>
  );
}