'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ProductCard } from "@/components/product-card";
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, startAfter, getDocs, doc, where, onSnapshot } from "firebase/firestore";
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, RefreshCw } from "lucide-react";
import { cn } from '@/lib/utils';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { RentalCard } from '@/components/rental-card';

const PAGE_SIZE = 20;

/**
 * @fileOverview Marketplace Content Island.
 * Handles all real-time listeners and pagination nodes for the Marketplace Hub.
 */
export function MarketplaceFeed() {
  const { firestore, user } = useFirebase();
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  
  const [isNearYouMode, setIsNearYouMode] = useState(false);
  const [hasInitializedNearYou, setHasInitializedNearYou] = useLocalStorage('jefis-near-you-init', false);
  const [cachedFeed, setCachedFeed] = useLocalStorage<any[]>('jefis-home-cache-v3', []);

  const lastDocRef = useRef<any>(null);

  const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: userData } = useDoc<any>(userRef);
  
  const isAdmin = userData && userData.role === 'admin';
  const userCity = userData?.workCity || userData?.city;

  useEffect(() => {
    if (userCity && !hasInitializedNearYou) {
        setIsNearYouMode(true);
        setHasInitializedNearYou(true);
    }
  }, [userCity, hasInitializedNearYou, setHasInitializedNearYou]);

  useEffect(() => {
    if (!firestore) return;
    if (isNearYouMode && !userCity) return;

    setIsLoading(true);

    const listingsRef = collection(firestore, 'listings');
    let q = query(listingsRef, orderBy('createdAt', 'desc'), limit(PAGE_SIZE));

    if (isNearYouMode && userCity) {
      q = query(q, where('location.city', '==', userCity));
    }

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setListings(newItems);
        setCachedFeed(newItems);
        
        if (!snapshot.empty) {
          lastDocRef.current = snapshot.docs[snapshot.docs.length - 1];
        }
        
        setHasMore(snapshot.docs.length === PAGE_SIZE);
        setIsLoading(false);
      },
      (err) => {
        console.error("Market Hub Observer Failure:", err);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, isNearYouMode, userCity, setCachedFeed]);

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
    } finally {
      setIsFetchingMore(false);
    }
  }, [firestore, isNearYouMode, userCity, isFetchingMore]);

  if (isLoading && listings.length === 0) {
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

            {isAdmin && (
                <button 
                    onClick={() => window.location.reload()} 
                    className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center bg-primary/5 px-4 py-2.5 border border-primary/10 shadow-sm"
                >
                    <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} /> Admin Flush
                </button>
            )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map((item) => (
                <div key={item.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {item.category === 'rental' ? <RentalCard rental={item} /> : <ProductCard product={item} />}
                </div>
            ))}
        </div>

        {hasMore && (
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
    </div>
  );
}
