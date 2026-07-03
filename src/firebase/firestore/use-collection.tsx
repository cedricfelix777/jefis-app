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
 * Patterns: Stale-While-Revalidate. Loads from RAM instantly.
 */
export function useCollection<T = any>(
    memoizedQuery: Query<DocumentData> | null | undefined,
    cacheTime: number = 600000 // 10 minute deduping for discovery nodes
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

  // 1. Instant Cache Layer (SWR) - Facebook Pattern
  const { data: cachedData, mutate } = useSWR(
    memoizedQuery ? (memoizedQuery as any)._query?.path?.toString() : null,
    () => memoizedQuery ? fetcher(memoizedQuery) : null,
    {
        dedupingInterval: cacheTime,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        fallbackData: [],
    }
  );

  // 2. Real-time Background Sync Node
  const [realtimeData, setRealtimeData] = useState<WithId<T>[] | null>(null);

  useEffect(() => {
    if (!memoizedQuery) return;
    
    const unsubscribe = onSnapshot(
      memoizedQuery, 
      { includeMetadataChanges: false },
      (snap) => {
        const data = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
        setRealtimeData(data);
        mutate(data, false); // Update SWR cache node without re-triggering fetcher
      },
      (error) => {
        if (error.code === 'permission-denied') {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: (memoizedQuery as any)._query?.path?.toString() || 'unknown',
            operation: 'list'
          }));
        }
      }
    );

    return () => unsubscribe();
  }, [memoizedQuery, mutate]);

  return { 
    data: realtimeData || cachedData || [], 
    isLoading: !cachedData && !realtimeData 
  };
}

export async function getCollectionOnce<T = any>(q: Query<DocumentData>): Promise<WithId<T>[]> {
  try {
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
  } catch (error: any) {
    throw error;
  }
}
