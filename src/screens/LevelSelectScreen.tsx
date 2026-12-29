import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Lock, Play } from 'lucide-react';
import { Button } from '../components';
import { LEVELS } from '../game';

interface LevelSelectScreenProps {
  unlockedLevels: number[];
  completedLevels: number[];
  reducedMotion: boolean;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export function LevelSelectScreen({
  unlockedLevels,
  completedLevels,
  reducedMotion,
  onSelectLevel,
  onBack,
}: LevelSelectScreenProps) {
  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-8"
    >
      <div className="space-y-2 text-center">
        <h2 className="text-3xl font-semibold text-stone-100">
          Select a Garden
        </h2>
        <p className="text-sm text-stone-400">
          Progress through each terrace to complete the collection.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {LEVELS.map((level) => {
          const isUnlocked = unlockedLevels.includes(level.id);
          const isCompleted = completedLevels.includes(level.id);

          return (
            <div
              key={level.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                isUnlocked
                  ? 'border-stone-700/80 bg-stone-900/70'
                  : 'border-stone-800/60 bg-stone-950/50 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
                    Stage {level.id} · {level.difficulty}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : !isUnlocked ? (
                    <Lock className="h-4 w-4 text-stone-500" />
                  ) : null}
                </div>
                <h3 className="mt-2 text-lg font-semibold text-stone-100">
                  {level.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                  {level.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-stone-300">
                  <span className="rounded-md bg-stone-800 px-2 py-0.5">
                    {level.platforms.length} platforms
                  </span>
                  <span className="rounded-md bg-stone-800 px-2 py-0.5">
                    {level.barriers.length} barriers
                  </span>
                  <span className="rounded-md bg-stone-800 px-2 py-0.5">
                    {level.photoStations.length} stations
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <Button
                  className="w-full"
                  variant={isCompleted ? 'secondary' : 'primary'}
                  disabled={!isUnlocked}
                  onClick={() => onSelectLevel(level.id)}
                  icon={<Play className="h-4 w-4" />}
                >
                  {isCompleted ? 'Replay' : isUnlocked ? 'Enter' : 'Locked'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center">
        <Button
          variant="ghost"
          onClick={onBack}
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Title
        </Button>
      </div>
    </motion.section>
  );
}
