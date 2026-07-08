'use client';

import { useState, useMemo } from 'react';
import useSWR from 'swr';
import { ProductCard } from "@/components/product-card";
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getCollectionOnce } from "@/firebase/firestore/use-collection";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, RefreshCw, Zap } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { RentalCard } from '@/components/rental-card';

const PAGE_SIZE = 24;

/**
 * @fileOverview High-Performance Marketplace Feed.
 * Pattern: Local Memory -> Hybrid Sync -> Stale-While-Revalidate.
 */
export function MarketplaceFeed() {
  const { firestore } = useFirebase() || {};
  const [isNearYouMode, setIsNearYouMode] = useState(false);
  
  // Local persistence for instant "Cold Boot" load
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-v1-market-cache', []);

  const listingsQuery = useMemo(() => {
    if (!firestore) return null;
    const ref = collection(firestore, 'listings');
    return query(ref, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
  }, [firestore]);

  // Hybrid Sync Node: Loads from RAM instantly
  const { data: listings, mutate, isValidating } = useSWR(
    listingsQuery ? ['listings-hybrid-feed', isNearYouMode] : null,
    async () => {
        const data = await getCollectionOnce(listingsQuery!);
        setCachedFeed(data);
        return data;
    },
    {
        fallbackData: cachedFeed,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        dedupingInterval: 300000 // 5 mins
    }
  );

  const displayListings = (listings && listings.length > 0) ? listings : cachedFeed;

  if (!displayListings || (displayListings.length === 0 && isValidating)) {
      return <SkeletonLoader count={6} variant="card" className="p-0" />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
                <Button 
                    variant="outline" 
                    size="sm" 
                    className={cn(
                        "rounded-full gap-2 font-black uppercase italic text-[10px] h-10 border-primary/20",
                        isNearYouMode ? "bg-primary text-white" : "text-primary"
                    )}
                    onClick={() => setIsNearYouMode(!isNearYouMode)}
                >
                    <MapPin className="h-3.5 w-3.5" /> Near You
                </Button>
                <div className="flex items-center gap-1.5 opacity-30">
                    <Zap className={cn("h-3 w-3", isValidating && "animate-pulse")} />
                    <span className="text-[8px] font-black uppercase tracking-widest">{isValidating ? 'Syncing Node' : 'Archives Ready'}</span>
                </div>
            </div>
            
            <button 
                onClick={() => mutate()} 
                className="text-[9px] font-black uppercase text-primary/40 hover:opacity-100 transition-opacity"
            >
                Force Sync
            </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayListings.map((item) => (
                <div key={item.id}>
                    {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                </div>
            ))}
        </div>

        {displayListings.length === 0 && (
            <div className="py-32 text-center opacity-30 italic">No listings found in this sector.</div>
        )}

        <div className="flex justify-center pt-10">
            <Button variant="ghost" className="rounded-full font-black uppercase italic text-xs opacity-40">
                End of Transmission
            </Button>
        </div>
    </div>
  );
}
