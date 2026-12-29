import type { ReactNode } from 'react';
import { Aperture, Home, Settings, Volume2, VolumeX } from 'lucide-react';
import type { ScreenId } from '../game';

interface LayoutProps {
  activeScreen: ScreenId;
  showGrid: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onNavigate: (screen: ScreenId) => void;
  children: ReactNode;
}

export function Layout({
  activeScreen,
  showGrid,
  soundEnabled = true,
  onToggleSound,
  onNavigate,
  children,
}: LayoutProps) {
  return (
    <div
      className={`flex min-h-screen flex-col ${showGrid ? 'aperture-grid' : ''}`}
    >
      <header className="sticky top-0 z-10 border-b border-stone-800/80 bg-stone-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <button
            type="button"
            onClick={() => onNavigate('title')}
            className="flex items-center gap-2.5 text-stone-100 transition-opacity hover:opacity-85 cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Aperture className="h-5 w-5" />
            </div>
            <div className="text-left leading-tight">
              <div className="text-sm font-semibold tracking-wide">
                Bonsai Aperture
              </div>
              <div className="text-[11px] text-stone-400">
                Calm precision framing
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-1.5">
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute audio' : 'Unmute audio'}
                title={soundEnabled ? 'Audio On' : 'Audio Muted'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-300 transition-colors hover:bg-stone-800/70 hover:text-stone-100 cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <VolumeX className="h-4 w-4 text-stone-500" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('title')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeScreen === 'title'
                  ? 'bg-stone-800 text-stone-100'
                  : 'text-stone-400 hover:bg-stone-800/60 hover:text-stone-200'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeScreen === 'settings'
                  ? 'bg-stone-800 text-stone-100'
                  : 'text-stone-400 hover:bg-stone-800/60 hover:text-stone-200'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Settings
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10">
        {children}
      </main>
    </div>
  );
}
