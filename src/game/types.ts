export type ScreenId = 'title' | 'game' | 'settings';

export type GameStatus = 'idle' | 'playing' | 'paused';

export interface GameSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  showGrid: boolean;
}

export interface GameState {
  status: GameStatus;
  score: number;
  aperture: number; // 0 to 100 representing opening width
  focus: number; // 0 to 100 representing alignment/focus
  cycle: number;
}
