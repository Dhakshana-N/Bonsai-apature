import { motion } from 'framer-motion';
import { BookOpen, Layers, Play, Settings, Sparkles } from 'lucide-react';
import { ApertureRing, Button } from '../components';

interface TitleScreenProps {
  reducedMotion: boolean;
  onStart: () => void;
  onOpenLevels: () => void;
  onOpenInstructions: () => void;
  onOpenSettings: () => void;
}

export function TitleScreen({
  reducedMotion,
  onStart,
  onOpenLevels,
  onOpenInstructions,
  onOpenSettings,
}: TitleScreenProps) {
  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-1 flex-col items-center justify-center gap-8 text-center"
    >
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          Phase 2 · Core Flow & Concepts
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-stone-100 sm:text-5xl">
          Bonsai Aperture
        </h1>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-stone-400 sm:text-base">
          Navigate serene terraces, match color-coded barriers, activate
          checkpoints, and frame every photography station.
        </p>
      </div>

      <ApertureRing aperture={60} focus={95} reducedMotion={reducedMotion} />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onStart} icon={<Play className="h-4 w-4" />}>
          Start Game
        </Button>
        <Button
          variant="secondary"
          onClick={onOpenLevels}
          icon={<Layers className="h-4 w-4" />}
        >
          Levels
        </Button>
        <Button
          variant="secondary"
          onClick={onOpenInstructions}
          icon={<BookOpen className="h-4 w-4" />}
        >
          Instructions
        </Button>
        <Button
          variant="ghost"
          onClick={onOpenSettings}
          icon={<Settings className="h-4 w-4" />}
        >
          Settings
        </Button>
      </div>
    </motion.section>
  );
}
