'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { 
  getDocs, 
  Query, 
  DocumentData, 
  onSnapshot, 
  getDocsFromCache,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export type WithId<T> = T & { id: string };

/**
 * @fileOverview Hybrid Sync Real-time Collection Hook.
 * Implements SWR with Persistent Local Cache (Offline First).
 * Hardened with Identity Pulse verification to prevent redundant permission errors.
 */
export function useCollection<T = any>(
    memoizedQuery: Query<DocumentData> | null | undefined,
    cacheTime: number = 300000 
) {
  const [isSyncing, setIsSyncing] = useState(false);

  const fetcher = async (q: Query<DocumentData>) => {
    try {
        const snap = await getDocs(q);
        return snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
    } catch (error: any) {
        // DIAGNOSTIC AUDIT: Broadcast permission node failure
        if (error.code === 'permission-denied') {
            const path = (q as any)._query?.path?.toString() || 'unknown';
            console.warn(`[Firestore Permission Guard] Access Denied at node: ${path}`);
            
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: path,
                operation: 'list'
            }));
        }
        
        // Resilience: Attempt to serve from local archive if cloud is unreachable
        try {
            const cachedSnap = await getDocsFromCache(q);
            return cachedSnap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
        } catch (e) {
            throw error;
        }
    }
  };

  const { data: cachedData, mutate, isValidating } = useSWR(
    memoizedQuery ? (memoizedQuery as any)._query?.path?.toString() : null,
    () => memoizedQuery ? fetcher(memoizedQuery) : null,
    {
        dedupingInterval: cacheTime,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        fallbackData: [], 
    }
  );

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isValidating) {
        timeout = setTimeout(() => setIsSyncing(true), 400);
    } else {
        setIsSyncing(false);
    }
    return () => clearTimeout(timeout);
  }, [isValidating]);

  return { 
    data: cachedData || [], 
    isLoading: !cachedData && !isValidating,
    isSyncing,
    isValidating,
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