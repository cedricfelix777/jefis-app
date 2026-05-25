'use client';

import { useState, useEffect } from 'react';
import { 
  getDocs, 
  Query, 
  DocumentData, 
  onSnapshot, 
  query, 
  limit 
} from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export type WithId<T> = T & { id: string };

/**
 * @fileOverview High-Fidelity Real-time Collection Hook.
 * Implements strict error handling and cleanup protocols to prevent memory leaks.
 */
export function useCollection<T = any>(
    memoizedQuery: Query<DocumentData> | null | undefined,
) {
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!memoizedQuery) {
      setIsLoading(false);
      return;
    }
    
    const unsubscribe = onSnapshot(
      memoizedQuery, 
      (snap) => {
        setData(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as WithId<T>)));
        setIsLoading(false);
      },
      async (error) => {
        // Emit contextual permission error for debugging
        if (error.code === 'permission-denied') {
          const permError = new FirestorePermissionError({
            path: (memoizedQuery as any)._query?.path?.toString() || 'unknown/collection',
            operation: 'list'
          });
          errorEmitter.emit('permission-error', permError);
        }
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedQuery]);

  return { data, isLoading };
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