'use client';

/**
 * @fileOverview Global Audio & Haptic Manager for Jefis.
 * SFX: Sound Effects (Clicks, Victories, Errors).
 * BGM: Background Music (Looping tracks during gameplay).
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
      console.warn("Settings sync failed", e);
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

    const styleMap: Record<string, string> = {
        'calm': 'https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3',
        'energetic': 'https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3',
        'retro': 'https://assets.mixkit.co/music/preview/mixkit-arcade-retro-game-211.mp3',
        'electronic': 'https://assets.mixkit.co/music/preview/mixkit-complex-230.mp3'
    };

    const src = styleMap[targetStyle.toLowerCase()] || styleMap['calm'];
    if (this.bgmAudio.src === src && !this.bgmAudio.paused) return;

    this.bgmAudio.src = src;
    this.bgmAudio.volume = (this.settings.volume / 100) * 0.4;
    this.bgmAudio.play().catch(() => {});
  }

  stopBGM() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  playSFX(type: 'click' | 'victory' | 'error' | 'pop' | 'match' | 'flip') {
    if (typeof window === 'undefined' || !this.settings.soundEnabled) return;
    
    const sfxMap: Record<string, string> = {
        'click': 'https://assets.mixkit.co/sfx/preview/mixkit-simple-click-1522.mp3',
        'victory': 'https://assets.mixkit.co/sfx/preview/mixkit-winning-chime-2019.mp3',
        'error': 'https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3',
        'pop': 'https://assets.mixkit.co/sfx/preview/mixkit-pop-click-sounds-2460.mp3',
        'match': 'https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3',
        'flip': 'https://assets.mixkit.co/sfx/preview/mixkit-quick-jump-arcade-game-239.mp3'
    };

    const audio = new Audio(sfxMap[type]);
    audio.volume = this.settings.volume / 100;
    audio.play().catch(() => {});
  }

  vibrate(pattern: number | number[]) {
    if (typeof window === 'undefined' || !this.settings.hapticEnabled || !navigator.vibrate) return;
    
    const multiplier = this.settings.hapticIntensity === 'Gentle' ? 0.5 : this.settings.hapticIntensity === 'Strong' ? 2 : 1;
    
    const adjusted = Array.isArray(pattern) 
      ? pattern.map(p => Math.round(p * multiplier))
      : Math.round(pattern * multiplier);
      
    navigator.vibrate(adjusted);
  }

  refreshSettings() {
    this.loadSettings();
    if (this.bgmAudio) {
        this.bgmAudio.volume = (this.settings.volume / 100) * 0.4;
        if (!this.settings.musicEnabled) this.stopBGM();
        else this.playBGM();
    }
  }
}

export const audioManager = AudioManager.getInstance();
