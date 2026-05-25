'use client';
    
import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  FirestoreError,
  DocumentSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { memoizedFirebaseObjects } from '@/firebase/provider';

/** Global cache for single documents */
const docCache = new Map<string, any>();

type WithId<T> = T & { id: string };

export interface UseDocResult<T> {
  data: WithId<T> | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
  isCached: boolean;
}

/**
 * Enhanced hook with local caching to minimize Firestore reads.
 */
export function useDoc<T = any>(
  memoizedDocRef: DocumentReference<DocumentData> | null | undefined,
): UseDocResult<T> {
  const cacheKey = memoizedDocRef?.path || '';

  const [data, setData] = useState<WithId<T> | null>(() => docCache.get(cacheKey) || null);
  const [isLoading, setIsLoading] = useState<boolean>(!docCache.has(cacheKey));
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setIsLoading(false);
      return;
    }

    if (!docCache.has(cacheKey)) {
        setIsLoading(true);
    }

    let unsubscribe: Unsubscribe;

    unsubscribe = onSnapshot(
      memoizedDocRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (snapshot.exists()) {
          const result = { ...(snapshot.data() as T), id: snapshot.id };
          if (cacheKey) docCache.set(cacheKey, result);
          setData(result);
        } else {
          setData(null);
        }
        setError(null);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        console.warn("Firestore sync issue:", err);
        setError(err);
        setIsLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [memoizedDocRef, cacheKey]);

  if(memoizedDocRef && typeof memoizedDocRef === 'object' && !memoizedFirebaseObjects.has(memoizedDocRef)) {
    throw new Error('DocRef was not properly memoized using useMemoFirebase');
  }

  return { data, isLoading, error, isCached: !!docCache.get(cacheKey) };
}
