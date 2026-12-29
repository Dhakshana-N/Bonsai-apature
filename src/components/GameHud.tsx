import { Camera, Heart, Pause, Play, RotateCcw, Sun } from 'lucide-react';
import { Button } from './Button';

interface GameHudProps {
  levelId: number;
  levelName: string;
  difficulty: string;
  capturedCount: number;
  totalStations: number;
  score: number;
  mistakesLeft: number;
  timeLeftSec: number;
  totalTimeSec: number;
  animState: string;
  isPaused: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
}

export function GameHud({
  levelId,
  levelName,
  difficulty,
  capturedCount,
  totalStations,
  score,
  mistakesLeft,
  timeLeftSec,
  totalTimeSec,
  animState,
  isPaused,
  onTogglePause,
  onRestart,
}: GameHudProps) {
  const timeRatio = Math.max(0, Math.min(1, timeLeftSec / totalTimeSec));
  const isLowTime = timeRatio <= 0.25;
  const minutes = Math.floor(timeLeftSec / 60);
  const seconds = Math.floor(timeLeftSec % 60);
  const formattedTime = `${minutes}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="space-y-2.5 rounded-2xl border border-stone-800/80 bg-stone-900/75 px-4 py-3 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Level title */}
        <div>
          <div className="text-[11px] uppercase tracking-wider text-stone-400">
            Stage {levelId} · {difficulty}
          </div>
          <div className="text-sm font-semibold text-stone-100">
            {levelName}
          </div>
        </div>

        {/* Stats & quick actions */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {/* Captured Bonsai counter */}
          <div className="flex items-center gap-1.5 rounded-lg bg-stone-800/80 px-2.5 py-1">
            <Camera className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-semibold text-stone-100">
              {capturedCount}/{totalStations}
            </span>
          </div>

          {/* Score */}
          <div className="flex items-center gap-1.5 rounded-lg bg-stone-800/80 px-2.5 py-1">
            <span className="text-stone-400">Score</span>
            <span className="font-semibold text-stone-100">{score}</span>
          </div>

          {/* Animation state pill */}
          <div className="hidden items-center gap-1.5 rounded-lg bg-stone-800/60 px-2 py-1 text-[11px] text-stone-300 sm:flex">
            {animState}
          </div>

          {/* Mistakes */}
          <div className="flex items-center gap-1 rounded-lg bg-stone-800/80 px-2 py-1 text-rose-300">
            <Heart className="h-3.5 w-3.5 fill-rose-400/30" />
            <span className="font-semibold">{mistakesLeft}</span>
          </div>

          {/* Quick Pause */}
          <Button
            variant="secondary"
            className="px-2.5 py-1 text-xs"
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

          {/* Quick Restart */}
          <Button
            variant="ghost"
            className="px-2.5 py-1 text-xs"
            onClick={onRestart}
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            title="Restart level"
          >
            Restart
          </Button>
        </div>
      </div>

      {/* Remaining Twilight Timer Bar */}
      <div className="flex items-center gap-2.5">
        <Sun
          className={`h-3.5 w-3.5 shrink-0 ${
            isLowTime ? 'text-rose-400 animate-pulse' : 'text-amber-300'
          }`}
        />
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-800">
          <div
            style={{ width: `${Math.round(timeRatio * 100)}%` }}
            className={`h-full rounded-full transition-all duration-150 ${
              isLowTime
                ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                : 'bg-gradient-to-r from-indigo-400 via-purple-400 to-amber-300'
            }`}
          />
        </div>
        <span
          className={`w-10 text-right text-[11px] font-semibold tabular-nums ${
            isLowTime ? 'text-rose-300' : 'text-stone-300'
          }`}
        >
          {formattedTime}
        </span>
      </div>
    </div>
  );
}
