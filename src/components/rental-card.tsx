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
import { Heart, MapPin, Bookmark, Star, Wifi, Wind, Car, Waves, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { RelativeTime } from "./relative-time";
import { format } from "date-fns";
import { getPlaceholderImage } from "@/lib/placeholder-images";

const PLACEHOLDER_IMAGE = getPlaceholderImage('market-placeholder');

const AMENITY_ICONS: Record<string, any> = {
    'WiFi': Wifi,
    'Air Conditioning': Wind,
    'Parking': Car,
    'Pool': Waves,
};

/**
 * @fileOverview Rental Card.
 * Uses Layout Isolation for zero-cost background rendering.
 */
export function RentalCard({ rental }: { rental: Product }) {
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useLocalStorage<string[]>('saved-products', []);
  const isSaved = savedItems.includes(rental.id);

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
        setSavedItems(savedItems.filter(id => id !== rental.id));
        toast({ title: "Removed from Saved" });
    } else {
        setSavedItems([...savedItems, rental.id]);
        toast({ title: "Property Saved! 🔖" });
    }
  };

  const mainImage = rental.imageUrls?.[0] || PLACEHOLDER_IMAGE;
  const availableFrom = rental.availableFromDate?.toDate ? rental.availableFromDate.toDate() : new Date();

  return (
    <div className="layout-isolate h-full">
        <Card className="group h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-2 relative bg-card">
            <Link href={`/rental/${rental.id}`} className="flex-1 flex flex-col">
                <CardHeader className="p-0 relative">
                    <div className="relative aspect-[4/3] w-full">
                        <Image src={mainImage} alt={rental.model} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute top-4 right-4 flex flex-col gap-2">
                            <Button variant="secondary" size="icon" className="h-9 w-9 rounded-full bg-black/40 text-white backdrop-blur-md border-none" onClick={handleSaveToggle}>
                                <Bookmark className={cn("h-4 w-4", isSaved && "fill-current text-yellow-400")} />
                            </Button>
                        </div>
                        <div className="absolute bottom-4 left-4">
                            <Badge className="bg-primary shadow-xl font-black italic uppercase tracking-tighter text-[10px] px-3 py-1">
                                {rental.subCategory?.replace('-', ' ')}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow p-5 space-y-4">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                            {rental.model}
                        </CardTitle>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold uppercase tracking-widest">
                            <MapPin className="h-3.5 w-3.5 text-primary" />
                            <span className="truncate">{rental.seller?.location}, {rental.seller?.country}</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <div className="bg-muted/50 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 border">
                            <span className="text-primary">{rental.roomsAvailable} Units</span>
                        </div>
                        <Badge variant="outline" className={cn(
                            "rounded-lg text-[10px] font-black uppercase tracking-widest",
                            rental.condition === 'Excellent' ? "border-green-200 text-green-600 bg-green-50" : "border-amber-200 text-amber-600 bg-amber-50"
                        )}>
                            {rental.condition}
                        </Badge>
                    </div>

                    <div className="flex items-center gap-3 py-2 border-y border-dashed overflow-hidden">
                        {rental.amenities?.slice(0, 3).map((amenity) => {
                            const Icon = AMENITY_ICONS[amenity] || Wifi;
                            return (
                                <div key={amenity} className="flex items-center gap-1.5 text-muted-foreground opacity-60">
                                    <Icon className="h-4 w-4" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">{amenity}</span>
                                </div>
                            );
                        })}
                        {rental.amenities && rental.amenities.length > 3 && (
                            <span className="text-[10px] font-black text-primary uppercase">+{rental.amenities.length - 3}</span>
                        )}
                    </div>

                    <div className="space-y-1">
                        {rental.hasFixedPrice ? (
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-black text-primary tracking-tighter">{rental.currency} {rental.price.toLocaleString()}</span>
                                <span className="text-[10px] font-black uppercase opacity-40 italic">/{rental.pricingStructure?.replace('per-', '')}</span>
                            </div>
                        ) : (
                            <div className="h-10 flex items-center justify-between bg-primary/5 rounded-xl px-4 border border-primary/20">
                                <span className="text-xs font-black uppercase italic text-primary">Call for Quote</span>
                                <CheckCircle2 className="h-4 w-4 text-primary animate-pulse" />
                            </div>
                        )}
                        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest opacity-40">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Updated <RelativeTime date={rental.postedAt} /></span>
                            <span>Avail: {format(availableFrom, 'MMM dd')}</span>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="p-5 pt-0 flex gap-2">
                    <Button className="flex-1 rounded-xl h-11 font-black uppercase italic tracking-tighter" asChild>
                        <Link href={`/rental/${rental.id}`}>View Details</Link>
                    </Button>
                    {!rental.hasFixedPrice && (
                        <Button variant="outline" className="flex-1 rounded-xl h-11 font-black uppercase italic tracking-tighter border-primary/20 text-primary">
                            Request Quote
                        </Button>
                    )}
                </CardFooter>
            </Link>
        </Card>
    </div>
  );
}