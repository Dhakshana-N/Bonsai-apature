import { ArrowLeft, ArrowRight, ArrowUp, Camera } from 'lucide-react';

interface TouchControlsProps {
  disabled?: boolean;
  canOpenCamera: boolean;
  onMoveLeftChange: (active: boolean) => void;
  onMoveRightChange: (active: boolean) => void;
  onJumpChange: (active: boolean) => void;
  onOpenCamera: () => void;
}

export function TouchControls({
  disabled = false,
  canOpenCamera,
  onMoveLeftChange,
  onMoveRightChange,
  onJumpChange,
  onOpenCamera,
}: TouchControlsProps) {
  const btnBase =
    'flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-stone-700/80 bg-stone-900/85 text-stone-100 shadow-lg backdrop-blur-md transition-colors active:scale-95 active:bg-emerald-500/30 active:border-emerald-400/70 disabled:opacity-40';

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-stone-800/80 bg-stone-950/60 px-4 py-3 backdrop-blur-sm">
      {/* Movement pad */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled}
          aria-label="Move Left"
          className={btnBase}
          onPointerDown={() => onMoveLeftChange(true)}
          onPointerUp={() => onMoveLeftChange(false)}
          onPointerLeave={() => onMoveLeftChange(false)}
          onPointerCancel={() => onMoveLeftChange(false)}
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label="Move Right"
          className={btnBase}
          onPointerDown={() => onMoveRightChange(true)}
          onPointerUp={() => onMoveRightChange(false)}
          onPointerLeave={() => onMoveRightChange(false)}
          onPointerCancel={() => onMoveRightChange(false)}
        >
          <ArrowRight className="h-6 w-6" />
        </button>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled || !canOpenCamera}
          aria-label="Open Camera Viewfinder"
          onClick={onOpenCamera}
          className="flex h-14 touch-none select-none items-center gap-2 rounded-2xl border border-sky-400/60 bg-sky-500/20 px-4 text-xs font-semibold text-sky-200 shadow-lg backdrop-blur-md transition-colors active:scale-95 active:bg-sky-500/35 disabled:opacity-40"
        >
          <Camera className="h-5 w-5" />
          <span>Camera</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label="Jump"
          className="flex h-14 w-16 touch-none select-none items-center justify-center rounded-2xl border border-emerald-400/70 bg-emerald-500/25 text-emerald-200 shadow-lg backdrop-blur-md transition-colors active:scale-95 active:bg-emerald-500/40 disabled:opacity-40"
          onPointerDown={() => onJumpChange(true)}
          onPointerUp={() => onJumpChange(false)}
          onPointerLeave={() => onJumpChange(false)}
          onPointerCancel={() => onJumpChange(false)}
        >
          <ArrowUp className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
