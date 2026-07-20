'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * @fileOverview Targeted Zustand Store for Socialize Hub.
 * Features: Persistent Local Cache, Hydration Guard, and Timestamp Metadata.
 * Engineered for Next.js 15 / React 19 Client Boundaries.
 */

export interface SocialPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  createdAt: any;
  updatedAt?: any;
  likes: number;
  commentsCount: number;
  [key: string]: any;
}

interface SocializeState {
  posts: SocialPost[];
  lastSyncedTimestamp: number;
  isHydrated: boolean;
  
  // Actions
  upsertPosts: (newPosts: SocialPost[]) => void;
  setHydrated: (val: boolean) => void;
  setSyncTimestamp: (ts: number) => void;
  clearCache: () => void;
}

export const useSocializeStore = create<SocializeState>()(
  persist(
    (set) => ({
      posts: [],
      lastSyncedTimestamp: 0,
      isHydrated: false,

      upsertPosts: (newPosts) => set((state) => {
        const postMap = new Map(state.posts.map(p => [p.id, p]));
        newPosts.forEach(p => postMap.set(p.id, p));
        
        // Sort by recency
        const merged = Array.from(postMap.values()).sort((a, b) => {
            const timeA = a.createdAt?.toMillis?.() || new Date(a.createdAt).getTime();
            const timeB = b.createdAt?.toMillis?.() || new Date(b.createdAt).getTime();
            return timeB - timeA;
        });

        return { posts: merged };
      }),

      setHydrated: (val) => set({ isHydrated: val }),
      
      setSyncTimestamp: (ts) => set({ lastSyncedTimestamp: ts }),

      clearCache: () => set({ posts: [], lastSyncedTimestamp: 0 }),
    }),
    {
      name: 'jefis-socialize-vault',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      }
    }
  )
);
