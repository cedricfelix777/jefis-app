'use client';
    
import useSWR from 'swr';
import { getDoc, DocumentReference, DocumentData } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * @fileOverview SWR-wrapped Document Fetching.
 * Implements persistent caching for static nodes (Profiles, Listings).
 */
export function useDoc<T = any>(
  docRef: DocumentReference<DocumentData> | null | undefined,
  cacheTime: number = 600000 // 10 mins
) {
  const fetcher = async (ref: DocumentReference) => {
    try {
        const snap = await getDoc(ref);
        if (!snap.exists()) return null;
        return { ...snap.data(), id: snap.id } as T & { id: string };
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: ref.path,
                operation: 'get'
            }));
        }
        throw error;
    }
  };

  const { data, error, isLoading, mutate, isValidating } = useSWR(
    docRef ? docRef.path : null,
    () => docRef ? fetcher(docRef) : null,
    {
      dedupingInterval: cacheTime,
      revalidateOnFocus: false,
      revalidateIfStale: true
    }
  );

  return {
    data,
    isLoading: isLoading || isValidating,
    error,
    mutate
  };
}
