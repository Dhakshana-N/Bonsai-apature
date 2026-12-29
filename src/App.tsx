import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Layout } from './components';
import {
  DEFAULT_SETTINGS,
  activateCheckpoint,
  adjustAperture,
  captureStation,
  createInitialGameState,
  resetProgress,
  selectFilterColor,
  soundEngine,
  startLevel,
  togglePauseState,
  type GameSettings,
  type GameState,
  type ScreenId,
} from './game';
import {
  GameOverScreen,
  GameScreen,
  InstructionsScreen,
  LevelCompleteScreen,
  LevelSelectScreen,
  SettingsScreen,
  TitleScreen,
  VictoryScreen,
} from './screens';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [restartCount, setRestartCount] = useState(0);
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(),
  );

  const handleStartLevel = (levelId: number) => {
    setGameState((prev) => startLevel(prev, levelId));
    setRestartCount((c) => c + 1);
    setScreen('playing');
  };

  const handleCaptureStation = (stationId: string) => {
    setGameState((prev) => {
      const next = captureStation(prev, stationId);
      if (next.status === 'levelComplete') {
        soundEngine.play('shutterSnap');
        soundEngine.play('levelComplete');
        setScreen('levelComplete');
      } else if (next.status === 'victory') {
        soundEngine.play('shutterSnap');
        soundEngine.play('levelComplete');
        setScreen('victory');
      } else if (next.status === 'gameOver') {
        soundEngine.play('land');
        setScreen('gameOver');
      } else if (next.mistakesLeft < prev.mistakesLeft) {
        soundEngine.play('land');
      } else if (next.score > prev.score) {
        soundEngine.play('shutterSnap');
        if (next.focus >= 85) {
          soundEngine.play('perfectChime');
        }
      }
      return next;
    });
  };

  const handleTogglePause = () => {
    setGameState((prev) => {
      const next = togglePauseState(prev);
      setScreen(next.status === 'paused' ? 'paused' : 'playing');
      return next;
    });
  };

  const handlePlayAgain = () => {
    setGameState((prev) => resetProgress(prev));
    setScreen('playing');
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      soundEngine.setEnabled(next.soundEnabled);
      return next;
    });
  };

  const isActiveStage = screen === 'playing' || screen === 'paused';

  return (
    <Layout
      activeScreen={screen}
      showGrid={settings.showGrid}
      soundEnabled={settings.soundEnabled}
      onToggleSound={() =>
        handleUpdateSettings({ soundEnabled: !settings.soundEnabled })
      }
      onNavigate={(target) => {
        if (target === 'title' && gameState.status === 'playing') {
          setGameState((prev) => ({ ...prev, status: 'paused' }));
        }
        setScreen(target);
      }}
    >
      <AnimatePresence mode="wait">
        {screen === 'title' && (
          <TitleScreen
            key="title"
            reducedMotion={settings.reducedMotion}
            onStart={() => handleStartLevel(gameState.levelId)}
            onOpenLevels={() => setScreen('levelSelect')}
            onOpenInstructions={() => setScreen('instructions')}
            onOpenSettings={() => setScreen('settings')}
          />
        )}

        {screen === 'instructions' && (
          <InstructionsScreen
            key="instructions"
            reducedMotion={settings.reducedMotion}
            onBack={() => setScreen('title')}
            onStartLevels={() => setScreen('levelSelect')}
          />
        )}

        {screen === 'levelSelect' && (
          <LevelSelectScreen
            key="levelSelect"
            unlockedLevels={gameState.unlockedLevels}
            completedLevels={gameState.completedLevels}
            bestScores={
              gameState.score > 0
                ? { [gameState.levelId]: gameState.score }
                : {}
            }
            reducedMotion={settings.reducedMotion}
            onSelectLevel={handleStartLevel}
            onBack={() => setScreen('title')}
          />
        )}

        {isActiveStage && (
          <GameScreen
            key={`game-${gameState.levelId}-${restartCount}`}
            state={gameState}
            reducedMotion={settings.reducedMotion}
            onAdjustAperture={(delta) => {
              soundEngine.play('irisClick');
              setGameState((prev) => adjustAperture(prev, delta));
            }}
            onSelectColor={(color) => {
              soundEngine.play('barrierShift');
              setGameState((prev) => selectFilterColor(prev, color));
            }}
            onActivateCheckpoint={(id) => {
              soundEngine.play('checkpoint');
              setGameState((prev) => activateCheckpoint(prev, id));
            }}
            onCaptureStation={handleCaptureStation}
            onTogglePause={handleTogglePause}
            onRestartLevel={() => handleStartLevel(gameState.levelId)}
            onExitToLevels={() => setScreen('title')}
            onTimeUp={() => {
              soundEngine.play('land');
              setGameState((prev) => ({ ...prev, status: 'gameOver' }));
              setScreen('gameOver');
            }}
          />
        )}

        {screen === 'levelComplete' && (
          <LevelCompleteScreen
            key="levelComplete"
            levelId={gameState.levelId}
            score={gameState.score}
            reducedMotion={settings.reducedMotion}
            onNextLevel={() => handleStartLevel(gameState.levelId + 1)}
            onOpenLevels={() => setScreen('levelSelect')}
          />
        )}

        {screen === 'gameOver' && (
          <GameOverScreen
            key="gameOver"
            score={gameState.score}
            reducedMotion={settings.reducedMotion}
            onRetry={() => handleStartLevel(gameState.levelId)}
            onHome={() => setScreen('title')}
          />
        )}

        {screen === 'victory' && (
          <VictoryScreen
            key="victory"
            score={gameState.score}
            reducedMotion={settings.reducedMotion}
            onPlayAgain={handlePlayAgain}
            onHome={() => setScreen('title')}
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
