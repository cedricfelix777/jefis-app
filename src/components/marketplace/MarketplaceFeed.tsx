'use client';

import React, { useState, useMemo, useEffect } from 'react';
import useSWR from 'swr';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from "@/components/product-card";
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where, getDocs, startAt, endAt } from "firebase/firestore";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { MapPin, Zap, Loader2, LayoutGrid, ChevronRight, Sparkles, TrendingUp, Briefcase } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { RentalCard } from '@/components/rental-card';
import { CITY_COORDINATES, getBroadSpatialBounds } from '@/lib/spatial-logic';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const PAGE_SIZE = 100;

/**
 * @fileOverview Refactored Marketplace Feed with Horizontal Grouping.
 * ALIGNED: Optimized for /marketplace_items blueprint schema with categorized rails.
 */
export function MarketplaceFeed() {
  const { firestore } = useFirebase() || {};
  const searchParams = useSearchParams();
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-v1-market-cache', []);
  const [isSyncing, setIsSyncing] = useState(false);

  const category = searchParams.get('subCategory') || '';
  const cityQuery = searchParams.get('city') || '';
  const searchTerm = searchParams.get('query')?.toLowerCase() || '';

  const fetcher = async () => {
    if (!firestore) return [];
    const listingsRef = collection(firestore, 'marketplace_items');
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
    firestore ? ['grouped-market-feed', category, cityQuery] : null,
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
    if (isValidating) timeout = setTimeout(() => setIsSyncing(true), 400);
    else setIsSyncing(false);
    return () => clearTimeout(timeout);
  }, [isValidating]);

  // SMART GROUPING ENGINE
  const groupings = useMemo(() => {
    const rawList = (listings && listings.length > 0) ? listings : cachedFeed;
    const finalTerm = searchTerm;
    const items = finalTerm ? rawList.filter((item: any) => 
        (item.title || item.model || '').toLowerCase().includes(finalTerm) ||
        (item.brand || '').toLowerCase().includes(finalTerm)
    ) : rawList;

    return {
        newlyListed: items.slice(0, 12),
        featured: items.filter((i: any) => i.isPromoted || i.isFeatured).slice(0, 8),
        buildingMaterials: items.filter((i: any) => i.category?.toLowerCase().includes('building') || i.category?.toLowerCase().includes('construction')).slice(0, 8),
        electronics: items.filter((i: any) => i.category?.toLowerCase() === 'electronics' || i.category?.toLowerCase() === 'phone').slice(0, 8),
        regional: items.filter((i: any) => i.location?.city === 'Dar es Salaam').slice(0, 8),
    };
  }, [listings, cachedFeed, searchTerm]);

  if (!listings?.length && isValidating) {
      return (
        <div className="space-y-12">
            {[1, 2, 3].map(i => (
                <div key={i} className="space-y-6">
                    <div className="h-6 w-48 bg-muted/20 animate-pulse rounded-full ml-4" />
                    <div className="flex gap-4 px-4 overflow-hidden">
                        {[1, 2, 3, 4].map(j => <div key={j} className="w-[260px] h-64 bg-muted/10 animate-pulse rounded-[2rem] shrink-0" />)}
                    </div>
                </div>
            ))}
        </div>
      );
  }

  return (
    <div className="space-y-16 animate-in fade-in duration-700 pb-20">
        <HorizontalRail 
            title="Strategic Featured Nodes" 
            icon={<Sparkles className="text-primary h-5 w-5" />} 
            items={groupings.featured} 
            isPrimary 
        />

        <HorizontalRail 
            title="Newly Listed in Dar es Salaam" 
            icon={<MapPin className="text-indigo-600 h-5 w-5" />} 
            items={groupings.newlyListed} 
        />

        <HorizontalRail 
            title="Building Materials & B2B Bulk" 
            icon={<Briefcase className="text-emerald-600 h-5 w-5" />} 
            items={groupings.buildingMaterials} 
        />

        <HorizontalRail 
            title="Electronics & High-Tech Nodes" 
            icon={<Zap className="text-blue-600 h-5 w-5" />} 
            items={groupings.electronics} 
        />

        {groupings.newlyListed.length === 0 && (
            <div className="py-40 text-center space-y-4 opacity-20">
                <LayoutGrid className="h-16 w-16 mx-auto" />
                <p className="font-black uppercase tracking-widest text-sm">Coordinate Silent</p>
            </div>
        )}
    </div>
  );
}

function HorizontalRail({ title, icon, items, isPrimary = false }: { title: string, icon: React.ReactNode, items: any[], isPrimary?: boolean }) {
    if (items.length === 0) return null;

    return (
        <section className={cn("space-y-6", isPrimary && "py-4")}>
            <div className="flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center shadow-inner">
                        {icon}
                    </div>
                    <h3 className="text-xl font-black italic uppercase tracking-tighter leading-none">{title}</h3>
                </div>
                <Button variant="ghost" size="sm" className="rounded-full text-[9px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 gap-1.5 transition-all">
                    See All <ChevronRight className="h-3 w-3" />
                </Button>
            </div>

            <ScrollArea className="w-full whitespace-nowrap scrollbar-none">
                <div className="flex gap-4 px-6 pb-6 pt-2">
                    {items.map(item => (
                        <div key={item.id} className="snap-start snap-always">
                            {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                        </div>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" className="hidden" />
            </ScrollArea>
        </section>
    );
}
