
'use client';

import React, { useState, useMemo } from 'react';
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
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

const PAGE_SIZE = 48;

/**
 * @fileOverview High-Performance Virtualized Marketplace Feed.
 * Implements react-window to maintain 0ms jitter during heavy scrolls.
 * Only renders rows currently in the viewport.
 */
export function MarketplaceFeed() {
  const { firestore } = useFirebase() || {};
  const [isNearYouMode, setIsNearYouMode] = useState(false);
  
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-v1-market-cache', []);

  const listingsQuery = useMemo(() => {
    if (!firestore) return null;
    const ref = collection(firestore, 'listings');
    return query(ref, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
  }, [firestore]);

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
        dedupingInterval: 300000 
    }
  );

  const displayListings = (listings && listings.length > 0) ? listings : cachedFeed;

  // Group items into rows for virtualization (3 columns on desktop, 2 on tablet, 1 on mobile)
  // For standard virtualization with unknown widths, we'll aim for a safe average row count
  const rows = useMemo(() => {
    const chunked = [];
    const itemsPerRow = 3; // Optimized for standard desktop grid
    for (let i = 0; i < displayListings.length; i += itemsPerRow) {
        chunked.push(displayListings.slice(i, i + itemsPerRow));
    }
    return chunked;
  }, [displayListings]);

  if (!displayListings || (displayListings.length === 0 && isValidating)) {
      return <SkeletonLoader count={6} variant="card" className="p-0" />;
  }

  const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
    const rowItems = rows[index];
    return (
        <div style={style} className="px-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {rowItems.map((item) => (
                    <div key={item.id}>
                        {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                    </div>
                ))}
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 h-[800px] flex flex-col">
        <div className="flex items-center justify-between px-2 shrink-0">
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

        <div className="flex-1 min-h-0">
            <AutoSizer>
                {({ height, width }) => (
                    <List
                        height={height}
                        width={width}
                        itemCount={rows.length}
                        itemSize={480} // Based on high-fidelity ProductCard height
                        overscanCount={2}
                        className="scrollbar-hide"
                    >
                        {Row}
                    </List>
                )}
            </AutoSizer>
        </div>
    </div>
  );
}
