'use client';

import { create } from 'zustand';
import { Participant, Track } from 'livekit-client';

/**
 * @fileOverview High-Fidelity Audio Room Micro-Store.
 * Optimized with atomic selectors to prevent over-broadcasting.
 */

export type RoomRole = 'host' | 'speaker' | 'listener';

interface AudioRoomState {
  roomId: string | null;
  role: RoomRole;
  isMuted: boolean;
  activeSpeakers: string[]; // identities
  audioLevels: Record<string, number>;
  handRaisedQueue: { userId: string, name: string, avatar?: string }[];
  participants: Participant[];
  
  // Actions
  setRoomId: (id: string | null) => void;
  setRole: (role: RoomRole) => void;
  setIsMuted: (isMuted: boolean) => void;
  setActiveSpeakers: (identities: string[]) => void;
  updateAudioLevel: (identity: string, level: number) => void;
  setParticipants: (participants: Participant[]) => void;
  addToHandQueue: (user: { userId: string, name: string, avatar?: string }) => void;
  removeFromHandQueue: (userId: string) => void;
  clearRoom: () => void;
}

export const useAudioRoomStore = create<AudioRoomState>((set) => ({
  roomId: null,
  role: 'listener',
  isMuted: true,
  activeSpeakers: [],
  audioLevels: {},
  handRaisedQueue: [],
  participants: [],

  setRoomId: (roomId) => set({ roomId }),
  setRole: (role) => set({ role }),
  setIsMuted: (isMuted) => set({ isMuted }),
  setActiveSpeakers: (activeSpeakers) => set({ activeSpeakers }),
  updateAudioLevel: (identity, level) => set((state) => ({
    audioLevels: { ...state.audioLevels, [identity]: level }
  })),
  setParticipants: (participants) => set({ participants }),
  addToHandQueue: (user) => set((state) => ({
    handRaisedQueue: [...state.handRaisedQueue.filter(u => u.userId !== user.userId), user]
  })),
  removeFromHandQueue: (userId) => set((state) => ({
    handRaisedQueue: state.handRaisedQueue.filter(u => u.userId !== userId)
  })),
  clearRoom: () => set({ 
    roomId: null, 
    role: 'listener', 
    isMuted: true, 
    activeSpeakers: [], 
    audioLevels: {}, 
    handRaisedQueue: [],
    participants: []
  })
}));
