import { motion } from 'framer-motion';
import {
  Camera,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { ApertureRing, Button } from '../components';
import { GAME_LIMITS, type GameState } from '../game';

interface GameScreenProps {
  state: GameState;
  reducedMotion: boolean;
  onAdjustAperture: (delta: number) => void;
  onCapture: () => void;
  onTogglePause: () => void;
  onReset: () => void;
}

export function GameScreen({
  state,
  reducedMotion,
  onAdjustAperture,
  onCapture,
  onTogglePause,
  onReset,
}: GameScreenProps) {
  const isPaused = state.status === 'paused';

  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-1 flex-col items-center justify-between gap-8"
    >
      {/* HUD strip */}
      <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
        <StatCard label="Score" value={state.score.toString()} />
        <StatCard label="Focus" value={`${state.focus}%`} />
        <StatCard label="Cycle" value={`#${state.cycle}`} />
      </div>

      {/* Center viewport */}
      <div className="flex flex-col items-center gap-5">
        <ApertureRing
          aperture={state.aperture}
          focus={state.focus}
          reducedMotion={reducedMotion}
        />
        <div className="text-center">
          <p className="text-xs uppercase tracking-widest text-stone-500">
            Aperture Opening
          </p>
          <p className="mt-1 text-2xl font-semibold text-stone-100">
            f/{(state.aperture / 10).toFixed(1)}
          </p>
          {isPaused && (
            <p className="mt-2 text-xs font-medium text-amber-300">
              Session paused
            </p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3 backdrop-blur-sm">
        <Button
          variant="secondary"
          disabled={isPaused}
          onClick={() => onAdjustAperture(-GAME_LIMITS.apertureStep)}
          icon={<Minus className="h-4 w-4" />}
        >
          Narrow
        </Button>
        <Button
          variant="primary"
          disabled={isPaused}
          onClick={onCapture}
          icon={<Camera className="h-4 w-4" />}
        >
          Capture
        </Button>
        <Button
          variant="secondary"
          disabled={isPaused}
          onClick={() => onAdjustAperture(GAME_LIMITS.apertureStep)}
          icon={<Plus className="h-4 w-4" />}
        >
          Widen
        </Button>
        <div className="mx-1 hidden h-6 w-px bg-stone-800 sm:block" />
        <Button
          variant="ghost"
          onClick={onTogglePause}
          icon={
            isPaused ? (
              <Play className="h-4 w-4" />
            ) : (
              <Pause className="h-4 w-4" />
            )
          }
        >
          {isPaused ? 'Resume' : 'Pause'}
        </Button>
        <Button
          variant="ghost"
          onClick={onReset}
          icon={<RotateCcw className="h-4 w-4" />}
        >
          Reset
        </Button>
      </div>
    </motion.section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-stone-800/80 bg-stone-900/60 px-4 py-3 text-center backdrop-blur-sm">
      <div className="text-[11px] uppercase tracking-wider text-stone-400">
        {label}
      </div>
      <div className="mt-1 text-xl font-semibold text-stone-100">{value}</div>
    </div>
  );
}
