'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
  Unsubscribe
} from 'firebase/firestore';
import { memoizedFirebaseObjects } from '@/firebase/provider';

/** Global cache to store Firestore query results for "instant-back" navigation */
const collectionCache = new Map<string, any>();

export type WithId<T> = T & { id: string };

export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
  isCached: boolean;
}

export interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
      toString(): string;
    }
  }
}

/**
 * Enhanced hook with local caching to minimize Firestore reads and eliminate layout shifts.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: (CollectionReference<DocumentData> | Query<DocumentData>) | null | undefined,
): UseCollectionResult<T> {
  const cacheKey = memoizedTargetRefOrQuery?.type === 'collection' 
    ? (memoizedTargetRefOrQuery as CollectionReference).path 
    : (memoizedTargetRefOrQuery as any)?._query?.path?.canonicalString() || '';

  const [data, setData] = useState<WithId<T>[] | null>(() => collectionCache.get(cacheKey) || null);
  const [isLoading, setIsLoading] = useState<boolean>(!collectionCache.has(cacheKey));
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      return;
    }

    // Only show loading if we don't have cached data
    if (!collectionCache.has(cacheKey)) {
        setIsLoading(true);
    }
    
    let unsubscribe: Unsubscribe;

    unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<T>[] = snapshot.docs.map(doc => ({ ...(doc.data() as T), id: doc.id }));
        
        // Update cache and state
        if (cacheKey) collectionCache.set(cacheKey, results);
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        console.warn("Firestore Sync Issue:", err);
        setError(err);
        setIsLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [memoizedTargetRefOrQuery, cacheKey]);

  if(memoizedTargetRefOrQuery && typeof memoizedTargetRefOrQuery === 'object' && !memoizedFirebaseObjects.has(memoizedTargetRefOrQuery)) {
    throw new Error('Target was not properly memoized using useMemoFirebase');
  }

  return { data, isLoading, error, isCached: !!collectionCache.get(cacheKey) };
}
