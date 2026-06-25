'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { ProductCard } from "@/components/product-card";
import { useFirebase, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, orderBy, limit, startAfter, getDocs, doc, where, onSnapshot } from "firebase/firestore";
import { ReelsRow } from "@/components/reels-row";
import { Sparkles, RefreshCw, Loader2, AlertCircle, Zap, ShieldCheck, MapPin, Calendar, Ticket } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import { Button } from "@/components/ui/button";
import { SafetyBanner } from "@/components/safety-banner";
import { RentalCard } from "@/components/rental-card";
import { EventCard } from "@/components/event-card";
import { events } from "@/lib/events-data";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from '@/lib/utils';
import { SafeImage as Image } from "@/components/SafeImage";
import Link from 'next/link';

const PAGE_SIZE = 20;

/**
 * Strict Dynamic Import: GIS Engine Pulse.
 * Deferred to ensure TBT < 200ms.
 */
const LiveMapPulse = dynamic(() => import('@/components/live-map-pulse').then(mod => mod.LiveMapPulse), {
    ssr: false,
    loading: () => <div className="h-24 w-full bg-muted/20 rounded-[2.5rem] animate-pulse" />
});

export default function MarketHub() {
  const { firestore, user } = useFirebase();
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isNearYouMode, setIsNearYouMode] = useState(false);
  const [hasInitializedNearYou, setHasInitializedNearYou] = useLocalStorage('jefis-near-you-init', false);

  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-home-cache-v3', []);

  const lastDocRef = useRef<any>(null);

  const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: userData } = useDoc<any>(userRef);
  
  const isAdmin = userData && userData.role === 'admin';
  const userCity = userData?.workCity || userData?.city;

  // 1. Synchronize Default Location Node
  useEffect(() => {
    if (userCity && !hasInitializedNearYou) {
        setIsNearYouMode(true);
        setHasInitializedNearYou(true);
    }
  }, [userCity, hasInitializedNearYou, setHasInitializedNearYou]);

  const newsItems = [
    "Jefis Ecosystem: Strategic branding unified. 🌿",
    "Estel AI: Real-time marketplace reasoning active. ✨",
    "Security: Verification Badge protocol hardened. 🛡️",
    "GIS Engine: Broad spatial bounding boxes deployed. 📍",
  ];

  // 2. Snapshot Listener for Initial Feed
  useEffect(() => {
    if (!firestore) return;
    if (isNearYouMode && !userCity) return;

    setIsLoading(true);
    setError(null);

    const establishMarketConnection = () => {
      const listingsRef = collection(firestore, 'listings');
      let q = query(listingsRef, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));

      if (isNearYouMode && userCity) {
        q = query(q, where('location.city', '==', userCity));
      }

      return onSnapshot(q, 
        (snapshot) => {
          const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setListings(newItems);
          setCachedFeed(newItems);
          
          if (!snapshot.empty) {
            lastDocRef.current = snapshot.docs[snapshot.docs.length - 1];
          }
          
          setHasMore(snapshot.docs.length === PAGE_SIZE);
          setIsLoading(false);
          setError(null);
        },
        (err) => {
          console.error("Market Hub Observer Failure:", err);
          setError("Market sync interrupted. Re-establishing link...");
          setIsLoading(false);
        }
      );
    };

    const unsubscribe = establishMarketConnection();
    return () => unsubscribe();
  }, [firestore, isNearYouMode, userCity, setCachedFeed]);

  // 3. Paginated fetch for "Load More"
  const fetchMoreListings = useCallback(async () => {
    if (!firestore || !lastDocRef.current || isFetchingMore) return;
    
    setIsFetchingMore(true);
    try {
      const listingsRef = collection(firestore, 'listings');
      let q = query(
        listingsRef, 
        orderBy('createdAt', 'desc'), 
        startAfter(lastDocRef.current),
        limit(PAGE_SIZE)
      );

      if (isNearYouMode && userCity) {
          q = query(q, where('location.city', '==', userCity));
      }

      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setListings(prev => [...prev, ...newItems]);
        lastDocRef.current = snapshot.docs[snapshot.docs.length - 1];
        setHasMore(snapshot.docs.length === PAGE_SIZE);
      } else {
        setHasMore(false);
      }
    } catch (err: any) {
      console.error("Market Pagination Error:", err);
    } finally {
      setIsFetchingMore(false);
    }
  }, [firestore, isNearYouMode, userCity, isFetchingMore]);

  return (
    <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700 relative">
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none -z-50 select-none">
          <div className="relative h-[800px] w-[800px]">
            <Image src="/logo.png" alt="Jefis Ecosystem Logo" fill sizes="800px" className="grayscale rounded-full object-contain" unoptimized />
          </div>
      </div>

      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <SafetyBanner />
        <LiveMapPulse />
      </div>

      <section className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary leading-none">
              <Sparkles className="h-6 w-6" />
              Unified Marketplace
            </h2>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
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

                {isAdmin && (
                <button 
                    onClick={() => window.location.reload()} 
                    className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center bg-primary/5 px-4 py-2.5 border border-primary/10 shadow-sm"
                >
                    <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} /> Admin Flush
                </button>
                )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading && listings.length === 0 ? (
                  <SkeletonLoader count={6} variant="card" className="p-0" />
              ) : listings.map((item) => (
                  <div key={item.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                      {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                  </div>
              ))}
          </div>

          {hasMore && !isLoading && !error && (
              <div className="flex justify-center pt-8">
                  <Button 
                    variant="outline" 
                    onClick={fetchMoreListings} 
                    disabled={isFetchingMore}
                    className="rounded-full px-12 h-14 font-black uppercase italic tracking-widest border-primary/20 text-primary shadow-lg"
                  >
                    {isFetchingMore ? <Loader2 className="animate-spin mr-2" /> : "Sync More Nodes"}
                  </Button>
              </div>
          )}
      </section>

      <section className="space-y-8 pt-12 border-t border-dashed">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <Calendar className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-2xl font-headline font-bold italic uppercase tracking-tighter text-primary leading-none">Live Events</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Ecosystem Ticket Exchange</p>
                </div>
            </div>
            <Button variant="ghost" className="rounded-full font-black uppercase italic text-[10px] text-primary" asChild>
                <Link href="/publish/event">Host Node <Zap className="ml-1.5 h-3 w-3 fill-current" /></Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {events.map(event => <EventCard key={event.id} event={event} />)}
          </div>

          <Card className="rounded-[3rem] bg-indigo-950 text-white p-12 border-none relative overflow-hidden shadow-2xl group">
              <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Ticket className="h-48 w-48" /></div>
              <div className="relative z-10 max-w-xl space-y-6">
                  <div className="bg-primary/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-primary/40 inline-flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-widest">Community Hub</span>
                  </div>
                  <h3 className="text-4xl font-black italic uppercase tracking-tighter leading-none">Amplify Your Occasion</h3>
                  <p className="text-indigo-100/70 font-medium leading-relaxed italic">
                    "From high-performance business workshops to community festivals, Jefis Events connects your node with the entire ecosystem instantly."
                  </p>
                  <Button className="rounded-2xl h-14 px-10 font-black uppercase italic tracking-widest shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90" asChild>
                      <Link href="/publish/event">Initialize Event Node</Link>
                  </Button>
              </div>
          </Card>
      </section>

      <div className="py-8 border-y border-dashed border-primary/10">
        <ReelsRow type="social" />
      </div>
      
      <div className="py-8">
        <div className="bg-slate-950 text-white rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12"><ShieldCheck className="h-48 w-48" /></div>
            <div className="relative z-10 max-w-lg space-y-6">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Secure Trading Protocol</h3>
                <p className="text-white/60 font-medium italic">Every listing in our ecosystem undergoes an automated AI audit for integrity. Beware and report fake listings, prices or misinformation.</p>
                <Button className="rounded-full h-12 px-8 font-black uppercase italic tracking-widest" variant="secondary" asChild>
                    <Link href="/security">Security Guidelines</Link>
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}