'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * @fileOverview Hardened Zustand Store for Socialize Hub.
 * Features: Persistent Local Cache, Hydration Lifecycle Guard with Safety Timeout.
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
        if (!newPosts || !Array.isArray(newPosts)) return state;
        
        const postMap = new Map(state.posts.map(p => [p.id, p]));
        newPosts.forEach(p => {
            if (p && p.id) postMap.set(p.id, p);
        });
        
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
      name: 'jefis-socialize-vault-v1',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        // SAFETY TIMEOUT: Force hydration state after 300ms to prevent stuck UI
        const safetyTimer = setTimeout(() => {
          if (state && !state.isHydrated) {
            console.warn("Jefis Sync: Hydration safety fallback triggered.");
            state.setHydrated(true);
          }
        }, 300);

        if (state) {
          state.setHydrated(true);
          clearTimeout(safetyTimer);
        }
      }
    }
  )
);
