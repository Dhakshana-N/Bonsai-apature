import { motion } from 'framer-motion';
import { Home, Moon, RotateCcw } from 'lucide-react';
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
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/40 bg-indigo-500/15 text-indigo-300 shadow-[0_0_32px_rgba(99,102,241,0.2)]">
        <Moon className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-rose-300">
          The Light Has Faded
        </p>
        <h2 className="text-3xl font-semibold text-stone-100">Game Over</h2>
        <p className="mx-auto max-w-sm text-sm text-stone-400">
          Twilight settled before every bonsai was captured. Take another shot
          from your terrace.
        </p>
      </div>

      <div className="rounded-xl border border-stone-800 bg-stone-900/60 px-5 py-2.5 text-sm text-stone-300">
        Final Score:{' '}
        <span className="font-semibold text-stone-100">{score}</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onRetry} icon={<RotateCcw className="h-4 w-4" />}>
          Retry Terrace
        </Button>
        <Button
          variant="secondary"
          onClick={onHome}
          icon={<Home className="h-4 w-4" />}
        >
          Main Menu
        </Button>
      </div>
    </motion.section>
  );
}
