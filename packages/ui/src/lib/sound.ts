import type { NibbleSoundKind } from "./types";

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
