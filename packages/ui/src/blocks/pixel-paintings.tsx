/**
 * @registry
 * name="pixel-painting"
 * type="block"
 * title="Pixel Painting"
 * description="Museum-framed animated pixel art paintings (solar cosmos, sunlit ruins, hex wave orb, lunar phase) rendered with Bayer 4x4 dithering and 3D lighting."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelPaintingScene =
  | "solar-cosmos"
  | "sunlit-ruins"
  | "hex-wave-orb"
  | "lunar-orbit";

export interface PixelPaintingProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  scene?: PixelPaintingScene;
  defaultScene?: PixelPaintingScene;
  onSceneChange?: (scene: PixelPaintingScene) => void;
  bitDepth?: PixelBitDepth;
  defaultBitDepth?: PixelBitDepth;
  framed?: boolean;
  animated?: boolean;
  interactiveSwitcher?: boolean;
  title?: string;
  subtitle?: string;
  locale?: "en" | "vi";
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Metadata                                                       */
/* -------------------------------------------------------------------------- */

const SCENE_ORDER: readonly PixelPaintingScene[] = [
  "solar-cosmos",
  "sunlit-ruins",
  "hex-wave-orb",
  "lunar-orbit",
];

const BIT_DEPTH_ORDER: readonly PixelBitDepth[] = ["8bit", "16bit", "32bit", "64bit"];

const PAINTING_SIZES: Record<PixelBitDepth, { w: number; h: number }> = {
  "8bit": { w: 144, h: 90 },
  "16bit": { w: 224, h: 140 },
  "32bit": { w: 320, h: 200 },
  "64bit": { w: 480, h: 300 },
};

type RGB = readonly [number, number, number];

interface SceneMeta {
  titleEn: string;
  titleVi: string;
  subtitleEn: string;
  subtitleVi: string;
  plateNo: string;
}

const SCENE_META: Record<PixelPaintingScene, SceneMeta> = {
  "solar-cosmos": {
    titleEn: "Solar Cosmos",
    titleVi: "Vũ Trụ Mặt Trời",
    subtitleEn: "Plasma corona · Bayer 4×4 procedural study",
    subtitleVi: "Nhật hoa plasma · Nghiên cứu Bayer 4×4",
    plateNo: "NO. 01",
  },
  "sunlit-ruins": {
    titleEn: "Sunlit Ruins",
    titleVi: "Phế Tích Đón Nắng",
    subtitleEn: "Ancient archway · Volumetric god-rays & reflection",
    subtitleVi: "Cổng vòm cổ đại · Tia nắng xiên & bóng nước",
    plateNo: "NO. 02",
  },
  "hex-wave-orb": {
    titleEn: "Hex Wave Orb",
    titleVi: "Cầu Sóng Lục Giác",
    subtitleEn: "Rotating geodesic lattice · Rim-lit dither study",
    subtitleVi: "Mạng lục giác xoay · Hiệu ứng viền sáng dither",
    plateNo: "NO. 03",
  },
  "lunar-orbit": {
    titleEn: "Lunar Phase",
    titleVi: "Mặt Trăng Chuyển Pha",
    subtitleEn: "Rotating 3D sphere · Phase shadow & earthshine",
    subtitleVi: "Mặt cầu 3D xoay đều · Đổ bóng pha & ánh Trái Đất",
    plateNo: "NO. 04",
  },
};

/* -------------------------------------------------------------------------- */
/* Shared Math, Noise & Bayer Dither Utilities                                */
/* -------------------------------------------------------------------------- */

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function bayerAt(x: number, y: number): number {
  return (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
}

function hash2(ix: number, iy: number, seed = 0): number {
  let n =
    Math.imul(ix, 374761393) +
    Math.imul(iy, 668265263) +
    Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed = 0): number {
  return (
    valueNoise(x, y, seed) * 0.54 +
    valueNoise(x * 2.02 + 3.7, y * 2.02 - 2.1, seed + 17) * 0.29 +
    valueNoise(x * 4.05 - 5.1, y * 4.05 + 4.3, seed + 37) * 0.17
  );
}

function samplePaletteDither(ramp: readonly RGB[], value: number, x: number, y: number): RGB {
  const scaled = clamp01(value) * (ramp.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= ramp.length - 1) return ramp[ramp.length - 1];
  return frac > bayerAt(x, y) ? ramp[idx + 1] : ramp[idx];
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const c = clamp01(t);
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

/* -------------------------------------------------------------------------- */
/* Painting 1: Solar Cosmos                                                   */
/* -------------------------------------------------------------------------- */

const SPACE_RAMP: readonly RGB[] = [
  [5, 4, 14],
  [12, 10, 32],
  [24, 16, 56],
  [44, 22, 82],
  [78, 28, 86],
  [128, 44, 78],
];

const SUN_RAMP: readonly RGB[] = [
  [66, 12, 22],
  [136, 22, 26],
  [198, 52, 22],
  [238, 108, 28],
  [255, 174, 48],
  [255, 226, 108],
  [255, 250, 214],
];

function renderSolarCosmos(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const sunCx = w * 0.48;
  const sunCy = h * 0.52;
  const sunR = Math.min(w, h) * 0.34;
  const driftX = timeSec * 0.16;
  const driftY = Math.sin(timeSec * 0.18) * 0.12;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - sunCx;
      const dy = y - sunCy;
      const r = Math.hypot(dx, dy);
      const nr = r / sunR;
      const angle = Math.atan2(dy, dx);
      const p = (y * w + x) * 4;

      let rgb: RGB;

      if (nr <= 1.0) {
        // 3D sphere shading + swirling plasma convection cells
        const nx = dx / sunR;
        const ny = dy / sunR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const rot = timeSec * 0.22;
        const sx = nx * Math.cos(rot) + nz * Math.sin(rot);
        const sy = ny;
        const warp = fbm(sx * 3.1 + 1.4, sy * 3.1 - driftY * 2, 11);
        const plasma = fbm(sx * 5.2 + warp * 2.1 + driftX, sy * 5.2 - warp * 1.4, 29);
        const spots = fbm(sx * 2.6 - driftX * 0.6, sy * 2.6 + 2.3, 53);
        const sunspot = spots < 0.32 ? (0.32 - spots) * 2.2 : 0;
        const limb = Math.pow(nz, 0.42);
        const value = clamp01(0.28 + plasma * 0.72 * limb + nz * 0.26 - sunspot * 0.75);
        rgb = samplePaletteDither(SUN_RAMP, value, x, y);
      } else {
        // Cosmic nebula background
        const neb1 = fbm(x / (w * 0.28) + driftX * 0.12, y / (h * 0.28) - 1.2, 5);
        const neb2 = fbm(x / (w * 0.14) - 2.1, y / (h * 0.14) + driftX * 0.08, 19);
        const band = Math.exp(-Math.pow((y / h - 0.55 + (x / w - 0.5) * 0.38) * 3.1, 2));
        const spaceVal = clamp01(neb1 * 0.55 + neb2 * 0.3 + band * 0.38 - 0.22);
        rgb = samplePaletteDither(SPACE_RAMP, spaceVal, x, y);

        // Swirling solar corona rays & flare arches
        const flareNoise = fbm(
          Math.cos(angle) * 2.8 + timeSec * 0.28,
          Math.sin(angle) * 2.8 - timeSec * 0.22 + nr * 1.1,
          71,
        );
        const rayStrength = Math.pow(Math.max(0, Math.sin(angle * 7 + flareNoise * 4.5 + timeSec * 0.4)), 2);
        const corona = Math.exp(-(nr - 1.0) * (3.1 - rayStrength * 0.85)) * (0.65 + flareNoise * 0.55);
        if (corona > 0.04) {
          const threshold = bayerAt(x, y);
          if (corona > threshold * 0.92) {
            const cTone = clamp01(corona * 0.92);
            rgb = samplePaletteDither(SUN_RAMP, cTone, x, y);
          }
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Deterministic twinkling stars & cross sparkles
  const starCount = Math.round((w * h) / 680);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 7, 101) * w);
    const sy = Math.floor(hash2(i, 13, 211) * h);
    const dist = Math.hypot(sx - sunCx, sy - sunCy);
    if (dist < sunR * 1.06) continue;
    const tw = Math.sin(timeSec * (1.2 + (i % 5) * 0.4) + i * 3.1);
    const p = (sy * w + sx) * 4;
    const warm = i % 3 === 0;
    const sc: RGB = tw > 0.4 ? (warm ? [255, 240, 198] : [220, 238, 255]) : [148, 158, 212];
    data[p] = sc[0];
    data[p + 1] = sc[1];
    data[p + 2] = sc[2];
    if (i % 13 === 0 && tw > 0.35 && sx > 0 && sx < w - 1 && sy > 0 && sy < h - 1) {
      const dim: RGB = warm ? [216, 174, 118] : [132, 162, 224];
      const offsets = [-1, 1, -w, w];
      for (const off of offsets) {
        const op = p + off * 4;
        data[op] = dim[0];
        data[op + 1] = dim[1];
        data[op + 2] = dim[2];
      }
    }
  }

  // Distant tiny crescent planet silhouette for cosmic scale
  const px = w * 0.84;
  const py = h * 0.24;
  const pr = Math.max(4, Math.min(w, h) * 0.055);
  for (let y = Math.floor(py - pr - 1); y <= Math.ceil(py + pr + 1); y++) {
    if (y < 0 || y >= h) continue;
    for (let x = Math.floor(px - pr - 1); x <= Math.ceil(px + pr + 1); x++) {
      if (x < 0 || x >= w) continue;
      const dx = x - px;
      const dy = y - py;
      const d = Math.hypot(dx, dy);
      if (d <= pr) {
        const nx = dx / pr;
        const ny = dy / pr;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = clamp01(-(nx * 0.85 - ny * 0.28 + nz * 0.15) * 1.4);
        const col: RGB = lit > bayerAt(x, y) ? [255, 198, 112] : [20, 14, 38];
        const p = (y * w + x) * 4;
        data[p] = col[0];
        data[p + 1] = col[1];
        data[p + 2] = col[2];
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 2: Sunlit Ruins                                                   */
/* -------------------------------------------------------------------------- */

const CANOPY_RAMP: readonly RGB[] = [
  [12, 28, 28],
  [20, 48, 42],
  [30, 74, 54],
  [48, 108, 66],
  [78, 144, 78],
  [136, 186, 102],
];

const STONE_RAMP: readonly RGB[] = [
  [28, 30, 36],
  [54, 58, 62],
  [88, 92, 92],
  [128, 130, 120],
  [172, 168, 148],
  [216, 208, 178],
];

const SKY_RUIN_RAMP: readonly RGB[] = [
  [84, 152, 148],
  [146, 204, 176],
  [222, 238, 184],
  [255, 248, 206],
];

function sampleRuinsPixel(
  x: number,
  y: number,
  w: number,
  waterY: number,
  timeSec: number,
): RGB {
  const nx = x / w;
  const ny = y / waterY;

  // Base sunlit golden-teal sky through archway
  const skyGrad = clamp01(1 - ny * 0.82 + (0.5 - Math.abs(nx - 0.5)) * 0.28);
  let rgb = samplePaletteDither(SKY_RUIN_RAMP, skyGrad, x, y);

  // Distant forest silhouettes & dappled foliage
  const treeLine1 = 0.58 + (fbm(nx * 6.5, 1.3, 12) - 0.5) * 0.28;
  const treeLine2 = 0.72 + (fbm(nx * 10.5 + 3.1, 2.7, 24) - 0.5) * 0.22;
  if (ny > treeLine1) {
    const fVal = clamp01(0.28 + (1 - ny) * 0.45 + fbm(nx * 16, ny * 12, 33) * 0.35);
    rgb = samplePaletteDither(CANOPY_RAMP, fVal * 0.75, x, y);
  }
  if (ny > treeLine2) {
    const fVal = clamp01(0.18 + fbm(nx * 22, ny * 16, 41) * 0.42);
    rgb = samplePaletteDither(CANOPY_RAMP, fVal, x, y);
  }

  // Ancient Stone Archway Geometry
  const archCx = 0.5;
  const archOuterW = 0.29;
  const archInnerW = 0.165;
  const archSpringY = 0.58;
  const dx = Math.abs(nx - archCx);
  const dyArch = archSpringY - ny;

  const isPillar = dx >= archInnerW && dx <= archOuterW && ny >= archSpringY && ny <= 1.02;
  const isArchCurve =
    ny < archSpringY &&
    Math.hypot(dx / archInnerW, dyArch / 0.36) >= 1.0 &&
    Math.hypot(dx / archOuterW, dyArch / 0.52) <= 1.0;

  // Crumbling broken side ruin blocks
  const leftRuin = nx > 0.05 && nx < 0.18 && ny > 0.68 + Math.floor(nx * 18) * 0.025 && ny <= 1.02;
  const rightRuin = nx > 0.82 && nx < 0.94 && ny > 0.72 + ((Math.floor(nx * 20) % 2) * 0.05) && ny <= 1.02;
  const terrace = ny >= 0.93 && ny <= 1.02 && nx > 0.12 && nx < 0.88;

  if (isPillar || isArchCurve || leftRuin || rightRuin || terrace) {
    const blockRow = Math.floor(ny * 18);
    const blockCol = Math.floor((nx + (blockRow % 2) * 0.03) * 16);
    const mortar = (ny * 18) % 1 < 0.09 || ((nx + (blockRow % 2) * 0.03) * 16) % 1 < 0.06;
    const grain = fbm(nx * 28, ny * 22, 67);
    const sunSide = clamp01((0.56 - nx) * 1.45) * 0.34 - 0.08;
    const sVal = clamp01(0.42 + grain * 0.36 + sunSide + (blockCol % 3) * 0.04 - (mortar ? 0.32 : 0));
    rgb = samplePaletteDither(STONE_RAMP, sVal, x, y);

    // Lush emerald moss creeping across top & crevices
    const mossNoise = fbm(nx * 19, ny * 17, 91);
    const topMoss = (isArchCurve && Math.hypot(dx / archOuterW, dyArch / 0.52) > 0.84) || (terrace && ny < 0.96);
    if (topMoss || mossNoise > 0.74) {
      const mVal = clamp01(0.38 + mossNoise * 0.5 + (nx < archCx ? 0.18 : 0));
      rgb = samplePaletteDither(CANOPY_RAMP, mVal, x, y);
    }
  }

  // Hanging emerald vines anchored naturally along the inner arch stone rim
  const vineDefs = [0.365, 0.415, 0.465, 0.525, 0.585, 0.63];
  for (let i = 0; i < vineDefs.length; i++) {
    const vx0 = vineDefs[i];
    const relX = Math.abs(vx0 - archCx) / archInnerW;
    const innerArchY = archSpringY - 0.36 * Math.sqrt(Math.max(0.02, 1 - relX * relX));
    const len = 0.14 + ((i * 7) % 3) * 0.095;
    const topY = innerArchY - 0.025;
    if (ny >= topY && ny <= topY + len) {
      const progress = (ny - topY) / len;
      const sway = Math.sin(timeSec * 1.4 + i * 1.8) * 0.011 * progress;
      const vx = vx0 + sway;
      const halfW = 0.0045 + (1 - progress) * 0.003;
      const leafOffset = Math.sin(ny * 105 + i * 2.7) > 0.25 ? 0.0045 : 0;
      if (Math.abs(nx - vx) <= halfW + leafOffset * (1 - progress * 0.5)) {
        const bright = Math.sin(ny * 80 + i) > 0.1;
        rgb = bright ? [96, 168, 86] : [36, 98, 58];
      }
    }
  }

  // Upper overhanging canopy vignette corners
  const cornerDist = Math.min(Math.hypot(nx * 1.1, ny * 1.2), Math.hypot((1 - nx) * 1.1, ny * 1.2));
  if (cornerDist < 0.42 + (fbm(nx * 10, ny * 10, 77) - 0.5) * 0.16) {
    const cVal = clamp01(0.14 + fbm(nx * 24, ny * 20, 88) * 0.35);
    rgb = samplePaletteDither(CANOPY_RAMP, cVal, x, y);
  }

  // Diagonal volumetric sunbeams (Bayer-dithered golden rays!)
  const rayCoord = nx + ny * 0.58;
  const r1 = Math.exp(-Math.pow((rayCoord - 0.54) * 15, 2));
  const r2 = Math.exp(-Math.pow((rayCoord - 0.72) * 18, 2)) * 0.85;
  const r3 = Math.exp(-Math.pow((rayCoord - 0.91) * 14, 2)) * 0.65;
  const beam = (r1 + r2 + r3) * clamp01(1 - ny * 0.38) * (0.9 + Math.sin(timeSec * 0.9) * 0.1);
  if (beam > 0.14 && beam > bayerAt(x, y) * 1.15) {
    const glow: RGB = beam > 0.62 ? [255, 250, 198] : [238, 224, 146];
    rgb = mixRgb(rgb, glow, beam > 0.6 ? 0.58 : 0.34);
  }

  return rgb;
}

function renderSunlitRuins(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const waterY = Math.floor(h * 0.72);

  // Upper sanctuary scene
  for (let y = 0; y < waterY; y++) {
    for (let x = 0; x < w; x++) {
      const rgb = sampleRuinsPixel(x, y, w, waterY, timeSec);
      const p = (y * w + x) * 4;
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Lower reflecting crystal pool with horizontal wave ripple distortion
  for (let y = waterY; y < h; y++) {
    const depth = (y - waterY) / Math.max(1, h - waterY);
    const waveOffset = Math.round(Math.sin(depth * 28 - timeSec * 2.4) * (1.2 + depth * 2.5));
    const mirrorY = Math.max(0, Math.min(waterY - 1, waterY - 1 - Math.floor((y - waterY) * 1.45)));
    for (let x = 0; x < w; x++) {
      const sx = Math.max(0, Math.min(w - 1, x + waveOffset));
      const srcP = (mirrorY * w + sx) * 4;
      const tint: RGB = [16, 48, 62];
      const base: RGB = [data[srcP], data[srcP + 1], data[srcP + 2]];
      let col = mixRgb(base, tint, 0.34 + depth * 0.38);

      // Subtle horizontal water ripple highlight bands
      const rippleBand = Math.sin((y - waterY) * 1.15 - timeSec * 2.1 + Math.sin(x * 0.08) * 1.4);
      const rippleMask = Math.cos(x * 0.12 - timeSec * 0.9 + y * 0.18);
      if (rippleBand > 0.76 && rippleMask > 0.18 && (y - waterY) > 2) {
        col = mixRgb(col, [212, 240, 218], 0.42 + (1 - depth) * 0.22);
      }
      // Shoreline edge highlight
      if (y === waterY) {
        col = mixRgb(col, [186, 226, 202], 0.55);
      }

      const p = (y * w + x) * 4;
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      data[p + 3] = 255;
    }
  }

  // Drifting golden pollen motes sparkling inside sunbeams
  const motes = Math.round((w * h) / 1450);
  for (let i = 0; i < motes; i++) {
    const mx = ((hash2(i, 3, 55) * w + Math.sin(timeSec * 0.6 + i) * 10 + timeSec * 3.5) % w + w) % w;
    const my = ((hash2(i, 9, 89) * waterY + Math.cos(timeSec * 0.5 + i * 2) * 8 - timeSec * 2.2) % waterY + waterY) % waterY;
    const pulse = Math.sin(timeSec * 2.4 + i * 1.9);
    if (pulse > -0.2) {
      const ix = Math.floor(mx);
      const iy = Math.floor(my);
      const p = (iy * w + ix) * 4;
      data[p] = 255;
      data[p + 1] = pulse > 0.45 ? 252 : 226;
      data[p + 2] = pulse > 0.45 ? 204 : 112;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 3: Hex Wave Orb                                                   */
/* -------------------------------------------------------------------------- */

const ORB_BG_RAMP: readonly RGB[] = [
  [8, 10, 22],
  [16, 18, 40],
  [26, 28, 62],
  [44, 34, 88],
];

const HEX_COOL_RAMP: readonly RGB[] = [
  [14, 18, 48],
  [26, 44, 106],
  [36, 98, 168],
  [48, 178, 218],
  [144, 240, 255],
  [244, 254, 255],
];

const HEX_WARM_RAMP: readonly RGB[] = [
  [24, 10, 44],
  [78, 22, 112],
  [154, 36, 168],
  [234, 74, 172],
  [255, 166, 224],
  [255, 242, 252],
];

function hexEdgeDistance(u: number, v: number): { edge: number; cellId: number } {
  // Fast crisp hexagonal tiling distance to nearest cell border
  const s = 1.0;
  const r = 0.8660254;
  const qx = u / s;
  const qy = v / r;

  const gx = Math.floor(qx);
  const gy = Math.floor(qy);
  let best = 10;
  let second = 10;
  let bestId = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = gx + dx;
      const cy = gy + dy;
      const px = cx + ((cy & 1) !== 0 ? 0.5 : 0);
      const py = cy;
      const d = Math.hypot((qx - px) * s, (qy - py) * r);
      if (d < best) {
        second = best;
        best = d;
        bestId = hash2(cx, cy, 313);
      } else if (d < second) {
        second = d;
      }
    }
  }
  return { edge: clamp01(1 - (second - best) * 2.1), cellId: bestId };
}

function renderHexWaveOrb(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const cx = w * 0.5;
  const cy = h * 0.48;
  const orbR = Math.min(w, h) * 0.36;
  const rotY = timeSec * 0.55;
  const rotX = 0.28 + Math.sin(timeSec * 0.35) * 0.14;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const nr = dist / orbR;
      const p = (y * w + x) * 4;
      let rgb: RGB;

      if (nr <= 1.0) {
        // Exact analytical 3D sphere normal
        const sx = dx / orbR;
        const sy = dy / orbR;
        const sz = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));

        // Rotate normal around Y then X
        const rx = sx * cosY + sz * sinY;
        const rz1 = -sx * sinY + sz * cosY;
        const ry = sy * cosX - rz1 * sinX;
        const rz = sy * sinX + rz1 * cosX;

        // Spherical UV for crisp geodesic hex lattice
        const lon = Math.atan2(rx, rz);
        const lat = Math.asin(Math.max(-1, Math.min(1, ry)));
        const u = (lon / Math.PI) * 5.2;
        const v = (lat / (Math.PI * 0.5)) * 2.8;

        const { edge, cellId } = hexEdgeDistance(u, v);
        // Concentric 3D traveling wave pulse across sphere surface
        const wave = Math.sin(lat * 9 + lon * 3 - timeSec * 3.1 + cellId * 2.5) * 0.5 + 0.5;
        const rim = Math.pow(1 - sz, 2.2);
        const keyLight = clamp01(-sx * 0.45 - sy * 0.5 + sz * 0.72);
        const spec = Math.pow(keyLight, 8) * 0.38;

        const energy = clamp01(
          0.12 +
            keyLight * 0.18 +
            Math.pow(edge, 2.8) * (0.58 + wave * 0.52) +
            rim * 0.64 +
            spec,
        );

        // Shift smoothly between cyan-blue and magenta-violet ramps across wave phase
        const blend = clamp01(0.5 + 0.5 * Math.sin(lon * 1.4 - timeSec * 1.2 + ry * 2));
        const cool = samplePaletteDither(HEX_COOL_RAMP, energy, x, y);
        const warm = samplePaletteDither(HEX_WARM_RAMP, energy, x, y);
        rgb = blend > bayerAt(x, y) ? warm : cool;
      } else {
        // Deep studio gallery backdrop with perspective wave floor
        const horizon = h * 0.66;
        let bgVal = clamp01(0.32 - Math.abs(y / h - 0.52) * 0.45);
        if (y > horizon) {
          const floorT = (y - horizon) / Math.max(1, h - horizon);
          const ring = Math.sin((nr - 1) * 18 - timeSec * 3.2) * 0.5 + 0.5;
          bgVal = clamp01(bgVal + ring * (1 - floorT) * 0.36);
        }
        rgb = samplePaletteDither(ORB_BG_RAMP, bgVal, x, y);

        // Smooth Bayer-dithered dual-tone outer halo ring (no center seam)
        const halo = Math.exp(-(nr - 1.0) * 3.4) * 0.85;
        const ringBand = Math.exp(-Math.pow((nr - 1.22) * 18, 2)) * 0.55;
        const glow = Math.max(halo, ringBand);
        if (glow > 0.08 && glow > bayerAt(x, y)) {
          const blend = clamp01(0.5 + 0.5 * (dx / (orbR * 1.15)));
          const cool = samplePaletteDither(HEX_COOL_RAMP, clamp01(glow * 0.82), x, y);
          const warm = samplePaletteDither(HEX_WARM_RAMP, clamp01(glow * 0.82), x, y);
          rgb = blend > bayerAt(x + 2, y + 1) ? warm : cool;
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Orbiting pixel energy shards around the geodesic orb
  for (let i = 0; i < 14; i++) {
    const angle = timeSec * (0.45 + (i % 3) * 0.14) + (i * Math.PI * 2) / 14;
    const radX = orbR * (1.28 + (i % 2) * 0.12);
    const radY = orbR * 0.42;
    const ox = Math.round(cx + Math.cos(angle) * radX);
    const oy = Math.round(cy + Math.sin(angle) * radY + Math.sin(angle * 2) * orbR * 0.18);
    if (ox >= 1 && ox < w - 1 && oy >= 1 && oy < h - 1 && Math.sin(angle) >= -0.35) {
      const col: RGB = i % 2 === 0 ? [134, 242, 255] : [255, 162, 232];
      const p = (oy * w + ox) * 4;
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      const p2 = (oy * w + ox + 1) * 4;
      data[p2] = col[0];
      data[p2 + 1] = col[1];
      data[p2 + 2] = col[2];
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 4: Lunar Orbit (True 3D Spherical Phase Lighting + Rotation)      */
/* -------------------------------------------------------------------------- */

const LUNAR_SPACE_RAMP: readonly RGB[] = [
  [4, 6, 16],
  [9, 12, 28],
  [16, 20, 44],
  [26, 28, 62],
  [42, 38, 78],
];

const LUNAR_LIT_RAMP: readonly RGB[] = [
  [54, 62, 86],
  [92, 102, 126],
  [138, 146, 164],
  [184, 188, 198],
  [222, 224, 226],
  [248, 246, 234],
];

const LUNAR_EARTHSHINE_RAMP: readonly RGB[] = [
  [8, 12, 28],
  [15, 22, 46],
  [24, 34, 66],
  [36, 48, 86],
];

interface LunarCrater {
  x: number;
  y: number;
  z: number;
  r: number;
  depth: number;
  rays: boolean;
}

const LUNAR_CRATERS: readonly LunarCrater[] = (() => {
  const list: LunarCrater[] = [];
  for (let i = 0; i < 42; i++) {
    const u = hash2(i, 1, 701) * 1.88 - 0.94;
    const phi = hash2(i, 2, 709) * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const isHero = i < 4;
    const r = isHero ? 0.12 + hash2(i, 3, 719) * 0.05 : 0.045 + hash2(i, 3, 719) * 0.065;
    const depth = isHero ? 0.42 : 0.18 + hash2(i, 4, 727) * 0.22;
    list.push({
      x: s * Math.cos(phi),
      y: u,
      z: s * Math.sin(phi),
      r,
      depth,
      rays: i < 2,
    });
  }
  return list;
})();

function sampleLunarHeight(ux: number, uy: number, uz: number): {
  albedo: number;
  craterH: number;
} {
  // Seamless 3D triplanar fbm (zero longitude wrap seam as moon rotates!)
  const nXY = fbm(ux * 2.0 + 1.1, uy * 2.0 - 0.6, 17);
  const nYZ = fbm(uy * 2.0 + 3.8, uz * 2.0 + 2.1, 41);
  const nZX = fbm(uz * 2.0 - 2.6, ux * 2.0 + 3.4, 67);
  const macro = (nXY + nYZ + nZX) / 3;

  const dXY = fbm(ux * 7.2 - 0.5, uy * 7.2 + 1.8, 103);
  const dZX = fbm(uz * 7.2 + 2.2, ux * 7.2 - 3.1, 131);
  const micro = (dXY + dZX) * 0.5;

  // Dramatic dark basaltic lunar maria (iconic recognizable Moon silhouette!)
  const mareMask = clamp01((0.54 - macro) * 4.2);
  let albedo = 0.78 - mareMask * 0.54 + (micro - 0.5) * 0.24;
  let craterH = (micro - 0.5) * 0.22;

  // Organically eroded 3D craters & subtle bright ejecta rims
  const rimJitter = (micro - 0.5) * 0.14;
  for (let i = 0; i < LUNAR_CRATERS.length; i++) {
    const c = LUNAR_CRATERS[i];
    const dot = ux * c.x + uy * c.y + uz * c.z;
    if (dot < 0.8) continue;
    const dx = ux - c.x;
    const dy = uy - c.y;
    const dz = uz - c.z;
    const dist = Math.hypot(dx, dy, dz);
    const nr = dist / c.r + rimJitter;
    if (nr < 1.35) {
      if (nr < 0.8) {
        const bowl = Math.cos((nr / 0.8) * Math.PI * 0.5);
        craterH -= bowl * c.depth;
        albedo -= bowl * 0.14 * c.depth;
      } else if (nr < 1.18) {
        const rimT = Math.sin(((nr - 0.8) / 0.38) * Math.PI);
        craterH += rimT * c.depth * 0.42;
        albedo += rimT * 0.12;
      }
      if (c.rays && nr > 0.95 && nr < 1.35) {
        const rayPat = Math.abs(Math.sin((dx - dy) * 32 + dz * 22));
        if (rayPat > 0.84) albedo += (1 - (nr - 0.95) / 0.4) * 0.14;
      }
    }
  }

  return {
    albedo: clamp01(albedo),
    craterH,
  };
}

function renderLunarOrbit(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const cx = w * 0.5;
  const cy = h * 0.49;
  const moonR = Math.min(w, h) * 0.365;

  // Moon rotates steadily around its tilted polar axis
  const spinAngle = timeSec * 0.22;
  const cosSpin = Math.cos(spinAngle);
  const sinSpin = Math.sin(spinAngle);
  const tilt = 0.14;
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);

  // Orbiting directional sunlight produces smooth phases: Full -> Gibbous -> Half -> Crescent -> New
  const lightAngle = -0.3 + timeSec * 0.45;
  const rawLx = Math.sin(lightAngle);
  const rawLy = -0.14;
  const rawLz = Math.cos(lightAngle);
  const lLen = Math.hypot(rawLx, rawLy, rawLz);
  const lx = rawLx / lLen;
  const ly = rawLy / lLen;
  const lz = rawLz / lLen;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const nr = dist / moonR;
      const p = (y * w + x) * 4;
      let rgb: RGB;

      if (nr <= 1.0) {
        const nx = dx / moonR;
        const ny = dy / moonR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

        // Tilt & spin sphere normal into lunar body coordinates
        const ty = ny * cosTilt - nz * sinTilt;
        const tz = ny * sinTilt + nz * cosTilt;
        const ux = nx * cosSpin + tz * sinSpin;
        const uz = -nx * sinSpin + tz * cosSpin;
        const uy = ty;

        // Sample height + finite-difference gradient for sculpted crater shadows along the terminator!
        const surf = sampleLunarHeight(ux, uy, uz);
        const eps = 0.025;
        const hX = sampleLunarHeight(ux + eps, uy, uz).craterH;
        const hY = sampleLunarHeight(ux, uy + eps, uz).craterH;
        const gradX = (hX - surf.craterH) / eps;
        const gradY = (hY - surf.craterH) / eps;

        // Rotate tangent perturbation back toward view space
        const pnx = nx - (gradX * cosSpin) * 0.24;
        const pny = ny - (gradY * cosTilt) * 0.24;
        const pnz = nz;
        const pLen = Math.hypot(pnx, pny, pnz) || 1;
        const ndotlPerturbed = (pnx * lx + pny * ly + pnz * lz) / pLen;
        const geomNdotL = nx * lx + ny * ly + nz * lz;

        if (geomNdotL > 0.01) {
          // Illuminated side: Lommel-Seeliger-style regolith lighting + crisp crater relief
          const diff = clamp01(ndotlPerturbed * 1.15);
          const wrap = Math.pow(clamp01(geomNdotL), 0.56);
          const termContrast = clamp01(geomNdotL / 0.16);
          const relief = surf.albedo * (0.34 + 0.66 * (diff * 0.68 + wrap * 0.32));
          const litVal = clamp01(relief * (0.48 + 0.52 * termContrast) + wrap * 0.12);
          rgb = samplePaletteDither(LUNAR_LIT_RAMP, litVal, x, y);

          // Soft terminator transition into cool indigo earthshine
          if (geomNdotL < 0.14) {
            const esVal = clamp01(0.18 + surf.albedo * 0.68 + (1 - nz) * 0.12);
            const esCol = samplePaletteDither(LUNAR_EARTHSHINE_RAMP, esVal, x, y);
            const blend = clamp01(1 - geomNdotL / 0.14);
            rgb = blend > bayerAt(x, y) ? esCol : rgb;
          }
        } else {
          // Shadowed side: cool blue-indigo Earthshine clearly revealing rotating maria & craters!
          const rimES = Math.pow(1 - nz, 2.0) * 0.22;
          const esVal = clamp01(0.12 + surf.albedo * 0.72 + surf.craterH * 0.28 + rimES);
          rgb = samplePaletteDither(LUNAR_EARTHSHINE_RAMP, esVal, x, y);
        }
      } else {
        // Deep starry space with faint tilted Milky Way ribbon
        const neb = fbm(x / (w * 0.26) - 0.8, y / (h * 0.26) + 1.4, 83);
        const milky = Math.exp(-Math.pow((y / h - 0.48 + (x / w - 0.5) * 0.55) * 3.4, 2));
        const bgVal = clamp01(neb * 0.45 + milky * 0.42 - 0.14);
        rgb = samplePaletteDither(LUNAR_SPACE_RAMP, bgVal, x, y);

        // Soft Bayer-dithered optical halo strongest on the currently sunlit limb
        const dirDot = (dx * lx + dy * ly) / Math.max(1, dist);
        const litBoost = clamp01(0.24 + (dirDot * 0.5 + 0.5) * 0.76 * clamp01(0.55 + lz * 0.65));
        const halo = Math.exp(-(nr - 1.0) * 3.8) * 0.72 * litBoost;
        if (halo > 0.05 && halo > bayerAt(x, y)) {
          rgb = mixRgb(rgb, [196, 214, 248], clamp01(halo * 0.78));
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Deterministic twinkling stars & diamond sparkles
  const starCount = Math.round((w * h) / 620);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 5, 401) * w);
    const sy = Math.floor(hash2(i, 11, 419) * h);
    if (Math.hypot(sx - cx, sy - cy) < moonR * 1.04) continue;
    const tw = Math.sin(timeSec * (1.1 + (i % 5) * 0.35) + i * 2.7);
    const p = (sy * w + sx) * 4;
    const sc: RGB =
      tw > 0.45
        ? i % 4 === 0
          ? [255, 242, 210]
          : [224, 238, 255]
        : [128, 146, 202];
    data[p] = sc[0];
    data[p + 1] = sc[1];
    data[p + 2] = sc[2];
    if (i % 14 === 0 && tw > 0.4 && sx > 0 && sx < w - 1 && sy > 0 && sy < h - 1) {
      const dim: RGB = [138, 168, 224];
      for (const off of [-1, 1, -w, w]) {
        const op = p + off * 4;
        data[op] = dim[0];
        data[op + 1] = dim[1];
        data[op + 2] = dim[2];
      }
    }
  }

  // Occasional shooting star arc across upper sky
  const cycle = timeSec % 8.4;
  if (cycle < 1.1) {
    const prog = cycle / 1.1;
    const hx = w * (0.14 + prog * 0.42);
    const hy = h * (0.1 + prog * 0.16);
    const tail = Math.round(w * 0.08);
    for (let k = 0; k < tail; k++) {
      const ix = Math.round(hx - k);
      const iy = Math.round(hy - k * 0.36);
      if (ix < 0 || ix >= w || iy < 0 || iy >= h) continue;
      if (Math.hypot(ix - cx, iy - cy) < moonR * 1.05) continue;
      const f = 1 - k / tail;
      const p = (iy * w + ix) * 4;
      const col = mixRgb([data[p], data[p + 1], data[p + 2]], [244, 248, 255], f * 0.85);
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Tiny Inline Icons                                                          */
/* -------------------------------------------------------------------------- */

function PlayPauseGlyph({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="1" width="2" height="8" fill="currentColor" />
        <rect x="6" y="1" width="2" height="8" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M2 1h2v1h2v1h2v1h1v2H8v1H6v1H4v1H2z" fill="currentColor" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelPainting({
  scene: controlledScene,
  defaultScene = "solar-cosmos",
  onSceneChange,
  bitDepth: controlledBitDepth,
  defaultBitDepth = "32bit",
  framed = true,
  animated = true,
  interactiveSwitcher = true,
  title,
  subtitle,
  locale = "en",
  className,
  ...props
}: PixelPaintingProps) {
  const { playSound } = usePixelSound();
  const [internalScene, setInternalScene] = React.useState<PixelPaintingScene>(defaultScene);
  const [internalBitDepth, setInternalBitDepth] = React.useState<PixelBitDepth>(defaultBitDepth);
  const [playing, setPlaying] = React.useState<boolean>(animated);

  React.useEffect(() => {
    setPlaying(animated);
  }, [animated]);

  const scene = controlledScene ?? internalScene;
  const bitDepth = controlledBitDepth ?? internalBitDepth;
  const dims = PAINTING_SIZES[bitDepth];
  const meta = SCENE_META[scene];
  const isVi = locale === "vi";
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const resolvedTitle = title ?? (isVi ? meta.titleVi : meta.titleEn);
  const resolvedSubtitle = subtitle ?? (isVi ? meta.subtitleVi : meta.subtitleEn);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const render = (timeSec: number) => {
      if (typeof ctx.createImageData !== "function" || typeof ctx.putImageData !== "function") {
        return;
      }
      const img = ctx.createImageData(dims.w, dims.h);
      if (scene === "solar-cosmos") {
        renderSolarCosmos(dims.w, dims.h, timeSec, img.data);
      } else if (scene === "sunlit-ruins") {
        renderSunlitRuins(dims.w, dims.h, timeSec, img.data);
      } else if (scene === "hex-wave-orb") {
        renderHexWaveOrb(dims.w, dims.h, timeSec, img.data);
      } else {
        renderLunarOrbit(dims.w, dims.h, timeSec, img.data);
      }
      ctx.putImageData(img, 0, 0);
    };

    render(2.4);
    if (!playing) return;

    let rafId: number | null = null;
    const startMs = performance.now();
    let lastMs = -Infinity;

    const loop = (now: number) => {
      if (now - lastMs >= 42) {
        lastMs = now;
        render((now - startMs) / 1000 + 2.4);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [scene, dims.w, dims.h, playing]);

  const handleSceneSelect = (next: PixelPaintingScene) => {
    playSound("toggle");
    if (controlledScene === undefined) {
      setInternalScene(next);
    }
    onSceneChange?.(next);
  };

  return (
    <figure
      data-slot="pixel-painting"
      data-scene={scene}
      data-bit-depth={bitDepth}
      data-framed={framed ? "true" : "false"}
      className={cn("flex flex-col gap-2.5 w-full max-w-[520px]", className)}
      {...props}
    >
      {/* Museum Frame Wrapper */}
      <div
        className={cn(
          "relative w-full",
          framed
            ? "p-2.5 sm:p-3.5 bg-[#3b2a1c] border-[3px] border-[#1f160e] shadow-[inset_0_2px_0_#7c5c3e,inset_0_-2px_0_#24180f,4px_4px_0_var(--nb-shadow-color)]"
            : "",
        )}
      >
        {/* Corner Brass Pixel Rivets when framed */}
        {framed && (
          <>
            <span aria-hidden="true" className="absolute top-1 left-1 w-1.5 h-1.5 bg-[#d4a94f]" />
            <span aria-hidden="true" className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#d4a94f]" />
            <span aria-hidden="true" className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-[#d4a94f]" />
            <span aria-hidden="true" className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-[#d4a94f]" />
          </>
        )}

        {/* Inner Archival Mat Border */}
        <div
          className={cn(
            "w-full",
            framed
              ? "p-1.5 bg-[#f2ecdc] border-2 border-[#b89748] shadow-[inset_0_0_0_1px_#261b12]"
              : "border-[var(--nb-border-width)] border-[var(--nb-border)]",
          )}
        >
          <div className="relative w-full aspect-[16/10] bg-[#070612] overflow-hidden">
            <canvas
              ref={canvasRef}
              width={dims.w}
              height={dims.h}
              className="block w-full h-full"
              style={{ imageRendering: "pixelated" }}
              aria-label={resolvedTitle}
            />
          </div>
        </div>
      </div>

      {/* Museum Nameplate & Controls */}
      <figcaption className="flex flex-col gap-2 px-3 py-2 bg-[var(--nb-surface)] border-[var(--nb-border-width)] border-[var(--nb-border)] text-[var(--nb-fg)]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="nb-font-mono text-[9px] uppercase px-1 py-0.5 bg-[var(--nb-surface-alt)] border border-[var(--nb-border)]/50 text-[var(--nb-muted)]">
                {meta.plateNo}
              </span>
              <span className="nb-font-display text-sm font-bold tracking-wide truncate">
                {resolvedTitle}
              </span>
            </div>
            <div className="text-[11px] text-[var(--nb-muted)] truncate mt-0.5">
              {resolvedSubtitle}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound("blip");
              setPlaying((p) => !p);
            }}
            aria-label={playing ? (isVi ? "Tạm dừng" : "Pause") : isVi ? "Chạy" : "Play"}
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <PlayPauseGlyph playing={playing} />
            <span>{playing ? (isVi ? "Dừng" : "Pause") : isVi ? "Chạy" : "Play"}</span>
          </button>
        </div>

        {interactiveSwitcher && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--nb-border)]/30">
            <div className="flex flex-wrap gap-1">
              {SCENE_ORDER.map((item) => {
                const active = scene === item;
                const sMeta = SCENE_META[item];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleSceneSelect(item)}
                    aria-pressed={active}
                    className={cn(
                      "px-2 py-0.5 text-[10px] font-bold uppercase border cursor-pointer",
                      active
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-border)]"
                        : "bg-[var(--nb-bg)] border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                    )}
                  >
                    {isVi ? sMeta.titleVi : sMeta.titleEn}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-1">
              {BIT_DEPTH_ORDER.map((bd) => {
                const active = bitDepth === bd;
                return (
                  <button
                    key={bd}
                    type="button"
                    onClick={() => {
                      playSound("blip");
                      if (controlledBitDepth === undefined) {
                        setInternalBitDepth(bd);
                      }
                    }}
                    aria-pressed={active}
                    className={cn(
                      "px-1.5 py-0.5 nb-font-mono text-[10px] font-bold border cursor-pointer",
                      active
                        ? "bg-[var(--nb-fg)] text-[var(--nb-surface)] border-[var(--nb-fg)]"
                        : "bg-[var(--nb-bg)] border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                    )}
                  >
                    {bd}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
