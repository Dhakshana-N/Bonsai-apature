import { motion } from 'framer-motion';
import { Home, RotateCcw, Trophy } from 'lucide-react';
import { Button } from '../components';

interface VictoryScreenProps {
  score: number;
  reducedMotion: boolean;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function VictoryScreen({
  score,
  reducedMotion,
  onPlayAgain,
  onHome,
}: VictoryScreenProps) {
  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-400/40 bg-amber-500/15 text-amber-300 shadow-[0_0_40px_rgba(245,158,11,0.2)]">
        <Trophy className="h-10 w-10" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-amber-300">
          Collection Complete
        </p>
        <h2 className="text-4xl font-semibold text-stone-100">
          Final Victory
        </h2>
        <p className="mx-auto max-w-md text-sm text-stone-400">
          Every Bonsai garden has been framed and captured in harmony. Final
          score:{' '}
          <span className="font-semibold text-stone-100">{score}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onPlayAgain} icon={<RotateCcw className="h-4 w-4" />}>
          Play Again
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
