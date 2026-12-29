import { GAME_LIMITS, INITIAL_GAME_STATE } from './constants';
import type { GameState } from './types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function startGameState(): GameState {
  return {
    ...INITIAL_GAME_STATE,
    status: 'playing',
  };
}

export function togglePauseState(state: GameState): GameState {
  if (state.status === 'idle') return state;
  return {
    ...state,
    status: state.status === 'playing' ? 'paused' : 'playing',
  };
}

export function adjustAperture(state: GameState, delta: number): GameState {
  if (state.status !== 'playing') return state;
  const nextAperture = clamp(
    state.aperture + delta,
    GAME_LIMITS.minAperture,
    GAME_LIMITS.maxAperture,
  );
  const distanceFromIdeal = Math.abs(nextAperture - 60);
  const nextFocus = clamp(100 - distanceFromIdeal * 1.4, 15, 100);
  return {
    ...state,
    aperture: nextAperture,
    focus: Math.round(nextFocus),
  };
}

export function captureFrame(state: GameState): GameState {
  if (state.status !== 'playing') return state;
  const points = Math.round(state.focus * 1.25);
  return {
    ...state,
    score: state.score + points,
    cycle: state.cycle + 1,
  };
}
