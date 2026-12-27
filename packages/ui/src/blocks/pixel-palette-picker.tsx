/**
 * @registry
 * name="pixel-palette-picker"
 * type="block"
 * title="Pixel Palette Picker"
 * description="Recolor a live pixel sprite with curated retro palettes or custom swatches and export GPL/CSS/JSON."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelPaletteSpriteId = "slime-hero" | "star-lantern" | "mini-pagoda";
export type PixelPalettePresetId =
  | "gameboy-dmg"
  | "pico-8-sunset"
  | "sakura-dusk"
  | "cyber-neon"
  | "alpine-dawn"
  | "cozy-paper";
export type PixelPaletteLocale = "en" | "vi";

export interface PixelPalettePreset {
  id: PixelPalettePresetId;
  label: { en: string; vi: string };
  /** 5 swatches ordered: [Dark Ink, Shadow, Midtone, Highlight, Accent] */
  colors: readonly [string, string, string, string, string];
}

export interface PixelPalettePickerProps {
  /** Initial preset ID when uncontrolled (default `sakura-dusk`). */
  defaultPreset?: PixelPalettePresetId;
  /** Controlled 5-color swatch tuple `[ink, shadow, midtone, highlight, accent]`. */
  colors?: readonly string[];
  /** Called whenever the user picks a preset or edits a swatch color. */
  onColorsChange?: (colors: [string, string, string, string, string]) => void;
  /** Initial live sprite preview ID (default `slime-hero`). */
  defaultSprite?: PixelPaletteSpriteId;
  /** Optional CSS variable prefix for CSS export (default `--nb-pal`). */
  cssPrefix?: string;
  /** UI language (`en | vi`, default `en`). */
  locale?: PixelPaletteLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Curated Palettes & Swatch Roles                                            */
/* -------------------------------------------------------------------------- */

export const PIXEL_STUDIO_PALETTES: readonly PixelPalettePreset[] = [
  {
    id: "gameboy-dmg",
    label: { en: "GameBoy DMG", vi: "GameBoy DMG" },
    colors: ["#0f380f", "#306230", "#618c3c", "#9bbc0f", "#e0f8cf"],
  },
  {
    id: "pico-8-sunset",
    label: { en: "PICO-8 Sunset", vi: "Hoàng hôn PICO-8" },
    colors: ["#1d2b53", "#7e2553", "#ff004d", "#ffa300", "#fff1e8"],
  },
  {
    id: "sakura-dusk",
    label: { en: "Sakura Dusk", vi: "Hoàng hôn Sakura" },
    colors: ["#26192c", "#6c3963", "#d46a92", "#ffd6e4", "#ffcf56"],
  },
  {
    id: "cyber-neon",
    label: { en: "Cyber Neon", vi: "Neon Tương lai" },
    colors: ["#0d1021", "#233567", "#00b4d8", "#72efdd", "#ff2a85"],
  },
  {
    id: "alpine-dawn",
    label: { en: "Alpine Dawn", vi: "Bình minh Núi tuyết" },
    colors: ["#162635", "#355c7d", "#6c91bf", "#eaf4fc", "#f67280"],
  },
  {
    id: "cozy-paper",
    label: { en: "Cozy Paper", vi: "Giấy ấm Cổ điển" },
    colors: ["#2c221e", "#6b4f3a", "#b08968", "#f3ead8", "#c8553d"],
  },
];

const SWATCH_ROLE_KEYS = ["ink", "shadow", "midtone", "highlight", "accent"] as const;

/* -------------------------------------------------------------------------- */
/* Original 16×16 Crisp Pixel Sprites (0..4 = swatch index, . = transparent)  */
/* -------------------------------------------------------------------------- */

const SPRITE_MATRICES: Record<PixelPaletteSpriteId, readonly string[]> = {
  "slime-hero": [
    "......0000......",
    ".....044440.....",
    "....00433400....",
    ".....000000.....",
    "....00222200....",
    "...0233222220...",
    "..023322222220..",
    "..022222222220..",
    ".02220022002220.",
    ".02220322032220.",
    ".02422222222420.",
    ".01222211222210.",
    "..011222222110..",
    "..011111111110..",
    "...0011111100...",
    ".....000000.....",
  ],
  "star-lantern": [
    ".......00.......",
    ".......00.......",
    ".....001100.....",
    "....01222210....",
    "...0000000000...",
    "..023333333320..",
    ".01233344333210.",
    ".01233444433210.",
    ".01234444443210.",
    ".01233444433210.",
    ".01233344333210.",
    "..012333333210..",
    "...0000000000...",
    "....01222210....",
    "......0440......",
    "......0404......",
  ],
  "mini-pagoda": [
    ".......04.......",
    ".......00.......",
    "......0110......",
    "....00022000....",
    "...0111221110...",
    ".....033330.....",
    ".....034430.....",
    "...0002222000...",
    "..011122221110..",
    "....03333330....",
    ".00002244220000.",
    "0111122442211110",
    "...0333003330...",
    "...0333003330...",
    "..011111111110..",
    ".00000000000000.",
  ],
};

/* -------------------------------------------------------------------------- */
/* Pure Export & Color Helpers                                                */
/* -------------------------------------------------------------------------- */

function normalizeHex(input: string, fallback = "#000000"): string {
  const cleaned = input.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9a-f]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const safe = normalizeHex(hex);
  const r = Number.parseInt(safe.slice(1, 3), 16);
  const g = Number.parseInt(safe.slice(3, 5), 16);
  const b = Number.parseInt(safe.slice(5, 7), 16);
  return [r, g, b];
}

function toFixedFiveColors(
  colors: readonly string[],
): [string, string, string, string, string] {
  const fallback = PIXEL_STUDIO_PALETTES[0].colors;
  return [
    normalizeHex(colors[0] ?? fallback[0], fallback[0]),
    normalizeHex(colors[1] ?? fallback[1], fallback[1]),
    normalizeHex(colors[2] ?? fallback[2], fallback[2]),
    normalizeHex(colors[3] ?? fallback[3], fallback[3]),
    normalizeHex(colors[4] ?? fallback[4], fallback[4]),
  ];
}

/**
 * Generates a GIMP / Aseprite compatible `.gpl` palette file string.
 */
export function buildGplPalette(
  colors: readonly string[],
  name = "Nibble Studio Palette",
): string {
  const palette = toFixedFiveColors(colors);
  const safeName = name.trim() || "Nibble Studio Palette";
  const lines = [
    "GIMP Palette",
    `Name: ${safeName}`,
    "Columns: 5",
    "#",
  ];
  palette.forEach((hex, idx) => {
    const [r, g, b] = hexToRgb(hex);
    const role = SWATCH_ROLE_KEYS[idx] ?? `color-${idx + 1}`;
    lines.push(
      `${String(r).padStart(3, " ")} ${String(g).padStart(3, " ")} ${String(b).padStart(3, " ")}\t${role}`,
    );
  });
  return `${lines.join("\n")}\n`;
}

/**
 * Generates CSS custom properties for the 5-color studio palette.
 */
export function buildCssPaletteVars(
  colors: readonly string[],
  prefix = "--nb-pal",
): string {
  const palette = toFixedFiveColors(colors);
  const safePrefix = (prefix.trim().startsWith("--") ? prefix.trim() : `--${prefix.trim()}`).replace(
    /[^a-zA-Z0-9_-]/g,
    "-",
  );
  const vars = palette.map((hex, idx) => {
    const role = SWATCH_ROLE_KEYS[idx] ?? `${idx + 1}`;
    return `  ${safePrefix}-${role}: ${hex};`;
  });
  return `:root {\n${vars.join("\n")}\n}`;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore clipboard failures in restricted environments
  }
  return false;
}

function downloadTextSafe(filename: string, content: string, mime: string): boolean {
  if (typeof document === "undefined" || typeof URL === "undefined") return false;
  if (typeof URL.createObjectURL !== "function") return false;
  try {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => {
      if (typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
    }, 0);
    return true;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy (EN / VI)                                                   */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Palette Picker",
    subtitle: "Recolor a live 16×16 sprite with curated palettes or custom swatches.",
    presets: "Presets",
    sprite: "Sprite",
    swatches: "5-Color Ramp",
    reset: "Reset Preset",
    copyCss: "Copy CSS",
    copyJson: "Copy JSON",
    downloadGpl: "Download .gpl",
    copiedCss: "Copied CSS vars!",
    copiedJson: "Copied JSON palette!",
    downloadedGpl: "Downloaded .gpl!",
    copiedHex: (hex: string) => `Copied ${hex.toUpperCase()}`,
    custom: "Custom",
    checker: "Checker BG",
    roles: {
      ink: "Dark Ink",
      shadow: "Shadow",
      midtone: "Midtone",
      highlight: "Highlight",
      accent: "Accent",
    },
    sprites: {
      "slime-hero": "Slime Hero",
      "star-lantern": "Star Lantern",
      "mini-pagoda": "Mini Pagoda",
    },
  },
  vi: {
    title: "Bộ Phối Bảng Màu Pixel",
    subtitle: "Đổi màu trực tiếp sprite 16×16 bằng bảng màu cổ điển hoặc mã hex riêng.",
    presets: "Bảng màu sẵn",
    sprite: "Nhân vật mẫu",
    swatches: "Dải 5 sắc độ",
    reset: "Khôi phục mẫu",
    copyCss: "Copy CSS",
    copyJson: "Copy JSON",
    downloadGpl: "Tải .gpl",
    copiedCss: "Đã sao chép biến CSS!",
    copiedJson: "Đã sao chép JSON!",
    downloadedGpl: "Đã tải tệp .gpl!",
    copiedHex: (hex: string) => `Đã chép ${hex.toUpperCase()}`,
    custom: "Tùy chỉnh",
    checker: "Nền ô cờ",
    roles: {
      ink: "Viền đậm",
      shadow: "Bóng tối",
      midtone: "Trung tính",
      highlight: "Điểm sáng",
      accent: "Nhấn mạnh",
    },
    sprites: {
      "slime-hero": "Slime Anh hùng",
      "star-lantern": "Đèn lồng sao",
      "mini-pagoda": "Chùa nhỏ",
    },
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Crisp SVG Sprite Renderer                                                  */
/* -------------------------------------------------------------------------- */

function PaletteSpriteSvg({
  spriteId,
  colors,
  label,
}: {
  spriteId: PixelPaletteSpriteId;
  colors: readonly [string, string, string, string, string];
  label: string;
}) {
  const rows = SPRITE_MATRICES[spriteId];
  return (
    <svg
      viewBox="0 0 16 16"
      role="img"
      aria-label={label}
      data-slot="palette-sprite-svg"
      data-sprite={spriteId}
      shapeRendering="crispEdges"
      className="nb-pixelated block h-full w-full"
      style={{ imageRendering: "pixelated" }}
    >
      {rows.map((row, y) =>
        Array.from(row).map((cell, x) => {
          if (cell === ".") return null;
          const idx = Number.parseInt(cell, 10);
          const fill = colors[idx] ?? colors[0];
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={fill}
            />
          );
        }),
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelPalettePicker({
  defaultPreset = "sakura-dusk",
  colors: controlledColors,
  onColorsChange,
  defaultSprite = "slime-hero",
  cssPrefix = "--nb-pal",
  locale = "en",
  className,
}: PixelPalettePickerProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const initialPreset =
    PIXEL_STUDIO_PALETTES.find((p) => p.id === defaultPreset) ??
    PIXEL_STUDIO_PALETTES[2];

  const [activePresetId, setActivePresetId] = React.useState<PixelPalettePresetId>(
    initialPreset.id,
  );
  const [isCustom, setIsCustom] = React.useState(false);
  const [internalColors, setInternalColors] = React.useState<
    [string, string, string, string, string]
  >(() => [...initialPreset.colors] as [string, string, string, string, string]);
  const [spriteId, setSpriteId] = React.useState<PixelPaletteSpriteId>(defaultSprite);
  const [showChecker, setShowChecker] = React.useState(true);
  const [status, setStatus] = React.useState<string | null>(null);

  const colors = React.useMemo(
    () => (controlledColors ? toFixedFiveColors(controlledColors) : internalColors),
    [controlledColors, internalColors],
  );

  React.useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(null), 2200);
    return () => window.clearTimeout(id);
  }, [status]);

  const commitColors = (
    next: [string, string, string, string, string],
    markCustom: boolean,
  ) => {
    if (controlledColors === undefined) {
      setInternalColors(next);
    }
    setIsCustom(markCustom);
    onColorsChange?.(next);
  };

  const handleSelectPreset = (preset: PixelPalettePreset) => {
    setActivePresetId(preset.id);
    commitColors([...preset.colors] as [string, string, string, string, string], false);
    playSound("toggle");
  };

  const handleSwatchChange = (index: number, rawHex: string) => {
    const next = [...colors] as [string, string, string, string, string];
    next[index] = normalizeHex(rawHex, next[index]);
    commitColors(next, true);
  };

  const handleResetPreset = () => {
    const preset =
      PIXEL_STUDIO_PALETTES.find((p) => p.id === activePresetId) ??
      PIXEL_STUDIO_PALETTES[0];
    commitColors([...preset.colors] as [string, string, string, string, string], false);
    playSound("blip");
  };

  const handleCopyHex = async (hex: string) => {
    await copyTextSafe(hex.toUpperCase());
    setStatus(t.copiedHex(hex));
    playSound("click");
  };

  const handleCopyCss = async () => {
    const css = buildCssPaletteVars(colors, cssPrefix);
    await copyTextSafe(css);
    setStatus(t.copiedCss);
    playSound("confirm");
  };

  const handleCopyJson = async () => {
    const activePreset = PIXEL_STUDIO_PALETTES.find((p) => p.id === activePresetId);
    const payload = {
      name: isCustom ? "custom" : activePreset?.id ?? "custom",
      roles: {
        ink: colors[0],
        shadow: colors[1],
        midtone: colors[2],
        highlight: colors[3],
        accent: colors[4],
      },
      colors,
    };
    await copyTextSafe(JSON.stringify(payload, null, 2));
    setStatus(t.copiedJson);
    playSound("confirm");
  };

  const handleDownloadGpl = () => {
    const activePreset = PIXEL_STUDIO_PALETTES.find((p) => p.id === activePresetId);
    const slug = isCustom ? "custom-palette" : activePreset?.id ?? "nibble-palette";
    const gpl = buildGplPalette(colors, slug);
    downloadTextSafe(`${slug}.gpl`, gpl, "text/plain;charset=utf-8");
    setStatus(t.downloadedGpl);
    playSound("confirm");
  };

  return (
    <section
      data-slot="pixel-palette-picker"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] sm:p-4",
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="nb-font-display text-base font-bold leading-snug tracking-wide sm:text-lg">
              {t.title}
            </h3>
            <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
              {isCustom ? t.custom : activePresetId}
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
          <p className="nb-font-mono mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetPreset}
          className="nb-interactive nb-font-mono shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[11px] font-bold"
        >
          {t.reset}
        </button>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[196px_minmax(0,1fr)]">
        {/* Live Sprite Preview Column */}
        <div className="flex min-w-0 flex-col gap-2">
          <div
            className={cn(
              "nb-inset relative mx-auto flex h-44 w-44 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] p-3 sm:h-48 sm:w-48",
              showChecker ? "bg-[var(--nb-bg)]" : "bg-[var(--nb-surface-alt)]",
            )}
            style={
              showChecker
                ? {
                    backgroundImage:
                      "linear-gradient(45deg, color-mix(in srgb, var(--nb-border) 12%, transparent) 25%, transparent 25%), linear-gradient(-45deg, color-mix(in srgb, var(--nb-border) 12%, transparent) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, color-mix(in srgb, var(--nb-border) 12%, transparent) 75%), linear-gradient(-45deg, transparent 75%, color-mix(in srgb, var(--nb-border) 12%, transparent) 75%)",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
                  }
                : undefined
            }
          >
            <PaletteSpriteSvg
              spriteId={spriteId}
              colors={colors}
              label={`${t.sprites[spriteId]} 16x16`}
            />
          </div>

          {/* Sprite Selector */}
          <div className="grid grid-cols-3 gap-1" role="group" aria-label={t.sprite}>
            {(["slime-hero", "star-lantern", "mini-pagoda"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSpriteId(id);
                  playSound("blip");
                }}
                aria-pressed={spriteId === id}
                className={cn(
                  "nb-interactive nb-font-mono truncate border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-1.5 py-1 text-[10px] font-bold leading-snug",
                  spriteId === id
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
                title={t.sprites[id]}
              >
                {t.sprites[id].split(" ")[0]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowChecker((v) => !v);
              playSound("click");
            }}
            aria-pressed={showChecker}
            className="nb-interactive nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-1 text-[10px] font-bold text-[var(--nb-muted)]"
          >
            {t.checker}: {showChecker ? "ON" : "OFF"}
          </button>
        </div>

        {/* Presets + Editable Swatches Column */}
        <div className="flex min-w-0 flex-col gap-3">
          {/* Curated Presets */}
          <div>
            <span className="nb-font-mono mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {t.presets}
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {PIXEL_STUDIO_PALETTES.map((preset) => {
                const isSelected = !isCustom && activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    aria-pressed={isSelected}
                    className={cn(
                      "nb-interactive flex min-w-0 flex-col gap-1 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] p-1.5 text-left",
                      isSelected
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    <span className="flex h-3 w-full overflow-hidden border border-[var(--nb-border)]">
                      {preset.colors.map((hex, i) => (
                        <span
                          key={`${preset.id}-${i}`}
                          className="h-full flex-1"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                    <span className="nb-font-mono truncate text-[10px] font-bold leading-snug">
                      {preset.label[locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editable 5-Swatch Row */}
          <div>
            <span className="nb-font-mono mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {t.swatches}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {SWATCH_ROLE_KEYS.map((role, idx) => {
                const hex = colors[idx];
                const roleLabel = t.roles[role];
                return (
                  <div
                    key={role}
                    className="nb-surface flex min-w-0 flex-col gap-1 bg-[var(--nb-surface-alt)] p-1.5"
                  >
                    <label className="relative block h-10 w-full cursor-pointer overflow-hidden border border-[var(--nb-border)]">
                      <span className="sr-only">{roleLabel}</span>
                      <input
                        type="color"
                        aria-label={`${roleLabel} color`}
                        value={hex}
                        onChange={(e) => handleSwatchChange(idx, e.target.value)}
                        className="absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0"
                        style={{ backgroundColor: hex }}
                      />
                    </label>
                    <span className="nb-font-mono truncate text-[10px] font-bold leading-snug text-[var(--nb-muted)]">
                      {roleLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyHex(hex)}
                      data-slot={`palette-hex-${idx}`}
                      className="nb-interactive nb-font-mono truncate border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1 py-0.5 text-[10px] font-bold uppercase tabular-nums"
                      title={hex.toUpperCase()}
                    >
                      {hex.toUpperCase()}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export Action Bar */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--nb-border)]/40 pt-2.5">
            <button
              type="button"
              onClick={handleCopyCss}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-1.5 text-xs font-bold text-[var(--nb-accent-fg)]"
            >
              {t.copyCss}
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5 text-xs font-bold"
            >
              {t.copyJson}
            </button>
            <button
              type="button"
              onClick={handleDownloadGpl}
              className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 py-1.5 text-xs font-bold"
            >
              {t.downloadGpl}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
