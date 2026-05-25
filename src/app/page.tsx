'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProductCard } from "@/components/product-card";
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, startAfter, getDocs, doc } from "firebase/firestore";
import { ReelsRow } from "@/components/reels-row";
import { Sparkles, RefreshCw, Loader2, AlertCircle, Zap, ShieldCheck } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import { Button } from "@/components/ui/button";
import { SafetyBanner } from "@/components/safety-banner";
import { RentalCard } from "@/components/rental-card";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

const PAGE_SIZE = 15;

/**
 * @fileOverview HomeHub Component - Central Ecosystem Marketplace.
 * Displays listings from the unified 'listings' collection with pagination and caching.
 */
export default function HomeHub() {
  const { firestore, user } = useFirebase();
  const [listings, setListings] = useState<any[]>([]);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-home-cache-v3', []);

  // Fetch user role for admin tools visibility
  const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: userData } = useDoc<any>(userRef);
  
  const isAdmin = userData && userData.role === 'admin';

  const newsItems = [
    "Jefis Ecosystem: Strategic branding unified. 🌿",
    "Estel AI: Real-time marketplace reasoning active. ✨",
    "Security: Verification Badge protocol hardened. 🛡️",
    "Reels: Adaptive bitrate streaming deployed for 720p/1080p. 🎬",
  ];

  const fetchListings = useCallback(async (isInitial = false) => {
    if (!firestore) return;
    
    try {
      if (isInitial) {
        setIsLoading(true);
        setError(null);
      } else {
        setIsFetchingMore(true);
      }

      const listingsRef = collection(firestore, 'listings');
      let q = query(listingsRef, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));

      if (!isInitial && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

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
      console.error("Home Hub Sync Error:", err); 
      setError("Market sync interrupted. Re-establishing link...");
      if (isInitial) setHasMore(false);
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  }, [firestore, lastDoc, setCachedFeed]);

  useEffect(() => {
    if (firestore) {
      fetchListings(true);
    }
  }, [firestore, fetchListings]); 

  return (
    <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700 relative">
      {/* Background Circular Logo Watermark */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none -z-50 select-none">
          <div className="relative h-[800px] w-[800px]">
            <Image src="/logo.png" alt="" fill className="grayscale rounded-full object-contain" />
          </div>
      </div>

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
                <p className="font-black uppercase tracking-widest text-[10px]">Sync Protocol Interrupted</p>
                <p className="italic font-medium">{error}</p>
            </div>
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => fetchListings(true)} 
              className="rounded-full border-destructive/20 bg-background h-12 px-8 font-black uppercase tracking-widest text-xs"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Restart Sync
            </Button>
          </div>
        </div>
      )}

      <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary leading-none">
              <Sparkles className="h-6 w-6" />
              Unified Marketplace
            </h2>
            {isAdmin && (
              <button 
                onClick={() => fetchListings(true)} 
                disabled={isLoading}
                className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center disabled:opacity-20 bg-primary/5 px-4 py-1.5 border border-primary/10 shadow-sm"
              >
                <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} /> Admin Flush
              </button>
            )}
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
              Market registry silent. No nodes detected.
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
                    {isFetchingMore ? <Loader2 className="animate-spin mr-2" /> : "Sync More Nodes"}
                  </Button>
              </div>
          )}
      </section>

      <div className="py-8 border-y border-dashed border-primary/10">
        <ReelsRow type="social" />
      </div>
      
      <div className="py-8">
        <div className="bg-slate-950 text-white rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12"><ShieldCheck className="h-48 w-48" /></div>
            <div className="relative z-10 max-w-lg space-y-6">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-tight">Secure Trading Protocol</h3>
                <p className="text-white/60 font-medium italic">Every listing in our ecosystem undergoes an automated AI audit for integrity. Look for the <span className="text-green-500 font-bold">Verified Badge</span> for maximum trust.</p>
                <Button className="rounded-full h-12 px-8 font-black uppercase italic tracking-widest" variant="secondary" asChild>
                    <Link href="/security">Security Guidelines</Link>
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
