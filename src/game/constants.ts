import { LEVELS } from './levels';
import type { GameSettings, GameState } from './types';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  reducedMotion: false,
  showGrid: true,
};

export const GAME_LIMITS = {
  minAperture: 10,
  maxAperture: 100,
  apertureStep: 8,
} as const;

export function createInitialGameState(): GameState {
  const first = LEVELS[0];
  return {
    status: 'idle',
    levelId: first.id,
    score: 0,
    aperture: 56,
    focus: 88,
    mistakesLeft: first.maxMistakes,
    activeColor: 'emerald',
    activeCheckpointId: first.checkpoints[0]?.id ?? null,
    platforms: first.platforms.map((p) => ({ ...p })),
    checkpoints: first.checkpoints.map((c) => ({ ...c })),
    barriers: first.barriers.map((b) => ({ ...b })),
    photoStations: first.photoStations.map((s) => ({ ...s })),
    unlockedLevels: [1],
    completedLevels: [],
  };
}
