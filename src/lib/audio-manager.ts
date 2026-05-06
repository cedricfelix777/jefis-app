'use client';

/**
 * @fileOverview Global Audio Manager for Simu Ze2 Gaming Zone.
 * Handles loopable background music (BGM) and one-shot sound effects (SFX).
 */

class AudioManager {
  private static instance: AudioManager;
  private bgm: HTMLAudioElement | null = null;
  private currentMusicStyle: string | null = null;
  private volume: number = 80;

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  setVolume(percent: number) {
    this.volume = Math.max(0, Math.min(100, percent));
    if (this.bgm) {
      this.bgm.volume = this.volume / 100;
    }
  }

  playBGM(musicStyle: string, enabled: boolean) {
    if (typeof window === 'undefined' || !enabled || musicStyle === 'No Music') {
      this.stopBGM();
      return;
    }

    if (this.bgm && this.currentMusicStyle === musicStyle) return;

    this.stopBGM();
    this.currentMusicStyle = musicStyle;
    
    // Mapping styles to files
    const tracks: Record<string, string> = {
      'Calm': '/audio/calm.mp3',
      'Energetic': '/audio/energetic.mp3',
      'Retro': '/audio/retro.mp3',
      'Electronic': '/audio/electronic.mp3'
    };

    const src = tracks[musicStyle];
    if (!src) return;

    this.bgm = new Audio(src);
    this.bgm.loop = true;
    this.bgm.volume = this.volume / 100;
    this.bgm.play().catch(e => console.warn("BGM Play Blocked:", e));
  }

  stopBGM() {
    if (this.bgm) {
      this.bgm.pause();
      this.bgm = null;
    }
    this.currentMusicStyle = null;
  }

  playSFX(effect: string, enabled: boolean) {
    if (typeof window === 'undefined' || !enabled) return;

    const sfxPath = `/audio/${effect}.mp3`;
    const audio = new Audio(sfxPath);
    audio.volume = this.volume / 100;
    audio.play().catch(e => console.warn("SFX Play Blocked:", e));
  }
}

export const audioManager = AudioManager.getInstance();
