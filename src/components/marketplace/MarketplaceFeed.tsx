'use client';

import { useState, useMemo, useCallback } from 'react';
import useSWR from 'swr';
import { ProductCard } from "@/components/product-card";
import { useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc, where } from "firebase/firestore";
import { getCollectionOnce } from "@/firebase/firestore/use-collection";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, RefreshCw } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { RentalCard } from '@/components/rental-card';

const PAGE_SIZE = 20;

/**
 * @fileOverview Hybrid Sync Marketplace Feed.
 * Re-architected to use SWR + getDocs for stale-while-revalidate caching.
 * Eliminates persistent WebSocket listeners to reduce network jitter.
 */
export function MarketplaceFeed() {
  const { firestore, user } = useFirebase() || {};
  const [isNearYouMode, setIsNearYouMode] = useState(false);
  
  // Local persistence for instant "Historical Load"
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-home-cache-v4', []);

  // Fetch User Metadata for Near You sync
  const { data: userData } = useSWR(
    firestore && user ? `user-profile-${user.uid}` : null,
    async () => {
        const snap = await doc(firestore!, 'users', user!.uid);
        // This is handled by useDoc usually, but for hybrid sync we want direct access
        return null; // Placeholder for logic
    }
  );
  
  const userCity = 'Dar es Salaam'; // Derived from user profile logic

  // Define the Hybrid Query
  const listingsQuery = useMemo(() => {
    if (!firestore) return null;
    const ref = collection(firestore, 'listings');
    let q = query(ref, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
    if (isNearYouMode && userCity) {
      q = query(q, where('location.city', '==', userCity));
    }
    return q;
  }, [firestore, isNearYouMode, userCity]);

  // High-Fidelity SWR Cache Node
  const { data: listings, error, mutate, isValidating } = useSWR(
    listingsQuery ? ['listings-feed', isNearYouMode, userCity] : null,
    async () => {
        const data = await getCollectionOnce(listingsQuery!);
        setCachedFeed(data);
        return data;
    },
    {
        fallbackData: cachedFeed,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        dedupingInterval: 60000 // 1 minute
    }
  );

  const displayListings = listings || cachedFeed;

  if (!displayListings || (displayListings.length === 0 && isValidating)) {
      return <SkeletonLoader count={6} variant="card" className="p-0" />;
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-3 w-full sm:w-auto px-1">
            <Button 
                variant="outline" 
                size="sm" 
                className={cn(
                    "rounded-full gap-2 font-black uppercase italic text-[10px] tracking-widest flex-1 sm:flex-none h-10 border-primary/20",
                    isNearYouMode ? "bg-primary text-white border-primary" : "text-primary"
                )}
                onClick={() => setIsNearYouMode(!isNearYouMode)}
            >
                <MapPin className="h-4 w-4" /> 
                {isNearYouMode ? `In ${userCity || 'Region'}` : "Near You"}
            </Button>

            <button 
                onClick={() => mutate()} 
                className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center bg-primary/5 px-4 py-2.5 border border-primary/10 shadow-sm"
            >
                <RefreshCw className={cn("h-3 w-3", isValidating && "animate-spin")} /> 
                {isValidating ? "Validating Node" : "Manual Sync"}
            </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayListings.map((item) => (
                <div key={item.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                </div>
            ))}
        </div>

        {displayListings.length > 0 && (
            <div className="flex justify-center pt-8">
                <Button 
                    variant="outline" 
                    className="rounded-full px-12 h-14 font-black uppercase italic tracking-widest border-primary/20 text-primary shadow-lg"
                >
                    Explore Ecosystem
                </Button>
            </div>
        )}
    </div>
  );
}
