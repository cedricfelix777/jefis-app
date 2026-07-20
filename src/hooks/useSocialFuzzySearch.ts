'use client';

import { useMemo } from 'react';
import Fuse from 'fuse.js';
import { useSocializeStore } from '@/lib/stores/socializeStore';

/**
 * @fileOverview High-Performance Local Fuzzy Search Hook.
 * Leverages Fuse.js to search the persistent cache with 0ms network lag.
 * Hardened with Hydration Safety: returns empty results until client handshake is complete.
 */
export function useSocialFuzzySearch(query: string) {
  const { posts, isHydrated } = useSocializeStore();

  // 1. Memoize Fuse Index to prevent expensive rebuilds on re-renders
  const fuse = useMemo(() => {
    // Only build index if we have posts and are hydrated
    if (!isHydrated || posts.length === 0) return null;

    return new Fuse(posts, {
      keys: [
        'content',
        'userName',
        'caption',
        'category',
        'hashtags'
      ],
      threshold: 0.4, // Typo-tolerant but accurate
      distance: 100,
      ignoreLocation: true,
      minMatchCharLength: 2
    });
  }, [posts, isHydrated]);

  // 2. Compute Filtered Results with Hydration Guard
  const results = useMemo(() => {
    // SSR / Hydration Pass: Return empty to match server-side HTML
    if (!isHydrated) return [];
    
    // No query: Return full cached feed
    if (!query.trim()) return posts;

    // Search Mode: Execute fuzzy logic
    if (!fuse) return [];
    const fuseResults = fuse.search(query);
    return fuseResults.map(r => r.item);
  }, [fuse, query, posts, isHydrated]);

  return {
    results,
    isInitialLoading: !isHydrated,
    totalCount: posts.length
  };
}
