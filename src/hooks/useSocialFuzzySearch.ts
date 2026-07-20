'use client';

import { useMemo } from 'react';
import Fuse from 'fuse.js';
import { useSocializeStore, SocialPost } from '@/lib/stores/socializeStore';

/**
 * @fileOverview High-Performance Local Fuzzy Search Hook.
 * Leverages Fuse.js to search the persistent Zustand cache with 0ms network lag.
 */
export function useSocialFuzzySearch(query: string) {
  const { posts, isHydrated } = useSocializeStore();

  // 1. Memoize Fuse Index to prevent expensive rebuilds on every keystroke
  const fuse = useMemo(() => {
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
  }, [posts]);

  // 2. Compute Filtered Results
  const results = useMemo(() => {
    if (!isHydrated) return [];
    if (!query.trim()) return posts;

    const fuseResults = fuse.search(query);
    return fuseResults.map(r => r.item);
  }, [fuse, query, posts, isHydrated]);

  return {
    results,
    isInitialLoading: !isHydrated,
    totalCount: posts.length
  };
}
