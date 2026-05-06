'use client';

/**
 * @fileOverview Advanced Global Audio & Haptic Manager for Simu Ze2 Gaming Zone.
 * Handles loopable BGM, cached SFX, and localized haptic feedback.
 */

export interface GameSettings {
  volume: number;
  hapticEnabled: boolean;
  hapticIntensity: 'Gentle' | 'Normal' | 'Strong';
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicStyle: 'Calm' | 'Energetic' | 'Retro' | 'Electronic' | 'None';
  difficulty: 'Casual' | 'Intermediate' | 'Competitive';
  showBackgrounds: boolean;
  animationSpeed: 'Slow' | 'Normal' | 'Fast';
}

class AudioManager {
  private static instance: AudioManager;
  private bgmAudio: HTMLAudioElement | null = null;
  private sfxCache: Map<string, HTMLAudioElement> = new Map();
  private settings: GameSettings = {
    volume: 80,
    hapticEnabled: true,
    hapticIntensity: 'Normal',
    soundEnabled: true,
    musicEnabled: true,
    musicStyle: 'Calm',
    difficulty: 'Casual',
    showBackgrounds: true,
    animationSpeed: 'Normal'
  };

  private constructor() {
    if (typeof window !== 'undefined') {
      this.loadSettings();
      this.initBGM();
    }
  }

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private loadSettings() {
    try {
      const stored = localStorage.getItem('gameSettings');
      if (stored) {
        this.settings = { ...this.settings, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.warn("Failed to load game settings", e);
    }
  }

  private initBGM() {
    if (typeof window === 'undefined') return;
    this.bgmAudio = new Audio();
    this.bgmAudio.loop = true;
  }

  playBGM(style?: string) {
    if (typeof window === 'undefined' || !this.bgmAudio) return;
    
    const targetStyle = style || this.settings.musicStyle;
    if (!this.settings.musicEnabled || targetStyle === 'None') {
      this.stopBGM();
      return;
    }

    const src = `/audio/bgm/${targetStyle.toLowerCase()}.mp3`;
    if (this.bgmAudio.src.includes(src) && !this.bgmAudio.paused) return;

    this.bgmAudio.src = src;
    this.bgmAudio.volume = this.settings.volume / 100;
    this.bgmAudio.play().catch(e => console.warn("BGM Play Blocked", e));
  }

  stopBGM() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  playSFX(effect: string) {
    if (typeof window === 'undefined' || !this.settings.soundEnabled) return;

    // SFX intensity scaling
    const vol = (this.settings.volume / 100) * 0.8;
    
    // We don't cache small SFX to avoid memory overhead in simple games
    const audio = new Audio(`/audio/sfx/${effect}.mp3`);
    audio.volume = vol;
    audio.play().catch(() => {});
  }

  vibrate(pattern: number | number[]) {
    if (typeof window === 'undefined' || !this.settings.hapticEnabled || !navigator.vibrate) return;

    // Apply intensity multiplier
    const multiplier = this.settings.hapticIntensity === 'Gentle' ? 0.5 : this.settings.hapticIntensity === 'Strong' ? 1.5 : 1;
    
    const adjustedPattern = Array.isArray(pattern) 
      ? pattern.map(p => Math.round(p * multiplier))
      : Math.round(pattern * multiplier);

    navigator.vibrate(adjustedPattern);
  }

  setVolume(v: number) {
    this.settings.volume = v;
    if (this.bgmAudio) this.bgmAudio.volume = v / 100;
  }

  refreshSettings() {
    this.loadSettings();
    if (this.bgmAudio) {
        this.bgmAudio.volume = this.settings.volume / 100;
        if (!this.settings.musicEnabled) this.stopBGM();
        else this.playBGM();
    }
  }

  previewBGM(style: string) {
    if (typeof window === 'undefined') return;
    const preview = new Audio(`/audio/bgm/${style.toLowerCase()}.mp3`);
    preview.volume = this.settings.volume / 100;
    preview.play();
    setTimeout(() => {
        preview.pause();
    }, 3000);
  }
}

export const audioManager = AudioManager.getInstance();
