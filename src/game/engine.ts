import { GAME_LIMITS } from './constants';
import { LEVELS } from './levels';
import type { BarrierColor, GameState } from './types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function getLevelById(levelId: number) {
  return LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
}

export function startLevel(prev: GameState, levelId: number): GameState {
  const level = getLevelById(levelId);
  return {
    ...prev,
    status: 'playing',
    levelId: level.id,
    aperture: 56,
    focus: 88,
    mistakesLeft: level.maxMistakes,
    activeColor: 'emerald',
    activeCheckpointId: level.checkpoints[0]?.id ?? null,
    platforms: level.platforms.map((p) => ({ ...p })),
    checkpoints: level.checkpoints.map((c) => ({ ...c })),
    barriers: level.barriers.map((b) => ({ ...b })),
    photoStations: level.photoStations.map((s) => ({ ...s })),
  };
}

export function togglePauseState(state: GameState): GameState {
  if (state.status !== 'playing' && state.status !== 'paused') return state;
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
  const nextStation = state.photoStations.find((s) => !s.captured);
  const target = nextStation?.targetAperture ?? 60;
  const distance = Math.abs(nextAperture - target);
  const nextFocus = clamp(100 - distance * 1.5, 15, 100);
  return {
    ...state,
    aperture: nextAperture,
    focus: Math.round(nextFocus),
  };
}

export function selectFilterColor(
  state: GameState,
  color: BarrierColor,
): GameState {
  if (state.status !== 'playing') return state;
  return {
    ...state,
    activeColor: color,
    barriers: state.barriers.map((b) =>
      b.color === color ? { ...b, unlocked: true } : b,
    ),
  };
}

export function activateCheckpoint(
  state: GameState,
  checkpointId: string,
): GameState {
  if (state.status !== 'playing') return state;
  return {
    ...state,
    activeCheckpointId: checkpointId,
    checkpoints: state.checkpoints.map((c) =>
      c.id === checkpointId ? { ...c, activated: true } : c,
    ),
  };
}

export function captureStation(
  state: GameState,
  stationId: string,
): GameState {
  if (state.status !== 'playing') return state;
  const station = state.photoStations.find((s) => s.id === stationId);
  if (!station || station.captured) return state;

  // Must match the color filter to avoid a mistake
  if (station.color !== state.activeColor) {
    const mistakesLeft = Math.max(0, state.mistakesLeft - 1);
    return {
      ...state,
      mistakesLeft,
      status: mistakesLeft === 0 ? 'gameOver' : state.status,
    };
  }

  const nextStations = state.photoStations.map((s) =>
    s.id === stationId ? { ...s, captured: true } : s,
  );
  const allCaptured = nextStations.every((s) => s.captured);
  const nextScore = state.score + Math.round(state.focus * 1.5);

  if (!allCaptured) {
    return {
      ...state,
      score: nextScore,
      photoStations: nextStations,
    };
  }

  const completedLevels = state.completedLevels.includes(state.levelId)
    ? state.completedLevels
    : [...state.completedLevels, state.levelId];
  const nextLevelId = state.levelId + 1;
  const hasNextLevel = LEVELS.some((l) => l.id === nextLevelId);
  const unlockedLevels =
    hasNextLevel && !state.unlockedLevels.includes(nextLevelId)
      ? [...state.unlockedLevels, nextLevelId]
      : state.unlockedLevels;

  const isFinalVictory = !hasNextLevel;

  return {
    ...state,
    score: nextScore + 150,
    photoStations: nextStations,
    completedLevels,
    unlockedLevels,
    status: isFinalVictory ? 'victory' : 'levelComplete',
  };
}

export function resetProgress(state: GameState): GameState {
  return {
    ...startLevel(state, 1),
    score: 0,
    unlockedLevels: [1],
    completedLevels: [],
  };
}
