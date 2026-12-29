import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components';
import { getLevelById } from '../game';

interface LevelCompleteScreenProps {
  levelId: number;
  score: number;
  capturedCount?: number;
  totalStations?: number;
  perfectShots?: number;
  timeBonus?: number;
  reducedMotion: boolean;
  onNextLevel: () => void;
  onOpenLevels: () => void;
}

export function LevelCompleteScreen({
  levelId,
  score,
  capturedCount,
  totalStations,
  perfectShots = 1,
  timeBonus = 150,
  reducedMotion,
  onNextLevel,
  onOpenLevels,
}: LevelCompleteScreenProps) {
  const level = getLevelById(levelId);
  const total = totalStations ?? level.photoStations.length;
  const captured = capturedCount ?? total;

  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_32px_rgba(16,185,129,0.2)]">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-emerald-300">
          Stage {level.id} Complete
        </p>
        <h2 className="text-3xl font-semibold text-stone-100">{level.name}</h2>
        <p className="text-sm text-stone-400">
          Every silhouette on this terrace has been framed and captured.
        </p>
      </div>

      {/* End-of-level summary breakdown */}
      <div className="grid w-full max-w-md grid-cols-3 gap-3">
        <SummaryCard
          icon={<Camera className="h-4 w-4 text-emerald-300" />}
          label="Captured"
          value={`${captured}/${total}`}
        />
        <SummaryCard
          icon={<Sparkles className="h-4 w-4 text-amber-300" />}
          label="Perfect"
          value={perfectShots.toString()}
        />
        <SummaryCard
          icon={<Clock className="h-4 w-4 text-sky-300" />}
          label="Time Bonus"
          value={`+${timeBonus}`}
        />
      </div>

      <div className="rounded-xl border border-stone-800 bg-stone-900/60 px-5 py-2.5 text-sm text-stone-300">
        Total Score:{' '}
        <span className="font-semibold text-stone-100">{score}</span>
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

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-stone-800 bg-stone-900/70 px-3 py-3">
      {icon}
      <div className="text-[11px] text-stone-400">{label}</div>
      <div className="text-base font-semibold text-stone-100">{value}</div>
    </div>
  );
}
