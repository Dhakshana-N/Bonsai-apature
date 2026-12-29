import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  Flag,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import {
  Button,
  CameraViewfinder,
  GameHud,
  TouchControls,
  TwilightGarden,
} from '../components';
import {
  BARRIER_COLORS,
  GAME_LIMITS,
  LIGHT_BARRIER_STYLES,
  createMovingPlatforms,
  createPlayerAtCheckpoint,
  getLevelById,
  getTimedBarrierState,
  soundEngine,
  stepMovingPlatforms,
  stepPlayerPhysics,
  type BarrierColor,
  type GameState,
  type InputState,
  type MovingPlatformState,
  type PlayerState,
  type TimedBarrierState,
} from '../game';

interface GameScreenProps {
  state: GameState;
  reducedMotion: boolean;
  onAdjustAperture: (delta: number) => void;
  onSelectColor: (color: BarrierColor) => void;
  onActivateCheckpoint: (id: string) => void;
  onCaptureStation: (id: string) => void;
  onTogglePause: () => void;
  onRestartLevel: () => void;
  onExitToLevels: () => void;
  onTimeUp: () => void;
}

const FILTER_OPTIONS: BarrierColor[] = ['emerald', 'amber', 'sky', 'rose'];
const CAMERA_INTERACT_RADIUS = 16;

export function GameScreen({
  state,
  reducedMotion,
  onAdjustAperture,
  onSelectColor,
  onActivateCheckpoint,
  onCaptureStation,
  onTogglePause,
  onRestartLevel,
  onExitToLevels,
  onTimeUp,
}: GameScreenProps) {
  const level = getLevelById(state.levelId);
  const isPaused = state.status === 'paused';
  const capturedCount = state.photoStations.filter((s) => s.captured).length;
  const levelDurationSec = 75 + level.id * 15;
  const [timeLeftSec, setTimeLeftSec] = useState(levelDurationSec);
  const timeLeftRef = useRef(levelDurationSec);

  const [movingPlatforms, setMovingPlatforms] = useState<MovingPlatformState[]>(
    () => createMovingPlatforms(state.platforms),
  );
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [bursts, setBursts] = useState<
    Array<{ id: number; x: number; y: number; color: 'emerald' | 'amber' }>
  >([]);
  const triggerShake = () => {
    if (!reducedMotion) setShakeKey((k) => k + 1);
  };
  const spawnBurst = (x: number, y: number, color: 'emerald' | 'amber') => {
    if (reducedMotion) return;
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id, x, y, color }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 750);
  };
  const activeStation = state.photoStations.find(
    (s) => s.id === activeStationId && !s.captured,
  );
  const [player, setPlayer] = useState<PlayerState>(() =>
    createPlayerAtCheckpoint(state.checkpoints[0]),
  );
  const [barrierStates, setBarrierStates] = useState<TimedBarrierState[]>(() =>
    state.barriers.map((_, idx) => getTimedBarrierState(0, idx * 2.1)),
  );
  const lastBarrierColorsRef = useRef<string[]>(
    barrierStates.map((b) => b.color),
  );

  const inputRef = useRef<InputState>({
    left: false,
    right: false,
    jump: false,
    sprint: false,
  });
  const jumpJustPressedRef = useRef(false);
  const platformsRef = useRef<MovingPlatformState[]>(movingPlatforms);
  const playerRef = useRef<PlayerState>(player);
  const stateRef = useRef<GameState>(state);

  stateRef.current = state;

  // Reset physics and twilight timer when switching levels
  useEffect(() => {
    const freshPlatforms = createMovingPlatforms(state.platforms);
    const activeCp =
      state.checkpoints.find((c) => c.id === state.activeCheckpointId) ??
      state.checkpoints[0];
    const freshPlayer = createPlayerAtCheckpoint(activeCp);
    platformsRef.current = freshPlatforms;
    playerRef.current = freshPlayer;
    setMovingPlatforms(freshPlatforms);
    setPlayer(freshPlayer);
    const duration = 75 + state.levelId * 15;
    timeLeftRef.current = duration;
    setTimeLeftSec(duration);
  }, [state.levelId]);

  const getNearbyStation = () => {
    const currentState = stateRef.current;
    const px = playerRef.current.x + playerRef.current.width / 2;
    const py = playerRef.current.y + playerRef.current.height / 2;
    return currentState.photoStations
      .filter((s) => !s.captured)
      .map((s) => ({
        station: s,
        dist: Math.hypot(s.x - px, s.y - py),
      }))
      .filter((entry) => entry.dist <= CAMERA_INTERACT_RADIUS)
      .sort((a, b) => a.dist - b.dist)[0]?.station;
  };

  const nearbyStation = state.photoStations
    .filter((s) => !s.captured)
    .find(
      (s) =>
        Math.hypot(
          s.x - (player.x + player.width / 2),
          s.y - (player.y + player.height / 2),
        ) <= CAMERA_INTERACT_RADIUS,
    );

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        inputRef.current.sprint = true;
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (activeStationId) {
          setActiveStationId(null);
        } else {
          onTogglePause();
        }
        return;
      }
      if (e.code === 'KeyE' || e.code === 'Enter') {
        if (activeStationId || isPaused) return;
        const stationInRange = getNearbyStation();
        if (stationInRange) {
          setActiveStationId(stationInRange.id);
        }
        return;
      }
      if (
        e.code === 'Space' ||
        e.code === 'ArrowUp' ||
        e.code === 'KeyW'
      ) {
        if (!inputRef.current.jump) {
          jumpJustPressedRef.current = true;
        }
        inputRef.current.jump = true;
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        inputRef.current.sprint = false;
      }
      if (
        e.code === 'Space' ||
        e.code === 'ArrowUp' ||
        e.code === 'KeyW'
      ) {
        inputRef.current.jump = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main physics loop
  useEffect(() => {
    if (isPaused) return;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsedSec += dt;

      // Update fading twilight countdown timer
      const nextTime = Math.max(0, timeLeftRef.current - dt);
      timeLeftRef.current = nextTime;
      setTimeLeftSec(nextTime);
      if (nextTime === 0) {
        onTimeUp();
        return;
      }

      const currentState = stateRef.current;
      const activeCheckpoint =
        currentState.checkpoints.find(
          (c) => c.id === currentState.activeCheckpointId,
        ) ?? currentState.checkpoints[0];

      const nextPlatforms = stepMovingPlatforms(
        platformsRef.current,
        elapsedSec,
      );
      const jumpJustPressed = jumpJustPressedRef.current;
      jumpJustPressedRef.current = false;

      const currentBarrierStates = currentState.barriers.map((_, idx) =>
        getTimedBarrierState(elapsedSec, idx * 2.1),
      );
      currentBarrierStates.forEach((bs, idx) => {
        if (
          lastBarrierColorsRef.current[idx] &&
          lastBarrierColorsRef.current[idx] !== bs.color
        ) {
          soundEngine.play('barrierShift');
        }
        lastBarrierColorsRef.current[idx] = bs.color;
      });
      setBarrierStates(currentBarrierStates);

      // Timed barrier rule: Cyan allows the player through; Amber/Red block unless unlocked
      const effectiveBarriers = currentState.barriers.map((barrier, idx) => {
        const bs = currentBarrierStates[idx];
        const passable = bs ? bs.color === 'cyan' : barrier.unlocked;
        return {
          ...barrier,
          unlocked: barrier.unlocked || passable,
        };
      });

      const { player: nextPlayer, events } = stepPlayerPhysics(
        playerRef.current,
        inputRef.current,
        nextPlatforms,
        effectiveBarriers,
        activeCheckpoint,
        dt,
        jumpJustPressed,
      );

      if (events.jumped) soundEngine.play('jump');
      if (events.landed) {
        soundEngine.play('land');
        triggerShake();
      }
      if (events.stepped) soundEngine.play('footstep');
      if (events.respawned) soundEngine.play('checkpoint');

      platformsRef.current = nextPlatforms;
      playerRef.current = nextPlayer;
      setMovingPlatforms(nextPlatforms);
      setPlayer(nextPlayer);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, state.levelId]);

  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="relative flex flex-1 flex-col gap-5"
    >
      {/* On-Screen Heads-Up Display */}
      <GameHud
        levelId={level.id}
        levelName={level.name}
        difficulty={level.difficulty}
        capturedCount={capturedCount}
        totalStations={state.photoStations.length}
        score={state.score}
        mistakesLeft={state.mistakesLeft}
        timeLeftSec={timeLeftSec}
        totalTimeSec={levelDurationSec}
        animState={player.animState}
        isPaused={isPaused}
        onTogglePause={onTogglePause}
        onRestart={onRestartLevel}
      />

      {/* Stage Viewport with subtle screen shake on heavy landings & shutter snaps */}
      <motion.div
        key={shakeKey}
        initial={shakeKey > 0 ? { x: -4, y: 2 } : false}
        animate={{ x: 0, y: 0 }}
        transition={{ type: 'spring', stiffness: 520, damping: 14 }}
        className="relative h-80 w-full overflow-hidden rounded-3xl border border-stone-800 shadow-inner sm:h-96"
      >
        {/* Celebratory particle bursts for checkpoints & perfect captures */}
        {bursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              return (
                <motion.span
                  key={angle}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos(rad) * 34,
                    y: Math.sin(rad) * 34,
                    opacity: 0,
                    scale: 0.4,
                  }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className={`absolute h-2 w-2 rounded-full ${
                    burst.color === 'amber'
                      ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]'
                      : 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]'
                  }`}
                />
              );
            })}
          </div>
        ))}
        {/* Atmospheric twilight Japanese garden background with smooth player-following parallax */}
        <TwilightGarden
          cameraX={player.x + player.width / 2}
          reducedMotion={reducedMotion}
        />

        {/* Platforms (grass, wood, stone, pergola surfaces with rich material styling) */}
        {movingPlatforms.map((platform) => {
          const isGrass = platform.surface === 'grass';
          const isWood = platform.surface === 'wood';
          const isPergola = platform.surface === 'pergola';

          const surfaceClass = isGrass
            ? 'border-emerald-300/70 bg-gradient-to-b from-emerald-500 via-emerald-700 to-amber-950 shadow-[0_4px_14px_rgba(16,185,129,0.22)]'
            : isWood
              ? 'border-amber-400/70 bg-gradient-to-b from-amber-600 via-amber-800 to-stone-950 shadow-[0_4px_14px_rgba(245,158,11,0.2)]'
              : isPergola
                ? 'border-teal-300/80 bg-gradient-to-b from-teal-500/80 via-teal-800 to-stone-950 shadow-[0_0_20px_rgba(45,212,191,0.3)]'
                : 'border-stone-400/70 bg-gradient-to-b from-stone-400 via-stone-600 to-stone-900 shadow-[0_4px_14px_rgba(0,0,0,0.45)]';

          return (
            <div
              key={platform.id}
              style={{
                left: `${platform.x}%`,
                top: `${platform.y}%`,
                width: `${platform.width}%`,
                height: '3.8%',
              }}
              className={`absolute overflow-hidden rounded-lg border ${surfaceClass} ${
                platform.kind === 'fragile' ? 'border-dashed opacity-90' : ''
              }`}
              title={`${platform.surface ?? platform.kind} ${platform.kind === 'elevated' ? '(moving terrace)' : 'platform'}`}
            >
              {/* Material surface detail */}
              {isGrass && (
                <div className="h-1 w-full bg-emerald-200/70" />
              )}
              {isWood && (
                <div className="flex h-full w-full justify-evenly opacity-45">
                  <span className="h-full w-px bg-stone-950" />
                  <span className="h-full w-px bg-stone-950" />
                  <span className="h-full w-px bg-stone-950" />
                </div>
              )}
              {isPergola && (
                <div className="flex h-full w-full items-center justify-between px-1.5 opacity-80">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-200" />
                  <span className="h-0.5 flex-1 mx-1 bg-teal-200/40" />
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-200" />
                </div>
              )}
            </div>
          );
        })}

        {/* Animated Garden Photographer Character */}
        <div
          style={{
            left: `${player.x}%`,
            top: `${player.y}%`,
            width: `${player.width}%`,
            height: `${player.height}%`,
          }}
          className={`absolute z-10 flex origin-bottom items-end justify-center transition-transform duration-100 ${
            player.facing === 'left' ? '-scale-x-100' : ''
          } ${
            player.animState === 'jump'
              ? 'scale-x-90 scale-y-115'
              : player.animState === 'fall'
                ? 'scale-x-95 scale-y-108'
                : player.animState === 'land'
                  ? 'scale-x-125 scale-y-75'
                  : player.animState === 'run'
                    ? 'skew-x-[-10deg]'
                    : player.animState === 'walk'
                      ? 'skew-x-[-4deg]'
                      : ''
          }`}
          title={`Photographer · ${player.animState}`}
        >
          <svg
            viewBox="0 0 36 52"
            className="h-full w-full overflow-visible drop-shadow-[0_0_12px_rgba(52,211,153,0.45)]"
          >
            {/* Wide garden hat */}
            <ellipse cx="18" cy="11" rx="15" ry="4" fill="#d6d3d1" />
            <path d="M9 11 Q18 1 27 11 Z" fill="#a8a29e" />
            {/* Head */}
            <circle cx="18" cy="17" r="6" fill="#fde68a" />
            {/* Tunic / coat */}
            <path
              d="M9 24 Q18 22 27 24 L29 42 H7 Z"
              fill={
                player.animState === 'jump'
                  ? '#38bdf8'
                  : player.animState === 'fall'
                    ? '#fbbf24'
                    : '#10b981'
              }
            />
            {/* Scarf accent */}
            <rect x="11" y="23" width="14" height="3.5" rx="1.5" fill="#fb7185" />
            {/* Mini camera on chest */}
            <rect x="18" y="29" width="9" height="6.5" rx="1.5" fill="#1c1917" />
            <circle cx="22.5" cy="32.2" r="2" fill="#67e8f9" />
            {/* Boots */}
            <rect x="10" y="42" width="5" height="8" rx="2" fill="#292524" />
            <rect x="21" y="42" width="5" height="8" rx="2" fill="#292524" />
          </svg>
        </div>

        {/* Timed Colour-Coded Light Barriers (Cyan -> Amber -> Red) */}
        {state.barriers.map((barrier, idx) => {
          const timed =
            barrierStates[idx] ?? getTimedBarrierState(0, idx * 2.1);
          const style = LIGHT_BARRIER_STYLES[timed.color];
          const isOpen = barrier.unlocked || timed.color === 'cyan';
          return (
            <div
              key={barrier.id}
              style={{
                left: `${barrier.x}%`,
                top: `${barrier.y}%`,
                height: `${barrier.height}%`,
              }}
              className={`absolute flex w-3 -translate-x-1/2 flex-col items-center justify-start rounded-full border transition-all duration-300 ${
                isOpen
                  ? `${style.bar} opacity-45`
                  : `${style.bar} ${style.glow} opacity-100`
              } ${timed.isWarning ? 'animate-pulse' : ''}`}
              title={`${barrier.label} · ${style.name} (${isOpen ? 'Open' : 'Blocked'})`}
            >
              <span
                className={`-mt-7 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${style.badge}`}
              >
                {isOpen ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : (
                  <Shield className="h-3 w-3" />
                )}
                {style.name}
                {timed.isWarning ? ` → ${LIGHT_BARRIER_STYLES[timed.nextColor].name}` : ''}
              </span>
              {/* Subtle countdown fill showing time until next color switch */}
              <div className="mt-1 h-full w-1 overflow-hidden rounded-full bg-stone-950/60">
                <div
                  style={{ height: `${Math.round((1 - timed.progress) * 100)}%` }}
                  className={`w-full rounded-full transition-all duration-100 ${style.dot}`}
                />
              </div>
            </div>
          );
        })}

        {/* Checkpoints */}
        {state.checkpoints.map((cp) => {
          const isActive = state.activeCheckpointId === cp.id;
          return (
            <button
              key={cp.id}
              type="button"
              disabled={isPaused}
              onClick={() => {
                spawnBurst(cp.x, cp.y, 'emerald');
                onActivateCheckpoint(cp.id);
              }}
              style={{ left: `${cp.x}%`, top: `${cp.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-transform hover:scale-105 cursor-pointer ${
                cp.activated
                  ? isActive
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400/30'
                    : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-stone-600 bg-stone-800/90 text-stone-300 hover:border-stone-400'
              }`}
            >
              <Flag className="h-3 w-3" />
              {cp.label}
            </button>
          );
        })}

        {/* Photography Stations */}
        {state.photoStations.map((station) => {
          const style = BARRIER_COLORS[station.color];
          return (
            <button
              key={station.id}
              type="button"
              disabled={isPaused || station.captured}
              onClick={() => setActiveStationId(station.id)}
              style={{ left: `${station.x}%`, top: `${station.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-lg transition-all cursor-pointer ${
                station.captured
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 opacity-75'
                  : `${style.border} ${style.bg} ${style.text} hover:scale-105`
              }`}
            >
              {station.captured ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              <span>{station.subject}</span>
            </button>
          );
        })}

        {/* Controls hint */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-stone-950/70 px-2.5 py-1 text-[10px] text-stone-400">
          Move: <span className="text-stone-200">A/D</span> · Run:{' '}
          <span className="text-stone-200">Shift</span> · Jump:{' '}
          <span className="text-stone-200">W/Space</span> · Camera:{' '}
          <span className="text-stone-200">E</span> · Pause:{' '}
          <span className="text-stone-200">P/Esc</span>
        </div>

        {/* Pause Menu Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-stone-950/80 backdrop-blur-sm">
            <h3 className="text-2xl font-semibold text-stone-100">Paused</h3>
            <p className="text-xs text-stone-400">
              Take a breath. Your checkpoint is saved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                onClick={onTogglePause}
                icon={<Play className="h-4 w-4" />}
              >
                Resume
              </Button>
              <Button
                variant="secondary"
                onClick={onRestartLevel}
                icon={<RotateCcw className="h-4 w-4" />}
              >
                Restart Stage
              </Button>
              <Button variant="ghost" onClick={onExitToLevels}>
                Main Menu
              </Button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Responsive Mobile Touch Controls */}
      <TouchControls
        disabled={isPaused || Boolean(activeStation)}
        canOpenCamera={Boolean(nearbyStation)}
        onMoveLeftChange={(active) => {
          inputRef.current.left = active;
        }}
        onMoveRightChange={(active) => {
          inputRef.current.right = active;
        }}
        onJumpChange={(active) => {
          if (active && !inputRef.current.jump) {
            jumpJustPressedRef.current = true;
          }
          inputRef.current.jump = active;
        }}
        onOpenCamera={() => {
          const stationInRange = getNearbyStation();
          if (stationInRange) setActiveStationId(stationInRange.id);
        }}
      />

      {/* Controls Bar */}
      {activeStation && (
        <CameraViewfinder
          station={activeStation}
          initialAperture={state.aperture}
          onCapture={(_, isPerfect) => {
            triggerShake();
            if (isPerfect) {
              spawnBurst(activeStation.x, activeStation.y, 'amber');
            }
            onCaptureStation(activeStation.id);
            setActiveStationId(null);
          }}
          onClose={() => setActiveStationId(null)}
        />
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {/* Aperture Filter Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-800 bg-stone-900/60 px-4 py-3">
          <span className="text-xs font-medium text-stone-400">
            Active Filter
          </span>
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((color) => {
              const style = BARRIER_COLORS[color];
              const active = state.activeColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  disabled={isPaused}
                  onClick={() => onSelectColor(color)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? `${style.border} ${style.bg} ${style.text} ring-2 ring-white/20`
                      : 'border-stone-700 bg-stone-800/60 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  {style.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Aperture Width Control */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 px-4 py-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-stone-400">
              Aperture
            </div>
            <div className="text-sm font-semibold text-stone-100">
              f/{(state.aperture / 10).toFixed(1)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              disabled={isPaused}
              onClick={() => onAdjustAperture(-GAME_LIMITS.apertureStep)}
              icon={<Minus className="h-3.5 w-3.5" />}
            >
              Narrow
            </Button>
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              disabled={isPaused}
              onClick={() => onAdjustAperture(GAME_LIMITS.apertureStep)}
              icon={<Plus className="h-3.5 w-3.5" />}
            >
              Widen
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
