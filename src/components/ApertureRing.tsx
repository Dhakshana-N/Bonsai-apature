import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

interface ApertureRingProps {
  aperture: number; // 10 - 100
  focus: number; // 0 - 100
  reducedMotion?: boolean;
}

export function ApertureRing({
  aperture,
  focus,
  reducedMotion = false,
}: ApertureRingProps) {
  const scale = 0.45 + (aperture / 100) * 0.55;
  const ringOpacity = 0.35 + (focus / 100) * 0.65;

  return (
    <div className="relative flex h-64 w-64 items-center justify-center">
      {/* Outer frame */}
      <div className="absolute inset-0 rounded-full border border-stone-700/80 bg-stone-900/50 shadow-inner" />

      {/* Animated aperture ring */}
      <motion.div
        animate={{
          scale,
          rotate: reducedMotion ? 0 : aperture * 1.8,
        }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 180, damping: 20 }
        }
        className="absolute inset-4 rounded-full border-2 border-emerald-400/70 shadow-[0_0_40px_rgba(16,185,129,0.2)]"
        style={{ opacity: ringOpacity }}
      />

      {/* Inner reticle */}
      <motion.div
        animate={{ scale: scale * 0.72 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 200, damping: 22 }
        }
        className="flex h-32 w-32 items-center justify-center rounded-full border border-dashed border-amber-300/40 bg-emerald-500/10 backdrop-blur-sm"
      >
        <Leaf className="h-10 w-10 text-emerald-300" />
      </motion.div>
    </div>
  );
}
