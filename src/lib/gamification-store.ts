'use client';

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

/**
 * @fileOverview High-Retention Gamification Store.
 * Manages XP, Daily Streaks, and Achievement Unlocks.
 * Optimized with local persistence for $0 database costs on frequency nodes.
 */

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt?: number;
}

interface GamificationState {
    xp: number;
    level: number;
    streak: number;
    lastActionTimestamp: number;
    achievements: Achievement[];
    
    // Actions
    addXP: (amount: number) => void;
    checkStreak: () => void;
    unlockAchievement: (id: string) => void;
    resetStreak: () => void;
}

const INITIAL_ACHIEVEMENTS: Achievement[] = [
    { id: 'first_appraisal', title: 'Strategy Scout', description: 'Complete your first investment appraisal.', icon: '📊' },
    { id: 'streak_5', title: 'Consistent Node', description: 'Maintain a 5-day ecosystem streak.', icon: '🔥' },
    { id: 'game_win', title: 'Arena Champion', description: 'Win your first multiplayer match.', icon: '🏆' },
    { id: 'big_spender', title: 'Market Mogul', description: 'Log a transaction over 1M TZS.', icon: '💰' },
];

export const useGamificationStore = create<GamificationState>()(
    devtools(
        persist(
            (set, get) => ({
                xp: 0,
                level: 1,
                streak: 0,
                lastActionTimestamp: 0,
                achievements: INITIAL_ACHIEVEMENTS,

                addXP: (amount) => {
                    const currentXP = get().xp + amount;
                    const newLevel = Math.floor(Math.sqrt(currentXP) / 10) + 1;
                    
                    if (newLevel > get().level) {
                        // Level Up Logic
                    }
                    
                    set({ xp: currentXP, level: newLevel }, false, 'gamification/addXP');
                },

                checkStreak: () => {
                    const now = Date.now();
                    const last = get().lastActionTimestamp;
                    const oneDay = 24 * 60 * 60 * 1000;
                    
                    if (!last) {
                        set({ streak: 1, lastActionTimestamp: now });
                        return;
                    }

                    const diff = now - last;
                    
                    if (diff < oneDay && new Date(now).getDate() !== new Date(last).getDate()) {
                        // New day, within 24h window
                        set({ streak: get().streak + 1, lastActionTimestamp: now });
                    } else if (diff >= oneDay * 2) {
                        // Streak broken
                        set({ streak: 1, lastActionTimestamp: now });
                    }
                },

                unlockAchievement: (id) => set((state) => ({
                    achievements: state.achievements.map(a => 
                        a.id === id ? { ...a, unlockedAt: Date.now() } : a
                    )
                }), false, 'gamification/unlock'),

                resetStreak: () => set({ streak: 0 }, false, 'gamification/resetStreak'),
            }),
            { name: 'jefis-gamification-vault' }
        ),
        { name: 'jefis-gamification' }
    )
);
