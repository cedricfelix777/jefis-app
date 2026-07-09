'use client';

import React, { useState, useMemo, useEffect } from 'react';
import useSWR from 'swr';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from "@/components/product-card";
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAt, endAt } from "firebase/firestore";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Button } from "@/components/ui/button";
import { MapPin, Zap, Loader2 } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { RentalCard } from '@/components/rental-card';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { CITY_COORDINATES, getBroadSpatialBounds } from '@/lib/spatial-logic';

const PAGE_SIZE = 48;

/**
 * @fileOverview High-Performance Geohash-Enabled Marketplace Feed.
 * Implements SWR caching with background revalidation.
 * Optimized for Accessibility with ARIA Grid patterns and Client-Side pre-filtering.
 */
export function MarketplaceFeed() {
  const { firestore } = useFirebase() || {};
  const searchParams = useSearchParams();
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-v1-market-cache', []);
  const [isSyncing, setIsSyncing] = useState(false);

  // 1. Extract Active Coordinates
  const category = searchParams.get('category') || '';
  const cityQuery = searchParams.get('city') || '';
  const searchTerm = searchParams.get('query')?.toLowerCase() || '';
  const isNearYouMode = !!cityQuery;

  const fetcher = async () => {
    if (!firestore) return [];
    const listingsRef = collection(firestore, 'listings');
    let baseQuery = query(listingsRef);

    if (category) {
        baseQuery = query(baseQuery, where('category', '==', category));
    }

    if (cityQuery && CITY_COORDINATES[cityQuery]) {
        const bounds = getBroadSpatialBounds(CITY_COORDINATES[cityQuery]);
        const promises = bounds.map(b => {
            const q = query(
                baseQuery,
                orderBy('geohash'),
                startAt(b[0]),
                endAt(b[1]),
                limit(PAGE_SIZE)
            );
            return getDocs(q);
        });

        const snapshots = await Promise.all(promises);
        const results = snapshots.flatMap(snap => snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        return results.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
    }

    const q = query(baseQuery, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
    const snap = await getDocs(q);
    const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    setCachedFeed(data);
    return data;
  };

  const { data: listings, isValidating } = useSWR(
    firestore ? ['marketplace-feed', category, cityQuery] : null,
    fetcher,
    {
        fallbackData: cachedFeed,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        dedupingInterval: 300000 
    }
  );

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isValidating) {
        timeout = setTimeout(() => setIsSyncing(true), 400);
    } else {
        setIsSyncing(false);
    }
    return () => clearTimeout(timeout);
  }, [isValidating]);

  // 2. Pre-Virtualization Search Filter
  // Ensures items are filtered locally before being passed to react-window
  const displayListings = useMemo(() => {
    const rawList = (listings && listings.length > 0) ? listings : cachedFeed;
    if (!searchTerm) return rawList;

    return rawList.filter((item: any) => 
        (item.title || item.model || '').toLowerCase().includes(searchTerm) ||
        (item.brand || '').toLowerCase().includes(searchTerm) ||
        (item.description || '').toLowerCase().includes(searchTerm)
    );
  }, [listings, cachedFeed, searchTerm]);

  const rows = useMemo(() => {
    const chunked = [];
    const itemsPerRow = 3; 
    for (let i = 0; i < displayListings.length; i += itemsPerRow) {
        chunked.push(displayListings.slice(i, i + itemsPerRow));
    }
    return chunked;
  }, [displayListings]);

  const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
    const rowItems = rows[index];
    return (
        <div 
            style={style} 
            className="px-2"
            role="row"
            aria-rowindex={index + 1}
        >
            <div className={cn(
                "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 transition-opacity duration-500",
                isSyncing ? "opacity-60" : "opacity-100"
            )}>
                {rowItems.map((item: any) => (
                    <div key={item.id} role="gridcell">
                        {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                    </div>
                ))}
            </div>
        </div>
    );
  };

  if (!displayListings.length && isValidating) {
      return <SkeletonLoader count={6} variant="card" className="p-0" />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 min-h-[600px] flex flex-col">
        <div className="flex items-center justify-between px-2 shrink-0">
            <div className="flex items-center gap-3">
                <div className={cn(
                    "bg-primary/10 px-4 py-2 rounded-full flex items-center gap-2 border border-primary/20 transition-all",
                    isNearYouMode ? "opacity-100" : "opacity-30 grayscale"
                )}>
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-tighter text-primary">
                        {isNearYouMode ? `Discovery: ${cityQuery.replace(/-/g, ' ')}` : 'Regional Discovery Off'}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-1.5 transition-opacity duration-300">
                <Zap className={cn("h-3 w-3", isSyncing && "animate-pulse text-primary")} />
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                    {isSyncing ? 'Synchronizing Ecosystem...' : 'Signal Verified'}
                </span>
            </div>
        </div>

        <div className="flex-1 min-h-[800px]">
            {rows.length > 0 ? (
                <AutoSizer>
                    {({ height, width }) => (
                        <List
                            height={height}
                            width={width}
                            itemCount={rows.length}
                            itemSize={480}
                            overscanCount={2}
                            className="scrollbar-hide"
                            role="grid"
                            aria-label="Marketplace Listings"
                            aria-rowcount={rows.length}
                        >
                            {Row}
                        </List>
                    )}
                </AutoSizer>
            ) : (
                <div className="py-40 text-center space-y-4 opacity-20" role="status">
                    <MapPin className="h-16 w-16 mx-auto" />
                    <p className="font-black uppercase tracking-widest text-sm">No Listings in this Coordinate</p>
                </div>
            )}
        </div>
    </div>
  );
}
