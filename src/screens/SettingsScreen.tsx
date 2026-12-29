import { motion } from 'framer-motion';
import { ArrowLeft, Grid3X3, Volume2, Zap } from 'lucide-react';
import { Button } from '../components';
import type { GameSettings } from '../game';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onBack: () => void;
}

export function SettingsScreen({
  settings,
  onUpdate,
  onBack,
}: SettingsScreenProps) {
  return (
    <motion.section
      initial={settings.reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={settings.reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6"
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold text-stone-100">Preferences</h2>
        <p className="text-sm text-stone-400">
          Customize the visual feel and feedback for Bonsai Aperture.
        </p>
      </div>

      <div className="divide-y divide-stone-800/80 overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/60 backdrop-blur-sm">
        <ToggleRow
          icon={<Volume2 className="h-4 w-4 text-emerald-400" />}
          title="Sound effects"
          description="Enable subtle audio cues during interactions."
          checked={settings.soundEnabled}
          onChange={(checked) => onUpdate({ soundEnabled: checked })}
        />
        <ToggleRow
          icon={<Zap className="h-4 w-4 text-amber-300" />}
          title="Reduced motion"
          description="Minimize spring and transition animations."
          checked={settings.reducedMotion}
          onChange={(checked) => onUpdate({ reducedMotion: checked })}
        />
        <ToggleRow
          icon={<Grid3X3 className="h-4 w-4 text-sky-300" />}
          title="Background grid"
          description="Show a subtle framing grid behind screens."
          checked={settings.showGrid}
          onChange={(checked) => onUpdate({ showGrid: checked })}
        />
      </div>

      <div>
        <Button
          variant="secondary"
          onClick={onBack}
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Home
        </Button>
      </div>
    </motion.section>
  );
}

interface ToggleRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
}: ToggleRowProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 hover:bg-stone-800/30">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-stone-800/80">
          {icon}
        </div>
        <div>
          <div className="text-sm font-medium text-stone-100">{title}</div>
          <div className="text-xs text-stone-400">{description}</div>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-emerald-500' : 'bg-stone-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}
