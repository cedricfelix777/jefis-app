"use client";

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Participant } from 'livekit-client';

/**
 * @fileOverview High-Fidelity Audio Room Micro-Store.
 * Optimized with atomic selectors and devtools tracking.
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

export const useAudioRoomStore = create<AudioRoomState>()(
  devtools(
    (set) => ({
      roomId: null,
      role: 'listener',
      isMuted: true,
      activeSpeakers: [],
      audioLevels: {},
      handRaisedQueue: [],
      participants: [],

      setRoomId: (roomId) => set({ roomId }, false, 'audioroom/setRoomId'),
      setRole: (role) => set({ role }, false, 'audioroom/setRole'),
      setIsMuted: (isMuted) => set({ isMuted }, false, 'audioroom/setIsMuted'),
      setActiveSpeakers: (activeSpeakers) => set({ activeSpeakers }, false, 'audioroom/setActiveSpeakers'),
      updateAudioLevel: (identity, level) => set((state) => ({
        audioLevels: { ...state.audioLevels, [identity]: level }
      }), false, 'audioroom/updateAudioLevel'),
      setParticipants: (participants) => set({ participants }, false, 'audioroom/setParticipants'),
      addToHandQueue: (user) => set((state) => ({
        handRaisedQueue: [...state.handRaisedQueue.filter(u => u.userId !== user.userId), user]
      }), false, 'audioroom/addToHandQueue'),
      removeFromHandQueue: (userId) => set((state) => ({
        handRaisedQueue: state.handRaisedQueue.filter(u => u.userId !== userId)
      }), false, 'audioroom/removeFromHandQueue'),
      clearRoom: () => set({ 
        roomId: null, 
        role: 'listener', 
        isMuted: true, 
        activeSpeakers: [], 
        audioLevels: {}, 
        handRaisedQueue: [],
        participants: []
      }, false, 'audioroom/clearRoom')
    }),
    { name: 'jefis-audioroom' }
  )
);
