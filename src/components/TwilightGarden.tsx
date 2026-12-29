import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface TwilightGardenProps {
  cameraX: number; // 0 to 100 tracking the player horizontally
  reducedMotion?: boolean;
}

export function TwilightGarden({
  cameraX,
  reducedMotion = false,
}: TwilightGardenProps) {
  // Subtle normalized parallax offset (-1 to +1)
  const parallax = (cameraX - 50) / 50;

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 7) % 96}%`,
        top: `${(i * 23 + 11) % 72}%`,
        size: i % 3 === 0 ? 5 : 3.5,
        duration: 5 + (i % 5) * 1.4,
        delay: (i % 6) * 0.6,
        isFirefly: i % 2 === 0,
      })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Rich twilight dusk sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-purple-950/90 to-amber-900/55" />

      {/* Soft horizon dusk glow & moon */}
      <div
        className="absolute right-[18%] top-[14%] h-16 w-16 rounded-full bg-amber-100/85 shadow-[0_0_55px_rgba(253,230,138,0.45)] transition-transform duration-300"
        style={{
          transform: reducedMotion
            ? undefined
            : `translateX(${parallax * -6}px)`,
        }}
      />

      {/* Far mountain ridge silhouette */}
      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-[-6%] h-52 w-[112%] text-indigo-950/75 transition-transform duration-300"
        fill="currentColor"
        style={{
          transform: reducedMotion
            ? undefined
            : `translateX(${parallax * -10}px)`,
        }}
      >
        <path d="M0,180 L140,120 L260,155 L420,85 L590,145 L760,92 L920,138 L1080,80 L1200,140 L1200,260 L0,260 Z" />
      </svg>

      {/* Near mountain ridge + Pagoda silhouette */}
      <div
        className="absolute bottom-0 left-[-8%] h-44 w-[116%] transition-transform duration-300"
        style={{
          transform: reducedMotion
            ? undefined
            : `translateX(${parallax * -20}px)`,
        }}
      >
        {/* Japanese Pagoda Silhouette */}
        <svg
          viewBox="0 0 120 140"
          className="absolute right-[22%] bottom-16 h-28 w-24 text-stone-950/90"
          fill="currentColor"
        >
          {/* Spire */}
          <rect x="58" y="6" width="4" height="22" />
          {/* Top roof */}
          <path d="M36,34 Q60,22 84,34 L76,40 H44 Z" />
          <rect x="48" y="40" width="24" height="14" />
          {/* Middle roof */}
          <path d="M26,60 Q60,46 94,60 L84,68 H36 Z" />
          <rect x="42" y="68" width="36" height="18" />
          {/* Lower roof */}
          <path d="M16,92 Q60,76 104,92 L92,102 H28 Z" />
          {/* Base */}
          <rect x="34" y="102" width="52" height="32" />
          {/* Warm glowing lantern window */}
          <rect
            x="55"
            y="73"
            width="10"
            height="8"
            rx="1.5"
            className="fill-amber-300/80"
          />
          <rect
            x="56"
            y="44"
            width="8"
            height="6"
            rx="1"
            className="fill-amber-300/70"
          />
        </svg>

        {/* Near dark ridge */}
        <svg
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-32 w-full text-stone-950/90"
          fill="currentColor"
        >
          <path d="M0,150 Q160,95 340,140 T700,120 T1020,105 L1200,135 L1200,220 L0,220 Z" />
        </svg>
      </div>

      {/* Drifting sakura petals & warm fireflies */}
      {!reducedMotion &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            animate={
              p.isFirefly
                ? {
                    y: [0, -14, 0],
                    x: [0, 8, -4, 0],
                    opacity: [0.25, 0.95, 0.25],
                  }
                : {
                    y: [0, 48],
                    x: [0, 26],
                    rotate: [0, 180],
                    opacity: [0, 0.8, 0],
                  }
            }
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute rounded-full ${
              p.isFirefly
                ? 'bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.85)]'
                : 'bg-pink-200/80'
            }`}
          />
        ))}
    </div>
  );
}
