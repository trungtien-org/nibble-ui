/**
 * @registry
 * name="pixel-isometric-weather"
 * type="block"
 * title="Pixel Isometric Weather"
 * description="64-bit Studio Ghibli-inspired floating isometric pixel island weather diorama with cascading waterfall, curved-roof cottage, seasonal swaying trees, Tōrō lantern, volumetric cloud sea, hourly curve, and 5-day forecast."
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

export type IsometricCondition = "sunny" | "cloudy" | "rain" | "snow" | "night";

export interface IsometricHourlyPoint {
  hour: string;
  tempC: number;
}

export interface IsometricForecastDay {
  day: string;
  condition: IsometricCondition;
  highC: number;
  lowC: number;
}

export interface PixelIsometricWeatherProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  condition?: IsometricCondition;
  defaultCondition?: IsometricCondition;
  onConditionChange?: (condition: IsometricCondition) => void;
  bitDepth?: PixelBitDepth;
  location?: string;
  temperatureC?: number;
  humidity?: number;
  windKmh?: number;
  hourly?: IsometricHourlyPoint[];
  forecast?: IsometricForecastDay[];
  animated?: boolean;
  interactive?: boolean;
  locale?: "en" | "vi";
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Presets                                                        */
/* -------------------------------------------------------------------------- */

const CONDITIONS: readonly IsometricCondition[] = [
  "sunny",
  "cloudy",
  "rain",
  "snow",
  "night",
];

const BIT_DEPTH_DIMENSIONS: Record<PixelBitDepth, { w: number; h: number }> = {
  "8bit": { w: 160, h: 120 },
  "16bit": { w: 224, h: 168 },
  "32bit": { w: 320, h: 240 },
  "64bit": { w: 480, h: 360 },
};

/** Reference virtual canvas (true 64-bit native resolution). */
const VW = 480;
const VH = 360;

type RGB = readonly [number, number, number];

interface ConditionMeta {
  tempC: number;
  humidity: number;
  windKmh: number;
  labelEn: string;
  labelVi: string;
  shortEn: string;
  shortVi: string;
  skyStops: readonly RGB[];
  hourly: number[];
}

const CONDITION_PRESETS: Record<IsometricCondition, ConditionMeta> = {
  sunny: {
    tempC: 24,
    humidity: 48,
    windKmh: 12,
    labelEn: "Clear & Sunny",
    labelVi: "Nắng đẹp",
    shortEn: "Sun",
    shortVi: "Nắng",
    // Ghibli Morning Haze: azure -> cyan pastel -> soft mist cream
    skyStops: [
      [62, 134, 212],
      [96, 168, 232],
      [148, 208, 246],
      [188, 228, 251],
      [226, 242, 250],
      [246, 245, 234],
    ],
    hourly: [19, 21, 24, 26, 25, 22, 19],
  },
  cloudy: {
    tempC: 19,
    humidity: 68,
    windKmh: 16,
    labelEn: "Soft Overcast",
    labelVi: "Nhiều mây",
    shortEn: "Cloud",
    shortVi: "Mây",
    // Silver-blue diffused overcast sky
    skyStops: [
      [88, 112, 142],
      [118, 142, 170],
      [154, 176, 198],
      [188, 206, 222],
      [216, 226, 236],
      [232, 238, 244],
    ],
    hourly: [17, 18, 19, 20, 19, 17, 16],
  },
  rain: {
    tempC: 16,
    humidity: 91,
    windKmh: 24,
    labelEn: "Evening Shower",
    labelVi: "Mưa rào",
    shortEn: "Rain",
    shortVi: "Mưa",
    // Stormy indigo-slate twilight
    skyStops: [
      [20, 32, 54],
      [34, 52, 78],
      [50, 74, 102],
      [70, 98, 126],
      [98, 124, 148],
      [124, 146, 168],
    ],
    hourly: [15, 16, 16, 17, 15, 14, 14],
  },
  snow: {
    tempC: -3,
    humidity: 74,
    windKmh: 14,
    labelEn: "Crisp Snowfall",
    labelVi: "Tuyết rơi",
    shortEn: "Snow",
    shortVi: "Tuyết",
    // Frosty alpine pastel blue sky
    skyStops: [
      [68, 104, 152],
      [104, 142, 188],
      [146, 180, 218],
      [188, 214, 238],
      [220, 236, 248],
      [240, 247, 253],
    ],
    hourly: [-6, -5, -3, -2, -3, -5, -7],
  },
  night: {
    tempC: 14,
    humidity: 62,
    windKmh: 9,
    labelEn: "Starlit Night",
    labelVi: "Đêm đầy sao",
    shortEn: "Night",
    shortVi: "Đêm",
    // Velvet midnight -> twilight indigo -> misty lavender horizon
    skyStops: [
      [7, 11, 30],
      [14, 21, 56],
      [24, 34, 80],
      [38, 46, 104],
      [58, 60, 124],
      [86, 76, 138],
    ],
    hourly: [16, 15, 14, 13, 12, 12, 13],
  },
};

const DEFAULT_HOURS = ["06h", "09h", "12h", "15h", "18h", "21h", "00h"];

const DEFAULT_FORECAST_EN: IsometricForecastDay[] = [
  { day: "Mon", condition: "sunny", highC: 25, lowC: 17 },
  { day: "Tue", condition: "cloudy", highC: 21, lowC: 15 },
  { day: "Wed", condition: "rain", highC: 18, lowC: 13 },
  { day: "Thu", condition: "snow", highC: 1, lowC: -4 },
  { day: "Fri", condition: "night", highC: 22, lowC: 14 },
];

const DEFAULT_FORECAST_VI: IsometricForecastDay[] = [
  { day: "T2", condition: "sunny", highC: 25, lowC: 17 },
  { day: "T3", condition: "cloudy", highC: 21, lowC: 15 },
  { day: "T4", condition: "rain", highC: 18, lowC: 13 },
  { day: "T5", condition: "snow", highC: 1, lowC: -4 },
  { day: "T6", condition: "night", highC: 22, lowC: 14 },
];

/* -------------------------------------------------------------------------- */
/* Fast Color, Noise & Bayer 4×4 Dither Helpers                               */
/* -------------------------------------------------------------------------- */

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const c = clamp01(t);
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

function bayerAt(x: number, y: number): number {
  return (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
}

function sampleStopsDither(stops: readonly RGB[], t: number, x: number, y: number): RGB {
  const last = stops.length - 1;
  const scaled = clamp01(t) * last;
  const idx = Math.min(last - 1, Math.floor(scaled));
  const frac = scaled - idx;
  return frac > bayerAt(x, y) ? stops[idx + 1] : stops[idx];
}

function hashInt(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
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
    valueNoise(x, y, seed) * 0.56 +
    valueNoise(x * 2.04 + 4.1, y * 2.04 - 1.9, seed + 19) * 0.28 +
    valueNoise(x * 4.08 - 3.3, y * 4.08 + 2.7, seed + 41) * 0.16
  );
}

/* -------------------------------------------------------------------------- */
/* Resolution-Independent PixelSurface (1:1 crisp Bayer dithering!)           */
/* -------------------------------------------------------------------------- */

class PixelSurface {
  readonly w: number;
  readonly h: number;
  readonly s: number; // scale relative to 480x360 virtual space
  readonly data: Uint8ClampedArray;

  constructor(w: number, h: number, baseData?: Uint8ClampedArray) {
    this.w = w;
    this.h = h;
    this.s = w / VW;
    this.data = new Uint8ClampedArray(w * h * 4);
    if (baseData) {
      this.data.set(baseData);
    }
  }

  /** Map virtual X (0..480) to native pixel X. */
  px(vx: number): number {
    return vx * this.s;
  }

  /** Map virtual Y (0..360) to native pixel Y. */
  py(vy: number): number {
    return vy * this.s;
  }

  set(x: number, y: number, c: RGB): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const p = (iy * this.w + ix) * 4;
    this.data[p] = c[0];
    this.data[p + 1] = c[1];
    this.data[p + 2] = c[2];
    this.data[p + 3] = 255;
  }

  blend(x: number, y: number, c: RGB, alpha: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const a = clamp01(alpha);
    if (a <= 0.004) return;
    const p = (iy * this.w + ix) * 4;
    const inv = 1 - a;
    this.data[p] = Math.round(this.data[p] * inv + c[0] * a);
    this.data[p + 1] = Math.round(this.data[p + 1] * inv + c[1] * a);
    this.data[p + 2] = Math.round(this.data[p + 2] * inv + c[2] * a);
    this.data[p + 3] = 255;
  }

  addBlend(x: number, y: number, c: RGB, alpha: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const a = clamp01(alpha);
    if (a <= 0.004) return;
    const p = (iy * this.w + ix) * 4;
    this.data[p] = Math.min(255, Math.round(this.data[p] + c[0] * a));
    this.data[p + 1] = Math.min(255, Math.round(this.data[p + 1] + c[1] * a));
    this.data[p + 2] = Math.min(255, Math.round(this.data[p + 2] + c[2] * a));
    this.data[p + 3] = 255;
  }

  ditherSet(x: number, y: number, c: RGB, prob: number): void {
    if (prob <= 0) return;
    if (prob >= 1 || prob > bayerAt(x | 0, y | 0)) {
      this.set(x, y, c);
    }
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w));
    const y1 = Math.min(this.h, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      let p = (py * this.w + x0) * 4;
      for (let px = x0; px < x1; px++) {
        this.data[p] = c[0];
        this.data[p + 1] = c[1];
        this.data[p + 2] = c[2];
        this.data[p + 3] = 255;
        p += 4;
      }
    }
  }

  disc(cx: number, cy: number, r: number, c: RGB): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy2 <= r2) {
          this.set(x, y, c);
        }
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    const irx2 = 1 / (rx * rx);
    const iry2 = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const ny2 = dy * dy * iry2;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx * irx2 + ny2 <= 1) {
          this.set(x, y, c);
        }
      }
    }
  }

  /** Soft atmospheric Bayer-dithered radial halo using additive/alpha blend (zero harsh rings). */
  glowDisc(cx: number, cy: number, r: number, c: RGB, strength: number, additive = false): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const falloff = 1 - Math.sqrt(d2) / r;
        const smooth = falloff * falloff * strength;
        // Subtle Bayer quantization for authentic 64-bit pixel glow aesthetic
        const ditherBoost = bayerAt(x, y) * 0.08;
        const a = clamp01(smooth + (smooth > 0.06 ? ditherBoost * smooth : 0));
        if (additive) {
          this.addBlend(x, y, c, a);
        } else {
          this.blend(x, y, c, a);
        }
      }
    }
  }

  /** Soft Bayer-dithered elliptical light pool (for warm lantern spill on grass/water). */
  glowEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB, strength: number): void {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    const irx2 = 1 / (rx * rx);
    const iry2 = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const ny2 = dy * dy * iry2;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx * irx2 + ny2;
        if (d2 >= 1) continue;
        const falloff = 1 - Math.sqrt(d2);
        const a = clamp01(falloff * falloff * strength);
        // Quantized gentle glow stippling
        const stepped = Math.floor(a * 6 + bayerAt(x, y)) / 6;
        this.addBlend(x, y, c, stepped);
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: RGB, alpha = 1): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (alpha >= 0.99) {
        this.set(ix0, iy0, c);
      } else {
        this.blend(ix0, iy0, c, alpha);
      }
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  fillPoly(
    pts: readonly (readonly [number, number])[],
    colorFn: (x: number, y: number) => RGB | null,
  ): void {
    let minY = this.h;
    let maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.h - 1, Math.ceil(maxY));
    const xs: number[] = [];
    for (let y = yStart; y <= yEnd; y++) {
      xs.length = 0;
      const sy = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          const t = (sy - a[1]) / (b[1] - a[1]);
          xs.push(a[0] + t * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(0, Math.floor(xs[i]));
        const x1 = Math.min(this.w - 1, Math.ceil(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = colorFn(x, y);
          if (c) this.set(x, y, c);
        }
      }
    }
  }

  /** Painterly Ghibli volumetric cloud cluster with crisp Bayer rim lighting & shaded belly. */
  drawVolumetricCloud(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    ramp: readonly [RGB, RGB, RGB, RGB], // [deepShade, midShade, body, brightRim]
    seed: number,
  ): void {
    const x0 = Math.max(0, Math.floor(cx - rx - 2));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 2));
    const y0 = Math.max(0, Math.floor(cy - ry - 2));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 2));
    const puffs: readonly (readonly [number, number, number])[] = [
      [-0.56, 0.2, 0.44],
      [-0.26, -0.18, 0.56],
      [0.08, -0.28, 0.62],
      [0.42, -0.05, 0.5],
      [0.64, 0.26, 0.36],
    ];
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        // Flat billowy bottom characteristic of cumulus clouds
        if (ny > 0.56) continue;
        let density = -1;
        let bestLit = 0;
        for (let i = 0; i < puffs.length; i++) {
          const [ox, oy, rad] = puffs[i];
          const dx = nx - ox;
          const dy = (ny - oy) * 1.15;
          const d = Math.hypot(dx, dy);
          const puffVal = rad - d;
          if (puffVal > density) {
            density = puffVal;
            bestLit = clamp01(0.68 - (ny - oy) * 1.4 - dx * 0.25);
          }
        }
        const n = fbm(nx * 2.8 + seed, ny * 2.8 - seed * 0.7, seed);
        density += (n - 0.5) * 0.2;
        if (density <= 0) continue;
        const bottomFade = smoothstep(0.56, 0.26, ny);
        const shadeVal = clamp01((bestLit * 0.76 + density * 0.55) * bottomFade + (n - 0.45) * 0.22);
        const col = sampleStopsDither(ramp, shadeVal, x, y);
        if (density < 0.045) {
          this.blend(x, y, col, clamp01(density / 0.045));
        } else {
          this.set(x, y, col);
        }
      }
    }
  }

  /** Layered foliage cluster with Bayer-dithered lighting matching Sky Island & Sacred Tree. */
  drawCanopyCluster(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    ramp: readonly RGB[],
    seed: number,
    lightDirX = -0.35,
    lightDirY = -0.82,
    speckleTint?: RGB,
  ): void {
    const x0 = Math.max(0, Math.floor(cx - rx - 3));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 3));
    const y0 = Math.max(0, Math.floor(cy - ry - 3));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 3));
    const irx = 1 / Math.max(1, rx);
    const iry = 1 / Math.max(1, ry);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * iry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * irx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.38) continue;
        const edgeNoise = fbm(x / (9.5 * this.s + 1), y / (9.5 * this.s + 1), seed);
        const rim = 1 - Math.sqrt(d2) + (edgeNoise - 0.48) * 0.52;
        if (rim <= 0.06) continue;
        const nz = Math.sqrt(Math.max(0, 1 - clamp01(d2 * 0.85)));
        const diffuse = clamp01(nx * lightDirX + ny * lightDirY + nz * 0.58);
        const leafTex = valueNoise(x / (2.8 * this.s + 0.5), y / (2.8 * this.s + 0.5), seed + 7);
        const val = clamp01(diffuse * 0.68 + leafTex * 0.28 + edgeNoise * 0.22 - 0.08);
        let col = sampleStopsDither(ramp, val, x, y);
        // Crisp sunlit leaf/petal specular flecks on top crown
        if (speckleTint && diffuse > 0.72 && leafTex > 0.74 && bayerAt(x, y) > 0.35) {
          col = speckleTint;
        }
        this.set(x, y, col);
      }
    }
  }
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

/* -------------------------------------------------------------------------- */
/* Sky Gradient Cache (Blazing Fast 60fps Redraws)                            */
/* -------------------------------------------------------------------------- */

const skyCache = new Map<string, Uint8ClampedArray>();

function getCachedSky(condition: IsometricCondition, w: number, h: number): Uint8ClampedArray {
  const key = `${condition}:${w}x${h}`;
  const hit = skyCache.get(key);
  if (hit) return hit;

  const stops = CONDITION_PRESETS[condition].skyStops;
  const buf = new Uint8ClampedArray(w * h * 4);
  const denom = Math.max(1, h - 1);
  for (let y = 0; y < h; y++) {
    const ny = y / denom;
    // Slight warm/cool horizon curve
    const t = Math.pow(ny, 0.96);
    for (let x = 0; x < w; x++) {
      const col = sampleStopsDither(stops, t, x, y);
      const p = (y * w + x) * 4;
      buf[p] = col[0];
      buf[p + 1] = col[1];
      buf[p + 2] = col[2];
      buf[p + 3] = 255;
    }
  }
  skyCache.set(key, buf);
  return buf;
}

/* -------------------------------------------------------------------------- */
/* Isometric Projection Helper (480×360 virtual coordinates)                  */
/* -------------------------------------------------------------------------- */

function makeIso(icx: number, icy: number, scale: number) {
  return (u: number, v: number, z = 0): [number, number] => [
    (icx + (u - v)) * scale,
    (icy + (u + v) * 0.44 - z) * scale,
  ];
}

/* -------------------------------------------------------------------------- */
/* Complete 64-BIT Isometric Floating Island Scene Renderer                   */
/* -------------------------------------------------------------------------- */

function renderIsometricDiorama(
  condition: IsometricCondition,
  timeSec: number,
  targetW: number,
  targetH: number,
): Uint8ClampedArray {
  const baseSky = getCachedSky(condition, targetW, targetH);
  const surf = new PixelSurface(targetW, targetH, baseSky);
  const sc = targetW / VW;
  const P = (v: number) => v * sc;

  const isNight = condition === "night";
  const isRain = condition === "rain";
  const isSnow = condition === "snow";
  const isCloudy = condition === "cloudy";
  const isDark = isNight || isRain;
  const lightsOn = isNight || isRain || isSnow;

  /* ---------------------------------------------------------------------- */
  /* 1. Celestial Bodies, Aurora, Stars & Diagonal God-Rays                 */
  /* ---------------------------------------------------------------------- */
  if (isNight) {
    // Shimmering northern aurora ribbons in the upper-left sky
    for (let x = 0; x < targetW; x++) {
      const nx = x / targetW;
      const wave1 = Math.sin(nx * 5.2 + timeSec * 0.45) * 18 + Math.cos(nx * 2.7 - timeSec * 0.25) * 10;
      const wave2 = Math.sin(nx * 4.1 - timeSec * 0.35 + 1.4) * 14;
      const envelope = Math.sin(clamp01((nx - 0.02) / 0.72) * Math.PI);
      if (envelope <= 0.02) continue;

      const baseY1 = Math.round(P(64 + wave1));
      const height1 = Math.round(P(52 * envelope));
      for (let dy = 0; dy < height1; dy++) {
        const t = dy / Math.max(1, height1);
        const fade = Math.sin(t * Math.PI) * (1 - t * 0.45) * envelope;
        const streak = 0.6 + 0.4 * Math.sin(nx * 38 + timeSec * 0.75 + dy * 0.05);
        const a = fade * streak * 0.34;
        if (a > 0.015) {
          const auroraCol = mixRgb([56, 238, 192], [136, 118, 255], t);
          if (a + 0.04 > bayerAt(x, baseY1 + dy) * 0.14) {
            surf.addBlend(x, baseY1 + dy, auroraCol, a);
          }
        }
      }

      const baseY2 = Math.round(P(92 + wave2));
      const height2 = Math.round(P(34 * envelope));
      for (let dy = 0; dy < height2; dy++) {
        const t = dy / Math.max(1, height2);
        const a = Math.sin(t * Math.PI) * envelope * 0.2;
        if (a > 0.02) {
          surf.addBlend(x, baseY2 + dy, [96, 196, 255], a);
        }
      }
    }

    // Crisp twinkling multi-size starfield
    const starCount = Math.round(110 * (0.55 + 0.45 * sc));
    for (let i = 0; i < starCount; i++) {
      const sx = Math.floor(hashInt(i * 19 + 7) * targetW);
      const sy = Math.floor(hashInt(i * 37 + 13) * targetH * 0.74);
      const tw = Math.sin(timeSec * (1.4 + (i % 6) * 0.38) + i * 2.17);
      const warm = i % 4 === 0;
      const col: RGB =
        tw > 0.35
          ? warm
            ? [255, 246, 206]
            : [228, 242, 255]
          : tw > -0.25
            ? [170, 188, 236]
            : [98, 114, 168];
      surf.set(sx, sy, col);
      if (i % 13 === 0 && tw > 0.15) {
        const arm: RGB = warm ? [216, 184, 128] : [144, 174, 232];
        surf.blend(sx - 1, sy, arm, 0.7);
        surf.blend(sx + 1, sy, arm, 0.7);
        surf.blend(sx, sy - 1, arm, 0.7);
        surf.blend(sx, sy + 1, arm, 0.7);
        if (sc >= 0.9 && tw > 0.55) {
          surf.blend(sx - 2, sy, arm, 0.32);
          surf.blend(sx + 2, sy, arm, 0.32);
          surf.blend(sx, sy - 2, arm, 0.32);
          surf.blend(sx, sy + 2, arm, 0.32);
        }
      }
    }

    // Crescent moon positioned cleanly below the top-left badge
    const mx = P(148);
    const my = P(80);
    surf.glowDisc(mx, my, P(54), [118, 146, 224], 0.38, true);
    surf.glowDisc(mx, my, P(30), [212, 226, 255], 0.42, true);
    const moonR = P(17.5);
    const cutX = mx + P(6.5);
    const cutY = my - P(4.2);
    const cutR = P(15.2);
    for (let y = Math.floor(my - moonR - 1); y <= Math.ceil(my + moonR + 1); y++) {
      for (let x = Math.floor(mx - moonR - 1); x <= Math.ceil(mx + moonR + 1); x++) {
        const d = Math.hypot(x - mx, y - my);
        if (d > moonR) continue;
        const dc = Math.hypot(x - cutX, y - cutY);
        if (dc < cutR) {
          // Subtle earthshine glow inside shadow side
          const es = clamp01(1 - d / moonR) * 0.14;
          surf.addBlend(x, y, [112, 134, 204], es);
          continue;
        }
        const crater = fbm(x / (5 * sc + 1), y / (5 * sc + 1), 91);
        const rim = clamp01((moonR - d) / (3 * sc + 1));
        const col = sampleStopsDither(
          [
            [218, 212, 178],
            [242, 236, 204],
            [255, 252, 232],
          ],
          clamp01(0.55 + crater * 0.35 + rim * 0.2),
          x,
          y,
        );
        surf.set(x, y, col);
      }
    }
  } else if (condition === "sunny") {
    // Diagonal dreamy Studio Ghibli god-rays streaming from sun positioned cleanly below badge
    const sx = P(144);
    const sy = P(82);
    const rayAngles = [0.42, 0.62, 0.85, 1.08, 1.28];
    for (const ang of rayAngles) {
      const pulse = 0.72 + 0.28 * Math.sin(timeSec * 0.5 + ang * 4);
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const nx = -dy;
      const ny = dx;
      const len = P(320);
      const halfW = P(18 + (ang === 0.62 || ang === 1.08 ? 10 : 0));
      for (let t = P(24); t < len; t += 1) {
        const px = sx + dx * t;
        const py = sy + dy * t;
        if (px < -10 || px > targetW + 10 || py > targetH * 0.82) break;
        const distFade = 1 - t / len;
        const curHalf = halfW * (0.45 + 0.85 * (t / len));
        for (let w = -curHalf; w <= curHalf; w += 1) {
          const rx = Math.round(px + nx * w);
          const ry = Math.round(py + ny * w);
          const wFade = 1 - Math.abs(w) / curHalf;
          const a = wFade * wFade * distFade * 0.08 * pulse;
          if (a > 0.008) {
            surf.addBlend(rx, ry, [255, 250, 222], a);
          }
        }
      }
    }

    // Soft glowing sun disc with multi-layer Bayer radiance
    surf.glowDisc(sx, sy, P(88), [255, 246, 206], 0.42, true);
    surf.glowDisc(sx, sy, P(46), [255, 242, 184], 0.52, true);
    surf.disc(sx, sy, P(20), [255, 248, 212]);
    surf.disc(sx, sy, P(14), [255, 255, 244]);

    // Delicate soaring distant birds
    const birdSpecs = [
      [196, 62, 1.0, 0.2],
      [212, 74, 0.8, 1.3],
      [352, 82, 0.9, 2.1],
      [414, 128, 0.72, 0.7],
    ];
    for (const [bx, by, bs, ph] of birdSpecs) {
      const drift = Math.sin(timeSec * 0.35 + ph) * 8;
      const flap = Math.sin(timeSec * 3.8 + ph * 3) * 2.2 * bs;
      const cx = P(bx + drift);
      const cy = P(by + Math.cos(timeSec * 0.5 + ph) * 2);
      const span = P(4.8 * bs);
      surf.line(cx - span, cy - P(flap), cx, cy + P(1.2 * bs), [255, 255, 250], 0.9);
      surf.line(cx, cy + P(1.2 * bs), cx + span, cy - P(flap), [255, 255, 250], 0.9);
    }
  } else if (isSnow) {
    // Pale serene winter sun behind frost haze (cleanly below top-left badge)
    const sx = P(144);
    const sy = P(82);
    surf.glowDisc(sx, sy, P(64), [232, 244, 255], 0.42, true);
    surf.disc(sx, sy, P(15), [242, 248, 255]);
    surf.disc(sx, sy, P(10.5), [255, 255, 255]);
  } else if (isRain) {
    // Subtle storm sheet-lightning pulse lighting the upper thunderheads
    const flashWave = Math.sin(timeSec * 0.78) * Math.sin(timeSec * 2.3 + 0.8);
    if (flashWave > 0.82) {
      const strength = ((flashWave - 0.82) / 0.18) * 0.24;
      for (let y = 0; y < targetH * 0.55; y++) {
        const f = (1 - y / (targetH * 0.55)) * strength;
        for (let x = 0; x < targetW; x++) {
          surf.addBlend(x, y, [196, 224, 255], f);
        }
      }
      // Crisp distant lightning bolt behind right cloud bank
      const bx = Math.round(P(388));
      surf.line(bx, P(24), bx - P(12), P(72), [236, 246, 255], 0.9);
      surf.line(bx - P(12), P(72), bx + P(6), P(96), [236, 246, 255], 0.9);
      surf.line(bx + P(6), P(96), bx - P(14), P(146), [204, 232, 255], 0.75);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 2. Far Background Volumetric Clouds                                    */
  /* ---------------------------------------------------------------------- */
  const cloudDrift = timeSec * (isRain ? 10 : isCloudy ? 6 : 3.2);
  const farCloudRamp: readonly [RGB, RGB, RGB, RGB] = isRain
    ? [
        [24, 34, 52],
        [36, 52, 74],
        [54, 74, 98],
        [92, 114, 138],
      ]
    : isNight
      ? [
          [20, 26, 56],
          [32, 42, 82],
          [48, 58, 104],
          [78, 86, 138],
        ]
      : isCloudy
        ? [
            [114, 130, 152],
            [150, 166, 188],
            [194, 206, 220],
            [236, 242, 248],
          ]
        : isSnow
          ? [
              [142, 168, 198],
              [184, 206, 228],
              [220, 234, 246],
              [248, 252, 255],
            ]
          : [
              [172, 204, 234],
              [210, 228, 244],
              [238, 244, 246],
              [255, 253, 246],
            ];

  const c1x = (((76 + cloudDrift * 0.5) % (VW + 180)) - 90) * sc;
  const c2x = (((382 + cloudDrift * 0.38) % (VW + 180)) - 90) * sc;
  surf.drawVolumetricCloud(
    c1x,
    P(isRain || isCloudy ? 92 : 102),
    P(isRain || isCloudy ? 86 : 62),
    P(isRain || isCloudy ? 28 : 22),
    farCloudRamp,
    13,
  );
  surf.drawVolumetricCloud(
    c2x,
    P(isRain || isCloudy ? 84 : 92),
    P(isRain || isCloudy ? 94 : 68),
    P(isRain || isCloudy ? 30 : 24),
    farCloudRamp,
    27,
  );
  if (isRain || isCloudy) {
    const c3x = (((238 + cloudDrift * 0.72) % (VW + 200)) - 100) * sc;
    surf.drawVolumetricCloud(c3x, P(38), P(96), P(28), farCloudRamp, 43);
  }

  /* ---------------------------------------------------------------------- */
  /* 3. Back Sea of Clouds (Studio Ghibli Horizon Cloud Bank)               */
  /* ---------------------------------------------------------------------- */
  const seaRamp: readonly [RGB, RGB, RGB, RGB] = isRain
    ? [
        [34, 48, 68],
        [52, 68, 92],
        [78, 98, 122],
        [124, 146, 168],
      ]
    : isNight
      ? [
          [22, 28, 62],
          [36, 44, 88],
          [56, 62, 114],
          [94, 96, 148],
        ]
      : isCloudy
        ? [
            [118, 134, 158],
            [154, 170, 192],
            [196, 208, 224],
            [236, 242, 248],
          ]
        : isSnow
          ? [
              [142, 166, 196],
              [184, 206, 228],
              [222, 236, 248],
              [250, 253, 255],
            ]
          : [
              [162, 186, 218],
              [200, 214, 236],
              [232, 236, 242],
              [255, 252, 242],
            ];

  const drawCloudSeaLayer = (
    yBase: number,
    amp: number,
    freq: number,
    driftSpeed: number,
    seed: number,
    brightnessBias: number,
  ) => {
    const startX = 0;
    const endX = targetW;
    const phase = timeSec * driftSpeed;
    for (let x = startX; x < endX; x++) {
      const vx = x / sc;
      // Billowing overlapping rounded cloud domes
      const dome =
        Math.abs(Math.sin((vx + phase) * freq * 0.018 + seed)) * amp * 0.65 +
        Math.abs(Math.sin((vx * 1.9 - phase * 0.4) * freq * 0.015 + seed * 1.7)) * amp * 0.45;
      const noise = fbm((vx + phase * 0.5) / 48, seed * 0.3, seed);
      const crestY = Math.round(P(yBase - dome - (noise - 0.5) * amp * 0.55));
      for (let y = Math.max(0, crestY); y < targetH; y++) {
        const depth = (y - crestY) / Math.max(1, P(58));
        const val = clamp01(
          brightnessBias + (1 - clamp01(depth * 0.92)) * 0.72 + (noise - 0.5) * 0.16,
        );
        const col = sampleStopsDither(seaRamp, val, x, y);
        surf.set(x, y, col);
      }
      // Subtle crisp rim highlight right on the sunlit upper crest
      if (crestY >= 0 && crestY < targetH) {
        surf.set(x, crestY, seaRamp[3]);
      }
    }
  };

  // Back horizon cloud sea sitting behind the floating island base
  drawCloudSeaLayer(292, 42, 1.0, 2.2, 5, 0.08);
  drawCloudSeaLayer(318, 34, 1.35, 3.6, 17, 0.18);

  /* ---------------------------------------------------------------------- */
  /* 4. Floating Island Geometry Setup (Hero Scale ~66–70% Width!)          */
  /* ---------------------------------------------------------------------- */
  const bob = Math.sin(timeSec * 1.15) * 2.8;
  const icx = 240;
  const icy = 114 + bob;
  const R = 126; // core isometric half-axes in virtual 480x360 space
  const iso = makeIso(icx, icy, sc);

  const pBack = iso(0, 0);
  const pLeft = iso(0, R);
  const pRight = iso(R, 0);
  const pFront = iso(R, R);

  /* ---------------------------------------------------------------------- */
  /* 5. Floating Satellite Mini-Islands (Left, Right & Lower Shard)         */
  /* ---------------------------------------------------------------------- */
  const drawSatelliteIsle = (
    sx: number,
    sy: number,
    radX: number,
    depth: number,
    seed: number,
    hasMiniLantern = false,
  ) => {
    const lx = P(sx);
    const ly = P(sy);
    const rx = P(radX);
    const ry = P(radX * 0.34);
    const dp = P(depth);

    // Hanging clustered emerald vines beneath mini-isle
    for (let i = 0; i < 4; i++) {
      const vx = Math.round(lx + (i - 1.5) * rx * 0.36);
      const vLen = P(10 + hashInt(seed * 13 + i * 7) * 18);
      const sway = Math.sin(timeSec * 1.45 + i + seed) * P(2.0);
      for (let d = 0; d < vLen; d++) {
        const px = Math.round(vx + (sway * d) / vLen);
        const py = Math.round(ly + dp * 0.44 + d);
        const vc: RGB = d % 4 < 2 ? (isDark ? [24, 78, 56] : [52, 134, 70]) : isDark ? [38, 108, 72] : [86, 174, 84];
        surf.set(px, py, vc);
        if (d < vLen * 0.5 && sc >= 0.7) surf.set(px + (i % 2 === 0 ? 1 : -1), py, vc);
      }
    }

    // Stratified FBM mini rock body
    const cliffL: readonly RGB[] = isDark
      ? [
          [40, 34, 52],
          [58, 48, 66],
          [82, 68, 82],
        ]
      : [
          [78, 60, 56],
          [116, 86, 68],
          [156, 118, 88],
        ];
    const cliffR: readonly RGB[] = isDark
      ? [
          [26, 22, 38],
          [40, 36, 54],
          [58, 52, 70],
        ]
      : [
          [54, 44, 48],
          [78, 62, 62],
          [108, 84, 76],
        ];

    // Organic craggy rock underside for satellite island (non-triangular!)
    surf.fillPoly(
      [
        [lx - rx, ly],
        [lx, ly + ry],
        [lx + rx * 0.04, ly + dp * 0.88],
        [lx - rx * 0.14, ly + dp * 1.04],
        [lx - rx * 0.36, ly + dp * 0.76],
        [lx - rx * 0.54, ly + dp * 0.88],
        [lx - rx * 0.76, ly + dp * 0.54],
        [lx - rx * 0.94, ly + dp * 0.42],
        [lx - rx * 1.04, ly + dp * 0.16],
      ],
      (x, y) => {
        const n = fbm(x / (7 * sc + 1), y / (6 * sc + 1), seed);
        const hNorm = clamp01(1 - (y - ly) / Math.max(1, dp));
        return sampleStopsDither(cliffL, clamp01(hNorm * 0.62 + n * 0.58 - 0.1), x, y);
      },
    );
    surf.fillPoly(
      [
        [lx, ly + ry],
        [lx + rx, ly],
        [lx + rx * 1.04, ly + dp * 0.18],
        [lx + rx * 0.92, ly + dp * 0.48],
        [lx + rx * 0.72, ly + dp * 0.58],
        [lx + rx * 0.48, ly + dp * 0.86],
        [lx + rx * 0.24, ly + dp * 0.76],
        [lx + rx * 0.04, ly + dp * 0.88],
      ],
      (x, y) => {
        const n = fbm(x / (7 * sc + 1), y / (6 * sc + 1), seed + 5);
        const hNorm = clamp01(1 - (y - ly) / Math.max(1, dp));
        return sampleStopsDither(cliffR, clamp01(hNorm * 0.58 + n * 0.52 - 0.12), x, y);
      },
    );

    // Grassy/Snowy top cap with slight overhang
    const topRamp: readonly RGB[] = isSnow
      ? [
          [184, 208, 232],
          [222, 236, 248],
          [250, 253, 255],
        ]
      : isDark
        ? [
            [24, 68, 56],
            [38, 98, 72],
            [62, 134, 88],
          ]
        : [
            [56, 128, 56],
            [92, 174, 72],
            [144, 212, 92],
          ];
    surf.fillPoly(
      [
        [lx, ly - ry * 1.15],
        [lx + rx * 1.05, ly],
        [lx, ly + ry * 1.12],
        [lx - rx * 1.05, ly],
      ],
      (x, y) => {
        const n = fbm(x / (6 * sc + 1), y / (4 * sc + 1), seed + 11);
        return sampleStopsDither(topRamp, clamp01(n * 0.8 + (lx - x) / (rx * 3) + 0.15), x, y);
      },
    );
    // Tiny drooping grass tufts around mini-isle rim
    for (let px = Math.floor(lx - rx); px <= Math.ceil(lx + rx); px++) {
      const t = 1 - Math.abs(px - lx) / rx;
      const lipY = Math.round(ly + ry * t * 1.06);
      const drop = Math.round((1.5 + hashInt(px * 13 + seed) * 3.5) * sc);
      for (let d = 0; d < drop; d++) {
        surf.set(px, lipY + d, d === drop - 1 ? topRamp[0] : topRamp[1]);
      }
    }

    // Miniature curved-roof stone Tōrō spirit lantern + tiny shrub on satellite island
    if (hasMiniLantern) {
      const bx = Math.round(lx + (seed % 2 === 0 ? -P(3) : P(3)));
      const by = Math.round(ly - ry * 0.12);
      const stoneD: RGB = isDark ? [68, 72, 92] : [118, 114, 108];
      const stoneM: RGB = isDark ? [94, 98, 120] : [156, 152, 144];
      const stoneH: RGB = isSnow ? [246, 251, 255] : isDark ? [126, 132, 154] : [198, 194, 184];
      surf.rect(bx - P(2.5), by - P(1.6), P(5), P(1.8), stoneD);
      surf.rect(bx - P(1.2), by - P(6.4), P(2.4), P(4.8), stoneM);
      surf.rect(bx - P(2.1), by - P(9.4), P(4.2), P(3.0), lightsOn ? [255, 224, 118] : stoneM);
      surf.fillPoly(
        [
          [bx - P(4.4), by - P(9.2)],
          [bx + P(4.4), by - P(9.2)],
          [bx + P(1.8), by - P(11.4)],
          [bx - P(1.8), by - P(11.4)],
        ],
        () => stoneH,
      );
      if (lightsOn) {
        const fl = 0.88 + Math.sin(timeSec * 5.2 + seed) * 0.1;
        surf.glowDisc(bx, by - P(7.8), P(18), [255, 196, 86], (isNight ? 0.56 : 0.34) * fl, true);
        surf.rect(bx - P(1.1), by - P(8.8), P(2.2), P(2.0), [255, 250, 214]);
      }
      // Tiny shrub puff beside mini lantern for storybook charm
      const shX = bx + (seed % 2 === 0 ? P(10) : -P(10));
      surf.drawCanopyCluster(shX, by - P(2.2), P(5.8), P(4.2), topRamp, seed + 29);
    }
  };

  const bobL = Math.sin(timeSec * 1.45 + 1.1) * 4.2;
  const bobR = Math.sin(timeSec * 1.25 + 2.8) * 3.8;
  const bobS = Math.sin(timeSec * 1.65 + 4.4) * 3.0;
  drawSatelliteIsle(62, 194 + bobL, 28, 34, 3, true);
  drawSatelliteIsle(418, 178 + bobR, 30, 38, 7, true);
  drawSatelliteIsle(106, 266 + bobS, 14, 22, 11, false);

  /* ---------------------------------------------------------------------- */
  /* 6. Draped Emerald Vine Garlands & Gnarled Ancient Roots Below Island   */
  /* ---------------------------------------------------------------------- */
  const vineDefs: readonly (readonly [number, number, number, boolean])[] = [
    [-112, 68, 30, true],
    [-92, 92, 40, false],
    [-70, 108, 48, true],
    [-46, 130, 38, true],
    [-26, 146, 44, false],
    [-6, 166, 42, true],
    [16, 152, 48, true],
    [36, 136, 42, false],
    [58, 122, 46, true],
    [84, 102, 42, true],
    [108, 82, 34, false],
  ];
  vineDefs.forEach(([ox, oy, len, isVine], idx) => {
    const sway = Math.sin(timeSec * 1.35 + idx * 0.85) * 3.4;
    const baseLen = P(len);
    for (let d = 0; d < baseLen; d++) {
      const frac = d / baseLen;
      const vx = Math.round(P(icx + ox + sway * frac * frac + Math.sin(d * 0.12 + idx) * 1.2));
      const vy = Math.round(P(icy + oy) + d);
      const col: RGB = isVine
        ? d % 4 < 2
          ? isDark
            ? [24, 78, 56]
            : [46, 126, 62]
          : isDark
            ? [42, 118, 78]
            : [88, 178, 86]
        : isDark
          ? [68, 50, 48]
          : [108, 76, 56];
      surf.set(vx, vy, col);
      // Taper thicker gnarled roots near top; add lush leafy pixel tufts along vines
      if (frac < 0.42 && sc >= 0.65) {
        surf.set(vx + 1, vy, isVine ? (isDark ? [18, 56, 44] : [36, 94, 48]) : [62, 42, 36]);
        if (!isVine && frac < 0.2) surf.set(vx - 1, vy, isDark ? [84, 62, 56] : [132, 92, 66]);
      }
      if (isVine && Math.round(d) % Math.max(4, Math.round(6 * sc)) === 0) {
        const side = (Math.floor(d) + idx) % 2 === 0 ? -1 : 1;
        surf.set(vx + side, vy, isDark ? [54, 138, 88] : [118, 206, 94]);
        surf.set(vx + side, vy + 1, isDark ? [34, 96, 68] : [68, 152, 72]);
      }
    }
  });

  /* ---------------------------------------------------------------------- */
  /* 7. Stratified 3D Bevelled Cliff Underside (FBM Rock + Moss + Cracks)   */
  /* ---------------------------------------------------------------------- */
  const leftRockRamp: readonly RGB[] = isDark
    ? [
        [34, 28, 46],
        [52, 44, 62],
        [72, 60, 76],
        [96, 80, 92],
        [118, 96, 102],
      ]
    : [
        [68, 50, 48],
        [102, 74, 58],
        [136, 98, 74],
        [168, 124, 92],
        [192, 148, 112],
      ];

  const rightRockRamp: readonly RGB[] = isDark
    ? [
        [22, 18, 36],
        [34, 28, 50],
        [48, 40, 64],
        [64, 54, 78],
        [82, 70, 94],
      ]
    : [
        [48, 38, 46],
        [70, 56, 62],
        [96, 74, 74],
        [124, 96, 86],
        [148, 118, 102],
      ];

  const soilLipRamp: readonly RGB[] = isDark
    ? [
        [44, 30, 34],
        [68, 46, 44],
      ]
    : [
        [86, 54, 38],
        [128, 82, 54],
      ];

  const mossCol: RGB = isDark ? [34, 92, 66] : [68, 148, 68];

  // Sculpted organic craggy cliff underside with terraced ledges & stalactite prongs (NO flat pyramid!)
  const rockTip: [number, number] = [P(icx - 6), P(icy + 184)];
  const leftCliffPoly: [number, number][] = [
    pLeft,
    pFront,
    [P(icx + 4), P(icy + 158)],
    rockTip,
    [P(icx - 22), P(icy + 152)],
    [P(icx - 36), P(icy + 170)],
    [P(icx - 56), P(icy + 142)],
    [P(icx - 74), P(icy + 154)],
    [P(icx - 94), P(icy + 118)],
    [P(icx - 114), P(icy + 112)],
    [P(icx - 128), P(icy + 86)],
    [P(icx - 134), P(icy + 68)],
  ];
  const rightCliffPoly: [number, number][] = [
    pFront,
    pRight,
    [P(icx + 134), P(icy + 68)],
    [P(icx + 126), P(icy + 94)],
    [P(icx + 108), P(icy + 118)],
    [P(icx + 92), P(icy + 112)],
    [P(icx + 76), P(icy + 148)],
    [P(icx + 56), P(icy + 136)],
    [P(icx + 38), P(icy + 168)],
    [P(icx + 20), P(icy + 150)],
    rockTip,
  ];

  const shadeCliff = (
    x: number,
    y: number,
    ramp: readonly RGB[],
    isLeftFace: boolean,
  ): RGB => {
    const vx = x / sc;
    const vy = y / sc;
    // Distance below top isometric edge
    const edgeVy = icy + (R - Math.abs(vx - icx) * 0.0) * 0.44;
    const slopeEdge =
      isLeftFace
        ? icy + (R + (vx - icx)) * 0.44
        : icy + (R - (vx - icx)) * 0.44;
    const belowRim = vy - slopeEdge;

    // Deep ambient occlusion shadow tucked directly beneath the turf lip
    if (belowRim < 6) {
      const ao = clamp01(belowRim / 6);
      const base = sampleStopsDither(soilLipRamp, ao * 0.55, x, y);
      return mixRgb(ramp[0], base, ao * 0.65);
    }
    if (belowRim < 15) {
      const n = fbm(vx / 14, vy / 8, isLeftFace ? 21 : 31);
      return sampleStopsDither(soilLipRamp, clamp01(n * 0.9), x, y);
    }

    // Dramatic FBM rock strata + craggy diagonal crevices
    const nLarge = fbm(vx / 26, vy / 16, isLeftFace ? 5 : 15);
    const nDetail = fbm(vx / 9, vy / 7, isLeftFace ? 41 : 51);
    const strata = Math.sin((vy - (edgeVy - 40)) * 0.24 + nLarge * 3.8) * 0.14;
    const crack = Math.abs(Math.sin(vx * 0.18 + nLarge * 4.5));
    const depthFade = clamp01(1 - (vy - (icy + 65)) / 132);

    // Emerald moss tucked into upper rock ledges
    if (belowRim < 46 && nLarge > 0.66 && nDetail > 0.52 && !isSnow) {
      return bayerAt(x, y) > 0.25 ? mossCol : ramp[1];
    }

    // Deep dark vertical rock crack line
    if (crack < 0.055 && nDetail > 0.42) {
      return ramp[0];
    }

    // Subtle sunlit ridge boost along left edge & central ridge
    const ridgeHighlight = isLeftFace ? 0.14 : Math.max(0, 1 - Math.abs(vx - icx) / 36) * 0.12;
    const val = clamp01(
      depthFade * 0.56 + nLarge * 0.36 + nDetail * 0.16 + strata + ridgeHighlight - 0.14,
    );
    return sampleStopsDither(ramp, val, x, y);
  };

  surf.fillPoly(leftCliffPoly, (x, y) => shadeCliff(x, y, leftRockRamp, true));
  surf.fillPoly(rightCliffPoly, (x, y) => shadeCliff(x, y, rightRockRamp, false));

  // Crisp sunlit central ridge seam
  surf.line(pFront[0], pFront[1], rockTip[0], rockTip[1], isDark ? [92, 78, 96] : [182, 142, 108], 0.72);

  /* ---------------------------------------------------------------------- */
  /* 8. Lush Isometric Grass Plateau & Organic Overhanging Turf Rim         */
  /* ---------------------------------------------------------------------- */
  const grassRamp: readonly RGB[] = isSnow
    ? [
        [182, 206, 232],
        [208, 226, 244],
        [232, 242, 252],
        [250, 253, 255],
      ]
    : isDark
      ? [
          [18, 52, 44],
          [26, 74, 56],
          [38, 98, 68],
          [56, 128, 82],
        ]
      : isCloudy
        ? [
            [44, 104, 56],
            [64, 134, 68],
            [88, 162, 78],
            [124, 192, 92],
          ]
        : [
            [48, 118, 52],
            [72, 152, 62],
            [102, 184, 72],
            [144, 214, 92],
          ];

  surf.fillPoly([pBack, pRight, pFront, pLeft], (x, y) => {
    const vx = x / sc;
    const vy = y / sc;
    const nLarge = fbm(vx / 32, vy / 16, 71);
    const nFine = valueNoise(vx / 4.5, vy / 3.0, 83);
    // Warm sunlit left-side gradient tapering slightly toward shaded right side
    const sunGrad = clamp01(0.68 - (vx - icx) / 300);
    const val = clamp01(sunGrad * 0.42 + nLarge * 0.42 + nFine * 0.24 - 0.08);
    return sampleStopsDither(grassRamp, val, x, y);
  });

  // Organic thick overhanging turf clumps along front-left and front-right cliff rims
  for (let u = 0; u <= R; u += 1) {
    const lp = iso(u, R);
    const clump = Math.sin(u * 0.22) * 2.2 + hashInt(Math.floor(u * 0.8) * 19 + 5) * 5.2;
    const hang = Math.max(2, Math.round((4.5 + clump) * sc));
    for (let d = 0; d < hang; d++) {
      const col = d < hang * 0.42 ? grassRamp[3] : d < hang - 1 ? grassRamp[2] : grassRamp[0];
      surf.set(lp[0], lp[1] + d, col);
      if (sc >= 0.7) surf.set(lp[0] + 1, lp[1] + d, col);
    }
  }
  for (let v = 0; v <= R; v += 1) {
    const rp = iso(R, v);
    const clump = Math.cos(v * 0.24) * 2.2 + hashInt(Math.floor(v * 0.8) * 23 + 9) * 5.2;
    const hang = Math.max(2, Math.round((4.5 + clump) * sc));
    for (let d = 0; d < hang; d++) {
      const col = d < hang * 0.4 ? grassRamp[2] : d < hang - 1 ? grassRamp[1] : grassRamp[0];
      surf.set(rp[0], rp[1] + d, col);
      if (sc >= 0.7) surf.set(rp[0] - 1, rp[1] + d, col);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 9. Winding Isometric Stream, Pond & Cascading Waterfall!               */
  /* ---------------------------------------------------------------------- */
  const waterDeep: RGB = isSnow
    ? [104, 166, 206]
    : isDark
      ? [20, 56, 102]
      : [26, 126, 188];
  const waterMid: RGB = isSnow
    ? [144, 202, 232]
    : isDark
      ? [36, 86, 138]
      : [56, 174, 224];
  const waterHi: RGB = isSnow
    ? [220, 242, 255]
    : isDark
      ? [98, 164, 214]
      : [164, 236, 255];
  const foamCol: RGB = isNight ? [204, 224, 248] : [248, 253, 255];

  // Stream channel running from spring basin (back-center) across front-left edge
  const streamPoly: [number, number][] = [
    iso(58, 18),
    iso(72, 18),
    iso(78, 42),
    iso(76, 66),
    iso(82, 88),
    iso(86, 112),
    iso(88, R + 1),
    iso(60, R + 1),
    iso(58, 108),
    iso(58, 86),
    iso(54, 62),
    iso(54, 38),
  ];

  // Small dark earthen bank rim around stream for crisp depth
  const bankPts: [number, number][] = streamPoly.map(([x, y]) => [x, y + P(2)]);
  surf.fillPoly(bankPts, () => (isSnow ? [156, 180, 204] : isDark ? [24, 46, 44] : [68, 96, 54]));

  // Animated rippling stream surface
  surf.fillPoly(streamPoly, (x, y) => {
    const vx = x / sc;
    const vy = y / sc;
    const flow = Math.sin(vy * 0.42 - timeSec * 4.2 + Math.sin(vx * 0.16) * 1.5);
    const shimmer = Math.cos(vx * 0.35 + vy * 0.22 - timeSec * 2.8);
    if (flow > 0.72 && shimmer > 0.3) return foamCol;
    if (flow > 0.28) return waterHi;
    if (shimmer > -0.1) return waterMid;
    return waterDeep;
  });

  // Lily pads & tiny lotus blossom in the lower pond widening
  const lily1 = iso(68, 104);
  const lily2 = iso(78, 110);
  surf.ellipse(lily1[0], lily1[1], P(4.8), P(2.4), isDark ? [26, 78, 56] : [48, 152, 68]);
  surf.ellipse(lily2[0], lily2[1], P(3.6), P(1.9), isDark ? [34, 96, 66] : [68, 174, 80]);
  surf.set(lily1[0] - P(1), lily1[1] - P(0.6), [255, 194, 214]);
  surf.set(lily1[0], lily1[1] - P(1), [255, 224, 232]);

  // CASCADING SILKY WATERFALL plunging from front-left cliff rim straight into the cloud sea!
  const wfL = iso(60, R);
  const wfR = iso(88, R);
  const wfTopY = Math.round(Math.min(wfL[1], wfR[1]));
  const wfBotY = Math.round(P(334));
  const wfX0 = Math.round(wfL[0]);
  const wfX1 = Math.round(wfR[0]);
  const wfW = Math.max(1, wfX1 - wfX0);

  const wfDeep: RGB = isSnow ? [116, 178, 218] : isNight ? [42, 96, 152] : isRain ? [48, 108, 158] : [64, 174, 224];
  const wfMid: RGB = isSnow ? [156, 212, 240] : isNight ? [74, 138, 194] : isRain ? [82, 152, 200] : [116, 212, 246];
  const wfHi: RGB = isSnow ? [224, 244, 255] : isNight ? [146, 198, 236] : [188, 242, 255];
  const wfFoam: RGB = isNight ? [220, 236, 252] : [255, 255, 255];

  for (let y = wfTopY; y < wfBotY; y++) {
    const tY = (y - wfTopY) / Math.max(1, wfBotY - wfTopY);
    for (let x = wfX0; x <= wfX1; x++) {
      const tX = (x - wfX0) / wfW;
      const edgeDist = Math.min(tX, 1 - tX);
      const colSeed = Math.floor(x / Math.max(1, sc * 2.2));
      const speed = 10 + hashInt(colSeed * 17) * 10;
      // Silky vertical ribbon streaks instead of harsh zebra banding
      const ribbon = Math.sin(tX * Math.PI * 5 + Math.sin((y / sc) * 0.08 - timeSec * 2) * 0.45);
      const flow = Math.sin((y / sc) * 0.2 - timeSec * speed + colSeed * 1.1);
      const fine = valueNoise(x / Math.max(1, 2.2 * sc), y / Math.max(1, 10 * sc) - timeSec * 6.5, 99);

      let col: RGB;
      if (tY < 0.07 || edgeDist < 0.13) {
        col = fine > 0.34 ? wfFoam : wfHi;
      } else if ((ribbon > 0.62 && flow > 0.15) || fine > 0.78) {
        col = wfFoam;
      } else if (ribbon > 0.1 || flow > 0.45) {
        col = wfHi;
      } else if (ribbon > -0.45) {
        col = wfMid;
      } else {
        col = wfDeep;
      }

      // Soft warm lantern shimmer cascading near upper waterfall at night/rain
      if (lightsOn && tY < 0.42 && tX > 0.52) {
        const wGlow = (1 - tY / 0.42) * ((tX - 0.52) / 0.48) * (isNight ? 0.26 : 0.14);
        col = mixRgb(col, [255, 224, 134], wGlow);
      }

      // Feather waterfall outer edges + fade smoothly into billowing cloud mist below
      const edgeAlpha = smoothstep(0.0, 0.1, edgeDist);
      const bottomFade = smoothstep(1.0, 0.68, tY);
      const alpha = edgeAlpha * bottomFade * 0.96;
      if (alpha < 0.98) {
        surf.blend(x, y, col, alpha);
      } else {
        surf.set(x, y, col);
      }
    }
  }

  // Sparkling detached falling droplet flecks flanking waterfall
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const ph = (timeSec * 1.45 + i * 0.29) % 1;
    const dx = side === -1 ? wfX0 - P(1.5 + (i % 3) * 1.8) : wfX1 + P(1.5 + (i % 3) * 1.8);
    const dy = wfTopY + ph * (wfBotY - wfTopY);
    surf.blend(dx, dy, wfFoam, (1 - ph * 0.65) * 0.85);
    surf.blend(dx, dy + P(1.2), wfHi, (1 - ph * 0.7) * 0.6);
  }

  // Lush frothy foam lip curving gracefully over the cliff drop-off
  for (let x = wfX0 - Math.round(P(2)); x <= wfX1 + Math.round(P(2)); x++) {
    const tX = (x - wfX0) / wfW;
    const lipY = Math.round(wfL[1] + (wfR[1] - wfL[1]) * clamp01(tX));
    const puff = Math.sin(tX * Math.PI * 6 + timeSec * 5) > 0.05 ? 2.5 : 1.5;
    for (let d = 0; d < Math.round(puff * sc); d++) {
      surf.set(x, lipY + d, d < 1.2 * sc ? wfFoam : wfHi);
    }
  }

  // Rich billowing Ghibli mist cloud where waterfall plunges into the cloud sea
  const mistCx = (wfX0 + wfX1) * 0.5;
  const mistCy = P(318);
  for (let i = 0; i < 12; i++) {
    const ph = (timeSec * 0.75 + i * 0.31) % 1;
    const spread = (i - 5.5) * P(5.8) + Math.sin(timeSec * 1.8 + i) * P(3.2);
    const my = mistCy - ph * P(18) + Math.abs(i - 5.5) * P(1.1);
    const mr = P(11 + (1 - Math.abs(i - 5.5) / 6) * 10 + ph * 6);
    surf.glowDisc(mistCx + spread, my, mr, isDark ? [168, 194, 224] : [255, 255, 255], (1 - ph) * 0.52);
  }

  /* ---------------------------------------------------------------------- */
  /* 10. Stepping Stone Path, Wooden Fence & Arched Footbridge              */
  /* ---------------------------------------------------------------------- */
  const stoneColor: RGB = isSnow ? [184, 198, 216] : isDark ? [86, 92, 114] : [182, 176, 166];
  const stoneHi: RGB = isSnow ? [232, 242, 252] : isDark ? [118, 124, 146] : [218, 212, 200];

  const pathCoords: readonly (readonly [number, number])[] = [
    [40, 62],
    [44, 72],
    [48, 82],
    [52, 86],
    // After bridge
    [88, 86],
    [96, 82],
    [102, 74],
    [98, 62],
  ];
  for (const [pu, pv] of pathCoords) {
    const sp = iso(pu, pv);
    surf.fillPoly(
      [
        [sp[0], sp[1] - P(3.4)],
        [sp[0] + P(7.2), sp[1]],
        [sp[0], sp[1] + P(3.4)],
        [sp[0] - P(7.2), sp[1]],
      ],
      (_x, y) => (y < sp[1] ? stoneHi : stoneColor),
    );
  }

  // Arched Wooden Footbridge spanning the stream (u: 52..88, v: 78..94)
  const woodDark: RGB = isDark ? [56, 36, 34] : [94, 58, 36];
  const woodMid: RGB = isDark ? [82, 52, 42] : [136, 86, 52];
  const woodHi: RGB = isSnow ? [238, 246, 255] : isDark ? [108, 72, 54] : [178, 124, 78];
  const bridgeSegs = 9;
  for (let i = 0; i <= bridgeSegs; i++) {
    const t = i / bridgeSegs;
    const bu = 51 + t * 39;
    const archZ = Math.sin(t * Math.PI) * 9.5;
    const pA = iso(bu, 78, archZ);
    const pB = iso(bu, 92, archZ);
    const pA2 = iso(bu + 3.6, 78, Math.sin(Math.min(1, t + 1 / bridgeSegs) * Math.PI) * 9.5);
    const pB2 = iso(bu + 3.6, 92, Math.sin(Math.min(1, t + 1 / bridgeSegs) * Math.PI) * 9.5);
    surf.fillPoly([pA, pA2, pB2, pB], () => (i % 2 === 0 ? woodMid : woodDark));
    if (isSnow) {
      surf.line(pA[0], pA[1], pB[0], pB[1], [244, 250, 255], 0.85);
    }
  }
  // Curved bridge handrails & corner posts
  for (let i = 0; i <= bridgeSegs; i++) {
    const t = i / bridgeSegs;
    const bu = 51 + t * 39;
    const archZ = Math.sin(t * Math.PI) * 9.5;
    if (i === 0 || i === 3 || i === 6 || i === bridgeSegs) {
      const fBase = iso(bu, 92, archZ);
      const fTop = iso(bu, 92, archZ + 9);
      const bBase = iso(bu, 78, archZ);
      const bTop = iso(bu, 78, archZ + 9);
      surf.line(bBase[0], bBase[1], bTop[0], bTop[1], woodDark);
      surf.line(fBase[0], fBase[1], fTop[0], fTop[1], woodDark);
      if (isSnow) surf.set(fTop[0], fTop[1], [248, 252, 255]);
    }
    if (i < bridgeSegs) {
      const tNext = (i + 1) / bridgeSegs;
      const zNext = Math.sin(tNext * Math.PI) * 9.5;
      const f0 = iso(bu, 92, archZ + 8);
      const f1 = iso(51 + tNext * 39, 92, zNext + 8);
      const b0 = iso(bu, 78, archZ + 8);
      const b1 = iso(51 + tNext * 39, 78, zNext + 8);
      surf.line(b0[0], b0[1], b1[0], b1[1], woodHi);
      surf.line(f0[0], f0[1], f1[0], f1[1], woodHi);
    }
  }

  // Split-rail wooden fence along front-right scenic cliff edge
  const fencePts = [
    iso(98, 118),
    iso(108, 108),
    iso(118, 98),
  ];
  for (let i = 0; i < fencePts.length; i++) {
    const [fx, fy] = fencePts[i];
    surf.rect(fx - P(1), fy - P(9), P(2.2), P(9.5), woodDark);
    if (i < fencePts.length - 1) {
      const [nx, ny] = fencePts[i + 1];
      surf.line(fx, fy - P(7), nx, ny - P(7), woodHi);
      surf.line(fx, fy - P(3.5), nx, ny - P(3.5), woodMid);
    }
  }

  // Scattered wildflower tufts & mossy rocks
  if (!isSnow) {
    const flowers: readonly (readonly [number, number, RGB])[] = [
      [18, 86, [255, 224, 96]],
      [26, 98, [255, 248, 232]],
      [34, 110, [255, 148, 182]],
      [14, 108, [255, 198, 92]],
      [44, 114, [255, 250, 240]],
      [96, 104, [255, 146, 180]],
      [108, 90, [255, 226, 102]],
      [114, 72, [255, 252, 244]],
      [92, 48, [255, 152, 184]],
      [104, 56, [255, 226, 108]],
      [22, 68, [255, 164, 196]],
    ];
    for (const [fu, fv, fc] of flowers) {
      const fp = iso(fu, fv);
      surf.set(fp[0], fp[1], fc);
      if (sc >= 0.7) {
        surf.set(fp[0] + 1, fp[1], fc);
        surf.set(fp[0], fp[1] + 1, isDark ? [24, 72, 52] : [48, 128, 52]);
      }
    }
  }

  // Spring head boulders tucked behind stream origin
  const boulder = (bu: number, bv: number, br: number) => {
    const bp = iso(bu, bv);
    surf.ellipse(bp[0], bp[1] - P(br * 0.4), P(br), P(br * 0.66), isDark ? [66, 68, 84] : [132, 128, 122]);
    surf.ellipse(bp[0] - P(br * 0.25), bp[1] - P(br * 0.6), P(br * 0.6), P(br * 0.36), isSnow ? [244, 250, 255] : isDark ? [94, 96, 116] : [176, 172, 162]);
  };
  boulder(52, 22, 6.5);
  boulder(74, 20, 5.2);
  boulder(50, 114, 4.8);

  /* ---------------------------------------------------------------------- */
  /* 11. Warm Lantern & Window Light Pools on Ground / Water                */
  /* ---------------------------------------------------------------------- */
  const lanternBase = iso(98, 70);
  const flicker = 0.92 + Math.sin(timeSec * 6.4) * 0.06;
  if (lightsOn) {
    // Tōrō lantern warm amber pool on grass & stream water
    surf.glowEllipse(
      lanternBase[0],
      lanternBase[1] + P(2),
      P(34),
      P(16),
      [255, 186, 72],
      (isNight ? 0.48 : 0.28) * flicker,
    );
    // Warm rippling reflection directly on stream surface below bridge
    const refP = iso(72, 74);
    for (let ry = 0; ry < Math.round(P(18)); ry++) {
      const wave = Math.sin(timeSec * 4.5 + ry * 0.6) * P(3);
      const a = (1 - ry / P(18)) * (isNight ? 0.34 : 0.16) * flicker;
      surf.addBlend(refP[0] + wave, refP[1] + ry, [255, 204, 102], a);
      surf.addBlend(refP[0] + wave + P(1.5), refP[1] + ry, [255, 224, 134], a * 0.65);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 12. Hero Isometric Curved-Roof Cottage (Ghibli / Kyoto Craftsmanship)  */
  /* ---------------------------------------------------------------------- */
  const cu = 14;
  const cv = 20;
  const cw = 36;
  const cd = 32;
  const ch = 28;

  const bRight = iso(cu + cw, cv, 0);
  const bFront = iso(cu + cw, cv + cd, 0);
  const bLeft = iso(cu, cv + cd, 0);
  const tRight = iso(cu + cw, cv, ch);
  const tFront = iso(cu + cw, cv + cd, ch);
  const tLeft = iso(cu, cv + cd, ch);

  const wallSun: RGB = isDark ? [156, 144, 146] : [248, 238, 214];
  const wallShade: RGB = isDark ? [100, 94, 118] : [206, 194, 178];
  const plinthSun: RGB = isDark ? [74, 70, 88] : [136, 128, 120];
  const plinthShade: RGB = isDark ? [52, 50, 68] : [98, 92, 92];
  const timber: RGB = isDark ? [50, 34, 34] : [92, 58, 38];
  const timberHi: RGB = isDark ? [76, 52, 48] : [128, 84, 54];

  // Left-front wall (warm sunlit cream plaster + stone foundation plinth)
  surf.fillPoly([bLeft, bFront, tFront, tLeft], (x, y) => {
    const vy = y / sc;
    const baseLine = bLeft[1] / sc + ((x - bLeft[0]) / Math.max(1, bFront[0] - bLeft[0])) * ((bFront[1] - bLeft[1]) / sc);
    if (baseLine - vy < 5.2) {
      return ((Math.floor(x / (4 * sc + 1)) + Math.floor(y / (2.5 * sc + 1))) & 1) === 0
        ? plinthSun
        : [plinthSun[0] - 12, plinthSun[1] - 10, plinthSun[2] - 8];
    }
    // Deep eave shadow directly beneath roof overhang
    const topLine = baseLine - ch;
    if (vy - topLine < 4.5) return mixRgb(wallSun, [82, 72, 74], 0.32);
    return wallSun;
  });

  // Right-front wall (cool shaded plaster)
  surf.fillPoly([bFront, bRight, tRight, tFront], (x, y) => {
    const vy = y / sc;
    const baseLine = bFront[1] / sc + ((x - bFront[0]) / Math.max(1, bRight[0] - bFront[0])) * ((bRight[1] - bFront[1]) / sc);
    if (baseLine - vy < 5.2) return plinthShade;
    const topLine = baseLine - ch;
    if (vy - topLine < 4.5) return mixRgb(wallShade, [54, 48, 66], 0.32);
    return wallShade;
  });

  // Gable triangle above right wall
  const ridgeFront = iso(cu + cw, cv + cd * 0.5, ch + 20);
  surf.fillPoly([tFront, tRight, ridgeFront], () => mixRgb(wallShade, [72, 66, 86], 0.14));

  // Decorative round attic vent window on gable
  const ventC = iso(cu + cw, cv + cd * 0.5, ch + 8);
  surf.disc(ventC[0], ventC[1], P(3.6), timber);
  surf.disc(ventC[0], ventC[1], P(2.4), lightsOn ? [255, 212, 102] : [96, 134, 168]);

  // Timber frame posts, horizontal beams & corner joints
  surf.line(bLeft[0], bLeft[1], tLeft[0], tLeft[1], timber);
  surf.line(bFront[0], bFront[1], tFront[0], tFront[1], timberHi);
  surf.line(bRight[0], bRight[1], tRight[0], tRight[1], timber);
  surf.line(tLeft[0], tLeft[1], tFront[0], tFront[1], timber);
  surf.line(tFront[0], tFront[1], tRight[0], tRight[1], timber);

  // Horizontal mid-wall timber belt
  const midL = iso(cu, cv + cd, 15);
  const midF = iso(cu + cw, cv + cd, 15);
  const midR = iso(cu + cw, cv, 15);
  surf.line(midL[0], midL[1], midF[0], midF[1], timberHi);
  surf.line(midF[0], midF[1], midR[0], midR[1], timber);

  // Wooden Paneled Door + Small Projected Porch Awning + Hanging Paper Lantern
  const dBL = iso(cu + 13, cv + cd, 0);
  const dBR = iso(cu + 22, cv + cd, 0);
  const dTL = iso(cu + 13, cv + cd, 15);
  const dTR = iso(cu + 22, cv + cd, 15);
  surf.fillPoly([dBL, dBR, dTR, dTL], () => (isDark ? [74, 46, 36] : [126, 76, 44]));
  // Door vertical plank accent & brass handle
  const dMidB = iso(cu + 17.5, cv + cd, 0);
  const dMidT = iso(cu + 17.5, cv + cd, 15);
  surf.line(dMidB[0], dMidB[1], dMidT[0], dMidT[1], timber);
  surf.disc(dBR[0] - P(2.2), dBR[1] - P(6), P(0.95), [248, 210, 96]);

  // Porch wooden step deck
  const pd0 = iso(cu + 11, cv + cd, 0);
  const pd1 = iso(cu + 24, cv + cd, 0);
  const pd2 = iso(cu + 24, cv + cd + 6, 0);
  const pd3 = iso(cu + 11, cv + cd + 6, 0);
  surf.fillPoly([pd0, pd1, pd2, pd3], () => woodMid);

  // Porch glowing paper lantern hanging under awning
  const porchLantern = iso(cu + 23, cv + cd + 4, 15.5);
  if (lightsOn) {
    surf.glowDisc(porchLantern[0], porchLantern[1], P(16), [255, 198, 86], (isNight ? 0.52 : 0.28) * flicker, true);
  }
  surf.rect(porchLantern[0] - P(1.6), porchLantern[1] - P(2.2), P(3.2), P(4.2), lightsOn ? [255, 224, 122] : [242, 226, 196]);
  surf.rect(porchLantern[0] - P(1.8), porchLantern[1] - P(2.6), P(3.6), P(0.9), timber);

  // Warm Mullioned Shoji Windows + Flower Boxes
  const winGlow: RGB = lightsOn ? [255, 226, 122] : [118, 174, 218];
  const winCore: RGB = lightsOn ? [255, 248, 202] : [176, 216, 242];
  const drawWindow = (wu: number, wv: number, side: "left" | "right", span = 8) => {
    const p0 = iso(wu, wv, 8);
    const p1 = side === "left" ? iso(wu + span, wv, 8) : iso(wu, wv + span, 8);
    const p2 = side === "left" ? iso(wu + span, wv, 18) : iso(wu, wv + span, 18);
    const p3 = iso(wu, wv, 18);
    if (lightsOn) {
      surf.glowDisc((p0[0] + p2[0]) * 0.5, (p0[1] + p2[1]) * 0.5, P(20), [255, 192, 78], (isNight ? 0.55 : 0.3) * flicker, true);
    }
    surf.fillPoly([p0, p1, p2, p3], (_x, y) => (y < (p0[1] + p2[1]) * 0.5 ? winCore : winGlow));
    // Timber frame & cross mullions
    surf.line(p0[0], p0[1], p1[0], p1[1], timber);
    surf.line(p1[0], p1[1], p2[0], p2[1], timber);
    surf.line(p2[0], p2[1], p3[0], p3[1], timber);
    surf.line(p3[0], p3[1], p0[0], p0[1], timber);
    surf.line((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p2[0] + p3[0]) * 0.5, (p2[1] + p3[1]) * 0.5, timber);
    surf.line((p0[0] + p3[0]) * 0.5, (p0[1] + p3[1]) * 0.5, (p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5, timber);

    // Flower box beneath window with tiny colored blooms
    const fb0 = iso(wu - 0.5, wv + (side === "left" ? 1.5 : 0), 6.2);
    const fb1 = side === "left" ? iso(wu + span + 0.5, wv + 1.5, 6.2) : iso(wu + 1.5, wv + span + 0.5, 6.2);
    surf.line(fb0[0], fb0[1], fb1[0], fb1[1], woodDark);
    surf.line(fb0[0], fb0[1] + P(1.2), fb1[0], fb1[1] + P(1.2), woodMid);
    if (!isSnow) {
      const mx = (fb0[0] + fb1[0]) * 0.5;
      const my = (fb0[1] + fb1[1]) * 0.5 - P(1.2);
      surf.set(mx - P(2), my, [255, 114, 148]);
      surf.set(mx, my - P(0.8), [255, 224, 96]);
      surf.set(mx + P(2), my, [255, 142, 174]);
    }
  };
  drawWindow(cu + 2, cv + cd, "left", 8);
  drawWindow(cu + cw, cv + 12, "right", 9);

  // Curved Overhanging Tiled Roof (Deep terracotta / snow blanket / wet sheen!)
  const roofSunRamp: readonly RGB[] = isSnow
    ? [
        [182, 206, 232],
        [218, 234, 248],
        [242, 248, 255],
        [255, 255, 255],
      ]
    : isRain
      ? [
          [66, 46, 56],
          [92, 62, 72],
          [124, 82, 88],
          [162, 134, 148],
        ]
      : isNight
        ? [
            [78, 36, 48],
            [112, 48, 60],
            [144, 64, 72],
            [176, 86, 90],
          ]
        : [
            [138, 48, 40],
            [176, 66, 50],
            [212, 92, 64],
            [238, 128, 86],
          ];

  const roofShadeRamp: readonly RGB[] = isSnow
    ? [
        [152, 178, 208],
        [186, 208, 232],
        [216, 232, 246],
      ]
    : isRain
      ? [
          [44, 34, 48],
          [62, 46, 60],
          [82, 62, 74],
        ]
      : isNight
        ? [
            [50, 26, 42],
            [72, 36, 52],
            [96, 48, 64],
          ]
        : [
            [94, 34, 36],
            [126, 46, 42],
            [156, 62, 50],
          ];

  const rOL = iso(cu - 4, cv + cd + 4, ch - 2);
  const rOF = iso(cu + cw + 4, cv + cd + 4, ch - 2);
  const rOR = iso(cu + cw + 4, cv - 4, ch - 2);
  const rBack = iso(cu - 4, cv - 4, ch - 2);
  const rgF = iso(cu + cw + 4, cv + cd * 0.5, ch + 21);
  const rgB = iso(cu - 4, cv + cd * 0.5, ch + 21);

  // Back slope (shaded scalloped tiles)
  surf.fillPoly([rgB, rgF, rOR, rBack], (x, y) => {
    const row = Math.floor(y / Math.max(1, 3.2 * sc));
    const stagger = (row & 1) * 2.2 * sc;
    const tile = Math.floor((x + stagger) / Math.max(1, 4.4 * sc)) & 1;
    const seam = (y % Math.max(1, 3.2 * sc)) < 1;
    return seam ? roofShadeRamp[0] : roofShadeRamp[tile === 0 ? 1 : 2];
  });

  // Front-left sunlit slope with crisp layered curved shingles
  surf.fillPoly([rOL, rOF, rgF, rgB], (x, y) => {
    const rowH = Math.max(2, 3.2 * sc);
    const tileW = Math.max(2.5, 4.4 * sc);
    const row = Math.floor(y / rowH);
    const stagger = (row & 1) * (tileW * 0.5);
    const localY = (y % rowH) / rowH;
    const localX = ((x + stagger) % tileW) / tileW;
    if (isSnow) {
      const n = valueNoise(x / (6 * sc + 1), y / (4 * sc + 1), 67);
      return sampleStopsDither(roofSunRamp, clamp01(0.65 + n * 0.35 - localY * 0.14), x, y);
    }
    // Scalloped curved shingle highlight
    const wave = Math.sin(localX * Math.PI);
    if (localY > 0.78 && wave > 0.25) return roofSunRamp[0];
    const sheen = isRain && Math.sin(x * 0.08 + y * 0.12) > 0.68 ? 0.32 : 0;
    const val = clamp01(0.32 + wave * 0.42 + (1 - localY) * 0.26 + sheen);
    return sampleStopsDither(roofSunRamp, val, x, y);
  });

  // Ornamental golden-cream ridge beam & end finials
  surf.line(rgB[0], rgB[1], rgF[0], rgF[1], isSnow ? [255, 255, 255] : isDark ? [188, 152, 134] : [248, 224, 188]);
  // Refined subtle bronze roof ridge end-caps
  surf.line(rgB[0], rgB[1] + P(1), rgF[0], rgF[1] + P(1), roofShadeRamp[0]);
  surf.disc(rgF[0], rgF[1] - P(0.6), P(1.3), isDark ? [196, 158, 98] : [224, 184, 106]);
  surf.disc(rgB[0], rgB[1] - P(0.6), P(1.2), isDark ? [196, 158, 98] : [224, 184, 106]);

  // Subtle hanging icicles along eaves in snow mode
  if (isSnow) {
    for (let i = 1; i < 11; i++) {
      const t = i / 11;
      const ix = rOL[0] + (rOF[0] - rOL[0]) * t;
      const iy = rOL[1] + (rOF[1] - rOL[1]) * t;
      const icLen = P(2.5 + hashInt(i * 17) * 3.5);
      surf.line(ix, iy, ix, iy + icLen, [216, 240, 255], 0.9);
      surf.set(ix, iy + icLen, [255, 255, 255]);
    }
  }

  // Stone Chimney + Billowing Bayer-Dithered Smoke
  const chB = iso(cu + 8, cv + 7, ch + 15);
  surf.rect(chB[0] - P(4.2), chB[1] - P(14), P(8.4), P(16), isDark ? [84, 78, 96] : [142, 132, 128]);
  surf.rect(chB[0] + P(1.2), chB[1] - P(14), P(3.0), P(16), isDark ? [56, 52, 70] : [102, 94, 96]);
  surf.rect(chB[0] - P(5.2), chB[1] - P(16.5), P(10.4), P(3.2), isSnow ? [246, 251, 255] : isDark ? [112, 106, 124] : [176, 168, 162]);

  const smokeCount = isSnow || isNight ? 6 : 4;
  for (let i = 0; i < smokeCount; i++) {
    const ph = (timeSec * 0.34 + i / smokeCount) % 1;
    const smX = chB[0] + P(ph * 28 + Math.sin(timeSec * 1.4 + i * 1.2) * 4.5);
    const smY = chB[1] - P(19 + ph * 38);
    const smR = P(3.2 + ph * 7.2);
    surf.glowDisc(
      smX,
      smY,
      smR,
      isDark ? [178, 188, 214] : [248, 248, 252],
      (1 - ph) * (isSnow ? 0.56 : 0.42),
    );
  }

  /* ---------------------------------------------------------------------- */
  /* 13. Hero Seasonal Swaying Tree (Sakura / Jade Oak / Snow-Laden Pine)   */
  /* ---------------------------------------------------------------------- */
  const treeBase = iso(92, 28, 0);
  const treeSway = Math.sin(timeSec * 1.65) * 2.2;

  // Soft cast shadow on grass beneath canopy
  surf.glowDisc(treeBase[0] - P(4), treeBase[1] + P(3), P(26), isDark ? [8, 18, 24] : [32, 74, 38], 0.32);

  // Sculpted gnarled bark trunk + exposed roots
  const barkDark: RGB = isDark ? [50, 34, 34] : [86, 56, 40];
  const barkMid: RGB = isDark ? [74, 52, 48] : [126, 86, 58];
  const barkHi: RGB = isDark ? [98, 74, 68] : [164, 118, 82];

  // Gripping roots fanning onto grass
  surf.line(treeBase[0] - P(4), treeBase[1] - P(2), treeBase[0] - P(12), treeBase[1] + P(3), barkMid);
  surf.line(treeBase[0] + P(4), treeBase[1] - P(2), treeBase[0] + P(11), treeBase[1] + P(3), barkDark);
  surf.line(treeBase[0] - P(1), treeBase[1] - P(2), treeBase[0] - P(4), treeBase[1] + P(5), barkHi);

  // Tapered curved trunk body
  const trH = P(38);
  for (let dy = 0; dy < trH; dy++) {
    const t = dy / trH;
    const halfW = P(6.5 - t * 2.4 + (t < 0.25 ? (0.25 - t) * 7 : 0));
    const cx = treeBase[0] + P(Math.sin(t * 2.2) * 2.2 + treeSway * t * 0.3);
    const py = Math.round(treeBase[1] - dy);
    for (let dx = -halfW; dx <= halfW; dx++) {
      const f = (dx + halfW) / (halfW * 2);
      const col = f < 0.32 ? barkHi : f < 0.72 ? barkMid : barkDark;
      surf.set(cx + dx, py, col);
    }
  }
  // Upper branches
  surf.line(treeBase[0], treeBase[1] - P(28), treeBase[0] - P(16 + treeSway * 0.4), treeBase[1] - P(42), barkMid);
  surf.line(treeBase[0] + P(2), treeBase[1] - P(26), treeBase[0] + P(16 + treeSway * 0.4), treeBase[1] - P(40), barkDark);

  if (isSnow) {
    // Multi-tiered Japanese Winter Pine generously draped with snow pillows!
    const pineRamp: readonly RGB[] = [
      [18, 48, 48],
      [28, 72, 64],
      [44, 102, 82],
      [68, 134, 104],
    ];
    const snowCapRamp: readonly RGB[] = [
      [178, 206, 234],
      [216, 234, 248],
      [246, 252, 255],
    ];
    const tiers = [
      [0, -26, 28, 11],
      [-2, -40, 23, 10],
      [0, -53, 17, 9],
      [1, -64, 10, 8],
    ];
    tiers.forEach(([ox, oy, rx, ry], i) => {
      const sw = P(treeSway * (0.3 + i * 0.25));
      surf.drawCanopyCluster(treeBase[0] + P(ox) + sw, treeBase[1] + P(oy), P(rx), P(ry), pineRamp, 30 + i * 7);
      surf.drawCanopyCluster(
        treeBase[0] + P(ox - 1) + sw,
        treeBase[1] + P(oy - ry * 0.42),
        P(rx * 0.92),
        P(ry * 0.56),
        snowCapRamp,
        60 + i * 7,
        -0.3,
        -0.9,
      );
    });
  } else {
    // Lush multi-clustered Sakura Cherry Blossom (sunny/night) OR Ghibli Emerald Oak (cloudy/rain)
    const isSakura = condition === "sunny" || isNight;
    const canopyRamp: readonly RGB[] = isSakura
      ? isNight
        ? [
            [62, 34, 68],
            [106, 56, 98],
            [154, 86, 128],
            [204, 132, 166],
            [240, 186, 208],
          ]
        : [
            [118, 46, 82],
            [176, 82, 122],
            [224, 132, 168],
            [248, 184, 206],
            [255, 228, 238],
          ]
      : isRain
        ? [
            [16, 48, 46],
            [24, 72, 62],
            [38, 104, 78],
            [62, 140, 96],
            [102, 182, 124],
          ]
        : [
            [24, 62, 46],
            [40, 98, 56],
            [64, 142, 68],
            [102, 184, 82],
            [156, 224, 108],
          ];
    const speck: RGB = isSakura ? [255, 246, 250] : [206, 242, 148];

    const clusters: readonly (readonly [number, number, number, number, number])[] = [
      [-18, -38, 17, 13, 11],
      [18, -36, 17, 13, 19],
      [-2, -32, 18, 13, 27],
      [-12, -50, 18, 14, 37],
      [12, -48, 17, 14, 43],
      [0, -58, 19, 15, 53],
    ];
    for (const [ox, oy, rx, ry, seed] of clusters) {
      const sw = P(treeSway * (0.4 + Math.abs(oy) / 100));
      surf.drawCanopyCluster(
        treeBase[0] + P(ox) + sw,
        treeBase[1] + P(oy),
        P(rx),
        P(ry),
        canopyRamp,
        seed,
        -0.38,
        -0.8,
        speck,
      );
    }
  }

  // Soft warm rim glow on lower Sakura leaves near the lantern at night
  if (isNight) {
    surf.glowDisc(treeBase[0] - P(6), treeBase[1] - P(22), P(28), [255, 194, 96], 0.24, true);
  }

  // Decorative foreground shrub beside cottage
  const shrub = iso(22, 58, 0);
  const shrubRamp: readonly RGB[] = isSnow
    ? [
        [176, 204, 232],
        [222, 236, 248],
        [250, 253, 255],
      ]
    : isDark
      ? [
          [20, 56, 46],
          [34, 88, 66],
          [56, 126, 84],
        ]
      : [
          [36, 94, 48],
          [64, 142, 62],
          [116, 194, 84],
        ];
  surf.drawCanopyCluster(shrub[0], shrub[1] - P(4.5), P(9), P(6.5), shrubRamp, 77);
  surf.drawCanopyCluster(shrub[0] + P(7), shrub[1] - P(3), P(6.5), P(5), shrubRamp, 89);

  /* ---------------------------------------------------------------------- */
  /* 14. Traditional Japanese Stone Tōrō Lantern (Beside Bridge & Stream)   */
  /* ---------------------------------------------------------------------- */
  const lStoneDark: RGB = isDark ? [68, 72, 92] : [118, 114, 108];
  const lStoneMid: RGB = isDark ? [94, 98, 120] : [156, 152, 146];
  const lStoneHi: RGB = isSnow ? [246, 251, 255] : isDark ? [124, 130, 152] : [196, 192, 184];

  // Pedestal base + pillar
  surf.rect(lanternBase[0] - P(4.5), lanternBase[1] - P(3), P(9), P(3.5), lStoneDark);
  surf.rect(lanternBase[0] - P(2.2), lanternBase[1] - P(15), P(4.4), P(12), lStoneMid);
  surf.rect(lanternBase[0] - P(4.2), lanternBase[1] - P(17), P(8.4), P(2.4), lStoneHi);
  // Light chamber
  surf.rect(
    lanternBase[0] - P(3.4),
    lanternBase[1] - P(23),
    P(6.8),
    P(6.2),
    lightsOn ? [255, 224, 118] : [178, 192, 206],
  );
  surf.rect(
    lanternBase[0] - P(2.0),
    lanternBase[1] - P(21.8),
    P(4.0),
    P(3.8),
    lightsOn ? [255, 250, 214] : [224, 232, 240],
  );
  // Curved stone pagoda roof cap
  surf.fillPoly(
    [
      [lanternBase[0] - P(7.2), lanternBase[1] - P(22.5)],
      [lanternBase[0] + P(7.2), lanternBase[1] - P(22.5)],
      [lanternBase[0] + P(3.2), lanternBase[1] - P(26.5)],
      [lanternBase[0] - P(3.2), lanternBase[1] - P(26.5)],
    ],
    () => lStoneHi,
  );
  surf.rect(lanternBase[0] - P(1.2), lanternBase[1] - P(28.5), P(2.4), P(2.2), lStoneMid);

  if (lightsOn) {
    surf.glowDisc(
      lanternBase[0],
      lanternBase[1] - P(20),
      P(32),
      [255, 198, 86],
      (isNight ? 0.56 : 0.34) * flicker,
      true,
    );
  }

  /* ---------------------------------------------------------------------- */
  /* 15. Foreground Atmospheric Particles (Sakura Petals, Rain, Snow, Flies)*/
  /* ---------------------------------------------------------------------- */
  if (condition === "sunny") {
    // Drifting pink Sakura petals across the sunny azure sky
    for (let i = 0; i < 18; i++) {
      const px = ((hashInt(i * 29 + 11) * VW + timeSec * (14 + (i % 4) * 5)) % (VW + 20)) - 10;
      const py = ((hashInt(i * 43 + 7) * VH + timeSec * (8 + (i % 3) * 4) + Math.sin(timeSec * 1.8 + i) * 14) % (VH - 20));
      const c: RGB = i % 2 === 0 ? [255, 212, 226] : [248, 168, 196];
      surf.set(P(px), P(py), c);
      if (sc >= 0.7) surf.set(P(px) + 1, P(py), [255, 238, 244]);
    }
  } else if (isRain) {
    // 3-depth slanted rain streaks
    const drops = Math.round(92 * (0.65 + 0.35 * sc));
    for (let i = 0; i < drops; i++) {
      const depth = i % 3;
      const speedX = 48 + depth * 22;
      const speedY = 195 + depth * 65;
      const rx = ((hashInt(i * 31 + 11) * VW - timeSec * speedX) % (VW + 30) + VW + 30) % (VW + 30) - 15;
      const ry = ((hashInt(i * 47 + 5) * VH + timeSec * speedY) % (VH + 24)) - 12;
      const len = 7 + depth * 4;
      const col: RGB =
        depth === 2 ? [204, 230, 252] : depth === 1 ? [146, 184, 220] : [98, 134, 172];
      surf.line(P(rx), P(ry), P(rx - len * 0.28), P(ry + len), col, depth === 2 ? 0.85 : 0.55);
    }
    // Crisp animated raindrop splash ripples on pond/grass/roof
    for (let i = 0; i < 10; i++) {
      const ph = (timeSec * 2.2 + i * 0.37) % 1;
      const spU = 22 + hashInt(i * 19 + 3) * 86;
      const spV = 34 + hashInt(i * 23 + 9) * 78;
      const sp = iso(spU, spV);
      if (ph < 0.45) {
        const r = P(ph * 8);
        surf.blend(sp[0] - r, sp[1], [218, 238, 255], (1 - ph * 2) * 0.75);
        surf.blend(sp[0] + r, sp[1], [218, 238, 255], (1 - ph * 2) * 0.75);
      }
    }
  } else if (isSnow) {
    // 3-depth floating rotating snowflakes
    const flakes = Math.round(98 * (0.65 + 0.35 * sc));
    for (let i = 0; i < flakes; i++) {
      const depth = i % 3;
      const speedY = 18 + depth * 14;
      const swayX = Math.sin(timeSec * (0.85 + depth * 0.35) + i * 1.4) * (9 + depth * 4);
      const sx = ((hashInt(i * 23 + 17) * VW + swayX + VW) % VW);
      const sy = (hashInt(i * 41 + 9) * VH + timeSec * speedY) % VH;
      const c: RGB = depth === 2 ? [255, 255, 255] : depth === 1 ? [224, 238, 252] : [188, 210, 234];
      const fx = P(sx);
      const fy = P(sy);
      surf.set(fx, fy, c);
      if (depth === 2 && sc >= 0.75) {
        surf.set(fx + 1, fy, c);
        surf.set(fx, fy + 1, c);
        surf.set(fx + 1, fy + 1, [224, 240, 255]);
      } else if (depth === 1 && sc >= 0.85) {
        surf.set(fx + 1, fy, c);
      }
    }
  } else if (isNight) {
    // Dancing warm golden fireflies orbiting cottage, lantern & waterfall mist
    for (let i = 0; i < 16; i++) {
      const fx = icx + Math.sin(timeSec * (0.55 + i * 0.09) + i * 2.3) * (88 + (i % 3) * 18);
      const fy = icy + 42 + Math.cos(timeSec * (0.72 + i * 0.08) + i * 1.9) * 38;
      const pulse = Math.sin(timeSec * 2.8 + i * 1.7);
      if (pulse > -0.15) {
        const strength = (pulse + 0.15) / 1.15;
        surf.glowDisc(P(fx), P(fy), P(10), [255, 212, 92], strength * 0.56, true);
        surf.set(P(fx), P(fy), [255, 252, 204]);
      }
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 16. Seamless Continuous Foreground Cloud Sea (No Flat Cut Edges!)      */
  /* ---------------------------------------------------------------------- */
  const fgPhase = timeSec * (isRain ? 7.5 : 3.8);
  for (let x = 0; x < targetW; x++) {
    const vx = x / sc;
    const wave =
      Math.abs(Math.sin((vx + fgPhase) * 0.015 + 1.9)) * 18 +
      Math.abs(Math.sin((vx * 1.65 - fgPhase * 0.45) * 0.02 + 0.7)) * 12;
    const n = fbm((vx + fgPhase * 0.3) / 42, 4.2, 79);
    const crestY = Math.round(P(354 - wave - (n - 0.5) * 14));
    for (let y = Math.max(0, crestY); y < targetH; y++) {
      const depth = (y - crestY) / Math.max(1, P(34));
      const val = clamp01(0.28 + (1 - clamp01(depth * 0.85)) * 0.72 + (n - 0.5) * 0.14);
      surf.set(x, y, sampleStopsDither(seaRamp, val, x, y));
    }
    if (crestY >= 0 && crestY < targetH) {
      surf.set(x, crestY, seaRamp[3]);
    }
  }

  return surf.data;
}

/* -------------------------------------------------------------------------- */
/* Crisp Tiny Pixel Weather Icons (10×10)                                     */
/* -------------------------------------------------------------------------- */

function MiniWeatherIcon({ condition }: { condition: IsometricCondition }) {
  return (
    <svg width="16" height="16" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      {condition === "sunny" && (
        <>
          <rect x="3" y="3" width="4" height="4" fill="#facc15" />
          <rect x="4" y="1" width="2" height="1" fill="#facc15" />
          <rect x="4" y="8" width="2" height="1" fill="#facc15" />
          <rect x="1" y="4" width="1" height="2" fill="#facc15" />
          <rect x="8" y="4" width="1" height="2" fill="#facc15" />
        </>
      )}
      {condition === "cloudy" && (
        <>
          <rect x="2" y="4" width="6" height="3" fill="#cbd5e1" />
          <rect x="3" y="3" width="4" height="1" fill="#e2e8f0" />
          <rect x="1" y="5" width="8" height="2" fill="#94a3b8" />
        </>
      )}
      {condition === "rain" && (
        <>
          <rect x="2" y="2" width="6" height="3" fill="#64748b" />
          <rect x="3" y="1" width="4" height="1" fill="#94a3b8" />
          <rect x="2" y="6" width="1" height="2" fill="#38bdf8" />
          <rect x="5" y="7" width="1" height="2" fill="#38bdf8" />
          <rect x="7" y="6" width="1" height="2" fill="#38bdf8" />
        </>
      )}
      {condition === "snow" && (
        <>
          <rect x="2" y="2" width="6" height="3" fill="#cbd5e1" />
          <rect x="2" y="6" width="1" height="1" fill="#bae6fd" />
          <rect x="5" y="7" width="1" height="1" fill="#e0f2fe" />
          <rect x="7" y="6" width="1" height="1" fill="#bae6fd" />
          <rect x="4" y="8" width="1" height="1" fill="#e0f2fe" />
        </>
      )}
      {condition === "night" && (
        <>
          <rect x="4" y="2" width="3" height="6" fill="#fde68a" />
          <rect x="3" y="3" width="4" height="4" fill="#fde68a" />
          <rect x="5" y="3" width="3" height="4" fill="#1e1b4b" />
          <rect x="2" y="2" width="1" height="1" fill="#e0e7ff" />
          <rect x="8" y="6" width="1" height="1" fill="#e0e7ff" />
        </>
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Pixel Step Hourly Curve                                                    */
/* -------------------------------------------------------------------------- */

function HourlyStepChart({ points }: { points: IsometricHourlyPoint[] }) {
  const temps = points.map((p) => p.tempC);
  const minT = Math.min(...temps) - 2;
  const maxT = Math.max(...temps) + 2;
  const span = Math.max(1, maxT - minT);

  const w = 280;
  const h = 44;
  const padX = 16;
  const padTop = 7;
  const padBot = 5;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBot;

  const coords = points.map((pt, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * plotW;
    const y = padTop + plotH - ((pt.tempC - minT) / span) * plotH;
    return { x: Math.round(x), y: Math.round(y), ...pt };
  });

  let lineD = "";
  let fillD = "";
  coords.forEach((c, idx) => {
    if (idx === 0) {
      lineD = `M${c.x} ${c.y}`;
      fillD = `M${c.x} ${h - padBot}L${c.x} ${c.y}`;
    } else {
      const midX = Math.round((coords[idx - 1].x + c.x) * 0.5);
      lineD += `H${midX}V${c.y}H${c.x}`;
      fillD += `H${midX}V${c.y}H${c.x}`;
    }
  });
  const last = coords[coords.length - 1];
  if (last) {
    fillD += `V${h - padBot}Z`;
  }

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-11 block overflow-visible"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path d={fillD} fill="var(--nb-accent)" fillOpacity="0.16" />
        <path d={lineD} fill="none" stroke="var(--nb-accent)" strokeWidth="2" />
        {coords.map((c) => (
          <rect
            key={c.hour}
            x={c.x - 2}
            y={c.y - 2}
            width="4"
            height="4"
            fill="var(--nb-surface)"
            stroke="var(--nb-accent)"
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <div className="flex justify-between px-0.5 mt-0.5 nb-font-mono text-[10px] text-[var(--nb-muted)]">
        {coords.map((c) => (
          <div key={c.hour} className="flex flex-col items-center leading-tight">
            <span className="font-bold text-[var(--nb-fg)]">{c.tempC}°</span>
            <span>{c.hour}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelIsometricWeather({
  condition: controlledCondition,
  defaultCondition = "sunny",
  onConditionChange,
  bitDepth = "32bit",
  location,
  temperatureC,
  humidity,
  windKmh,
  hourly,
  forecast,
  animated = true,
  interactive = true,
  locale = "en",
  className,
  ...props
}: PixelIsometricWeatherProps) {
  const { playSound } = usePixelSound();
  const [internalCondition, setInternalCondition] = React.useState<IsometricCondition>(defaultCondition);
  const condition = controlledCondition ?? internalCondition;
  const preset = CONDITION_PRESETS[condition];
  const dims = BIT_DEPTH_DIMENSIONS[bitDepth];
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const isVi = locale === "vi";
  const resolvedLocation = location ?? (isVi ? "Đảo Mây Xanh" : "Skyhaven Isle");
  const resolvedTemp = temperatureC ?? preset.tempC;
  const resolvedHumidity = humidity ?? preset.humidity;
  const resolvedWind = windKmh ?? preset.windKmh;

  const resolvedHourly: IsometricHourlyPoint[] =
    hourly ?? DEFAULT_HOURS.map((hour, i) => ({ hour, tempC: preset.hourly[i] ?? resolvedTemp }));

  const resolvedForecast = forecast ?? (isVi ? DEFAULT_FORECAST_VI : DEFAULT_FORECAST_EN);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    let rafId: number | null = null;
    const startMs = performance.now();
    let lastDrawMs = -Infinity;

    const draw = (timeSec: number) => {
      const pixels = renderIsometricDiorama(condition, timeSec, dims.w, dims.h);
      if (typeof ctx.createImageData === "function" && typeof ctx.putImageData === "function") {
        const img = ctx.createImageData(dims.w, dims.h);
        img.data.set(pixels);
        ctx.putImageData(img, 0, 0);
      }
    };

    // Draw initial frame immediately
    draw(1.4);

    if (!animated) {
      return;
    }

    const tick = (now: number) => {
      if (now - lastDrawMs >= 33) {
        lastDrawMs = now;
        draw((now - startMs) / 1000 + 1.4);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [condition, dims.w, dims.h, animated]);

  const selectCondition = (next: IsometricCondition) => {
    playSound("toggle");
    if (controlledCondition === undefined) {
      setInternalCondition(next);
    }
    onConditionChange?.(next);
  };

  return (
    <div
      data-slot="pixel-isometric-weather"
      data-condition={condition}
      data-bit-depth={bitDepth}
      className={cn(
        "nb-surface flex flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)] border-[var(--nb-border-width)] border-[var(--nb-border)] w-full max-w-[480px]",
        className,
      )}
      {...props}
    >
      {/* 64-BIT Isometric Diorama Viewport */}
      <div className="relative w-full aspect-[4/3] bg-[#0f172a] border-b-[var(--nb-border-width)] border-[var(--nb-border)] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={dims.w}
          height={dims.h}
          className="block w-full h-full"
          style={{ imageRendering: "pixelated" }}
          aria-label={`${resolvedLocation} — ${isVi ? preset.labelVi : preset.labelEn}`}
        />

        {/* Top Location & Live Temp HUD */}
        <div className="pointer-events-none absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
          <div className="px-2 py-1 bg-[#0b1020]/65 border border-white/25 text-white">
            <div className="nb-font-display text-xs font-bold leading-tight tracking-wide">
              {resolvedLocation}
            </div>
            <div className="nb-font-mono text-[10px] text-white/85">
              {isVi ? preset.labelVi : preset.labelEn}
            </div>
          </div>
          <div className="px-2 py-1 bg-[#0b1020]/65 border border-white/25 text-white text-right">
            <div className="nb-font-display text-lg font-bold leading-none">
              {resolvedTemp}°C
            </div>
            <div className="nb-font-mono text-[9px] text-white/80 uppercase mt-0.5">
              {bitDepth}
            </div>
          </div>
        </div>

        {/* Bottom Compact Metrics Badges */}
        <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1">
          <span className="nb-font-mono text-[10px] px-1.5 py-0.5 bg-[#0b1020]/65 border border-white/20 text-white">
            {isVi ? "Ẩm" : "HUM"} {resolvedHumidity}%
          </span>
          <span className="nb-font-mono text-[10px] px-1.5 py-0.5 bg-[#0b1020]/65 border border-white/20 text-white">
            {isVi ? "Gió" : "WND"} {resolvedWind}km/h
          </span>
        </div>
      </div>

      {/* Compact Weather Controls & Telemetry */}
      <div className="flex flex-col gap-2.5 p-2.5">
        {interactive && (
          <div
            role="group"
            aria-label={isVi ? "Chọn thời tiết" : "Weather condition"}
            className="grid grid-cols-5 gap-1"
          >
            {CONDITIONS.map((c) => {
              const active = condition === c;
              const meta = CONDITION_PRESETS[c];
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => selectCondition(c)}
                  aria-pressed={active}
                  className={cn(
                    "px-1 py-1 text-[10px] font-bold uppercase tracking-tight border cursor-pointer truncate transition-colors",
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-border)]"
                      : "bg-[var(--nb-bg)] text-[var(--nb-fg)] border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                  )}
                >
                  {isVi ? meta.shortVi : meta.shortEn}
                </button>
              );
            })}
          </div>
        )}

        {/* Hourly Step Curve */}
        <div className="border-t border-[var(--nb-border)]/30 pt-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-0.5">
            {isVi ? "Nhiệt độ theo giờ" : "Hourly Temperature"}
          </div>
          <HourlyStepChart points={resolvedHourly} />
        </div>

        {/* 5-Day Forecast Strip */}
        <div className="border-t border-[var(--nb-border)]/30 pt-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1">
            {isVi ? "Dự báo 5 ngày" : "5-Day Forecast"}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {resolvedForecast.slice(0, 5).map((day) => (
              <div
                key={day.day}
                className="flex flex-col items-center gap-0.5 py-1 px-0.5 bg-[var(--nb-bg)] border border-[var(--nb-border)]/35 min-w-0"
              >
                <span className="nb-font-mono text-[10px] font-bold uppercase truncate">
                  {day.day}
                </span>
                <MiniWeatherIcon condition={day.condition} />
                <div className="nb-font-mono text-[9.5px] leading-none whitespace-nowrap">
                  <span className="font-bold">{day.highC}°</span>
                  <span className="text-[var(--nb-muted)]">/{day.lowC}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
