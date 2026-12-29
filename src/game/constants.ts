import type { GameSettings, GameState } from './types';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  reducedMotion: false,
  showGrid: true,
};

export const INITIAL_GAME_STATE: GameState = {
  status: 'idle',
  score: 0,
  aperture: 48,
  focus: 72,
  cycle: 1,
};

export const GAME_LIMITS = {
  minAperture: 10,
  maxAperture: 100,
  apertureStep: 8,
} as const;
