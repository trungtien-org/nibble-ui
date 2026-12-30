/**
 * @registry
 * name="pixel-vfx-studio"
 * type="block"
 * title="Pixel VFX Studio"
 * description="Deterministic seeded pixel VFX sprite-sheet generator (16 effects across Elements, Combat, Arcane & Arcade) with procedural 6-stage node pipeline, Mirror X, PNG export, and Aseprite-compatible JSON atlas."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import { useViewportAnimation } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelVfxCategory = "elements" | "combat" | "arcane" | "arcade";
export type PixelVfxFilterCategory = "all" | PixelVfxCategory;

export type PixelVfxEffect =
  // Elements (6)
  | "fusion-core"
  | "fire"
  | "smoke"
  | "water-splash"
  | "frost-nova"
  | "lightning-strike"
  // Combat (3)
  | "sparks"
  | "explosion"
  | "slash-arc"
  // Arcane & Cosmic (4)
  | "magic"
  | "black-hole"
  | "arcane-portal"
  | "healing-ring"
  // Arcade & UI (3)
  | "coin-burst"
  | "confetti-pop"
  | "glitch-wipe";

export type PixelVfxPalette =
  | "amber"
  | "cyan"
  | "magenta"
  | "emerald"
  | "ash"
  | "plasma";

export type PixelVfxFrameSize = 24 | 32 | 48 | 64;
export type PixelVfxFrameCount = 6 | 8 | 12 | 16;
export type PixelVfxFps = 8 | 12 | 24;
export type PixelVfxExportFormat = "strip" | "grid";
export type PixelVfxPipelineStage =
  | "source"
  | "distort"
  | "colorize"
  | "bloom"
  | "outline"
  | "posterize";

export interface PixelVfxStageFlags {
  distort: boolean;
  colorize: boolean;
  bloom: boolean;
  outline: boolean;
  posterize: boolean;
}

export interface RenderPixelVfxOptions {
  effect: PixelVfxEffect;
  seed: number;
  frameIndex: number;
  frameCount: number;
  size: number;
  wind?: number;
  palette: PixelVfxPalette;
  flipX?: boolean;
  stages?: Partial<PixelVfxStageFlags>;
  /** Stops rendering after the given stage for pipeline thumbnail previews. */
  stopAfter?: PixelVfxPipelineStage;
}

export interface PixelVfxFrameBuffer {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface PixelVfxCanvasProps
  extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "width" | "height"> {
  effect: PixelVfxEffect;
  seed: number;
  frameIndex: number;
  frameCount: number;
  size: number;
  wind?: number;
  palette: PixelVfxPalette;
  flipX?: boolean;
  stages?: Partial<PixelVfxStageFlags>;
  stopAfter?: PixelVfxPipelineStage;
  displaySize?: number;
}

export interface PixelVfxExportMeta {
  effect: PixelVfxEffect;
  seed: number;
  frameSize: number;
  frames: number;
  palette: PixelVfxPalette;
  width: number;
  height: number;
  format: PixelVfxExportFormat;
  flipX: boolean;
}

export interface BuildAsepriteAtlasOptions {
  effect: PixelVfxEffect;
  seed: number;
  frameSize: number;
  frameCount: number;
  fps: number;
  palette?: PixelVfxPalette;
  format?: PixelVfxExportFormat;
  flipX?: boolean;
  wind?: number;
  pivot?: { x: number; y: number };
  image?: string;
}

export interface PixelVfxAsepriteFrame {
  frame: { x: number; y: number; w: number; h: number };
  rotated: boolean;
  trimmed: boolean;
  spriteSourceSize: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
  pivot: { x: number; y: number };
  duration: number;
}

export interface PixelVfxAsepriteAtlas {
  frames: Record<string, PixelVfxAsepriteFrame>;
  meta: {
    app: "nibble-ui";
    version: "1.0";
    image: string;
    format: "RGBA8888";
    size: { w: number; h: number };
    scale: "1";
    fps: number;
    columns: number;
    rows: number;
    effect: PixelVfxEffect;
    category: PixelVfxCategory;
    seed: number;
    palette?: PixelVfxPalette;
    flipX: boolean;
    wind: number;
    pivot: { x: number; y: number };
    frameTags: Array<{
      name: string;
      from: number;
      to: number;
      direction: "forward";
    }>;
  };
}

export interface PixelVfxStudioProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  defaultEffect?: PixelVfxEffect;
  defaultSeed?: number;
  defaultFrameSize?: PixelVfxFrameSize;
  defaultFrames?: PixelVfxFrameCount;
  defaultFps?: PixelVfxFps;
  defaultWind?: number;
  defaultPalette?: PixelVfxPalette;
  defaultFlipX?: boolean;
  showPipeline?: boolean;
  autoPlay?: boolean;
  locale?: "en" | "vi";
  onExport?: (dataUrl: string, format: PixelVfxExportFormat, meta: PixelVfxExportMeta) => void;
  onExportAtlas?: (atlas: PixelVfxAsepriteAtlas, json: string) => void;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Color Ramps                                                    */
/* -------------------------------------------------------------------------- */

type RGB = readonly [number, number, number];

const DEFAULT_STAGES: PixelVfxStageFlags = {
  distort: true,
  colorize: true,
  bloom: true,
  outline: true,
  posterize: true,
};

export const PIXEL_VFX_CATEGORIES: readonly PixelVfxCategory[] = [
  "elements",
  "combat",
  "arcane",
  "arcade",
];

export const PIXEL_VFX_EFFECT_CATEGORY: Record<PixelVfxEffect, PixelVfxCategory> = {
  "fusion-core": "elements",
  fire: "elements",
  smoke: "elements",
  "water-splash": "elements",
  "frost-nova": "elements",
  "lightning-strike": "elements",
  sparks: "combat",
  explosion: "combat",
  "slash-arc": "combat",
  magic: "arcane",
  "black-hole": "arcane",
  "arcane-portal": "arcane",
  "healing-ring": "arcane",
  "coin-burst": "arcade",
  "confetti-pop": "arcade",
  "glitch-wipe": "arcade",
};

export const PIXEL_VFX_EFFECT_ORDER: readonly PixelVfxEffect[] = [
  // Elements (6)
  "fusion-core",
  "fire",
  "smoke",
  "water-splash",
  "frost-nova",
  "lightning-strike",
  // Combat (3)
  "sparks",
  "explosion",
  "slash-arc",
  // Arcane & Cosmic (4)
  "magic",
  "black-hole",
  "arcane-portal",
  "healing-ring",
  // Arcade & UI (3)
  "coin-burst",
  "confetti-pop",
  "glitch-wipe",
];

const FILTER_ORDER: readonly PixelVfxFilterCategory[] = [
  "all",
  "elements",
  "combat",
  "arcane",
  "arcade",
];

const PALETTE_ORDER: readonly PixelVfxPalette[] = [
  "plasma",
  "amber",
  "cyan",
  "magenta",
  "emerald",
  "ash",
];

const FRAME_SIZES: readonly PixelVfxFrameSize[] = [24, 32, 48, 64];
const FRAME_COUNTS: readonly PixelVfxFrameCount[] = [6, 8, 12, 16];
const FPS_OPTIONS: readonly PixelVfxFps[] = [8, 12, 24];

const PIPELINE_STAGES: readonly PixelVfxPipelineStage[] = [
  "source",
  "distort",
  "colorize",
  "bloom",
  "outline",
  "posterize",
];

/** 6-step ramps from darkest outline ink (index 0) to incandescent core (index 5). */
const PALETTE_RAMPS: Record<PixelVfxPalette, readonly RGB[]> = {
  amber: [
    [34, 14, 16],
    [104, 24, 22],
    [186, 56, 20],
    [242, 122, 24],
    [255, 204, 68],
    [255, 250, 214],
  ],
  cyan: [
    [10, 22, 42],
    [16, 62, 108],
    [24, 124, 182],
    [54, 198, 232],
    [146, 240, 252],
    [238, 254, 255],
  ],
  magenta: [
    [28, 10, 38],
    [82, 22, 104],
    [152, 34, 162],
    [222, 68, 188],
    [255, 152, 224],
    [255, 238, 250],
  ],
  emerald: [
    [10, 28, 22],
    [16, 72, 52],
    [26, 134, 86],
    [62, 202, 122],
    [154, 242, 164],
    [234, 255, 232],
  ],
  ash: [
    [22, 24, 30],
    [52, 56, 68],
    [92, 98, 114],
    [144, 152, 168],
    [198, 206, 218],
    [242, 246, 250],
  ],
  plasma: [
    [22, 12, 46],
    [76, 24, 132],
    [164, 42, 186],
    [255, 92, 120],
    [255, 196, 86],
    [244, 252, 255],
  ],
};

const GRAYSCALE_RAMP: readonly RGB[] = [
  [18, 20, 26],
  [54, 58, 66],
  [98, 102, 110],
  [152, 156, 162],
  [208, 210, 216],
  [248, 248, 250],
];

/** Bright festive hues for multi-color confetti pieces (colorize mode). */
const CONFETTI_COLORS: readonly RGB[] = [
  [255, 208, 66], // gold
  [255, 88, 122], // coral
  [64, 224, 255], // cyan
  [88, 242, 152], // mint
  [204, 116, 255], // violet
  [255, 246, 218], // cream
];

const GLITCH_RGB_ACCENTS: readonly RGB[] = [
  [48, 242, 255], // cyber cyan
  [255, 62, 165], // hot magenta
  [255, 248, 240], // flash white
  [112, 255, 148], // phosphor green
];

const VOID_BLACK_RGB: RGB = [6, 5, 12];

/** Crisp retro gold ramp for arcade coins so they never read as orange fire. */
const GOLD_COIN_RAMP: readonly RGB[] = [
  [48, 24, 8],     // dark bronze ink
  [136, 68, 12],   // bronze rim
  [212, 134, 18],  // deep gold
  [248, 192, 42],  // bright arcade gold
  [255, 228, 102], // polished highlight
  [255, 252, 214], // specular glint
];

const DEFAULT_PALETTE_FOR_EFFECT: Record<PixelVfxEffect, PixelVfxPalette> = {
  "fusion-core": "plasma",
  fire: "amber",
  smoke: "ash",
  "water-splash": "cyan",
  "frost-nova": "cyan",
  "lightning-strike": "cyan",
  sparks: "amber",
  explosion: "amber",
  "slash-arc": "plasma",
  magic: "magenta",
  "black-hole": "plasma",
  "arcane-portal": "magenta",
  "healing-ring": "emerald",
  "coin-burst": "amber",
  "confetti-pop": "magenta",
  "glitch-wipe": "cyan",
};

const LABELS = {
  en: {
    title: "Pixel VFX Studio",
    subtitle: "16 seeded procedural sprite-sheet effects",
    play: "Play",
    pause: "Pause",
    flipX: "Flip X",
    exportStrip: "PNG Strip",
    exportGrid: "PNG Grid",
    exportAseprite: "Aseprite JSON",
    exported: "Exported",
    exportedAtlas: "Exported Aseprite JSON",
    effect: "Effect",
    palette: "Palette",
    seed: "Seed",
    randomize: "Random",
    size: "Size",
    frames: "Frames",
    fps: "FPS",
    wind: "Wind",
    pipeline: "Node Pipeline",
    hidePipeline: "Hide Nodes",
    showPipeline: "Show Nodes",
    filmstrip: "Sprite Filmstrip",
    gridOverlay: "Grid",
    categories: {
      all: "All (16)",
      elements: "Elements",
      combat: "Combat",
      arcane: "Arcane",
      arcade: "Arcade",
    } as Record<PixelVfxFilterCategory, string>,
    effects: {
      "fusion-core": "Fusion Core",
      fire: "Fire",
      smoke: "Smoke",
      "water-splash": "Water Splash",
      "frost-nova": "Frost Nova",
      "lightning-strike": "Lightning Strike",
      sparks: "Sparks",
      explosion: "Explosion",
      "slash-arc": "Slash Arc",
      magic: "Magic",
      "black-hole": "Black Hole",
      "arcane-portal": "Arcane Portal",
      "healing-ring": "Healing Ring",
      "coin-burst": "Coin Burst",
      "confetti-pop": "Confetti Pop",
      "glitch-wipe": "Glitch Wipe",
    } as Record<PixelVfxEffect, string>,
    palettes: {
      plasma: "Plasma",
      amber: "Amber",
      cyan: "Cyan",
      magenta: "Magenta",
      emerald: "Emerald",
      ash: "Ash",
    } as Record<PixelVfxPalette, string>,
    stages: {
      source: "Source",
      distort: "Distort",
      colorize: "Colorize",
      bloom: "Bloom",
      outline: "Outline",
      posterize: "Posterize",
    } as Record<PixelVfxPipelineStage, string>,
  },
  vi: {
    title: "Studio VFX Pixel",
    subtitle: "16 hiệu ứng sprite sheet có hạt giống",
    play: "Chạy",
    pause: "Dừng",
    flipX: "Lật X",
    exportStrip: "Xuất Dải PNG",
    exportGrid: "Xuất Lưới PNG",
    exportAseprite: "Aseprite JSON",
    exported: "Đã xuất",
    exportedAtlas: "Đã xuất Aseprite JSON",
    effect: "Hiệu ứng",
    palette: "Bảng màu",
    seed: "Hạt giống",
    randomize: "Ngẫu nhiên",
    size: "Cỡ frame",
    frames: "Số frame",
    fps: "FPS",
    wind: "Gió",
    pipeline: "Chuỗi Node Xử Lý",
    hidePipeline: "Ẩn Node",
    showPipeline: "Hiện Node",
    filmstrip: "Dải Sprite Sheet",
    gridOverlay: "Lưới",
    categories: {
      all: "Tất cả (16)",
      elements: "Nguyên tố",
      combat: "Chiến đấu",
      arcane: "Huyền bí",
      arcade: "Arcade",
    } as Record<PixelVfxFilterCategory, string>,
    effects: {
      "fusion-core": "Lõi Plasma",
      fire: "Lửa",
      smoke: "Khói",
      "water-splash": "Nước bắn",
      "frost-nova": "Bùng nổ băng",
      "lightning-strike": "Sét đánh",
      sparks: "Tia lửa",
      explosion: "Vụ nổ",
      "slash-arc": "Nhát chém",
      magic: "Phép thuật",
      "black-hole": "Hố đen",
      "arcane-portal": "Cổng không gian",
      "healing-ring": "Vòng hồi máu",
      "coin-burst": "Xu vàng bắn",
      "confetti-pop": "Pháo giấy",
      "glitch-wipe": "Nhiễu Glitch",
    } as Record<PixelVfxEffect, string>,
    palettes: {
      plasma: "Plasma",
      amber: "Hổ phách",
      cyan: "Xanh lam",
      magenta: "Hồng tím",
      emerald: "Ngọc lục",
      ash: "Tro xám",
    } as Record<PixelVfxPalette, string>,
    stages: {
      source: "Nguồn",
      distort: "Biến dạng",
      colorize: "Tô màu",
      bloom: "Phát sáng",
      outline: "Viền nét",
      posterize: "Phân tầng",
    } as Record<PixelVfxPipelineStage, string>,
  },
};

/* -------------------------------------------------------------------------- */
/* Deterministic Math & Noise Helpers                                         */
/* -------------------------------------------------------------------------- */

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function bayerThreshold(x: number, y: number): number {
  return (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
}

function hash2d(ix: number, iy: number, seed: number): number {
  let n =
    Math.imul(ix, 374761393) +
    Math.imul(iy, 668265263) +
    Math.imul(seed | 0, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm3(x: number, y: number, seed: number): number {
  return (
    smoothNoise(x, y, seed) * 0.56 +
    smoothNoise(x * 2.03 + 7.1, y * 2.03 - 3.7, seed + 17) * 0.29 +
    smoothNoise(x * 4.07 - 5.3, y * 4.07 + 9.2, seed + 43) * 0.15
  );
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): { dist: number; proj: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy + 1e-8;
  const proj = clamp01(((px - ax) * dx + (py - ay) * dy) / lenSq);
  const cx = ax + dx * proj;
  const cy = ay + dy * proj;
  return { dist: Math.hypot(px - cx, py - cy), proj };
}

function sampleRamp(ramp: readonly RGB[], value: number): RGB {
  const t = clamp01(value) * (ramp.length - 1);
  const idx = Math.floor(t);
  const next = Math.min(ramp.length - 1, idx + 1);
  const frac = t - idx;
  const a = ramp[idx];
  const b = ramp[next];
  return [
    a[0] + (b[0] - a[0]) * frac,
    a[1] + (b[1] - a[1]) * frac,
    a[2] + (b[2] - a[2]) * frac,
  ];
}

function sampleRampStepped(ramp: readonly RGB[], value: number, x: number, y: number): RGB {
  const t = clamp01(value) * (ramp.length - 1);
  const idx = Math.floor(t);
  const frac = t - idx;
  if (idx >= ramp.length - 1) return ramp[ramp.length - 1];
  return frac > bayerThreshold(x, y) ? ramp[idx + 1] : ramp[idx];
}

/* -------------------------------------------------------------------------- */
/* Pure Deterministic VFX Field Generator (16 original algorithms)            */
/* -------------------------------------------------------------------------- */

interface FieldSample {
  intensity: number;
  core: number;
  alt: number;
  /** 1 = opaque dark void cutout (e.g. black hole event horizon). */
  voidCut?: number;
  /** Optional custom tint slot (1..N) used by confetti & glitch effects when colorize is on. */
  accentSlot?: number;
}

interface BoltSegment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  thickness: number;
}

/** Precompute deterministic jagged lightning segments once per frame. */
function buildLightningBolt(seed: number, phaseIndex: number, wind: number): BoltSegment[] {
  const rand = mulberry32((seed ^ 0x3b71) + phaseIndex * 1013);
  const segments: BoltSegment[] = [];
  const steps = 8;
  const topX = (rand() - 0.5) * 0.34 - wind * 0.14;
  const hitX = (rand() - 0.5) * 0.18 + wind * 0.16;

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const baseX = topX + (hitX - topX) * f;
    const jitter = i === 0 || i === steps ? 0 : (rand() - 0.5) * 0.44;
    pts.push({ x: baseX + jitter, y: -0.96 + f * 1.62 });
  }

  for (let i = 0; i < steps; i++) {
    segments.push({
      ax: pts[i].x,
      ay: pts[i].y,
      bx: pts[i + 1].x,
      by: pts[i + 1].y,
      thickness: 0.085 - (i / steps) * 0.015,
    });

    // Side branches at intermediate joints
    if (i >= 1 && i <= steps - 2 && rand() > 0.38) {
      const dir = rand() > 0.5 ? 1 : -1;
      const midX = pts[i].x + dir * (0.18 + rand() * 0.18);
      const midY = pts[i].y + 0.16 + rand() * 0.12;
      segments.push({
        ax: pts[i].x,
        ay: pts[i].y,
        bx: midX,
        by: midY,
        thickness: 0.046,
      });
      segments.push({
        ax: midX,
        ay: midY,
        bx: midX + dir * (0.12 + rand() * 0.16),
        by: midY + 0.14 + rand() * 0.14,
        thickness: 0.032,
      });
    }
  }
  return segments;
}

interface EffectContext {
  lightningBolt: BoltSegment[] | null;
  lightningPulse: number;
  lightningHitX: number;
}

function buildEffectContext(
  effect: PixelVfxEffect,
  seed: number,
  t: number,
  wind: number,
): EffectContext {
  if (effect === "lightning-strike") {
    const subPhase = Math.floor(t * 3) % 3;
    const bolt = buildLightningBolt(seed, subPhase, wind);
    const localT = (t * 3) % 1;
    // Strong flash right on impact, crisp crackling decay
    const pulse = localT < 0.15 ? 1 : localT < 0.55 ? 0.92 - (localT - 0.15) * 0.8 : 0.42 + 0.28 * Math.sin(localT * 18);
    const last = bolt.find((s) => Math.abs(s.by - 0.66) < 0.04);
    return {
      lightningBolt: bolt,
      lightningPulse: clamp01(pulse),
      lightningHitX: last ? last.bx : 0,
    };
  }
  return { lightningBolt: null, lightningPulse: 0, lightningHitX: 0 };
}

function evaluateEffectField(
  effect: PixelVfxEffect,
  nx: number,
  ny: number,
  t: number,
  seed: number,
  wind: number,
  distortEnabled: boolean,
  ctx: EffectContext,
): FieldSample {
  const tau = Math.PI * 2;
  const cosT = Math.cos(t * tau);
  const sinT = Math.sin(t * tau);

  // Stage 2: distort coordinates
  let sx = nx;
  let sy = ny;
  if (distortEnabled) {
    const r2 = nx * nx + ny * ny;
    if (effect === "fusion-core") {
      const pulse = 1 + 0.08 * Math.sin(t * tau * 2);
      const barrel = 1 + 0.34 * r2 * pulse;
      sx = nx * barrel + Math.sin(ny * 7 + t * tau) * 0.045;
      sy = ny * barrel + Math.cos(nx * 7 - t * tau) * 0.045;
    } else if (effect === "magic") {
      const ang = Math.atan2(ny, nx);
      const twist = (1 - Math.min(1, Math.sqrt(r2))) * 0.55;
      const ca = Math.cos(twist);
      const sa = Math.sin(twist);
      sx = nx * ca - ny * sa + Math.sin(ang * 4 + t * tau) * 0.025;
      sy = nx * sa + ny * ca + Math.cos(ang * 4 - t * tau) * 0.025;
    } else if (effect === "smoke" || effect === "fire") {
      const swirl = fbm3(nx * 2.6 + cosT * 0.55, ny * 2.6 + sinT * 0.55 - t * 2, seed + 11) - 0.5;
      sx = nx + swirl * (effect === "smoke" ? 0.34 : 0.24);
      sy = ny + (fbm3(nx * 2.4 - 4, ny * 2.4 + cosT * 0.5, seed + 29) - 0.5) * 0.16;
    } else if (effect === "water-splash") {
      sx = nx + Math.sin(ny * 10 + t * tau) * 0.04;
      sy = ny + Math.cos(nx * 8 - t * tau) * 0.03;
    } else if (effect === "explosion") {
      const blast = fbm3(nx * 3.1 + cosT * 0.4, ny * 3.1 + sinT * 0.4, seed + 23) - 0.5;
      sx = nx + blast * 0.18;
      sy = ny + blast * 0.18;
    } else if (effect === "arcane-portal") {
      const twist = (1 - Math.min(1, Math.sqrt(r2))) * 0.38 * Math.sin(t * tau + 0.6);
      const ca = Math.cos(twist);
      const sa = Math.sin(twist);
      sx = nx * ca - ny * sa;
      sy = nx * sa + ny * ca;
    } else if (effect === "frost-nova") {
      // Subtle crystalline ripple keep edges razor sharp
      const r = Math.sqrt(r2);
      const ripple = Math.sin(r * 16 - t * tau) * 0.014;
      sx = nx * (1 + ripple);
      sy = ny * (1 + ripple);
    } else if (
      effect === "black-hole" ||
      effect === "lightning-strike" ||
      effect === "slash-arc" ||
      effect === "healing-ring" ||
      effect === "coin-burst" ||
      effect === "confetti-pop" ||
      effect === "glitch-wipe"
    ) {
      // Keep crisp geometric silhouettes directly in effect logic
      sx = nx;
      sy = ny;
    } else {
      const n = fbm3(nx * 3 + cosT, ny * 3 + sinT, seed + 7) - 0.5;
      sx = nx + n * 0.08;
      sy = ny + n * 0.08;
    }
  }

  let intensity = 0;
  let core = 0;
  let alt = 0;
  let voidCut = 0;
  let accentSlot = 0;

  /* ------------------------------------------------------------------------ */
  /* ELEMENTS (6)                                                             */
  /* ------------------------------------------------------------------------ */
  if (effect === "fusion-core") {
    const r = Math.sqrt(sx * sx + sy * sy);
    const angle = Math.atan2(sy, sx);
    const n1 = fbm3(sx * 3.8 + cosT * 0.9, sy * 3.8 + sinT * 0.9, seed);
    const n2 = fbm3(sx * 6.2 - sinT * 1.1, sy * 6.2 + cosT * 1.1, seed + 31);

    const coreR = 0.42 + (n1 - 0.5) * 0.12 + 0.03 * Math.sin(t * tau * 2);
    if (r < coreR + 0.18) {
      const coreFalloff = clamp01(1 - r / coreR);
      const stripes = Math.sin(angle * 5 + r * 14 - t * tau * 2 + n2 * 3.2) * 0.5 + 0.5;
      const body = Math.pow(coreFalloff, 0.85) * (0.68 + 0.34 * stripes + 0.18 * n1);
      intensity = Math.max(intensity, body);
      core = Math.max(core, clamp01(1 - r / (coreR * 0.58)) * 0.95);
    }

    for (let i = 0; i < 3; i++) {
      const tilt = (i * Math.PI) / 3 + t * tau * 0.5 * (i % 2 === 0 ? 1 : -1) + (seed % 7) * 0.13;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const rx = sx * ct - sy * st;
      const ry = (sx * st + sy * ct) / 0.36;
      const er = Math.sqrt(rx * rx + ry * ry);
      const targetR = 0.72 + (i - 1) * 0.04;
      const dist = Math.abs(er - targetR);
      const thickness = 0.075 + 0.025 * Math.sin(angle * 2 + i * 2 + t * tau);
      if (dist < thickness) {
        const ringVal = clamp01(1 - dist / thickness);
        const frontBoost = ry >= 0 ? 1 : 0.52;
        const arc = Math.pow(ringVal, 0.9) * (0.58 + 0.42 * n2) * frontBoost;
        intensity = Math.max(intensity, arc * 0.92);
        alt = Math.max(alt, ringVal * 0.85);
      }
    }

    const aura = clamp01(1 - r / 0.95);
    intensity = Math.max(intensity, Math.pow(aura, 2.2) * (0.48 + 0.25 * n1));
  } else if (effect === "fire") {
    const rise = clamp01((0.88 - sy) / 1.65);
    const windShift = wind * rise * rise * 0.52;
    const fx = sx - windShift;
    const baseHalfW = 0.58 * Math.pow(1 - rise, 0.65) + 0.04;
    const lateral = Math.abs(fx) / Math.max(0.06, baseHalfW);
    const turbulence = fbm3(fx * 3.4, sy * 2.8 + t * 3.2, seed + 5);
    const tongues = fbm3(fx * 5.2 + cosT * 0.35, sy * 4.5 + t * 4.8, seed + 19);
    const shape = (1 - lateral) * (1 - Math.pow(rise, 1.35)) + (turbulence - 0.38) * 0.62 + (tongues - 0.45) * 0.32;
    if (shape > 0.05 && sy < 0.86) {
      intensity = clamp01(shape * 1.18);
      core = clamp01((1 - lateral * 1.15) * (1 - rise * 1.25));
    }

    const rand = mulberry32(seed ^ 0x45a3);
    for (let i = 0; i < 8; i++) {
      const phase = (t + rand()) % 1;
      const ex = (rand() - 0.5) * 0.68 + wind * phase * 0.65 + Math.sin(phase * tau * 2 + i) * 0.09;
      const ey = 0.52 - phase * 1.35;
      const d = Math.hypot(nx - ex, ny - ey);
      const rad = 0.055 * (1 - phase * 0.45);
      if (d < rad) {
        intensity = Math.max(intensity, (1 - d / rad) * (1 - phase * 0.6));
        core = Math.max(core, 0.9);
      }
    }
  } else if (effect === "smoke") {
    const rand = mulberry32(seed ^ 0x71b9);
    const puffCount = 8;
    for (let i = 0; i < puffCount; i++) {
      const offset = i / puffCount;
      const life = (t + offset) % 1;
      const jitter = (rand() - 0.5) * 0.34;
      const wobble = Math.sin(life * tau + i * 1.7 + rand() * 3) * 0.16;
      const px = jitter * (0.42 + life * 1.15) + wobble + wind * life * 0.56;
      const py = 0.78 - life * 1.56;
      const pr = 0.28 + life * 0.38;
      const d = Math.hypot(sx - px, sy - py);
      if (d < pr) {
        const edgeNoise = fbm3(sx * 4.2 + i * 2.1, sy * 4.2 + life * 1.5, seed + i * 7);
        const density = clamp01(1 - d / pr) * (0.72 + edgeNoise * 0.58);
        const fade = life < 0.12 ? life / 0.12 : clamp01(1 - (life - 0.42) / 0.58);
        const val = density * fade * 1.18;
        intensity = Math.max(intensity, val);
        if (sy < py + 0.04) {
          core = Math.max(core, val * 0.58);
        }
      }
    }
  } else if (effect === "water-splash") {
    const ry = (sy - 0.36) / 0.26;
    const rx = sx / (0.35 + t * 0.52);
    const ripR = Math.hypot(rx, ry);
    const ripDist = Math.abs(ripR - 1);
    if (ripDist < 0.16) {
      const fade = clamp01(1 - t * 0.78);
      intensity = Math.max(intensity, (1 - ripDist / 0.16) * fade * 0.85);
      if (ry < 0) core = Math.max(core, 0.45 * fade);
    }

    const crownSpread = 0.22 + t * 0.46;
    const crownHeight = 0.46 * Math.sin(clamp01(t * 1.15) * Math.PI);
    const relX = sx / crownSpread;
    if (Math.abs(relX) <= 1.05 && sy <= 0.42 && sy >= 0.36 - crownHeight - 0.24) {
      const spikes = 0.5 + 0.5 * Math.cos(relX * Math.PI * 3.5 + (seed % 5));
      const crestY = 0.36 - crownHeight * (0.45 + 0.55 * spikes) * (0.35 + 0.65 * Math.abs(relX));
      if (sy >= crestY && sy <= 0.42) {
        const edge = clamp01(1 - Math.abs(Math.abs(relX) - 0.72) / 0.48);
        const crestGlow = clamp01(1 - Math.abs(sy - crestY) / 0.12);
        const val = Math.max(edge * 0.72, crestGlow * 0.95) * (1 - t * 0.32);
        intensity = Math.max(intensity, val);
        core = Math.max(core, crestGlow * (1 - t * 0.2));
      }
    }

    const rand = mulberry32(seed ^ 0x51a7);
    const drops = 10;
    for (let i = 0; i < drops; i++) {
      const side = (i / (drops - 1)) * 2 - 1;
      const vx = side * (0.55 + rand() * 0.45) + wind * 0.35;
      const vy = -(0.85 + rand() * 0.55);
      const dt = (t + rand() * 0.14) % 1;
      const dx = vx * dt;
      const dy = 0.34 + vy * dt + 1.15 * dt * dt;
      const d = Math.hypot(nx - dx, ny - dy);
      const rad = 0.068 * (1 - dt * 0.28);
      if (d < rad && dy < 0.75) {
        intensity = Math.max(intensity, clamp01(1 - d / rad) * 1.05);
        core = Math.max(core, 0.72);
      }
    }
  } else if (effect === "frost-nova") {
    const r = Math.hypot(sx, sy);
    const angle = Math.atan2(sy, sx);
    const spin = t * tau * 0.25 + ((seed % 11) * 0.09);
    const expand = easeOutCubic(((t + 0.18) % 1));
    const fade = 1 - Math.max(0, (expand - 0.72) / 0.28) * 0.45;
    const spikeLen = 0.56 + expand * 0.30;

    // 6 razor-sharp primary ice crystal spikes + chevron side barbs
    for (let i = 0; i < 6; i++) {
      const a = spin + (i * tau) / 6;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const u = sx * ca + sy * sa; // along spike
      const v = Math.abs(-sx * sa + sy * ca); // perpendicular
      if (u >= 0 && u <= spikeLen) {
        const taper = (1 - u / spikeLen) * 0.11 + 0.025;
        if (v < taper) {
          const val = (1 - v / taper) * fade * 1.1;
          intensity = Math.max(intensity, val);
          if (v < taper * 0.42) core = Math.max(core, 0.92 * fade);
        }
      }
      // Side crystal barbs near 45% & 70% along spike
      for (const bPos of [0.36, 0.58]) {
        const bStart = spikeLen * bPos;
        if (u >= bStart - 0.06 && u <= bStart + 0.19) {
          const du = u - bStart;
          const barbDist = Math.abs(v - Math.max(0, du) * 0.85);
          if (du > 0 && barbDist < 0.052) {
            const val = (1 - barbDist / 0.052) * (1 - du / 0.22) * fade;
            intensity = Math.max(intensity, val * 0.95);
            core = Math.max(core, val * 0.72);
          }
        }
      }
    }

    // Expanding crystalline shockwave ring
    const ringR = 0.26 + expand * 0.54;
    const ringDist = Math.abs(r - ringR);
    if (ringDist < 0.085) {
      const facet = 0.72 + 0.28 * Math.cos((angle - spin) * 12);
      const val = (1 - ringDist / 0.085) * facet * fade * 0.82;
      intensity = Math.max(intensity, val);
      alt = Math.max(alt, 0.65);
    }

    // Diamond ice heart
    const diamond = Math.abs(sx) + Math.abs(sy);
    if (diamond < 0.28) {
      intensity = Math.max(intensity, clamp01(1 - diamond / 0.28) * 1.15);
      core = Math.max(core, clamp01(1 - diamond / 0.18));
    }

    // Orbiting shattered frost shards
    const rand = mulberry32(seed ^ 0x2a1f);
    for (let i = 0; i < 10; i++) {
      const sa = rand() * tau + spin * 0.6;
      const dist = 0.34 + ((t * 0.85 + rand()) % 0.62);
      const px = Math.cos(sa) * dist;
      const py = Math.sin(sa) * dist;
      const shard = Math.abs(nx - px) + Math.abs(ny - py);
      if (shard < 0.085) {
        intensity = Math.max(intensity, (1 - shard / 0.085) * 0.98);
        core = Math.max(core, 0.88);
      }
    }
  } else if (effect === "lightning-strike") {
    const bolt = ctx.lightningBolt ?? [];
    const pulse = ctx.lightningPulse;
    const hitX = ctx.lightningHitX;

    // Top storm cloud glow
    const cloudD = Math.hypot((sx - hitX * 0.2) * 0.65, (sy + 0.92) * 2.1);
    if (cloudD < 0.62) {
      intensity = Math.max(intensity, (1 - cloudD / 0.62) * 0.56 * pulse);
    }

    // Jagged branching bolt segments
    for (let i = 0; i < bolt.length; i++) {
      const seg = bolt[i];
      const { dist } = distToSegment(sx, sy, seg.ax, seg.ay, seg.bx, seg.by);
      if (dist < seg.thickness * 1.55) {
        const edge = clamp01(1 - dist / (seg.thickness * 1.55));
        const val = edge * (0.72 + 0.45 * pulse);
        intensity = Math.max(intensity, val);
        if (dist < seg.thickness * 0.68) {
          core = Math.max(core, clamp01(1 - dist / (seg.thickness * 0.72)) * (0.75 + 0.3 * pulse));
        }
      }
    }

    // Electric ground shockwave ellipse
    const groundT = (t * 2) % 1;
    const rx = (sx - hitX) / (0.22 + groundT * 0.56);
    const ry = (sy - 0.66) / (0.09 + groundT * 0.16);
    const gr = Math.hypot(rx, ry);
    const gDist = Math.abs(gr - 1);
    if (gDist < 0.24) {
      const fade = 1 - groundT * 0.55;
      intensity = Math.max(intensity, (1 - gDist / 0.24) * fade * 0.92);
      core = Math.max(core, 0.78 * fade);
    }

    // Ground impact star flare
    const ix = Math.abs(sx - hitX);
    const iy = Math.abs(sy - 0.66);
    const starD = Math.min(ix * 2.8 + iy * 0.7, iy * 2.8 + ix * 0.7);
    if (starD < 0.28) {
      intensity = Math.max(intensity, (1 - starD / 0.28) * 1.15);
      core = Math.max(core, 0.96);
    }

    // Crackling side sparks popping off impact
    const rand = mulberry32(seed ^ 0x612d);
    for (let i = 0; i < 6; i++) {
      const lt = (t * 2.2 + rand()) % 1;
      const side = i % 2 === 0 ? 1 : -1;
      const spX = hitX + side * lt * (0.35 + rand() * 0.42);
      const spY = 0.66 - Math.sin(lt * Math.PI) * (0.28 + rand() * 0.25);
      const sd = Math.hypot(nx - spX, ny - spY);
      if (sd < 0.068) {
        intensity = Math.max(intensity, (1 - sd / 0.068) * 1.05);
        core = Math.max(core, 0.92);
      }
    }
  } else if (effect === "sparks") {
    /* ---------------------------------------------------------------------- */
    /* COMBAT (3)                                                             */
    /* ---------------------------------------------------------------------- */
    const flash = Math.pow(clamp01(1 - t * 2.8), 1.6);
    const r = Math.hypot(sx, sy - 0.08);
    if (flash > 0.01 && r < 0.46) {
      intensity = Math.max(intensity, clamp01(1 - r / 0.46) * flash);
      core = Math.max(core, clamp01(1 - r / 0.22) * flash);
    }

    const rand = mulberry32(seed ^ 0x9e37);
    const sparkCount = 18;
    for (let i = 0; i < sparkCount; i++) {
      const ang = rand() * tau;
      const speed = 0.55 + rand() * 0.72;
      const startLife = rand() * 0.22;
      const life = clamp01((t - startLife + (t < startLife ? 1 : 0)) / (1 - startLife * 0.5));
      const gravity = 1.05;

      const xAt = (lt: number) => Math.cos(ang) * speed * lt + wind * lt * lt * 0.35;
      const yAt = (lt: number) => Math.sin(ang) * speed * lt - 0.18 + 0.5 * gravity * lt * lt;

      const x1 = xAt(life);
      const y1 = yAt(life);
      const prev = Math.max(0, life - 0.16);
      const x0 = xAt(prev);
      const y0 = yAt(prev);
      const { dist: d, proj } = distToSegment(sx, sy, x0, y0, x1, y1);
      const thick = 0.042 + proj * 0.025;
      if (d < thick) {
        const fade = clamp01(1 - Math.pow(life, 1.4));
        const val = (1 - d / thick) * (0.45 + 0.55 * proj) * fade;
        intensity = Math.max(intensity, val * 1.15);
        if (proj > 0.72) core = Math.max(core, val);
      }
    }
  } else if (effect === "explosion") {
    // Keep rich punchy silhouette across entire loop via shifted phase
    const life = (t + 0.22) % 1;
    const grow = Math.pow(Math.min(1, life * 1.45), 0.52);
    const cool = clamp01((life - 0.36) / 0.64);
    const r = Math.hypot(sx, sy + cool * 0.14);

    // 9 layered chunky blast lobes forming a billowing pixel fireball
    const rand = mulberry32(seed ^ 0x81c4);
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9 + (rand() - 0.5) * 0.42;
      const spread = (i === 0 ? 0.04 : 0.20 + rand() * 0.26) * grow;
      const lx = Math.cos(a) * spread + wind * cool * 0.16;
      const ly = Math.sin(a) * spread - cool * (0.12 + rand() * 0.16);
      const lr = (i === 0 ? 0.30 : 0.20 + rand() * 0.12) * (0.72 + grow * 0.48) * (1 - cool * 0.30);
      const d = Math.hypot(sx - lx, sy - ly);
      if (d < lr) {
        const lobe = clamp01(1 - d / lr);
        const rimShade = lobe < 0.38 ? 0.52 : 1.0;
        const heat = clamp01(1 - cool * 0.85);
        // Sculpt dark fiery crevices around outer lobe edges for classic arcade fireball depth
        const puff = Math.pow(lobe, 0.72) * (0.48 + heat * 0.62) * rimShade;
        intensity = Math.max(intensity, puff);
        if (d < lr * 0.50 && cool < 0.58) {
          core = Math.max(core, clamp01(1 - d / (lr * 0.52)) * heat * 0.92);
        }
      }
    }

    // Expanding sharp shockwave ring (fades cleanly so fireball dominates)
    const ringR = 0.34 + grow * 0.58;
    const ringDist = Math.abs(r - ringR);
    if (ringDist < 0.068 * (1 - cool * 0.45)) {
      const ringFade = clamp01(1 - life * 0.95);
      const val = (1 - ringDist / 0.072) * ringFade * 0.72;
      intensity = Math.max(intensity, val);
    }

    // Hot early blast star flash
    if (life < 0.24) {
      const flash = 1 - life / 0.24;
      const sd = Math.min(Math.abs(sx) * 2.2 + Math.abs(sy) * 0.75, Math.abs(sy) * 2.2 + Math.abs(sx) * 0.75);
      if (sd < 0.52) {
        intensity = Math.max(intensity, (1 - sd / 0.52) * flash * 1.15);
        core = Math.max(core, flash * 0.96);
      }
    }

    // Flying shrapnel chunks with trails
    for (let i = 0; i < 8; i++) {
      const a = rand() * tau;
      const spd = 0.82 + rand() * 0.50;
      const cx = Math.cos(a) * spd * life + wind * life * life * 0.2;
      const cy = Math.sin(a) * spd * life + 0.52 * life * life;
      const cd = Math.hypot(nx - cx, ny - cy);
      const rad = 0.056 * (1 - life * 0.32);
      if (cd < rad) {
        intensity = Math.max(intensity, (1 - cd / rad) * 1.08);
        core = Math.max(core, 0.88 * (1 - cool * 0.45));
      }
    }
  } else if (effect === "slash-arc") {
    // Heroic diagonal crescent sword slash centered right across the canvas
    const cx = -0.02;
    const cy = 0.40;
    const px = sx - cx;
    const py = sy - cy;
    const r = Math.hypot(px, py);
    const angle = Math.atan2(py, px);

    // Sweeping head glides smoothly across the upper hemisphere (-2.65 → -0.45)
    const sweepHead = -2.42 + t * 2.15 + Math.sin(t * Math.PI) * 0.16;
    const arcLen = 1.95;
    let diff = sweepHead - angle;
    while (diff > Math.PI) diff -= tau;
    while (diff < -Math.PI) diff += tau;

    const bladeR = 0.72;
    if (diff >= -0.06 && diff <= arcLen) {
      const u = clamp01(diff / arcLen);
      const env = Math.sin(Math.pow(1 - u, 0.72) * Math.PI);
      const halfThick = 0.032 + env * 0.24;
      const radial = r - bladeR;
      const dist = Math.abs(radial);
      if (dist < halfThick) {
        const edgeBias = radial > 0.01 ? 1.2 : 0.78;
        const streak = 0.76 + 0.24 * Math.sin(u * 14 + radial * 24 + (seed % 7));
        const val = (1 - dist / halfThick) * (1 - u * 0.46) * edgeBias * streak;
        intensity = Math.max(intensity, val * 1.18);
        if (radial > -0.05 && u < 0.68) {
          core = Math.max(core, (1 - dist / (halfThick * 0.80)) * (1 - u * 0.62));
        }
      }
    }

    // Secondary thin luminous speed arc framing outer slash
    if (diff >= 0.06 && diff <= arcLen * 0.90) {
      const u = diff / (arcLen * 0.90);
      const outerDist = Math.abs(r - (bladeR + 0.21));
      if (outerDist < 0.05 * (1 - u * 0.75)) {
        intensity = Math.max(intensity, (1 - outerDist / 0.055) * (1 - u * 0.65) * 0.9);
        alt = Math.max(alt, 0.8);
      }
    }

    // Leading edge 4-point impact glint riding the blade tip
    const tipX = cx + Math.cos(sweepHead) * (bladeR + 0.04);
    const tipY = cy + Math.sin(sweepHead) * (bladeR + 0.04);
    const tx = Math.abs(nx - tipX);
    const ty = Math.abs(ny - tipY);
    const glint = Math.min(tx * 2.4 + ty * 0.75, ty * 2.4 + tx * 0.75);
    if (glint < 0.25) {
      intensity = Math.max(intensity, (1 - glint / 0.25) * 1.22);
      core = Math.max(core, 0.98);
    }

    // Trailing shed spark flecks
    const rand = mulberry32(seed ^ 0x4c91);
    for (let i = 0; i < 6; i++) {
      const lag = 0.22 + rand() * 1.35;
      const sa = sweepHead - lag;
      const sr = bladeR + (rand() - 0.35) * 0.38;
      const d = Math.hypot(nx - (cx + Math.cos(sa) * sr), ny - (cy + Math.sin(sa) * sr));
      if (d < 0.062) {
        intensity = Math.max(intensity, (1 - d / 0.062) * (1 - lag / 1.9));
        core = Math.max(core, 0.86);
      }
    }
  } else if (effect === "magic") {
    /* ---------------------------------------------------------------------- */
    /* ARCANE & COSMIC (4)                                                    */
    /* ---------------------------------------------------------------------- */
    const r = Math.hypot(sx, sy);
    const angle = Math.atan2(sy, sx);

    const outerDist = Math.abs(r - 0.72);
    const runeDash = Math.sin(angle * 8 + t * tau) > -0.25 ? 1 : 0;
    if (outerDist < 0.075 && runeDash) {
      intensity = Math.max(intensity, clamp01(1 - outerDist / 0.075) * 0.9);
      alt = Math.max(alt, 0.8);
    }

    const starAngle = angle - t * tau;
    const tri1 = Math.cos(starAngle * 3);
    const tri2 = Math.cos((starAngle + Math.PI / 3) * 3);
    const starR = 0.54;
    const sDist1 = Math.abs(r * (0.58 + 0.42 * tri1) - starR * 0.72);
    const sDist2 = Math.abs(r * (0.58 + 0.42 * tri2) - starR * 0.72);
    if (r < 0.62 && (sDist1 < 0.045 || sDist2 < 0.045)) {
      intensity = Math.max(intensity, 0.85);
      core = Math.max(core, 0.45);
    }

    const spiral = Math.sin(angle * 3 - r * 11 + t * tau * 2) * 0.5 + 0.5;
    if (r < 0.68) {
      intensity = Math.max(intensity, Math.pow(spiral, 3) * (1 - r / 0.72) * 0.92);
    }

    const jewel = 0.24 + 0.04 * Math.sin(t * tau * 2);
    if (r < jewel) {
      intensity = Math.max(intensity, clamp01(1 - r / jewel) * 1.15);
      core = Math.max(core, clamp01(1 - r / (jewel * 0.65)));
    }

    const rand = mulberry32(seed ^ 0x2f1c);
    for (let i = 0; i < 6; i++) {
      const ma = t * tau + (i * tau) / 6 + rand() * 0.2;
      const mr = 0.66 + Math.sin(t * tau * 2 + i) * 0.12;
      const mx = Math.cos(ma) * mr;
      const my = Math.sin(ma) * mr;
      const d = Math.hypot(nx - mx, ny - my);
      if (d < 0.075) {
        intensity = Math.max(intensity, 1 - d / 0.075);
        core = Math.max(core, 0.9);
      }
    }
  } else if (effect === "black-hole") {
    const r = Math.hypot(sx, sy);
    const ehRadius = 0.305;
    const tilt = -0.26;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const rx = sx * ct - sy * st;
    const ry = sx * st + sy * ct;

    // 1. Gravitational lensing arch curving over top and subtle bottom mirror
    const lensDistTop = Math.abs(r - 0.44);
    if (ry < 0.06 && lensDistTop < 0.13) {
      const arch = clamp01(1 - lensDistTop / 0.13) * clamp01(-ry / 0.26 + 0.25);
      const streak = 0.65 + 0.35 * Math.sin(Math.atan2(ry, rx) * 4 + t * tau * 2);
      intensity = Math.max(intensity, arch * streak * 0.96);
      if (lensDistTop < 0.06) core = Math.max(core, arch * 0.72);
    }
    const lensDistBot = Math.abs(r - 0.40);
    if (ry > 0.12 && lensDistBot < 0.085) {
      const archB = clamp01(1 - lensDistBot / 0.085) * 0.72;
      intensity = Math.max(intensity, archB);
    }

    // 2. Relativistic tilted accretion disk (kept safely inside frame margins)
    const diskY = ry / 0.27;
    const diskR = Math.hypot(rx, diskY);
    const diskAngle = Math.atan2(diskY, rx);
    if (diskR >= 0.30 && diskR <= 0.90) {
      const band = Math.sin((diskR - 0.34) * 20 - diskAngle * 2 + t * tau * 2) * 0.5 + 0.5;
      const swirlN = fbm3(diskAngle * 1.8 + cosT, diskR * 5.2 + sinT, seed + 13);
      const radialEnv = clamp01(1 - Math.abs(diskR - 0.56) / 0.36);
      const doppler = 0.86 + 0.28 * (-rx / Math.max(0.25, diskR));
      const frontBoost = ry >= 0 ? 1.15 : 0.78;
      const diskVal = radialEnv * (0.48 + 0.34 * band + 0.26 * swirlN) * doppler * frontBoost;
      intensity = Math.max(intensity, diskVal);
      if (diskR < 0.54) {
        core = Math.max(core, clamp01(1 - (diskR - 0.30) / 0.26) * frontBoost * 0.92);
      }
    }

    // 3. Razor-sharp glowing photon ring hugging the event horizon
    const photonDist = Math.abs(r - (ehRadius + 0.045));
    if (photonDist < 0.068) {
      const ring = clamp01(1 - photonDist / 0.068);
      intensity = Math.max(intensity, ring * 1.25);
      core = Math.max(core, ring * 0.98);
    }

    // 4. Inward spiraling captured starlight motes
    const rand = mulberry32(seed ^ 0x1e8a);
    for (let i = 0; i < 8; i++) {
      const lt = (t + rand()) % 1;
      const mr = 0.94 - lt * 0.58;
      const ma = rand() * tau + lt * 4.5;
      const mx = Math.cos(ma) * mr * ct + Math.sin(ma) * mr * 0.27 * st;
      const my = -Math.cos(ma) * mr * st + Math.sin(ma) * mr * 0.27 * ct;
      const md = Math.hypot(nx - mx, ny - my);
      if (md < 0.056) {
        intensity = Math.max(intensity, (1 - md / 0.056) * 0.95);
        core = Math.max(core, 0.86);
      }
    }

    // 5. True obsidian Event Horizon cutout (foreground disk band can pass across front edge)
    const frontDiskOverlapsVoid = ry > 0.075 && diskR >= 0.38 && diskR <= 0.86 && Math.abs(ry) < 0.22;
    if (r < ehRadius && !frontDiskOverlapsVoid) {
      voidCut = 1;
    }
  } else if (effect === "arcane-portal") {
    // Tall dimensional oval gateway
    const rx = sx / 0.56;
    const ry = sy / 0.78;
    const er = Math.hypot(rx, ry);
    const angle = Math.atan2(ry, rx);

    // Outer rune arch ring with pulsing notches
    const rimDist = Math.abs(er - 0.94);
    if (rimDist < 0.14) {
      const notches = Math.sin(angle * 10 - t * tau * 2) > -0.15 ? 1 : 0.45;
      const val = (1 - rimDist / 0.14) * notches * 1.05;
      intensity = Math.max(intensity, val);
      if (rimDist < 0.06) core = Math.max(core, 0.78 * notches);
    }

    // Swirling inner vortex arms
    if (er < 0.88) {
      const spiral = Math.sin(angle * 3 + er * 9.5 - t * tau * 2) * 0.5 + 0.5;
      const rings = Math.sin(er * 13 - t * tau * 2) * 0.5 + 0.5;
      const swirlVal = (0.34 + 0.46 * spiral + 0.22 * rings) * (0.45 + 0.55 * er);
      intensity = Math.max(intensity, swirlVal);
      if (er > 0.55 && spiral > 0.65) {
        core = Math.max(core, 0.68);
      }
      // Deep mysterious portal throat with tiny bright rift star
      if (er < 0.26) {
        voidCut = er < 0.18 ? 1 : 0;
        const star = Math.min(Math.abs(sx) * 3.2 + Math.abs(sy), Math.abs(sy) * 3.2 + Math.abs(sx));
        if (star < 0.12) {
          voidCut = 0;
          intensity = 1;
          core = 0.98;
        }
      }
    }

    // Base energy pool reflection anchoring the portal
    const baseDist = Math.hypot(sx / 0.68, (sy - 0.82) / 0.12);
    if (baseDist < 1.05) {
      intensity = Math.max(intensity, (1 - baseDist / 1.05) * 0.72);
    }

    // Orbiting runes drawn inward
    const rand = mulberry32(seed ^ 0x70ca);
    for (let i = 0; i < 8; i++) {
      const lt = (t + rand()) % 1;
      const ma = rand() * tau + lt * 3.2;
      const dist = 1.05 - lt * 0.42;
      const mx = Math.cos(ma) * dist * 0.66;
      const my = Math.sin(ma) * dist * 0.86;
      const md = Math.abs(nx - mx) + Math.abs(ny - my);
      if (md < 0.08) {
        intensity = Math.max(intensity, (1 - md / 0.08) * 1.05);
        core = Math.max(core, 0.9);
      }
    }
  } else if (effect === "healing-ring") {
    // Twin expanding sanctuary rings on ground plane
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const rt = (t + rIdx * 0.5) % 1;
      const rx = sx / (0.28 + rt * 0.62);
      const ry = (sy - 0.48) / (0.12 + rt * 0.22);
      const er = Math.hypot(rx, ry);
      const rd = Math.abs(er - 1);
      if (rd < 0.20) {
        const fade = 1 - rt * 0.65;
        intensity = Math.max(intensity, (1 - rd / 0.20) * fade * 1.05);
        if (rd < 0.09) core = Math.max(core, 0.85 * fade);
      }
    }

    // Subtle soft sanctuary aura glow rising from ring (never drowns `+` crosses)
    if (sy < 0.46 && sy > -0.45) {
      const rise = (0.46 - sy) / 0.91;
      const halfW = 0.58 * (1 - rise * 0.22);
      if (Math.abs(sx) < halfW) {
        const col = (1 - Math.abs(sx) / halfW) * (1 - rise) * 0.28;
        const shimmer = 0.75 + 0.25 * Math.sin(sx * 14 + t * tau * 2);
        intensity = Math.max(intensity, col * shimmer);
      }
    }

    // 5 well-separated crisp rising pixel `+` healing crosses
    const rand = mulberry32(seed ^ 0x55ee);
    const lanes = [-0.62, -0.30, 0.04, 0.36, 0.64];
    for (let i = 0; i < lanes.length; i++) {
      const lt = (t + i / lanes.length + rand() * 0.06) % 1;
      const cx = lanes[i] + Math.sin(lt * tau + i * 1.4) * 0.05;
      const cy = 0.42 - lt * 1.24;
      const fade = lt < 0.10 ? lt / 0.10 : lt > 0.84 ? (1 - lt) / 0.16 : 1;
      const arm = 0.135 + (i % 2) * 0.025;
      const thick = 0.052;
      const dx = Math.abs(nx - cx);
      const dy = Math.abs(ny - cy);
      const inPlus = (dx <= arm && dy <= thick) || (dy <= arm && dx <= thick);
      if (inPlus && fade > 0.18) {
        intensity = Math.max(intensity, fade * 1.12);
        const inInner = (dx <= arm * 0.70 && dy <= thick * 0.52) || (dy <= arm * 0.70 && dx <= thick * 0.52);
        if (inInner) core = Math.max(core, 0.98 * fade);
      }
    }

    // Rising gentle motes
    for (let i = 0; i < 6; i++) {
      const lt = (t * 1.5 + rand()) % 1;
      const mx = (rand() - 0.5) * 1.38 + wind * lt * 0.15;
      const my = 0.38 - lt * 1.12;
      const md = Math.hypot(nx - mx, ny - my);
      if (md < 0.048) {
        intensity = Math.max(intensity, (1 - md / 0.048) * 0.92);
        core = Math.max(core, 0.9);
      }
    }
  } else if (effect === "coin-burst") {
    /* ---------------------------------------------------------------------- */
    /* ARCADE & UI (3)                                                        */
    /* ---------------------------------------------------------------------- */
    const rand = mulberry32(seed ^ 0xc01b);
    const coinPositions: Array<{ baseX: number; apexY: number; speed: number; phase: number }> = [
      { baseX: -0.64, apexY: -0.05, speed: 1.0, phase: 0.12 },
      { baseX: -0.34, apexY: -0.58, speed: 1.0, phase: 0.28 },
      { baseX: 0.02, apexY: -0.72, speed: 1.0, phase: 0.44 },
      { baseX: 0.38, apexY: -0.52, speed: 1.0, phase: 0.62 },
      { baseX: 0.66, apexY: -0.02, speed: 1.0, phase: 0.78 },
      { baseX: -0.14, apexY: 0.22, speed: 1.0, phase: 0.92 },
    ];

    // 6 well-spaced 3D-spinning retro gold coins
    for (let i = 0; i < coinPositions.length; i++) {
      const cfg = coinPositions[i];
      const lt = (t + cfg.phase) % 1;
      const cx = cfg.baseX * (0.45 + 0.55 * Math.min(1, lt * 1.6)) + wind * lt * 0.14;
      const arch = Math.sin(lt * Math.PI);
      const cy = 0.66 - arch * (0.66 - cfg.apexY);

      // 3D Y-axis rotation compresses width smoothly
      const spin = lt * tau * 2.0 + i * 0.85;
      const hw = Math.max(0.042, 0.165 * Math.abs(Math.cos(spin)));
      const hh = 0.175;
      const dx = (nx - cx) / hw;
      const dy = (ny - cy) / hh;
      const cr = Math.hypot(dx, dy);

      if (cr <= 1.0 && cy < 0.86) {
        const outerRim = cr > 0.72;
        const innerRing = cr > 0.58 && cr <= 0.72;
        const slot = Math.abs(dx) < 0.22 && Math.abs(dy) < 0.50;
        const coinVal = outerRim ? 0.34 : innerRing ? 0.62 : slot ? 0.98 : 0.78;
        intensity = Math.max(intensity, coinVal);
        if (slot || (!outerRim && dx < -0.1 && dy < -0.1)) {
          core = Math.max(core, 0.92);
        }
        accentSlot = 1; // flag golden coin ramp
      }
    }

    // Crisp 4-point diamond sparkle stars
    for (let i = 0; i < 6; i++) {
      const st = (t * 2 + rand()) % 1;
      const twinkle = Math.sin(st * Math.PI);
      const px = (rand() - 0.5) * 1.56;
      const py = (rand() - 0.5) * 1.40 - 0.08;
      const dx = Math.abs(nx - px);
      const dy = Math.abs(ny - py);
      const star = Math.min(dx * 2.8 + dy * 0.72, dy * 2.8 + dx * 0.72);
      const rad = 0.135 * (0.48 + 0.52 * twinkle);
      if (star < rad) {
        intensity = Math.max(intensity, (1 - star / rad) * 1.15);
        core = Math.max(core, 0.98);
        accentSlot = 1;
      }
    }
  } else if (effect === "confetti-pop") {
    // Crisp celebratory launch fan burst origin near bottom
    const popT = (t * 2) % 1;
    if (popT < 0.36) {
      const puffR = 0.12 + popT * 0.26;
      const pd = Math.hypot(sx * 0.9, (sy - 0.78) * 1.3);
      if (pd < puffR) {
        const pf = (1 - pd / puffR) * (1 - popT / 0.36);
        intensity = Math.max(intensity, pf * 0.64);
        core = Math.max(core, pf * 0.55);
      }
    }

    // 16 distinct multi-hue tumbling confetti ribbons spread across full frame
    const rand = mulberry32(seed ^ 0xf0a5);
    const count = 16;
    for (let i = 0; i < count; i++) {
      const spreadIdx = (i / (count - 1)) * 2 - 1;
      const lt = (t + (i * 0.17) + rand() * 0.12) % 1;
      const angleFan = -Math.PI / 2 + spreadIdx * 0.88 + (rand() - 0.5) * 0.14;
      const speed = 1.45 + rand() * 0.65;
      const flutter = Math.sin(lt * tau * 2.5 + i * 1.7) * 0.09;
      const cx = Math.cos(angleFan) * speed * lt * 0.92 + flutter + wind * lt * 0.28;
      const cy = 0.80 + Math.sin(angleFan) * speed * lt + 0.96 * lt * lt;

      if (cy > 0.92 || Math.abs(cx) > 0.94 || cy < -0.92) continue;

      const rot = lt * tau * (i % 2 === 0 ? 2 : -2) + rand() * tau;
      const ca = Math.cos(rot);
      const sa = Math.sin(rot);
      const lx = (nx - cx) * ca - (ny - cy) * sa;
      const ly = (nx - cx) * sa + (ny - cy) * ca;

      const rw = 0.078;
      const rh = Math.max(0.036, 0.052 * Math.abs(Math.cos(lt * tau * 3 + i)));
      if (Math.abs(lx) <= rw && Math.abs(ly) <= rh) {
        intensity = Math.max(intensity, 0.96);
        core = Math.max(core, lx < 0.01 ? 0.62 : 0.30);
        accentSlot = (i % CONFETTI_COLORS.length) + 1;
      }
    }
  } else if (effect === "glitch-wipe") {
    // 14 crisp horizontal scanline slices with clean dark breathing gaps
    const bandCount = 14;
    const bandPos = ((ny + 1) * 0.5) * bandCount;
    const bandIdx = Math.max(0, Math.min(bandCount - 1, Math.floor(bandPos)));
    const bandLocal = bandPos - bandIdx;
    const phaseTick = Math.floor(t * 6);
    const bandRand = hash2d(bandIdx, phaseTick, seed ^ 0x99ab);
    const activeBand = bandRand > 0.24 && bandLocal > 0.14 && bandLocal < 0.86;
    const shift = (bandRand - 0.5) * (bandRand > 0.65 ? 0.82 : 0.34) + wind * 0.10;
    const gx = nx - shift;

    // Piercing horizontal laser wiper bar scanning top-to-bottom
    const wipeY = -0.86 + t * 1.72;
    const barDist = Math.abs(ny - wipeY);
    if (barDist < 0.085) {
      const barVal = 1 - barDist / 0.085;
      intensity = Math.max(intensity, barVal * 1.25);
      core = Math.max(core, 0.98);
      accentSlot = 3; // laser white
    }

    // Sliced cyber bar strips with crisp cyan/magenta chromatic ghost edges
    if (activeBand) {
      const halfW = 0.24 + bandRand * 0.44;
      const absG = Math.abs(gx);
      if (absG < halfW + 0.085) {
        const isLeftGhost = gx < -halfW + 0.07;
        const isRightGhost = gx > halfW - 0.07;
        if (isLeftGhost) {
          intensity = Math.max(intensity, 0.95);
          accentSlot = 1; // cyan left split
        } else if (isRightGhost) {
          intensity = Math.max(intensity, 0.95);
          accentSlot = 2; // magenta right split
        } else if (absG < halfW) {
          const innerCheck = hash2d(Math.floor((gx + 1) * 6), bandIdx, seed + phaseTick * 19);
          if (innerCheck > 0.36) {
            intensity = Math.max(intensity, 0.88);
            accentSlot = bandRand > 0.84 ? 4 : bandIdx % 2 === 0 ? 1 : 2;
            if (innerCheck > 0.80) core = Math.max(core, 0.9);
          }
        }
      }
    }

    // Stray razor-thin floating data chunks
    const rand = mulberry32((seed ^ 0x3f22) + phaseTick * 97);
    for (let i = 0; i < 6; i++) {
      const bx = (rand() - 0.5) * 1.6;
      const by = (rand() - 0.5) * 1.5;
      const bw = 0.09 + rand() * 0.14;
      const bh = 0.028 + rand() * 0.024;
      if (Math.abs(nx - bx) < bw && Math.abs(ny - by) < bh) {
        intensity = Math.max(intensity, 1.0);
        core = Math.max(core, 0.9);
        accentSlot = (i % GLITCH_RGB_ACCENTS.length) + 1;
      }
    }
  }

  return {
    intensity: clamp01(intensity),
    core: clamp01(core),
    alt: clamp01(alt),
    voidCut,
    accentSlot,
  };
}

/**
 * Pure deterministic pixel VFX frame renderer.
 * Returns an ImageData-compatible `{ width, height, data }` buffer so it works
 * identically in browsers, SSR, and jsdom tests.
 */
export function renderPixelVfxFrame(options: RenderPixelVfxOptions): PixelVfxFrameBuffer {
  const size = Math.max(8, Math.min(128, Math.round(options.size)));
  const frameCount = Math.max(1, Math.round(options.frameCount));
  const frameIndex = ((Math.floor(options.frameIndex) % frameCount) + frameCount) % frameCount;
  const t = frameCount === 1 ? 0 : frameIndex / frameCount;
  const wind = Math.max(-1, Math.min(1, options.wind ?? 0));
  const seed = Math.floor(options.seed);
  const flipX = Boolean(options.flipX);
  const stages: PixelVfxStageFlags = { ...DEFAULT_STAGES, ...options.stages };
  const stopIdx = options.stopAfter ? PIPELINE_STAGES.indexOf(options.stopAfter) : PIPELINE_STAGES.length - 1;

  const useDistort = stages.distort && stopIdx >= 1;
  const useColorize = stages.colorize && stopIdx >= 2;
  const useBloom = stages.bloom && stopIdx >= 3;
  const useOutline = stages.outline && stopIdx >= 4;
  const usePosterize = stages.posterize && stopIdx >= 5;

  const total = size * size;
  const field = new Float32Array(total);
  const coreField = new Float32Array(total);
  const voidField = new Uint8Array(total);
  const accentField = new Uint8Array(total);
  const data = new Uint8ClampedArray(total * 4);

  const ctx = buildEffectContext(options.effect, seed, t, wind);

  // Stages 1 & 2: Source + optional Distort
  for (let y = 0; y < size; y++) {
    const ny = ((y + 0.5) / size) * 2 - 1;
    for (let x = 0; x < size; x++) {
      const nx = ((x + 0.5) / size) * 2 - 1;
      const res = evaluateEffectField(options.effect, nx, ny, t, seed, wind, useDistort, ctx);
      const idx = y * size + x;
      field[idx] = clamp01(res.intensity + res.core * 0.25 + res.alt * 0.1);
      coreField[idx] = res.core;
      if (res.voidCut) voidField[idx] = 1;
      if (res.accentSlot) accentField[idx] = res.accentSlot;
    }
  }

  // Stage 3: Colorize (grayscale luminance ramp when off)
  const ramp = useColorize ? PALETTE_RAMPS[options.palette] : GRAYSCALE_RAMP;
  const alphaMask = new Uint8Array(total);

  // Stage 4: Optional Bloom pre-pass (crisp dithered halo around hot pixels)
  // Keep coin-burst, confetti-pop, and glitch-wipe razor-sharp without hazy bloom wash.
  const suppressBloom =
    options.effect === "coin-burst" ||
    options.effect === "confetti-pop" ||
    options.effect === "glitch-wipe";
  const bloomField = useBloom && !suppressBloom ? new Float32Array(total) : null;
  if (bloomField) {
    const radius = Math.max(1, Math.round(size / 14));
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const src = field[y * size + x];
        if (src < 0.45 || voidField[y * size + x] === 1) continue;
        for (let dy = -radius; dy <= radius; dy++) {
          const py = y + dy;
          if (py < 0 || py >= size) continue;
          for (let dx = -radius; dx <= radius; dx++) {
            const px = x + dx;
            if (px < 0 || px >= size) continue;
            const d = Math.hypot(dx, dy);
            if (d === 0 || d > radius) continue;
            const glow = src * (1 - d / (radius + 0.4)) * 0.58;
            const pIdx = py * size + px;
            if (glow > bloomField[pIdx]) bloomField[pIdx] = glow;
          }
        }
      }
    }
  }

  const solidBase = options.effect === "smoke" ? 0.12 : 0.14;
  const solidJitter = options.effect === "smoke" ? 0.24 : 0.18;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const val = field[idx];
      const dither = bayerThreshold(x, y);
      const p = idx * 4;

      if (voidField[idx] === 1) {
        data[p] = VOID_BLACK_RGB[0];
        data[p + 1] = VOID_BLACK_RGB[1];
        data[p + 2] = VOID_BLACK_RGB[2];
        data[p + 3] = 255;
        alphaMask[idx] = 1;
        continue;
      }

      const solidThreshold = solidBase + dither * solidJitter;
      if (val >= solidThreshold) {
        let rgb: RGB;
        const slot = accentField[idx];
        if (useColorize && options.effect === "confetti-pop" && slot > 0) {
          const base = CONFETTI_COLORS[(slot - 1) % CONFETTI_COLORS.length];
          const shade = 0.78 + coreField[idx] * 0.3;
          rgb = [
            Math.min(255, base[0] * shade),
            Math.min(255, base[1] * shade),
            Math.min(255, base[2] * shade),
          ];
        } else if (useColorize && options.effect === "coin-burst" && slot > 0 && options.palette === "amber") {
          const tone = clamp01(val * 0.85 + coreField[idx] * 0.35);
          rgb = usePosterize ? sampleRampStepped(GOLD_COIN_RAMP, tone, x, y) : sampleRamp(GOLD_COIN_RAMP, tone);
        } else if (useColorize && options.effect === "glitch-wipe" && slot > 0) {
          rgb = GLITCH_RGB_ACCENTS[(slot - 1) % GLITCH_RGB_ACCENTS.length];
        } else {
          const tone = clamp01(val * 0.85 + coreField[idx] * 0.35);
          rgb = usePosterize ? sampleRampStepped(ramp, tone, x, y) : sampleRamp(ramp, tone);
        }
        data[p] = Math.round(rgb[0]);
        data[p + 1] = Math.round(rgb[1]);
        data[p + 2] = Math.round(rgb[2]);
        data[p + 3] = 255;
        alphaMask[idx] = 1;
      } else if (bloomField && bloomField[idx] > 0.12 && bloomField[idx] * 1.15 > dither) {
        const haloRgb = ramp[Math.min(3, ramp.length - 1)];
        const midRgb = ramp[2];
        const bTone = clamp01(bloomField[idx]);
        data[p] = Math.round(midRgb[0] + (haloRgb[0] - midRgb[0]) * bTone);
        data[p + 1] = Math.round(midRgb[1] + (haloRgb[1] - midRgb[1]) * bTone);
        data[p + 2] = Math.round(midRgb[2] + (haloRgb[2] - midRgb[2]) * bTone);
        data[p + 3] = 255;
        alphaMask[idx] = 2;
      }
    }
  }

  // Stage 5: Crisp 1px silhouette outline around solid pixels
  if (useOutline) {
    const ink = ramp[0];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        if (alphaMask[idx] !== 0) continue;
        const hit =
          (x > 0 && alphaMask[idx - 1] === 1) ||
          (x < size - 1 && alphaMask[idx + 1] === 1) ||
          (y > 0 && alphaMask[idx - size] === 1) ||
          (y < size - 1 && alphaMask[idx + size] === 1);
        if (hit) {
          const p = idx * 4;
          data[p] = ink[0];
          data[p + 1] = ink[1];
          data[p + 2] = ink[2];
          data[p + 3] = 255;
        }
      }
    }
  }

  // Optional exact horizontal mirror (preserves outline, bloom, dither & RGB split)
  if (flipX) {
    const half = size >> 1;
    for (let y = 0; y < size; y++) {
      const rowStart = y * size * 4;
      for (let x = 0; x < half; x++) {
        const left = rowStart + x * 4;
        const right = rowStart + (size - 1 - x) * 4;
        for (let c = 0; c < 4; c++) {
          const tmp = data[left + c];
          data[left + c] = data[right + c];
          data[right + c] = tmp;
        }
      }
    }
  }

  return { width: size, height: size, data };
}

/* -------------------------------------------------------------------------- */
/* Aseprite-Compatible JSON Atlas Builder (pure, SSR & engine-ready)          */
/* -------------------------------------------------------------------------- */

/**
 * Generates an Aseprite-compatible JSON sprite-sheet atlas for Godot, Unity,
 * Phaser, or PixiJS importers. Works cleanly in Node, SSR, and browsers.
 */
export function buildAsepriteAtlas(options: BuildAsepriteAtlasOptions): PixelVfxAsepriteAtlas {
  const frameSize = Math.max(8, Math.min(128, Math.round(options.frameSize)));
  const frameCount = Math.max(1, Math.round(options.frameCount));
  const fps = Math.max(1, Math.round(options.fps));
  const format: PixelVfxExportFormat = options.format ?? "strip";
  const columns = format === "strip" ? frameCount : Math.ceil(Math.sqrt(frameCount));
  const rows = format === "strip" ? 1 : Math.ceil(frameCount / columns);
  const sheetW = columns * frameSize;
  const sheetH = rows * frameSize;
  const duration = Math.max(1, Math.round(1000 / fps));
  const pivot = options.pivot ?? { x: 0.5, y: 0.5 };
  const seed = Math.floor(options.seed);
  const flipX = Boolean(options.flipX);
  const wind = Math.max(-1, Math.min(1, options.wind ?? 0));
  const image = options.image ?? `nibble-vfx-${options.effect}-${seed}-${format}.png`;

  const frames: Record<string, PixelVfxAsepriteFrame> = {};
  for (let i = 0; i < frameCount; i++) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const key = `${options.effect}_${i}.png`;
    frames[key] = {
      frame: { x: col * frameSize, y: row * frameSize, w: frameSize, h: frameSize },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: frameSize, h: frameSize },
      sourceSize: { w: frameSize, h: frameSize },
      pivot: { x: pivot.x, y: pivot.y },
      duration,
    };
  }

  return {
    frames,
    meta: {
      app: "nibble-ui",
      version: "1.0",
      image,
      format: "RGBA8888",
      size: { w: sheetW, h: sheetH },
      scale: "1",
      fps,
      columns,
      rows,
      effect: options.effect,
      category: PIXEL_VFX_EFFECT_CATEGORY[options.effect],
      seed,
      palette: options.palette,
      flipX,
      wind,
      pivot: { x: pivot.x, y: pivot.y },
      frameTags: [
        {
          name: options.effect,
          from: 0,
          to: frameCount - 1,
          direction: "forward",
        },
      ],
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Helpers for Canvas Blitting & PNG Export                                   */
/* -------------------------------------------------------------------------- */

function blitFrameToCanvas(canvas: HTMLCanvasElement, frame: PixelVfxFrameBuffer): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (typeof ctx.createImageData === "function" && typeof ctx.putImageData === "function") {
    const img = ctx.createImageData(frame.width, frame.height);
    img.data.set(frame.data);
    ctx.putImageData(img, 0, 0);
  }
}

function buildSpriteSheetDataUrl(
  effect: PixelVfxEffect,
  seed: number,
  frameSize: number,
  frames: number,
  wind: number,
  palette: PixelVfxPalette,
  flipX: boolean,
  stages: PixelVfxStageFlags,
  format: PixelVfxExportFormat,
): { dataUrl: string; width: number; height: number } {
  const cols = format === "strip" ? frames : Math.ceil(Math.sqrt(frames));
  const rows = format === "strip" ? 1 : Math.ceil(frames / cols);
  const width = cols * frameSize;
  const height = rows * frameSize;

  if (typeof document === "undefined") {
    return { dataUrl: "", width, height };
  }

  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  const ctx = sheet.getContext("2d");
  if (!ctx) {
    return { dataUrl: "", width, height };
  }

  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < frames; i++) {
    const frame = renderPixelVfxFrame({
      effect,
      seed,
      frameIndex: i,
      frameCount: frames,
      size: frameSize,
      wind,
      palette,
      flipX,
      stages,
    });
    const img = typeof ctx.createImageData === "function" ? ctx.createImageData(frame.width, frame.height) : null;
    if (img && typeof ctx.putImageData === "function") {
      img.data.set(frame.data);
      const col = i % cols;
      const row = Math.floor(i / cols);
      ctx.putImageData(img, col * frameSize, row * frameSize);
    }
  }

  let dataUrl = "";
  try {
    dataUrl = sheet.toDataURL("image/png");
  } catch {
    dataUrl = "";
  }
  return { dataUrl, width, height };
}

function rgbToCss(rgb: RGB): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

const CHECKER_BG: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, rgba(148,163,184,0.16) 25%, transparent 25%), " +
    "linear-gradient(-45deg, rgba(148,163,184,0.16) 25%, transparent 25%), " +
    "linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.16) 75%), " +
    "linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.16) 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
};

/* -------------------------------------------------------------------------- */
/* Reusable Canvas Component                                                  */
/* -------------------------------------------------------------------------- */

export function PixelVfxCanvas({
  effect,
  seed,
  frameIndex,
  frameCount,
  size,
  wind = 0,
  palette,
  flipX = false,
  stages,
  stopAfter,
  displaySize,
  className,
  style,
  ...props
}: PixelVfxCanvasProps) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const frame = renderPixelVfxFrame({
      effect,
      seed,
      frameIndex,
      frameCount,
      size,
      wind,
      palette,
      flipX,
      stages,
      stopAfter,
    });
    blitFrameToCanvas(canvas, frame);
  }, [effect, seed, frameIndex, frameCount, size, wind, palette, flipX, stages, stopAfter]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={cn("block", className)}
      style={{
        imageRendering: "pixelated",
        width: displaySize ? `${displaySize}px` : "100%",
        height: displaySize ? `${displaySize}px` : "100%",
        ...style,
      }}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Tiny Crisp Pixel SVG Icons (self-contained, zero external deps)            */
/* -------------------------------------------------------------------------- */

function PlayIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M2 1h2v1h2v1h2v1h1v2H8v1H6v1H4v1H2z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="1" width="2" height="8" fill="currentColor" />
      <rect x="6" y="1" width="2" height="8" fill="currentColor" />
    </svg>
  );
}

function FlipXIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="1" width="1" height="9" fill="currentColor" opacity="0.7" />
      <path d="M4 3v5H1V7h1V5h1V3z" fill="currentColor" />
      <path d="M7 3v5h3V7H9V5H8V3z" fill="currentColor" />
    </svg>
  );
}

function DiceIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 1h10v10H1z" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x="3" y="3" width="2" height="2" fill="currentColor" />
      <rect x="7" y="3" width="2" height="2" fill="currentColor" />
      <rect x="5" y="5" width="2" height="2" fill="currentColor" />
      <rect x="3" y="7" width="2" height="2" fill="currentColor" />
      <rect x="7" y="7" width="2" height="2" fill="currentColor" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M4 1h3v4h2v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5h2zM1 9h9v1H1z" fill="currentColor" />
    </svg>
  );
}

function JsonIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M3 1h2v1H4v2H3v1H2v1h1v1h1v2h1v1H3V9H2V7H1V4h1V2h1zM6 1h2v1h1v2h1v3H9v2H8v1H6V9h1V7h1V6h1V5H8V4H7V2H6z" fill="currentColor" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Studio Block                                                          */
/* -------------------------------------------------------------------------- */

export function PixelVfxStudio({
  defaultEffect = "fusion-core",
  defaultSeed = 4096,
  defaultFrameSize = 48,
  defaultFrames = 12,
  defaultFps = 12,
  defaultWind = 0.25,
  defaultPalette,
  defaultFlipX = false,
  showPipeline: defaultShowPipeline = true,
  autoPlay = true,
  locale = "en",
  onExport,
  onExportAtlas,
  className,
  ...props
}: PixelVfxStudioProps) {
  const { playSound } = usePixelSound();
  const copy = LABELS[locale];
  const seedInputId = React.useId();

  const [category, setCategory] = React.useState<PixelVfxFilterCategory>("all");
  const [effect, setEffect] = React.useState<PixelVfxEffect>(defaultEffect);
  const [seed, setSeed] = React.useState<number>(defaultSeed);
  const [frameSize, setFrameSize] = React.useState<PixelVfxFrameSize>(defaultFrameSize);
  const [frames, setFrames] = React.useState<PixelVfxFrameCount>(defaultFrames);
  const [fps, setFps] = React.useState<PixelVfxFps>(defaultFps);
  const [wind, setWind] = React.useState<number>(defaultWind);
  const [palette, setPalette] = React.useState<PixelVfxPalette>(
    defaultPalette ?? DEFAULT_PALETTE_FOR_EFFECT[defaultEffect],
  );
  const [flipX, setFlipX] = React.useState<boolean>(defaultFlipX);
  const [playing, setPlaying] = React.useState<boolean>(autoPlay);
  const [frameIndex, setFrameIndex] = React.useState<number>(0);
  const [showPipeline, setShowPipeline] = React.useState<boolean>(defaultShowPipeline);
  const [showGrid, setShowGrid] = React.useState<boolean>(false);
  const [stages, setStages] = React.useState<PixelVfxStageFlags>(DEFAULT_STAGES);
  const [lastFormat, setLastFormat] = React.useState<PixelVfxExportFormat>("strip");
  const [exportStatus, setExportStatus] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const { isActive: isViewportActive } = useViewportAnimation(rootRef, {
    enabled: playing,
    targetFps: fps,
  });

  // Playback timer (freezes automatically when off-screen or tab is hidden)
  React.useEffect(() => {
    if (!playing || !isViewportActive) return;
    const ms = Math.max(20, Math.round(1000 / fps));
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames);
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, isViewportActive, fps, frames]);

  // Keep frameIndex in bounds if frameCount shrinks
  React.useEffect(() => {
    setFrameIndex((prev) => prev % frames);
  }, [frames]);

  const handleEffectChange = (next: PixelVfxEffect) => {
    playSound("click");
    setEffect(next);
    setPalette(DEFAULT_PALETTE_FOR_EFFECT[next]);
    setFrameIndex(0);
  };

  const handleRandomize = () => {
    playSound("toggle");
    setSeed(Math.floor(Math.random() * 99999) + 1);
  };

  const handleToggleStage = (stage: PixelVfxPipelineStage) => {
    if (stage === "source") return;
    playSound("toggle");
    setStages((prev) => ({ ...prev, [stage]: !prev[stage] }));
  };

  const handleExport = (format: PixelVfxExportFormat) => {
    playSound("confirm");
    setLastFormat(format);
    const result = buildSpriteSheetDataUrl(
      effect,
      seed,
      frameSize,
      frames,
      wind,
      palette,
      flipX,
      stages,
      format,
    );
    const meta: PixelVfxExportMeta = {
      effect,
      seed,
      frameSize,
      frames,
      palette,
      width: result.width,
      height: result.height,
      format,
      flipX,
    };

    if (onExport) {
      onExport(result.dataUrl, format, meta);
    } else if (result.dataUrl && typeof document !== "undefined") {
      const link = document.createElement("a");
      link.href = result.dataUrl;
      link.download = `nibble-vfx-${effect}-${seed}-${format}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    setExportStatus(`${copy.exported} ${result.width}×${result.height}px (${format.toUpperCase()})`);
    window.setTimeout(() => setExportStatus(null), 2600);
  };

  const handleExportAseprite = () => {
    playSound("confirm");
    const atlas = buildAsepriteAtlas({
      effect,
      seed,
      frameSize,
      frameCount: frames,
      fps,
      palette,
      format: lastFormat,
      flipX,
      wind,
    });
    const json = JSON.stringify(atlas, null, 2);

    if (onExportAtlas) {
      onExportAtlas(atlas, json);
    } else if (
      typeof document !== "undefined" &&
      typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function"
    ) {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `nibble-vfx-${effect}-${seed}-${lastFormat}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(url);
      }
    }

    setExportStatus(
      `${copy.exportedAtlas} (${atlas.meta.columns}×${atlas.meta.rows} · ${frames}f · ${fps}fps)`,
    );
    window.setTimeout(() => setExportStatus(null), 2600);
  };

  const visibleEffects = React.useMemo(
    () =>
      category === "all"
        ? PIXEL_VFX_EFFECT_ORDER
        : PIXEL_VFX_EFFECT_ORDER.filter((id) => PIXEL_VFX_EFFECT_CATEGORY[id] === category),
    [category],
  );

  const frameIndices = React.useMemo(
    () => Array.from({ length: frames }, (_, idx) => idx),
    [frames],
  );

  const stageThumbMemo = React.useMemo(
    () => ({ ...stages }),
    [stages.distort, stages.colorize, stages.bloom, stages.outline, stages.posterize],
  );

  const paddedFrame = String(frameIndex + 1).padStart(2, "0");
  const paddedTotal = String(frames).padStart(2, "0");

  return (
    <div
      ref={rootRef}
      data-slot="pixel-vfx-studio"
      data-effect={effect}
      data-category={PIXEL_VFX_EFFECT_CATEGORY[effect]}
      data-palette={palette}
      data-seed={seed}
      data-frame-size={frameSize}
      data-frames={frames}
      data-flip-x={flipX ? "true" : "false"}
      className={cn(
        "nb-surface flex flex-col gap-4 p-3 sm:p-4 text-[var(--nb-fg)] bg-[var(--nb-surface)] border-[var(--nb-border-width)] border-[var(--nb-border)] min-w-0 max-w-full overflow-hidden",
        className,
      )}
      {...props}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[var(--nb-border-width)] border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="nb-font-display text-lg font-bold tracking-wide leading-tight">
              {copy.title}
            </h3>
            <span className="nb-font-mono text-[10px] uppercase px-1.5 py-0.5 bg-[var(--nb-surface-alt)] border border-[var(--nb-border)] text-[var(--nb-muted)]">
              {frameSize}×{frameSize} · {frames}f · {fps}fps
            </span>
          </div>
          <p className="text-xs text-[var(--nb-muted)] mt-0.5">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playSound("toggle");
              setPlaying((p) => !p);
            }}
            aria-label={playing ? copy.pause : copy.play}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] cursor-pointer hover:opacity-90"
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span>{playing ? copy.pause : copy.play}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound("toggle");
              setFlipX((f) => !f);
            }}
            aria-pressed={flipX}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] cursor-pointer",
              flipX
                ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                : "bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)]",
            )}
          >
            <FlipXIcon />
            <span>{copy.flipX}</span>
          </button>

          <button
            type="button"
            onClick={() => handleExport("strip")}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <DownloadIcon />
            <span>{copy.exportStrip}</span>
          </button>

          <button
            type="button"
            onClick={() => handleExport("grid")}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <DownloadIcon />
            <span>{copy.exportGrid}</span>
          </button>

          <button
            type="button"
            onClick={handleExportAseprite}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <JsonIcon />
            <span>{copy.exportAseprite}</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div
          role="status"
          className="px-2.5 py-1 text-xs nb-font-mono bg-[var(--nb-accent)]/15 border border-[var(--nb-accent)] text-[var(--nb-fg)] break-words"
        >
          {exportStatus}
        </div>
      )}

      {/* Main Stage + Controls */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(256px,312px)_1fr] gap-4 items-start min-w-0">
        {/* Live Preview Stage */}
        <div className="flex flex-col gap-2 min-w-0">
          <div
            className="relative aspect-square w-full border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-screen-bg)] overflow-hidden flex items-center justify-center p-2"
            style={CHECKER_BG}
          >
            <div className="absolute inset-0 bg-[var(--nb-screen-bg)]/75 pointer-events-none" />
            <PixelVfxCanvas
              effect={effect}
              seed={seed}
              frameIndex={frameIndex}
              frameCount={frames}
              size={frameSize}
              wind={wind}
              palette={palette}
              flipX={flipX}
              stages={stageThumbMemo}
              className="relative z-10 w-full h-full"
              aria-label={`${copy.effects[effect]} preview frame ${paddedFrame}`}
            />

            {showGrid && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 opacity-25"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
                  backgroundSize: `${100 / 8}% ${100 / 8}%`,
                }}
              />
            )}

            <div className="absolute top-2 left-2 z-20 nb-font-mono text-[10px] px-1.5 py-0.5 bg-[var(--nb-screen-bg)]/90 text-[var(--nb-screen-fg)] border border-[var(--nb-screen-border)]">
              F {paddedFrame}/{paddedTotal}
            </div>
            <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
              {flipX && (
                <span className="nb-font-mono text-[10px] uppercase px-1.5 py-0.5 bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border border-[var(--nb-accent)]">
                  X↔
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={cn(
                  "nb-font-mono text-[10px] uppercase px-1.5 py-0.5 border cursor-pointer",
                  showGrid
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-accent)]"
                    : "bg-[var(--nb-screen-bg)]/90 text-[var(--nb-screen-fg)] border-[var(--nb-screen-border)]",
                )}
              >
                {copy.gridOverlay}
              </button>
            </div>
            <div className="absolute bottom-2 left-2 z-20 nb-font-mono text-[10px] px-1.5 py-0.5 bg-[var(--nb-screen-bg)]/90 text-[var(--nb-screen-muted)] border border-[var(--nb-screen-border)]">
              SEED #{seed}
            </div>
            <div className="absolute bottom-2 right-2 z-20 nb-font-mono text-[9px] uppercase px-1.5 py-0.5 bg-[var(--nb-screen-bg)]/90 text-[var(--nb-screen-fg)] border border-[var(--nb-screen-border)]">
              {copy.categories[PIXEL_VFX_EFFECT_CATEGORY[effect]]}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound("blip");
              setShowPipeline((v) => !v);
            }}
            className="w-full py-1 text-[11px] font-semibold uppercase tracking-wider border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            {showPipeline ? copy.hidePipeline : copy.showPipeline}
          </button>
        </div>

        {/* Controls Panel */}
        <div className="flex flex-col gap-3 min-w-0">
          {/* Category Filter + Effect Selector */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                {copy.effect}
              </div>
              <div
                role="group"
                aria-label={copy.effect}
                className="flex flex-wrap items-center gap-1"
              >
                {FILTER_ORDER.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        playSound("blip");
                        setCategory(cat);
                      }}
                      aria-pressed={active}
                      className={cn(
                        "px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border cursor-pointer transition-colors",
                        active
                          ? "bg-[var(--nb-fg)] text-[var(--nb-surface)] border-[var(--nb-fg)]"
                          : "bg-[var(--nb-bg)] text-[var(--nb-muted)] border-[var(--nb-border)]/40 hover:border-[var(--nb-border)] hover:text-[var(--nb-fg)]",
                      )}
                    >
                      {copy.categories[cat]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {visibleEffects.map((item) => {
                const active = effect === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleEffectChange(item)}
                    aria-pressed={active}
                    className={cn(
                      "px-2 py-1.5 text-[11px] font-semibold text-left border-[var(--nb-border-width)] cursor-pointer transition-colors truncate",
                      active
                        ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "border-[var(--nb-border)]/45 bg-[var(--nb-bg)] hover:border-[var(--nb-border)]",
                    )}
                    title={copy.effects[item]}
                  >
                    {copy.effects[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Palette Selector */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1.5">
              {copy.palette}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {PALETTE_ORDER.map((pal) => {
                const ramp = PALETTE_RAMPS[pal];
                const active = palette === pal;
                return (
                  <button
                    key={pal}
                    type="button"
                    onClick={() => {
                      playSound("blip");
                      setPalette(pal);
                    }}
                    aria-pressed={active}
                    aria-label={copy.palettes[pal]}
                    className={cn(
                      "flex flex-col gap-1 p-1 border-[var(--nb-border-width)] cursor-pointer",
                      active
                        ? "border-[var(--nb-accent)] bg-[var(--nb-surface-alt)]"
                        : "border-[var(--nb-border)]/40 bg-[var(--nb-bg)] hover:border-[var(--nb-border)]",
                    )}
                  >
                    <span className="flex h-3 w-full overflow-hidden border border-black/30">
                      {ramp.map((c, idx) => (
                        <span
                          key={idx}
                          className="flex-1 h-full"
                          style={{ backgroundColor: rgbToCss(c) }}
                        />
                      ))}
                    </span>
                    <span className="text-[10px] font-semibold truncate text-center leading-none">
                      {copy.palettes[pal]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seed + Wind Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={seedInputId}
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1"
              >
                {copy.seed}
              </label>
              <div className="flex items-stretch gap-1.5">
                <input
                  id={seedInputId}
                  type="number"
                  min={1}
                  max={999999}
                  value={seed}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    if (Number.isFinite(parsed) && parsed >= 0) {
                      setSeed(parsed);
                    }
                  }}
                  aria-label={copy.seed}
                  className="w-full min-w-0 px-2 py-1 text-xs nb-font-mono bg-[var(--nb-bg)] border-[var(--nb-border-width)] border-[var(--nb-border)] text-[var(--nb-fg)]"
                />
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer shrink-0"
                >
                  <DiceIcon />
                  <span className="hidden sm:inline">{copy.randomize}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1">
                <span>{copy.wind}</span>
                <span className="nb-font-mono text-[var(--nb-fg)]">
                  {wind >= 0 ? `+${wind.toFixed(2)}` : wind.toFixed(2)}
                </span>
              </label>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={wind}
                onChange={(e) => setWind(Number.parseFloat(e.target.value))}
                aria-label={copy.wind}
                className="w-full accent-[var(--nb-accent)] cursor-pointer"
              />
            </div>
          </div>

          {/* Size / Frames / FPS Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1">
                {copy.size}
              </div>
              <div className="grid grid-cols-4 gap-1">
                {FRAME_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      playSound("blip");
                      setFrameSize(sz);
                    }}
                    aria-pressed={frameSize === sz}
                    className={cn(
                      "py-1 text-[11px] nb-font-mono font-bold border cursor-pointer",
                      frameSize === sz
                        ? "bg-[var(--nb-fg)] text-[var(--nb-surface)] border-[var(--nb-fg)]"
                        : "bg-[var(--nb-bg)] border-[var(--nb-border)]/45 hover:border-[var(--nb-border)]",
                    )}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1">
                {copy.frames}
              </div>
              <div className="grid grid-cols-4 gap-1">
                {FRAME_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      playSound("blip");
                      setFrames(cnt);
                    }}
                    aria-pressed={frames === cnt}
                    className={cn(
                      "py-1 text-[11px] nb-font-mono font-bold border cursor-pointer",
                      frames === cnt
                        ? "bg-[var(--nb-fg)] text-[var(--nb-surface)] border-[var(--nb-fg)]"
                        : "bg-[var(--nb-bg)] border-[var(--nb-border)]/45 hover:border-[var(--nb-border)]",
                    )}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1">
                {copy.fps}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {FPS_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => {
                      playSound("blip");
                      setFps(rate);
                    }}
                    aria-pressed={fps === rate}
                    className={cn(
                      "py-1 text-[11px] nb-font-mono font-bold border cursor-pointer",
                      fps === rate
                        ? "bg-[var(--nb-fg)] text-[var(--nb-surface)] border-[var(--nb-fg)]"
                        : "bg-[var(--nb-bg)] border-[var(--nb-border)]/45 hover:border-[var(--nb-border)]",
                    )}
                  >
                    {rate}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Node Pipeline Strip */}
      {showPipeline && (
        <div
          data-slot="vfx-pipeline"
          className="border-t-[var(--nb-border-width)] border-[var(--nb-border)] pt-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {copy.pipeline}
            </span>
            <span className="nb-font-mono text-[10px] text-[var(--nb-muted)]">
              Shape/Noise → Distort → Colorize → Bloom → Outline → Posterize
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isLocked = stage === "source";
              const isEnabled = isLocked ? true : stages[stage];
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => handleToggleStage(stage)}
                  disabled={isLocked}
                  aria-pressed={isEnabled}
                  className={cn(
                    "relative flex flex-col items-center gap-1 p-1.5 border-[var(--nb-border-width)] text-center transition-opacity",
                    isLocked ? "cursor-default" : "cursor-pointer",
                    isEnabled
                      ? "border-[var(--nb-border)] bg-[var(--nb-bg)]"
                      : "border-[var(--nb-border)]/35 bg-[var(--nb-surface-alt)] opacity-55",
                  )}
                >
                  <div className="w-full aspect-square bg-[var(--nb-screen-bg)] border border-[var(--nb-border)]/50 overflow-hidden flex items-center justify-center">
                    <PixelVfxCanvas
                      effect={effect}
                      seed={seed}
                      frameIndex={frameIndex}
                      frameCount={frames}
                      size={Math.min(frameSize, 32)}
                      wind={wind}
                      palette={palette}
                      flipX={flipX}
                      stages={stageThumbMemo}
                      stopAfter={stage}
                    />
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide max-w-full">
                    <span className="nb-font-mono text-[var(--nb-muted)]">{idx + 1}.</span>
                    <span className="truncate">{copy.stages[stage]}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sprite-Sheet Filmstrip Scrubber */}
      <div className="border-t-[var(--nb-border-width)] border-[var(--nb-border)] pt-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            {copy.filmstrip}
          </span>
          <span className="nb-font-mono text-[10px] text-[var(--nb-muted)]">
            {paddedFrame} / {paddedTotal}
          </span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {frameIndices.map((idx) => {
            const active = idx === frameIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  playSound("blip");
                  setPlaying(false);
                  setFrameIndex(idx);
                }}
                aria-label={`Frame ${idx + 1}`}
                aria-pressed={active}
                className={cn(
                  "shrink-0 w-12 h-12 sm:w-14 sm:h-14 relative border-[var(--nb-border-width)] bg-[var(--nb-screen-bg)] cursor-pointer overflow-hidden",
                  active
                    ? "border-[var(--nb-accent)] ring-1 ring-[var(--nb-accent)]"
                    : "border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                )}
                style={CHECKER_BG}
              >
                <div className="absolute inset-0 bg-[var(--nb-screen-bg)]/75 pointer-events-none" />
                <PixelVfxCanvas
                  effect={effect}
                  seed={seed}
                  frameIndex={idx}
                  frameCount={frames}
                  size={Math.min(frameSize, 32)}
                  wind={wind}
                  palette={palette}
                  flipX={flipX}
                  stages={stageThumbMemo}
                  className="relative z-10 w-full h-full"
                />
                <span className="absolute bottom-0 right-0 z-20 nb-font-mono text-[9px] leading-none px-1 py-0.5 bg-[var(--nb-screen-bg)]/90 text-[var(--nb-screen-fg)]">
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
