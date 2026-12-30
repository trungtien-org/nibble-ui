/**
 * @registry
 * name="pixel-focus-timer"
 * type="block"
 * title="Pixel Focus Timer"
 * description="Pomodoro focus timer featuring 60fps Bayer-dithered pixel hourglass and candle animations, Focus/Short Break/Long Break modes, 8-bit chime on completion, and completed session counter."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type FocusTimerMode = "focus" | "short" | "long";
export type FocusTimerVisual = "hourglass" | "candle";
export type FocusTimerLocale = "en" | "vi";

export interface FocusTimerDurations {
  focus: number;
  short: number;
  long: number;
}

export interface PixelFocusTimerProps {
  /** Starting timer mode (default `focus`). */
  defaultMode?: FocusTimerMode;
  /** Starting visual animation theme (default `hourglass`). */
  defaultVisual?: FocusTimerVisual;
  /** Override mode durations in seconds. */
  durations?: Partial<FocusTimerDurations>;
  /** Initial completed focus session count (default `0`). */
  defaultSessions?: number;
  /** Optional localStorage key to persist completed session count. */
  storageKey?: string;
  /** UI language (`en | vi`, default `en`). */
  locale?: FocusTimerLocale;
  /** Optional className for the root container. */
  className?: string;
  /** Called whenever a countdown reaches `00:00`. */
  onComplete?: (mode: FocusTimerMode, totalSessions: number) => void;
}

/* -------------------------------------------------------------------------- */
/* Constants & Helpers                                                        */
/* -------------------------------------------------------------------------- */

export const DEFAULT_FOCUS_DURATIONS: FocusTimerDurations = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function bayerLit(x: number, y: number, density: number): boolean {
  if (density <= 0) return false;
  if (density >= 1) return true;
  const row = BAYER_4X4[((Math.floor(y) % 4) + 4) % 4];
  const threshold = (row[((Math.floor(x) % 4) + 4) % 4] + 0.5) / 16;
  return density > threshold;
}

function readStoredSessions(key?: string): number | null {
  if (!key || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

function writeStoredSessions(key: string | undefined, value: number): void {
  if (!key || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // ignore storage quota / privacy errors
  }
}

/* -------------------------------------------------------------------------- */
/* Canvas Renderers (64×64 logical Bayer pixel art)                           */
/* -------------------------------------------------------------------------- */

function drawHourglass(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  remainingRatio: number,
  isRunning: boolean,
  timeSec: number,
  accentColor: string,
) {
  ctx.fillStyle = "#12101d";
  ctx.fillRect(0, 0, W, H);

  // Subtle Bayer night vignette backdrop
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - 32) / 32;
      const dy = (y - 32) / 32;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (bayerLit(x, y, Math.max(0, 0.32 - d * 0.28))) {
        ctx.fillStyle = "#221e36";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // Ambient sparkles
  const sparks = [
    [10, 14],
    [53, 18],
    [12, 48],
    [51, 46],
    [8, 30],
    [56, 33],
  ];
  sparks.forEach(([sx, sy], i) => {
    const twinkle = Math.sin(timeSec * 3 + i * 1.7) > 0.35;
    ctx.fillStyle = twinkle ? "#fef3c7" : "#4b5563";
    ctx.fillRect(sx, sy, 1, 1);
  });

  // Wooden frame (top & bottom caps + pillars)
  const capTopY = 8;
  const capBotY = 52;
  ctx.fillStyle = "#5c341e";
  ctx.fillRect(14, capTopY, 36, 4);
  ctx.fillRect(14, capBotY, 36, 4);
  ctx.fillStyle = "#8a522e";
  ctx.fillRect(15, capTopY, 34, 2);
  ctx.fillRect(15, capBotY, 34, 2);
  ctx.fillStyle = "#c08552";
  ctx.fillRect(16, capTopY, 32, 1);
  ctx.fillRect(16, capBotY, 32, 1);

  // Brass corner rivets
  ctx.fillStyle = "#f5c451";
  ctx.fillRect(15, capTopY + 1, 1, 1);
  ctx.fillRect(48, capTopY + 1, 1, 1);
  ctx.fillRect(15, capBotY + 1, 1, 1);
  ctx.fillRect(48, capBotY + 1, 1, 1);

  // Outer brass pillars
  ctx.fillStyle = "#6e4727";
  ctx.fillRect(16, capTopY + 4, 2, capBotY - capTopY - 4);
  ctx.fillRect(46, capTopY + 4, 2, capBotY - capTopY - 4);
  ctx.fillStyle = "#c08552";
  ctx.fillRect(16, capTopY + 4, 1, capBotY - capTopY - 4);
  ctx.fillRect(46, capTopY + 4, 1, capBotY - capTopY - 4);

  // Compute glass half-width per scanline (neck at y = 32)
  const halfWidthAt = (y: number): number => {
    const dy = Math.abs(y - 32); // 0..20
    if (dy <= 2) return 2;
    const t = (dy - 2) / 18;
    return Math.round(2 + Math.pow(t, 0.72) * 11);
  };

  const elapsedRatio = 1 - remainingRatio;
  const topBulbTopY = 12;
  const topBulbBotY = 30;
  const topHeight = topBulbBotY - topBulbTopY + 1;
  const topSandTopY = topBulbBotY - Math.round(remainingRatio * topHeight) + 1;

  const botBulbTopY = 34;
  const botBulbBotY = 51;
  const botHeight = botBulbBotY - botBulbTopY + 1;
  const botSandPeakY = botBulbBotY - Math.round(elapsedRatio * (botHeight - 1));

  // Glass interior + sand
  for (let y = topBulbTopY; y <= botBulbBotY; y++) {
    const hw = halfWidthAt(y);
    const xL = 32 - hw;
    const xR = 32 + hw;

    // Glass rim
    ctx.fillStyle = "#9bd5e8";
    ctx.fillRect(xL - 1, y, 1, 1);
    ctx.fillRect(xR + 1, y, 1, 1);

    // Glass interior tint
    ctx.fillStyle = "#1d273b";
    ctx.fillRect(xL, y, hw * 2 + 1, 1);

    // Top sand
    if (y >= topSandTopY && y <= topBulbBotY && remainingRatio > 0.01) {
      for (let x = xL; x <= xR; x++) {
        const edgeFade = Math.abs(x - 32) > hw - 2 ? 0.55 : 0.92;
        const sparkle = bayerLit(x, y + (isRunning ? Math.floor(timeSec * 3) : 0), edgeFade);
        ctx.fillStyle = sparkle
          ? y === topSandTopY
            ? "#fef08a"
            : "#eab308"
          : "#b45309";
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Bottom sand mound
    if (y >= botSandPeakY && y <= botBulbBotY && elapsedRatio > 0.01) {
      const moundSpread = (y - botSandPeakY) * 1.4 + 2;
      for (let x = xL; x <= xR; x++) {
        if (Math.abs(x - 32) <= moundSpread) {
          const isTop = y === botSandPeakY || Math.abs(x - 32) >= moundSpread - 1;
          ctx.fillStyle = isTop
            ? "#fde047"
            : bayerLit(x, y, 0.72)
              ? "#eab308"
              : "#a16207";
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Glass specular highlight strip
    if (hw >= 4) {
      ctx.fillStyle = "rgba(224, 242, 254, 0.55)";
      ctx.fillRect(xL + 2, y, 1, 1);
    }
  }

  // Falling sand stream in neck when running and sand remains
  if (remainingRatio > 0.01 && (isRunning || elapsedRatio > 0)) {
    const startY = 30;
    const endY = Math.max(33, botSandPeakY);
    for (let y = startY; y <= endY; y++) {
      if (isRunning) {
        const phase = (y + Math.floor(timeSec * 22)) % 3;
        if (phase === 0 || y <= 34) {
          ctx.fillStyle = phase === 0 ? "#fef08a" : accentColor || "#eab308";
          ctx.fillRect(32, y, 1, 1);
        }
      } else {
        ctx.fillStyle = "#d97706";
        if (y % 2 === 0 && y <= 38) ctx.fillRect(32, y, 1, 1);
      }
    }
  }

  // Floor shadow
  ctx.fillStyle = "#09080f";
  ctx.fillRect(12, 57, 40, 2);
}

function drawCandle(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  remainingRatio: number,
  isRunning: boolean,
  timeSec: number,
) {
  ctx.fillStyle = "#100c14";
  ctx.fillRect(0, 0, W, H);

  const waxMaxH = 26;
  const waxH = Math.max(4, Math.round(waxMaxH * remainingRatio));
  const waxBottomY = 48;
  const waxTopY = waxBottomY - waxH;
  const flameCenterY = waxTopY - 8;

  // Pulsing Bayer ordered-dither warm halo around the flame
  const flicker = isRunning ? Math.sin(timeSec * 11) * 0.08 + Math.cos(timeSec * 7.3) * 0.05 : 0;
  const haloRadius = isRunning ? 25 + flicker * 14 : 18;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - 32;
      const dy = y - flameCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < haloRadius) {
        const strength = (1 - dist / haloRadius) * (isRunning ? 0.92 : 0.45);
        if (bayerLit(x, y, strength * 0.65)) {
          ctx.fillStyle = dist < haloRadius * 0.42 ? "#6e2c14" : "#3a1b19";
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  // Brass candle saucer / holder
  ctx.fillStyle = "#5a3d1a";
  ctx.fillRect(16, 49, 32, 4);
  ctx.fillStyle = "#c08d3f";
  ctx.fillRect(18, 48, 28, 3);
  ctx.fillStyle = "#f5d076";
  ctx.fillRect(20, 48, 24, 1);
  // Handle loop
  ctx.fillStyle = "#c08d3f";
  ctx.fillRect(46, 46, 4, 2);
  ctx.fillRect(49, 47, 2, 4);
  ctx.fillRect(46, 50, 4, 2);

  // Wax pillar body
  ctx.fillStyle = "#c9bfa8";
  ctx.fillRect(25, waxTopY, 14, waxH);
  ctx.fillStyle = "#f5efe0";
  ctx.fillRect(26, waxTopY, 8, waxH);
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(27, waxTopY, 3, waxH);

  // Top rim molten pool
  ctx.fillStyle = "#fde68a";
  ctx.fillRect(26, waxTopY, 12, 2);

  // Wax drips along sides
  const dripLen = Math.min(waxH - 1, 3 + Math.round((1 - remainingRatio) * 6));
  ctx.fillStyle = "#e7dcc4";
  ctx.fillRect(25, waxTopY + 1, 2, Math.max(2, dripLen));
  ctx.fillRect(37, waxTopY + 1, 2, Math.max(2, Math.floor(dripLen * 0.7)));
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(25, waxTopY + dripLen, 1, 1);

  // Wick
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(31, waxTopY - 3, 2, 3);

  // Flickering 3-layer pixel flame
  const sway = isRunning ? Math.round(Math.sin(timeSec * 12) * 1.1) : 0;
  const fH = isRunning ? 10 + Math.round(Math.sin(timeSec * 15) * 1.2) : 7;

  for (let i = 0; i < fH; i++) {
    const t = i / Math.max(1, fH - 1);
    const y = waxTopY - 3 - i;
    const hw = Math.max(1, Math.round(Math.sin(t * Math.PI) * 3.8));
    const cx = 32 + Math.round(sway * t);
    ctx.fillStyle = t > 0.75 ? "#dc2626" : "#f97316";
    ctx.fillRect(cx - hw, y, hw * 2, 1);
    if (hw >= 2 && t < 0.75) {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(cx - (hw - 1), y, (hw - 1) * 2, 1);
    }
    if (t >= 0.15 && t <= 0.5) {
      ctx.fillStyle = "#fffbeb";
      ctx.fillRect(cx - 1, y, 2, 1);
    }
  }

  // Rising warm pixel embers
  if (isRunning) {
    for (let e = 0; e < 3; e++) {
      const life = ((timeSec * 0.8 + e * 0.37) % 1);
      const ex = 32 + Math.round(Math.sin(timeSec * 5 + e * 2.1) * (3 + life * 4));
      const ey = Math.round(waxTopY - 14 - life * 16);
      if (ey >= 2) {
        ctx.fillStyle = life < 0.5 ? "#fde047" : "#fb923c";
        ctx.fillRect(ex, ey, 1, 1);
      }
    }
  }

  // Ground shadow
  ctx.fillStyle = "#08060b";
  ctx.fillRect(14, 53, 38, 2);
}

/* -------------------------------------------------------------------------- */
/* Labels (EN / VI)                                                           */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Focus Timer",
    subtitle: "Pomodoro countdown with 60fps Bayer hourglass & candle art.",
    modes: {
      focus: "Focus",
      short: "Short Break",
      long: "Long Break",
    },
    visuals: {
      hourglass: "Hourglass",
      candle: "Candle",
    },
    start: "Start",
    pause: "Pause",
    reset: "Reset",
    completed: "Sessions Completed",
    doneBanner: "Session complete! Time to recharge.",
    chime: "Test Chime",
    running: "RUNNING",
    paused: "PAUSED",
    done: "COMPLETE",
  },
  vi: {
    title: "Đồng Hồ Tập Trung Pixel",
    subtitle: "Pomodoro kèm hoạt ảnh đồng hồ cát & ngọn nến Bayer 60fps.",
    modes: {
      focus: "Tập trung",
      short: "Nghỉ ngắn",
      long: "Nghỉ dài",
    },
    visuals: {
      hourglass: "Đồng hồ cát",
      candle: "Ngọn nến",
    },
    start: "Bắt đầu",
    pause: "Tạm dừng",
    reset: "Đặt lại",
    completed: "Số phiên đã xong",
    doneBanner: "Hoàn thành phiên! Nghỉ ngơi chút nhé.",
    chime: "Thử chuông",
    running: "ĐANG CHẠY",
    paused: "TẠM DỪNG",
    done: "XONG",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelFocusTimer({
  defaultMode = "focus",
  defaultVisual = "hourglass",
  durations: durationOverrides,
  defaultSessions = 0,
  storageKey,
  locale = "en",
  className,
  onComplete,
}: PixelFocusTimerProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const resolvedDurations = React.useMemo<FocusTimerDurations>(
    () => ({
      focus: durationOverrides?.focus ?? DEFAULT_FOCUS_DURATIONS.focus,
      short: durationOverrides?.short ?? DEFAULT_FOCUS_DURATIONS.short,
      long: durationOverrides?.long ?? DEFAULT_FOCUS_DURATIONS.long,
    }),
    [durationOverrides?.focus, durationOverrides?.short, durationOverrides?.long],
  );

  const [mode, setMode] = React.useState<FocusTimerMode>(defaultMode);
  const [visual, setVisual] = React.useState<FocusTimerVisual>(defaultVisual);
  const [secondsLeft, setSecondsLeft] = React.useState<number>(
    resolvedDurations[defaultMode],
  );
  const [isRunning, setIsRunning] = React.useState(false);
  const [completedBanner, setCompletedBanner] = React.useState(false);
  const [sessions, setSessions] = React.useState<number>(
    () => readStoredSessions(storageKey) ?? defaultSessions,
  );

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const totalForMode = Math.max(1, resolvedDurations[mode]);
  const remainingRatio = Math.max(0, Math.min(1, secondsLeft / totalForMode));
  const elapsedRatio = 1 - remainingRatio;

  // Countdown tick
  React.useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  // Handle session completion
  const handledCompleteRef = React.useRef(false);
  React.useEffect(() => {
    if (secondsLeft > 0) {
      handledCompleteRef.current = false;
      return;
    }
    if (handledCompleteRef.current) return;
    handledCompleteRef.current = true;
    setIsRunning(false);
    setCompletedBanner(true);
    playSound("levelup");

    setSessions((prev) => {
      const next = mode === "focus" ? prev + 1 : prev;
      if (mode === "focus") {
        writeStoredSessions(storageKey, next);
      }
      onComplete?.(mode, next);
      return next;
    });
  }, [secondsLeft, mode, storageKey, playSound, onComplete]);

  // 60fps Bayer Canvas animation loop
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

    ctx.imageSmoothingEnabled = false;
    const W = canvas.width;
    const H = canvas.height;
    let rafId = 0;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (nowMs: number) => {
      const accent =
        typeof window !== "undefined"
          ? window.getComputedStyle(canvas).getPropertyValue("--nb-accent").trim()
          : "#eab308";
      const timeSec = nowMs / 1000;
      if (visual === "hourglass") {
        drawHourglass(ctx, W, H, remainingRatio, isRunning, timeSec, accent || "#eab308");
      } else {
        drawCandle(ctx, W, H, remainingRatio, isRunning, timeSec);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(typeof performance !== "undefined" ? performance.now() : 0);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [visual, remainingRatio, isRunning]);

  const handleModeChange = (nextMode: FocusTimerMode) => {
    setMode(nextMode);
    setSecondsLeft(resolvedDurations[nextMode]);
    setIsRunning(false);
    setCompletedBanner(false);
    playSound("toggle");
  };

  const handleToggle = () => {
    if (secondsLeft <= 0) {
      setSecondsLeft(resolvedDurations[mode]);
      setCompletedBanner(false);
      setIsRunning(true);
      playSound("open");
      return;
    }
    setIsRunning((prev) => {
      playSound(prev ? "close" : "open");
      return !prev;
    });
  };

  const handleReset = () => {
    setIsRunning(false);
    setCompletedBanner(false);
    setSecondsLeft(resolvedDurations[mode]);
    playSound("blip");
  };

  const SEGMENT_COUNT = 20;
  const filledSegments = Math.round(elapsedRatio * SEGMENT_COUNT);
  const stateBadge =
    secondsLeft === 0 ? t.done : isRunning ? t.running : t.paused;

  return (
    <section
      data-slot="pixel-focus-timer"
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
            <span
              className={cn(
                "nb-font-mono border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold uppercase",
                isRunning
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : secondsLeft === 0
                    ? "bg-[var(--nb-success)] text-white"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-muted)]",
              )}
            >
              {stateBadge}
            </span>
          </div>
          <p className="nb-font-mono mt-0.5 text-[11px] text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        {/* Visual switcher */}
        <div className="flex items-center gap-1" role="group" aria-label="Visual theme">
          {(["hourglass", "candle"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setVisual(v);
                playSound("blip");
              }}
              aria-pressed={visual === v}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                visual === v
                  ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {t.visuals[v]}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="mb-3 grid grid-cols-3 gap-1.5" role="group" aria-label="Timer mode">
        {(["focus", "short", "long"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => handleModeChange(m)}
            aria-pressed={mode === m}
            className={cn(
              "nb-interactive nb-font-mono flex flex-col items-center justify-center gap-0.5 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-1.5 py-1.5 text-[11px] font-bold leading-tight",
              mode === m
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
            )}
          >
            <span className="whitespace-nowrap">{t.modes[m]}</span>
            <span className="text-[10px] opacity-85 tabular-nums">
              {formatTimerSeconds(resolvedDurations[m])}
            </span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[176px_minmax(0,1fr)] sm:items-center">
        {/* Bayer Canvas */}
        <div className="nb-inset mx-auto flex h-44 w-44 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-screen-surface)] p-1">
          <canvas
            ref={canvasRef}
            width={64}
            height={64}
            role="img"
            aria-label={`${t.visuals[visual]} ${formatTimerSeconds(secondsLeft)}`}
            data-slot="focus-timer-canvas"
            data-visual={visual}
            className="nb-pixelated block h-full w-full"
          />
        </div>

        {/* Readout + Controls */}
        <div className="flex min-w-0 flex-col gap-3">
          <div className="nb-surface flex flex-col items-center justify-center bg-[var(--nb-bg)] p-3 text-center">
            <div
              data-slot="focus-timer-display"
              className="nb-font-mono text-4xl sm:text-[42px] font-bold leading-none tracking-wider tabular-nums"
            >
              {formatTimerSeconds(secondsLeft)}
            </div>

            {/* Segmented progress meter */}
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={totalForMode}
              aria-valuenow={totalForMode - secondsLeft}
              className="mt-3 flex items-center gap-1"
            >
              {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2.5 w-2 border border-[var(--nb-border)]",
                    i < filledSegments
                      ? "bg-[var(--nb-accent)]"
                      : "bg-[var(--nb-surface-alt)]",
                  )}
                />
              ))}
            </div>
          </div>

          {completedBanner && (
            <div
              role="status"
              className="nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-success)] bg-[var(--nb-surface-alt)] px-2.5 py-1.5 text-center text-[11px] font-bold text-[var(--nb-success)]"
            >
              {t.doneBanner}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggle}
              className="nb-interactive nb-font-mono flex-1 min-w-[100px] border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-2 text-xs font-bold uppercase text-[var(--nb-accent-fg)]"
            >
              {isRunning ? t.pause : t.start}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2 text-xs font-bold uppercase"
            >
              {t.reset}
            </button>
            <button
              type="button"
              onClick={() => playSound("levelup")}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-2 text-xs font-bold"
              title={t.chime}
            >
              ♪
            </button>
          </div>

          {/* Sessions Completed */}
          <div className="nb-font-mono flex items-center justify-between border-t border-[var(--nb-border)]/40 pt-2 text-[11px]">
            <span className="text-[var(--nb-muted)]">{t.completed}</span>
            <span
              data-slot="focus-timer-sessions"
              className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-0.5 font-bold tabular-nums text-[var(--nb-fg)]"
            >
              {sessions}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
