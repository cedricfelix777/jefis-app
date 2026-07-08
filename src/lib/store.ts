'use client';

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

/**
 * @fileOverview Modularized Micro-Stores for Jefis Ecosystem.
 * Organized by context to prevent over-broadcasting and eliminate 'Hydration Lock'.
 * Enhanced with devtools for high-fidelity state tracking.
 */

// 1. Interaction & Scroll Store (High Frequency)
export type InteractionState = {
    scrollY: number;
    isReelPlaying: boolean;
    setScrollY: (y: number) => void;
    setIsReelPlaying: (playing: boolean) => void;
};

export const useInteractionStore = create<InteractionState>()(
  devtools(
    (set) => ({
        scrollY: 0,
        isReelPlaying: false,
        setScrollY: (scrollY) => set({ scrollY }, false, 'interaction/setScrollY'),
        setIsReelPlaying: (isReelPlaying) => set({ isReelPlaying }, false, 'interaction/setIsReelPlaying'),
    }),
    { name: 'jefis-interaction' }
  )
);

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
  addSession: (title: string) => string;
  updateSession: (id: string, messages: ChatMessage[]) => void;
  deleteSession: (id: string) => void;
  setCurrentSessionId: (id: string | null) => void;
};

export const useChatStore = create<ChatStore>()(
  devtools(
    persist(
      (set) => ({
        sessions: [],
        currentSessionId: null,
        addSession: (title) => {
          const id = Math.random().toString(36).substring(7);
          set((state) => ({
            sessions: [{ id, title, messages: [] }, ...state.sessions],
            currentSessionId: id,
          }), false, 'chat/addSession');
          return id;
        },
        updateSession: (id, messages) => {
          set((state) => ({
            sessions: state.sessions.map((s) => s.id === id ? { ...s, messages } : s),
          }), false, 'chat/updateSession');
        },
        deleteSession: (id) => {
          set((state) => ({
            sessions: state.sessions.filter((s) => s.id !== id),
            currentSessionId: state.currentSessionId === id ? null : state.currentSessionId,
          }), false, 'chat/deleteSession');
        },
        setCurrentSessionId: (id) => set({ currentSessionId: id }, false, 'chat/setCurrentSessionId'),
      }),
      { name: 'jefis-ai-vault' }
    ),
    { name: 'jefis-chat-logic' }
  )
);

// 3. Chat Theme Store (UI Presentation)
type ChatThemeState = {
  activeThemeId: string;
  setActiveThemeId: (id: string) => void;
};

export const useChatThemeStore = create<ChatThemeState>()(
  devtools(
    persist(
      (set) => ({
        activeThemeId: 'default',
        setActiveThemeId: (activeThemeId) => set({ activeThemeId }, false, 'chat/setActiveThemeId'),
      }),
      { name: 'jefis-chat-theme' }
    ),
    { name: 'jefis-theme' }
  )
);

// 4. Life-Sync & Task Store
type LifeSyncState = {
  noteFromTask: { title: string; folderId: string; content: string } | null;
  setNoteFromTask: (note: { title: string; folderId: string; content: string } | null) => void;
};

export const useLifeSyncStore = create<LifeSyncState>()(
  devtools(
    (set) => ({
      noteFromTask: null,
      setNoteFromTask: (noteFromTask) => set({ noteFromTask }, false, 'lifesync/setNoteFromTask'),
    }),
    { name: 'jefis-lifesync' }
  )
);

// 5. Calling & Transmission Store
type CallingState = {
    activeCallId: string | null;
    setActiveCallId: (id: string | null) => void;
};

export const useCallingStore = create<CallingState>()(
  devtools(
    (set) => ({
        activeCallId: null,
        setActiveCallId: (activeCallId) => set({ activeCallId }, false, 'calling/setActiveCallId'),
    }),
    { name: 'jefis-calling' }
  )
);
