'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProductCard } from "@/components/product-card";
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, startAfter, getDocs } from "firebase/firestore";
import { ReelsRow } from "@/components/reels-row";
import { Sparkles, RefreshCw, Loader2 } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import { Button } from "@/components/ui/button";
import { SafetyBanner } from "@/components/safety-banner";
import { RentalCard } from "@/components/rental-card";
import { useLocalStorage } from '@/hooks/use-local-storage';

const PAGE_SIZE = 15;

export default function HomeHub() {
  const { firestore } = useFirebase();
  const [listings, setListings] = useState<any[]>([]);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-home-cache', []);

  const newsItems = [
    "Jefis Ecosystem Integrity: Reporting tools now active. 🌿",
    "Estel AI: Caching layer deployed for 60% faster recommendations. ✨",
    "Security Update: Device-based login alerts enabled. 🛡️",
    "Verified Merchant Program: Apply via Command Center today.",
  ];

  const fetchListings = useCallback(async (isInitial = false) => {
    if (!firestore) return;
    if (isInitial) setIsLoading(true);
    else setIsFetchingMore(true);

    try {
      // UNIFIED COLLECTION: Switch to 'listings'
      let q = query(
        collection(firestore, 'listings'),
        orderBy('createdAt', 'desc'),
        limit(PAGE_SIZE)
      );

      if (!isInitial && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const snapshot = await getDocs(q);
      const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (isInitial) {
        setListings(newItems);
        setCachedFeed(newItems);
      } else {
        setListings(prev => [...prev, ...newItems]);
      }

      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (err) {
      console.error("Listing fetch error:", err);
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  }, [firestore, lastDoc, setCachedFeed]);

  useEffect(() => {
    if (cachedFeed.length > 0) {
        setListings(cachedFeed);
        setIsLoading(false);
    }
    fetchListings(true);
  }, [firestore, fetchListings]);

  return (
    <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700">
      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      <div className="max-w-4xl mx-auto px-2">
        <SafetyBanner />
      </div>

      <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary">
              <Sparkles className="h-6 w-6" />
              Ecosystem For You
            </h2>
            <button onClick={() => fetchListings(true)} className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center">
              <RefreshCw className="h-3 w-3" /> Refresh Feed
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading && listings.length === 0 ? (
                  [...Array(6)].map((_, i) => (
                    <div key={i} className="aspect-square rounded-[3rem] bg-muted animate-pulse" />
                  ))
              ) : listings.map((item) => (
                  <div key={item.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                      {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                  </div>
              ))}
          </div>

          {hasMore && !isLoading && (
              <div className="flex justify-center pt-8">
                  <Button 
                    variant="outline" 
                    onClick={() => fetchListings(false)} 
                    disabled={isFetchingMore}
                    className="rounded-full px-12 h-14 font-black uppercase italic tracking-widest border-primary/20 text-primary shadow-lg"
                  >
                    {isFetchingMore ? <Loader2 className="animate-spin mr-2" /> : "Sync More Items"}
                  </Button>
              </div>
          )}
      </section>

      <div className="py-8 border-y border-dashed">
        <ReelsRow type="business" />
      </div>
    </div>
  );
}
