import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  Flag,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../components';
import {
  BARRIER_COLORS,
  GAME_LIMITS,
  getLevelById,
  type BarrierColor,
  type GameState,
} from '../game';

interface GameScreenProps {
  state: GameState;
  reducedMotion: boolean;
  onAdjustAperture: (delta: number) => void;
  onSelectColor: (color: BarrierColor) => void;
  onActivateCheckpoint: (id: string) => void;
  onCaptureStation: (id: string) => void;
  onTogglePause: () => void;
  onRestartLevel: () => void;
  onExitToLevels: () => void;
}

const FILTER_OPTIONS: BarrierColor[] = ['emerald', 'amber', 'sky', 'rose'];

export function GameScreen({
  state,
  reducedMotion,
  onAdjustAperture,
  onSelectColor,
  onActivateCheckpoint,
  onCaptureStation,
  onTogglePause,
  onRestartLevel,
  onExitToLevels,
}: GameScreenProps) {
  const level = getLevelById(state.levelId);
  const isPaused = state.status === 'paused';
  const capturedCount = state.photoStations.filter((s) => s.captured).length;

  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="relative flex flex-1 flex-col gap-5"
    >
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800/80 bg-stone-900/70 px-4 py-3 backdrop-blur-sm">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-stone-400">
            Stage {level.id} · {level.difficulty}
          </div>
          <div className="text-sm font-semibold text-stone-100">
            {level.name}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <HudPill label="Score" value={state.score.toString()} />
          <HudPill label="Focus" value={`${state.focus}%`} />
          <HudPill
            label="Stations"
            value={`${capturedCount}/${state.photoStations.length}`}
          />
          <div className="flex items-center gap-1 text-rose-300">
            <Heart className="h-3.5 w-3.5 fill-rose-400/30" />
            <span className="font-semibold">{state.mistakesLeft}</span>
          </div>
          <Button
            variant="secondary"
            className="px-3 py-1.5 text-xs"
            onClick={onTogglePause}
            icon={
              isPaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )
            }
          >
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
        </div>
      </div>

      {/* Stage Viewport */}
      <div className="relative h-80 w-full overflow-hidden rounded-3xl border border-stone-800 bg-gradient-to-b from-stone-900/80 via-stone-950/90 to-stone-950 shadow-inner sm:h-96">
        {/* Platforms */}
        {state.platforms.map((platform) => (
          <div
            key={platform.id}
            style={{
              left: `${platform.x}%`,
              top: `${platform.y}%`,
              width: `${platform.width}%`,
            }}
            className={`absolute h-3 rounded-full border ${
              platform.kind === 'fragile'
                ? 'border-dashed border-amber-400/60 bg-amber-500/20'
                : platform.kind === 'elevated'
                  ? 'border-emerald-400/40 bg-stone-700/90'
                  : 'border-stone-600/80 bg-stone-700'
            }`}
            title={`${platform.kind} platform`}
          />
        ))}

        {/* Color-coded Barriers */}
        {state.barriers.map((barrier) => {
          const style = BARRIER_COLORS[barrier.color];
          return (
            <div
              key={barrier.id}
              style={{
                left: `${barrier.x}%`,
                top: `${barrier.y}%`,
                height: `${barrier.height}%`,
              }}
              className={`absolute flex w-3 -translate-x-1/2 flex-col items-center justify-start rounded-full border transition-opacity ${
                barrier.unlocked
                  ? 'border-stone-700 bg-stone-800/30 opacity-35'
                  : `${style.border} ${style.bg}`
              }`}
              title={`${barrier.label} (${barrier.unlocked ? 'Unlocked' : 'Locked'})`}
            >
              <span
                className={`-mt-6 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${style.border} ${style.bg} ${style.text}`}
              >
                {barrier.unlocked ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : (
                  <Shield className="h-3 w-3" />
                )}
                {barrier.label}
              </span>
            </div>
          );
        })}

        {/* Checkpoints */}
        {state.checkpoints.map((cp) => {
          const isActive = state.activeCheckpointId === cp.id;
          return (
            <button
              key={cp.id}
              type="button"
              disabled={isPaused}
              onClick={() => onActivateCheckpoint(cp.id)}
              style={{ left: `${cp.x}%`, top: `${cp.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-transform hover:scale-105 cursor-pointer ${
                cp.activated
                  ? isActive
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400/30'
                    : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-stone-600 bg-stone-800/90 text-stone-300 hover:border-stone-400'
              }`}
            >
              <Flag className="h-3 w-3" />
              {cp.label}
            </button>
          );
        })}

        {/* Photography Stations */}
        {state.photoStations.map((station) => {
          const style = BARRIER_COLORS[station.color];
          return (
            <button
              key={station.id}
              type="button"
              disabled={isPaused || station.captured}
              onClick={() => onCaptureStation(station.id)}
              style={{ left: `${station.x}%`, top: `${station.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-lg transition-all cursor-pointer ${
                station.captured
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 opacity-75'
                  : `${style.border} ${style.bg} ${style.text} hover:scale-105`
              }`}
            >
              {station.captured ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              <span>{station.subject}</span>
            </button>
          );
        })}

        {/* Pause Menu Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-stone-950/80 backdrop-blur-sm">
            <h3 className="text-2xl font-semibold text-stone-100">Paused</h3>
            <p className="text-xs text-stone-400">
              Take a breath. Your checkpoint is saved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                onClick={onTogglePause}
                icon={<Play className="h-4 w-4" />}
              >
                Resume
              </Button>
              <Button
                variant="secondary"
                onClick={onRestartLevel}
                icon={<RotateCcw className="h-4 w-4" />}
              >
                Restart Stage
              </Button>
              <Button variant="ghost" onClick={onExitToLevels}>
                Level Select
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* Aperture Filter Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-800 bg-stone-900/60 px-4 py-3">
          <span className="text-xs font-medium text-stone-400">
            Active Filter
          </span>
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((color) => {
              const style = BARRIER_COLORS[color];
              const active = state.activeColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  disabled={isPaused}
                  onClick={() => onSelectColor(color)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? `${style.border} ${style.bg} ${style.text} ring-2 ring-white/20`
                      : 'border-stone-700 bg-stone-800/60 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  {style.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Aperture Width Control */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 px-4 py-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-stone-400">
              Aperture
            </div>
            <div className="text-sm font-semibold text-stone-100">
              f/{(state.aperture / 10).toFixed(1)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              disabled={isPaused}
              onClick={() => onAdjustAperture(-GAME_LIMITS.apertureStep)}
              icon={<Minus className="h-3.5 w-3.5" />}
            >
              Narrow
            </Button>
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              disabled={isPaused}
              onClick={() => onAdjustAperture(GAME_LIMITS.apertureStep)}
              icon={<Plus className="h-3.5 w-3.5" />}
            >
              Widen
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function HudPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-stone-800/70 px-2.5 py-1">
      <span className="text-stone-400">{label}</span>
      <span className="font-semibold text-stone-100">{value}</span>
    </div>
  );
}
