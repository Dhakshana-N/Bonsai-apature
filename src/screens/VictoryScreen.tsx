import { motion } from 'framer-motion';
import { Home, RotateCcw, Sparkles, Trophy } from 'lucide-react';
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
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-400/40 bg-amber-500/15 text-amber-300 shadow-[0_0_45px_rgba(245,158,11,0.28)]">
        <Trophy className="h-10 w-10" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          Bonsai Aperture Master
        </div>
        <h2 className="text-4xl font-semibold text-stone-100">
          All Three Terraces Complete
        </h2>
        <p className="mx-auto max-w-md text-sm text-stone-400">
          You traversed Mossy Courtyard, Lantern Bridge, and Moonlit Summit in
          harmony and captured the entire twilight collection.
        </p>
      </div>

      <div className="rounded-xl border border-amber-400/30 bg-stone-900/70 px-6 py-3 text-sm text-stone-300">
        Final Collection Score:{' '}
        <span className="font-semibold text-amber-200">{score}</span>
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
          Main Menu
        </Button>
      </div>
    </motion.section>
  );
}
