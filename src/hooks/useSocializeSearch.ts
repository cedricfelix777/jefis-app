'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSocializeStore, SocialPost } from '@/lib/stores/socializeStore';

/**
 * @fileOverview High-Performance Weighted Tokenization Search Hook.
 * Implements local relevance scoring: Handle (10), Hashtags (5), Caption (2).
 * Optimized for zero-cost client-side execution.
 */

export type SearchCategory = 'All' | 'People' | 'Hashtags' | 'Media';

export function useSocializeSearch(query: string, category: SearchCategory = 'All') {
  const { posts, isHydrated } = useSocializeStore();
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setIsSearching(true);
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
      setIsSearching(false);
    }, 150); // 150ms high-refresh debounce

    return () => clearTimeout(handler);
  }, [query]);

  const filteredResults = useMemo(() => {
    if (!isHydrated) return [];
    
    const term = debouncedQuery.toLowerCase().trim().replace(/[^\w\s#@]/g, '');
    
    // 1. Initial Category Filter
    let filtered = [...posts];
    if (category === 'People') {
      filtered = filtered.filter(p => p.userName?.startsWith('@') || term.startsWith('@'));
    } else if (category === 'Hashtags') {
      filtered = filtered.filter(p => p.content?.includes('#') || term.startsWith('#'));
    } else if (category === 'Media') {
      filtered = filtered.filter(p => !!p.mediaUrl);
    }

    if (!term) return filtered;

    // 2. Weighted Scoring & Tokenization
    return filtered
      .map(post => {
        let score = 0;
        const content = post.content?.toLowerCase() || '';
        const userName = post.userName?.toLowerCase() || '';
        
        // Handle Match (Weight: 10)
        if (userName.includes(term.replace('@', ''))) score += 10;
        if (userName === term.replace('@', '')) score += 5; // Bonus for exact match

        // Hashtag Match (Weight: 5)
        const hashtags = content.match(/#[a-z0-9_]+/g) || [];
        if (hashtags.some(h => h.includes(term.replace('#', '')))) score += 5;

        // Content/Caption Match (Weight: 2)
        if (content.includes(term)) score += 2;

        return { post, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.post);

  }, [posts, debouncedQuery, category, isHydrated]);

  return {
    results: filteredResults,
    isSearching,
    totalCount: filteredResults.length
  };
}
