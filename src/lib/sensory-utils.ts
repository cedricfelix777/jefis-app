/**
 * @fileOverview Unified utility for game sensory feedback.
 * Handles haptics (vibration) and audio playback based on user settings.
 */

export type GameSettings = {
  volume: number;
  haptics: boolean;
};

export const DEFAULT_SETTINGS: GameSettings = {
  volume: 80,
  haptics: true,
};

export const playSound = (type: 'pop' | 'match' | 'error' | 'victory' | 'click', settings: GameSettings) => {
  if (typeof window === 'undefined') return;
  try {
    const audio = new Audio(`/sounds/${type}.mp3`);
    audio.volume = settings.volume / 100;
    audio.play().catch(() => {
      // Browsers often block auto-play until user interaction
      // We fail silently or can log for debugging
    });
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};

export const vibrate = (pattern: number | number[], settings: GameSettings) => {
  if (settings.haptics && typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
};

export const getNatureBg = (level: number) => {
  if (level <= 10) return "https://images.unsplash.com/photo-1466781783364-391eaf39626c?q=80&w=1600"; // Flowers
  if (level <= 20) return "https://images.unsplash.com/photo-1433086566608-5732f1b7027d?q=80&w=1600"; // Waterfall
  return "https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?q=80&w=1600"; // Desert
};
