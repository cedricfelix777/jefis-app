'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { 
  getDocs, 
  Query, 
  DocumentData, 
  onSnapshot, 
  getDocsFromCache,
  getDocsFromServer
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export type WithId<T> = T & { id: string };

/**
 * @fileOverview Hybrid Sync Real-time Collection Hook.
 * Implements SWR with Persistent Local Cache (Offline First).
 * Renders from IndexedDB immediately, revalidates in the background.
 */
export function useCollection<T = any>(
    memoizedQuery: Query<DocumentData> | null | undefined,
    cacheTime: number = 300000 // 5 minute deduping
) {
  const fetcher = async (q: Query<DocumentData>) => {
    try {
        // Strategy: Attempt high-fidelity server sync but return cache on failure
        const snap = await getDocs(q);
        return snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: (q as any)._query?.path?.toString() || 'unknown',
                operation: 'list'
            }));
        }
        
        // Fallback: If network node is unreachable, attempt pure cache retrieval
        try {
            const cachedSnap = await getDocsFromCache(q);
            return cachedSnap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
        } catch (e) {
            throw error; // If both fail, bubble up
        }
    }
  };

  // 1. Instant Cache Layer (SWR)
  // The cache is now persistent via Firestore's enableIndexedDbPersistence
  const { data: cachedData, mutate, isValidating } = useSWR(
    memoizedQuery ? (memoizedQuery as any)._query?.path?.toString() : null,
    () => memoizedQuery ? fetcher(memoizedQuery) : null,
    {
        dedupingInterval: cacheTime,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        // SWR will show fallback while waiting for server revalidation
        fallbackData: [], 
    }
  );

  // 2. Real-time Background Sync (Optional for discovery nodes)
  const [realtimeData, setRealtimeData] = useState<WithId<T>[] | null>(null);

  useEffect(() => {
    if (!memoizedQuery) return;
    
    const unsubscribe = onSnapshot(
      memoizedQuery, 
      { includeMetadataChanges: true }, // Important for tracking sync status
      (snap) => {
        const data = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
        setRealtimeData(data);
        mutate(data, false); 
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
    isLoading: !cachedData && !realtimeData,
    isSyncing: isValidating,
    mutate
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
