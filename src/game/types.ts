export type ScreenId =
  | 'title'
  | 'instructions'
  | 'levelSelect'
  | 'playing'
  | 'paused'
  | 'levelComplete'
  | 'gameOver'
  | 'victory'
  | 'settings';

export type GameStatus =
  | 'idle'
  | 'playing'
  | 'paused'
  | 'levelComplete'
  | 'gameOver'
  | 'victory';

export type BarrierColor = 'emerald' | 'amber' | 'sky' | 'rose';

export type PlatformSurface = 'grass' | 'wood' | 'stone' | 'pergola';

export interface Platform {
  id: string;
  x: number; // percentage 0-100 across stage
  y: number; // percentage 0-100 from top
  width: number; // percentage width
  kind: 'solid' | 'elevated' | 'fragile';
  surface?: PlatformSurface;
}

export interface Checkpoint {
  id: string;
  x: number;
  y: number;
  label: string;
  activated: boolean;
}

export interface Barrier {
  id: string;
  x: number;
  y: number;
  height: number; // percentage height
  color: BarrierColor;
  label: string;
  unlocked: boolean;
}

export interface PhotoStation {
  id: string;
  x: number;
  y: number;
  subject: string;
  color: BarrierColor;
  targetAperture: number; // 10-100
  captured: boolean;
}

export interface LevelDefinition {
  id: number;
  name: string;
  subtitle: string;
  difficulty: 'Calm' | 'Balanced' | 'Master';
  maxMistakes: number;
  platforms: Platform[];
  checkpoints: Checkpoint[];
  barriers: Barrier[];
  photoStations: PhotoStation[];
}

export interface GameSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  showGrid: boolean;
}

export interface GameState {
  status: GameStatus;
  levelId: number;
  score: number;
  aperture: number; // 10 to 100
  focus: number; // 0 to 100
  mistakesLeft: number;
  activeColor: BarrierColor;
  activeCheckpointId: string | null;
  platforms: Platform[];
  checkpoints: Checkpoint[];
  barriers: Barrier[];
  photoStations: PhotoStation[];
  unlockedLevels: number[];
  completedLevels: number[];
}
