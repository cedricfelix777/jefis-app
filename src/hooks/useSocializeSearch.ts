"use client";

import { useState, useEffect, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

/**
 * @fileOverview High-Fidelity Social Search Hook.
 * ALIGNED: Now querying /social_posts collection from Blueprint.
 * PAGINATION: Initial read capped at 12 nodes.
 */

export type SearchCategory = 'All' | 'People' | 'Hashtags' | 'Media';

export function useSocializeSearch(searchQuery: string, category: SearchCategory = 'All') {
  const { firestore } = useFirebase() || {};
  
  const postsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'social_posts'), 
        orderBy('timestamp', 'desc'),
        limit(12) // PAGINATION NODE: Enforced initial read limit
    );
  }, [firestore]);

  const { data: posts, isLoading } = useCollection<any>(postsQuery);

  const filteredResults = useMemo(() => {
    if (!posts) return [];
    
    const term = searchQuery.toLowerCase().trim();
    let results = [...posts];

    if (category === 'People') {
        results = results.filter(p => p.author?.name?.toLowerCase().includes(term) || p.author?.handle?.toLowerCase().includes(term));
    } else if (category === 'Hashtags') {
        results = results.filter(p => p.content?.toLowerCase().includes(`#${term.replace('#', '')}`));
    } else if (category === 'Media') {
        results = results.filter(p => p.mediaUrls?.length > 0);
    }

    if (!term || category !== 'All') return results;

    return results.filter(p => 
        p.content?.toLowerCase().includes(term) || 
        p.author?.name?.toLowerCase().includes(term)
    );
  }, [posts, searchQuery, category]);

  return {
    results: filteredResults,
    isLoading,
    totalCount: filteredResults.length
  };
}