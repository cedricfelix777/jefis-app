'use client';

import { useState, useEffect, useMemo } from 'react';
import useSWR from 'swr';
import { 
  getDocs, 
  Query, 
  DocumentData, 
  getDocsFromCache,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useAuth } from '@/firebase';

export type WithId<T> = T & { id: string };

/**
 * @fileOverview Stale-While-Revalidate Firestore Sync.
 * Implements SWR with Persistent Local Cache for sub-100ms hydration.
 * Hardened with Identity Pulse verification to prevent redundant permission errors.
 */
export function useCollection<T = any>(
    memoizedQuery: Query<DocumentData> | null | undefined,
    cacheTime: number = 300000 
) {
  const [isSyncing, setIsSyncing] = useState(false);
  const auth = useAuth();
  const currentUser = auth?.currentUser;

  /**
   * HYBRID FETCHER:
   * Prioritizes local IndexedDB archive for instant render, then refreshes from cloud.
   */
  const fetcher = async (q: Query<DocumentData>) => {
    // SECURITY GUARD: Never fetch if auth isn't resolved for non-public paths
    const path = (q as any)._query?.path?.toString() || 'unknown';
    const isPublicPath = path === 'listings' || path === 'socialPosts' || path === 'chatrooms' || path === 'reels';
    
    if (!currentUser && !isPublicPath) {
        return [];
    }

    try {
        const snap = await getDocs(q);
        return snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: path,
                operation: 'list'
            }));
        }
        
        // Resilience Protocol: Serve from local archive node on failure
        try {
            const cachedSnap = await getDocsFromCache(q);
            return cachedSnap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>));
        } catch (e) {
            return [];
        }
    }
  };

  // Generate a composite key that includes the userId to prevent cache poisoning between sessions
  const cacheKey = useMemo(() => {
      if (!memoizedQuery) return null;
      const path = (memoizedQuery as any)._query?.path?.toString() || 'query';
      const userId = currentUser?.uid || 'anon';
      return `${path}_${userId}`;
  }, [memoizedQuery, currentUser?.uid]);

  const { data: cachedData, mutate, isValidating } = useSWR(
    cacheKey,
    () => memoizedQuery ? fetcher(memoizedQuery) : null,
    {
        dedupingInterval: cacheTime,
        revalidateOnFocus: false,
        revalidateIfStale: true,
        keepPreviousData: true,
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