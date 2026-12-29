export type SoundEffectId =
  | 'jump'
  | 'land'
  | 'footstep'
  | 'checkpoint'
  | 'barrierShift'
  | 'irisClick'
  | 'shutterSnap'
  | 'perfectChime'
  | 'levelComplete';

export interface SoundEffectMeta {
  id: SoundEffectId;
  label: string;
  description: string;
}

export const SOUND_EFFECTS: SoundEffectMeta[] = [
  { id: 'jump', label: 'Jump', description: 'Crisp upward whoosh' },
  { id: 'land', label: 'Land', description: 'Soft low-end thud' },
  { id: 'footstep', label: 'Footstep', description: 'Light pebble tap' },
  {
    id: 'checkpoint',
    label: 'Checkpoint',
    description: 'Warm rising lantern bell',
  },
  {
    id: 'barrierShift',
    label: 'Barrier Shift',
    description: 'Harmonic filter sweep',
  },
  {
    id: 'irisClick',
    label: 'Iris Click',
    description: 'Mechanical aperture tick',
  },
  {
    id: 'shutterSnap',
    label: 'Shutter Snap',
    description: 'Sharp dual-curtain snap',
  },
  {
    id: 'perfectChime',
    label: 'Perfect Chime',
    description: 'Sparkling major triad',
  },
  {
    id: 'levelComplete',
    label: 'Level Complete',
    description: 'Ascending completion arpeggio',
  },
];

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playNoiseBurst(
  ctx: AudioContext,
  duration: number,
  frequency: number,
  q: number,
  gainPeak: number,
  offset = 0,
) {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * duration));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(frequency, ctx.currentTime + offset);
  filter.Q.setValueAtTime(q, ctx.currentTime + offset);

  const gain = ctx.createGain();
  const start = ctx.currentTime + offset;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(start);
  source.stop(start + duration + 0.01);
}

function playTone(
  ctx: AudioContext,
  type: OscillatorType,
  startFreq: number,
  endFreq: number,
  duration: number,
  gainPeak: number,
  offset = 0,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + offset;

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, start);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export class SoundEngine {
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  play(effect: SoundEffectId, force = false) {
    if (!force && !this.enabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (effect) {
      case 'jump':
        playTone(ctx, 'triangle', 190, 460, 0.14, 0.14);
        playNoiseBurst(ctx, 0.08, 1200, 1.2, 0.04);
        break;

      case 'land':
        playTone(ctx, 'sine', 135, 58, 0.11, 0.22);
        playNoiseBurst(ctx, 0.07, 420, 0.8, 0.07);
        break;

      case 'footstep':
        playNoiseBurst(ctx, 0.04, 1500 + Math.random() * 500, 2.2, 0.06);
        playTone(ctx, 'sine', 220 + Math.random() * 40, 140, 0.035, 0.04);
        break;

      case 'checkpoint':
        playTone(ctx, 'sine', 523.25, 523.25, 0.28, 0.14, 0);
        playTone(ctx, 'sine', 783.99, 783.99, 0.36, 0.12, 0.08);
        break;

      case 'barrierShift':
        playTone(ctx, 'sine', 280, 560, 0.18, 0.1, 0);
        playTone(ctx, 'triangle', 420, 210, 0.18, 0.08, 0.02);
        break;

      case 'irisClick':
        playNoiseBurst(ctx, 0.022, 3200, 3.5, 0.12, 0);
        playTone(ctx, 'square', 1100, 620, 0.02, 0.04, 0);
        break;

      case 'shutterSnap':
        playNoiseBurst(ctx, 0.03, 2800, 1.8, 0.18, 0);
        playNoiseBurst(ctx, 0.045, 1900, 1.4, 0.16, 0.045);
        playTone(ctx, 'triangle', 320, 90, 0.04, 0.09, 0);
        break;

      case 'perfectChime':
        playTone(ctx, 'sine', 659.25, 659.25, 0.35, 0.11, 0);
        playTone(ctx, 'sine', 830.61, 830.61, 0.35, 0.1, 0.05);
        playTone(ctx, 'sine', 1046.5, 1046.5, 0.45, 0.12, 0.1);
        break;

      case 'levelComplete': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, index) => {
          playTone(ctx, 'triangle', freq, freq, 0.32, 0.12, index * 0.09);
        });
        break;
      }
    }
  }
}

export const soundEngine = new SoundEngine();
