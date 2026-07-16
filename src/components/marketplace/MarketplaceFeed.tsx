'use client';

import React, { useState, useMemo, useEffect } from 'react';
import useSWR from 'swr';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from "@/components/product-card";
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAt, endAt } from "firebase/firestore";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { MapPin, Zap, Loader2 } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { RentalCard } from '@/components/rental-card';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { CITY_COORDINATES, getBroadSpatialBounds } from '@/lib/spatial-logic';

const PAGE_SIZE = 48;

/**
 * @fileOverview High-Performance Virtualized Marketplace Feed.
 * Fixed: Ensured parent div has explicit height node for AutoSizer to prevent collapse.
 */
export function MarketplaceFeed() {
  const { firestore } = useFirebase() || {};
  const searchParams = useSearchParams();
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-v1-market-cache', []);
  const [isSyncing, setIsSyncing] = useState(false);

  const category = searchParams.get('category') || '';
  const cityQuery = searchParams.get('city') || '';
  const searchTerm = searchParams.get('query')?.toLowerCase() || '';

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
            const q = query(baseQuery, orderBy('geohash'), startAt(b[0]), endAt(b[1]), limit(PAGE_SIZE));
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

  const displayListings = useMemo(() => {
    const rawList = (listings && listings.length > 0) ? listings : cachedFeed;
    if (!searchTerm) return rawList;

    return rawList.filter((item: any) => 
        (item.title || item.model || '').toLowerCase().includes(searchTerm) ||
        (item.brand || '').toLowerCase().includes(searchTerm)
    );
  }, [listings, cachedFeed, searchTerm]);

  const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
    const item = displayListings[index];
    return (
        <div style={style} className="px-4 py-4">
            <div className="layout-isolate h-full">
                {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
            </div>
        </div>
    );
  };

  if (!displayListings.length && isValidating) {
      return <SkeletonLoader count={6} variant="card" className="p-0" />;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700 min-h-[600px] flex flex-col">
        <div className="flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-3">
                <div className={cn(
                    "bg-primary/10 px-4 py-2 rounded-full flex items-center gap-2 border border-primary/20",
                    !!cityQuery ? "opacity-100" : "opacity-30"
                )}>
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-tighter text-primary">
                        {cityQuery ? `Discovery: ${cityQuery.replace(/-/g, ' ')}` : 'Global Hub'}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-1.5">
                <Zap className={cn("h-3 w-3", isSyncing && "animate-pulse text-primary")} />
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                    {isSyncing ? 'Syncing...' : 'Live'}
                </span>
            </div>
        </div>

        {/* 
            CRITICAL FIX: Explicitly set height and ensure flex growth
            to prevent AutoSizer from collapsing to 0px.
        */}
        <div className="flex-1 min-h-[800px] h-full w-full">
            {displayListings.length > 0 ? (
                <AutoSizer>
                    {({ height, width }) => (
                        <List
                            height={height || 800}
                            width={width}
                            itemCount={displayListings.length}
                            itemSize={480} 
                            className="scrollbar-hide"
                        >
                            {Row}
                        </List>
                    )}
                </AutoSizer>
            ) : (
                <div className="py-40 text-center space-y-4 opacity-20">
                    <MapPin className="h-16 w-16 mx-auto" />
                    <p className="font-black uppercase tracking-widest text-sm">Coordinate Silent</p>
                </div>
            )}
        </div>
    </div>
  );
}
