'use client';

import { useState, useEffect } from 'react';
import { useDatabase } from '@/firebase';
import { ref, onValue, off } from 'firebase/database';
import type { Auction } from '@/lib/auction-data';

interface UseAuctionResult {
  auction: Auction | null;
  isLoading: boolean;
  error: Error | null;
}

export function useAuction(auctionId: string): UseAuctionResult {
  const database = useDatabase();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!auctionId || !database) {
        setIsLoading(false);
        return;
    }

    const auctionRef = ref(database, 'auctions/' + auctionId);
    
    const unsubscribe = onValue(auctionRef, 
      (snapshot) => {
        if (snapshot.exists()) {
          setAuction(snapshot.val() as Auction);
        } else {
          setAuction(null); // Auction not found
        }
        setIsLoading(false);
      }, 
      (error) => {
        console.error(error);
        setError(error);
        setIsLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => off(auctionRef, 'value', unsubscribe);

  }, [auctionId, database]);

  return { auction, isLoading, error };
}
