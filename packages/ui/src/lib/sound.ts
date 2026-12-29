import type {
  ChiptuneNote,
  ChiptunePlayer,
  ChiptunePlayerOptions,
  ChiptunePlayerState,
  ChiptuneTrack,
  NibbleSoundKind,
} from "./types";

let sharedAudioContext: AudioContext | null = null;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as typeof window & {
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function getAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;

  if (!sharedAudioContext) {
    try {
      sharedAudioContext = new Ctor();
    } catch {
      return null;
    }
  }

  if (sharedAudioContext.state === "suspended") {
    sharedAudioContext.resume().catch(() => {
      // Ignore autoplay policy rejections safely.
    });
  }

  return sharedAudioContext;
}

interface ToneStep {
  frequency: number;
  endFrequency?: number;
  duration: number;
  delay?: number;
  type: OscillatorType;
  gain: number;
}

const SOUND_RECIPES: Record<NibbleSoundKind, ToneStep[]> = {
  click: [
    { frequency: 660, endFrequency: 440, duration: 0.04, type: "square", gain: 0.06 },
  ],
  confirm: [
    { frequency: 523.25, duration: 0.06, delay: 0, type: "square", gain: 0.06 },
    { frequency: 783.99, duration: 0.1, delay: 0.055, type: "square", gain: 0.07 },
  ],
  toggle: [
    { frequency: 440, endFrequency: 620, duration: 0.045, type: "triangle", gain: 0.08 },
  ],
  error: [
    { frequency: 220, duration: 0.08, delay: 0, type: "sawtooth", gain: 0.06 },
    { frequency: 155, duration: 0.12, delay: 0.075, type: "sawtooth", gain: 0.06 },
  ],
  blip: [
    { frequency: 880, duration: 0.025, type: "square", gain: 0.04 },
  ],
  hover: [
    { frequency: 740, endFrequency: 820, duration: 0.025, type: "triangle", gain: 0.03 },
  ],
  open: [
    { frequency: 392, duration: 0.045, delay: 0, type: "square", gain: 0.05 },
    { frequency: 523.25, duration: 0.055, delay: 0.04, type: "square", gain: 0.055 },
    { frequency: 659.25, duration: 0.075, delay: 0.085, type: "square", gain: 0.06 },
  ],
  close: [
    { frequency: 587.33, duration: 0.045, delay: 0, type: "square", gain: 0.05 },
    { frequency: 392, duration: 0.075, delay: 0.04, type: "square", gain: 0.045 },
  ],
  "window-open": [
    { frequency: 329.63, duration: 0.045, delay: 0, type: "triangle", gain: 0.065 },
    { frequency: 440, duration: 0.05, delay: 0.035, type: "triangle", gain: 0.07 },
    { frequency: 659.25, duration: 0.095, delay: 0.075, type: "sine", gain: 0.06 },
  ],
  "window-close": [
    { frequency: 493.88, endFrequency: 392, duration: 0.05, delay: 0, type: "triangle", gain: 0.065 },
    { frequency: 293.66, endFrequency: 220, duration: 0.085, delay: 0.045, type: "sine", gain: 0.055 },
  ],
  success: [
    { frequency: 523.25, duration: 0.06, delay: 0, type: "square", gain: 0.055 },
    { frequency: 659.25, duration: 0.06, delay: 0.055, type: "square", gain: 0.06 },
    { frequency: 783.99, duration: 0.065, delay: 0.11, type: "square", gain: 0.065 },
    { frequency: 1046.5, duration: 0.12, delay: 0.17, type: "square", gain: 0.07 },
  ],
  levelup: [
    { frequency: 392, duration: 0.065, delay: 0, type: "square", gain: 0.055 },
    { frequency: 523.25, duration: 0.065, delay: 0.06, type: "square", gain: 0.06 },
    { frequency: 659.25, duration: 0.065, delay: 0.12, type: "square", gain: 0.06 },
    { frequency: 783.99, duration: 0.085, delay: 0.18, type: "square", gain: 0.065 },
    { frequency: 1046.5, duration: 0.18, delay: 0.26, type: "square", gain: 0.075 },
  ],
  equip: [
    { frequency: 320, endFrequency: 640, duration: 0.035, delay: 0, type: "triangle", gain: 0.07 },
    { frequency: 987.77, duration: 0.055, delay: 0.03, type: "square", gain: 0.05 },
  ],
};

/**
 * Plays a lightweight synthesized 8-bit sound effect using Web Audio API.
 * Safe no-op in SSR, jsdom, or environments without AudioContext.
 */
export function playPixelSound(kind: NibbleSoundKind = "click"): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  const steps = SOUND_RECIPES[kind];
  if (!steps || steps.length === 0) return false;

  try {
    const now = ctx.currentTime;

    for (const step of steps) {
      const start = now + (step.delay ?? 0);
      const stop = start + step.duration;

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = step.type;
      oscillator.frequency.setValueAtTime(step.frequency, start);
      if (step.endFrequency !== undefined) {
        oscillator.frequency.linearRampToValueAtTime(step.endFrequency, stop);
      }

      gainNode.gain.setValueAtTime(step.gain, start);
      gainNode.gain.exponentialRampToValueAtTime(0.001, stop);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(start);
      oscillator.stop(stop + 0.005);
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Resets the cached AudioContext instance (useful in tests).
 */
export function resetPixelSoundContext(): void {
  if (sharedAudioContext && typeof sharedAudioContext.close === "function") {
    sharedAudioContext.close().catch(() => {
      // Ignore close errors during teardown.
    });
  }
  sharedAudioContext = null;
}

// --- Original 8-bit Chiptune Sequencer ---

function buildTrackDuration(bpm: number, notes: ChiptuneNote[], minBeats = 16): number {
  const maxBeat = notes.reduce((acc, n) => Math.max(acc, n.beat + n.dur), minBeats);
  return Math.max(1, Math.round((maxBeat * 60) / bpm * 100) / 100);
}

const PIXEL_HORIZON_NOTES: ChiptuneNote[] = [
  // Bright arcade lead (C major / A minor)
  { freq: 523.25, beat: 0, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 659.25, beat: 0.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 783.99, beat: 1, dur: 0.5, wave: "square", gain: 0.1 },
  { freq: 659.25, beat: 1.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 880.0, beat: 2, dur: 1, wave: "square", gain: 0.1 },
  { freq: 783.99, beat: 3, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 659.25, beat: 3.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 587.33, beat: 4, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 659.25, beat: 4.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 783.99, beat: 5, dur: 1, wave: "square", gain: 0.1 },
  { freq: 659.25, beat: 6, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 523.25, beat: 6.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 587.33, beat: 7, dur: 1, wave: "square", gain: 0.09 },
  { freq: 659.25, beat: 8, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 783.99, beat: 8.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 1046.5, beat: 9, dur: 1, wave: "square", gain: 0.11 },
  { freq: 987.77, beat: 10, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 880.0, beat: 10.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 783.99, beat: 11, dur: 1, wave: "square", gain: 0.1 },
  { freq: 659.25, beat: 12, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 587.33, beat: 12.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 523.25, beat: 13, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 587.33, beat: 13.5, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 523.25, beat: 14, dur: 2, wave: "square", gain: 0.1 },
  // Triangle bassline
  { freq: 130.81, beat: 0, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 196.0, beat: 1, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 130.81, beat: 2, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 164.81, beat: 3, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 146.83, beat: 4, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 220.0, beat: 5, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 196.0, beat: 6, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 146.83, beat: 7, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 130.81, beat: 8, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 196.0, beat: 9, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 110.0, beat: 10, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 164.81, beat: 11, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 174.61, beat: 12, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 196.0, beat: 13, dur: 1, wave: "triangle", gain: 0.14 },
  { freq: 130.81, beat: 14, dur: 2, wave: "triangle", gain: 0.15 },
];

const DUNGEON_PULSE_NOTES: ChiptuneNote[] = [
  // Atmospheric D minor arpeggio lead
  { freq: 293.66, beat: 0, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 349.23, beat: 0.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 440.0, beat: 1, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 349.23, beat: 1.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 523.25, beat: 2, dur: 1, wave: "square", gain: 0.09 },
  { freq: 440.0, beat: 3, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 392.0, beat: 3.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 329.63, beat: 4, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 392.0, beat: 4.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 440.0, beat: 5, dur: 1, wave: "square", gain: 0.09 },
  { freq: 587.33, beat: 6, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 523.25, beat: 6.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 440.0, beat: 7, dur: 1, wave: "square", gain: 0.08 },
  { freq: 466.16, beat: 8, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 440.0, beat: 8.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 392.0, beat: 9, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 349.23, beat: 9.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 329.63, beat: 10, dur: 1, wave: "square", gain: 0.09 },
  { freq: 392.0, beat: 11, dur: 1, wave: "square", gain: 0.08 },
  { freq: 440.0, beat: 12, dur: 0.5, wave: "square", gain: 0.09 },
  { freq: 349.23, beat: 12.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 329.63, beat: 13, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 277.18, beat: 13.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 293.66, beat: 14, dur: 2, wave: "square", gain: 0.09 },
  // Deep pulse bass
  { freq: 146.83, beat: 0, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 146.83, beat: 1, dur: 0.75, wave: "triangle", gain: 0.13 },
  { freq: 146.83, beat: 2, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 130.81, beat: 3, dur: 0.75, wave: "triangle", gain: 0.13 },
  { freq: 116.54, beat: 4, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 116.54, beat: 5, dur: 0.75, wave: "triangle", gain: 0.13 },
  { freq: 110.0, beat: 6, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 110.0, beat: 7, dur: 0.75, wave: "triangle", gain: 0.13 },
  { freq: 116.54, beat: 8, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 130.81, beat: 9, dur: 0.75, wave: "triangle", gain: 0.13 },
  { freq: 146.83, beat: 10, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 110.0, beat: 11, dur: 0.75, wave: "triangle", gain: 0.13 },
  { freq: 116.54, beat: 12, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 110.0, beat: 13, dur: 0.75, wave: "triangle", gain: 0.15 },
  { freq: 73.42, beat: 14, dur: 2, wave: "triangle", gain: 0.16 },
];

const GAMEBOY_DRIFT_NOTES: ChiptuneNote[] = [
  // Breezy pocket LCD groove (F major)
  { freq: 698.46, beat: 0, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 523.25, beat: 0.5, dur: 0.5, wave: "square", gain: 0.07 },
  { freq: 587.33, beat: 1, dur: 1, wave: "square", gain: 0.08 },
  { freq: 523.25, beat: 2, dur: 0.5, wave: "square", gain: 0.07 },
  { freq: 440.0, beat: 2.5, dur: 0.5, wave: "square", gain: 0.07 },
  { freq: 523.25, beat: 3, dur: 1, wave: "square", gain: 0.08 },
  { freq: 659.25, beat: 4, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 587.33, beat: 4.5, dur: 0.5, wave: "square", gain: 0.07 },
  { freq: 523.25, beat: 5, dur: 1, wave: "square", gain: 0.08 },
  { freq: 466.16, beat: 6, dur: 0.5, wave: "square", gain: 0.07 },
  { freq: 440.0, beat: 6.5, dur: 0.5, wave: "square", gain: 0.07 },
  { freq: 392.0, beat: 7, dur: 1, wave: "square", gain: 0.08 },
  { freq: 440.0, beat: 8, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 523.25, beat: 8.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 698.46, beat: 9, dur: 1, wave: "square", gain: 0.09 },
  { freq: 783.99, beat: 10, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 698.46, beat: 10.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 659.25, beat: 11, dur: 1, wave: "square", gain: 0.08 },
  { freq: 587.33, beat: 12, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 523.25, beat: 12.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 466.16, beat: 13, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 523.25, beat: 13.5, dur: 0.5, wave: "square", gain: 0.08 },
  { freq: 698.46, beat: 14, dur: 2, wave: "square", gain: 0.09 },
  // Soft triangle chords/bass
  { freq: 174.61, beat: 0, dur: 1.5, wave: "triangle", gain: 0.13 },
  { freq: 220.0, beat: 2, dur: 1.5, wave: "triangle", gain: 0.12 },
  { freq: 146.83, beat: 4, dur: 1.5, wave: "triangle", gain: 0.13 },
  { freq: 196.0, beat: 6, dur: 1.5, wave: "triangle", gain: 0.12 },
  { freq: 174.61, beat: 8, dur: 1.5, wave: "triangle", gain: 0.13 },
  { freq: 130.81, beat: 10, dur: 1.5, wave: "triangle", gain: 0.12 },
  { freq: 233.08, beat: 12, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 196.0, beat: 13, dur: 1, wave: "triangle", gain: 0.13 },
  { freq: 174.61, beat: 14, dur: 2, wave: "triangle", gain: 0.14 },
];

export const CHIPTUNE_TRACKS: readonly ChiptuneTrack[] = [
  {
    id: "pixel-horizon",
    title: "Pixel Horizon",
    artist: "Nibble Chip",
    bpm: 132,
    durationSec: buildTrackDuration(132, PIXEL_HORIZON_NOTES),
    notes: PIXEL_HORIZON_NOTES,
  },
  {
    id: "dungeon-pulse",
    title: "Dungeon Pulse",
    artist: "Bit Crypt",
    bpm: 118,
    durationSec: buildTrackDuration(118, DUNGEON_PULSE_NOTES),
    notes: DUNGEON_PULSE_NOTES,
  },
  {
    id: "gameboy-drift",
    title: "Gameboy Drift",
    artist: "DMG Club",
    bpm: 108,
    durationSec: buildTrackDuration(108, GAMEBOY_DRIFT_NOTES),
    notes: GAMEBOY_DRIFT_NOTES,
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeVisualizerLevels(
  track: ChiptuneTrack,
  currentTime: number,
  playing: boolean,
  bars: number,
  volume: number,
): number[] {
  const safeBars = Math.max(1, Math.round(bars));
  if (!playing) {
    return Array.from({ length: safeBars }, (_, i) =>
      Number((0.12 + ((i * 3) % 5) * 0.03).toFixed(2)),
    );
  }

  const secPerBeat = 60 / track.bpm;
  const currentBeat = currentTime / secPerBeat;
  const energyBoost = track.notes.reduce((sum, note) => {
    if (currentBeat >= note.beat && currentBeat < note.beat + note.dur) {
      return sum + (note.gain ?? 0.08) * 3.5;
    }
    return sum;
  }, 0.25);

  const volScale = clamp(0.35 + volume * 0.65, 0.2, 1);

  return Array.from({ length: safeBars }, (_, i) => {
    const phase = currentTime * 7.5 + i * 0.85;
    const wave = (Math.sin(phase) + 1) * 0.5;
    const harmonic = (Math.cos(currentTime * 4.2 - i * 1.15) + 1) * 0.25;
    const raw = (wave * 0.65 + harmonic * 0.35) * clamp(energyBoost, 0.3, 1.05) * volScale;
    return Number(clamp(raw, 0.14, 1).toFixed(2));
  });
}

/**
 * Creates a lightweight 8-bit chiptune sequencer player backed by Web Audio API.
 * 100% safe in SSR and jsdom: falls back to a timer-driven clock & visualizer simulation.
 */
export function createChiptunePlayer(
  options: ChiptunePlayerOptions = {},
): ChiptunePlayer {
  const tracks =
    options.tracks && options.tracks.length > 0
      ? options.tracks
      : [...CHIPTUNE_TRACKS];
  const bars = Math.max(1, Math.round(options.bars ?? 12));
  const loop = options.loop ?? true;

  let trackIndex = clamp(
    Math.round(options.initialTrackIndex ?? 0),
    0,
    tracks.length - 1,
  );
  let playing = false;
  let currentTime = 0;
  let volume = clamp(options.volume ?? 0.65, 0, 1);
  let destroyed = false;

  let tickTimer: ReturnType<typeof setInterval> | null = null;
  let lastTickAt = 0;
  let activeOscillators: OscillatorNode[] = [];
  let masterGain: GainNode | null = null;

  const listeners = new Set<(state: ChiptunePlayerState) => void>();
  if (options.onStateChange) {
    listeners.add(options.onStateChange);
  }

  const getTrack = () => tracks[trackIndex] ?? tracks[0];

  const getState = (): ChiptunePlayerState => {
    const track = getTrack();
    return {
      trackIndex,
      track,
      playing,
      currentTime,
      duration: track.durationSec,
      volume,
      levels: computeVisualizerLevels(track, currentTime, playing, bars, volume),
    };
  };

  const emit = () => {
    if (destroyed) return;
    const snapshot = getState();
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const stopScheduledAudio = () => {
    for (const osc of activeOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Oscillator may already have stopped.
      }
    }
    activeOscillators = [];
    if (masterGain) {
      try {
        masterGain.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
      masterGain = null;
    }
  };

  const clearTickTimer = () => {
    if (tickTimer !== null) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
  };

  const scheduleAudioFrom = (offsetSec: number) => {
    stopScheduledAudio();
    const ctx = getAudioContext();
    if (!ctx) return;

    const track = getTrack();
    const secPerBeat = 60 / track.bpm;
    const now = ctx.currentTime;

    try {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.0001, volume), now);
      gain.connect(ctx.destination);
      masterGain = gain;

      for (const note of track.notes) {
        if (!note.freq || note.freq <= 0) continue;
        const noteStart = note.beat * secPerBeat;
        const noteEnd = noteStart + note.dur * secPerBeat;
        if (noteEnd <= offsetSec) continue;

        const delay = Math.max(0, noteStart - offsetSec);
        const remaining = noteEnd - Math.max(offsetSec, noteStart);
        if (remaining <= 0.01) continue;

        const startAt = now + delay;
        const stopAt = startAt + remaining;

        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = note.wave ?? "square";
        osc.frequency.setValueAtTime(note.freq, startAt);

        const peak = Math.max(0.001, note.gain ?? 0.08);
        noteGain.gain.setValueAtTime(peak, startAt);
        noteGain.gain.exponentialRampToValueAtTime(0.001, stopAt);

        osc.connect(noteGain);
        noteGain.connect(gain);

        osc.start(startAt);
        osc.stop(stopAt + 0.01);
        activeOscillators.push(osc);
      }
    } catch {
      stopScheduledAudio();
    }
  };

  const TICK_MS = 80;

  const startLoopTimer = () => {
    clearTickTimer();
    lastTickAt = Date.now();
    tickTimer = setInterval(() => {
      if (!playing || destroyed) return;

      const now = Date.now();
      const elapsed = now > lastTickAt ? (now - lastTickAt) / 1000 : TICK_MS / 1000;
      lastTickAt = now;

      const track = getTrack();
      currentTime += elapsed;

      if (currentTime >= track.durationSec) {
        const endedIndex = trackIndex;
        options.onTrackEnd?.(endedIndex);
        if (loop) {
          currentTime = 0;
          scheduleAudioFrom(0);
        } else {
          currentTime = track.durationSec;
          playing = false;
          stopScheduledAudio();
          clearTickTimer();
        }
      }

      emit();
    }, TICK_MS);
  };

  const play = () => {
    if (destroyed) return;
    const track = getTrack();
    if (currentTime >= track.durationSec) {
      currentTime = 0;
    }
    playing = true;
    scheduleAudioFrom(currentTime);
    startLoopTimer();
    emit();
  };

  const pause = () => {
    if (destroyed) return;
    playing = false;
    stopScheduledAudio();
    clearTickTimer();
    emit();
  };

  const toggle = () => {
    if (playing) {
      pause();
    } else {
      play();
    }
  };

  const stop = () => {
    if (destroyed) return;
    playing = false;
    currentTime = 0;
    stopScheduledAudio();
    clearTickTimer();
    emit();
  };

  const seek = (seconds: number) => {
    if (destroyed) return;
    const track = getTrack();
    currentTime = clamp(seconds, 0, track.durationSec);
    if (playing) {
      lastTickAt = Date.now();
      scheduleAudioFrom(currentTime);
    }
    emit();
  };

  const setVolume = (nextVolume: number) => {
    if (destroyed) return;
    volume = clamp(nextVolume, 0, 1);
    if (masterGain) {
      try {
        const ctx = getAudioContext();
        if (ctx) {
          masterGain.gain.setValueAtTime(Math.max(0.0001, volume), ctx.currentTime);
        }
      } catch {
        // Ignore live gain ramp failure.
      }
    }
    emit();
  };

  const setTrack = (index: number, autoPlay?: boolean) => {
    if (destroyed) return;
    const count = tracks.length;
    trackIndex = ((Math.round(index) % count) + count) % count;
    currentTime = 0;
    const shouldPlay = autoPlay ?? playing;
    if (shouldPlay) {
      playing = true;
      scheduleAudioFrom(0);
      startLoopTimer();
    } else {
      playing = false;
      stopScheduledAudio();
      clearTickTimer();
    }
    emit();
  };

  const next = (autoPlay?: boolean) => {
    setTrack(trackIndex + 1, autoPlay);
  };

  const prev = (autoPlay?: boolean) => {
    setTrack(trackIndex - 1, autoPlay);
  };

  const subscribe = (listener: (state: ChiptunePlayerState) => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const destroy = () => {
    destroyed = true;
    playing = false;
    stopScheduledAudio();
    clearTickTimer();
    listeners.clear();
  };

  return {
    play,
    pause,
    toggle,
    stop,
    seek,
    setVolume,
    setTrack,
    next,
    prev,
    getState,
    subscribe,
    destroy,
  };
}
