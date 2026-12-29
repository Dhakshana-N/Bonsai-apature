import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Flag,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../components';

interface InstructionsScreenProps {
  reducedMotion: boolean;
  onBack: () => void;
  onStartLevels: () => void;
}

const CONCEPTS = [
  {
    icon: <Layers className="h-5 w-5 text-stone-200" />,
    title: 'Platforms',
    description:
      'Terraced surfaces (solid, elevated, and fragile) that define the elevation and layout of each Bonsai garden.',
  },
  {
    icon: <Flag className="h-5 w-5 text-emerald-300" />,
    title: 'Checkpoints',
    description:
      'Lantern markers placed along the route. Click a checkpoint to save your active focus point.',
  },
  {
    icon: <ShieldAlert className="h-5 w-5 text-amber-300" />,
    title: 'Color-Coded Barriers',
    description:
      'Emerald, Amber, Sky, and Rose gates block progress until your active aperture filter matches their color.',
  },
  {
    icon: <Camera className="h-5 w-5 text-sky-300" />,
    title: 'Photography Stations',
    description:
      'Select the matching filter color and click a station to capture it. Mismatched shots cost a mistake.',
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
        <h2 className="text-3xl font-semibold text-stone-100">How to Play</h2>
        <p className="text-sm text-stone-400">
          Core elements that shape every stage in Bonsai Aperture.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {CONCEPTS.map((item) => (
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
