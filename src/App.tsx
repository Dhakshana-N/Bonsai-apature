import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Layout } from './components';
import {
  DEFAULT_SETTINGS,
  INITIAL_GAME_STATE,
  adjustAperture,
  captureFrame,
  startGameState,
  togglePauseState,
  type GameSettings,
  type GameState,
  type ScreenId,
} from './game';
import { GameScreen, SettingsScreen, TitleScreen } from './screens';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);

  const handleStart = () => {
    setGameState(startGameState());
    setScreen('game');
  };

  const handleReset = () => {
    setGameState(startGameState());
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <Layout
      activeScreen={screen}
      showGrid={settings.showGrid}
      onNavigate={setScreen}
    >
      <AnimatePresence mode="wait">
        {screen === 'title' && (
          <TitleScreen
            key="title"
            reducedMotion={settings.reducedMotion}
            onStart={handleStart}
            onOpenSettings={() => setScreen('settings')}
          />
        )}

        {screen === 'game' && (
          <GameScreen
            key="game"
            state={gameState}
            reducedMotion={settings.reducedMotion}
            onAdjustAperture={(delta) =>
              setGameState((prev) => adjustAperture(prev, delta))
            }
            onCapture={() => setGameState((prev) => captureFrame(prev))}
            onTogglePause={() => setGameState((prev) => togglePauseState(prev))}
            onReset={handleReset}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            key="settings"
            settings={settings}
            onUpdate={handleUpdateSettings}
            onBack={() => setScreen('title')}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}
