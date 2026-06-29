'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * @fileOverview Modularized Micro-Stores for Jefis Ecosystem.
 * Organized by context to prevent over-broadcasting and layout lock.
 */

// 1. Media & Editor Node Store
export type MediaFile = {
    file: Blob;
    previewUrl: string;
    type: 'image' | 'video' | 'file';
    name?: string;
    size?: number;
}

type EditorState = {
  mediaFile: MediaFile | null;
  setMediaFile: (media: MediaFile | null) => void;
};

export const useEditorStore = create<EditorState>((set) => ({
  mediaFile: null,
  setMediaFile: (mediaFile) => set({ mediaFile }),
}));

// 2. Life-Sync & Task Store
type LifeSyncState = {
  noteFromTask: { title: string; folderId: string; content: string } | null;
  setNoteFromTask: (note: { title: string; folderId: string; content: string } | null) => void;
};

export const useLifeSyncStore = create<LifeSyncState>((set) => ({
  noteFromTask: null,
  setNoteFromTask: (noteFromTask) => set({ noteFromTask }),
}));

// 3. Interaction & Scroll Store
export type InteractionState = {
    scrollY: number;
    isReelPlaying: boolean;
    setScrollY: (y: number) => void;
    setIsReelPlaying: (playing: boolean) => void;
};

export const useInteractionStore = create<InteractionState>((set) => ({
    scrollY: 0,
    isReelPlaying: false,
    setScrollY: (scrollY) => set({ scrollY }),
    setIsReelPlaying: (isReelPlaying) => set({ isReelPlaying }),
}));

// 4. Intelligence & Chat Store (Estel AI)
export type ChatMessage = {
  role: 'user' | 'bot';
  text: string;
  imageDataUri?: string;
};

export type ChatSession = {
  id: string;
  title: string;
  timestamp: number;
  messages: ChatMessage[];
};

export type ChatThemeId = 'default' | 'sunset' | 'cyber' | 'paper' | 'beast' | 'cloud' | 'classic';

type ChatStore = {
  sessions: ChatSession[];
  currentSessionId: string | null;
  activeThemeId: ChatThemeId;
  addSession: (title: string) => string;
  updateSession: (id: string, messages: ChatMessage[]) => void;
  deleteSession: (id: string) => void;
  setCurrentSessionId: (id: string | null) => void;
  setActiveThemeId: (themeId: ChatThemeId) => void;
};

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      sessions: [],
      currentSessionId: null,
      activeThemeId: 'default',
      addSession: (title) => {
        const id = Math.random().toString(36).substring(7);
        set((state) => ({
          sessions: [
            { id, title, timestamp: Date.now(), messages: [] },
            ...state.sessions,
          ],
          currentSessionId: id,
        }));
        return id;
      },
      updateSession: (id, messages) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === id ? { ...s, messages } : s
          ),
        }));
      },
      deleteSession: (id) => {
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== id),
          currentSessionId: state.currentSessionId === id ? null : state.currentSessionId,
        }));
      },
      setCurrentSessionId: (id) => set({ currentSessionId: id }),
      setActiveThemeId: (activeThemeId) => set({ activeThemeId }),
    }),
    {
      name: 'estel-chat-history-v3',
    }
  )
);

// 5. Calling & Transmission Store
type CallingState = {
    isIncomingCall: boolean;
    activeCallId: string | null;
    setIsIncomingCall: (incoming: boolean) => void;
    setActiveCallId: (id: string | null) => void;
};

export const useCallingStore = create<CallingState>((set) => ({
    isIncomingCall: false,
    activeCallId: null,
    setIsIncomingCall: (isIncomingCall) => set({ isIncomingCall }),
    setActiveCallId: (activeCallId) => set({ activeCallId }),
}));

// 6. Marketplace & Discover Store
type MarketplaceState = {
    searchHistory: string[];
    addSearchTerm: (term: string) => void;
    clearHistory: () => void;
};

export const useMarketplaceStore = create<MarketplaceState>((set) => ({
    searchHistory: [],
    addSearchTerm: (term) => set((state) => ({ searchHistory: [term, ...state.searchHistory.filter(t => t !== term)].slice(0, 10) })),
    clearHistory: () => set({ searchHistory: [] }),
}));

// 7. Gaming & Tactical Arena Store
type GamingState = {
    totalXp: number;
    addXp: (amount: number) => void;
};

export const useGamingStore = create<GamingState>((set) => ({
    totalXp: 0,
    addXp: (amount) => set((state) => ({ totalXp: state.totalXp + amount })),
}));
