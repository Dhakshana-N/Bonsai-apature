import { motion } from 'framer-motion';
import { Home, RotateCcw, ShieldAlert } from 'lucide-react';
import { Button } from '../components';

interface GameOverScreenProps {
  score: number;
  reducedMotion: boolean;
  onRetry: () => void;
  onHome: () => void;
}

export function GameOverScreen({
  score,
  reducedMotion,
  onRetry,
  onHome,
}: GameOverScreenProps) {
  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/15 text-rose-300">
        <ShieldAlert className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-rose-300">
          Out of Focus
        </p>
        <h2 className="text-3xl font-semibold text-stone-100">Game Over</h2>
        <p className="text-sm text-stone-400">
          Too many mismatched shots. Final score:{' '}
          <span className="font-semibold text-stone-100">{score}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onRetry} icon={<RotateCcw className="h-4 w-4" />}>
          Retry Stage
        </Button>
        <Button
          variant="secondary"
          onClick={onHome}
          icon={<Home className="h-4 w-4" />}
        >
          Back to Title
        </Button>
      </div>
    </motion.section>
  );
}
