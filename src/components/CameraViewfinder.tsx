import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Crosshair, Sparkles, X } from 'lucide-react';
import { Button } from './Button';
import {
  BARRIER_COLORS,
  GAME_LIMITS,
  soundEngine,
  type PhotoStation,
} from '../game';

interface CameraViewfinderProps {
  station: PhotoStation;
  initialAperture: number;
  onCapture: (accuracy: number, isPerfect: boolean) => void;
  onClose: () => void;
}

export function CameraViewfinder({
  station,
  initialAperture,
  onCapture,
  onClose,
}: CameraViewfinderProps) {
  const [aperture, setAperture] = useState(initialAperture);
  // Subtle randomized starting offset so the player actively aligns the bonsai
  const [alignment, setAlignment] = useState(() =>
    station.id.charCodeAt(station.id.length - 1) % 2 === 0 ? -24 : 22,
  );
  const [isFlashing, setIsFlashing] = useState(false);

  const style = BARRIER_COLORS[station.color];

  const { accuracy, blurPx, isPerfect, statusLabel } = useMemo(() => {
    const apertureDiff = Math.abs(aperture - station.targetAperture);
    const alignDiff = Math.abs(alignment);
    const penalty = apertureDiff * 1.15 + alignDiff * 1.05;
    const acc = Math.max(0, Math.min(100, Math.round(100 - penalty)));
    const blur = ((100 - acc) / 100) * 14;
    const perfect = acc >= 92;
    const label = perfect
      ? 'Perfect Focus'
      : acc >= 70
        ? 'Clear'
        : 'Out of Focus';
    return {
      accuracy: acc,
      blurPx: Number(blur.toFixed(1)),
      isPerfect: perfect,
      statusLabel: label,
    };
  }, [aperture, alignment, station.targetAperture]);

  const irisScale = 0.42 + (aperture / 100) * 0.58;

  const handleApertureChange = (value: number) => {
    setAperture(value);
    soundEngine.play('irisClick');
  };

  const canCapture = accuracy >= 70;

  const handleCapture = () => {
    if (!canCapture || isFlashing) {
      soundEngine.play('irisClick');
      return;
    }
    setIsFlashing(true);
    soundEngine.play('shutterSnap');
    if (isPerfect) {
      soundEngine.play('perfectChime');
    }
    window.setTimeout(() => {
      onCapture(accuracy, isPerfect);
    }, 140);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        handleApertureChange(Math.min(GAME_LIMITS.maxAperture, aperture + 4));
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        handleApertureChange(Math.max(GAME_LIMITS.minAperture, aperture - 4));
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        setAlignment((prev) => Math.max(-40, prev - 4));
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        setAlignment((prev) => Math.min(40, prev + 4));
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleCapture();
      } else if (e.code === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aperture, alignment, isPerfect]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/85 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 8 }}
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-stone-700/80 bg-stone-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-5 py-3.5">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-stone-400">
              Camera Iris Viewfinder
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-100">
              <span>{station.subject}</span>
              <span
                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${style.border} ${style.bg} ${style.text}`}
              >
                {style.name}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-800 hover:text-stone-100 cursor-pointer"
            aria-label="Close viewfinder"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Lens Viewport */}
        <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950">
          {/* Rule-of-thirds camera grid */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-20">
            <div className="border-r border-b border-stone-400" />
            <div className="border-r border-b border-stone-400" />
            <div className="border-b border-stone-400" />
            <div className="border-r border-b border-stone-400" />
            <div className="border-r border-b border-stone-400" />
            <div className="border-b border-stone-400" />
            <div className="border-r border-stone-400" />
            <div className="border-r border-stone-400" />
            <div />
          </div>

          {/* Focus corner brackets */}
          <div
            className={`pointer-events-none absolute inset-6 rounded-lg transition-colors ${
              isPerfect ? 'text-emerald-300' : 'text-stone-500/70'
            }`}
          >
            <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-current" />
            <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-current" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-current" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-current" />
          </div>

          {/* Shutter flash */}
          {isFlashing && (
            <div className="pointer-events-none absolute inset-0 z-20 bg-white/80" />
          )}

          {/* Center crosshair */}
          <Crosshair className="pointer-events-none absolute h-8 w-8 text-stone-700/70" />

          {/* Bonsai Silhouette with live blur & alignment offset */}
          <motion.div
            style={{
              filter: `blur(${blurPx}px)`,
              transform: `translateX(${alignment * 2.1}px)`,
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="flex flex-col items-center"
          >
            <svg
              viewBox="0 0 180 150"
              className={`h-40 w-48 drop-shadow-[0_0_24px_rgba(16,185,129,0.22)] ${style.text}`}
              fill="currentColor"
            >
              {/* Canopy clouds */}
              <ellipse cx="92" cy="40" rx="34" ry="16" opacity="0.92" />
              <ellipse cx="56" cy="58" rx="26" ry="13" opacity="0.86" />
              <ellipse cx="128" cy="60" rx="24" ry="12" opacity="0.86" />
              {/* Trunk & branches */}
              <path
                d="M88 122 C86 98, 76 86, 62 66 L70 62 C82 78, 90 88, 94 102 C98 84, 108 74, 122 64 L128 70 C114 82, 104 94, 100 122 Z"
                className="text-stone-300"
              />
              {/* Ceramic pot */}
              <path
                d="M52 122 H130 L122 140 H60 Z"
                className="text-stone-500"
              />
            </svg>
          </motion.div>

          {/* Animated Iris Ring */}
          <motion.div
            animate={{ scale: irisScale, rotate: aperture * 1.6 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            className={`pointer-events-none absolute h-56 w-56 rounded-full border-2 ${
              isPerfect
                ? 'border-emerald-300 shadow-[0_0_32px_rgba(52,211,153,0.45)]'
                : 'border-stone-500/60'
            }`}
          />

          {/* Accuracy badge */}
          <div
            className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              isPerfect
                ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                : accuracy >= 70
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                  : 'border-stone-700 bg-stone-900/80 text-stone-300'
            }`}
          >
            {isPerfect && <Sparkles className="h-3.5 w-3.5" />}
            {statusLabel} · {accuracy}%
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4 border-t border-stone-800 px-5 py-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-stone-300">
                Iris Opening (Aperture)
              </span>
              <span className="font-semibold text-stone-100">
                f/{(aperture / 10).toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={GAME_LIMITS.minAperture}
              max={GAME_LIMITS.maxAperture}
              value={aperture}
              onChange={(e) => handleApertureChange(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-stone-300">
                Frame Alignment
              </span>
              <span className="font-semibold text-stone-100">
                {alignment === 0
                  ? 'Centered'
                  : `${alignment > 0 ? '+' : ''}${alignment}`}
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={alignment}
              onChange={(e) => setAlignment(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              disabled={!canCapture}
              onClick={handleCapture}
              icon={<Camera className="h-4 w-4" />}
            >
              {!canCapture
                ? 'Focus to 70%+'
                : isPerfect
                  ? 'Perfect Capture (+Bonus)'
                  : 'Capture Photo'}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
