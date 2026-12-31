/**
 * @registry
 * name="pixel-scene"
 * type="block"
 * title="Pixel Scene"
 * description="Painterly multi-era animated HTML5 Canvas 2D pixel landscapes (meadow, cottage, castle, cybercity) supporting 8-bit (160x90), 16-bit (320x180), 32-bit (480x270), and 64-bit (640x360) resolutions with 24-hour continuous Bayer 4x4 dithering, atmospheric mist, lake reflections, dynamic weather, and SSR/jsdom-safe fallbacks."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop } from "../lib/use-viewport-animation";

export type PixelSceneKind = "meadow" | "cottage" | "castle" | "cybercity";
export type PixelTimeOfDay = "dawn" | "day" | "sunset" | "night";
export type PixelWeatherKind =
  | "sunny"
  | "rain"
  | "storm"
  | "snow"
  | "night"
  | "sakura";
export type PixelSceneBitDepth = PixelBitDepth;

export interface PixelSceneProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  scene?: PixelSceneKind;
  weather?: PixelWeatherKind;
  timeOfDay?: PixelTimeOfDay;
  /** Optional continuous 24-hour time (0..24) overriding timeOfDay lighting ramp. */
  hour?: number;
  bitDepth?: PixelSceneBitDepth;
  width?: number;
  height?: number;
  animated?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/* -------------------------------------------------------------------------- */
/* Resolution, Color & Bayer Dither Engine                                    */
/* -------------------------------------------------------------------------- */

const VW = 480;
const VH = 270;

const SCENE_RESOLUTIONS: Record<PixelSceneBitDepth, { width: number; height: number }> = {
  "8bit": { width: 160, height: 90 },
  "16bit": { width: 320, height: 180 },
  "32bit": { width: 480, height: 270 },
  "64bit": { width: 640, height: 360 },
};

const TIME_TO_HOUR: Record<PixelTimeOfDay, number> = {
  dawn: 6.2,
  day: 10.2,
  sunset: 17.6,
  night: 22.0,
};

type RGB = readonly [number, number, number];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function wrapHour(h: number): number {
  const mod = h % 24;
  return mod < 0 ? mod + 24 : mod;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const c = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

function scaleRgb(c: RGB, f: number): RGB {
  return [
    clamp(Math.round(c[0] * f), 0, 255),
    clamp(Math.round(c[1] * f), 0, 255),
    clamp(Math.round(c[2] * f), 0, 255),
  ];
}

function rgbToHex(c: RGB): string {
  const r = clamp(c[0], 0, 255).toString(16).padStart(2, "0");
  const g = clamp(c[1], 0, 255).toString(16).padStart(2, "0");
  const b = clamp(c[2], 0, 255).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}

function rgbLuminance(c: RGB): number {
  return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
}

function bayerAt(x: number, y: number): number {
  const row = BAYER_4X4[y & 3];
  return (row[x & 3] + 0.5) / 16;
}

function hash2(x: number, y: number, seed = 0): number {
  let n =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function ditherPick(a: RGB, b: RGB, t: number, x: number, y: number): RGB {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return t > bayerAt(x, y) ? b : a;
}

function sampleStops(stops: readonly RGB[], t: number, x: number, y: number): RGB {
  const last = stops.length - 1;
  const scaled = clamp(t, 0, 1) * last;
  const idx = Math.min(last - 1, Math.floor(scaled));
  return ditherPick(stops[idx], stops[idx + 1], scaled - idx, x, y);
}

/* -------------------------------------------------------------------------- */
/* Fast Reusable PixelBuffer (Virtual 480x270 -> Any Output Resolution)       */
/* -------------------------------------------------------------------------- */

class SceneBuffer {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8ClampedArray;
  readonly sx: number;
  readonly sy: number;

  constructor(w: number, h: number, data?: Uint8ClampedArray) {
    this.w = w;
    this.h = h;
    this.data = data ?? new Uint8ClampedArray(w * h * 4);
    this.sx = w / VW;
    this.sy = h / VH;
  }

  px(vx: number): number {
    return Math.round(vx * this.sx);
  }

  py(vy: number): number {
    return Math.round(vy * this.sy);
  }

  set(x: number, y: number, c: RGB): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const i = (iy * this.w + ix) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = 255;
  }

  get(x: number, y: number): RGB {
    const ix = clamp(x | 0, 0, this.w - 1);
    const iy = clamp(y | 0, 0, this.h - 1);
    const i = (iy * this.w + ix) * 4;
    return [this.data[i], this.data[i + 1], this.data[i + 2]];
  }

  blend(x: number, y: number, c: RGB, alpha: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const a = clamp(alpha, 0, 1);
    if (a <= 0.004) return;
    const i = (iy * this.w + ix) * 4;
    const inv = 1 - a;
    this.data[i] = (this.data[i] * inv + c[0] * a) | 0;
    this.data[i + 1] = (this.data[i + 1] * inv + c[1] * a) | 0;
    this.data[i + 2] = (this.data[i + 2] * inv + c[2] * a) | 0;
    this.data[i + 3] = 255;
  }

  addGlow(x: number, y: number, c: RGB, strength: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const s = clamp(strength, 0, 1);
    if (s <= 0.004) return;
    const i = (iy * this.w + ix) * 4;
    this.data[i] = Math.min(255, (this.data[i] + c[0] * s) | 0);
    this.data[i + 1] = Math.min(255, (this.data[i + 1] + c[1] * s) | 0);
    this.data[i + 2] = Math.min(255, (this.data[i + 2] + c[2] * s) | 0);
    this.data[i + 3] = 255;
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0);
    const y1 = Math.min(this.h, (y + h) | 0);
    for (let py = y0; py < y1; py++) {
      let i = (py * this.w + x0) * 4;
      for (let px = x0; px < x1; px++) {
        this.data[i] = c[0];
        this.data[i + 1] = c[1];
        this.data[i + 2] = c[2];
        this.data[i + 3] = 255;
        i += 4;
      }
    }
  }

  rectV(vx: number, vy: number, vw: number, vh: number, c: RGB): void {
    this.rect(
      Math.floor(vx * this.sx),
      Math.floor(vy * this.sy),
      Math.max(1, Math.round(vw * this.sx)),
      Math.max(1, Math.round(vh * this.sy)),
      c,
    );
  }

  blendRect(x: number, y: number, w: number, h: number, c: RGB, alpha: number): void {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0);
    const y1 = Math.min(this.h, (y + h) | 0);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.blend(px, py, c, alpha);
      }
    }
  }

  ditherRect(x: number, y: number, w: number, h: number, c: RGB, prob: number): void {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0);
    const y1 = Math.min(this.h, (y + h) | 0);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        if (prob > bayerAt(px, py)) this.set(px, py, c);
      }
    }
  }

  circle(cx: number, cy: number, r: number, c: RGB): void {
    if (r <= 0) return;
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        if (dx * dx + dy * dy <= r2) this.set(px, py, c);
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      const dy2 = dy * dy * invRy2;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        if (dx * dx * invRx2 + dy2 <= 1) this.set(px, py, c);
      }
    }
  }

  ditherHalo(cx: number, cy: number, rx: number, ry: number, c: RGB, strength: number): void {
    if (strength <= 0.02 || rx <= 0 || ry <= 0) return;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      const dy2 = dy * dy * invRy2;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        const d2 = dx * dx * invRx2 + dy2;
        if (d2 <= 1) {
          const falloff = 1 - Math.sqrt(d2);
          const prob = falloff * falloff * strength;
          if (prob > bayerAt(px, py)) {
            this.blend(px, py, c, 0.22 + falloff * 0.42 * strength);
          }
        }
      }
    }
  }

  ditherEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB, prob: number): void {
    if (rx <= 0 || ry <= 0 || prob <= 0) return;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      const dy2 = dy * dy * invRy2;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        const d2 = dx * dx * invRx2 + dy2;
        if (d2 <= 1) {
          const edge = d2 > 0.55 ? (1 - d2) / 0.45 : 1;
          if (prob * edge > bayerAt(px, py)) {
            this.blend(px, py, c, 0.58 * prob + 0.22);
          }
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: RGB, thickness = 1): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    const half = Math.floor(thickness / 2);
    while (true) {
      if (thickness <= 1) {
        this.set(ix0, iy0, c);
      } else {
        this.rect(ix0 - half, iy0 - half, thickness, thickness, c);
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

  blendLine(x0: number, y0: number, x1: number, y1: number, c: RGB, alpha: number): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.blend(ix0, iy0, c, alpha);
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

  skyGradient(yEnd: number, stops: readonly RGB[]): void {
    const maxY = Math.min(this.h, Math.max(1, yEnd | 0));
    const denom = Math.max(1, maxY - 1);
    for (let y = 0; y < maxY; y++) {
      const t = y / denom;
      for (let x = 0; x < this.w; x++) {
        this.set(x, y, sampleStops(stops, t, x, y));
      }
    }
  }

  /** Flush buffer to a real Canvas2D context (putImageData) or RLE fillRect mock. */
  flush(ctx: CanvasRenderingContext2D, cachedImageData?: ImageData | null): ImageData | null {
    if (
      typeof ctx.createImageData === "function" &&
      typeof ctx.putImageData === "function"
    ) {
      const img =
        cachedImageData &&
        cachedImageData.width === this.w &&
        cachedImageData.height === this.h
          ? cachedImageData
          : ctx.createImageData(this.w, this.h);
      img.data.set(this.data);
      ctx.putImageData(img, 0, 0);
      return img;
    }

    // Fallback for test mocks (jsdom fake ctx with fillRect only)
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      const rowOffset = y * this.w * 4;
      while (x < this.w) {
        const i = rowOffset + x * 4;
        const r = this.data[i];
        const g = this.data[i + 1];
        const b = this.data[i + 2];
        let runEnd = x + 1;
        while (runEnd < this.w) {
          const j = rowOffset + runEnd * 4;
          if (
            this.data[j] !== r ||
            this.data[j + 1] !== g ||
            this.data[j + 2] !== b
          ) {
            break;
          }
          runEnd++;
        }
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, runEnd - x, 1);
        x = runEnd;
      }
    }
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Continuous 24h Diurnal Color Ramp (Matched to PixelLivingCard)             */
/* -------------------------------------------------------------------------- */

interface DiurnalKeyframe {
  hour: number;
  sky: readonly [RGB, RGB, RGB, RGB];
  sunTint: RGB;
  ambientTint: RGB;
  ambientStrength: number;
  starAlpha: number;
  lightGlow: number;
  mistCol: RGB;
}

const DIURNAL_KEYFRAMES: readonly DiurnalKeyframe[] = [
  {
    hour: 0,
    sky: [
      hexToRgb("#0B1228"),
      hexToRgb("#141E40"),
      hexToRgb("#1E2C59"),
      hexToRgb("#2A3B70"),
    ],
    sunTint: hexToRgb("#DCE8FF"),
    ambientTint: hexToRgb("#101A3C"),
    ambientStrength: 0.72,
    starAlpha: 1,
    lightGlow: 1,
    mistCol: hexToRgb("#28396B"),
  },
  {
    hour: 4.6,
    sky: [
      hexToRgb("#12193C"),
      hexToRgb("#25275C"),
      hexToRgb("#4E3A70"),
      hexToRgb("#865682"),
    ],
    sunTint: hexToRgb("#FFCBA8"),
    ambientTint: hexToRgb("#26224C"),
    ambientStrength: 0.56,
    starAlpha: 0.7,
    lightGlow: 0.85,
    mistCol: hexToRgb("#6A4C7C"),
  },
  {
    // Exact PixelLivingCard Dawn palette: #E78DA5 -> #FCA3A4 -> #FDD2C7 -> #FEE2CE
    hour: 6.2,
    sky: [
      hexToRgb("#E78DA5"),
      hexToRgb("#FCA3A4"),
      hexToRgb("#FDD2C7"),
      hexToRgb("#FEE2CE"),
    ],
    sunTint: hexToRgb("#FFE6C2"),
    ambientTint: hexToRgb("#F5A69E"),
    ambientStrength: 0.22,
    starAlpha: 0.14,
    lightGlow: 0.38,
    mistCol: hexToRgb("#FCE0D4"),
  },
  {
    // Exact Morning Haze / Alpine Azure palette
    hour: 10.2,
    sky: [
      hexToRgb("#4A8FD6"),
      hexToRgb("#82C2F4"),
      hexToRgb("#B7E3FB"),
      hexToRgb("#E8F4FA"),
    ],
    sunTint: hexToRgb("#FFF6D6"),
    ambientTint: hexToRgb("#CBE4FA"),
    ambientStrength: 0.06,
    starAlpha: 0,
    lightGlow: 0,
    mistCol: hexToRgb("#DDEEF9"),
  },
  {
    hour: 13.0,
    sky: [
      hexToRgb("#327FD4"),
      hexToRgb("#67B2F0"),
      hexToRgb("#A4D8FA"),
      hexToRgb("#E2F2FB"),
    ],
    sunTint: hexToRgb("#FFF9DF"),
    ambientTint: hexToRgb("#FFFFFF"),
    ambientStrength: 0,
    starAlpha: 0,
    lightGlow: 0,
    mistCol: hexToRgb("#D9EEF9"),
  },
  {
    hour: 15.8,
    sky: [
      hexToRgb("#3B78BC"),
      hexToRgb("#6DA4DC"),
      hexToRgb("#A9CBEB"),
      hexToRgb("#EFE0C8"),
    ],
    sunTint: hexToRgb("#FFE59C"),
    ambientTint: hexToRgb("#FAD2A6"),
    ambientStrength: 0.14,
    starAlpha: 0,
    lightGlow: 0.12,
    mistCol: hexToRgb("#EED8C2"),
  },
  {
    // Golden Hour / Sunset palette
    hour: 17.6,
    sky: [
      hexToRgb("#3D2B66"),
      hexToRgb("#9C3E6B"),
      hexToRgb("#EB6D4F"),
      hexToRgb("#FFC26B"),
    ],
    sunTint: hexToRgb("#FFD166"),
    ambientTint: hexToRgb("#DF6952"),
    ambientStrength: 0.3,
    starAlpha: 0.18,
    lightGlow: 0.68,
    mistCol: hexToRgb("#F3A07A"),
  },
  {
    hour: 19.3,
    sky: [
      hexToRgb("#161942"),
      hexToRgb("#352862"),
      hexToRgb("#6D3B6C"),
      hexToRgb("#BD6B70"),
    ],
    sunTint: hexToRgb("#FFA675"),
    ambientTint: hexToRgb("#261D4A"),
    ambientStrength: 0.56,
    starAlpha: 0.68,
    lightGlow: 0.94,
    mistCol: hexToRgb("#5B3A69"),
  },
  {
    hour: 22.0,
    sky: [
      hexToRgb("#0B1228"),
      hexToRgb("#18254A"),
      hexToRgb("#263868"),
      hexToRgb("#354A82"),
    ],
    sunTint: hexToRgb("#DCE8FF"),
    ambientTint: hexToRgb("#101A3C"),
    ambientStrength: 0.72,
    starAlpha: 1,
    lightGlow: 1,
    mistCol: hexToRgb("#2B3D6E"),
  },
  {
    hour: 24,
    sky: [
      hexToRgb("#0B1228"),
      hexToRgb("#141E40"),
      hexToRgb("#1E2C59"),
      hexToRgb("#2A3B70"),
    ],
    sunTint: hexToRgb("#DCE8FF"),
    ambientTint: hexToRgb("#101A3C"),
    ambientStrength: 0.72,
    starAlpha: 1,
    lightGlow: 1,
    mistCol: hexToRgb("#28396B"),
  },
];

interface DiurnalState {
  hour: number;
  sky: [RGB, RGB, RGB, RGB];
  sunTint: RGB;
  ambientTint: RGB;
  ambientStrength: number;
  starAlpha: number;
  lightGlow: number;
  mistCol: RGB;
  dayFactor: number;
  sunXNorm: number;
  sunHeight: number;
  isDay: boolean;
  snowy: boolean;
  sakuraTint: boolean;
  isHeavyCloud: boolean;
}

function resolveDiurnalState(
  hourInput: number | undefined,
  timeOfDay: PixelTimeOfDay,
  weather: PixelWeatherKind,
  lightningFlash: number,
): DiurnalState {
  const baseHour =
    hourInput !== undefined
      ? wrapHour(hourInput)
      : weather === "night"
        ? 22.0
        : TIME_TO_HOUR[timeOfDay];

  let a = DIURNAL_KEYFRAMES[0];
  let b = DIURNAL_KEYFRAMES[DIURNAL_KEYFRAMES.length - 1];
  for (let i = 0; i < DIURNAL_KEYFRAMES.length - 1; i++) {
    const k0 = DIURNAL_KEYFRAMES[i];
    const k1 = DIURNAL_KEYFRAMES[i + 1];
    if (baseHour >= k0.hour && baseHour <= k1.hour) {
      a = k0;
      b = k1;
      break;
    }
  }

  const t = smoothstep(0, 1, (baseHour - a.hour) / Math.max(0.0001, b.hour - a.hour));
  const sky: [RGB, RGB, RGB, RGB] = [
    mixRgb(a.sky[0], b.sky[0], t),
    mixRgb(a.sky[1], b.sky[1], t),
    mixRgb(a.sky[2], b.sky[2], t),
    mixRgb(a.sky[3], b.sky[3], t),
  ];
  let sunTint = mixRgb(a.sunTint, b.sunTint, t);
  let ambientTint = mixRgb(a.ambientTint, b.ambientTint, t);
  let ambientStrength = lerp(a.ambientStrength, b.ambientStrength, t);
  let starAlpha = lerp(a.starAlpha, b.starAlpha, t);
  let lightGlow = lerp(a.lightGlow, b.lightGlow, t);
  let mistCol = mixRgb(a.mistCol, b.mistCol, t);

  const snowy = weather === "snow";
  const sakuraTint = weather === "sakura";
  const isHeavyCloud = weather === "rain" || weather === "storm";

  if (sakuraTint && baseHour >= 6 && baseHour <= 17) {
    // Soft blush spring horizon
    sky[2] = mixRgb(sky[2], hexToRgb("#E4DCF7"), 0.42);
    sky[3] = mixRgb(sky[3], hexToRgb("#FCE0EE"), 0.56);
    mistCol = mixRgb(mistCol, hexToRgb("#F5D8E8"), 0.48);
  }

  if (weather === "rain") {
    const rainTone: RGB = [66, 86, 118];
    for (let i = 0; i < 4; i++) {
      sky[i] = mixRgb(sky[i], scaleRgb(rainTone, 0.36 + 0.78 * rgbLuminance(sky[i])), 0.62);
    }
    mistCol = mixRgb(mistCol, [118, 138, 166], 0.55);
    starAlpha *= 0.08;
    ambientTint = mixRgb(ambientTint, [34, 48, 76], 0.5);
    ambientStrength = Math.min(0.84, ambientStrength + 0.24);
    lightGlow = Math.min(1, lightGlow + 0.42);
  } else if (weather === "storm") {
    const stormTone: RGB = [30, 42, 68];
    for (let i = 0; i < 4; i++) {
      sky[i] = mixRgb(sky[i], scaleRgb(stormTone, 0.38 + 0.62 * rgbLuminance(sky[i])), 0.78);
    }
    mistCol = mixRgb(mistCol, [62, 76, 106], 0.68);
    starAlpha = 0;
    ambientTint = [18, 24, 46];
    ambientStrength = Math.min(0.9, ambientStrength + 0.38);
    lightGlow = Math.min(1, lightGlow + 0.65);
    sunTint = mixRgb(sunTint, [162, 186, 224], 0.6);
  } else if (weather === "snow") {
    const snowTone: RGB = [196, 214, 236];
    for (let i = 0; i < 4; i++) {
      sky[i] = mixRgb(sky[i], scaleRgb(snowTone, 0.34 + 0.76 * rgbLuminance(sky[i])), 0.42);
    }
    mistCol = mixRgb(mistCol, [224, 236, 248], 0.5);
    starAlpha *= 0.42;
    lightGlow = Math.min(1, lightGlow + 0.24);
  }

  if (lightningFlash > 0.01) {
    const flash: RGB = [232, 242, 255];
    for (let i = 0; i < 4; i++) sky[i] = mixRgb(sky[i], flash, lightningFlash * 0.62);
    mistCol = mixRgb(mistCol, flash, lightningFlash * 0.45);
  }

  const sunrise = 5.4;
  const sunset = 19.0;
  const isDay = baseHour >= sunrise && baseHour <= sunset;
  const sunProgress = isDay ? (baseHour - sunrise) / (sunset - sunrise) : 0;
  const sunHeight = isDay ? Math.sin(sunProgress * Math.PI) : 0;
  const sunXNorm = isDay ? sunProgress * 2 - 1 : 0;
  const dayFactor = smoothstep(4.8, 7.6, baseHour) * (1 - smoothstep(17.5, 20.2, baseHour));

  return {
    hour: baseHour,
    sky,
    sunTint,
    ambientTint,
    ambientStrength,
    starAlpha,
    lightGlow,
    mistCol,
    dayFactor,
    sunXNorm,
    sunHeight,
    isDay,
    snowy,
    sakuraTint,
    isHeavyCloud,
  };
}

function shade(base: RGB, d: DiurnalState, strength = 0.7): RGB {
  return mixRgb(base, d.ambientTint, d.ambientStrength * strength);
}

function getFallbackBackground(
  hourInput: number | undefined,
  timeOfDay: PixelTimeOfDay,
  weather: PixelWeatherKind,
): string {
  const d = resolveDiurnalState(hourInput, timeOfDay, weather, 0);
  return `linear-gradient(to bottom, ${rgbToHex(d.sky[0])} 0%, ${rgbToHex(d.sky[1])} 28%, ${rgbToHex(d.sky[2])} 52%, ${rgbToHex(d.sky[3])} 64%, ${rgbToHex(shade([74, 122, 76], d, 0.7))} 64%, ${rgbToHex(shade([44, 84, 56], d, 0.8))} 100%)`;
}

/* -------------------------------------------------------------------------- */
/* Shared Atmospheric Drawing Primitives                                      */
/* -------------------------------------------------------------------------- */

function drawStarsAndMilkyWay(
  buf: SceneBuffer,
  maxY: number,
  starAlpha: number,
  timeSec: number,
  withMilkyWay: boolean,
): void {
  if (starAlpha <= 0.03) return;
  const s = buf.sx;

  if (withMilkyWay) {
    for (let y = 0; y < maxY; y++) {
      const bandCenter = buf.w * 0.24 + y * 0.82 + Math.sin(y * 0.032) * buf.w * 0.04;
      for (let x = 0; x < buf.w; x++) {
        const dist = Math.abs(x - bandCenter) / (buf.w * 0.2);
        if (dist > 1) continue;
        const density = (1 - dist * dist) * starAlpha * 0.36;
        if (density > bayerAt(x, y)) {
          const n = hash2(x >> 1, y >> 1, 77);
          const col: RGB =
            n > 0.7 ? [178, 164, 245] : n > 0.4 ? [132, 160, 232] : [92, 118, 198];
          buf.blend(x, y, col, 0.34 + n * 0.24);
        }
      }
    }
  }

  const count = Math.floor((buf.w * maxY) / (buf.w >= 400 ? 420 : 280));
  for (let i = 0; i < count; i++) {
    const sx = Math.floor(hash2(i, 1, 31) * buf.w);
    const sy = Math.floor(hash2(i, 2, 31) * maxY);
    const phase = hash2(i, 3, 31) * Math.PI * 2;
    const twinkle = 0.55 + 0.45 * Math.sin(timeSec * (1.5 + hash2(i, 4, 31) * 2.4) + phase);
    const a = starAlpha * twinkle;
    if (a < 0.14) continue;
    const tint = hash2(i, 5, 31);
    const col: RGB =
      tint > 0.82 ? [255, 240, 200] : tint > 0.55 ? [196, 224, 255] : [255, 255, 255];
    buf.blend(sx, sy, col, a);
    if (i % 15 === 0 && a > 0.62 && buf.w >= 260) {
      buf.blend(sx - 1, sy, col, a * 0.52);
      buf.blend(sx + 1, sy, col, a * 0.52);
      buf.blend(sx, sy - 1, col, a * 0.52);
      buf.blend(sx, sy + 1, col, a * 0.52);
    }
  }

  // Occasional shooting star arc
  const cycle = timeSec % 9.5;
  if (starAlpha > 0.55 && cycle > 1.2 && cycle < 2.2) {
    const p = cycle - 1.2;
    const hx = buf.w * 0.82 - p * 120 * s;
    const hy = buf.h * 0.08 + p * 42 * s;
    const len = Math.round(28 * s);
    for (let k = 0; k < len; k++) {
      const f = 1 - k / len;
      buf.blend(hx + k, hy - k * 0.35, k < 4 ? [255, 255, 242] : [164, 204, 255], f * starAlpha * 0.9);
    }
  }
}

function drawCelestial(
  buf: SceneBuffer,
  d: DiurnalState,
  horizonY: number,
  timeSec: number,
  sunXOverride?: number,
): { cx: number; cy: number; isSun: boolean } {
  const s = buf.sx;
  const rx = Math.max(5, Math.round(14 * s));

  if (d.isDay || (d.hour > 4.9 && d.hour < 5.4) || (d.hour > 19.0 && d.hour < 19.6)) {
    const p = clamp((d.hour - 5.0) / 14.4, 0, 1);
    const cx = sunXOverride !== undefined ? sunXOverride : buf.w * (0.14 + p * 0.72);
    const cy = horizonY - Math.sin(p * Math.PI) * (horizonY * 0.62) - Math.round(4 * s);

    // Bayer dithered atmospheric solar halo
    buf.ditherHalo(cx, cy, rx * 3.8, rx * 3.8, d.sunTint, d.isHeavyCloud ? 0.25 : 0.72);

    // Diagonal golden-hour god rays sweeping gently
    if (d.sunHeight < 0.58 && !d.isHeavyCloud) {
      const rayStrength = (1 - d.sunHeight / 0.58) * 0.22;
      for (let i = 0; i < 4; i++) {
        const ang = 0.25 + i * 0.14 + Math.sin(timeSec * 0.25 + i) * 0.02;
        const dx = cx > buf.w * 0.5 ? -Math.cos(ang) : Math.cos(ang);
        const dy = Math.sin(ang);
        const len = buf.w * 0.45;
        for (let step = 12; step < len; step += 2) {
          const px = cx + dx * step;
          const py = cy + dy * step;
          if (py > horizonY + 12 * s) break;
          const half = Math.max(1, Math.round((step / len) * 14 * s));
          const fade = (1 - step / len) * rayStrength;
          for (let oy = -half; oy <= half; oy++) {
            if (fade > bayerAt(px | 0, (py + oy) | 0)) {
              buf.blend(px, py + oy, d.sunTint, fade * 0.85);
            }
          }
        }
      }
    }

    const outer = mixRgb(d.sunTint, [255, 168, 72], 1 - d.sunHeight * 0.85);
    const mid = mixRgb(d.sunTint, [255, 224, 130], 0.55);
    const core: RGB = [255, 252, 236];
    buf.circle(cx, cy, rx, outer);
    buf.circle(cx, cy, rx * 0.78, mid);
    buf.circle(cx - rx * 0.16, cy - rx * 0.16, rx * 0.46, core);
    return { cx, cy, isSun: true };
  }

  // Night crescent/gibbous moon with craters & earthshine
  const nightP = clamp((d.hour >= 19.0 ? d.hour - 19.0 : d.hour + 5.0) / 10.4, 0, 1);
  const cx = sunXOverride !== undefined ? sunXOverride : buf.w * (0.2 + nightP * 0.62);
  const cy = horizonY - Math.sin(nightP * Math.PI) * (horizonY * 0.56) - Math.round(12 * s);

  buf.ditherHalo(cx, cy, rx * 3.1, rx * 3.1, [190, 214, 255], d.isHeavyCloud ? 0.16 : 0.52);

  const moonLit: RGB = [246, 249, 255];
  const moonMid: RGB = [204, 218, 244];
  const crater: RGB = [156, 174, 208];
  const shadow: RGB = mixRgb(d.sky[1], [18, 26, 56], 0.76);
  const scx = cx + rx * 0.52;
  const scy = cy - rx * 0.14;
  const sr = rx * 0.86;
  const r2 = rx * rx;

  for (let py = Math.max(0, Math.floor(cy - rx)); py <= Math.min(horizonY - 1, Math.ceil(cy + rx)); py++) {
    const dy = py - cy;
    for (let px = Math.max(0, Math.floor(cx - rx)); px <= Math.min(buf.w - 1, Math.ceil(cx + rx)); px++) {
      const dx = px - cx;
      const dist2 = dx * dx + dy * dy;
      if (dist2 > r2) continue;
      const sDist = Math.hypot(px - scx, py - scy);
      if (sDist < sr * 0.94) {
        buf.set(px, py, shadow);
      } else {
        const edge = Math.sqrt(dist2) / rx;
        let col = edge > 0.74 ? ditherPick(moonLit, moonMid, (edge - 0.74) * 3.2, px, py) : moonLit;
        const c1 = Math.hypot(dx + rx * 0.34, dy + rx * 0.18) < rx * 0.2;
        const c2 = Math.hypot(dx - rx * 0.08, dy + rx * 0.36) < rx * 0.16;
        const c3 = Math.hypot(dx + rx * 0.2, dy - rx * 0.32) < rx * 0.15;
        if (c1 || c2 || c3) col = mixRgb(col, crater, 0.7);
        if (sDist < sr * 1.08) {
          col = ditherPick(col, shadow, (1 - (sDist - sr * 0.94) / (sr * 0.14)) * 0.75, px, py);
        }
        buf.set(px, py, col);
      }
    }
  }
  return { cx, cy, isSun: false };
}

function drawVolumetricCloud(
  buf: SceneBuffer,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number,
  topCol: RGB,
  midCol: RGB,
  shadeCol: RGB,
  alpha = 0.9,
): void {
  const puffs = [
    { ox: -0.46, oy: 0.14, rx: 0.4, ry: 0.32 },
    { ox: -0.18, oy: -0.2, rx: 0.42, ry: 0.46 },
    { ox: 0.14, oy: -0.1, rx: 0.46, ry: 0.42 },
    { ox: 0.44, oy: 0.14, rx: 0.38, ry: 0.3 },
    { ox: 0, oy: 0.18, rx: 0.56, ry: 0.28 },
  ];
  for (const p of puffs) {
    const px = cx + p.ox * scaleX;
    const py = cy + p.oy * scaleY;
    const rx = p.rx * scaleX;
    const ry = p.ry * scaleY;
    const x0 = Math.max(0, Math.floor(px - rx));
    const x1 = Math.min(buf.w - 1, Math.ceil(px + rx));
    const y0 = Math.max(0, Math.floor(py - ry));
    const y1 = Math.min(buf.h - 1, Math.ceil(py + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - (cy - scaleY * 0.55)) / Math.max(1, scaleY * 1.05);
      const dy = (y - py) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - px) / rx;
        if (dx * dx + dy * dy <= 1) {
          const col =
            ny < 0.36
              ? ditherPick(topCol, midCol, (ny - 0.1) * 2.2, x, y)
              : ditherPick(midCol, shadeCol, (ny - 0.42) * 2.5, x, y);
          buf.blend(x, y, col, alpha);
        }
      }
    }
  }
}

function drawClouds(
  buf: SceneBuffer,
  d: DiurnalState,
  maxY: number,
  timeSec: number,
): void {
  const s = buf.sx;
  const heavy = d.isHeavyCloud;
  const topBase: RGB = heavy ? [164, 178, 200] : [255, 250, 244];
  const midBase: RGB = heavy ? [114, 128, 156] : [234, 240, 250];
  const shadeBase: RGB = heavy ? [70, 84, 112] : [182, 196, 226];
  const topCol = mixRgb(topBase, d.sunTint, d.dayFactor * 0.22 + 0.08);
  const midCol = mixRgb(midBase, d.sky[2], 0.3 + d.ambientStrength * 0.3);
  const shadeCol = mixRgb(shadeBase, d.sky[1], 0.42 + d.ambientStrength * 0.4);

  const specs = heavy
    ? [
        { bx: 60, y: 0.2, sx: 88, sy: 28, spd: 3.4 },
        { bx: 210, y: 0.16, sx: 112, sy: 34, spd: 2.6 },
        { bx: 365, y: 0.24, sx: 96, sy: 28, spd: 3.0 },
        { bx: 145, y: 0.36, sx: 86, sy: 22, spd: 2.1 },
        { bx: 340, y: 0.4, sx: 78, sy: 20, spd: 1.9 },
      ]
    : [
        { bx: 78, y: 0.26, sx: 68, sy: 22, spd: 2.5 },
        { bx: 245, y: 0.18, sx: 86, sy: 24, spd: 1.9 },
        { bx: 392, y: 0.34, sx: 62, sy: 18, spd: 1.6 },
        { bx: 158, y: 0.46, sx: 48, sy: 14, spd: 1.3 },
      ];

  for (const sp of specs) {
    const cx = (((sp.bx + timeSec * sp.spd) % (VW + 180)) - 90) * s;
    const cy = sp.y * maxY;
    drawVolumetricCloud(buf, cx, cy, sp.sx * s, sp.sy * s, topCol, midCol, shadeCol, heavy ? 0.94 : 0.86);
  }
}

function drawPineTree(
  buf: SceneBuffer,
  cx: number,
  baseY: number,
  height: number,
  litCol: RGB,
  midCol: RGB,
  darkCol: RGB,
  snowy: boolean,
  snowCol: RGB,
  sunRight: boolean,
  swayPx = 0,
): void {
  const h = Math.max(12, Math.round(height));
  const tiers = Math.max(3, Math.min(6, Math.floor(h / 10)));
  const trunkW = Math.max(2, Math.round(h * 0.08));
  const trunkH = Math.max(3, Math.round(h * 0.16));
  buf.rect(
    Math.round(cx - trunkW * 0.5),
    baseY - trunkH,
    trunkW,
    trunkH + 2,
    [54, 34, 24],
  );

  // Distinct stepped conifer boughs with scalloped overhangs (no flat cone!)
  const foliageH = h - trunkH * 0.65;
  for (let t = 0; t < tiers; t++) {
    const tf = t / tiers;
    const nextTf = (t + 1) / tiers;
    const tierTop = baseY - h + tf * foliageH * 0.82;
    const tierH = Math.max(4, Math.round(foliageH * (0.28 + (nextTf - tf) * 0.35)));
    const maxHalfW = Math.max(2, Math.round(h * (0.09 + tf * 0.21)));
    const minHalfW = t === 0 ? 0 : Math.max(1, Math.round(maxHalfW * 0.32));
    const tierSway = swayPx * (1 - tf);

    for (let dy = 0; dy < tierH; dy++) {
      const py = Math.round(tierTop + dy);
      const frac = dy / Math.max(1, tierH - 1);
      // Slight concave curve near branch bottom gives authentic drooping pine boughs
      const baseHalf = minHalfW + (maxHalfW - minHalfW) * Math.pow(frac, 0.86);
      const notch = dy === tierH - 1 ? 1 : 0;
      const halfW = Math.max(1, Math.round(baseHalf));

      for (let dx = -halfW; dx <= halfW; dx++) {
        // Scalloped ragged bottom bough tips
        if (notch && Math.abs(dx) > 1 && ((dx + t * 3) & 1) === 0) continue;
        const px = Math.round(cx + dx + tierSway);
        const onLit = sunRight ? dx > -0.5 : dx < 0.5;
        let col: RGB;
        if (frac > 0.84) {
          col = darkCol;
        } else if (onLit) {
          col = Math.abs(dx) > halfW * 0.42 || frac < 0.32 ? litCol : midCol;
        } else {
          col = Math.abs(dx) > halfW * 0.3 || frac > 0.62 ? darkCol : midCol;
        }
        if (snowy && frac < 0.44 && Math.abs(dx) <= halfW - 0.5) {
          col = ditherPick(col, snowCol, onLit ? 0.92 : 0.65, px, py);
        }
        buf.set(px, py, col);
      }
    }
  }
}

function drawLayeredCanopyTree(
  buf: SceneBuffer,
  cx: number,
  baseY: number,
  scale: number,
  trunkDark: RGB,
  trunkLight: RGB,
  leafDeep: RGB,
  leafDark: RGB,
  leafMid: RGB,
  leafLight: RGB,
  leafRim: RGB,
  seed: number,
  swayPx: number,
): void {
  const s = scale;
  // Slightly curved tapered trunk (never a straight MS-Paint rectangle!)
  const trunkH = 38 * s;
  for (let i = 0; i <= trunkH; i++) {
    const t = i / trunkH;
    const tx = cx + Math.sin(t * 2.1 + seed) * 2.5 * s + swayPx * t * 0.2;
    const ty = baseY - i;
    const w = lerp(5.8 * s, 2.2 * s, t);
    const half = Math.max(1, Math.round(w));
    for (let dx = -half; dx <= half; dx++) {
      buf.set(tx + dx, ty, dx > half * 0.2 ? trunkLight : trunkDark);
    }
  }
  // Visible roots flaring into soil
  buf.blendLine(cx - 2 * s, baseY - 3 * s, cx - 10 * s, baseY + 1 * s, trunkDark, 0.9);
  buf.blendLine(cx + 2 * s, baseY - 3 * s, cx + 11 * s, baseY + 1 * s, trunkDark, 0.9);

  // Branch forks inside canopy
  const topX = cx + Math.sin(2.1 + seed) * 2.5 * s + swayPx * 0.2;
  const topY = baseY - trunkH;
  buf.line(topX, topY + 6 * s, topX - 18 * s, topY - 8 * s, trunkDark, Math.max(1, Math.round(2 * s)));
  buf.line(topX, topY + 5 * s, topX + 19 * s, topY - 9 * s, trunkDark, Math.max(1, Math.round(2 * s)));

  // Layered painterly foliage clusters
  const domes = [
    { ox: -22, oy: -4, rx: 16, ry: 12 },
    { ox: 20, oy: -6, rx: 17, ry: 12 },
    { ox: -14, oy: -18, rx: 18, ry: 14 },
    { ox: 12, oy: -20, rx: 19, ry: 14 },
    { ox: 0, oy: -26, rx: 21, ry: 15 },
    { ox: 0, oy: -10, rx: 24, ry: 13 },
  ];
  // Deep shadow under-canopy
  for (const d of domes) {
    buf.ellipse(topX + d.ox * s + swayPx * 0.65, topY + (d.oy + 4) * s, d.rx * s, d.ry * s, leafDeep);
  }
  // Mid leaf tufts with organic stippled rim lighting
  for (let i = 0; i < domes.length; i++) {
    const d = domes[i];
    const dcx = topX + d.ox * s + swayPx;
    const dcy = topY + d.oy * s;
    const rx = d.rx * s;
    const ry = d.ry * s;
    const x0 = Math.max(0, Math.floor(dcx - rx));
    const x1 = Math.min(buf.w - 1, Math.ceil(dcx + rx));
    const y0 = Math.max(0, Math.floor(dcy - ry));
    const y1 = Math.min(buf.h - 1, Math.ceil(dcy + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - dcy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - dcx) / rx;
        const dist = nx * nx + ny * ny;
        if (dist > 1) continue;
        const n = hash2(x >> 1, y >> 1, seed * 17 + i * 7);
        if (dist > 0.78 && n < 0.34) continue;
        let col: RGB;
        if (ny < -0.52 && n > 0.62) col = leafRim;
        else if (ny < -0.14) col = ditherPick(leafMid, leafLight, (-ny - 0.14) * 1.45, x, y);
        else if (ny < 0.34) col = ditherPick(leafDark, leafMid, (0.34 - ny) * 1.85, x, y);
        else col = ditherPick(leafDeep, leafDark, (1 - ny) * 1.2, x, y);
        buf.set(x, y, col);
      }
    }
  }
}

function drawAlpineMountains(
  buf: SceneBuffer,
  d: DiurnalState,
  horizonY: number,
  leftHeightFrac: number,
  rightHeightFrac: number,
  seed: number,
): void {
  const sunRight = d.isDay ? d.sunXNorm > 0 : true;
  const farLit = mixRgb(d.sky[3], [218, 226, 246], 0.38);
  const farShade = mixRgb(d.sky[1], [54, 70, 114], 0.56);
  const snowLit = mixRgb([250, 253, 255], d.sunTint, d.dayFactor * 0.22 + 0.16);
  const snowShade = mixRgb([166, 188, 228], d.ambientTint, d.ambientStrength * 0.52);

  // Far atmospheric ridge
  for (let x = 0; x < buf.w; x++) {
    const xn = x / buf.w;
    const hVal =
      0.22 +
      Math.abs(Math.sin(xn * Math.PI * 3.1 + seed)) * 0.48 +
      Math.sin(xn * Math.PI * 9.5 + seed * 1.4) * 0.08 +
      Math.sin(xn * Math.PI * 21 + seed * 0.7) * 0.03;
    const prevH =
      0.22 +
      Math.abs(Math.sin((xn - 0.004) * Math.PI * 3.1 + seed)) * 0.48 +
      Math.sin((xn - 0.004) * Math.PI * 9.5 + seed * 1.4) * 0.08;
    const peakY = Math.round(horizonY - hVal * 0.27 * buf.h);
    const lit = hVal < prevH === sunRight;
    for (let y = peakY; y < horizonY; y++) {
      const depth = (y - peakY) / Math.max(1, horizonY - peakY);
      const isSnow = depth < (d.snowy ? 0.58 : 0.24) && hVal > 0.46;
      let col = isSnow
        ? lit
          ? ditherPick(snowLit, farLit, depth * 1.6, x, y)
          : ditherPick(snowShade, farShade, depth * 1.5, x, y)
        : lit
          ? ditherPick(farLit, farShade, depth * 0.55, x, y)
          : farShade;
      if (depth > 0.62) {
        col = ditherPick(col, d.mistCol, (depth - 0.62) * 1.85, x, y);
      }
      buf.set(x, y, col);
    }
  }

  // Hero midground sculpted alpine massif with organic curving ridge seams & snow fingers
  const rockLit = shade(mixRgb([124, 138, 162], d.sunTint, 0.24), d, 0.58);
  const rockDark = shade([52, 68, 98], d, 0.66);

  const peaks = [
    { cx: 0.2, span: 2.85, h: leftHeightFrac },
    { cx: 0.79, span: 2.7, h: rightHeightFrac },
    { cx: 0.49, span: 3.6, h: Math.min(leftHeightFrac, rightHeightFrac) * 0.72 },
  ];

  for (let x = 0; x < buf.w; x++) {
    const xn = x / buf.w;
    let bestIdx = 0;
    let hVal = -1;
    for (let i = 0; i < peaks.length; i++) {
      const pk = peaks[i];
      const base = Math.max(0, 1 - Math.abs(xn - pk.cx) * pk.span) * pk.h;
      const crag =
        Math.sin(xn * 29 + seed + i) * 0.024 +
        Math.sin(xn * 63 + seed * 2) * 0.011;
      const v = base + (base > 0.02 ? crag : 0);
      if (v > hVal) {
        hVal = v;
        bestIdx = i;
      }
    }
    if (hVal <= 0.02) continue;
    const pk = peaks[bestIdx];
    const peakY = Math.round(horizonY - hVal * 0.34 * buf.h);
    const totalH = Math.max(1, horizonY - peakY);
    for (let y = peakY; y < horizonY; y++) {
      const depth = (y - peakY) / totalH;
      // Organic curving ridge seam instead of a razor-straight vertical crease!
      const ridgeWobble =
        Math.sin(depth * 5.8 + seed + bestIdx * 1.7) * 0.032 +
        Math.sin(depth * 13.0 + bestIdx) * 0.012;
      const isLeftFace = xn < pk.cx + ridgeWobble;
      const lit = isLeftFace !== sunRight;
      // Jagged snowline fingers extending down rocky gullies
      const gully = Math.sin(xn * 46 + depth * 6 + bestIdx) * 0.09;
      const snowLine = (d.snowy ? 0.68 : 0.36) + gully;
      let col: RGB;
      if (depth < snowLine && hVal > 0.3) {
        col = lit ? snowLit : snowShade;
        if (depth > snowLine - 0.11) {
          col = ditherPick(col, lit ? rockLit : rockDark, (depth - (snowLine - 0.11)) * 9, x, y);
        }
      } else {
        const strata = Math.sin(depth * 18 + xn * 22) * 0.14;
        col = lit
          ? ditherPick(rockLit, rockDark, clamp(depth * 0.48 + strata, 0, 1), x, y)
          : ditherPick(rockDark, mixRgb(rockDark, d.ambientTint, 0.25), clamp(strata + 0.2, 0, 1), x, y);
      }
      if (depth > 0.72) {
        col = ditherPick(col, d.mistCol, (depth - 0.72) * 2.6, x, y);
      }
      buf.set(x, y, col);
    }
  }
}

function drawBirds(buf: SceneBuffer, d: DiurnalState, timeSec: number, count: number): void {
  if (d.ambientStrength > 0.55 || d.isHeavyCloud) return;
  const s = buf.sx;
  const col: RGB = mixRgb([44, 56, 82], d.sky[0], 0.25);
  for (let i = 0; i < count; i++) {
    const bx = (((i * 112 + timeSec * (12 + i * 2.4) + 30) % (VW + 60)) - 30) * s;
    const by = (46 + (i % 3) * 18 + Math.sin(timeSec * 2.1 + i * 1.6) * 4) * s;
    const wing = Math.sin(timeSec * 7.2 + i * 2.1) > 0 ? -1 : 1;
    const u = Math.max(1, Math.round(s));
    buf.rect(bx, by, u, u, col);
    buf.rect(bx - u * 2, by + wing * u, u * 2, u, col);
    buf.rect(bx + u, by + wing * u, u * 2, u, col);
  }
}

function drawFireflies(
  buf: SceneBuffer,
  glow: number,
  timeSec: number,
  count: number,
  yMinFrac: number,
  yMaxFrac: number,
  seed: number,
): void {
  if (glow <= 0.14) return;
  const s = buf.sx;
  for (let i = 0; i < count; i++) {
    const bx = (0.06 + hash2(i, 1, seed) * 0.88) * buf.w;
    const by = (yMinFrac + hash2(i, 2, seed) * (yMaxFrac - yMinFrac)) * buf.h;
    const px = bx + Math.sin(timeSec * (0.7 + (i % 5) * 0.18) + i * 2.2) * 14 * s;
    const py = by + Math.cos(timeSec * (0.9 + (i % 3) * 0.25) + i * 1.7) * 8 * s;
    const pulse = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(timeSec * (1.9 + (i % 4) * 0.4) + i * 3.1)), 2);
    const a = glow * pulse;
    if (a < 0.14) continue;
    buf.ditherHalo(px, py, Math.max(3, 5 * s), Math.max(3, 5 * s), [255, 212, 92], a * 0.7);
    buf.circle(px, py, Math.max(0.8, 1.1 * s), [255, 250, 186]);
  }
}

function drawWeatherParticles(
  buf: SceneBuffer,
  weather: PixelWeatherKind,
  timeSec: number,
  waterY?: number,
): void {
  const s = buf.sx;
  if (weather === "rain" || weather === "storm") {
    const count = weather === "storm" ? 185 : 108;
    const slant = weather === "storm" ? 0.34 : 0.16;
    const speed = weather === "storm" ? 245 : 170;
    const dropCol: RGB = weather === "storm" ? [174, 202, 236] : [192, 220, 250];
    for (let i = 0; i < count; i++) {
      const seedX = hash2(i, 11, 55) * (buf.w + 60) - 30;
      const seedY = hash2(i, 22, 55) * buf.h;
      const spdVar = 0.8 + hash2(i, 33, 55) * 0.45;
      const py = (seedY + timeSec * speed * spdVar * s) % (buf.h + 24) - 12;
      const px = (((seedX - py * slant) % (buf.w + 30)) + buf.w + 30) % (buf.w + 30) - 15;
      const len = Math.max(4, Math.round((weather === "storm" ? 11 : 7) * s * spdVar));
      buf.blendLine(px, py, px - len * slant, py + len, dropCol, 0.42 + (i % 3) * 0.14);
    }
    if (waterY !== undefined) {
      const rips = weather === "storm" ? 20 : 12;
      for (let i = 0; i < rips; i++) {
        const cycle = (timeSec * 1.5 + hash2(i, 7, 99) * 5) % 1;
        const rx = (0.06 + hash2(i, 8, 99) * 0.88) * buf.w;
        const ry = waterY + (0.08 + hash2(i, 9, 99) * 0.78) * (buf.h - waterY);
        const radX = Math.max(2, Math.round((2 + cycle * 11) * s));
        const alpha = (1 - cycle) * 0.52;
        if (alpha > 0.08) {
          for (let dx = -radX; dx <= radX; dx++) {
            if (Math.abs(dx) >= radX - 1 || dx % 3 === 0) {
              buf.blend(rx + dx, ry, [215, 236, 255], alpha);
            }
          }
        }
      }
    }
  } else if (weather === "snow") {
    const count = 130;
    for (let i = 0; i < count; i++) {
      const bx = hash2(i, 1, 88) * buf.w;
      const by = hash2(i, 2, 88) * buf.h;
      const spd = 16 + hash2(i, 3, 88) * 20;
      const sway = Math.sin(timeSec * (1.2 + (i % 4) * 0.3) + i) * 9 * s;
      const px = (((bx + sway) % buf.w) + buf.w) % buf.w;
      const py = (by + timeSec * spd * s) % buf.h;
      const big = i % 5 === 0 && buf.w >= 260;
      buf.blend(px, py, big ? [255, 255, 255] : [224, 240, 255], big ? 0.96 : 0.8);
      if (big) {
        buf.blend(px + 1, py, [255, 255, 255], 0.88);
        buf.blend(px, py + 1, [224, 240, 255], 0.88);
      }
    }
  } else if (weather === "sakura") {
    const count = 64;
    const petalPalette: readonly RGB[] = [
      [255, 198, 222],
      [255, 228, 240],
      [244, 152, 188],
    ];
    for (let i = 0; i < count; i++) {
      const bx = hash2(i, 1, 404) * buf.w;
      const by = hash2(i, 2, 404) * buf.h;
      const spdY = 18 + hash2(i, 3, 404) * 16;
      const spdX = 22 + hash2(i, 4, 404) * 14;
      const py = (by + timeSec * spdY * s) % buf.h;
      const px = (bx + timeSec * spdX * s + Math.sin(timeSec * 2.1 + i) * 12 * s) % buf.w;
      const col = petalPalette[i % petalPalette.length];
      buf.rect(px, py, Math.max(1, Math.round(2 * s)), Math.max(1, Math.round(1.5 * s)), col);
      if (i % 3 === 0) buf.blend(px + 1, py + 1, [255, 244, 248], 0.72);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 1: Meadow (Alpine Valley Stream, Footbridge & Wildflower Hills)      */
/* -------------------------------------------------------------------------- */

function renderMeadowScene(
  buf: SceneBuffer,
  d: DiurnalState,
  weather: PixelWeatherKind,
  timeSec: number,
  lightningFlash: number,
): void {
  const s = buf.sx;
  const horizonY = Math.round(buf.h * 0.52);

  // Sky & atmosphere
  buf.skyGradient(horizonY + Math.round(10 * s), d.sky);
  drawStarsAndMilkyWay(buf, horizonY - Math.round(16 * s), d.starAlpha, timeSec, true);
  const cel = drawCelestial(buf, d, horizonY - Math.round(4 * s), timeSec);
  drawClouds(buf, d, horizonY, timeSec);

  if (weather === "storm" && lightningFlash > 0.3) {
    let lx = buf.w * 0.34;
    let ly = buf.h * 0.06;
    for (let i = 0; i < 8; i++) {
      const nx = lx + (hash2(i, Math.floor(timeSec * 4), 22) - 0.5) * 26 * s;
      const ny = ly + 17 * s;
      buf.line(lx, ly, nx, ny, [242, 248, 255], Math.max(1, Math.round(1.8 * s)));
      lx = nx;
      ly = ny;
    }
  }

  // 3-layer snow-capped alpine mountains
  drawAlpineMountains(buf, d, horizonY, 1.0, 0.92, 1.4);

  // Distant pine forest silhouette emerging from valley mist
  const pineLit = shade(d.snowy ? [70, 114, 110] : [58, 124, 78], d, 0.68);
  const pineMid = shade(d.snowy ? [44, 78, 80] : [36, 86, 58], d, 0.72);
  const pineDark = shade([18, 46, 36], d, 0.76);
  const snowCap = shade([238, 246, 255], d, 0.38);
  const sunRight = d.isDay ? d.sunXNorm > 0 : true;

  const valleyXNorm = 0.54;
  const valleyX = Math.round(buf.w * valleyXNorm);

  // Soft forest foothill ground strip anchoring pine trunks cleanly (no floating trees!)
  const footholdCol = shade(d.snowy ? [178, 198, 222] : [48, 86, 56], d, 0.76);
  const footholdRim = shade(d.snowy ? [214, 228, 244] : [76, 118, 72], d, 0.7);
  for (let x = 0; x < buf.w; x++) {
    const mound = Math.round((Math.sin(x * 0.028) * 3.5 + Math.cos(x * 0.07) * 1.5) * s);
    const y0 = horizonY - Math.round(4 * s) + mound;
    buf.rect(x, y0, 1, Math.round(32 * s), footholdCol);
    buf.rect(x, y0, 1, Math.round(2 * s), footholdRim);
  }

  for (let i = 0; i < 32; i++) {
    let px = Math.round((i * 15.6 + (hash2(i, 5, 19) - 0.5) * 6) * s);
    // Keep a natural misty valley opening for the headwaters between the distant pines
    if (Math.abs(px - valleyX) < Math.round(9 * s)) {
      px = valleyX + (px < valleyX ? -Math.round(10 * s) : Math.round(10 * s));
    }
    const ph = (20 + (i % 4) * 8) * s;
    const baseY = horizonY + Math.round((6 + Math.sin(i * 0.85) * 2.5) * s);
    drawPineTree(buf, px, baseY, ph, pineLit, pineMid, pineDark, d.snowy, snowCap, sunRight);
  }
  // Gentle atmospheric mist veil rising over the mountain bases behind the treeline
  for (let y = horizonY - Math.round(14 * s); y < horizonY - Math.round(1 * s); y++) {
    const t = (y - (horizonY - 14 * s)) / Math.max(1, 13 * s);
    buf.blendRect(0, y, buf.w, 1, d.mistCol, clamp(t, 0, 1) * 0.28);
  }

  // Rolling painterly sage/olive hills (never neon green!) with a subtle valley saddle for the stream
  const grassBright = shade(d.snowy ? [232, 240, 250] : [132, 166, 98], d, 0.62);
  const grassMid = shade(d.snowy ? [188, 206, 226] : [88, 128, 76], d, 0.68);
  const grassDeep = shade(d.snowy ? [138, 162, 194] : [48, 86, 56], d, 0.76);
  const flowerCols: readonly RGB[] = d.sakuraTint
    ? [[255, 202, 226], [255, 244, 248], [244, 152, 188]]
    : [[255, 246, 202], [250, 206, 218], [255, 224, 128], [202, 222, 255]];

  const hillTop = (x: number): number => {
    const xn = x / buf.w;
    const base =
      horizonY + (Math.sin(xn * Math.PI * 2.1 + 0.6) * 11 + Math.cos(xn * Math.PI * 4.4) * 4 + 12) * s;
    const dx = (xn - valleyXNorm) / 0.11;
    const valleyDip = Math.exp(-dx * dx) * 4.2 * s;
    return base + valleyDip;
  };

  for (let x = 0; x < buf.w; x++) {
    const topY = Math.round(hillTop(x));
    for (let y = topY; y < buf.h; y++) {
      const depth = (y - topY) / Math.max(1, buf.h - topY);
      const tex = Math.sin(x * 0.05 + y * 0.14) * 0.08;
      const tone = clamp(depth * 0.85 + tex, 0, 1);
      const col =
        tone < 0.42
          ? ditherPick(grassBright, grassMid, tone / 0.42, x, y)
          : ditherPick(grassMid, grassDeep, (tone - 0.42) / 0.58, x, y);
      buf.set(x, y, col);
      // Scattered wildflower meadow flecks
      if (!d.snowy && depth > 0.14 && depth < 0.92 && hash2(x >> 1, y >> 1, 311) > 0.985) {
        buf.set(x, y, shade(flowerCols[(x + y) % flowerCols.length], d, 0.45));
      }
    }
  }

  // Serpentine reflective alpine stream emerging smoothly from the valley saddle to the foreground
  const streamTop = Math.round(hillTop(valleyX)) - Math.round(1 * s);
  const streamCenter = (y: number): number => {
    const t = clamp((y - streamTop) / Math.max(1, buf.h - streamTop), 0, 1);
    return buf.w * (valleyXNorm + Math.sin(t * 4.8) * 0.11 * Math.pow(t, 0.65) - t * 0.08);
  };
  const streamHalfW = (y: number): number => {
    const t = clamp((y - streamTop) / Math.max(1, buf.h - streamTop), 0, 1);
    return (1.8 + Math.pow(t, 1.55) * 66) * s;
  };

  // Distant headwater ribbon fading softly into the valley mist between the flanking pines
  const upperTop = Math.max(0, horizonY + Math.round(1 * s));
  const waterTint = shade([34, 96, 146], d, 0.72);
  const waterDeep = shade([22, 62, 106], d, 0.76);
  const bankFoam = shade([228, 240, 248], d, 0.45);
  const bankSoilLit = shade(d.snowy ? [168, 186, 208] : [132, 102, 76], d, 0.68);
  const bankSoilDark = shade(d.snowy ? [116, 134, 158] : [76, 56, 40], d, 0.76);
  const pebbleLit = shade(d.snowy ? [206, 218, 232] : [148, 136, 122], d, 0.62);
  const pebbleDark = shade(d.snowy ? [112, 128, 152] : [86, 76, 66], d, 0.72);
  const bankGrassLit = shade(d.snowy ? [220, 232, 246] : [104, 148, 78], d, 0.64);
  const bankGrassDark = shade(d.snowy ? [136, 160, 188] : [42, 78, 48], d, 0.76);

  for (let y = upperTop; y <= streamTop + Math.round(1 * s); y++) {
    const ut = (y - upperTop) / Math.max(1, streamTop - upperTop);
    const ucx = valleyX + Math.sin((1 - ut) * 2.1) * 1.6 * s;
    const uhw = (0.7 + ut * 1.2) * s;
    const mirrorY = clamp(horizonY - Math.round(ut * 3 * s), 0, horizonY - 1);
    const ux0 = Math.max(0, Math.floor(ucx - uhw));
    const ux1 = Math.min(buf.w - 1, Math.ceil(ucx + uhw));
    for (let x = ux0; x <= ux1; x++) {
      const src = buf.get(x, mirrorY);
      const col = mixRgb(mixRgb(src, waterTint, 0.34), d.mistCol, (1 - ut) * 0.68);
      buf.blend(x, y, col, 0.35 + ut * 0.58);
    }
  }

  for (let y = streamTop; y < buf.h; y++) {
    const t = (y - streamTop) / Math.max(1, buf.h - streamTop);
    const center = streamCenter(y);
    const halfW = streamHalfW(y);
    const mirrorY = clamp(horizonY - Math.round((y - streamTop) * 0.72), 0, horizonY - 1);
    const ripple = Math.round(Math.sin(y * 0.45 + timeSec * 2.8) * (1 + t * 2) * s);
    const bankW = (1.6 + t * 4.4) * s;
    const jitterL = (Math.sin(y * 0.31 + 0.7) * 1.4 + Math.cos(y * 0.73) * 0.6) * t * s;
    const jitterR = (Math.sin(y * 0.29 + 2.4) * 1.4 + Math.cos(y * 0.67 + 1.1) * 0.6) * t * s;
    const x0 = Math.max(0, Math.floor(center - halfW + jitterL));
    const x1 = Math.min(buf.w - 1, Math.ceil(center + halfW + jitterR));
    const outerL = Math.max(0, Math.floor(x0 - bankW));
    const outerR = Math.min(buf.w - 1, Math.ceil(x1 + bankW));

    // Organic earth/pebble embankment with cast shadow into the water edge
    for (let x = outerL; x < x0; x++) {
      const bt = (x - outerL) / Math.max(1, x0 - outerL);
      const pebble = hash2(x >> 1, y >> 1, 709);
      const col =
        pebble > 0.86 && t > 0.14
          ? bt > 0.55
            ? pebbleDark
            : pebbleLit
          : ditherPick(bankSoilLit, bankSoilDark, bt, x, y);
      buf.blend(x, y, col, clamp(0.45 + t * 0.5, 0, 0.94));
    }
    for (let x = x1 + 1; x <= outerR; x++) {
      const bt = (outerR - x) / Math.max(1, outerR - x1);
      const pebble = hash2(x >> 1, y >> 1, 719);
      const col =
        pebble > 0.86 && t > 0.14
          ? bt > 0.55
            ? pebbleDark
            : pebbleLit
          : ditherPick(bankSoilLit, bankSoilDark, bt, x, y);
      buf.blend(x, y, col, clamp(0.45 + t * 0.5, 0, 0.94));
    }

    const foamPx = Math.max(1, Math.round((0.8 + t * 1.1) * s));
    for (let x = x0; x <= x1; x++) {
      const edge = Math.min(x - x0, x1 - x);
      const src = buf.get(clamp(x + ripple, 0, buf.w - 1), mirrorY);
      const edgeDepth = clamp(edge / Math.max(1, (2.2 + t * 5.2) * s), 0, 1);
      let col = ditherPick(
        mixRgb(src, waterTint, 0.34 + t * 0.2),
        waterDeep,
        (1 - edgeDepth) * 0.38 + t * 0.12,
        x,
        y,
      );
      if (edge <= foamPx - 1) {
        const foamMask = 0.42 + 0.34 * Math.sin(y * 0.55 - timeSec * 2.2 + x * 0.22);
        col = mixRgb(mixRgb(col, bankSoilDark, 0.32), bankFoam, clamp(foamMask, 0.18, 0.72));
      } else if (edge <= foamPx + Math.round(1.5 * s)) {
        // Subtle bank shadow meeting water surface
        col = mixRgb(col, waterDeep, 0.28);
      }
      // Subtle horizontal flowing current glints (thin 1px dashes, no chunky blocks or stripes)
      const normX = (x - center) / Math.max(1, halfW);
      const rowStep = Math.max(2, Math.round((2.6 + t * 2.2) * s));
      const rowIdx = Math.floor((y - timeSec * (8 + t * 11) * s) / rowStep);
      const rowLocal = (((y - Math.round(timeSec * (8 + t * 11) * s)) % rowStep) + rowStep) % rowStep;
      const segLen = Math.max(4, Math.round((5 + t * 11) * s));
      const segId = Math.floor((x - center) / segLen);
      const glintSeed = hash2(segId, rowIdx, 521);
      if (
        edge > foamPx &&
        rowLocal === 0 &&
        Math.abs(normX) < 0.82 &&
        glintSeed > 0.89 &&
        (((x - Math.round(center)) % segLen) + segLen) % segLen <
          Math.max(2, Math.round(segLen * (0.4 + 0.35 * (glintSeed - 0.89) * 9)))
      ) {
        col = mixRgb(col, bankFoam, 0.28 + t * 0.14);
      }
      buf.set(x, y, col);
      // Soft atmospheric blend right at the distant valley emergence
      if (t < 0.08) {
        buf.blend(x, y, d.mistCol, (1 - t / 0.08) * 0.36);
      }
      // Shimmering horizontal sun/moon sparkle ripples (organic dashes, never diagonal bars)
      if (!d.isHeavyCloud && Math.abs(x - cel.cx) < (14 + t * 26) * s) {
        const spDist = Math.abs(x - cel.cx) / Math.max(1, (14 + t * 26) * s);
        const spRow = Math.floor(y / Math.max(1, Math.round(1.4 * s)));
        const spWave =
          Math.sin(y * 0.92 + timeSec * 3.4) * 0.5 +
          Math.sin(y * 0.37 - timeSec * 2.1) * 0.5;
        const spDash = hash2(Math.floor((x + Math.sin(y * 0.4 + timeSec) * 4) / Math.max(2, 4 * s)), spRow, 613);
        if (spWave > 0.42 && spDash > 0.48 + spDist * 0.42) {
          buf.blend(x, y, cel.isSun ? d.sunTint : [220, 236, 255], 0.56 * (1 - spDist * 0.45));
        }
      }
    }
  }

  // Arched wooden footbridge vertical anchor (shared so bank tufts clear the stone abutments)
  const brY = Math.round(buf.h * 0.74);

  // Organic multi-blade grass tufts, pebbles, and tiny wildflowers overhanging the riverbanks
  for (let i = 0; i < 42; i++) {
    const t = 0.08 + Math.pow(hash2(i, 1, 809), 0.78) * 0.9;
    const gy = Math.round(streamTop + t * (buf.h - 1 - streamTop));
    if (Math.abs(gy - brY) < Math.round(9 * s)) continue;
    const side = i % 2 === 0 ? -1 : 1;
    const halfW = streamHalfW(gy);
    const gx = Math.round(
      streamCenter(gy) + side * (halfW + (1.4 + hash2(i, 2, 809) * 3.6) * (0.45 + t * 0.65) * s),
    );
    const baseH = Math.max(2, Math.round((1.8 + t * 3.4) * s));
    // Soft contact shadow at cluster base
    buf.blendRect(gx - Math.max(1, Math.round(1.5 * s)), gy, Math.max(3, Math.round(3.6 * s)), 1, bankGrassDark, 0.55);
    // 3 fanning tapered blades instead of blocky vertical bars
    buf.blendLine(gx, gy, gx - Math.round((1 + t * 1.6) * s), gy - Math.round(baseH * 0.85), bankGrassDark, 0.92);
    buf.blendLine(gx, gy, gx + Math.round((0.6 + t * 1.1) * s), gy - baseH, bankGrassLit, 0.95);
    buf.blendLine(gx + Math.round(0.8 * s), gy, gx + Math.round((1.6 + t * 1.8) * s), gy - Math.round(baseH * 0.7), bankGrassDark, 0.86);
    if (!d.snowy && hash2(i, 3, 809) > 0.6) {
      const fCol = shade(flowerCols[i % flowerCols.length], d, 0.45);
      buf.rect(gx + Math.round(0.4 * s), gy - baseH - 1, Math.max(1, Math.round(1.3 * s)), Math.max(1, Math.round(1.3 * s)), fCol);
    } else if (hash2(i, 4, 809) > 0.66 && t > 0.2) {
      const px = gx - side * Math.max(1, Math.round((1.8 + t * 2.4) * s));
      buf.ellipse(px, gy, Math.max(1, (1.2 + t * 2.0) * s), Math.max(0.8, (0.7 + t * 1.0) * s), pebbleDark);
      buf.ellipse(px - 0.4 * s, gy - 0.3 * s, Math.max(0.8, (0.7 + t * 1.2) * s), Math.max(0.5, (0.4 + t * 0.5) * s), pebbleLit);
    }
  }

  // Drifting cherry blossom petals riding downstream on the water surface
  if (weather === "sakura") {
    const waterPetals: readonly RGB[] = [
      [255, 206, 228],
      [255, 236, 246],
      [246, 162, 198],
    ];
    for (let i = 0; i < 30; i++) {
      const raw = (hash2(i, 1, 907) + timeSec * (0.045 + hash2(i, 2, 907) * 0.032)) % 1;
      const pt = 0.06 + Math.pow(raw, 1.35) * 0.92;
      const py = streamTop + pt * (buf.h - 2 - streamTop);
      const halfW = streamHalfW(py);
      const lane = (hash2(i, 3, 907) * 2 - 1) * 0.72;
      const drift = Math.sin(timeSec * 1.8 + i * 1.9) * 0.09;
      const px = streamCenter(py) + clamp(lane + drift, -0.78, 0.78) * Math.max(1, halfW - 2 * s);
      const pw = Math.max(1, Math.round((1 + pt * 1.6) * s));
      const ph = Math.max(1, Math.round((0.8 + pt * 0.9) * s));
      buf.blendRect(px - 1, py + 1, pw + 1, 1, [238, 246, 255], 0.34);
      buf.rect(px, py, pw, ph, waterPetals[i % waterPetals.length]);
    }
  }

  // Arched wooden footbridge centered squarely over the stream with bank abutments & lanterns
  const brCenter = streamCenter(brY);
  const brWaterHalf = streamHalfW(brY);
  const brLeft = Math.round(brCenter - brWaterHalf - 22 * s);
  const brRight = Math.round(brCenter + brWaterHalf + 22 * s);
  const brSpan = Math.max(1, brRight - brLeft);
  const deckYAt = (x: number): number => {
    const u = clamp((x - brLeft) / brSpan, 0, 1);
    return Math.round(brY - Math.sin(u * Math.PI) * 14 * s);
  };
  const glow = clamp(d.lightGlow, 0, 1);
  const lanternLeftX = brLeft + Math.round(14 * s);
  const lanternRightX = brRight - Math.round(14 * s);

  // Soft cast shadow of the bridge arch onto the river below (feathered in top & bottom)
  const shadowH = Math.round(13 * s);
  for (let y = brY - Math.round(4 * s); y <= brY + shadowH; y++) {
    if (y < streamTop || y >= buf.h) continue;
    const rawSt = (y - (brY - 4 * s)) / Math.max(1, shadowH + 4 * s);
    const fadeIn = smoothstep(0, 0.25, rawSt);
    const fadeOut = 1 - smoothstep(0.25, 1, rawSt);
    const sx0 = Math.max(brLeft + Math.round(8 * s), Math.floor(streamCenter(y) - streamHalfW(y)));
    const sx1 = Math.min(brRight - Math.round(8 * s), Math.ceil(streamCenter(y) + streamHalfW(y)));
    for (let x = sx0; x <= sx1; x++) {
      const u = clamp((x - brLeft) / brSpan, 0, 1);
      const archFrac = Math.sin(u * Math.PI);
      const alpha = fadeIn * fadeOut * (0.28 + 0.22 * archFrac);
      if (alpha > 0.04) buf.blend(x, y, waterDeep, alpha);
    }
  }

  // Warm shimmering lantern reflections on the water surface at dusk/night/rain
  if (glow > 0.14) {
    const refTop = brY + Math.round(2 * s);
    const refH = Math.round(30 * s);
    const refTargets = [
      Math.max(Math.round(streamCenter(refTop) - streamHalfW(refTop) + 5 * s), lanternLeftX + Math.round(6 * s)),
      Math.min(Math.round(streamCenter(refTop) + streamHalfW(refTop) - 5 * s), lanternRightX - Math.round(6 * s)),
    ];
    for (let idx = 0; idx < refTargets.length; idx++) {
      const rcx = refTargets[idx];
      for (let ry = refTop; ry < Math.min(buf.h, refTop + refH); ry++) {
        const rt = (ry - refTop) / Math.max(1, refH);
        const wLeft = streamCenter(ry) - streamHalfW(ry) + 2 * s;
        const wRight = streamCenter(ry) + streamHalfW(ry) - 2 * s;
        const wobble = Math.sin(ry * 0.65 + timeSec * 3.1 + idx * 1.9) * (1.5 + rt * 3.2) * s;
        const bandW = (2.5 + rt * 5.2) * s * (0.62 + 0.38 * Math.abs(Math.sin(ry * 0.45 - timeSec * 2.4 + idx)));
        for (let dx = -Math.ceil(bandW); dx <= Math.ceil(bandW); dx++) {
          const rx = Math.round(rcx + wobble + dx);
          if (rx < wLeft || rx > wRight) continue;
          const falloff = (1 - Math.abs(dx) / Math.max(1, bandW)) * (1 - rt * 0.85);
          if (falloff * glow > bayerAt(rx, ry) * 0.9) {
            buf.blend(rx, ry, [255, 206, 102], clamp(falloff * glow * 0.68, 0, 0.72));
          }
        }
      }
    }
  }

  // Stone/earth bridge abutments anchored firmly into both grassy banks
  const stoneLit = shade(d.snowy ? [196, 208, 224] : [142, 134, 126], d, 0.66);
  const stoneDark = shade(d.snowy ? [112, 126, 148] : [74, 68, 64], d, 0.74);
  for (const [ax0, ax1] of [
    [brLeft - Math.round(2 * s), brLeft + Math.round(18 * s)],
    [brRight - Math.round(18 * s), brRight + Math.round(2 * s)],
  ]) {
    const aw = Math.max(2, ax1 - ax0);
    const ayTop = brY - Math.round(1 * s);
    const ah = Math.round(11 * s);
    buf.rect(ax0, ayTop, aw, ah, stoneDark);
    buf.rect(ax0, ayTop, aw, Math.max(1, Math.round(3 * s)), stoneLit);
    // Subtle stone masonry joints
    for (let sx = ax0 + Math.round(5 * s); sx < ax1 - 1; sx += Math.max(4, Math.round(6 * s))) {
      buf.rect(sx, ayTop + Math.round(2 * s), 1, Math.round(4 * s), bankSoilDark);
    }
    buf.blendRect(ax0, ayTop + ah - Math.max(1, Math.round(2 * s)), aw, Math.max(1, Math.round(2 * s)), bankGrassDark, 0.55);
  }

  // Bridge deck, lower arch beam, balusters, and continuous curved handrail
  const woodLit = shade([168, 120, 76], d, 0.62);
  const woodMid = shade([128, 86, 52], d, 0.68);
  const woodDark = shade([84, 52, 32], d, 0.74);
  for (let x = brLeft; x <= brRight; x++) {
    const deckY = deckYAt(x);
    const plankEdge = (x - brLeft) % Math.max(3, Math.round(4 * s)) === 0;
    // Deck surface + shaded lower arch beam
    buf.rect(x, deckY, 1, Math.round(5.5 * s), woodDark);
    buf.rect(x, deckY, 1, Math.round(3 * s), plankEdge ? woodDark : woodMid);
    buf.rect(x, deckY, 1, Math.max(1, Math.round(1.6 * s)), woodLit);
    // Vertical rail posts
    if (
      x === brLeft + Math.round(2 * s) ||
      x === brRight - Math.round(2 * s) ||
      (x - brLeft) % Math.max(8, Math.round(16 * s)) === 0
    ) {
      buf.rect(x, deckY - Math.round(9 * s), Math.max(1, Math.round(2 * s)), Math.round(9 * s), woodDark);
      buf.rect(x, deckY - Math.round(9 * s), 1, Math.round(8 * s), woodMid);
    }
    // Mid-rail & curved top handrail
    buf.rect(x, deckY - Math.round(5 * s), 1, Math.max(1, Math.round(1 * s)), woodMid);
    buf.rect(x, deckY - Math.round(9 * s), 1, Math.max(1, Math.round(2 * s)), woodLit);
  }

  // Bridge lanterns mounted cleanly on the deck at both abutment ends
  for (const lx of [lanternLeftX, lanternRightX]) {
    const postBaseY = deckYAt(lx);
    const ly = postBaseY - Math.round(14 * s);
    buf.rect(lx, ly, Math.max(1, Math.round(2 * s)), Math.round(14 * s), [48, 36, 30]);
    if (glow > 0.14) {
      buf.ditherHalo(lx + s, ly, Math.round(15 * s), Math.round(14 * s), [255, 206, 98], glow * 0.78);
    }
    // Lantern roof cap + warm glowing glass housing
    buf.rect(lx - Math.max(1, Math.round(2 * s)), ly - Math.max(1, Math.round(2 * s)), Math.max(4, Math.round(6 * s)), Math.max(1, Math.round(1.6 * s)), [48, 36, 30]);
    buf.rect(
      lx - 1,
      ly - 1,
      Math.max(2, Math.round(4 * s)),
      Math.max(2, Math.round(3.5 * s)),
      glow > 0.2 ? [255, 240, 168] : [156, 164, 178],
    );
  }

  // Hero framing layered trees (left oak/sakura, right lush cluster) with gentle wind sway
  const sway = Math.sin(timeSec * 1.15) * 1.4 * s;
  const isSakura = d.sakuraTint;
  drawLayeredCanopyTree(
    buf,
    Math.round(74 * s),
    Math.round(buf.h * 0.86),
    1.15 * s,
    shade([64, 42, 30], d, 0.7),
    shade([114, 78, 54], d, 0.65),
    shade(isSakura ? [112, 46, 78] : d.snowy ? [66, 86, 108] : [26, 62, 38], d, 0.74),
    shade(isSakura ? [178, 76, 118] : d.snowy ? [112, 134, 158] : [44, 96, 54], d, 0.7),
    shade(isSakura ? [232, 134, 176] : d.snowy ? [176, 198, 222] : [76, 138, 68], d, 0.66),
    shade(isSakura ? [255, 194, 218] : d.snowy ? [226, 238, 250] : [132, 186, 92], d, 0.56),
    shade(isSakura ? [255, 224, 236] : d.snowy ? [240, 246, 252] : [178, 218, 118], d, 0.45),
    3,
    sway,
  );
  drawPineTree(
    buf,
    Math.round(418 * s),
    Math.round(buf.h * 0.9),
    88 * s,
    pineLit,
    pineMid,
    pineDark,
    d.snowy,
    snowCap,
    sunRight,
    sway * 0.6,
  );
  drawPineTree(
    buf,
    Math.round(448 * s),
    Math.round(buf.h * 0.94),
    102 * s,
    pineLit,
    pineMid,
    pineDark,
    d.snowy,
    snowCap,
    sunRight,
    sway * 0.4,
  );

  // Birds, fireflies, particles
  drawBirds(buf, d, timeSec, 5);
  if (weather === "sunny" || weather === "night" || weather === "sakura") {
    drawFireflies(buf, d.lightGlow, timeSec, 16, 0.54, 0.88, 101);
  }
  drawWeatherParticles(buf, weather, timeSec, streamTop);
}

/* -------------------------------------------------------------------------- */
/* Scene 2: Cottage (Ghibli Lakeside Timber Cabin, Pier, Rowboat & Sakura)    */
/* -------------------------------------------------------------------------- */

function renderCottageScene(
  buf: SceneBuffer,
  d: DiurnalState,
  weather: PixelWeatherKind,
  timeSec: number,
  lightningFlash: number,
): void {
  const s = buf.sx;
  const horizonY = Math.round(buf.h * 0.54);
  const lakeBottom = Math.round(buf.h * 0.86);

  buf.skyGradient(horizonY, d.sky);
  drawStarsAndMilkyWay(buf, horizonY - Math.round(14 * s), d.starAlpha, timeSec, false);
  const cel = drawCelestial(buf, d, horizonY - Math.round(8 * s), timeSec);
  drawClouds(buf, d, horizonY, timeSec);

  if (weather === "storm" && lightningFlash > 0.3) {
    let lx = buf.w * 0.28;
    let ly = buf.h * 0.08;
    for (let i = 0; i < 8; i++) {
      const nx = lx + (hash2(i, Math.floor(timeSec * 4), 33) - 0.5) * 22 * s;
      const ny = ly + 16 * s;
      buf.line(lx, ly, nx, ny, [242, 248, 255], Math.max(1, Math.round(1.6 * s)));
      lx = nx;
      ly = ny;
    }
  }

  drawAlpineMountains(buf, d, horizonY, 0.96, 1.04, 2.2);

  // Mirror lake reflecting sky, mountains, and sun/moon sheen column
  const waterTint = shade([30, 82, 134], d, 0.72);
  for (let y = horizonY; y < lakeBottom; y++) {
    const t = (y - horizonY) / Math.max(1, lakeBottom - horizonY);
    const mirrorY = clamp(horizonY - 1 - Math.round((y - horizonY) * 0.88), 0, horizonY - 1);
    const ripple = Math.round(Math.sin(y * 0.48 + timeSec * 2.5) * (1 + t * 1.9) * s);
    for (let x = 0; x < buf.w; x++) {
      const src = buf.get(clamp(x + ripple, 0, buf.w - 1), mirrorY);
      buf.set(x, y, ditherPick(mixRgb(src, waterTint, 0.34 + t * 0.26), waterTint, t * 0.14, x, y));
    }
    if (!d.isHeavyCloud) {
      const wobble = Math.abs(Math.sin(y * 0.72 + timeSec * 3.1));
      const band = Math.max(4, Math.round((10 + t * 28) * s * (0.45 + 0.55 * wobble)));
      const sheen = cel.isSun ? d.sunTint : ([218, 234, 255] as RGB);
      for (let dx = -band; dx <= band; dx++) {
        const px = Math.round(cel.cx + dx);
        const f = 1 - Math.abs(dx) / Math.max(1, band);
        if (f * 0.68 > bayerAt(px, y)) {
          buf.blend(px, y, sheen, 0.22 + f * 0.36);
        }
      }
    }
  }

  // Far pine shoreline
  const pineLit = shade(d.snowy ? [66, 110, 104] : [54, 126, 76], d, 0.68);
  const pineMid = shade(d.snowy ? [40, 74, 76] : [30, 84, 56], d, 0.72);
  const pineDark = shade([16, 44, 34], d, 0.75);
  const snowCap = shade([238, 246, 255], d, 0.38);
  const sunRight = d.isDay ? d.sunXNorm > 0 : true;
  const shoreY = horizonY + Math.round(4 * s);

  // Subtle curved mossy shore strip
  for (let x = 0; x < buf.w; x++) {
    const mound = Math.round((Math.sin(x * 0.025) * 4 + Math.cos(x * 0.06) * 2) * s);
    buf.rect(x, shoreY - Math.round(6 * s) + mound, 1, Math.round(12 * s), shade([44, 68, 50], d, 0.72));
  }
  const shorePines = [18, 42, 68, 96, 128, 158, 326, 358, 392, 426, 456];
  for (let i = 0; i < shorePines.length; i++) {
    drawPineTree(
      buf,
      Math.round(shorePines[i] * s),
      shoreY + Math.round(4 * s),
      (34 + (i % 4) * 10) * s,
      pineLit,
      pineMid,
      pineDark,
      d.snowy,
      snowCap,
      sunRight,
    );
  }

  // Hero Cozy Timber Cottage (Nordic / Studio Ghibli style)
  const cx = Math.round(212 * s);
  const cy = shoreY - Math.round(32 * s);
  const cw = Math.round(92 * s);
  const ch = Math.round(40 * s);
  const woodLit = shade([168, 118, 76], d, 0.62);
  const woodMid = shade([128, 86, 54], d, 0.68);
  const woodDark = shade([84, 54, 34], d, 0.74);
  const stoneCol = shade([122, 118, 126], d, 0.68);
  const roofLit = d.snowy ? snowCap : shade([156, 66, 54], d, 0.62);
  const roofShade = d.snowy ? shade([172, 194, 224], d, 0.45) : shade([96, 38, 36], d, 0.72);
  const winGlow = clamp(d.lightGlow, 0, 1);

  // Stone foundation
  buf.rect(cx - Math.round(2 * s), cy + ch - Math.round(6 * s), cw + Math.round(4 * s), Math.round(8 * s), stoneCol);
  // Log cabin walls
  buf.rect(cx, cy, cw, ch - Math.round(5 * s), woodDark);
  buf.rect(cx + Math.round(3 * s), cy, cw - Math.round(28 * s), ch - Math.round(5 * s), woodLit);
  buf.rect(cx + cw - Math.round(26 * s), cy, Math.round(26 * s), ch - Math.round(5 * s), woodMid);
  for (let wy = cy + Math.round(6 * s); wy < cy + ch - Math.round(6 * s); wy += Math.round(6 * s)) {
    buf.rect(cx, wy, cw, 1, scaleRgb(woodDark, 0.78));
  }

  // Brick chimney + curling Bayer-dithered smoke puffs
  const chimX = cx + Math.round(66 * s);
  const chimY = cy - Math.round(34 * s);
  buf.rect(chimX, chimY, Math.round(11 * s), Math.round(28 * s), shade([108, 86, 90], d, 0.7));
  buf.rect(chimX - Math.round(2 * s), chimY, Math.round(15 * s), Math.round(4 * s), shade([82, 66, 70], d, 0.72));
  for (let p = 0; p < 7; p++) {
    const cycle = (timeSec * 0.36 + p / 7) % 1;
    const smX = chimX + (6 + cycle * 32 + Math.sin(cycle * 6 + timeSec) * 5) * s;
    const smY = chimY - (4 + cycle * 44) * s;
    const smR = (4 + cycle * 9) * s;
    buf.ditherEllipse(smX, smY, smR * 1.15, smR * 0.85, mixRgb([232, 238, 248], d.sky[3], 0.35), (1 - cycle) * 0.72);
  }

  // Pitched shingled A-frame roof with wide cozy eaves
  const roofH = Math.round(28 * s);
  const midX = cx + Math.round(cw * 0.5);
  for (let ry = 0; ry < roofH; ry++) {
    const halfW = Math.round((cw * 0.5 + 11 * s) * (ry / roofH));
    const isShingleRow = ry % Math.max(3, Math.round(5 * s)) === 0;
    buf.rect(midX - halfW, cy - roofH + ry, halfW, 1, isShingleRow ? scaleRgb(roofLit, 0.86) : roofLit);
    buf.rect(midX, cy - roofH + ry, halfW + 1, 1, isShingleRow ? scaleRgb(roofShade, 0.84) : roofShade);
  }
  // Timber fascia beam under roof eaves
  buf.rect(cx - Math.round(10 * s), cy - Math.round(1 * s), cw + Math.round(20 * s), Math.round(3 * s), woodDark);

  // Cozy arched door
  const doorX = cx + Math.round(14 * s);
  const doorY = cy + Math.round(16 * s);
  buf.rect(doorX - 1, doorY - 1, Math.round(16 * s) + 2, Math.round(22 * s) + 1, [42, 26, 18]);
  buf.rect(doorX, doorY, Math.round(16 * s), Math.round(22 * s), shade([96, 54, 30], d, 0.7));
  buf.rect(doorX + Math.round(11 * s), doorY + Math.round(11 * s), Math.max(2, Math.round(2.5 * s)), Math.max(2, Math.round(2.5 * s)), [244, 204, 108]);

  // Glowing mullioned windows + attic dormer + warm reflection column on lake!
  const winCol = mixRgb(shade([54, 78, 108], d, 0.5), [255, 208, 96], winGlow);
  const winCore = mixRgb(winCol, [255, 250, 208], winGlow * 0.85);
  const wins = [
    { x: cx + Math.round(40 * s), y: cy + Math.round(12 * s), w: Math.round(16 * s), h: Math.round(14 * s) },
    { x: cx + Math.round(66 * s), y: cy + Math.round(12 * s), w: Math.round(14 * s), h: Math.round(14 * s) },
    { x: midX - Math.round(6 * s), y: cy - Math.round(17 * s), w: Math.round(12 * s), h: Math.round(10 * s) },
  ];
  for (const w of wins) {
    if (winGlow > 0.14) {
      buf.ditherHalo(w.x + w.w * 0.5, w.y + w.h * 0.5, w.w * 1.4, w.h * 1.4, [255, 198, 92], winGlow * 0.62);
    }
    buf.rect(w.x - 1, w.y - 1, w.w + 2, w.h + 2, [42, 26, 18]);
    buf.rect(w.x, w.y, w.w, w.h, winCol);
    buf.rect(w.x + 1, w.y + 1, w.w - 2, w.h - 2, winCore);
    buf.rect(w.x + Math.floor(w.w / 2), w.y, 1, w.h, [46, 28, 18]);
    buf.rect(w.x, w.y + Math.floor(w.h / 2), w.w, 1, [46, 28, 18]);
    // Shimmering window reflection down into the lake
    if (winGlow > 0.14) {
      const refTop = shoreY + Math.round(8 * s);
      const refH = Math.round(66 * s * winGlow);
      for (let ry = 0; ry < refH; ry++) {
        const wob = Math.round(Math.sin(ry * 0.55 + timeSec * 3.8) * 3.5 * s);
        const fade = (1 - ry / refH) * winGlow * 0.58;
        if (fade > bayerAt(w.x, refTop + ry)) {
          buf.blendRect(w.x + wob, refTop + ry, w.w, 1, [255, 198, 94], fade);
        }
      }
    }
  }

  // Wooden pier + glowing lantern post + bobbing rowboat moored by rope
  const pierY = shoreY + Math.round(12 * s);
  const pierX = cx - Math.round(66 * s);
  const pierW = Math.round(68 * s);
  buf.rect(pierX, pierY, pierW, Math.round(6 * s), woodDark);
  buf.rect(pierX, pierY, pierW, Math.round(2.5 * s), woodLit);
  for (let px = pierX + Math.round(6 * s); px < pierX + pierW; px += Math.round(20 * s)) {
    buf.rect(px, pierY + Math.round(5 * s), Math.round(4 * s), Math.round(18 * s), scaleRgb(woodDark, 0.7));
  }
  // Pier lantern with rich dither halo
  const postX = pierX + Math.round(4 * s);
  buf.rect(postX, pierY - Math.round(18 * s), Math.round(3 * s), Math.round(18 * s), [40, 32, 30]);
  if (winGlow > 0.12) {
    buf.ditherHalo(postX + 1.5 * s, pierY - Math.round(18 * s), Math.round(18 * s), Math.round(18 * s), [255, 208, 102], winGlow * 0.78);
    // Warm glow reflected on water directly under lantern
    for (let ry = 0; ry < Math.round(42 * s * winGlow); ry++) {
      const f = (1 - ry / (42 * s * winGlow)) * winGlow * 0.52;
      const wob = Math.round(Math.sin(ry * 0.6 + timeSec * 4) * 2.5 * s);
      buf.blendRect(postX - Math.round(4 * s) + wob, pierY + Math.round(18 * s) + ry, Math.round(10 * s), 1, [255, 208, 102], f);
    }
  }
  buf.rect(postX - 1, pierY - Math.round(20 * s), Math.round(5 * s), Math.round(4 * s), winGlow > 0.2 ? [255, 242, 174] : [144, 152, 168]);

  // Moored wooden rowboat gently bobbing
  const boatX = pierX - Math.round(62 * s);
  const boatY = pierY + Math.round((16 + Math.sin(timeSec * 2.0) * 1.8) * s);
  buf.rect(boatX, boatY, Math.round(42 * s), Math.round(3 * s), woodLit);
  buf.rect(boatX + Math.round(2 * s), boatY + Math.round(3 * s), Math.round(38 * s), Math.round(3 * s), woodMid);
  buf.rect(boatX + Math.round(7 * s), boatY + Math.round(6 * s), Math.round(28 * s), Math.round(3 * s), woodDark);
  buf.rect(boatX + Math.round(16 * s), boatY - Math.round(1 * s), Math.round(10 * s), Math.round(2 * s), woodLit);
  buf.blendLine(boatX + Math.round(40 * s), boatY, postX, pierY + Math.round(4 * s), [204, 184, 154], 0.58);

  // Foreground sakura/oak framing tree on right bank & dark pine on left edge
  const sway = Math.sin(timeSec * 1.1) * 1.3 * s;
  drawLayeredCanopyTree(
    buf,
    Math.round(356 * s),
    shoreY + Math.round(8 * s),
    1.18 * s,
    shade([66, 40, 32], d, 0.72),
    shade([112, 72, 54], d, 0.65),
    shade([116, 46, 78], d, 0.72),
    shade([182, 78, 122], d, 0.66),
    shade([232, 134, 174], d, 0.6),
    shade([255, 196, 220], d, 0.48),
    shade([255, 226, 238], d, 0.4),
    7,
    sway,
  );

  // Foreground mossy lakebank & framing pine silhouettes
  const bankLit = shade(d.snowy ? [226, 238, 250] : [64, 114, 68], d, 0.72);
  const bankDark = shade(d.snowy ? [154, 178, 208] : [26, 56, 36], d, 0.8);
  for (let x = 0; x < buf.w; x++) {
    const curve = Math.round((Math.sin(x * 0.016) * 10 + Math.cos(x * 0.04) * 4) * s);
    const topY = lakeBottom - Math.round(8 * s) + curve;
    for (let y = topY; y < buf.h; y++) {
      const depth = (y - topY) / Math.max(1, buf.h - topY);
      const col =
        depth < 0.3
          ? ditherPick(bankLit, bankDark, depth * 3.1, x, y)
          : ditherPick(bankDark, [12, 18, 28], clamp((depth - 0.3) * 1.1, 0, 1), x, y);
      buf.set(x, y, col);
    }
  }
  drawPineTree(buf, Math.round(24 * s), buf.h + Math.round(12 * s), 124 * s, pineLit, pineMid, pineDark, d.snowy, snowCap, sunRight, sway * 0.4);
  drawPineTree(buf, Math.round(458 * s), buf.h + Math.round(14 * s), 108 * s, pineLit, pineMid, pineDark, d.snowy, snowCap, sunRight, sway * 0.4);

  drawBirds(buf, d, timeSec, 4);
  if (weather === "sunny" || weather === "night" || weather === "sakura") {
    drawFireflies(buf, d.lightGlow, timeSec, 18, 0.56, 0.88, 202);
  }
  drawWeatherParticles(buf, weather, timeSec, horizonY);
}

/* -------------------------------------------------------------------------- */
/* Scene 3: Castle (Fairytale Cliffside Keep & Mirror Stone Arch Bridge)      */
/* -------------------------------------------------------------------------- */

function drawCastleGeometry(
  buf: SceneBuffer,
  d: DiurnalState,
  horizonY: number,
  timeSec: number,
): { torches: Array<{ x: number; y: number }>; windows: Array<{ x: number; y: number; w: number; h: number }> } {
  const s = buf.sx;
  const cx = Math.round(246 * s);
  const cliffTop = Math.round(horizonY - 26 * s);
  const cliffLit = shade([108, 108, 126], d, 0.65);
  const cliffDark = shade([52, 58, 78], d, 0.72);
  const wallLit = shade([224, 218, 210], d, 0.58);
  const wallMid = shade([178, 174, 178], d, 0.64);
  const wallDark = shade([118, 118, 134], d, 0.7);
  const roofLit = d.snowy ? shade([242, 248, 255], d, 0.35) : shade([62, 118, 146], d, 0.62);
  const roofDark = d.snowy ? shade([176, 198, 224], d, 0.48) : shade([34, 70, 96], d, 0.72);
  const winGlow = clamp(d.lightGlow, 0, 1);
  const winCol = mixRgb(shade([56, 76, 108], d, 0.55), [255, 212, 102], winGlow);
  const gold: RGB = [242, 198, 92];

  // Layered rocky cliff island rising from lake
  for (let x = cx - Math.round(92 * s); x <= cx + Math.round(92 * s); x++) {
    const dist = Math.abs(x - cx) / (92 * s);
    if (dist > 1) continue;
    const hVal = Math.pow(1 - dist * dist, 0.65) + Math.sin(x * 0.14) * 0.08;
    const topY = Math.round(horizonY - hVal * 32 * s);
    for (let y = topY; y <= horizonY + Math.round(2 * s); y++) {
      const lit = x < cx - 6 * s;
      buf.set(x, y, ditherPick(lit ? cliffLit : cliffDark, cliffDark, (y - topY) / Math.max(1, 34 * s), x, y));
    }
  }

  const drawTower = (
    tx: number,
    baseY: number,
    tw: number,
    th: number,
    spireH: number,
    withFlag: boolean,
  ): Array<{ x: number; y: number; w: number; h: number }> => {
    const wins: Array<{ x: number; y: number; w: number; h: number }> = [];
    const half = Math.round(tw / 2);
    buf.rect(tx - half, baseY - th, tw, th, wallMid);
    buf.rect(tx - half, baseY - th, Math.round(tw * 0.44), th, wallLit);
    buf.rect(tx + Math.round(tw * 0.22), baseY - th, Math.round(tw * 0.28), th, wallDark);
    // Subtle masonry seams
    for (let my = baseY - th + Math.round(6 * s); my < baseY; my += Math.round(6 * s)) {
      buf.blendRect(tx - half, my, tw, 1, wallDark, 0.35);
    }
    // Corbel battlements rim
    buf.rect(tx - half - Math.round(2 * s), baseY - th - Math.round(4 * s), tw + Math.round(4 * s), Math.round(4 * s), wallDark);
    buf.rect(tx - half - Math.round(2 * s), baseY - th - Math.round(4 * s), Math.round(tw * 0.55), Math.round(3 * s), wallLit);
    // Conical tiled spire
    for (let ry = 0; ry < spireH; ry++) {
      const rw = Math.round(((tw * 0.62 + 3 * s) * ry) / spireH);
      buf.rect(tx - rw, baseY - th - Math.round(4 * s) - spireH + ry, rw, 1, roofLit);
      buf.rect(tx, baseY - th - Math.round(4 * s) - spireH + ry, rw + 1, 1, roofDark);
    }
    // Gold finial
    const apexY = baseY - th - Math.round(4 * s) - spireH;
    buf.rect(tx, apexY - Math.round(5 * s), Math.max(1, Math.round(1.5 * s)), Math.round(5 * s), gold);
    if (withFlag) {
      const wave = Math.round(Math.sin(timeSec * 4.5 + tx * 0.1) * 1.5 * s);
      buf.rect(tx + 1, apexY - Math.round(5 * s), Math.round(10 * s), Math.round(3 * s), [218, 72, 92]);
      buf.rect(tx + Math.round(6 * s), apexY - Math.round(5 * s) + wave, Math.round(5 * s), Math.round(2 * s), [244, 114, 128]);
    }
    // Glowing arched windows
    const wySteps = th > 48 * s ? 2 : 1;
    for (let k = 0; k < wySteps; k++) {
      const ww = Math.max(2, Math.round(4 * s));
      const wh = Math.max(4, Math.round(7 * s));
      const wx = tx - Math.floor(ww / 2);
      const wy = baseY - th + Math.round((12 + k * 22) * s);
      wins.push({ x: wx, y: wy, w: ww, h: wh });
      if (winGlow > 0.14) {
        buf.ditherHalo(tx, wy + wh * 0.5, ww * 2.2, wh * 1.8, [255, 204, 98], winGlow * 0.58);
      }
      buf.rect(wx, wy, ww, wh, winCol);
    }
    return wins;
  };

  // Curtain wall behind towers
  buf.rect(cx - Math.round(62 * s), cliffTop - Math.round(26 * s), Math.round(124 * s), Math.round(28 * s), wallMid);
  buf.rect(cx - Math.round(62 * s), cliffTop - Math.round(26 * s), Math.round(44 * s), Math.round(28 * s), wallLit);
  buf.rect(cx + Math.round(28 * s), cliffTop - Math.round(26 * s), Math.round(34 * s), Math.round(28 * s), wallDark);
  // Crenellations
  for (let bx = cx - Math.round(62 * s); bx < cx + Math.round(62 * s); bx += Math.round(8 * s)) {
    buf.rect(bx, cliffTop - Math.round(30 * s), Math.round(4 * s), Math.round(4 * s), bx < cx ? wallLit : wallDark);
  }

  const allWins: Array<{ x: number; y: number; w: number; h: number }> = [
    ...drawTower(cx - Math.round(58 * s), cliffTop, Math.round(18 * s), Math.round(46 * s), Math.round(26 * s), true),
    ...drawTower(cx - Math.round(26 * s), cliffTop, Math.round(20 * s), Math.round(62 * s), Math.round(30 * s), false),
    ...drawTower(cx + Math.round(4 * s), cliffTop, Math.round(26 * s), Math.round(78 * s), Math.round(38 * s), true),
    ...drawTower(cx + Math.round(36 * s), cliffTop, Math.round(18 * s), Math.round(54 * s), Math.round(28 * s), false),
    ...drawTower(cx + Math.round(62 * s), cliffTop, Math.round(16 * s), Math.round(42 * s), Math.round(22 * s), true),
  ];

  // Warm arched castle gate
  const gateW = Math.round(18 * s);
  const gateH = Math.round(18 * s);
  buf.rect(cx - Math.round(9 * s), cliffTop - gateH, gateW, gateH, shade([46, 36, 48], d, 0.72));
  if (winGlow > 0.1) {
    buf.ditherHalo(cx, cliffTop - gateH * 0.5, gateW * 1.4, gateH * 1.2, [255, 198, 92], winGlow * 0.55);
    buf.rect(cx - Math.round(5 * s), cliffTop - Math.round(12 * s), Math.round(10 * s), Math.round(12 * s), mixRgb([120, 74, 42], [255, 206, 98], winGlow * 0.85));
  }

  // Grand 4-arch stone bridge spanning left shoreline to castle gate
  const brTop = horizonY - Math.round(10 * s);
  const brStart = Math.round(22 * s);
  const brEnd = cx - Math.round(44 * s);
  const brH = Math.round(11 * s);
  buf.rect(brStart, brTop, brEnd - brStart, brH, wallMid);
  buf.rect(brStart, brTop, brEnd - brStart, Math.round(2.5 * s), wallLit);
  // Subtle crenellated parapet posts along bridge deck
  for (let px = brStart; px < brEnd; px += Math.round(8 * s)) {
    buf.rect(px, brTop - Math.round(2 * s), Math.round(4 * s), Math.round(2 * s), wallLit);
  }
  const arches = 4;
  const archSpan = (brEnd - brStart) / arches;
  const torches: Array<{ x: number; y: number }> = [];
  const archBg = mixRgb(d.sky[3], d.mistCol, 0.55);
  for (let i = 0; i < arches; i++) {
    const acx = brStart + archSpan * (i + 0.5);
    const ar = archSpan * 0.32;
    const archH = Math.round(8 * s);
    // Crisp semi-elliptical arch cutout strictly ABOVE the waterline!
    for (let dx = -Math.ceil(ar); dx <= Math.ceil(ar); dx++) {
      const norm = dx / ar;
      if (Math.abs(norm) > 1) continue;
      const cutH = Math.round(Math.sqrt(1 - norm * norm) * archH);
      const colX = Math.round(acx + dx);
      if (cutH > 0) {
        buf.rect(colX, horizonY - cutH, 1, cutH, archBg);
        // Dark voussoir stone rim tracing the arch curve
        buf.set(colX, horizonY - cutH - 1, wallDark);
      }
    }
    const tx = Math.round(brStart + archSpan * i + 4 * s);
    torches.push({ x: tx, y: brTop - Math.round(6 * s) });
  }
  // Draw glowing bridge braziers
  for (const t of torches) {
    buf.rect(t.x, t.y, Math.max(2, Math.round(2.5 * s)), Math.round(6 * s), [48, 42, 48]);
    if (winGlow > 0.1) {
      buf.ditherHalo(t.x + s, t.y - s, Math.round(11 * s), Math.round(11 * s), [255, 190, 82], winGlow * 0.72);
      buf.rect(t.x, t.y - Math.max(2, Math.round(2.5 * s)), Math.max(2, Math.round(2.5 * s)), Math.max(2, Math.round(2.5 * s)), [255, 232, 138]);
    }
  }

  return { torches, windows: allWins };
}

function renderCastleScene(
  buf: SceneBuffer,
  d: DiurnalState,
  weather: PixelWeatherKind,
  timeSec: number,
  lightningFlash: number,
): void {
  const s = buf.sx;
  const horizonY = Math.round(buf.h * 0.58);

  buf.skyGradient(horizonY, d.sky);
  drawStarsAndMilkyWay(buf, horizonY - Math.round(16 * s), d.starAlpha, timeSec, true);
  const cel = drawCelestial(buf, d, horizonY - Math.round(8 * s), timeSec, buf.w * 0.78);
  drawClouds(buf, d, horizonY, timeSec);

  if (weather === "storm" && lightningFlash > 0.3) {
    let lx = buf.w * 0.72;
    let ly = buf.h * 0.06;
    for (let i = 0; i < 8; i++) {
      const nx = lx + (hash2(i, Math.floor(timeSec * 4), 44) - 0.5) * 24 * s;
      const ny = ly + 17 * s;
      buf.line(lx, ly, nx, ny, [242, 248, 255], Math.max(1, Math.round(1.8 * s)));
      lx = nx;
      ly = ny;
    }
  }

  drawAlpineMountains(buf, d, horizonY, 0.85, 0.92, 3.6);

  // Soft mist cradling distant castle mountains
  for (let y = horizonY - Math.round(18 * s); y < horizonY; y++) {
    const t = (y - (horizonY - 18 * s)) / Math.max(1, 18 * s);
    buf.blendRect(0, y, buf.w, 1, d.mistCol, t * 0.34);
  }

  // Paint hero castle + bridge above the water line
  const { torches, windows } = drawCastleGeometry(buf, d, horizonY, timeSec);

  // Full upside-down mirror lake reflection!
  const waterTint = shade([28, 66, 118], d, 0.72);
  for (let y = horizonY; y < buf.h; y++) {
    const t = (y - horizonY) / Math.max(1, buf.h - horizonY);
    const mirrorY = clamp(horizonY - 1 - Math.round((y - horizonY) * 0.92), 0, horizonY - 1);
    const ripple = Math.round(Math.sin(y * 0.44 + timeSec * 2.5) * (1 + t * 2.2) * s);
    for (let x = 0; x < buf.w; x++) {
      const src = buf.get(clamp(x + ripple, 0, buf.w - 1), mirrorY);
      buf.set(x, y, ditherPick(mixRgb(src, waterTint, 0.36 + t * 0.24), waterTint, t * 0.14, x, y));
    }
    if (!d.isHeavyCloud) {
      const wob = Math.abs(Math.sin(y * 0.7 + timeSec * 3.0));
      const band = Math.max(4, Math.round((12 + t * 32) * s * (0.45 + 0.55 * wob)));
      const sheen = cel.isSun ? d.sunTint : ([220, 236, 255] as RGB);
      for (let dx = -band; dx <= band; dx++) {
        const px = Math.round(cel.cx + dx);
        const f = 1 - Math.abs(dx) / Math.max(1, band);
        if (f * 0.65 > bayerAt(px, y)) {
          buf.blend(px, y, sheen, 0.2 + f * 0.32);
        }
      }
    }
  }

  // Extra golden shimmer reflections from castle windows & bridge torches
  const winGlow = clamp(d.lightGlow, 0, 1);
  if (winGlow > 0.16) {
    for (const src of [...torches.map((t) => ({ x: t.x, y: t.y, w: 3 * s })), ...windows.map((w) => ({ x: w.x, y: w.y, w: w.w }))]) {
      const refH = Math.round(38 * s * winGlow);
      for (let ry = 0; ry < refH; ry++) {
        const py = horizonY + Math.round(4 * s) + ry;
        if (py >= buf.h) break;
        const wob = Math.round(Math.sin(ry * 0.65 + timeSec * 3.6 + src.x) * 2.5 * s);
        const f = (1 - ry / refH) * winGlow * 0.45;
        if (f > bayerAt(src.x | 0, py)) {
          buf.blendRect(src.x + wob, py, Math.max(2, src.w), 1, [255, 206, 98], f);
        }
      }
    }
  }

  // Foreground framing cliff corners & pines
  const pineLit = shade(d.snowy ? [66, 110, 104] : [48, 106, 72], d, 0.72);
  const pineMid = shade([28, 66, 50], d, 0.76);
  const pineDark = shade([14, 34, 30], d, 0.8);
  const snowCap = shade([238, 246, 255], d, 0.38);
  const sunRight = d.isDay ? d.sunXNorm > 0 : true;
  const fgBank = shade([22, 36, 40], d, 0.8);

  for (let x = 0; x < Math.round(78 * s); x++) {
    const t = x / (78 * s);
    const yTop = Math.round(buf.h - (1 - t * t) * 48 * s);
    buf.rect(x, yTop, 1, buf.h - yTop, fgBank);
  }
  for (let x = buf.w - Math.round(74 * s); x < buf.w; x++) {
    const t = (buf.w - x) / (74 * s);
    const yTop = Math.round(buf.h - (1 - t * t) * 42 * s);
    buf.rect(x, yTop, 1, buf.h - yTop, fgBank);
  }
  drawPineTree(buf, Math.round(24 * s), buf.h + Math.round(8 * s), 92 * s, pineLit, pineMid, pineDark, d.snowy, snowCap, sunRight);
  drawPineTree(buf, Math.round(454 * s), buf.h + Math.round(8 * s), 86 * s, pineLit, pineMid, pineDark, d.snowy, snowCap, sunRight);

  drawBirds(buf, d, timeSec, 5);
  if (weather === "sunny" || weather === "night" || weather === "sakura") {
    drawFireflies(buf, d.lightGlow, timeSec, 14, 0.56, 0.9, 303);
  }
  drawWeatherParticles(buf, weather, timeSec, horizonY);
}

/* -------------------------------------------------------------------------- */
/* Scene 4: Cybercity (64-BIT Neo-Tokyo Canal, Skybridges & Wet Reflections)  */
/* -------------------------------------------------------------------------- */

function drawNeonSignIcon(
  buf: SceneBuffer,
  cx: number,
  cy: number,
  r: number,
  kind: number,
  col: RGB,
  core: RGB,
): void {
  if (kind === 0) {
    // Sleek synth sun with scanline cuts
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      if (dy > 1 && dy % 2 === 1) continue;
      const hw = Math.sqrt(Math.max(0, r * r - dy * dy));
      buf.rect(cx - hw, cy + dy, hw * 2, 1, dy < -r * 0.25 ? core : col);
    }
  } else if (kind === 1) {
    // Minimalist lotus / diamond neon emblem
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      const span = Math.round((1 - Math.abs(dy) / (r + 0.5)) * r * 0.9);
      if (span >= 0) {
        buf.rect(cx - span, cy + dy, span * 2 + 1, 1, Math.abs(dy) < r * 0.4 ? core : col);
      }
    }
  } else {
    // Glowing crescent moon emblem
    buf.circle(cx, cy, r, col);
    buf.circle(cx + r * 0.38, cy - r * 0.16, r * 0.82, [12, 16, 36]);
    buf.rect(cx + r * 0.42, cy - r * 0.45, Math.max(1, r * 0.22), Math.max(1, r * 0.22), core);
  }
}

function renderCybercityScene(
  buf: SceneBuffer,
  d: DiurnalState,
  weather: PixelWeatherKind,
  timeSec: number,
  lightningFlash: number,
): void {
  const s = buf.sx;
  const waterY = Math.round(buf.h * 0.72);
  const px1 = Math.max(1, Math.round(s));

  const isSunset = d.hour >= 15.8 && d.hour < 19.2;
  const isDaylight = d.hour >= 6.8 && d.hour < 15.8 && weather !== "night" && weather !== "storm";

  // 1) Rich cinematic atmospheric sky with generous horizon glow
  const nightSky: readonly RGB[] = [
    [6, 9, 24],
    [16, 17, 50],
    [46, 26, 80],
    [118, 48, 108],
  ];
  const sunsetSky: readonly RGB[] = [
    [32, 20, 68],
    [118, 38, 94],
    [224, 92, 74],
    [255, 206, 114],
  ];
  const daySky: readonly RGB[] = [
    [60, 108, 168],
    [104, 152, 202],
    [168, 188, 218],
    [232, 208, 218],
  ];

  const citySky: readonly RGB[] = isSunset
    ? sunsetSky.map((c, i) => mixRgb(c, d.sky[i], 0.22))
    : isDaylight
      ? daySky.map((c, i) => mixRgb(c, d.sky[i], 0.3))
      : nightSky.map((c, i) => mixRgb(c, d.sky[i], 0.18));

  buf.skyGradient(waterY, citySky);
  const hazeCol: RGB = isSunset
    ? [248, 146, 98]
    : isDaylight
      ? [192, 198, 220]
      : [132, 54, 124];
  const neonStrength = isDaylight ? 0.56 : isSunset ? 0.88 : 1.0;

  // Stars & celestial body above the skyline gap
  drawStarsAndMilkyWay(
    buf,
    Math.round(waterY * 0.5),
    isDaylight ? 0 : isSunset ? 0.24 : Math.max(d.starAlpha, 0.54),
    timeSec,
    !isDaylight && !isSunset,
  );
  drawCelestial(buf, d, Math.round(waterY * 0.72), timeSec, buf.w * 0.72);

  // Under-lit urban mist clouds drifting across upper sky
  const cloudTop: RGB = isSunset ? [255, 206, 156] : isDaylight ? [246, 250, 255] : [36, 30, 68];
  const cloudMid: RGB = isSunset ? [198, 86, 108] : isDaylight ? [194, 208, 232] : [76, 40, 96];
  const cloudGlow: RGB = isSunset ? [255, 142, 92] : isDaylight ? [224, 214, 234] : [156, 64, 128];
  const cloudSpecs = [
    { bx: 68, y: 0.24, sx: 108, sy: 18, spd: 2.1 },
    { bx: 248, y: 0.17, sx: 134, sy: 22, spd: 1.5 },
    { bx: 404, y: 0.29, sx: 104, sy: 17, spd: 1.8 },
  ];
  for (const cs of cloudSpecs) {
    const cx = (((cs.bx + timeSec * cs.spd) % (VW + 180)) - 90) * s;
    drawVolumetricCloud(buf, cx, cs.y * waterY, cs.sx * s, cs.sy * s, cloudTop, cloudMid, cloudGlow, isDaylight ? 0.62 : 0.52);
  }

  // Storm lightning fork behind far towers
  if (weather === "storm" && lightningFlash > 0.25) {
    let lx = buf.w * 0.34;
    let ly = buf.h * 0.02;
    for (let i = 0; i < 8; i++) {
      const nx = lx + (hash2(i, Math.floor(timeSec * 5), 55) - 0.5) * 28 * s;
      const ny = ly + 17 * s;
      buf.line(lx, ly, nx, ny, [224, 244, 255], Math.max(1, Math.round(1.6 * s)));
      if (i === 3) buf.line(nx, ny, nx + 24 * s, ny + 26 * s, [186, 224, 255], 1);
      lx = nx;
      ly = ny;
    }
  }

  // 2) Layer 1 — Distant Monumental Neo-Tokyo Megastructures (varied silhouettes + breathing sky!)
  const farTone = mixRgb(citySky[3], [22, 22, 52], isSunset ? 0.52 : 0.62);
  const farEdge = mixRgb(citySky[3], isSunset ? [255, 198, 134] : [112, 168, 232], 0.42);
  const farDefs = [
    { x: 0, w: 38, h: 98, kind: 0 },
    { x: 34, w: 56, h: 142, kind: 2 }, // tapered pyramid arcology
    { x: 86, w: 42, h: 86, kind: 0 },
    { x: 138, w: 62, h: 156, kind: 1 }, // stepped crown monolith
    { x: 196, w: 44, h: 94, kind: 0 },
    { x: 254, w: 56, h: 148, kind: 3 }, // twin needle spire
    { x: 306, w: 48, h: 84, kind: 0 },
    { x: 350, w: 64, h: 138, kind: 2 },
    { x: 410, w: 36, h: 108, kind: 1 },
    { x: 442, w: 42, h: 128, kind: 3 },
  ];
  for (let i = 0; i < farDefs.length; i++) {
    const f = farDefs[i];
    const bx = Math.round(f.x * s);
    const bw = Math.round(f.w * s);
    const bh = Math.round(f.h * s);
    const by = waterY - bh;

    if (f.kind === 2) {
      for (let py = by; py < waterY; py++) {
        const pt = (py - by) / Math.max(1, bh);
        const inset = Math.round((1 - pt) * bw * 0.28);
        buf.rect(bx + inset, py, Math.max(2, bw - inset * 2), 1, farTone);
      }
      buf.rect(bx + Math.round(bw * 0.28), by, Math.max(2, Math.round(bw * 0.44)), px1, farEdge);
    } else if (f.kind === 1) {
      const cw = Math.round(bw * 0.64);
      const cx0 = bx + Math.round((bw - cw) * 0.5);
      buf.rect(bx, by + Math.round(bh * 0.14), bw, bh - Math.round(bh * 0.14), farTone);
      buf.rect(cx0, by, cw, Math.round(bh * 0.16), farTone);
      buf.rect(cx0, by, px1, Math.round(bh * 0.16), farEdge);
    } else {
      buf.rect(bx, by, bw, bh, farTone);
      buf.rect(bx, by, px1, bh, farEdge);
    }

    if (f.kind === 3 || i % 3 === 1) {
      const antX = bx + Math.floor(bw * 0.5);
      const antH = Math.round((16 + (i % 2) * 10) * s);
      buf.rect(antX, by - antH, px1, antH, farTone);
      if (Math.sin(timeSec * 3.0 + i * 1.9) > 0.0) {
        buf.ditherHalo(antX, by - antH, Math.round(6 * s), Math.round(6 * s), [255, 76, 118], 0.55 * neonStrength);
        buf.circle(antX, by - antH, Math.max(1, Math.round(1.1 * s)), [255, 116, 146]);
      }
    }

    // Subtle distant horizontal horizon strips
    for (let wy = by + Math.round(14 * s); wy < waterY - Math.round(32 * s); wy += Math.max(5, Math.round(7 * s))) {
      if (hash2(i, wy, 404) < 0.62) continue;
      const bCol = hash2(i, wy, 505) > 0.6 ? mixRgb(farTone, [255, 204, 144], 0.36) : mixRgb(farTone, [112, 218, 255], 0.3);
      buf.rect(bx + Math.round(5 * s), wy, Math.max(2, bw - Math.round(10 * s)), px1, bCol);
    }
  }

  // Far atmospheric Bayer mist veil separating skyline planes
  for (let y = waterY - Math.round(82 * s); y < waterY; y++) {
    const t = clamp((y - (waterY - 82 * s)) / Math.max(1, 82 * s), 0, 1);
    const alpha = t * t * (isSunset ? 0.38 : isDaylight ? 0.34 : 0.48);
    for (let x = 0; x < buf.w; x++) {
      if (alpha * 1.3 > bayerAt(x, y)) {
        buf.blend(x, y, hazeCol, alpha * 0.55);
      }
    }
  }

  // Distant elevated skybridges & glowing two-way hover traffic streams
  const bridgeY = Math.round(waterY * 0.44);
  buf.rect(Math.round(80 * s), bridgeY, Math.round(140 * s), Math.max(2, Math.round(2.5 * s)), [26, 26, 54]);
  buf.rect(Math.round(290 * s), Math.round(waterY * 0.38), Math.round(120 * s), Math.max(2, Math.round(2.5 * s)), [26, 26, 54]);
  const skyLanes = [
    { y: 0.37, spd: 44, dir: 1, col: [255, 224, 148] as RGB, count: 6 },
    { y: 0.43, spd: 32, dir: -1, col: [255, 86, 134] as RGB, count: 5 },
    { y: 0.48, spd: 56, dir: 1, col: [108, 234, 255] as RGB, count: 5 },
  ];
  for (const lane of skyLanes) {
    const ly = Math.round(waterY * lane.y);
    for (let c = 0; c < lane.count; c++) {
      const raw = (c * 96 + timeSec * lane.spd) % (VW + 80);
      const cx = (lane.dir > 0 ? raw - 40 : VW + 40 - raw) * s;
      const tailLen = Math.round(18 * s);
      for (let k = 0; k < tailLen; k++) {
        const f = 1 - k / tailLen;
        buf.blend(cx - lane.dir * k, ly, lane.col, f * f * 0.85 * neonStrength);
      }
      buf.rect(cx, ly, Math.max(2, Math.round(2.2 * s)), Math.max(1, Math.round(1.5 * s)), [255, 252, 238]);
    }
  }

  // 3) Layer 2 — Hero Midground Cyberpunk Towers (CLEAN architectural composition!)
  const cyan: RGB = [62, 232, 255];
  const magenta: RGB = [255, 84, 168];
  const amber: RGB = [255, 198, 86];
  const mint: RGB = [84, 244, 186];
  const violet: RGB = [168, 126, 255];

  interface TowerDef {
    x: number;
    w: number;
    h: number;
    tone: RGB;
    rim: RGB;
    accent: RGB;
    style: "ziggurat" | "brace" | "pagoda" | "holo" | "step";
    billboard?: { kind: number; color: RGB; shape: "square" | "billboard" };
    verticalTube?: boolean;
  }

  // Intentional asymmetric heights & negative sky gaps so sunset/night skyline breathes!
  const towers: readonly TowerDef[] = [
    { x: -2, w: 50, h: 128, tone: [16, 20, 44], rim: [68, 134, 204], accent: cyan, style: "step", verticalTube: true },
    { x: 50, w: 46, h: 96, tone: [24, 22, 50], rim: [168, 86, 156], accent: magenta, style: "brace" },
    { x: 100, w: 60, h: 152, tone: [15, 19, 40], rim: [86, 174, 224], accent: cyan, style: "ziggurat", billboard: { kind: 0, color: amber, shape: "billboard" }, verticalTube: true },
    { x: 164, w: 44, h: 88, tone: [28, 24, 48], rim: [192, 132, 98], accent: amber, style: "pagoda" },
    // Open sky window between x=208 and x=240 reveals distant spire & sunset/moon glow!
    { x: 240, w: 64, h: 162, tone: [14, 17, 38], rim: [154, 92, 218], accent: magenta, style: "holo", billboard: { kind: 2, color: violet, shape: "square" }, verticalTube: true },
    { x: 308, w: 48, h: 106, tone: [18, 26, 52], rim: [72, 178, 176], accent: mint, style: "brace" },
    { x: 360, w: 56, h: 138, tone: [18, 20, 46], rim: [186, 92, 168], accent: magenta, style: "step", billboard: { kind: 1, color: cyan, shape: "billboard" }, verticalTube: true },
    { x: 420, w: 64, h: 118, tone: [20, 24, 50], rim: [192, 138, 96], accent: amber, style: "ziggurat" },
  ];

  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    const bx = Math.round(t.x * s);
    const bw = Math.round(t.w * s);
    const bh = Math.round(t.h * s);
    const by = waterY - bh;
    const baseTone = mixRgb(t.tone, citySky[2], isDaylight ? 0.25 : 0.08);
    const shadeTone = scaleRgb(baseTone, 0.72);
    const rimTone = mixRgb(t.rim, d.sunTint, isSunset ? 0.34 : 0.08);

    buf.rect(bx, by, bw, bh, baseTone);
    const sideW = Math.max(2, Math.round(bw * 0.24));
    buf.rect(bx + bw - sideW, by, sideW, bh, shadeTone);
    buf.rect(bx, by, px1, bh, rimTone);
    // Crisp crown edge glow
    buf.ditherHalo(bx + bw * 0.5, by, bw * 0.58, Math.round(7 * s), t.accent, 0.28 * neonStrength);
    buf.rect(bx, by, bw, Math.max(1, Math.round(1.8 * s)), t.accent);

    if (t.style === "ziggurat") {
      const cap1W = Math.round(bw * 0.68);
      const cap1H = Math.round(11 * s);
      buf.rect(bx + Math.round((bw - cap1W) * 0.5), by - cap1H, cap1W, cap1H, baseTone);
      buf.rect(bx + Math.round((bw - cap1W) * 0.5), by - cap1H, cap1W, px1, t.accent);
      const cap2W = Math.round(bw * 0.36);
      const cap2H = Math.round(8 * s);
      buf.rect(bx + Math.round((bw - cap2W) * 0.5), by - cap1H - cap2H, cap2W, cap2H, shadeTone);
      const sx0 = bx + Math.floor(bw * 0.5);
      buf.rect(sx0, by - cap1H - cap2H - Math.round(16 * s), px1, Math.round(16 * s), rimTone);
      if (Math.sin(timeSec * 2.8 + i) > 0) {
        buf.ditherHalo(sx0, by - cap1H - cap2H - Math.round(16 * s), Math.round(7 * s), Math.round(7 * s), [255, 84, 128], 0.65 * neonStrength);
      }
    } else if (t.style === "brace") {
      const stepY = Math.max(10, Math.round(20 * s));
      for (let yy = by + Math.round(6 * s); yy < waterY - Math.round(46 * s); yy += stepY) {
        buf.blendLine(bx + px1, yy, bx + bw - sideW, yy + stepY, [92, 124, 178], 0.45);
        buf.blendLine(bx + bw - sideW, yy, bx + px1, yy + stepY, [92, 124, 178], 0.45);
      }
    } else if (t.style === "pagoda") {
      const rw = bw + Math.round(12 * s);
      const rx0 = bx - Math.round(6 * s);
      for (let dy = 0; dy < Math.round(10 * s); dy++) {
        const pt = dy / Math.max(1, 10 * s);
        const span = Math.round(bw * 0.4 + pt * (rw * 0.58 - bw * 0.4));
        const cx0 = bx + Math.round(bw * 0.5);
        buf.rect(cx0 - span, by - Math.round(10 * s) + dy, span * 2, 1, [34, 24, 48]);
      }
      buf.rect(rx0, by, rw, Math.max(1, Math.round(1.6 * s)), amber);
      buf.rect(rx0 - px1, by - Math.round(2.5 * s), px1 * 2, Math.round(2.5 * s), magenta);
      buf.rect(rx0 + rw - px1, by - Math.round(2.5 * s), px1 * 2, Math.round(2.5 * s), magenta);
    } else if (t.style === "holo") {
      const hcx = bx + bw * 0.5;
      const hcy = by - Math.round(15 * s) + Math.sin(timeSec * 1.8) * 1.6 * s;
      buf.ditherHalo(hcx, hcy, Math.round(28 * s), Math.round(11 * s), magenta, 0.52 * neonStrength);
      for (let a = 0; a < 56; a++) {
        const ang = (a / 56) * Math.PI * 2 + timeSec * 1.2;
        const hx = hcx + Math.cos(ang) * 20 * s;
        const hy = hcy + Math.sin(ang) * 5.2 * s;
        buf.set(hx, hy, Math.sin(ang) > 0 ? cyan : magenta);
        buf.set(hx, hy + 1, Math.sin(ang) > 0 ? cyan : magenta);
      }
      for (let yy = by - Math.round(13 * s); yy < by; yy++) {
        const beamA = ((yy - (by - 13 * s)) / Math.max(1, 13 * s)) * 0.24;
        buf.blendRect(hcx - Math.round(8 * s), yy, Math.round(16 * s), 1, cyan, beamA * neonStrength);
      }
    } else {
      buf.rect(bx + Math.round(bw * 0.14), by - Math.round(6 * s), Math.round(bw * 0.28), Math.round(6 * s), shadeTone);
      buf.rect(bx + Math.round(bw * 0.56), by - Math.round(9 * s), Math.round(bw * 0.22), Math.round(9 * s), baseTone);
    }

    // Cohesive horizontal ribbon windows (authentic modern skyline lighting!)
    const wRowStep = Math.max(5, Math.round(7 * s));
    const winH = Math.max(2, Math.round(2.4 * s));
    for (let wy = by + Math.round(10 * s); wy < waterY - Math.round(44 * s); wy += wRowStep) {
      const floorHash = hash2(i, Math.floor(wy / wRowStep), 311);
      if (floorHash < 0.34) continue;
      // Lit architectural ribbon strip
      const warmFloor = floorHash > 0.7;
      const winCol: RGB = warmFloor
        ? mixRgb([255, 194, 122], [255, 232, 168], hash2(i, wy, 409))
        : floorHash > 0.52
          ? [118, 224, 255]
          : [176, 174, 246];
      const finalWin = isDaylight ? mixRgb(winCol, citySky[2], 0.48) : winCol;
      const faceW = bw - sideW - Math.round(6 * s);
      const segments = 2 + (Math.floor(floorHash * 10) % 2);
      const segW = Math.floor(faceW / segments);
      for (let sg = 0; sg < segments; sg++) {
        if (hash2(i * 13 + sg, wy, 709) < 0.32) continue;
        const wx = bx + Math.round(4 * s) + sg * segW + 1;
        buf.rect(wx, wy, Math.max(3, segW - Math.round(4 * s)), winH, finalWin);
      }
    }

    // Selective iconic rooftop/facade neon billboard (ONLY 3 across entire city — super clean!)
    if (t.billboard) {
      const bb = t.billboard;
      const sCol = bb.color;
      const coreCol = mixRgb(sCol, [255, 252, 240], 0.72);
      const bW = Math.round((bb.shape === "billboard" ? 30 : 22) * s);
      const bH = Math.round((bb.shape === "billboard" ? 18 : 22) * s);
      const bX = bx + Math.round((bw - sideW - bW) * 0.5);
      const bY = by + Math.round(bh * 0.2);
      if (bY + bH < waterY - Math.round(52 * s)) {
        buf.ditherHalo(bX + bW * 0.5, bY + bH * 0.5, bW * 1.15, bH * 1.15, sCol, 0.55 * neonStrength);
        buf.rect(bX, bY, bW, bH, [12, 16, 36]);
        buf.rect(bX, bY, bW, px1, sCol);
        buf.rect(bX, bY + bH - px1, bW, px1, sCol);
        buf.rect(bX, bY, px1, bH, sCol);
        buf.rect(bX + bW - px1, bY, px1, bH, sCol);
        drawNeonSignIcon(buf, bX + bW * 0.5, bY + bH * 0.5, Math.min(bW, bH) * 0.36, bb.kind, sCol, coreCol);
      }
    }

    // Slim glowing vertical neon accent tube on hero towers
    if (t.verticalTube) {
      const stripX = bx + Math.round(bw - sideW - 3 * s);
      const stripTop = by + Math.round(bh * 0.14);
      const stripH = Math.round(bh * 0.42);
      buf.ditherHalo(stripX, stripTop + stripH * 0.5, Math.round(11 * s), stripH * 0.56, t.accent, 0.44 * neonStrength);
      buf.rect(stripX, stripTop, Math.max(1, Math.round(2 * s)), stripH, t.accent);
      buf.rect(stripX, stripTop + 1, px1, stripH - 2, mixRgb(t.accent, [255, 255, 255], 0.45));
    }
  }

  // 4) Unobstructed Elevated Monorail Viaduct & Bullet Train (clearly visible above stalls!)
  const railY = Math.round(buf.h * 0.52);
  const railH = Math.round(6 * s);
  buf.rect(0, railY, buf.w, railH, [24, 28, 52]);
  buf.rect(0, railY, buf.w, px1, [112, 142, 196]);
  buf.blendRect(0, railY + railH - px1, buf.w, px1, cyan, 0.62 * neonStrength);
  for (let px = Math.round(52 * s); px < buf.w; px += Math.round(116 * s)) {
    const pw = Math.round(8 * s);
    buf.rect(px, railY + railH, pw, waterY - railY - railH, [20, 24, 46]);
    buf.rect(px, railY + railH, px1, waterY - railY - railH, [72, 92, 138]);
  }
  const trainW = Math.round(116 * s);
  const trainH = Math.round(11 * s);
  const tx = Math.round((((timeSec * 62) % (VW + 200)) - 120) * s);
  buf.ditherHalo(tx + trainW * 0.5, railY - trainH * 0.5, trainW * 0.66, trainH * 1.5, cyan, 0.36 * neonStrength);
  buf.blendRect(tx - Math.round(32 * s), railY - Math.round(4 * s), Math.round(32 * s), Math.round(2 * s), magenta, 0.62 * neonStrength);
  buf.rect(tx, railY - trainH, trainW - Math.round(9 * s), trainH, [228, 236, 250]);
  buf.rect(tx, railY - trainH, trainW - Math.round(9 * s), Math.max(1, Math.round(2 * s)), [255, 255, 255]);
  for (let dy = 0; dy < trainH; dy++) {
    const ext = Math.round((dy / trainH) * 10 * s);
    buf.rect(tx + trainW - Math.round(9 * s), railY - trainH + dy, ext, 1, dy < trainH * 0.46 ? [36, 54, 96] : [228, 236, 250]);
  }
  buf.rect(tx, railY - Math.round(3 * s), trainW, Math.max(1, Math.round(2 * s)), magenta);
  for (let wx = tx + Math.round(7 * s); wx < tx + trainW - Math.round(16 * s); wx += Math.round(10 * s)) {
    buf.rect(wx, railY - Math.round(8 * s), Math.round(6 * s), Math.round(3.5 * s), [255, 232, 152]);
  }
  buf.ditherHalo(tx + trainW + Math.round(5 * s), railY - Math.round(4 * s), Math.round(24 * s), Math.round(8 * s), [255, 248, 206], 0.78 * neonStrength);

  // 5) Foreground Canal Quay Wall, Staggered Izakaya Stalls & Lantern Glow
  const quayY = waterY - Math.round(9 * s);
  buf.rect(0, quayY, buf.w, Math.round(9 * s), [22, 26, 46]);
  buf.rect(0, quayY, buf.w, px1, [88, 108, 152]);
  for (let qx = 0; qx < buf.w; qx += Math.max(8, Math.round(18 * s))) {
    buf.rect(qx, quayY + px1, px1, Math.round(8 * s), [12, 14, 28]);
  }
  const railTop = quayY - Math.round(6 * s);
  buf.rect(0, railTop, buf.w, px1, [68, 86, 126]);
  for (let rx = Math.round(6 * s); rx < buf.w; rx += Math.round(16 * s)) {
    buf.rect(rx, railTop, px1, Math.round(6 * s), [48, 62, 96]);
  }

  // Draped catenary utility cables
  const drawCable = (x0: number, y0: number, x1: number, y1: number, sag: number) => {
    const steps = 24;
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps;
      const t1 = (k + 1) / steps;
      buf.blendLine(
        lerp(x0, x1, t0) * s,
        (lerp(y0, y1, t0) + Math.sin(t0 * Math.PI) * sag) * s,
        lerp(x0, x1, t1) * s,
        (lerp(y0, y1, t1) + Math.sin(t1 * Math.PI) * sag) * s,
        [14, 18, 34],
        0.78,
      );
    }
  };
  drawCable(0, 154, 108, 158, 6);
  drawCable(108, 158, 250, 153, 8);
  drawCable(250, 153, 366, 158, 7);
  drawCable(366, 158, 480, 152, 6);

  // Staggered cozy Neo-Tokyo stalls with crisp glowing vertical neon edges & warm interiors
  const stalls = [
    { x: 18, w: 68, h: 27, roof: [176, 48, 74] as RGB, glow: [255, 196, 104] as RGB, lantern: [255, 92, 74] as RGB, noren: [188, 52, 68] as RGB, steam: true },
    { x: 126, w: 62, h: 24, roof: [34, 118, 152] as RGB, glow: [98, 226, 255] as RGB, lantern: [98, 232, 255] as RGB, noren: [36, 98, 136] as RGB, steam: false },
    { x: 272, w: 74, h: 29, roof: [198, 104, 44] as RGB, glow: [255, 208, 112] as RGB, lantern: [255, 178, 82] as RGB, noren: [172, 76, 38] as RGB, steam: true },
    { x: 388, w: 68, h: 25, roof: [132, 62, 162] as RGB, glow: [255, 138, 212] as RGB, lantern: [255, 116, 196] as RGB, noren: [116, 48, 138] as RGB, steam: false },
  ];

  for (let si = 0; si < stalls.length; si++) {
    const sh = stalls[si];
    const sx = Math.round(sh.x * s);
    const sw = Math.round(sh.w * s);
    const shH = Math.round(sh.h * s);
    const sy = quayY - shH;

    buf.ditherHalo(sx + sw * 0.5, sy + Math.round(shH * 0.65), sw * 0.72, Math.round(22 * s), sh.glow, 0.36 * neonStrength);
    buf.rect(sx, sy, sw, shH, [16, 18, 36]);

    // Pitched curved stall eave
    const roofH = Math.round(6 * s);
    buf.rect(sx - Math.round(3 * s), sy + Math.round(2 * s), sw + Math.round(6 * s), roofH - Math.round(2 * s), sh.roof);
    buf.rect(sx - Math.round(5 * s), sy, sw + Math.round(10 * s), Math.max(2, Math.round(2.2 * s)), scaleRgb(sh.roof, 1.32));
    buf.rect(sx - Math.round(6 * s), sy - px1, Math.round(3 * s), px1 * 2, sh.glow);
    buf.rect(sx + sw + Math.round(3 * s), sy - px1, Math.round(3 * s), px1 * 2, sh.glow);

    // Warm interior room glow + counter silhouettes + noren curtain
    const gx = sx + Math.round(5 * s);
    const gy = sy + roofH + px1;
    const gw = sw - Math.round(10 * s);
    const gh = shH - roofH - Math.round(3 * s);
    buf.rect(gx, gy, gw, gh, mixRgb([28, 22, 42], sh.glow, 0.56));
    buf.rect(gx, gy, gw, Math.round(gh * 0.48), mixRgb([36, 28, 52], sh.glow, 0.9));
    buf.rect(gx, gy + Math.round(gh * 0.66), gw, Math.round(gh * 0.34), [26, 20, 38]);
    for (let st = gx + Math.round(7 * s); st < gx + gw - Math.round(8 * s); st += Math.round(12 * s)) {
      buf.circle(st + 2 * s, gy + Math.round(gh * 0.52), Math.max(1.5, 2.1 * s), [22, 18, 34]);
      buf.rect(st, gy + Math.round(gh * 0.58), Math.round(4 * s), Math.round(gh * 0.4), [22, 18, 34]);
    }
    const panels = 4;
    const pw = Math.floor(gw / panels);
    for (let p = 0; p < panels; p++) {
      buf.rect(gx + p * pw + 1, gy, Math.max(2, pw - 2), Math.round(gh * 0.3), sh.noren);
      buf.rect(gx + p * pw + 1, gy + Math.round(gh * 0.25), Math.max(2, pw - 2), 1, mixRgb(sh.noren, [255, 244, 224], 0.48));
    }
    // Swaying paper chochin lanterns
    const sway = Math.round(Math.sin(timeSec * 2.1 + si * 1.4) * 1.1 * s);
    for (const lx of [sx + Math.round(6 * s), sx + sw - Math.round(11 * s)]) {
      buf.rect(lx + sway, sy + roofH, Math.round(5 * s), Math.round(6.5 * s), sh.lantern);
      buf.rect(lx + sway + 1, sy + roofH + 1, Math.max(1, Math.round(3 * s)), Math.max(2, Math.round(4.5 * s)), mixRgb(sh.lantern, [255, 250, 234], 0.62));
    }

    if (sh.steam) {
      for (let st = 0; st < 4; st++) {
        const life = (timeSec * 0.55 + st * 0.25 + si * 0.13) % 1;
        const stx = sx + sw * 0.48 + Math.sin(life * Math.PI * 2 + st) * 3.5 * s;
        const sty = sy - Math.round(2 * s) - life * 16 * s;
        buf.ditherEllipse(stx, sty, (2.2 + life * 2.8) * s, (1.5 + life * 1.8) * s, [242, 228, 240], (1 - life) * 0.36);
      }
    }
  }

  // Glowing vending machine tucked in open promenade gap
  const vmx = Math.round(218 * s);
  const vmy = quayY - Math.round(17 * s);
  buf.ditherHalo(vmx + 5 * s, vmy + 8 * s, Math.round(14 * s), Math.round(14 * s), cyan, 0.48 * neonStrength);
  buf.rect(vmx, vmy, Math.round(10 * s), Math.round(17 * s), [36, 48, 84]);
  buf.rect(vmx + 1, vmy + Math.round(2 * s), Math.round(8 * s), Math.round(8 * s), [196, 246, 255]);
  buf.rect(vmx + 1, vmy + Math.round(12 * s), Math.round(8 * s), Math.round(3 * s), magenta);

  // Warm quay streetlamps with soft rain-halo cones
  for (const lx of [104, 248, 366]) {
    const px = Math.round(lx * s);
    buf.rect(px, quayY - Math.round(35 * s), Math.max(2, Math.round(2.4 * s)), Math.round(35 * s), [34, 40, 66]);
    buf.rect(px - Math.round(2 * s), quayY - Math.round(36 * s), Math.round(6 * s), Math.round(2.2 * s), [52, 62, 92]);
    buf.ditherHalo(px + s, quayY - Math.round(33 * s), Math.round(22 * s), Math.round(24 * s), [255, 214, 122], 0.56 * neonStrength);
    buf.rect(px - Math.round(2 * s), quayY - Math.round(34 * s), Math.round(6 * s), Math.round(2.2 * s), [255, 248, 214]);
  }

  // 6) Silky Mirror-Like Wet Canal Water (horizontally smeared vertical neon ribbons — zero noisy confetti!)
  const waterBase: RGB = isSunset ? [26, 18, 42] : isDaylight ? [34, 52, 82] : [9, 13, 28];
  for (let y = waterY; y < buf.h; y++) {
    const t = (y - waterY) / Math.max(1, buf.h - waterY);
    const mirrorY = clamp(waterY - 1 - Math.round((y - waterY) * 1.4), 0, waterY - 1);
    const wave = Math.sin(y * 0.48 - timeSec * 3.2) * (1.2 + t * 3.6) * s;
    const bandTick = Math.sin(y * 0.9 - timeSec * 2.4) > 0.35;
    for (let x = 0; x < buf.w; x++) {
      // Soft 3-tap horizontal blur smears reflected lights into silky Blade-Runner neon streaks!
      const sx0 = clamp(Math.round(x + wave), 0, buf.w - 1);
      const sxL = clamp(sx0 - 2, 0, buf.w - 1);
      const sxR = clamp(sx0 + 2, 0, buf.w - 1);
      const c0 = buf.get(sx0, mirrorY);
      const cL = buf.get(sxL, mirrorY);
      const cR = buf.get(sxR, mirrorY);
      const avg: RGB = [
        Math.round((c0[0] * 2 + cL[0] + cR[0]) * 0.25),
        Math.round((c0[1] * 2 + cL[1] + cR[1]) * 0.25),
        Math.round((c0[2] * 2 + cL[2] + cR[2]) * 0.25),
      ];
      const reflMix = clamp(0.72 - t * 0.28 + (bandTick ? 0.14 : -0.06), 0.18, 0.88);
      let col = ditherPick(mixRgb(waterBase, avg, reflMix), waterBase, t * 0.38, x, y);
      if (y <= waterY + 1) {
        col = mixRgb(col, [128, 192, 232], 0.42);
      } else if (bandTick && rgbLuminance(avg) > 0.48 && (x + Math.round(wave)) % 3 === 0) {
        col = mixRgb(col, [255, 246, 234], 0.24 * (1 - t * 0.6));
      }
      buf.set(x, y, col);
    }
  }

  // Animated raindrop ripple rings on wet canal surface
  if (weather === "rain" || weather === "storm") {
    for (let r = 0; r < 10; r++) {
      const life = (timeSec * 1.3 + r * 0.37) % 1;
      const rx = hash2(r, Math.floor(timeSec * 0.6 + r * 0.37), 818) * buf.w;
      const ry = waterY + (0.14 + hash2(r, 9, 919) * 0.76) * (buf.h - waterY);
      const radX = (2 + life * 9) * s;
      const radY = (0.8 + life * 2.6) * s;
      const a = (1 - life) * 0.55;
      const rCol: RGB = r % 3 === 0 ? cyan : r % 3 === 1 ? magenta : [230, 242, 255];
      for (let ang = 0; ang < 16; ang++) {
        const th = (ang / 16) * Math.PI * 2;
        buf.blend(rx + Math.cos(th) * radX, ry + Math.sin(th) * radY, rCol, a);
      }
    }
  }

  drawWeatherParticles(buf, weather, timeSec, waterY);
}

/* -------------------------------------------------------------------------- */
/* React Component                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Painterly animated Canvas 2D pixel landscape block supporting 8/16/32/64-bit presets,
 * continuous 24h lighting (`hour`), Bayer 4x4 dithering, weather, and SSR/jsdom safety.
 */
export function PixelScene({
  scene = "meadow",
  weather = "sunny",
  timeOfDay = "day",
  hour,
  bitDepth = "32bit",
  width,
  height,
  animated = true,
  className,
  children,
  ...rest
}: PixelSceneProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const presetRes = SCENE_RESOLUTIONS[bitDepth];
  const resolvedWidth = width ?? presetRes.width;
  const resolvedHeight = height ?? presetRes.height;

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    return undefined;
  }, []);

  const shouldAnimate = animated && !reducedMotion;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const buf = new SceneBuffer(resolvedWidth, resolvedHeight);
    let imageData: ImageData | null = null;

    const renderFrame = (timeSec: number) => {
      if (!ctx) return;
      const lightningCycle = timeSec % 4.4;
      const lightningFlash =
        weather === "storm" && lightningCycle > 1.8 && lightningCycle < 2.02
          ? Math.max(0, 1 - (lightningCycle - 1.8) / 0.22)
          : 0;
      const d = resolveDiurnalState(hour, timeOfDay, weather, lightningFlash);

      buf.data.fill(0);
      if (scene === "meadow") {
        renderMeadowScene(buf, d, weather, timeSec, lightningFlash);
      } else if (scene === "cottage") {
        renderCottageScene(buf, d, weather, timeSec, lightningFlash);
      } else if (scene === "castle") {
        renderCastleScene(buf, d, weather, timeSec, lightningFlash);
      } else {
        renderCybercityScene(buf, d, weather, timeSec, lightningFlash);
      }

      if (typeof ctx.clearRect === "function") {
        ctx.clearRect(0, 0, resolvedWidth, resolvedHeight);
      }
      imageData = buf.flush(ctx, imageData);
    };

    return startViewportRafLoop({
      element: canvas,
      enabled: shouldAnimate,
      targetFps: 24,
      initialTime: shouldAnimate ? 0 : 2.4,
      onFrame: (timeSec) => {
        renderFrame(timeSec);
      },
    });
  }, [scene, weather, timeOfDay, hour, resolvedWidth, resolvedHeight, shouldAnimate]);

  const fallbackBg = React.useMemo(
    () => getFallbackBackground(hour, timeOfDay, weather),
    [hour, timeOfDay, weather],
  );

  return (
    <div
      role="img"
      aria-label={`Pixel ${scene} scene (${bitDepth}), ${weather} weather at ${hour !== undefined ? `${Math.round(hour)}h` : timeOfDay}`}
      data-scene={scene}
      data-weather={weather}
      data-time={timeOfDay}
      data-bit-depth={bitDepth}
      data-resolution={`${resolvedWidth}x${resolvedHeight}`}
      data-animated={shouldAnimate ? "true" : "false"}
      className={cn(
        "relative overflow-hidden border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] select-none",
        className,
      )}
      style={{ background: fallbackBg, aspectRatio: `${resolvedWidth} / ${resolvedHeight}` }}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        width={resolvedWidth}
        height={resolvedHeight}
        className="nb-pixelated block h-full w-full"
        style={{ imageRendering: "pixelated" }}
        aria-hidden="true"
      />
      {children ? (
        <div className="pointer-events-none absolute inset-0">{children}</div>
      ) : null}
    </div>
  );
}
