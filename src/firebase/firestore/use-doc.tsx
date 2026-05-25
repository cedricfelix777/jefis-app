'use client';
    
import useSWR from 'swr';
import { doc, getDoc, DocumentReference, DocumentData } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';

/**
 * @fileOverview SWR-wrapped Document Fetching.
 * Implements 5-10 minute caching for static nodes (Profiles, Listings).
 */

export function useDoc<T = any>(
  docRef: DocumentReference<DocumentData> | null | undefined,
  cacheTime: number = 300000 // Default 5 mins
) {
  const { firestore } = useFirebase();

  const fetcher = async (ref: DocumentReference) => {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { ...snap.data(), id: snap.id } as T & { id: string };
  };

  const { data, error, isLoading, isValidating } = useSWR(
    docRef ? docRef.path : null,
    () => docRef ? fetcher(docRef) : null,
    {
      dedupingInterval: cacheTime,
      revalidateOnFocus: false,
      revalidateIfStale: false
    }
  );

  return {
    data,
    isLoading: isLoading || isValidating,
    error
  };
}
