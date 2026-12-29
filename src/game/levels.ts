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
    name: 'Mossy Courtyard',
    subtitle:
      'Step across grass and stone terraces, ride a garden pergola, and frame the first pine bonsai.',
    difficulty: 'Calm',
    maxMistakes: 3,
    platforms: [
      { id: 'p1-1', x: 3, y: 80, width: 26, kind: 'solid', surface: 'grass' },
      { id: 'p1-2', x: 34, y: 66, width: 18, kind: 'elevated', surface: 'pergola' },
      { id: 'p1-3', x: 58, y: 56, width: 18, kind: 'solid', surface: 'stone' },
      { id: 'p1-4', x: 78, y: 44, width: 19, kind: 'solid', surface: 'wood' },
    ],
    checkpoints: [
      { id: 'c1-1', x: 14, y: 72, label: 'Courtyard Gate', activated: true },
      { id: 'c1-2', x: 66, y: 48, label: 'Moss Lantern', activated: false },
    ],
    barriers: [
      {
        id: 'b1-1',
        x: 54,
        y: 30,
        height: 40,
        color: 'emerald',
        label: 'Courtyard Seal',
        unlocked: false,
      },
    ],
    photoStations: [
      {
        id: 's1-1',
        x: 22,
        y: 68,
        subject: 'Dwarf Pine',
        color: 'emerald',
        targetAperture: 54,
        captured: false,
      },
      {
        id: 's1-2',
        x: 86,
        y: 32,
        subject: 'Garden Juniper',
        color: 'amber',
        targetAperture: 62,
        captured: false,
      },
    ],
  },
  {
    id: 2,
    name: 'Lantern Bridge',
    subtitle:
      'Cross swaying wooden spans, fragile stepping stones, and twin timed barriers lit by warm lanterns.',
    difficulty: 'Balanced',
    maxMistakes: 3,
    platforms: [
      { id: 'p2-1', x: 3, y: 82, width: 20, kind: 'solid', surface: 'stone' },
      { id: 'p2-2', x: 26, y: 68, width: 15, kind: 'fragile', surface: 'wood' },
      { id: 'p2-3', x: 45, y: 56, width: 17, kind: 'elevated', surface: 'pergola' },
      { id: 'p2-4', x: 66, y: 44, width: 14, kind: 'solid', surface: 'grass' },
      { id: 'p2-5', x: 82, y: 34, width: 15, kind: 'solid', surface: 'wood' },
    ],
    checkpoints: [
      { id: 'c2-1', x: 12, y: 74, label: 'Bridge Pier', activated: true },
      { id: 'c2-2', x: 72, y: 36, label: 'Red Lantern', activated: false },
    ],
    barriers: [
      {
        id: 'b2-1',
        x: 42,
        y: 32,
        height: 38,
        color: 'amber',
        label: 'Lantern Gate',
        unlocked: false,
      },
      {
        id: 'b2-2',
        x: 80,
        y: 12,
        height: 36,
        color: 'sky',
        label: 'Mist Veil',
        unlocked: false,
      },
    ],
    photoStations: [
      {
        id: 's2-1',
        x: 33,
        y: 56,
        subject: 'Weeping Willow',
        color: 'amber',
        targetAperture: 48,
        captured: false,
      },
      {
        id: 's2-2',
        x: 89,
        y: 22,
        subject: 'Bridge Maple',
        color: 'sky',
        targetAperture: 70,
        captured: false,
      },
    ],
  },
  {
    id: 3,
    name: 'Moonlit Summit',
    subtitle:
      'Ascend moving pergolas and narrow stone ledges under moonlight to capture all three rare silhouettes.',
    difficulty: 'Master',
    maxMistakes: 2,
    platforms: [
      { id: 'p3-1', x: 2, y: 84, width: 17, kind: 'solid', surface: 'stone' },
      { id: 'p3-2', x: 23, y: 70, width: 14, kind: 'fragile', surface: 'wood' },
      { id: 'p3-3', x: 40, y: 56, width: 16, kind: 'elevated', surface: 'pergola' },
      { id: 'p3-4', x: 60, y: 42, width: 14, kind: 'elevated', surface: 'grass' },
      { id: 'p3-5', x: 78, y: 28, width: 19, kind: 'solid', surface: 'stone' },
    ],
    checkpoints: [
      { id: 'c3-1', x: 10, y: 76, label: 'Trailhead', activated: true },
      { id: 'c3-2', x: 67, y: 34, label: 'Cloud Shrine', activated: false },
    ],
    barriers: [
      {
        id: 'b3-1',
        x: 38,
        y: 34,
        height: 38,
        color: 'sky',
        label: 'Moon Gate',
        unlocked: false,
      },
      {
        id: 'b3-2',
        x: 75,
        y: 10,
        height: 36,
        color: 'rose',
        label: 'Summit Seal',
        unlocked: false,
      },
    ],
    photoStations: [
      {
        id: 's3-1',
        x: 29,
        y: 58,
        subject: 'Silver Cedar',
        color: 'sky',
        targetAperture: 40,
        captured: false,
      },
      {
        id: 's3-2',
        x: 66,
        y: 30,
        subject: 'Crimson Maple',
        color: 'rose',
        targetAperture: 68,
        captured: false,
      },
      {
        id: 's3-3',
        x: 88,
        y: 16,
        subject: 'Crescent Bonsai',
        color: 'emerald',
        targetAperture: 60,
        captured: false,
      },
    ],
  },
];
