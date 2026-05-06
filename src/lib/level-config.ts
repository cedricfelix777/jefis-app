/**
 * @fileOverview Global configuration for game levels and difficulty tiers.
 * Defines rules, time limits, and AI behaviors for the Simu Ze2 Gaming Zone.
 */

export type GameTier = 'casual' | 'intermediate' | 'competitive' | 'simple' | 'medium' | 'hard' | 'expert' | 'master' | 'legend';

export interface LevelConfig {
  id: number;
  tier: GameTier;
  label: string;
  settings: any;
}

export const LEVEL_CONFIGS: Record<string, LevelConfig[]> = {
  'last-card': Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    if (id <= 10) return { id, tier: 'casual', label: 'Casual', settings: { handSize: 5, aiCount: 3, timeLimit: null } };
    if (id <= 20) return { id, tier: 'intermediate', label: 'Intermediate', settings: { handSize: 6, aiCount: 4, timeLimit: 300 } };
    return { id, tier: 'competitive', label: 'Competitive', settings: { handSize: 6, aiCount: 4, timeLimit: 180 } };
  }),
  'checkers': Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    if (id <= 10) return { id, tier: 'simple', label: 'Simple', settings: { strategy: 'random', timeLimit: 120 } };
    if (id <= 20) return { id, tier: 'medium', label: 'Medium', settings: { strategy: 'basic', timeLimit: 90 } };
    return { id, tier: 'hard', label: 'Hard', settings: { strategy: 'minimax', timeLimit: 60 } };
  }),
  'memory': Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    if (id <= 10) return { id, tier: 'simple', label: 'Simple', settings: { gridSize: 4, seqMin: 5, seqMax: 7, flashSpeed: 1000, recallTime: 10 } };
    if (id <= 20) return { id, tier: 'intermediate', label: 'Intermediate', settings: { gridSize: 4, seqMin: 8, seqMax: 12, flashSpeed: 800, recallTime: 8 } };
    return { id, tier: 'hard', label: 'Hard', settings: { gridSize: 4, seqMin: 13, seqMax: 20, flashSpeed: 500, recallTime: 6 } };
  }),
  'circuit': Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    if (id <= 10) return { id, tier: 'simple', label: 'Simple', settings: { gridSize: 4, showSolved: 3, hints: 0, timeLimit: null } };
    if (id <= 20) return { id, tier: 'medium', label: 'Medium', settings: { gridSize: 5, showSolved: 0, hints: 1, timeLimit: 300 } };
    return { id, tier: 'hard', label: 'Hard', settings: { gridSize: 6, showSolved: 0, hints: 0, timeLimit: 180 } };
  }),
  'logo-crush': Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    if (id <= 10) return { id, tier: 'simple', label: 'Simple', settings: { gridSize: 4, timeLimit: 10 } };
    if (id <= 20) return { id, tier: 'medium', label: 'Medium', settings: { gridSize: 5, timeLimit: 6 } };
    return { id, tier: 'hard', label: 'Hard', settings: { gridSize: 6, timeLimit: 3 } };
  }),
  'tictactoe': Array.from({ length: 10 }, (_, i) => {
    const id = i + 1;
    return { id, tier: id <= 5 ? 'simple' : 'legend', label: id <= 5 ? 'Basic' : 'Master', settings: { perfect: id > 5 } };
  }),
  'rps': Array.from({ length: 10 }, (_, i) => {
    const id = i + 1;
    return { id, tier: id <= 5 ? 'simple' : 'hard', label: id <= 5 ? 'Bo3' : 'Bo5', settings: { target: id <= 5 ? 2 : 3 } };
  }),
};
