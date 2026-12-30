/**
 * @registry
 * name="pixel-sound-studio"
 * type="block"
 * title="Pixel Sound Studio"
 * description="Zero-asset 8-bit Web Audio API synthesizer with square, triangle, sawtooth, and noise waveforms, 8 classic presets, pitch sweep controls, live 60fps pixel oscilloscope canvas, randomizer, and copyable JS snippet."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type SynthWaveform = "square" | "triangle" | "sawtooth" | "noise";
export type SynthPresetId =
  | "jump"
  | "coin"
  | "laser"
  | "explosion"
  | "powerup"
  | "hit"
  | "confirm"
  | "blip";
export type SoundStudioLocale = "en" | "vi";

export interface SynthParams {
  waveform: SynthWaveform;
  startFreq: number;
  endFreq: number;
  duration: number;
  volume: number;
}

export interface SynthPreset {
  id: SynthPresetId;
  label: { en: string; vi: string };
  params: SynthParams;
}

export interface PixelSoundStudioProps {
  /** Initial preset loaded into the studio (default `jump`). */
  defaultPreset?: SynthPresetId;
  /** UI language (`en | vi`, default `en`). */
  locale?: SoundStudioLocale;
  /** Optional className for the root container. */
  className?: string;
  /** Callback invoked when parameters change. */
  onChange?: (params: SynthParams) => void;
}

/* -------------------------------------------------------------------------- */
/* Presets & Pure Helpers                                                     */
/* -------------------------------------------------------------------------- */

export const SOUND_STUDIO_PRESETS: readonly SynthPreset[] = [
  {
    id: "jump",
    label: { en: "Jump", vi: "Nhảy" },
    params: { waveform: "square", startFreq: 240, endFreq: 680, duration: 0.18, volume: 0.4 },
  },
  {
    id: "coin",
    label: { en: "Coin", vi: "Ăn xu" },
    params: { waveform: "square", startFreq: 980, endFreq: 1480, duration: 0.22, volume: 0.35 },
  },
  {
    id: "laser",
    label: { en: "Laser", vi: "Tia laser" },
    params: { waveform: "sawtooth", startFreq: 1420, endFreq: 140, duration: 0.2, volume: 0.35 },
  },
  {
    id: "explosion",
    label: { en: "Explosion", vi: "Nổ tung" },
    params: { waveform: "noise", startFreq: 320, endFreq: 48, duration: 0.48, volume: 0.5 },
  },
  {
    id: "powerup",
    label: { en: "PowerUp", vi: "Tăng lực" },
    params: { waveform: "triangle", startFreq: 330, endFreq: 1320, duration: 0.42, volume: 0.45 },
  },
  {
    id: "hit",
    label: { en: "Hit", vi: "Va chạm" },
    params: { waveform: "noise", startFreq: 620, endFreq: 90, duration: 0.14, volume: 0.45 },
  },
  {
    id: "confirm",
    label: { en: "Confirm", vi: "Xác nhận" },
    params: { waveform: "square", startFreq: 520, endFreq: 1040, duration: 0.12, volume: 0.3 },
  },
  {
    id: "blip",
    label: { en: "Blip", vi: "Tít nhẹ" },
    params: { waveform: "triangle", startFreq: 880, endFreq: 960, duration: 0.06, volume: 0.3 },
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/**
 * Plays an 8-bit sound effect from synth parameters using the Web Audio API.
 * Gracefully returns `false` in SSR, jsdom, or restricted environments.
 */
export function playSynthParams(params: SynthParams): boolean {
  const Ctor = getAudioContextCtor();
  if (!Ctor) return false;

  const startFreq = clamp(params.startFreq, 80, 1800);
  const endFreq = clamp(params.endFreq, 40, 2200);
  const duration = clamp(params.duration, 0.05, 0.8);
  const volume = clamp(params.volume, 0.1, 1.0);

  let ctx: AudioContext | null = null;
  try {
    ctx = new Ctor();
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, volume * 0.28), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    gain.connect(ctx.destination);

    if (params.waveform === "noise") {
      const sampleRate = ctx.sampleRate || 22050;
      const frameCount = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      // Sample-and-hold stepped noise for authentic retro crunch
      const stepFactor = clamp(Math.round(sampleRate / Math.max(80, startFreq * 4)), 1, 32);
      let held = 0;
      for (let i = 0; i < frameCount; i++) {
        if (i % stepFactor === 0) held = Math.random() * 2 - 1;
        data[i] = held;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(1, now);
      source.playbackRate.linearRampToValueAtTime(clamp(endFreq / startFreq, 0.2, 2.5), now + duration);
      source.connect(gain);
      source.start(now);
      source.stop(now + duration);
    } else {
      const osc = ctx.createOscillator();
      osc.type = params.waveform;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + duration);
    }

    const closeCtx = ctx;
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        closeCtx.close().catch(() => {});
      }, Math.ceil((duration + 0.15) * 1000));
    }
    return true;
  } catch {
    if (ctx && typeof ctx.close === "function") {
      ctx.close().catch(() => {});
    }
    return false;
  }
}

/**
 * Generates a standalone zero-dependency JS snippet reproducing the current synth sound.
 */
export function buildSynthJsSnippet(params: SynthParams): string {
  const sf = Math.round(params.startFreq);
  const ef = Math.round(params.endFreq);
  const dur = params.duration.toFixed(2);
  const vol = params.volume.toFixed(2);

  if (params.waveform === "noise") {
    return `function playPixelSfx() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const now = ctx.currentTime;
  const dur = ${dur};
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  const hold = Math.max(1, Math.round(ctx.sampleRate / ${Math.max(80, sf * 4)}));
  let v = 0;
  for (let i = 0; i < len; i++) {
    if (i % hold === 0) v = Math.random() * 2 - 1;
    data[i] = v;
  }
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buf;
  src.playbackRate.setValueAtTime(1, now);
  src.playbackRate.linearRampToValueAtTime(${(ef / Math.max(1, sf)).toFixed(2)}, now + dur);
  gain.gain.setValueAtTime(${(params.volume * 0.28).toFixed(3)}, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + dur);
}`;
  }

  return `function playPixelSfx() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "${params.waveform}";
  osc.frequency.setValueAtTime(${sf}, now);
  osc.frequency.exponentialRampToValueAtTime(${ef}, now + ${dur});
  gain.gain.setValueAtTime(${(params.volume * 0.28).toFixed(3)}, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + ${dur});
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + ${dur});
  // Volume knob: ${vol}
}`;
}

function sampleWaveValue(waveform: SynthWaveform, phase: number, index: number): number {
  const frac = ((phase % 1) + 1) % 1;
  switch (waveform) {
    case "square":
      return frac < 0.5 ? 1 : -1;
    case "triangle":
      return frac < 0.25 ? frac * 4 : frac < 0.75 ? 2 - frac * 4 : frac * 4 - 4;
    case "sawtooth":
      return frac * 2 - 1;
    case "noise": {
      const s = Math.sin((index + Math.floor(phase * 4)) * 12.9898) * 43758.5453;
      return (s - Math.floor(s)) * 2 - 1;
    }
  }
}

function randomSynthParams(): SynthParams {
  const waveforms: SynthWaveform[] = ["square", "triangle", "sawtooth", "noise"];
  const waveform = waveforms[Math.floor(Math.random() * waveforms.length)];
  const startFreq = Math.round(100 + Math.random() * 1400);
  const endFreq = Math.round(60 + Math.random() * 1800);
  const duration = Number((0.06 + Math.random() * 0.58).toFixed(2));
  const volume = Number((0.25 + Math.random() * 0.6).toFixed(2));
  return { waveform, startFreq, endFreq, duration, volume };
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Labels (EN / VI)                                                           */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Sound Studio",
    subtitle: "Zero-asset 8-bit Web Audio synth with live pixel oscilloscope.",
    presets: "Presets",
    waveform: "Waveform",
    startFreq: "Start Freq",
    endFreq: "End Freq",
    duration: "Duration",
    volume: "Volume",
    pitchSweep: "Pitch Sweep",
    play: "Play SFX",
    playing: "Playing...",
    randomize: "Randomize",
    copyJs: "Copy JS",
    copiedJs: "Copied JS snippet!",
    scope: "Oscilloscope",
    snippet: "Web Audio Snippet",
    showCode: "Show JS",
    hideCode: "Hide JS",
    sweepUp: "UP",
    sweepDown: "DOWN",
    sweepFlat: "FLAT",
  },
  vi: {
    title: "Phòng Thu Âm Thanh 8-Bit",
    subtitle: "Tổng hợp âm thanh Web Audio 0-asset cùng màn hình sóng pixel trực tiếp.",
    presets: "Preset sẵn",
    waveform: "Dạng sóng",
    startFreq: "Tần số đầu",
    endFreq: "Tần số cuối",
    duration: "Thời lượng",
    volume: "Âm lượng",
    pitchSweep: "Quét cao độ",
    play: "Phát SFX",
    playing: "Đang phát...",
    randomize: "Ngẫu nhiên",
    copyJs: "Copy JS",
    copiedJs: "Đã sao chép mã JS!",
    scope: "Màn hình sóng",
    snippet: "Mã Web Audio JS",
    showCode: "Xem JS",
    hideCode: "Ẩn JS",
    sweepUp: "TĂNG",
    sweepDown: "GIẢM",
    sweepFlat: "PHẲNG",
  },
} as const;

const WAVEFORMS: readonly { id: SynthWaveform; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "triangle", label: "Triangle" },
  { id: "sawtooth", label: "Sawtooth" },
  { id: "noise", label: "Noise" },
];

/* -------------------------------------------------------------------------- */
/* Oscilloscope Canvas                                                        */
/* -------------------------------------------------------------------------- */

function PixelOscilloscope({
  params,
  pulseStart,
  label,
}: {
  params: SynthParams;
  pulseStart: number;
  label: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    let rafId = 0;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderFrame = (now: number) => {
      const style =
        typeof window !== "undefined" ? window.getComputedStyle(canvas) : null;
      const accent = style?.getPropertyValue("--nb-accent").trim() || "#ff2079";
      const fg = style?.getPropertyValue("--nb-fg").trim() || "#00f5a0";
      const bg = "#0b0e14";
      const gridColor = "rgba(148, 163, 184, 0.16)";

      // Clear CRT backdrop
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Pixel grid lines
      ctx.fillStyle = gridColor;
      for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, H);
      for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 1);

      // Center axis
      ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
      for (let x = 0; x < W; x += 4) ctx.fillRect(x, Math.floor(H / 2), 2, 1);

      const elapsedSec = pulseStart > 0 ? (now - pulseStart) / 1000 : -1;
      const isActive = elapsedSec >= 0 && elapsedSec <= params.duration;
      const playProgress = isActive ? clamp(elapsedSec / params.duration, 0, 1) : -1;
      const phaseShift = reducedMotion ? 0 : now * 0.0028;

      const cyclesBase = clamp((params.startFreq / 440) * 3.5, 1.5, 10);
      const cyclesEnd = clamp((params.endFreq / 440) * 3.5, 1.5, 10);
      const midY = H / 2;
      const amp = (H * 0.36) * clamp(params.volume, 0.15, 1);

      let prevY = midY;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const env = (1 - u * 0.65) * (isActive ? 1.12 : 0.92);
        const freqT = u * (cyclesBase * (1 - u * 0.5) + cyclesEnd * (u * 0.5));
        const val = sampleWaveValue(params.waveform, freqT + phaseShift * 0.35, x);
        const py = Math.round(clamp(midY - val * amp * env, 2, H - 3));

        // Glow shadow pixel
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
        ctx.fillRect(x, py - 1, 1, 3);

        // Main stepped trace
        const nearHead = isActive && Math.abs(u - playProgress) < 0.08;
        ctx.fillStyle = nearHead ? "#ffffff" : isActive ? "#4ade80" : accent || fg;

        const yMin = Math.min(prevY, py);
        const yMax = Math.max(prevY, py);
        ctx.fillRect(x, yMin, 1, Math.max(2, yMax - yMin + 1));
        prevY = py;
      }

      // Playback cursor sweep line
      if (isActive) {
        const cx = Math.floor(playProgress * (W - 1));
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.fillRect(cx, 0, 2, H);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(typeof performance !== "undefined" ? performance.now() : 0);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [params, pulseStart]);

  return (
    <canvas
      ref={canvasRef}
      width={160}
      height={64}
      role="img"
      aria-label={label}
      data-slot="sound-oscilloscope"
      className="nb-pixelated nb-inset block h-28 sm:h-32 w-full border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-screen-surface)]"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelSoundStudio({
  defaultPreset = "jump",
  locale = "en",
  className,
  onChange,
}: PixelSoundStudioProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const initialPreset =
    SOUND_STUDIO_PRESETS.find((p) => p.id === defaultPreset) ?? SOUND_STUDIO_PRESETS[0];

  const [activePreset, setActivePreset] = React.useState<SynthPresetId | null>(
    initialPreset.id,
  );
  const [params, setParams] = React.useState<SynthParams>(initialPreset.params);
  const [pulseStart, setPulseStart] = React.useState<number>(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [showCode, setShowCode] = React.useState(true);
  const [status, setStatus] = React.useState<string | null>(null);
  const playTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (playTimerRef.current !== null) window.clearTimeout(playTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(null), 2200);
    return () => window.clearTimeout(id);
  }, [status]);

  const updateParams = (patch: Partial<SynthParams>) => {
    setActivePreset(null);
    setParams((prev) => {
      const next = { ...prev, ...patch };
      onChange?.(next);
      return next;
    });
  };

  const triggerPlay = (targetParams: SynthParams) => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    setPulseStart(now);
    setIsPlaying(true);
    playSynthParams(targetParams);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
    }
    playTimerRef.current = window.setTimeout(
      () => setIsPlaying(false),
      Math.max(120, Math.round(targetParams.duration * 1000)),
    );
  };

  const handlePreset = (preset: SynthPreset) => {
    setActivePreset(preset.id);
    setParams(preset.params);
    onChange?.(preset.params);
    triggerPlay(preset.params);
  };

  const handleRandomize = () => {
    const next = randomSynthParams();
    setActivePreset(null);
    setParams(next);
    onChange?.(next);
    triggerPlay(next);
  };

  const snippet = React.useMemo(() => buildSynthJsSnippet(params), [params]);

  const handleCopyJs = async () => {
    await copyTextSafe(snippet);
    setStatus(t.copiedJs);
    playSound("confirm");
  };

  const sweepDiff = params.endFreq - params.startFreq;
  const sweepLabel =
    sweepDiff > 25 ? t.sweepUp : sweepDiff < -25 ? t.sweepDown : t.sweepFlat;

  return (
    <section
      data-slot="pixel-sound-studio"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden p-3 sm:p-4 text-[var(--nb-fg)] bg-[var(--nb-surface)]",
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="nb-font-display text-base sm:text-lg font-bold leading-tight tracking-wide">
              {t.title}
            </h3>
            <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
              Web Audio 8-Bit
            </span>
            {status && (
              <span
                role="status"
                className="nb-font-mono border border-[var(--nb-success)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-success)]"
              >
                {status}
              </span>
            )}
          </div>
          <p className="nb-font-mono mt-0.5 text-[11px] text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => triggerPlay(params)}
            className="nb-interactive nb-font-mono inline-flex items-center gap-1.5 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-1.5 text-xs font-bold text-[var(--nb-accent-fg)]"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M4 2h2v2h2v2h2v1h2v2h-2v1H8v2H6v2H4V2z" fill="currentColor" />
            </svg>
            <span>{isPlaying ? t.playing : t.play}</span>
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1.5 text-xs font-bold"
          >
            {t.randomize}
          </button>
          <button
            type="button"
            onClick={handleCopyJs}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1.5 text-xs font-bold"
          >
            {t.copyJs}
          </button>
        </div>
      </div>

      {/* Oscilloscope */}
      <div className="mb-3">
        <div className="nb-font-mono mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--nb-muted)]">
          <span className="font-bold uppercase tracking-wider text-[var(--nb-fg)]">
            {t.scope}
          </span>
          <span className="tabular-nums">
            {params.waveform.toUpperCase()} · {Math.round(params.startFreq)}Hz →{" "}
            {Math.round(params.endFreq)}Hz ({sweepLabel}) · {params.duration.toFixed(2)}s
          </span>
        </div>
        <PixelOscilloscope
          params={params}
          pulseStart={pulseStart}
          label={`${t.scope} ${params.waveform}`}
        />
      </div>

      {/* Presets */}
      <div className="mb-3">
        <span className="nb-font-mono mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {t.presets}
        </span>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-8">
          {SOUND_STUDIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePreset(preset)}
              aria-pressed={activePreset === preset.id}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1.5 text-[11px] font-bold truncate",
                activePreset === preset.id
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {preset.label[locale]}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Waveform + Pitch Sweep summary */}
        <div className="nb-surface p-3 bg-[var(--nb-surface-alt)]">
          <span className="nb-font-mono mb-2 block text-[11px] font-bold uppercase tracking-wider">
            {t.waveform}
          </span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {WAVEFORMS.map((wf) => (
              <button
                key={wf.id}
                type="button"
                onClick={() => updateParams({ waveform: wf.id })}
                aria-pressed={params.waveform === wf.id}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1.5 text-[11px] font-bold",
                  params.waveform === wf.id
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {wf.label}
              </button>
            ))}
          </div>

          <div className="nb-font-mono mt-3 flex items-center justify-between border-t border-[var(--nb-border)]/40 pt-2 text-[11px]">
            <span className="text-[var(--nb-muted)]">{t.pitchSweep}</span>
            <span
              className={cn(
                "px-1.5 py-0.5 text-[10px] font-bold border border-[var(--nb-border)]",
                sweepDiff > 25
                  ? "bg-[var(--nb-success)] text-[var(--nb-fg)]"
                  : sweepDiff < -25
                    ? "bg-[var(--nb-warning)] text-[var(--nb-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              )}
            >
              {sweepLabel} {sweepDiff >= 0 ? `+${Math.round(sweepDiff)}` : Math.round(sweepDiff)} Hz
            </span>
          </div>
        </div>

        {/* Sliders */}
        <div className="nb-surface flex flex-col gap-2.5 p-3 bg-[var(--nb-surface-alt)]">
          <label className="nb-font-mono flex flex-col gap-1 text-[11px]">
            <div className="flex justify-between">
              <span>{t.startFreq}</span>
              <strong className="tabular-nums">{Math.round(params.startFreq)} Hz</strong>
            </div>
            <input
              type="range"
              min={80}
              max={1800}
              step={10}
              value={params.startFreq}
              onChange={(e) => updateParams({ startFreq: Number(e.target.value) })}
              className="w-full accent-[var(--nb-accent)]"
            />
          </label>

          <label className="nb-font-mono flex flex-col gap-1 text-[11px]">
            <div className="flex justify-between">
              <span>{t.endFreq}</span>
              <strong className="tabular-nums">{Math.round(params.endFreq)} Hz</strong>
            </div>
            <input
              type="range"
              min={40}
              max={2200}
              step={10}
              value={params.endFreq}
              onChange={(e) => updateParams({ endFreq: Number(e.target.value) })}
              className="w-full accent-[var(--nb-accent)]"
            />
          </label>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="nb-font-mono flex flex-col gap-1 text-[11px]">
              <div className="flex justify-between">
                <span>{t.duration}</span>
                <strong className="tabular-nums">{params.duration.toFixed(2)} s</strong>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.8}
                step={0.01}
                value={params.duration}
                onChange={(e) => updateParams({ duration: Number(e.target.value) })}
                className="w-full accent-[var(--nb-accent)]"
              />
            </label>

            <label className="nb-font-mono flex flex-col gap-1 text-[11px]">
              <div className="flex justify-between">
                <span>{t.volume}</span>
                <strong className="tabular-nums">{Math.round(params.volume * 100)}%</strong>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={params.volume}
                onChange={(e) => updateParams({ volume: Number(e.target.value) })}
                className="w-full accent-[var(--nb-accent)]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Collapsible JS Snippet */}
      <div className="mt-3 nb-surface bg-[var(--nb-bg)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--nb-border)] px-3 py-1.5 bg-[var(--nb-surface-alt)]">
          <span className="nb-font-mono text-[11px] font-bold uppercase tracking-wider">
            {t.snippet}
          </span>
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="nb-interactive nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[10px] font-bold"
          >
            {showCode ? t.hideCode : t.showCode}
          </button>
        </div>
        {showCode && (
          <pre className="nb-font-mono overflow-x-auto p-3 text-[11px] leading-relaxed text-[var(--nb-fg)]">
            <code>{snippet}</code>
          </pre>
        )}
      </div>
    </section>
  );
}
