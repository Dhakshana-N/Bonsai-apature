import type { BarrierColor, LevelDefinition } from './types';

export const BARRIER_COLORS: Record<
  BarrierColor,
  {
    name: string;
    bg: string;
    border: string;
    text: string;
    dot: string;
  }
> = {
  emerald: {
    name: 'Emerald',
    bg: 'bg-emerald-500/20',
    border: 'border-emerald-400/70',
    text: 'text-emerald-300',
    dot: 'bg-emerald-400',
  },
  amber: {
    name: 'Amber',
    bg: 'bg-amber-500/20',
    border: 'border-amber-400/70',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  sky: {
    name: 'Sky',
    bg: 'bg-sky-500/20',
    border: 'border-sky-400/70',
    text: 'text-sky-300',
    dot: 'bg-sky-400',
  },
  rose: {
    name: 'Rose',
    bg: 'bg-rose-500/20',
    border: 'border-rose-400/70',
    text: 'text-rose-300',
    dot: 'bg-rose-400',
  },
};

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    name: 'Morning Courtyard',
    subtitle: 'Learn platforms, checkpoints, and your first emerald filter.',
    difficulty: 'Calm',
    maxMistakes: 3,
    platforms: [
      { id: 'p1-1', x: 4, y: 78, width: 28, kind: 'solid' },
      { id: 'p1-2', x: 38, y: 62, width: 24, kind: 'elevated' },
      { id: 'p1-3', x: 68, y: 48, width: 26, kind: 'solid' },
    ],
    checkpoints: [
      { id: 'c1-1', x: 16, y: 70, label: 'Garden Gate', activated: true },
      { id: 'c1-2', x: 50, y: 54, label: 'Stone Lantern', activated: false },
    ],
    barriers: [
      {
        id: 'b1-1',
        x: 64,
        y: 26,
        height: 36,
        color: 'emerald',
        label: 'Emerald Gate',
        unlocked: false,
      },
    ],
    photoStations: [
      {
        id: 's1-1',
        x: 24,
        y: 66,
        subject: 'Moss Stone',
        color: 'emerald',
        targetAperture: 56,
        captured: false,
      },
      {
        id: 's1-2',
        x: 82,
        y: 36,
        subject: 'Pine Canopy',
        color: 'amber',
        targetAperture: 64,
        captured: false,
      },
    ],
  },
  {
    id: 2,
    name: 'Amber Terrace',
    subtitle: 'Balance dual color barriers and capture fragile terrace angles.',
    difficulty: 'Balanced',
    maxMistakes: 3,
    platforms: [
      { id: 'p2-1', x: 4, y: 80, width: 22, kind: 'solid' },
      { id: 'p2-2', x: 30, y: 64, width: 18, kind: 'fragile' },
      { id: 'p2-3', x: 54, y: 52, width: 20, kind: 'elevated' },
      { id: 'p2-4', x: 78, y: 38, width: 18, kind: 'solid' },
    ],
    checkpoints: [
      { id: 'c2-1', x: 14, y: 72, label: 'Lower Steps', activated: true },
      { id: 'c2-2', x: 64, y: 44, label: 'Cedar Arch', activated: false },
    ],
    barriers: [
      {
        id: 'b2-1',
        x: 50,
        y: 30,
        height: 38,
        color: 'amber',
        label: 'Amber Screen',
        unlocked: false,
      },
      {
        id: 'b2-2',
        x: 75,
        y: 16,
        height: 36,
        color: 'sky',
        label: 'Sky Veil',
        unlocked: false,
      },
    ],
    photoStations: [
      {
        id: 's2-1',
        x: 39,
        y: 52,
        subject: 'Sunlit Bark',
        color: 'amber',
        targetAperture: 48,
        captured: false,
      },
      {
        id: 's2-2',
        x: 86,
        y: 26,
        subject: 'Cloud Bridge',
        color: 'sky',
        targetAperture: 72,
        captured: false,
      },
    ],
  },
  {
    id: 3,
    name: 'Crimson Pavilion',
    subtitle: 'Align every aperture filter to complete the Bonsai collection.',
    difficulty: 'Master',
    maxMistakes: 2,
    platforms: [
      { id: 'p3-1', x: 3, y: 80, width: 18, kind: 'solid' },
      { id: 'p3-2', x: 26, y: 66, width: 18, kind: 'fragile' },
      { id: 'p3-3', x: 48, y: 50, width: 20, kind: 'elevated' },
      { id: 'p3-4', x: 74, y: 34, width: 22, kind: 'solid' },
    ],
    checkpoints: [
      { id: 'c3-1', x: 11, y: 72, label: 'Pavilion Base', activated: true },
      { id: 'c3-2', x: 58, y: 42, label: 'Koi Overlook', activated: false },
    ],
    barriers: [
      {
        id: 'b3-1',
        x: 45,
        y: 28,
        height: 38,
        color: 'sky',
        label: 'Sky Gate',
        unlocked: false,
      },
      {
        id: 'b3-2',
        x: 70,
        y: 12,
        height: 38,
        color: 'rose',
        label: 'Rose Seal',
        unlocked: false,
      },
    ],
    photoStations: [
      {
        id: 's3-1',
        x: 34,
        y: 54,
        subject: 'Reflection Pool',
        color: 'sky',
        targetAperture: 40,
        captured: false,
      },
      {
        id: 's3-2',
        x: 59,
        y: 38,
        subject: 'Maple Crown',
        color: 'rose',
        targetAperture: 68,
        captured: false,
      },
      {
        id: 's3-3',
        x: 86,
        y: 22,
        subject: 'Summit Bonsai',
        color: 'emerald',
        targetAperture: 60,
        captured: false,
      },
    ],
  },
];
