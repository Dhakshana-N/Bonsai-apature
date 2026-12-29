import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { Button } from '../components';
import { getLevelById } from '../game';

interface LevelCompleteScreenProps {
  levelId: number;
  score: number;
  reducedMotion: boolean;
  onNextLevel: () => void;
  onOpenLevels: () => void;
}

export function LevelCompleteScreen({
  levelId,
  score,
  reducedMotion,
  onNextLevel,
  onOpenLevels,
}: LevelCompleteScreenProps) {
  const level = getLevelById(levelId);

  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-emerald-300">
          Stage {level.id} Complete
        </p>
        <h2 className="text-3xl font-semibold text-stone-100">{level.name}</h2>
        <p className="text-sm text-stone-400">
          All photography stations captured. Total score:{' '}
          <span className="font-semibold text-stone-100">{score}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={onNextLevel}
          icon={<ArrowRight className="h-4 w-4" />}
        >
          Next Stage
        </Button>
        <Button
          variant="secondary"
          onClick={onOpenLevels}
          icon={<Layers className="h-4 w-4" />}
        >
          Level Select
        </Button>
      </div>
    </motion.section>
  );
}
