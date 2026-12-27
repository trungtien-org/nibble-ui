/**
 * @registry
 * name="pixel-vfx-studio"
 * type="block"
 * title="Pixel VFX Studio"
 * description="Deterministic seeded pixel VFX sprite-sheet generator (smoke, fire, sparks, magic, water splash, fusion core) with procedural node pipeline and PNG export."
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

export type PixelVfxEffect =
  | "smoke"
  | "fire"
  | "sparks"
  | "magic"
  | "water-splash"
  | "fusion-core";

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
  showPipeline?: boolean;
  autoPlay?: boolean;
  locale?: "en" | "vi";
  onExport?: (dataUrl: string, format: PixelVfxExportFormat, meta: PixelVfxExportMeta) => void;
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

const EFFECT_ORDER: readonly PixelVfxEffect[] = [
  "fusion-core",
  "fire",
  "smoke",
  "sparks",
  "magic",
  "water-splash",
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

const DEFAULT_PALETTE_FOR_EFFECT: Record<PixelVfxEffect, PixelVfxPalette> = {
  "fusion-core": "plasma",
  fire: "amber",
  smoke: "ash",
  sparks: "amber",
  magic: "magenta",
  "water-splash": "cyan",
};

const LABELS = {
  en: {
    title: "Pixel VFX Studio",
    subtitle: "Seeded procedural sprite-sheet generator",
    play: "Play",
    pause: "Pause",
    exportStrip: "PNG Strip",
    exportGrid: "PNG Grid",
    exported: "Exported",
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
    effects: {
      "fusion-core": "Fusion Core",
      fire: "Fire",
      smoke: "Smoke",
      sparks: "Sparks",
      magic: "Magic",
      "water-splash": "Water Splash",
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
    subtitle: "Tạo sprite sheet hiệu ứng có hạt giống",
    play: "Chạy",
    pause: "Dừng",
    exportStrip: "Xuất Dải PNG",
    exportGrid: "Xuất Lưới PNG",
    exported: "Đã xuất",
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
    effects: {
      "fusion-core": "Lõi Plasma",
      fire: "Lửa",
      smoke: "Khói",
      sparks: "Tia lửa",
      magic: "Phép thuật",
      "water-splash": "Nước bắn",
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
/* Pure Deterministic VFX Field Generator                                     */
/* -------------------------------------------------------------------------- */

function evaluateEffectField(
  effect: PixelVfxEffect,
  nx: number,
  ny: number,
  t: number,
  seed: number,
  wind: number,
  distortEnabled: boolean,
): { intensity: number; core: number; alt: number } {
  const tau = Math.PI * 2;
  const cosT = Math.cos(t * tau);
  const sinT = Math.sin(t * tau);

  // Stage 2: distort coordinates
  let sx = nx;
  let sy = ny;
  if (distortEnabled) {
    const r2 = nx * nx + ny * ny;
    if (effect === "fusion-core") {
      // Barrel plasma lens warp + radial pulse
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
    } else {
      const n = fbm3(nx * 3 + cosT, ny * 3 + sinT, seed + 7) - 0.5;
      sx = nx + n * 0.08;
      sy = ny + n * 0.08;
    }
  }

  let intensity = 0;
  let core = 0;
  let alt = 0;

  if (effect === "fusion-core") {
    const r = Math.sqrt(sx * sx + sy * sy);
    const angle = Math.atan2(sy, sx);
    const n1 = fbm3(sx * 3.8 + cosT * 0.9, sy * 3.8 + sinT * 0.9, seed);
    const n2 = fbm3(sx * 6.2 - sinT * 1.1, sy * 6.2 + cosT * 1.1, seed + 31);

    // Incandescent reactor heart with pulsing convection stripes
    const coreR = 0.42 + (n1 - 0.5) * 0.12 + 0.03 * Math.sin(t * tau * 2);
    if (r < coreR + 0.18) {
      const coreFalloff = clamp01(1 - r / coreR);
      const stripes = Math.sin(angle * 5 + r * 14 - t * tau * 2 + n2 * 3.2) * 0.5 + 0.5;
      const body = Math.pow(coreFalloff, 0.85) * (0.68 + 0.34 * stripes + 0.18 * n1);
      intensity = Math.max(intensity, body);
      core = Math.max(core, clamp01(1 - r / (coreR * 0.58)) * 0.95);
    }

    // 3 orbiting tilted elliptical magnetic containment rings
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
        // Subtle front/back arc modulation so rings feel 3D
        const frontBoost = ry >= 0 ? 1 : 0.52;
        const arc = Math.pow(ringVal, 0.9) * (0.58 + 0.42 * n2) * frontBoost;
        intensity = Math.max(intensity, arc * 0.92);
        alt = Math.max(alt, ringVal * 0.85);
      }
    }

    // Outer plasma glow halo
    const aura = clamp01(1 - r / 0.95);
    intensity = Math.max(intensity, Math.pow(aura, 2.2) * (0.48 + 0.25 * n1));
  } else if (effect === "fire") {
    // Anchor flame near bottom center, swaying with wind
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

    // Rising ember sparks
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
        // Brighter topside shading on puffs for crisp billowing volume
        if (sy < py + 0.04) {
          core = Math.max(core, val * 0.58);
        }
      }
    }
  } else if (effect === "sparks") {
    // Central impact flash on early frames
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

      // Tail segment from previous moment to current head
      const x1 = xAt(life);
      const y1 = yAt(life);
      const prev = Math.max(0, life - 0.16);
      const x0 = xAt(prev);
      const y0 = yAt(prev);
      const dx = x1 - x0;
      const dy = y1 - y0;
      const lenSq = dx * dx + dy * dy + 1e-6;
      const proj = clamp01(((sx - x0) * dx + (sy - y0) * dy) / lenSq);
      const cx = x0 + dx * proj;
      const cy = y0 + dy * proj;
      const d = Math.hypot(sx - cx, sy - cy);
      const thick = 0.042 + proj * 0.025;
      if (d < thick) {
        const fade = clamp01(1 - Math.pow(life, 1.4));
        const val = (1 - d / thick) * (0.45 + 0.55 * proj) * fade;
        intensity = Math.max(intensity, val * 1.15);
        if (proj > 0.72) core = Math.max(core, val);
      }
    }
  } else if (effect === "magic") {
    const r = Math.hypot(sx, sy);
    const angle = Math.atan2(sy, sx);

    // Outer dashed rune ring
    const outerDist = Math.abs(r - 0.72);
    const runeDash = Math.sin(angle * 8 + t * tau) > -0.25 ? 1 : 0;
    if (outerDist < 0.075 && runeDash) {
      intensity = Math.max(intensity, clamp01(1 - outerDist / 0.075) * 0.9);
      alt = Math.max(alt, 0.8);
    }

    // Inner spinning 6-point hexagram star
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

    // Spiraling energy arms
    const spiral = Math.sin(angle * 3 - r * 11 + t * tau * 2) * 0.5 + 0.5;
    if (r < 0.68) {
      intensity = Math.max(intensity, Math.pow(spiral, 3) * (1 - r / 0.72) * 0.92);
    }

    // Pulsing central jewel
    const jewel = 0.24 + 0.04 * Math.sin(t * tau * 2);
    if (r < jewel) {
      intensity = Math.max(intensity, clamp01(1 - r / jewel) * 1.15);
      core = Math.max(core, clamp01(1 - r / (jewel * 0.65)));
    }

    // Floating orbital motes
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
  } else if (effect === "water-splash") {
    // Expanding surface ripple ellipse at lower third
    const ry = (sy - 0.36) / 0.26;
    const rx = sx / (0.35 + t * 0.52);
    const ripR = Math.hypot(rx, ry);
    const ripDist = Math.abs(ripR - 1);
    if (ripDist < 0.16) {
      const fade = clamp01(1 - t * 0.78);
      intensity = Math.max(intensity, (1 - ripDist / 0.16) * fade * 0.85);
      if (ry < 0) core = Math.max(core, 0.45 * fade);
    }

    // Crown splash wall rising and breaking outward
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

    // Ballistic droplets arcing out from center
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
  }

  return { intensity: clamp01(intensity), core: clamp01(core), alt: clamp01(alt) };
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
  const data = new Uint8ClampedArray(total * 4);

  // Stages 1 & 2: Source + optional Distort
  for (let y = 0; y < size; y++) {
    const ny = ((y + 0.5) / size) * 2 - 1;
    for (let x = 0; x < size; x++) {
      const nx = ((x + 0.5) / size) * 2 - 1;
      const res = evaluateEffectField(options.effect, nx, ny, t, seed, wind, useDistort);
      const idx = y * size + x;
      field[idx] = clamp01(res.intensity + res.core * 0.25 + res.alt * 0.1);
      coreField[idx] = res.core;
    }
  }

  // Stage 3: Colorize (grayscale luminance ramp when off)
  const ramp = useColorize ? PALETTE_RAMPS[options.palette] : GRAYSCALE_RAMP;
  const alphaMask = new Uint8Array(total);

  // Stage 4: Optional Bloom pre-pass (crisp dithered halo around hot pixels)
  const bloomField = useBloom ? new Float32Array(total) : null;
  if (bloomField) {
    const radius = Math.max(1, Math.round(size / 14));
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const src = field[y * size + x];
        if (src < 0.45) continue;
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

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const val = field[idx];
      const dither = bayerThreshold(x, y);
      const p = idx * 4;

      // Crisp pixel silhouette threshold with ordered Bayer erosion for wispy edges
      const solidThreshold = options.effect === "smoke" ? 0.12 + dither * 0.24 : 0.14 + dither * 0.18;
      if (val >= solidThreshold) {
        const tone = clamp01(val * 0.85 + coreField[idx] * 0.35);
        const rgb = usePosterize ? sampleRampStepped(ramp, tone, x, y) : sampleRamp(ramp, tone);
        data[p] = Math.round(rgb[0]);
        data[p + 1] = Math.round(rgb[1]);
        data[p + 2] = Math.round(rgb[2]);
        data[p + 3] = 255;
        alphaMask[idx] = 1;
      } else if (bloomField && bloomField[idx] > 0.12 && bloomField[idx] * 1.15 > dither) {
        // Ordered-dither pixel bloom halo (zero blurry alpha mush)
        const haloRgb = ramp[Math.min(3, ramp.length - 1)];
        const midRgb = ramp[2];
        const bTone = clamp01(bloomField[idx]);
        data[p] = Math.round(midRgb[0] + (haloRgb[0] - midRgb[0]) * bTone);
        data[p + 1] = Math.round(midRgb[1] + (haloRgb[1] - midRgb[1]) * bTone);
        data[p + 2] = Math.round(midRgb[2] + (haloRgb[2] - midRgb[2]) * bTone);
        data[p + 3] = 255;
        alphaMask[idx] = 2; // bloom pixel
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

  return { width: size, height: size, data };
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
      stages,
      stopAfter,
    });
    blitFrameToCanvas(canvas, frame);
  }, [effect, seed, frameIndex, frameCount, size, wind, palette, stages, stopAfter]);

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
  showPipeline: defaultShowPipeline = true,
  autoPlay = true,
  locale = "en",
  onExport,
  className,
  ...props
}: PixelVfxStudioProps) {
  const { playSound } = usePixelSound();
  const copy = LABELS[locale];

  const [effect, setEffect] = React.useState<PixelVfxEffect>(defaultEffect);
  const [seed, setSeed] = React.useState<number>(defaultSeed);
  const [frameSize, setFrameSize] = React.useState<PixelVfxFrameSize>(defaultFrameSize);
  const [frames, setFrames] = React.useState<PixelVfxFrameCount>(defaultFrames);
  const [fps, setFps] = React.useState<PixelVfxFps>(defaultFps);
  const [wind, setWind] = React.useState<number>(defaultWind);
  const [palette, setPalette] = React.useState<PixelVfxPalette>(
    defaultPalette ?? DEFAULT_PALETTE_FOR_EFFECT[defaultEffect],
  );
  const [playing, setPlaying] = React.useState<boolean>(autoPlay);
  const [frameIndex, setFrameIndex] = React.useState<number>(0);
  const [showPipeline, setShowPipeline] = React.useState<boolean>(defaultShowPipeline);
  const [showGrid, setShowGrid] = React.useState<boolean>(false);
  const [stages, setStages] = React.useState<PixelVfxStageFlags>(DEFAULT_STAGES);
  const [exportStatus, setExportStatus] = React.useState<string | null>(null);

  // Playback timer
  React.useEffect(() => {
    if (!playing) return;
    const ms = Math.max(20, Math.round(1000 / fps));
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames);
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, fps, frames]);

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
    const result = buildSpriteSheetDataUrl(
      effect,
      seed,
      frameSize,
      frames,
      wind,
      palette,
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
      data-slot="pixel-vfx-studio"
      data-effect={effect}
      data-palette={palette}
      data-seed={seed}
      data-frame-size={frameSize}
      data-frames={frames}
      className={cn(
        "nb-surface flex flex-col gap-4 p-3 sm:p-4 text-[var(--nb-fg)] bg-[var(--nb-surface)] border-[var(--nb-border-width)] border-[var(--nb-border)]",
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
            onClick={() => handleExport("strip")}
            className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <DownloadIcon />
            <span>{copy.exportStrip}</span>
          </button>

          <button
            type="button"
            onClick={() => handleExport("grid")}
            className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold uppercase border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <DownloadIcon />
            <span>{copy.exportGrid}</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div
          role="status"
          className="px-2.5 py-1 text-xs nb-font-mono bg-[var(--nb-accent)]/15 border border-[var(--nb-accent)] text-[var(--nb-fg)]"
        >
          {exportStatus}
        </div>
      )}

      {/* Main Stage + Controls */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(256px,312px)_1fr] gap-4 items-start">
        {/* Live Preview Stage */}
        <div className="flex flex-col gap-2">
          <div
            className="relative aspect-square w-full border-[var(--nb-border-width)] border-[var(--nb-border)] bg-[#0f1320] overflow-hidden flex items-center justify-center p-2"
            style={CHECKER_BG}
          >
            <div className="absolute inset-0 bg-[#0d111d]/75 pointer-events-none" />
            <PixelVfxCanvas
              effect={effect}
              seed={seed}
              frameIndex={frameIndex}
              frameCount={frames}
              size={frameSize}
              wind={wind}
              palette={palette}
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

            <div className="absolute top-2 left-2 z-20 nb-font-mono text-[10px] px-1.5 py-0.5 bg-[#0a0e19]/90 text-[#e2e8f0] border border-[#334155]">
              F {paddedFrame}/{paddedTotal}
            </div>
            <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={cn(
                  "nb-font-mono text-[10px] uppercase px-1.5 py-0.5 border cursor-pointer",
                  showGrid
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-accent)]"
                    : "bg-[#0a0e19]/90 text-[#cbd5e1] border-[#334155]",
                )}
              >
                {copy.gridOverlay}
              </button>
            </div>
            <div className="absolute bottom-2 left-2 z-20 nb-font-mono text-[10px] px-1.5 py-0.5 bg-[#0a0e19]/90 text-[#94a3b8] border border-[#334155]">
              SEED #{seed}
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
          {/* Effect Selector */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1.5">
              {copy.effect}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {EFFECT_ORDER.map((item) => {
                const active = effect === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleEffectChange(item)}
                    aria-pressed={active}
                    className={cn(
                      "px-2.5 py-1.5 text-xs font-semibold text-left border-[var(--nb-border-width)] cursor-pointer transition-colors truncate",
                      active
                        ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "border-[var(--nb-border)]/45 bg-[var(--nb-bg)] hover:border-[var(--nb-border)]",
                    )}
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
                htmlFor={`vfx-seed-${seed}`}
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1"
              >
                {copy.seed}
              </label>
              <div className="flex items-stretch gap-1.5">
                <input
                  id={`vfx-seed-${seed}`}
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
          <div className="flex items-center justify-between mb-2">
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
                  <div className="w-full aspect-square bg-[#0e1220] border border-[var(--nb-border)]/50 overflow-hidden flex items-center justify-center">
                    <PixelVfxCanvas
                      effect={effect}
                      seed={seed}
                      frameIndex={frameIndex}
                      frameCount={frames}
                      size={Math.min(frameSize, 32)}
                      wind={wind}
                      palette={palette}
                      stages={stageThumbMemo}
                      stopAfter={stage}
                    />
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide">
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
                  "shrink-0 w-12 h-12 sm:w-14 sm:h-14 relative border-[var(--nb-border-width)] bg-[#0f1320] cursor-pointer overflow-hidden",
                  active
                    ? "border-[var(--nb-accent)] ring-1 ring-[var(--nb-accent)]"
                    : "border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                )}
                style={CHECKER_BG}
              >
                <div className="absolute inset-0 bg-[#0d111d]/75 pointer-events-none" />
                <PixelVfxCanvas
                  effect={effect}
                  seed={seed}
                  frameIndex={idx}
                  frameCount={frames}
                  size={Math.min(frameSize, 32)}
                  wind={wind}
                  palette={palette}
                  stages={stageThumbMemo}
                  className="relative z-10 w-full h-full"
                />
                <span className="absolute bottom-0 right-0 z-20 nb-font-mono text-[9px] leading-none px-1 py-0.5 bg-[#090d16]/90 text-[#e2e8f0]">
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
