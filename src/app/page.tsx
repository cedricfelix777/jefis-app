
'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProductCard } from "@/components/product-card";
import { useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, startAfter, getDocs, FirestoreError } from "firebase/firestore";
import { ReelsRow } from "@/components/reels-row";
import { Sparkles, RefreshCw, Loader2, AlertCircle, Zap } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import { Button } from "@/components/ui/button";
import { SafetyBanner } from "@/components/safety-banner";
import { RentalCard } from "@/components/rental-card";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 15;

/**
 * @fileOverview HomeHub Component - Central Ecosystem Marketplace.
 * Displays listings with robust pagination and strict error handling.
 */
export default function HomeHub() {
  const { firestore } = useFirebase();
  const [listings, setListings] = useState<any[]>([]);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-home-cache', []);

  const newsItems = [
    "Jefis Ecosystem Integrity: Reporting tools now active. 🌿",
    "Estel AI: Caching layer deployed for 60% faster recommendations. ✨",
    "Security Update: Device-based login alerts enabled. 🛡️",
    "Verified Merchant Program: Apply via Command Center today.",
  ];

  const fetchListings = useCallback(async (isInitial = false) => {
    if (!firestore) return;
    
    // Step 1: Initialize states and reset errors
    if (isInitial) {
      setIsLoading(true);
      setError(null);
    } else {
      setIsFetchingMore(true);
    }

    try {
      const listingsRef = collection(firestore, 'listings');
      
      let q = query(
        listingsRef,
        orderBy('createdAt', 'desc'),
        limit(PAGE_SIZE)
      );

      // Condition for pagination
      if (!isInitial && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      // Step 2: The core data-fetching call
      const snapshot = await getDocs(q);
      
      if (!snapshot || snapshot.empty) {
        if (isInitial) {
          setListings([]);
          setCachedFeed([]);
        }
        setHasMore(false);
        return;
      }

      const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (isInitial) {
        setListings(newItems);
        setCachedFeed(newItems);
      } else {
        setListings(prev => [...prev, ...newItems]);
      }

      const lastVisible = snapshot.docs[snapshot.docs.length - 1];
      setLastDoc(lastVisible);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
      setError(null);

    } catch (err: any) {
      // 1. Prevents the app from crashing by catching the error
      console.error("Failed to fetch listings:", err); 
      
      // 2. Safely tell the user something went wrong with specific context
      let errorMsg = "Could not load listings. Please try again later.";
      if (err && typeof err === 'object') {
        if (err.code === 'permission-denied') {
          errorMsg = "Access restricted. Missing or insufficient permissions in Firestore Rules.";
        } else if (err.code === 'failed-precondition') {
          errorMsg = "This search requires a specialized composite index. Check the browser console for the creation link.";
        } else if (err.message && err.message.toLowerCase().includes('network')) {
          errorMsg = "Sync interrupted by network instability. Reconnecting...";
        }
      }

      setError(errorMsg);
      // On initial failure, disable "Sync more" to avoid further broken state
      if (isInitial) setHasMore(false);
    } finally {
      // 3. Ensure loading states are reset even on failure
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  }, [firestore, lastDoc, setCachedFeed]);

  useEffect(() => {
    if (firestore) {
      if (cachedFeed && cachedFeed.length > 0 && listings.length === 0) {
          setListings(cachedFeed);
          setIsLoading(false);
      }
      fetchListings(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore]);

  return (
    <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700">
      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      <div className="max-w-4xl mx-auto px-2">
        <SafetyBanner />
      </div>

      {error && (
        <div className="max-w-4xl mx-auto px-2 animate-in slide-in-from-top-2">
          <div className="bg-destructive/10 border border-destructive/20 p-6 rounded-[2rem] flex flex-col sm:flex-row items-center gap-4 text-destructive text-sm font-bold shadow-lg">
            <AlertCircle className="h-8 w-8 shrink-0 opacity-50" />
            <div className="flex-1 space-y-1 text-center sm:text-left">
                <p className="font-black uppercase tracking-widest text-[10px]">Sync Protocol Error</p>
                <p className="italic font-medium">{error}</p>
            </div>
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => fetchListings(true)} 
              className="rounded-full border-destructive/20 bg-background h-12 px-8 font-black uppercase tracking-widest text-xs"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Retry Sync
            </Button>
          </div>
        </div>
      )}

      <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary">
              <Sparkles className="h-6 w-6" />
              Ecosystem For You
            </h2>
            <button 
              onClick={() => fetchListings(true)} 
              disabled={isLoading}
              className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center disabled:opacity-20"
            >
              <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} /> Refresh Feed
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

          {!isLoading && listings.length === 0 && !error && (
            <div className="py-32 text-center opacity-30 italic font-bold uppercase text-sm tracking-widest bg-muted/10 rounded-[3rem] border-2 border-dashed mx-2">
              Frequency Silent. No listings found.
            </div>
          )}

          {hasMore && !isLoading && !error && (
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
