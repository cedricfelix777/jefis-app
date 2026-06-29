'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * @fileOverview Modularized Micro-Stores for Jefis Ecosystem.
 * Organized by context to prevent over-broadcasting and eliminate 'Hydration Lock'.
 */

// 1. Interaction & Scroll Store (High Frequency)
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

// 2. Intelligence & Chat Store (Estel AI)
export type ChatMessage = {
  role: 'user' | 'bot';
  text: string;
};

export type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
};

type ChatStore = {
  sessions: ChatSession[];
  currentSessionId: string | null;
  activeThemeId: string;
  addSession: (title: string) => string;
  updateSession: (id: string, messages: ChatMessage[]) => void;
  setCurrentSessionId: (id: string | null) => void;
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
          sessions: [{ id, title, messages: [] }, ...state.sessions],
          currentSessionId: id,
        }));
        return id;
      },
      updateSession: (id, messages) => {
        set((state) => ({
          sessions: state.sessions.map((s) => s.id === id ? { ...s, messages } : s),
        }));
      },
      setCurrentSessionId: (id) => set({ currentSessionId: id }),
    }),
    { name: 'jefis-ai-vault' }
  )
);

// 3. Life-Sync & Task Store
type LifeSyncState = {
  noteFromTask: { title: string; folderId: string; content: string } | null;
  setNoteFromTask: (note: { title: string; folderId: string; content: string } | null) => void;
};

export const useLifeSyncStore = create<LifeSyncState>((set) => ({
  noteFromTask: null,
  setNoteFromTask: (noteFromTask) => set({ noteFromTask }),
}));

// 4. Calling & Transmission Store
type CallingState = {
    activeCallId: string | null;
    setActiveCallId: (id: string | null) => void;
};

export const useCallingStore = create<CallingState>((set) => ({
    activeCallId: null,
    setActiveCallId: (activeCallId) => set({ activeCallId }),
}));
