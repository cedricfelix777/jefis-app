
'use client';

import { create } from 'zustand';

type MediaFile = {
    file: Blob;
    previewUrl: string;
    type: 'image' | 'video';
}

type EditorState = {
  mediaFile: MediaFile | null;
  setMediaFile: (media: MediaFile | null) => void;
};

export const useEditorStore = create<EditorState>((set) => ({
  mediaFile: null,
  setMediaFile: (mediaFile) => set({ mediaFile }),
}));
