import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Flag,
  Keyboard,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../components';

interface InstructionsScreenProps {
  reducedMotion: boolean;
  onBack: () => void;
  onStartLevels: () => void;
}

const GUIDE_CARDS = [
  {
    icon: <Keyboard className="h-5 w-5 text-emerald-300" />,
    title: 'Movement & Controls',
    description:
      'Use A / D (or Arrow keys) to walk, hold Shift to run, and press W / Up / Space to jump. Hold jump longer for higher arcs and use forgiving coyote time near ledge edges.',
  },
  {
    icon: <ShieldAlert className="h-5 w-5 text-amber-300" />,
    title: 'Timed Barrier Colours',
    description:
      'Light barriers cycle Cyan → Amber → Red with a gentle pulse warning before switching. Cyan lets you pass through freely; Amber and Red block your path.',
  },
  {
    icon: <Camera className="h-5 w-5 text-sky-300" />,
    title: 'Focusing the Camera',
    description:
      'Click a Bonsai station (or press E) to open the viewfinder. Adjust the Iris Opening and Frame Alignment sliders until the brackets glow emerald (92%+) for a Perfect Capture bonus.',
  },
  {
    icon: <Layers className="h-5 w-5 text-stone-200" />,
    title: 'Terraces & Checkpoints',
    description:
      'Traverse grass, wood, stone, and moving pergola platforms before the twilight timer fades. Activate lantern checkpoints along the way to save your respawn point.',
  },
];

export function InstructionsScreen({
  reducedMotion,
  onBack,
  onStartLevels,
}: InstructionsScreenProps) {
  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8"
    >
      <div className="space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <Flag className="h-3.5 w-3.5" />
          Field Guide
        </div>
        <h2 className="text-3xl font-semibold text-stone-100">How to Play</h2>
        <p className="text-sm text-stone-400">
          Master movement, barrier timing, and iris focus across every garden.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {GUIDE_CARDS.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur-sm"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-stone-800/80">
              {item.icon}
            </div>
            <h3 className="text-base font-medium text-stone-100">
              {item.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-400">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Barrier Color Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-stone-800/80 bg-stone-900/50 px-5 py-3 text-xs">
        <span className="flex items-center gap-2 text-cyan-200">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
          Cyan · Pass Through
        </span>
        <span className="flex items-center gap-2 text-amber-200">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
          Amber · Warning (Passable)
        </span>
        <span className="flex items-center gap-2 text-rose-200">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]" />
          Red · Stop / Blocked
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="secondary"
          onClick={onBack}
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Title
        </Button>
        <Button onClick={onStartLevels}>Choose a Level</Button>
      </div>
    </motion.section>
  );
}
