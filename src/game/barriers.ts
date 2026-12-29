export type LightBarrierColor = 'cyan' | 'amber' | 'red';

export const LIGHT_BARRIER_CYCLE: LightBarrierColor[] = [
  'cyan',
  'amber',
  'red',
];

export const LIGHT_BARRIER_TIMING = {
  durationSec: 3.2,
  warningSec: 0.85,
} as const;

export const LIGHT_BARRIER_STYLES: Record<
  LightBarrierColor,
  {
    name: string;
    bar: string;
    badge: string;
    dot: string;
    glow: string;
  }
> = {
  cyan: {
    name: 'Cyan',
    bar: 'border-cyan-300 bg-cyan-400/35',
    badge: 'border-cyan-300/70 bg-cyan-500/20 text-cyan-200',
    dot: 'bg-cyan-300',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.55)]',
  },
  amber: {
    name: 'Amber',
    bar: 'border-amber-300 bg-amber-400/35',
    badge: 'border-amber-300/70 bg-amber-500/20 text-amber-200',
    dot: 'bg-amber-300',
    glow: 'shadow-[0_0_20px_rgba(251,191,36,0.55)]',
  },
  red: {
    name: 'Red',
    bar: 'border-rose-400 bg-rose-500/35',
    badge: 'border-rose-400/70 bg-rose-500/20 text-rose-200',
    dot: 'bg-rose-400',
    glow: 'shadow-[0_0_20px_rgba(251,113,133,0.55)]',
  },
};

export interface TimedBarrierState {
  color: LightBarrierColor;
  nextColor: LightBarrierColor;
  progress: number; // 0 to 1 within current color phase
  isWarning: boolean;
}

export function getTimedBarrierState(
  elapsedSec: number,
  phaseOffsetSec = 0,
): TimedBarrierState {
  const { durationSec, warningSec } = LIGHT_BARRIER_TIMING;
  const cycleLength = durationSec * LIGHT_BARRIER_CYCLE.length;
  const t = ((elapsedSec + phaseOffsetSec) % cycleLength + cycleLength) % cycleLength;
  const index = Math.floor(t / durationSec);
  const inPhase = t - index * durationSec;
  const color = LIGHT_BARRIER_CYCLE[index];
  const nextColor =
    LIGHT_BARRIER_CYCLE[(index + 1) % LIGHT_BARRIER_CYCLE.length];

  return {
    color,
    nextColor,
    progress: inPhase / durationSec,
    isWarning: durationSec - inPhase <= warningSec,
  };
}
