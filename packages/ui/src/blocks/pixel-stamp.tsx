/**
 * @registry
 * name="pixel-stamp"
 * type="block"
 * title="Pixel Stamp & Asset Library"
 * description="36 animated 32px/64px Bayer-dithered pixel art stamps (sun, moon, trees, flowers, buildings, terrain, critters) with 24-hour lighting and PNG export."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import {
  drawPixelStamp,
  getPixelStampMeta,
  PIXEL_STAMP_CATALOG,
  PIXEL_STAMP_CATEGORIES,
  type PixelStampCategory,
  type PixelStampId,
  type PixelStampMeta,
} from "../lib/pixel-stamps";

/* -------------------------------------------------------------------------- */
/* Public Types & PNG Export Helper                                           */
/* -------------------------------------------------------------------------- */

export type PixelStampLocale = "en" | "vi";

export interface ExportStampPngOptions {
  resolution?: 32 | 64;
  size?: number;
  hour?: number;
  time?: number;
  flipX?: boolean;
}

/**
 * Render a pixel stamp onto a transparent offscreen canvas and return a PNG data URL.
 * Returns `null` when running in SSR or environments without a Canvas 2D context.
 */
export function exportStampPng(
  id: PixelStampId,
  options: ExportStampPngOptions = {},
): string | null {
  if (typeof document === "undefined") return null;
  const resolution = options.resolution ?? 64;
  const size = options.size ?? resolution * 2;
  const hour = options.hour ?? 11;
  const time = options.time ?? 0;
  const flipX = options.flipX ?? false;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof ctx.drawImage !== "function") return null;

  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  drawPixelStamp({
    id,
    ctx,
    x: size / 2,
    y: size,
    size,
    resolution,
    hour,
    time,
    flipX,
  });

  if (typeof canvas.toDataURL !== "function") return null;
  return canvas.toDataURL("image/png");
}

function downloadStampFile(id: PixelStampId, options: ExportStampPngOptions): boolean {
  const dataUrl = exportStampPng(id, options);
  if (!dataUrl || typeof document === "undefined") return false;
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `nibble-${id}-${options.resolution ?? 64}px.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function skyBackdropForHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 7.5) {
    return "linear-gradient(180deg, #e78da5 0%, #fca3a4 55%, #fee2ce 100%)";
  }
  if (h >= 7.5 && h < 15.5) {
    return "linear-gradient(180deg, #5aa6ee 0%, #9ad0fc 65%, #d6efff 100%)";
  }
  if (h >= 15.5 && h < 19.2) {
    return "linear-gradient(180deg, #4b316b 0%, #c85866 55%, #ffc074 100%)";
  }
  return "linear-gradient(180deg, #0a102b 0%, #151f49 60%, #24316a 100%)";
}

function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/* -------------------------------------------------------------------------- */
/* PixelStamp Component                                                       */
/* -------------------------------------------------------------------------- */

export interface PixelStampProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Which of the 36 stamps to render. */
  stamp: PixelStampId;
  /** Internal pixel-art grid resolution (`32` retro crisp or `64` ultra-detailed). Defaults to `64`. */
  resolution?: 32 | 64;
  /** Displayed square size in CSS pixels. Defaults to `64`. */
  size?: number;
  /** Lighting hour in `[0..24]`. Triggers night glow emissions for lamps, cabins, fireflies, etc. Defaults to `11`. */
  hour?: number;
  /** Enable 60fps ambient animation (automatically respects `prefers-reduced-motion`). Defaults to `true`. */
  animated?: boolean;
  /** Mirror horizontally. */
  flipX?: boolean;
  /** Language for accessible `aria-label` / title text. Defaults to `"en"`. */
  locale?: PixelStampLocale;
  /** Adds subtle hover lift interaction. */
  interactive?: boolean;
  /** Fixed animation clock in seconds (overrides rAF when provided). */
  time?: number;
}

export function PixelStamp({
  stamp,
  resolution = 64,
  size = 64,
  hour = 11,
  animated = true,
  flipX = false,
  locale = "en",
  interactive = false,
  time,
  className,
  style,
  ...props
}: PixelStampProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const meta = getPixelStampMeta(stamp);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderFrame = (t: number) => {
      if (typeof ctx.clearRect === "function") {
        ctx.clearRect(0, 0, resolution, resolution);
      }
      ctx.imageSmoothingEnabled = false;
      drawPixelStamp({
        id: stamp,
        ctx,
        x: resolution / 2,
        y: resolution,
        size: resolution,
        resolution,
        hour,
        time: t,
        flipX,
      });
    };

    if (typeof time === "number") {
      renderFrame(time);
      return;
    }

    const canAnimate = animated && !prefersReducedMotion();
    if (!canAnimate) {
      renderFrame(0);
      return;
    }

    let rafId = 0;
    const start = typeof performance !== "undefined" ? performance.now() : 0;

    const tick = (now: number) => {
      const elapsed = Math.max(0, (now - start) / 1000);
      renderFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    renderFrame(0);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [stamp, resolution, hour, animated, flipX, time]);

  return (
    <span
      data-slot="pixel-stamp"
      data-stamp={stamp}
      data-category={meta.category}
      data-resolution={resolution}
      data-emits-light={meta.emitsLightAtNight ? "true" : undefined}
      role={props["aria-hidden"] ? undefined : "img"}
      aria-label={props["aria-hidden"] ? undefined : meta.name[locale]}
      title={meta.name[locale]}
      className={cn(
        "inline-flex shrink-0 items-center justify-center align-middle select-none",
        interactive && "transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105",
        className,
      )}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        width={resolution}
        height={resolution}
        className="block h-full w-full nb-pixelated"
        style={{ imageRendering: "pixelated" }}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* PixelStampGallery Component                                                */
/* -------------------------------------------------------------------------- */

export interface PixelStampGalleryProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Initial language for labels and controls. Defaults to `"en"`. */
  locale?: PixelStampLocale;
  /** Default resolution preset (`32` or `64`). Defaults to `64`. */
  defaultResolution?: 32 | 64;
  /** Default lighting hour (`0..24`). Defaults to `11`. */
  defaultHour?: number;
  /** Optional callback fired when a user clicks a stamp card. */
  onSelectStamp?: (stamp: PixelStampMeta) => void;
  /** Animate stamp previews continuously. Defaults to `true`. */
  animated?: boolean;
}

const TIME_PRESETS = [
  { hour: 6.2, en: "Dawn", vi: "Bình minh" },
  { hour: 11, en: "Noon", vi: "Trưa" },
  { hour: 17.6, en: "Sunset", vi: "Hoàng hôn" },
  { hour: 22, en: "Night", vi: "Đêm" },
] as const;

const COPY = {
  en: {
    all: "All",
    title: "Pixel Stamp Library",
    subtitle: "36 Bayer-dithered animated assets · 24h lighting · Transparent PNG",
    lightLabel: "Lighting",
    resolution: "Grid",
    copyJsx: "Copy JSX",
    copied: "Copied!",
    downloadPng: "Download PNG",
    flip: "Flip X",
    glowBadge: "Night Glow",
    layer: "Layer",
    scale: "Scale",
  },
  vi: {
    all: "Tất cả",
    title: "Kho Mảnh Pixel Nghệ Thuật",
    subtitle: "36 mảnh pixel Bayer-dither động · Ánh sáng 24h · Xuất PNG trong suốt",
    lightLabel: "Ánh sáng",
    resolution: "Lưới",
    copyJsx: "Chép JSX",
    copied: "Đã chép!",
    downloadPng: "Tải PNG",
    flip: "Lật ngang",
    glowBadge: "Phát sáng đêm",
    layer: "Tầng",
    scale: "Tỉ lệ",
  },
} as const;

export function PixelStampGallery({
  locale = "en",
  defaultResolution = 64,
  defaultHour = 11,
  onSelectStamp,
  animated = true,
  className,
  ...props
}: PixelStampGalleryProps) {
  const [category, setCategory] = React.useState<PixelStampCategory | "all">("all");
  const [resolution, setResolution] = React.useState<32 | 64>(defaultResolution);
  const [hour, setHour] = React.useState<number>(defaultHour);
  const [selectedId, setSelectedId] = React.useState<PixelStampId>("sakura-tree");
  const [flipPreview, setFlipPreview] = React.useState<boolean>(false);
  const [copied, setCopied] = React.useState<boolean>(false);

  const t = COPY[locale];
  const filtered = React.useMemo(
    () =>
      category === "all"
        ? PIXEL_STAMP_CATALOG
        : PIXEL_STAMP_CATALOG.filter((item) => item.category === category),
    [category],
  );

  const selected = getPixelStampMeta(selectedId);
  const isDarkSky = hour >= 19 || hour < 5.5;
  const backdrop = skyBackdropForHour(hour);

  const jsxSnippet = `<PixelStamp stamp="${selected.id}" resolution={${resolution}} size={96} hour={${Number(hour.toFixed(1))}}${flipPreview ? " flipX" : ""} />`;

  const handleCopyJsx = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(jsxSnippet);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleDownload = () => {
    downloadStampFile(selected.id, {
      resolution,
      size: resolution * 4,
      hour,
      time: 0,
      flipX: flipPreview,
    });
  };

  return (
    <div
      data-slot="pixel-stamp-gallery"
      data-resolution={resolution}
      data-category={category}
      className={cn("nb-frame flex flex-col gap-4 p-4 sm:p-5", className)}
      {...props}
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 border-b-2 border-[var(--nb-border)] pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-[var(--nb-font-display)] text-sm sm:text-base text-[var(--nb-fg)]">
              {t.title}
            </h2>
            <p className="mt-1 text-xs text-[var(--nb-muted)]">{t.subtitle}</p>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label={t.resolution}>
            {([32, 64] as const).map((res) => (
              <button
                key={res}
                type="button"
                onClick={() => setResolution(res)}
                aria-pressed={resolution === res}
                className={cn(
                  "nb-interactive border-2 border-[var(--nb-border)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer",
                  resolution === res
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {res}PX
              </button>
            ))}
          </div>
        </div>

        {/* 24h Lighting Scrubber */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[200px] flex-1 items-center gap-2 text-xs text-[var(--nb-fg)]">
            <span className="shrink-0 font-bold uppercase tracking-wider text-[11px]">
              {t.lightLabel}
            </span>
            <input
              type="range"
              min={0}
              max={24}
              step={0.1}
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              aria-label={t.lightLabel}
              className="w-full accent-[var(--nb-accent)] cursor-pointer"
            />
            <span className="w-12 shrink-0 text-right font-[var(--nb-font-mono)] text-xs font-bold tabular-nums">
              {formatHourLabel(hour)}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-1">
            {TIME_PRESETS.map((preset) => (
              <button
                key={preset.en}
                type="button"
                onClick={() => setHour(preset.hour)}
                className={cn(
                  "nb-interactive border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer",
                  Math.abs(hour - preset.hour) < 0.8
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                {preset[locale]}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Stamp categories">
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => setCategory("all")}
            className={cn(
              "nb-interactive border-2 border-[var(--nb-border)] px-2.5 py-1 text-[11px] font-bold uppercase cursor-pointer",
              category === "all"
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            )}
          >
            {t.all} ({PIXEL_STAMP_CATALOG.length})
          </button>
          {PIXEL_STAMP_CATEGORIES.map((cat) => {
            const count = PIXEL_STAMP_CATALOG.filter((item) => item.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  "nb-interactive border-2 border-[var(--nb-border)] px-2.5 py-1 text-[11px] font-bold uppercase cursor-pointer",
                  category === cat.id
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {cat.label[locale]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Stamp Inspector Bar */}
      <div className="nb-inset flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-24 w-24 shrink-0 items-center justify-center border-2 border-[var(--nb-border)]"
            style={{ background: backdrop }}
          >
            <PixelStamp
              stamp={selected.id}
              resolution={resolution}
              size={88}
              hour={hour}
              flipX={flipPreview}
              animated={animated}
              locale={locale}
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-[var(--nb-font-display)] text-xs sm:text-sm text-[var(--nb-fg)]">
                {selected.name[locale]}
              </span>
              {selected.emitsLightAtNight && (
                <span className="border border-[var(--nb-border)] bg-[var(--nb-warning)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-black">
                  {t.glowBadge}
                </span>
              )}
            </div>
            <p className="mt-1 font-[var(--nb-font-mono)] text-[11px] text-[var(--nb-muted)]">
              id: {selected.id} · {t.layer}: {selected.defaultLayer} · {t.scale}:{" "}
              {selected.defaultScale}x
            </p>
            <code className="mt-1.5 block max-w-full overflow-x-auto bg-[var(--nb-bg)] px-2 py-1 text-[10px] text-[var(--nb-fg)] border border-[var(--nb-border)]">
              {jsxSnippet}
            </code>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFlipPreview((v) => !v)}
            aria-pressed={flipPreview}
            className={cn(
              "nb-interactive border-2 border-[var(--nb-border)] px-3 py-1.5 text-[11px] font-bold uppercase cursor-pointer",
              flipPreview
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            )}
          >
            {t.flip}
          </button>
          <button
            type="button"
            onClick={handleCopyJsx}
            className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 py-1.5 text-[11px] font-bold uppercase text-[var(--nb-fg)] cursor-pointer"
          >
            {copied ? t.copied : t.copyJsx}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="nb-interactive border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-1.5 text-[11px] font-bold uppercase text-[var(--nb-accent-fg)] cursor-pointer"
          >
            {t.downloadPng}
          </button>
        </div>
      </div>

      {/* Stamp Grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
        {filtered.map((item) => {
          const isSelected = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                onSelectStamp?.(item);
              }}
              aria-pressed={isSelected}
              className={cn(
                "nb-interactive group flex flex-col items-center gap-1.5 border-2 p-2 text-center cursor-pointer transition-colors",
                isSelected
                  ? "border-[var(--nb-accent)] bg-[var(--nb-surface-alt)]"
                  : "border-[var(--nb-border)] bg-[var(--nb-surface)]",
              )}
            >
              <div
                className="flex h-20 w-full items-center justify-center border border-[var(--nb-border)]"
                style={{ background: backdrop }}
              >
                <PixelStamp
                  stamp={item.id}
                  resolution={resolution}
                  size={68}
                  hour={hour}
                  animated={animated}
                  locale={locale}
                  aria-hidden="true"
                  className="transition-transform duration-150 group-hover:scale-105"
                />
              </div>
              <span
                className={cn(
                  "line-clamp-1 w-full font-sans text-[11px] font-semibold leading-snug",
                  isDarkSky && isSelected ? "text-[var(--nb-accent)]" : "text-[var(--nb-fg)]",
                )}
              >
                {item.name[locale]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
