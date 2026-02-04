
'use client';

import { create } from 'zustand';

type MediaFile = {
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

type LifeSyncState = {
  noteFromTask: { title: string; folderId: string; content: string } | null;
  setNoteFromTask: (note: { title: string; folderId: string; content: string } | null) => void;
};

export const useLifeSyncStore = create<LifeSyncState>((set) => ({
  noteFromTask: null,
  setNoteFromTask: (noteFromTask) => set({ noteFromTask }),
}));
