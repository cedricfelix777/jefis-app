'use client';

import { useState, useEffect, useMemo } from 'react';
import useSWR from 'swr';
import { 
  getDocs, 
  Query, 
  DocumentData, 
  onSnapshot, 
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export type WithId<T> = T & { id: string };

/**
 * @fileOverview Hybrid Sync Real-time Collection Hook.
 * Implements SWR for low-latency local caching.
 * Loads from device RAM instantly while validating with Firestore in the background.
 */
export function useCollection<T = any>(
    memoizedQuery: Query<DocumentData> | null | undefined,
    cacheTime: number = 300000 // Default 5 mins
) {
  const fetcher = async (q: Query<DocumentData>) => {
    try {
        const snap = await getDocs(q);
        return snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: (q as any)._query?.path?.toString() || 'unknown',
                operation: 'list'
            }));
        }
        throw error;
    }
  };

  // 1. Static Cache Layer (SWR)
  const { data: cachedData, error, isLoading: isSwrLoading, mutate } = useSWR(
    memoizedQuery ? (memoizedQuery as any)._query?.path?.toString() : null,
    () => memoizedQuery ? fetcher(memoizedQuery) : null,
    {
        dedupingInterval: cacheTime,
        revalidateOnFocus: false,
        revalidateIfStale: true
    }
  );

  // 2. Real-time Sync Overlay
  const [realtimeData, setRealtimeData] = useState<WithId<T>[] | null>(null);
  const [isSyncing, setIsSyncing] = useState(true);

  useEffect(() => {
    if (!memoizedQuery) {
      setIsSyncing(false);
      return;
    }
    
    const unsubscribe = onSnapshot(
      memoizedQuery, 
      (snap) => {
        const data = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
        setRealtimeData(data);
        setIsSyncing(false);
        // Sync back to SWR cache
        mutate(data, false);
      },
      async (error) => {
        if (error.code === 'permission-denied') {
          const permError = new FirestorePermissionError({
            path: (memoizedQuery as any)._query?.path?.toString() || 'unknown/collection',
            operation: 'list'
          });
          errorEmitter.emit('permission-error', permError);
        }
        setIsSyncing(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedQuery, mutate]);

  return { 
    data: realtimeData || cachedData, 
    isLoading: isSyncing && !cachedData 
  };
}

/**
 * Fetch a collection once (Non-realtime).
 */
export async function getCollectionOnce<T = any>(q: Query<DocumentData>): Promise<WithId<T>[]> {
  try {
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: (q as any)._query?.path?.toString() || 'unknown',
            operation: 'list'
        }));
    }
    throw error;
  }
}
