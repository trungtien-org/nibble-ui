/**
 * @registry
 * name="pixel-living-card"
 * type="block"
 * title="Pixel Living Card"
 * description="Interactive 24-hour living pixel world cards (alpine weather, sacred tree, celestial sun/moon, bloom garden) with real-time Bayer-dithered lighting scrubber."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4, drawDitherBand } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelLivingWorld =
  | "alpine-weather"
  | "sacred-tree"
  | "celestial-sky"
  | "bloom-garden";

export type PixelLivingWeather =
  | "sunny"
  | "cloudy"
  | "rain"
  | "snow"
  | "storm";

export type PixelLivingSeason = "spring" | "summer" | "autumn" | "winter";

export type PixelLivingLocale = "en" | "vi";

export interface PixelLivingCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  world?: PixelLivingWorld;
  defaultWorld?: PixelLivingWorld;
  onWorldChange?: (world: PixelLivingWorld) => void;
  hour?: number;
  defaultHour?: number;
  onHourChange?: (hour: number) => void;
  autoPlay?: boolean;
  onAutoPlayChange?: (playing: boolean) => void;
  weather?: PixelLivingWeather;
  season?: PixelLivingSeason;
  bitDepth?: PixelBitDepth;
  locale?: PixelLivingLocale;
  location?: string;
  temperatureC?: number;
  showWorldSwitcher?: boolean;
  showScrubber?: boolean;
  animated?: boolean;
  className?: string;
}

export type PixelWeatherWorldProps = Omit<
  PixelLivingCardProps,
  "world" | "defaultWorld"
>;
export type PixelTreeCardProps = Omit<
  PixelLivingCardProps,
  "world" | "defaultWorld"
>;
export type PixelCelestialCardProps = Omit<
  PixelLivingCardProps,
  "world" | "defaultWorld"
>;
export type PixelGardenCardProps = Omit<
  PixelLivingCardProps,
  "world" | "defaultWorld"
>;

/* -------------------------------------------------------------------------- */
/* Resolution, Color & Dither Utilities                                       */
/* -------------------------------------------------------------------------- */

const VW = 240;
const VH = 320;

const BIT_DEPTH_CANVAS: Record<PixelBitDepth, { w: number; h: number }> = {
  "8bit": { w: 120, h: 160 },
  "16bit": { w: 180, h: 240 },
  "32bit": { w: 240, h: 320 },
  "64bit": { w: 320, h: 426 },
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
  const n = parseInt(clean, 16);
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
  const r = clamp(Math.round(c[0]), 0, 255).toString(16).padStart(2, "0");
  const g = clamp(Math.round(c[1]), 0, 255).toString(16).padStart(2, "0");
  const b = clamp(Math.round(c[2]), 0, 255).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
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
  const local = scaled - idx;
  return ditherPick(stops[idx], stops[idx + 1], local, x, y);
}

/* -------------------------------------------------------------------------- */
/* Fast PixelBuffer (Virtual 240x320 -> scaled down cleanly per bitDepth)     */
/* -------------------------------------------------------------------------- */

class PixelBuffer {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8ClampedArray;
  private readonly sx: number;
  private readonly sy: number;

  constructor(w: number, h: number, data: Uint8ClampedArray) {
    this.w = w;
    this.h = h;
    this.data = data;
    this.sx = w / VW;
    this.sy = h / VH;
  }

  /** Map virtual X (0..240) to actual pixel X. */
  px(vx: number): number {
    return Math.floor(vx * this.sx);
  }

  /** Map virtual Y (0..320) to actual pixel Y. */
  py(vy: number): number {
    return Math.floor(vy * this.sy);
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

  blend(x: number, y: number, c: RGB, alpha: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const a = clamp(alpha, 0, 1);
    if (a <= 0) return;
    const i = (iy * this.w + ix) * 4;
    const inv = 1 - a;
    this.data[i] = Math.round(this.data[i] * inv + c[0] * a);
    this.data[i + 1] = Math.round(this.data[i + 1] * inv + c[1] * a);
    this.data[i + 2] = Math.round(this.data[i + 2] * inv + c[2] * a);
    this.data[i + 3] = 255;
  }

  ditherSet(x: number, y: number, c: RGB, prob: number): void {
    if (prob <= 0) return;
    if (prob >= 1 || prob > bayerAt(x, y)) {
      this.set(x, y, c);
    }
  }

  getRgb(x: number, y: number): RGB {
    const ix = clamp(x | 0, 0, this.w - 1);
    const iy = clamp(y | 0, 0, this.h - 1);
    const i = (iy * this.w + ix) * 4;
    return [this.data[i], this.data[i + 1], this.data[i + 2]];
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

  circle(cx: number, cy: number, r: number, c: RGB): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        if (dx * dx + dy * dy <= r2) {
          this.set(px, py, c);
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
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      const dy2 = dy * dy * invRy2;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        if (dx * dx * invRx2 + dy2 <= 1) {
          this.set(px, py, c);
        }
      }
    }
  }

  ditherEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    c: RGB,
    prob: number,
  ): void {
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
        if (dx * dx * invRx2 + dy2 <= 1 && prob > bayerAt(px, py)) {
          this.set(px, py, c);
        }
      }
    }
  }

  blendEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    c: RGB,
    alpha: number,
  ): void {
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
        if (dx * dx * invRx2 + dy2 <= 1) {
          this.blend(px, py, c, alpha);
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
    const r = Math.max(0, thickness - 1);
    while (true) {
      if (r === 0) {
        this.set(ix0, iy0, c);
      } else {
        this.rect(ix0, iy0, thickness, thickness, c);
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
    const maxY = Math.min(this.h, yEnd | 0);
    const denom = Math.max(1, maxY - 1);
    for (let y = 0; y < maxY; y++) {
      const t = y / denom;
      for (let x = 0; x < this.w; x++) {
        this.set(x, y, sampleStops(stops, t, x, y));
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Continuous 24h Diurnal Color Ramp                                          */
/* -------------------------------------------------------------------------- */

interface DiurnalKeyframe {
  hour: number;
  sky: readonly [RGB, RGB, RGB, RGB];
  sunTint: RGB;
  ambientTint: RGB;
  ambientStrength: number; // 0 = bright neutral day, 1 = deep night
  starAlpha: number;
  lightGlow: number; // cabin windows, lanterns, fireflies
  isLightSky: boolean; // used for HUD contrast
}

const DIURNAL_KEYFRAMES: readonly DiurnalKeyframe[] = [
  {
    hour: 0,
    sky: [
      hexToRgb("#080C22"),
      hexToRgb("#0F1638"),
      hexToRgb("#192250"),
      hexToRgb("#26306B"),
    ],
    sunTint: hexToRgb("#DDE8FF"),
    ambientTint: hexToRgb("#10173A"),
    ambientStrength: 0.72,
    starAlpha: 1,
    lightGlow: 1,
    isLightSky: false,
  },
  {
    hour: 4.5,
    sky: [
      hexToRgb("#12173A"),
      hexToRgb("#232559"),
      hexToRgb("#46356C"),
      hexToRgb("#7B4D78"),
    ],
    sunTint: hexToRgb("#FFCBA8"),
    ambientTint: hexToRgb("#24204A"),
    ambientStrength: 0.56,
    starAlpha: 0.72,
    lightGlow: 0.85,
    isLightSky: false,
  },
  {
    // Exact Dawn palette requested: #FEE2CE -> #FDD2C7 -> #FCA3A4 -> #E78DA5
    hour: 6.2,
    sky: [
      hexToRgb("#E78DA5"),
      hexToRgb("#FCA3A4"),
      hexToRgb("#FDD2C7"),
      hexToRgb("#FEE2CE"),
    ],
    sunTint: hexToRgb("#FFE6C2"),
    ambientTint: hexToRgb("#F7A99A"),
    ambientStrength: 0.22,
    starAlpha: 0.14,
    lightGlow: 0.35,
    isLightSky: true,
  },
  {
    // Exact Morning Haze palette requested: #B7E3FB -> #ABE0FD -> #B7CAFA -> #E4C3EA
    hour: 9,
    sky: [
      hexToRgb("#B7E3FB"),
      hexToRgb("#ABE0FD"),
      hexToRgb("#B7CAFA"),
      hexToRgb("#E4C3EA"),
    ],
    sunTint: hexToRgb("#FFF6D6"),
    ambientTint: hexToRgb("#C8E4FB"),
    ambientStrength: 0.08,
    starAlpha: 0,
    lightGlow: 0,
    isLightSky: true,
  },
  {
    hour: 12.5,
    sky: [
      hexToRgb("#2174D4"),
      hexToRgb("#479CEE"),
      hexToRgb("#7EC4FA"),
      hexToRgb("#C2E8FF"),
    ],
    sunTint: hexToRgb("#FFF9DE"),
    ambientTint: hexToRgb("#FFFFFF"),
    ambientStrength: 0,
    starAlpha: 0,
    lightGlow: 0,
    isLightSky: false,
  },
  {
    hour: 15.5,
    sky: [
      hexToRgb("#2A6DB8"),
      hexToRgb("#5496D6"),
      hexToRgb("#94BEE8"),
      hexToRgb("#EBD1B5"),
    ],
    sunTint: hexToRgb("#FFE699"),
    ambientTint: hexToRgb("#FCD5A4"),
    ambientStrength: 0.12,
    starAlpha: 0,
    lightGlow: 0.08,
    isLightSky: false,
  },
  {
    hour: 17.6,
    sky: [
      hexToRgb("#3D2B66"),
      hexToRgb("#9C3E6B"),
      hexToRgb("#EB6D4F"),
      hexToRgb("#FFC26B"),
    ],
    sunTint: hexToRgb("#FFD166"),
    ambientTint: hexToRgb("#E0664F"),
    ambientStrength: 0.3,
    starAlpha: 0.16,
    lightGlow: 0.55,
    isLightSky: false,
  },
  {
    hour: 19.2,
    sky: [
      hexToRgb("#171940"),
      hexToRgb("#382861"),
      hexToRgb("#7A3E6B"),
      hexToRgb("#C86B6B"),
    ],
    sunTint: hexToRgb("#FFA675"),
    ambientTint: hexToRgb("#281D4D"),
    ambientStrength: 0.54,
    starAlpha: 0.65,
    lightGlow: 0.9,
    isLightSky: false,
  },
  {
    hour: 21,
    sky: [
      hexToRgb("#0A0F28"),
      hexToRgb("#121A40"),
      hexToRgb("#1E2859"),
      hexToRgb("#2D3873"),
    ],
    sunTint: hexToRgb("#DCE8FF"),
    ambientTint: hexToRgb("#10173A"),
    ambientStrength: 0.7,
    starAlpha: 0.98,
    lightGlow: 1,
    isLightSky: false,
  },
  {
    hour: 24,
    sky: [
      hexToRgb("#080C22"),
      hexToRgb("#0F1638"),
      hexToRgb("#192250"),
      hexToRgb("#26306B"),
    ],
    sunTint: hexToRgb("#DDE8FF"),
    ambientTint: hexToRgb("#10173A"),
    ambientStrength: 0.72,
    starAlpha: 1,
    lightGlow: 1,
    isLightSky: false,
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
  /** 0 = deep night, 1 = full midday sun */
  dayFactor: number;
  /** -1 (east/dawn) -> 0 (noon) -> +1 (west/dusk) */
  sunXNorm: number;
  /** 0..1 elevation above horizon during day */
  sunHeight: number;
  isDay: boolean;
  /** 0..1 flower petal openness */
  bloomFactor: number;
  skyLuminance: number;
  isLightSky: boolean;
}

function rgbLuminance(c: RGB): number {
  return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
}

function computeDiurnalState(
  rawHour: number,
  weather: PixelLivingWeather,
  lightningFlash: number,
): DiurnalState {
  const hour = wrapHour(rawHour);

  let a = DIURNAL_KEYFRAMES[0];
  let b = DIURNAL_KEYFRAMES[DIURNAL_KEYFRAMES.length - 1];
  for (let i = 0; i < DIURNAL_KEYFRAMES.length - 1; i++) {
    const k0 = DIURNAL_KEYFRAMES[i];
    const k1 = DIURNAL_KEYFRAMES[i + 1];
    if (hour >= k0.hour && hour <= k1.hour) {
      a = k0;
      b = k1;
      break;
    }
  }

  const span = Math.max(0.0001, b.hour - a.hour);
  const t = smoothstep(0, 1, (hour - a.hour) / span);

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

  // Weather atmospheric adjustments
  if (weather === "cloudy") {
    const slate: RGB = [118, 134, 156];
    for (let i = 0; i < 4; i++) sky[i] = mixRgb(sky[i], scaleRgb(slate, 0.45 + 0.55 * rgbLuminance(sky[i])), 0.48);
    starAlpha *= 0.2;
    ambientStrength = Math.max(ambientStrength, 0.2);
  } else if (weather === "rain") {
    const rainTone: RGB = [66, 84, 112];
    for (let i = 0; i < 4; i++) sky[i] = mixRgb(sky[i], scaleRgb(rainTone, 0.35 + 0.75 * rgbLuminance(sky[i])), 0.62);
    starAlpha *= 0.08;
    ambientTint = mixRgb(ambientTint, [36, 48, 72], 0.5);
    ambientStrength = Math.min(0.82, ambientStrength + 0.22);
    lightGlow = Math.min(1, lightGlow + 0.35);
  } else if (weather === "storm") {
    const stormTone: RGB = [32, 42, 66];
    for (let i = 0; i < 4; i++) sky[i] = mixRgb(sky[i], scaleRgb(stormTone, 0.4 + 0.6 * rgbLuminance(sky[i])), 0.78);
    starAlpha = 0;
    ambientTint = [18, 24, 44];
    ambientStrength = Math.min(0.88, ambientStrength + 0.36);
    lightGlow = Math.min(1, lightGlow + 0.5);
    sunTint = mixRgb(sunTint, [155, 178, 215], 0.6);
  } else if (weather === "snow") {
    const snowTone: RGB = [194, 212, 232];
    for (let i = 0; i < 4; i++) sky[i] = mixRgb(sky[i], scaleRgb(snowTone, 0.32 + 0.78 * rgbLuminance(sky[i])), 0.44);
    starAlpha *= 0.35;
    lightGlow = Math.min(1, lightGlow + 0.22);
  }

  // Lightning flash brightens sky crisply
  if (lightningFlash > 0.01) {
    const flashRgb: RGB = [232, 240, 255];
    for (let i = 0; i < 4; i++) {
      sky[i] = mixRgb(sky[i], flashRgb, lightningFlash * 0.65);
    }
  }

  // Solar arc: sunrise ~5.4h, noon ~12.2h, sunset ~19.0h
  const sunrise = 5.4;
  const sunset = 19.0;
  const isDay = hour >= sunrise && hour <= sunset;
  const sunProgress = isDay ? (hour - sunrise) / (sunset - sunrise) : 0;
  const sunHeight = isDay ? Math.sin(sunProgress * Math.PI) : 0;
  const sunXNorm = isDay ? sunProgress * 2 - 1 : 0;

  const dayFactor = smoothstep(4.8, 7.6, hour) * (1 - smoothstep(17.5, 20.2, hour));
  const bloomFactor = 0.26 + 0.74 * smoothstep(5.5, 10.5, hour) * (1 - smoothstep(16.8, 21.0, hour));

  const skyLuminance = rgbLuminance(sky[0]) * 0.6 + rgbLuminance(sky[1]) * 0.4;
  const isLightSky = skyLuminance > 0.62;

  return {
    hour,
    sky,
    sunTint,
    ambientTint,
    ambientStrength,
    starAlpha,
    lightGlow,
    dayFactor,
    sunXNorm,
    sunHeight,
    isDay,
    bloomFactor,
    skyLuminance,
    isLightSky,
  };
}

function shadeByDay(base: RGB, d: DiurnalState, strength = 0.7): RGB {
  return mixRgb(base, mixRgb(base, d.ambientTint, d.ambientStrength * strength), 1);
}

/** Realistic diurnal temperature swing around a base midday temperature. */
function computeTemperature(baseMiddayC: number, hour: number, weather: PixelLivingWeather): number {
  const phase = ((wrapHour(hour) - 14) / 24) * Math.PI * 2;
  const swing = Math.cos(phase) * 4.5;
  const weatherOffset =
    weather === "snow" ? -12 : weather === "storm" ? -4 : weather === "rain" ? -3 : weather === "cloudy" ? -1.5 : 0;
  return Math.round(baseMiddayC + swing + weatherOffset);
}

function getPeriodLabel(hour: number, locale: PixelLivingLocale): string {
  const h = wrapHour(hour);
  if (h >= 5 && h < 7.5) return locale === "vi" ? "Bình minh" : "Dawn";
  if (h >= 7.5 && h < 11) return locale === "vi" ? "Buổi sáng" : "Morning";
  if (h >= 11 && h < 15.5) return locale === "vi" ? "Giữa trưa" : "Midday";
  if (h >= 15.5 && h < 18.5) return locale === "vi" ? "Hoàng hôn" : "Golden Hour";
  if (h >= 18.5 && h < 20.5) return locale === "vi" ? "Chạng vạng" : "Dusk";
  return locale === "vi" ? "Ban đêm" : "Night";
}

function formatHour(hour: number, locale: PixelLivingLocale): string {
  const h = wrapHour(hour);
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  if (locale === "vi") {
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  }
  const suffix = hh >= 12 ? "pm" : "am";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  if (mm < 5) return `${h12} ${suffix}`;
  return `${h12}:${String(mm).padStart(2, "0")} ${suffix}`;
}

function getWeatherLabel(weather: PixelLivingWeather, locale: PixelLivingLocale): string {
  const map: Record<PixelLivingWeather, { en: string; vi: string }> = {
    sunny: { en: "Clear Sky", vi: "Trời quang" },
    cloudy: { en: "Overcast", vi: "Nhiều mây" },
    rain: { en: "Steady Rain", vi: "Mưa rào" },
    snow: { en: "Light Snow", vi: "Tuyết rơi" },
    storm: { en: "Thunderstorm", vi: "Giông bão" },
  };
  return map[weather][locale];
}

function getSeasonLabel(season: PixelLivingSeason, locale: PixelLivingLocale): string {
  const map: Record<PixelLivingSeason, { en: string; vi: string }> = {
    spring: { en: "Sakura Spring", vi: "Xuân anh đào" },
    summer: { en: "Emerald Summer", vi: "Hạ xanh rì" },
    autumn: { en: "Maple Autumn", vi: "Thu lá đỏ" },
    winter: { en: "Frost Winter", vi: "Đông tuyết phủ" },
  };
  return map[season][locale];
}

function getCelestialLabel(hour: number, locale: PixelLivingLocale): string {
  const h = wrapHour(hour);
  if (h >= 5 && h < 7.2) return locale === "vi" ? "Mặt trời mọc" : "Sunrise";
  if (h >= 7.2 && h < 11) return locale === "vi" ? "Nắng mai" : "Rising Sun";
  if (h >= 11 && h < 14) return locale === "vi" ? "Đứng bóng" : "Solar Noon";
  if (h >= 14 && h < 16.8) return locale === "vi" ? "Nắng chiều" : "Afternoon";
  if (h >= 16.8 && h < 19.2) return locale === "vi" ? "Mặt trời lặn" : "Sunset";
  return locale === "vi" ? "Cực quang & Trăng" : "Aurora & Moon";
}

function getGardenLabel(bloom: number, weather: PixelLivingWeather, locale: PixelLivingLocale): string {
  if (weather === "rain" || weather === "storm") {
    return locale === "vi" ? "Mưa xuân tưới hoa" : "Spring Shower";
  }
  if (bloom >= 0.85) return locale === "vi" ? "Nở rộ đón nắng" : "Full Bloom";
  if (bloom >= 0.55) return locale === "vi" ? "Đang hé nở" : "Opening Petals";
  return locale === "vi" ? "Ngủ sương đêm" : "Dewy Slumber";
}

/* -------------------------------------------------------------------------- */
/* Shared Celestial & Atmosphere Helpers                                      */
/* -------------------------------------------------------------------------- */

function drawStars(
  buf: PixelBuffer,
  maxY: number,
  starAlpha: number,
  timeSec: number,
  withMilkyWay = false,
): void {
  if (starAlpha <= 0.02) return;

  // Faint Bayer-dithered Milky Way ribbon
  if (withMilkyWay) {
    for (let y = 0; y < maxY; y++) {
      const bandCenter = buf.w * 0.25 + y * 0.62 + Math.sin(y * 0.045) * buf.w * 0.05;
      for (let x = 0; x < buf.w; x++) {
        const dist = Math.abs(x - bandCenter) / (buf.w * 0.26);
        if (dist > 1) continue;
        const density = (1 - dist * dist) * starAlpha * 0.42;
        if (density > bayerAt(x, y)) {
          const n = hash2(x >> 1, y >> 1, 77);
          const col: RGB =
            n > 0.72
              ? [178, 164, 245]
              : n > 0.4
                ? [130, 158, 232]
                : [92, 118, 198];
          buf.blend(x, y, col, 0.35 + n * 0.25);
        }
      }
    }
  }

  const count = Math.floor((buf.w * maxY) / 145);
  for (let i = 0; i < count; i++) {
    const sx = Math.floor(hash2(i, 1, 31) * buf.w);
    const sy = Math.floor(hash2(i, 2, 31) * maxY);
    const phase = hash2(i, 3, 31) * Math.PI * 2;
    const speed = 1.4 + hash2(i, 4, 31) * 2.8;
    const twinkle = 0.55 + 0.45 * Math.sin(timeSec * speed + phase);
    const a = starAlpha * twinkle;
    if (a < 0.14) continue;
    const tint = hash2(i, 5, 31);
    const col: RGB =
      tint > 0.8
        ? [255, 240, 200]
        : tint > 0.55
          ? [196, 224, 255]
          : [255, 255, 255];
    buf.blend(sx, sy, col, a);
    // Occasional 4-point pixel sparkle star
    if (i % 13 === 0 && a > 0.65 && buf.w >= 160) {
      buf.blend(sx - 1, sy, col, a * 0.55);
      buf.blend(sx + 1, sy, col, a * 0.55);
      buf.blend(sx, sy - 1, col, a * 0.55);
      buf.blend(sx, sy + 1, col, a * 0.55);
    }
  }
}

function drawSunOrMoon(
  buf: PixelBuffer,
  d: DiurnalState,
  horizonY: number,
  radiusScale: number,
  timeSec: number,
  coronaRays = false,
): { cx: number; cy: number; isSun: boolean } {
  const s = buf.w / VW;
  const rx = Math.max(4, Math.round(radiusScale * s));
  const arcW = buf.w * 0.78;
  const arcLeft = buf.w * 0.11;

  if (d.isDay || (d.hour > 4.9 && d.hour < 5.4) || (d.hour > 19.0 && d.hour < 19.5)) {
    const p = clamp((d.hour - 5.1) / 14.2, 0, 1);
    const cx = arcLeft + p * arcW;
    const cy = horizonY - Math.sin(p * Math.PI) * (horizonY * 0.58) + rx * 0.15;

    // Outer dithered atmospheric halo
    const haloR = rx * 3.4;
    const x0 = Math.max(0, Math.floor(cx - haloR));
    const x1 = Math.min(buf.w - 1, Math.ceil(cx + haloR));
    const y0 = Math.max(0, Math.floor(cy - haloR));
    const y1 = Math.min(horizonY + Math.round(6 * s), Math.ceil(cy + haloR));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= haloR && dist > rx * 0.9) {
          const norm = 1 - (dist - rx * 0.9) / (haloR - rx * 0.9);
          const prob = norm * norm * 0.65;
          if (prob > bayerAt(px, py)) {
            buf.blend(px, py, d.sunTint, 0.38 * norm + 0.12);
          }
        }
      }
    }

    // Rotating crisp corona rays for celestial sky
    if (coronaRays) {
      const rayCount = 12;
      for (let i = 0; i < rayCount; i++) {
        const angle = (i / rayCount) * Math.PI * 2 + timeSec * 0.16;
        const len = rx * (i % 2 === 0 ? 2.55 : 1.9);
        const ex = cx + Math.cos(angle) * len;
        const ey = cy + Math.sin(angle) * len;
        const sx = cx + Math.cos(angle) * (rx * 1.08);
        const sy = cy + Math.sin(angle) * (rx * 1.08);
        buf.blendLine(sx, sy, ex, ey, d.sunTint, i % 2 === 0 ? 0.58 : 0.34);
      }
    }

    // Layered pixel solar disk
    const outerCol = mixRgb(d.sunTint, [255, 168, 72], 1 - d.sunHeight * 0.85);
    const midCol = mixRgb(d.sunTint, [255, 224, 128], 0.55);
    const coreCol: RGB = [255, 252, 232];
    buf.circle(cx, cy, rx, outerCol);
    buf.circle(cx, cy, rx * 0.78, midCol);
    buf.circle(cx - rx * 0.14, cy - rx * 0.14, rx * 0.45, coreCol);
    return { cx, cy, isSun: true };
  }

  // Night moon arc (kept below top HUD band)
  const nightHour = d.hour >= 19.0 ? d.hour - 19.0 : d.hour + 5.0;
  const p = clamp(nightHour / 10.4, 0, 1);
  const cx = arcLeft + p * arcW;
  const cy = horizonY - Math.sin(p * Math.PI) * (horizonY * 0.56) + rx * 0.15;

  // Soft silvery dither halo
  const haloR = rx * 2.8;
  for (let py = Math.max(0, Math.floor(cy - haloR)); py <= Math.min(horizonY, Math.ceil(cy + haloR)); py++) {
    for (let px = Math.max(0, Math.floor(cx - haloR)); px <= Math.min(buf.w - 1, Math.ceil(cx + haloR)); px++) {
      const dist = Math.hypot(px - cx, py - cy);
      if (dist <= haloR && dist > rx) {
        const norm = 1 - (dist - rx) / (haloR - rx);
        if (norm * norm * 0.5 > bayerAt(px, py)) {
          buf.blend(px, py, [186, 210, 255], 0.25 * norm + 0.08);
        }
      }
    }
  }

  // Detailed cratered moon sphere with clipped, realistic phase terminator
  const moonLit: RGB = [242, 246, 255];
  const moonMid: RGB = [204, 218, 244];
  const crater: RGB = [156, 174, 208];
  const earthshine: RGB = mixRgb(d.sky[1], [22, 30, 62], 0.72);
  const r2 = rx * rx;
  const mx0 = Math.max(0, Math.floor(cx - rx));
  const mx1 = Math.min(buf.w - 1, Math.ceil(cx + rx));
  const my0 = Math.max(0, Math.floor(cy - rx));
  const my1 = Math.min(horizonY - 1, Math.ceil(cy + rx));
  const shadowCx = cx + rx * (coronaRays ? 0.62 : 0.48);
  const shadowCy = cy - rx * (coronaRays ? 0.08 : 0.14);
  const shadowR = rx * (coronaRays ? 0.92 : 0.84);

  for (let py = my0; py <= my1; py++) {
    const dy = py - cy;
    for (let px = mx0; px <= mx1; px++) {
      const dx = px - cx;
      const dist2 = dx * dx + dy * dy;
      if (dist2 > r2) continue;

      const sdx = px - shadowCx;
      const sdy = py - shadowCy;
      const sDist = Math.hypot(sdx, sdy);

      if (sDist < shadowR * 0.94) {
        // Silky earthshine shadow inside moon disk (no waffle holes)
        buf.set(px, py, earthshine);
      } else {
        const edge = Math.sqrt(dist2) / rx;
        let col = edge > 0.72 ? ditherPick(moonLit, moonMid, (edge - 0.72) * 3.2, px, py) : moonLit;
        // Subtle maria / craters on lit face
        const c1 = Math.hypot(dx + rx * 0.34, dy + rx * 0.2) < rx * 0.2;
        const c2 = Math.hypot(dx - rx * 0.12, dy - rx * 0.26) < rx * 0.22;
        const c3 = Math.hypot(dx + rx * 0.18, dy - rx * 0.42) < rx * 0.14;
        const c4 = Math.hypot(dx + rx * 0.46, dy - rx * 0.08) < rx * 0.12;
        if (c1 || c2 || c3 || c4) {
          col = mixRgb(col, crater, 0.72);
        }
        // Soft terminator feather band
        if (sDist < shadowR * 1.08) {
          const term = 1 - (sDist - shadowR * 0.94) / (shadowR * 0.14);
          col = ditherPick(col, earthshine, term * 0.78, px, py);
        }
        buf.set(px, py, col);
      }
    }
  }
  return { cx, cy, isSun: false };
}

function drawCloudPuff(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number,
  topCol: RGB,
  midCol: RGB,
  shadeCol: RGB,
  alpha = 1,
): void {
  const puffs = [
    { ox: -0.45, oy: 0.14, rx: 0.42, ry: 0.34 },
    { ox: -0.18, oy: -0.18, rx: 0.42, ry: 0.46 },
    { ox: 0.14, oy: -0.08, rx: 0.46, ry: 0.4 },
    { ox: 0.46, oy: 0.16, rx: 0.38, ry: 0.3 },
    { ox: 0, oy: 0.18, rx: 0.55, ry: 0.3 },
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
      const ny = (y - (cy - scaleY * 0.52)) / (scaleY * 1.04);
      const dy = (y - py) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - px) / rx;
        if (dx * dx + dy * dy <= 1) {
          const col =
            ny < 0.36
              ? ditherPick(topCol, midCol, (ny - 0.1) * 2.2, x, y)
              : ditherPick(midCol, shadeCol, (ny - 0.42) * 2.4, x, y);
          if (alpha >= 0.99) buf.set(x, y, col);
          else buf.blend(x, y, col, alpha);
        }
      }
    }
  }
}

function drawLayeredClouds(
  buf: PixelBuffer,
  d: DiurnalState,
  weather: PixelLivingWeather,
  maxY: number,
  timeSec: number,
): void {
  const isHeavy = weather === "cloudy" || weather === "rain" || weather === "storm";
  const topBase: RGB = isHeavy ? [168, 178, 198] : [255, 250, 245];
  const midBase: RGB = isHeavy ? [116, 128, 152] : [234, 238, 250];
  const shadeBase: RGB = isHeavy ? [74, 86, 110] : [182, 192, 224];

  const topCol = mixRgb(topBase, d.sunTint, d.dayFactor * 0.16 + (1 - d.dayFactor) * 0.08);
  const midCol = mixRgb(midBase, d.sky[2], 0.32 + d.ambientStrength * 0.32);
  const shadeCol = mixRgb(shadeBase, d.sky[1], 0.4 + d.ambientStrength * 0.42);
  const s = buf.w / VW;

  const specs = isHeavy
    ? [
        { bx: 30, y: 0.22, sx: 46, sy: 22, spd: 3.2 },
        { bx: 120, y: 0.18, sx: 58, sy: 24, spd: 2.5 },
        { bx: 205, y: 0.26, sx: 48, sy: 20, spd: 2.9 },
        { bx: 75, y: 0.36, sx: 52, sy: 20, spd: 2.1 },
        { bx: 185, y: 0.42, sx: 44, sy: 18, spd: 1.9 },
      ]
    : [
        { bx: 38, y: 0.28, sx: 34, sy: 15, spd: 2.4 },
        { bx: 146, y: 0.22, sx: 40, sy: 16, spd: 1.8 },
        { bx: 208, y: 0.44, sx: 28, sy: 12, spd: 1.5 },
      ];

  for (const sp of specs) {
    const cx = ((sp.bx + timeSec * sp.spd) % (VW + 110) - 55) * s;
    const cy = sp.y * maxY;
    drawCloudPuff(buf, cx, cy, sp.sx * s, sp.sy * s, topCol, midCol, shadeCol, isHeavy ? 0.96 : 0.88);
  }
}

function drawWeatherParticles(
  buf: PixelBuffer,
  weather: PixelLivingWeather,
  timeSec: number,
  waterY?: number,
): void {
  const s = buf.w / VW;
  if (weather === "rain" || weather === "storm") {
    const count = weather === "storm" ? 130 : 75;
    const slant = weather === "storm" ? 0.32 : 0.16;
    const speed = weather === "storm" ? 185 : 135;
    const dropCol: RGB = weather === "storm" ? [174, 200, 232] : [188, 218, 248];
    for (let i = 0; i < count; i++) {
      const seedX = hash2(i, 11, 55) * (buf.w + 40) - 20;
      const seedY = hash2(i, 22, 55) * buf.h;
      const spdVar = 0.8 + hash2(i, 33, 55) * 0.45;
      const py = (seedY + timeSec * speed * spdVar * s) % (buf.h + 16) - 8;
      const px = ((seedX - py * slant) % (buf.w + 20) + buf.w + 20) % (buf.w + 20) - 10;
      const len = Math.max(3, Math.round((weather === "storm" ? 9 : 6) * s * spdVar));
      buf.blendLine(px, py, px - len * slant, py + len, dropCol, 0.52 + (i % 3) * 0.12);
    }

    // Expanding raindrop ripples on lake surface
    if (waterY !== undefined) {
      const ripCount = weather === "storm" ? 14 : 9;
      for (let i = 0; i < ripCount; i++) {
        const cycle = (timeSec * 1.45 + hash2(i, 7, 99) * 5) % 1;
        const rx = (0.08 + hash2(i, 8, 99) * 0.84) * buf.w;
        const ry = waterY + (0.08 + hash2(i, 9, 99) * 0.72) * (buf.h * 0.25);
        const radX = Math.max(2, Math.round((2 + cycle * 9) * s));
        const alpha = (1 - cycle) * 0.55;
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
    const count = 90;
    for (let i = 0; i < count; i++) {
      const bx = hash2(i, 1, 88) * buf.w;
      const by = hash2(i, 2, 88) * buf.h;
      const spd = 16 + hash2(i, 3, 88) * 18;
      const sway = Math.sin(timeSec * (1.2 + (i % 4) * 0.3) + i) * 7 * s;
      const px = ((bx + sway) % buf.w + buf.w) % buf.w;
      const py = (by + timeSec * spd * s) % buf.h;
      const big = i % 5 === 0 && buf.w >= 160;
      const col: RGB = big ? [255, 255, 255] : [224, 238, 255];
      if (big) {
        buf.set(px, py, col);
        buf.set(px + 1, py, col);
        buf.set(px, py + 1, col);
      } else {
        buf.blend(px, py, col, 0.85);
      }
    }
  }
}

function drawFireflies(
  buf: PixelBuffer,
  glow: number,
  timeSec: number,
  count: number,
  yMinFrac: number,
  yMaxFrac: number,
  seed: number,
): void {
  if (glow <= 0.1) return;
  const s = buf.w / VW;
  for (let i = 0; i < count; i++) {
    const bx = (0.08 + hash2(i, 1, seed) * 0.84) * buf.w;
    const by = (yMinFrac + hash2(i, 2, seed) * (yMaxFrac - yMinFrac)) * buf.h;
    const px = bx + Math.sin(timeSec * (0.7 + (i % 5) * 0.18) + i * 2.1) * 11 * s;
    const py = by + Math.cos(timeSec * (0.9 + (i % 3) * 0.25) + i * 1.7) * 7 * s;
    const pulse = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(timeSec * (1.8 + (i % 4) * 0.4) + i * 3.3)), 2);
    const a = glow * pulse;
    if (a < 0.12) continue;
    // Soft dither halo
    buf.blend(px - 1, py, [255, 214, 92], a * 0.38);
    buf.blend(px + 1, py, [255, 214, 92], a * 0.38);
    buf.blend(px, py - 1, [255, 214, 92], a * 0.38);
    buf.blend(px, py + 1, [255, 214, 92], a * 0.38);
    buf.blend(px, py, [255, 248, 168], a);
  }
}

/* -------------------------------------------------------------------------- */
/* World 1: Alpine Weather                                                    */
/* -------------------------------------------------------------------------- */

function alpinePeakHeight(xNorm: number, seed: number): number {
  const ridge1 = Math.sin(xNorm * Math.PI * 2.2 + seed) * 0.32;
  const ridge2 = Math.abs(Math.sin(xNorm * Math.PI * 3.6 + seed * 1.7)) * 0.58;
  const detail = Math.sin(xNorm * Math.PI * 11 + seed * 0.9) * 0.08;
  const jag = Math.sin(xNorm * Math.PI * 23 + seed * 2.1) * 0.03;
  return clamp(ridge1 * 0.3 + ridge2 + detail + jag, 0.05, 1);
}

function drawPineTree(
  buf: PixelBuffer,
  cx: number,
  baseY: number,
  height: number,
  litCol: RGB,
  midCol: RGB,
  darkCol: RGB,
  snowy: boolean,
  snowCol: RGB,
  sunRight: boolean,
): void {
  const h = Math.max(8, Math.round(height));
  const tiers = Math.max(3, Math.floor(h / 7));
  const trunkW = Math.max(1, Math.round(h * 0.08));
  buf.rect(cx - Math.floor(trunkW / 2), baseY - Math.round(h * 0.2), trunkW, Math.round(h * 0.2), [58, 38, 28]);

  for (let t = 0; t < tiers; t++) {
    const tf = t / tiers;
    const tierTop = baseY - h + tf * (h * 0.62);
    const tierH = h * (0.28 + (1 - tf) * 0.06);
    const tierW = (h * 0.14 + tf * h * 0.22);
    for (let dy = 0; dy < tierH; dy++) {
      const py = Math.round(tierTop + dy);
      const frac = dy / tierH;
      const halfW = Math.max(1, Math.round(frac * tierW));
      for (let dx = -halfW; dx <= halfW; dx++) {
        const px = Math.round(cx + dx);
        const onLitSide = sunRight ? dx > 0 : dx < 0;
        let col = onLitSide
          ? Math.abs(dx) > halfW * 0.45
            ? litCol
            : midCol
          : Math.abs(dx) > halfW * 0.35
            ? darkCol
            : midCol;
        if (snowy && dy < tierH * 0.42 && Math.abs(dx) < halfW - 0.5) {
          col = ditherPick(col, snowCol, onLitSide ? 0.92 : 0.68, px, py);
        }
        buf.set(px, py, col);
      }
    }
  }
}

function renderAlpineWeather(
  buf: PixelBuffer,
  d: DiurnalState,
  weather: PixelLivingWeather,
  timeSec: number,
  lightningFlash: number,
): void {
  const s = buf.w / VW;
  const horizonY = Math.round(buf.h * 0.56);
  const lakeBottom = Math.round(buf.h * 0.84);
  const snowy = weather === "snow";

  // 1. Continuous Bayer-dithered sky
  buf.skyGradient(horizonY, d.sky);

  // 2. Stars at dusk/night
  drawStars(buf, horizonY - Math.round(20 * s), d.starAlpha, timeSec, false);

  // 3. Sun or Moon arc
  const cel = drawSunOrMoon(buf, d, horizonY - Math.round(8 * s), 13, timeSec, false);

  // 4. Layered drifting clouds
  drawLayeredClouds(buf, d, weather, horizonY, timeSec);

  // 5. Optional diagonal storm lightning bolt
  if (weather === "storm" && lightningFlash > 0.35) {
    let lx = buf.w * 0.36;
    let ly = buf.h * 0.08;
    for (let step = 0; step < 9; step++) {
      const nx = lx + (hash2(step, Math.floor(timeSec * 4), 12) - 0.5) * 18 * s;
      const ny = ly + 15 * s;
      buf.line(lx, ly, nx, ny, [242, 248, 255], Math.max(1, Math.round(1.6 * s)));
      lx = nx;
      ly = ny;
    }
  }

  // 6. Far atmospheric mountain silhouette
  const farLit = mixRgb(d.sky[3], [218, 224, 244], 0.38);
  const farShade = mixRgb(d.sky[1], [48, 62, 102], 0.62);
  const snowLit = mixRgb([248, 252, 255], d.sunTint, d.dayFactor * 0.25 + 0.12);
  const snowShade = mixRgb([162, 184, 222], d.ambientTint, d.ambientStrength * 0.55);

  const sunRight = d.isDay ? d.sunXNorm > 0 : true;

  for (let x = 0; x < buf.w; x++) {
    const xn = x / buf.w;
    const ph = alpinePeakHeight(xn, 1.3);
    const peakY = Math.round(horizonY - (0.08 + ph * 0.24) * buf.h);
    const prevPh = alpinePeakHeight(Math.max(0, xn - 0.006), 1.3);
    const slopeRight = ph < prevPh;
    const lit = slopeRight === sunRight;
    for (let y = peakY; y < horizonY; y++) {
      const depth = (y - peakY) / Math.max(1, horizonY - peakY);
      const isSnow = depth < (snowy ? 0.55 : 0.22) && ph > 0.38;
      let col = isSnow
        ? lit
          ? ditherPick(snowLit, farLit, depth * 1.4, x, y)
          : ditherPick(snowShade, farShade, depth * 1.3, x, y)
        : lit
          ? ditherPick(farLit, farShade, depth * 0.5, x, y)
          : farShade;
      // Valley mist near bottom
      if (depth > 0.68) {
        col = ditherPick(col, d.sky[3], (depth - 0.68) * 1.4, x, y);
      }
      buf.set(x, y, col);
    }
  }

  // 7. Hero midground mountain peaks (dramatic sculpted facets)
  const midRockLit = shadeByDay(mixRgb([122, 134, 154], d.sunTint, 0.24), d, 0.6);
  const midRockDark = shadeByDay([44, 58, 86], d, 0.65);

  for (let x = 0; x < buf.w; x++) {
    const xn = x / buf.w;
    // Dramatic twin alpine massif flanking the valley center
    const leftPeak = Math.max(0, 1 - Math.abs(xn - 0.22) * 3.1);
    const rightPeak = Math.max(0, 1 - Math.abs(xn - 0.78) * 2.9);
    const crag = (Math.sin(xn * 26) * 0.03 + Math.sin(xn * 54) * 0.015);
    const hVal = Math.max(leftPeak, rightPeak) + crag;
    const peakY = Math.round(horizonY - Math.max(0.03, hVal * 0.27) * buf.h);
    const isLeftFace = (xn < 0.22 || (xn > 0.5 && xn < 0.78));
    const lit = isLeftFace !== sunRight;
    for (let y = peakY; y < horizonY; y++) {
      const depth = (y - peakY) / Math.max(1, horizonY - peakY);
      const snowLine = snowy ? 0.62 : 0.34 - Math.abs(xn - 0.5) * 0.08;
      let col: RGB;
      if (depth < snowLine && hVal > 0.35) {
        col = lit ? snowLit : snowShade;
        if (depth > snowLine - 0.1) {
          col = ditherPick(col, lit ? midRockLit : midRockDark, (depth - (snowLine - 0.1)) * 9, x, y);
        }
      } else {
        col = lit
          ? ditherPick(midRockLit, midRockDark, depth * 0.45, x, y)
          : midRockDark;
      }
      if (depth > 0.78) {
        col = ditherPick(col, mixRgb(d.sky[3], [210, 224, 240], 0.3), (depth - 0.78) * 2.4, x, y);
      }
      buf.set(x, y, col);
    }
  }

  // 8. Mirror-reflective alpine lake (copies & ripples sky/mountains)
  for (let y = horizonY; y < lakeBottom; y++) {
    const t = (y - horizonY) / Math.max(1, lakeBottom - horizonY);
    const mirrorY = Math.max(0, Math.min(horizonY - 1, horizonY - 1 - Math.round((y - horizonY) * 0.88)));
    const ripple = Math.round(Math.sin(y * 0.48 + timeSec * 2.6) * (0.9 + t * 1.8) * s);
    for (let x = 0; x < buf.w; x++) {
      const src = buf.getRgb(clamp(x + ripple, 0, buf.w - 1), mirrorY);
      const waterTint: RGB = shadeByDay([28, 86, 138], d, 0.72);
      const col = ditherPick(mixRgb(src, waterTint, 0.34 + t * 0.28), waterTint, t * 0.15, x, y);
      buf.set(x, y, col);
    }
    // Specular sun/moon shimmering reflection column
    const colDist = Math.abs(Math.sin(y * 0.7 + timeSec * 3.1));
    const halfBand = Math.max(3, Math.round((8 + t * 22) * s * (0.45 + 0.55 * colDist)));
    const sheenCol = cel.isSun ? d.sunTint : [214, 230, 255] as RGB;
    if (weather !== "storm" && weather !== "rain") {
      for (let dx = -halfBand; dx <= halfBand; dx++) {
        const px = Math.round(cel.cx + dx);
        const falloff = 1 - Math.abs(dx) / Math.max(1, halfBand);
        if (falloff * 0.72 > bayerAt(px, y)) {
          buf.blend(px, y, sheenCol, 0.26 + falloff * 0.4);
        }
      }
    }
  }

  // 9. Distant shoreline & pine treeline
  const pineLit = shadeByDay(snowy ? [56, 108, 96] : [54, 128, 76], d, 0.68);
  const pineMid = shadeByDay(snowy ? [34, 72, 68] : [28, 84, 56], d, 0.7);
  const pineDark = shadeByDay([14, 42, 34], d, 0.72);
  const snowCap = shadeByDay([238, 246, 255], d, 0.38);

  const shoreY = horizonY + Math.round(2 * s);
  for (let x = 0; x < buf.w; x++) {
    const mound = Math.round((Math.sin(x * 0.04) * 3 + Math.sin(x * 0.09) * 1.5) * s);
    buf.rect(x, shoreY - Math.round(5 * s) + mound, 1, Math.round(9 * s), shadeByDay([38, 62, 46], d, 0.7));
  }

  const pinePositions = [10, 22, 34, 46, 62, 78, 96, 118, 134, 206, 218, 230];
  for (let i = 0; i < pinePositions.length; i++) {
    const px = Math.round(pinePositions[i] * s);
    const ph = (24 + (i % 4) * 9) * s;
    drawPineTree(buf, px, shoreY + Math.round(3 * s), ph, pineLit, pineMid, pineDark, snowy, snowCap, sunRight);
  }

  // 10. Cozy Lakeside Timber Cabin + Dock + Glowing Windows + Chimney Smoke
  const cx = Math.round(148 * s);
  const cy = shoreY - Math.round(20 * s);
  const cw = Math.round(44 * s);
  const ch = Math.round(22 * s);
  const woodLit = shadeByDay([158, 108, 68], d, 0.65);
  const woodDark = shadeByDay([96, 62, 38], d, 0.7);
  const roofCol = snowy ? snowCap : shadeByDay([126, 48, 42], d, 0.65);
  const roofShade = snowy ? snowShade : shadeByDay([78, 28, 28], d, 0.7);

  // Cabin walls
  buf.rect(cx, cy, cw, ch, woodDark);
  buf.rect(cx + Math.round(2 * s), cy, cw - Math.round(14 * s), ch, woodLit);
  // Horizontal log seams
  for (let wy = cy + Math.round(4 * s); wy < cy + ch; wy += Math.round(4 * s)) {
    buf.rect(cx, wy, cw, 1, scaleRgb(woodDark, 0.78));
  }
  // Chimney + animated smoke puffs
  const chimX = cx + Math.round(31 * s);
  const chimY = cy - Math.round(18 * s);
  buf.rect(chimX, chimY, Math.round(6 * s), Math.round(14 * s), shadeByDay([98, 94, 102], d, 0.7));
  for (let p = 0; p < 5; p++) {
    const cycle = (timeSec * 0.42 + p * 0.2) % 1;
    const smX = chimX + Math.round((3 + cycle * 16 + Math.sin(cycle * 6) * 3) * s);
    const smY = chimY - Math.round((3 + cycle * 28) * s);
    const smR = Math.round((2 + cycle * 5) * s);
    buf.ditherEllipse(smX, smY, smR, smR * 0.8, [224, 232, 244], (1 - cycle) * 0.65);
  }
  // Pitched A-frame roof
  for (let ry = 0; ry < Math.round(15 * s); ry++) {
    const halfW = Math.round((cw * 0.5 + 5 * s) * (ry / (15 * s)));
    const midX = cx + Math.round(cw * 0.5);
    buf.rect(midX - halfW, cy - Math.round(15 * s) + ry, halfW, 1, roofCol);
    buf.rect(midX, cy - Math.round(15 * s) + ry, halfW + 1, 1, roofShade);
  }
  // Door
  buf.rect(cx + Math.round(6 * s), cy + Math.round(9 * s), Math.round(8 * s), Math.round(13 * s), shadeByDay([68, 42, 24], d, 0.7));
  // Windows (glow warmly at dusk/night/rain!)
  const winGlow = clamp(d.lightGlow, 0, 1);
  const winCol = mixRgb(shadeByDay([52, 74, 104], d, 0.5), [255, 214, 102], winGlow);
  const winCore = mixRgb(winCol, [255, 248, 200], winGlow * 0.85);
  const wins = [
    { x: cx + Math.round(19 * s), y: cy + Math.round(7 * s), w: Math.round(8 * s), h: Math.round(8 * s) },
    { x: cx + Math.round(31 * s), y: cy + Math.round(7 * s), w: Math.round(7 * s), h: Math.round(8 * s) },
  ];
  for (const w of wins) {
    buf.rect(w.x - 1, w.y - 1, w.w + 2, w.h + 2, [44, 28, 18]);
    buf.rect(w.x, w.y, w.w, w.h, winCol);
    buf.rect(w.x + 1, w.y + 1, w.w - 2, w.h - 2, winCore);
    // Window cross pane
    buf.rect(w.x + Math.floor(w.w / 2), w.y, 1, w.h, [44, 28, 18]);
    buf.rect(w.x, w.y + Math.floor(w.h / 2), w.w, 1, [44, 28, 18]);
    // Warm glow reflection down on the lake
    if (winGlow > 0.15) {
      const refTop = shoreY + Math.round(5 * s);
      const refH = Math.round(36 * s * winGlow);
      for (let ry = 0; ry < refH; ry++) {
        const wob = Math.round(Math.sin(ry * 0.65 + timeSec * 4) * 2.5 * s);
        const fade = (1 - ry / refH) * winGlow * 0.55;
        if (fade > bayerAt(w.x, refTop + ry)) {
          buf.blendRect(w.x + wob, refTop + ry, w.w, 1, [255, 198, 92], fade);
        }
      }
    }
  }
  // Wooden pier & bobbing rowboat
  const pierY = shoreY + Math.round(6 * s);
  buf.rect(cx - Math.round(28 * s), pierY, Math.round(32 * s), Math.round(4 * s), woodDark);
  buf.rect(cx - Math.round(28 * s), pierY, Math.round(32 * s), Math.round(1.5 * s), woodLit);
  for (let px = cx - Math.round(25 * s); px < cx; px += Math.round(10 * s)) {
    buf.rect(px, pierY + Math.round(3 * s), Math.round(2 * s), Math.round(9 * s), scaleRgb(woodDark, 0.7));
  }
  // Lantern post on pier edge
  const postX = cx - Math.round(26 * s);
  buf.rect(postX, pierY - Math.round(10 * s), Math.round(2 * s), Math.round(10 * s), [36, 30, 32]);
  if (winGlow > 0.15) {
    buf.ditherEllipse(postX + 1, pierY - Math.round(10 * s), Math.round(7 * s), Math.round(7 * s), [255, 206, 102], winGlow * 0.55);
  }
  buf.rect(postX, pierY - Math.round(11 * s), Math.round(2 * s), Math.round(2 * s), winGlow > 0.2 ? [255, 240, 168] : [132, 138, 152]);

  // Tiny bobbing curved rowboat with seat & bow highlight
  const boatX = cx - Math.round(62 * s);
  const boatY = pierY + Math.round((8 + Math.sin(timeSec * 2.1) * 1.4) * s);
  const hullLit = shadeByDay([158, 98, 56], d, 0.62);
  const hullMid = shadeByDay([118, 68, 38], d, 0.68);
  const hullDark = shadeByDay([72, 42, 24], d, 0.72);
  buf.rect(boatX, boatY, Math.round(24 * s), Math.round(2 * s), hullLit);
  buf.rect(boatX + Math.round(1 * s), boatY + Math.round(2 * s), Math.round(22 * s), Math.round(2 * s), hullMid);
  buf.rect(boatX + Math.round(4 * s), boatY + Math.round(4 * s), Math.round(16 * s), Math.round(2 * s), hullDark);
  // Subtle upturned prow & stern + seated bench
  buf.rect(boatX - Math.round(2 * s), boatY - Math.round(1 * s), Math.round(3 * s), Math.round(2 * s), hullLit);
  buf.rect(boatX + Math.round(23 * s), boatY - Math.round(1 * s), Math.round(2 * s), Math.round(2 * s), hullMid);
  buf.rect(boatX + Math.round(9 * s), boatY - Math.round(1 * s), Math.round(6 * s), Math.round(2 * s), shadeByDay([184, 132, 82], d, 0.6));
  // Faint mooring rope to pier post
  buf.blendLine(boatX + Math.round(23 * s), boatY, postX, pierY + Math.round(2 * s), [196, 178, 152], 0.55);

  // 11. Foreground grassy/snowy lakebank + framing pines
  const bankLit = shadeByDay(snowy ? [226, 238, 250] : [58, 118, 64], d, 0.72);
  const bankDark = shadeByDay(snowy ? [154, 178, 208] : [26, 62, 38], d, 0.78);
  for (let x = 0; x < buf.w; x++) {
    const curve = Math.round((Math.sin(x * 0.025) * 6 + Math.cos(x * 0.06) * 2) * s);
    const topY = lakeBottom - Math.round(8 * s) + curve;
    for (let y = topY; y < buf.h; y++) {
      const depth = (y - topY) / Math.max(1, buf.h - topY);
      const col = depth < 0.24
        ? ditherPick(bankLit, bankDark, depth * 3.8, x, y)
        : ditherPick(bankDark, [10, 16, 28], clamp((depth - 0.35) * 1.15, 0, 1), x, y);
      buf.set(x, y, col);
    }
  }
  // Framing foreground dark pines on edges
  drawPineTree(buf, Math.round(12 * s), lakeBottom + Math.round(20 * s), 68 * s, pineLit, pineMid, pineDark, snowy, snowCap, sunRight);
  drawPineTree(buf, Math.round(228 * s), lakeBottom + Math.round(16 * s), 58 * s, pineLit, pineMid, pineDark, snowy, snowCap, sunRight);

  // 12. Fireflies at dusk/night (when dry)
  if (weather === "sunny" || weather === "cloudy") {
    drawFireflies(buf, d.lightGlow, timeSec, 12, 0.56, 0.82, 101);
  }

  // 13. Weather particles
  drawWeatherParticles(buf, weather, timeSec, horizonY);

  // 14. Rich bottom gradient scrim for crisp scrubber legibility on all skies
  for (let y = Math.round(buf.h * 0.73); y < buf.h; y++) {
    const a = smoothstep(buf.h * 0.73, buf.h, y) * 0.72;
    buf.blendRect(0, y, buf.w, 1, [8, 12, 24], a);
  }
}

/* -------------------------------------------------------------------------- */
/* World 2: Sacred Tree (4 Seasons + Diurnal Lighting)                        */
/* -------------------------------------------------------------------------- */

interface SeasonPalette {
  leafDeep: RGB;
  leafDark: RGB;
  leafMid: RGB;
  leafLight: RGB;
  leafRim: RGB;
  hillLit: RGB;
  hillMid: RGB;
  hillDark: RGB;
  petalA: RGB;
  petalB: RGB;
}

const SEASON_PALETTES: Record<PixelLivingSeason, SeasonPalette> = {
  spring: {
    leafDeep: [108, 42, 74],
    leafDark: [182, 78, 122],
    leafMid: [232, 134, 174],
    leafLight: [255, 194, 218],
    leafRim: [255, 242, 248],
    hillLit: [98, 176, 86],
    hillMid: [54, 124, 62],
    hillDark: [26, 72, 42],
    petalA: [255, 196, 222],
    petalB: [255, 238, 245],
  },
  summer: {
    leafDeep: [16, 56, 36],
    leafDark: [28, 96, 56],
    leafMid: [54, 152, 76],
    leafLight: [108, 204, 96],
    leafRim: [186, 238, 134],
    hillLit: [104, 186, 78],
    hillMid: [48, 132, 58],
    hillDark: [22, 74, 38],
    petalA: [134, 212, 108],
    petalB: [255, 228, 118],
  },
  autumn: {
    leafDeep: [76, 24, 26],
    leafDark: [152, 46, 34],
    leafMid: [216, 98, 38],
    leafLight: [246, 164, 48],
    leafRim: [255, 228, 118],
    hillLit: [164, 132, 54],
    hillMid: [112, 82, 38],
    hillDark: [58, 42, 26],
    petalA: [228, 92, 42],
    petalB: [250, 178, 56],
  },
  winter: {
    leafDeep: [56, 72, 98],
    leafDark: [96, 120, 152],
    leafMid: [156, 184, 214],
    leafLight: [214, 234, 250],
    leafRim: [255, 255, 255],
    hillLit: [228, 240, 252],
    hillMid: [174, 198, 224],
    hillDark: [112, 138, 172],
    petalA: [232, 244, 255],
    petalB: [255, 255, 255],
  },
};

function renderSacredTree(
  buf: PixelBuffer,
  d: DiurnalState,
  season: PixelLivingSeason,
  weather: PixelLivingWeather,
  timeSec: number,
): void {
  const s = buf.w / VW;
  const pal = SEASON_PALETTES[season];
  const horizonY = Math.round(buf.h * 0.68);
  const sunRight = d.isDay ? d.sunXNorm > 0 : false;

  // 1. Continuous Bayer-dithered sky
  buf.skyGradient(horizonY, d.sky);

  // 2. Stars & celestial orb
  drawStars(buf, horizonY - Math.round(24 * s), d.starAlpha, timeSec, false);
  drawSunOrMoon(buf, d, horizonY - Math.round(14 * s), 13, timeSec, false);

  // 3. Drifting clouds
  drawLayeredClouds(buf, d, weather, horizonY, timeSec);

  // 4. Distant soft rolling hills
  const distHill = mixRgb(d.sky[3], shadeByDay(pal.hillMid, d, 0.55), 0.45);
  for (let x = 0; x < buf.w; x++) {
    const hy = Math.round(horizonY - (14 + Math.sin(x * 0.022 + 0.8) * 14 + Math.cos(x * 0.05) * 4) * s);
    for (let y = hy; y < horizonY + Math.round(12 * s); y++) {
      buf.set(x, y, distHill);
    }
  }

  // 5. Diagonal volumetric light shafts (warm sunbeams or cool moonlight!)
  const rayAlpha = d.isDay ? d.dayFactor * 0.14 : d.starAlpha * 0.09;
  if (rayAlpha > 0.03 && weather !== "storm") {
    const rayCol: RGB = d.isDay ? d.sunTint : [176, 206, 255];
    const dir = d.isDay ? -d.sunXNorm * 0.38 : 0.25;
    for (let r = 0; r < 3; r++) {
      const topX = (0.18 + r * 0.28) * buf.w;
      const spread = 16 * s;
      for (let y = 0; y < buf.h * 0.78; y++) {
        const cx = topX + y * dir;
        for (let dx = -spread; dx <= spread; dx++) {
          const falloff = 1 - Math.abs(dx) / spread;
          if (falloff * 0.55 > bayerAt(Math.floor(cx + dx), y)) {
            buf.blend(cx + dx, y, rayCol, rayAlpha * falloff);
          }
        }
      }
    }
  }

  // 6. Hero foreground emerald/seasonal hill
  const hLit = shadeByDay(pal.hillLit, d, 0.7);
  const hMid = shadeByDay(pal.hillMid, d, 0.72);
  const hDark = shadeByDay(pal.hillDark, d, 0.76);
  const treeX = Math.round(buf.w * 0.5);
  const hillTopY = Math.round(buf.h * 0.65);

  for (let x = 0; x < buf.w; x++) {
    const dx = (x - treeX) / (buf.w * 0.65);
    const hy = Math.round(hillTopY + dx * dx * 38 * s + Math.sin(x * 0.07) * 2 * s);
    for (let y = hy; y < buf.h; y++) {
      const depth = (y - hy) / Math.max(1, buf.h - hy);
      let col: RGB;
      if (depth < 0.14) {
        col = ditherPick(hLit, hMid, depth * 6.5, x, y);
      } else if (depth < 0.52) {
        col = ditherPick(hMid, hDark, (depth - 0.14) * 2.5, x, y);
      } else {
        col = ditherPick(hDark, [14, 20, 28], clamp((depth - 0.52) * 1.4, 0, 1), x, y);
      }
      // Subtle fallen petals/leaves dotted across the grass
      if (hash2(x >> 1, y >> 1, 202) > 0.965 && depth < 0.45) {
        col = shadeByDay(pal.petalA, d, 0.55);
      }
      buf.set(x, y, col);
    }
  }

  // Dynamic cast shadow of the sacred tree across the hillside (smooth blended)
  const shadowOffset = d.isDay ? -d.sunXNorm * 32 * s : 16 * s;
  const shadowRx = (42 + Math.abs(shadowOffset) * 0.4) * s;
  const shadowRy = 9 * s;
  buf.blendEllipse(
    treeX + shadowOffset,
    hillTopY + 11 * s,
    shadowRx,
    shadowRy,
    mixRgb(hDark, [8, 12, 22], 0.65),
    0.42,
  );
  buf.blendEllipse(
    treeX + shadowOffset * 0.6,
    hillTopY + 10 * s,
    shadowRx * 0.68,
    shadowRy * 0.68,
    [10, 14, 24],
    0.28,
  );

  // Winding stepping stones toward tree
  for (let i = 0; i < 4; i++) {
    const stY = hillTopY + (22 + i * 11) * s;
    const stX = treeX + Math.sin(i * 1.1) * 18 * s;
    buf.ellipse(stX, stY, (8 + i * 2) * s, (3 + i * 0.5) * s, shadeByDay([148, 146, 142], d, 0.65));
    buf.ellipse(stX - 1, stY - 1, (6 + i * 1.5) * s, (2 + i * 0.4) * s, shadeByDay([184, 182, 176], d, 0.65));
  }

  // 7. Ancient gnarled trunk & organic spreading roots/boughs
  const barkLit = shadeByDay([134, 90, 60], d, 0.65);
  const barkMid = shadeByDay([88, 56, 38], d, 0.7);
  const barkDark = shadeByDay([46, 30, 22], d, 0.75);
  const trunkBaseY = hillTopY + Math.round(12 * s);
  const trunkTopY = Math.round(buf.h * 0.45);

  // Curved primary upper boughs drawn behind/into the canopy so trunk never looks chopped flat
  buf.line(treeX - 5 * s, trunkTopY + 12 * s, treeX - 24 * s, trunkTopY - 4 * s, barkDark, Math.max(3, Math.round(7 * s)));
  buf.line(treeX - 24 * s, trunkTopY - 4 * s, treeX - 44 * s, trunkTopY - 18 * s, barkDark, Math.max(2, Math.round(4 * s)));
  buf.line(treeX + 4 * s, trunkTopY + 12 * s, treeX + 24 * s, trunkTopY - 4 * s, barkMid, Math.max(3, Math.round(7 * s)));
  buf.line(treeX + 24 * s, trunkTopY - 4 * s, treeX + 46 * s, trunkTopY - 20 * s, barkMid, Math.max(2, Math.round(4 * s)));
  buf.line(treeX, trunkTopY + 8 * s, treeX - 6 * s, trunkTopY - 24 * s, barkMid, Math.max(3, Math.round(6 * s)));

  for (let y = trunkTopY; y <= trunkBaseY; y++) {
    const t = (y - trunkTopY) / Math.max(1, trunkBaseY - trunkTopY);
    const halfW = Math.round((7 + Math.pow(t, 2.0) * 17) * s);
    const sway = Math.round(Math.sin(t * 3.1) * 2 * s);
    for (let dx = -halfW; dx <= halfW; dx++) {
      const px = treeX + sway + dx;
      const litSide = sunRight ? dx > 0 : dx < 0;
      const groove = hash2(dx >> 1, y >> 2, 71) > 0.76;
      const col = groove
        ? barkDark
        : litSide && Math.abs(dx) > halfW * 0.35
          ? barkLit
          : Math.abs(dx) > halfW * 0.5
            ? barkDark
            : barkMid;
      buf.set(px, y, col);
    }
  }
  // Major spreading roots gripping the hill
  buf.line(treeX - 8 * s, trunkBaseY - 5 * s, treeX - 28 * s, trunkBaseY + 6 * s, barkDark, Math.max(2, Math.round(4 * s)));
  buf.line(treeX - 12 * s, trunkBaseY - 2 * s, treeX - 18 * s, trunkBaseY + 10 * s, barkMid, Math.max(2, Math.round(3 * s)));
  buf.line(treeX + 8 * s, trunkBaseY - 5 * s, treeX + 28 * s, trunkBaseY + 7 * s, barkMid, Math.max(2, Math.round(4 * s)));
  buf.line(treeX + 12 * s, trunkBaseY - 2 * s, treeX + 18 * s, trunkBaseY + 10 * s, barkDark, Math.max(2, Math.round(3 * s)));

  // Stone lantern (tōrō) beside the roots — glows at dusk/night!
  const lX = treeX + Math.round(42 * s);
  const lY = hillTopY + Math.round(14 * s);
  const stoneLit = shadeByDay([172, 174, 178], d, 0.6);
  const stoneDark = shadeByDay([98, 102, 112], d, 0.7);
  buf.rect(lX - Math.round(4 * s), lY - Math.round(3 * s), Math.round(8 * s), Math.round(3 * s), stoneDark);
  buf.rect(lX - Math.round(2 * s), lY - Math.round(12 * s), Math.round(4 * s), Math.round(9 * s), stoneLit);
  buf.rect(lX - Math.round(4 * s), lY - Math.round(18 * s), Math.round(8 * s), Math.round(6 * s), stoneDark);
  const lGlow = clamp(d.lightGlow, 0, 1);
  if (lGlow > 0.1) {
    buf.ditherEllipse(lX, lY - Math.round(15 * s), Math.round(12 * s), Math.round(12 * s), [255, 208, 96], lGlow * 0.45);
  }
  buf.rect(
    lX - Math.round(2 * s),
    lY - Math.round(17 * s),
    Math.round(4 * s),
    Math.round(4 * s),
    lGlow > 0.15 ? mixRgb([255, 198, 72], [255, 250, 210], lGlow) : stoneDark,
  );
  // Roof cap of stone lantern
  buf.ellipse(lX, lY - Math.round(19 * s), Math.round(7 * s), Math.round(3 * s), stoneLit);

  // 8. Lush multi-tiered ancient canopy (16 sculpted overlapping pixel puffs)
  const wind = Math.sin(timeSec * 1.4) * 2.2 * s;
  // Deep under-canopy cradle cluster for seamless branch integration
  const puffs = [
    // Deep back shadow clusters
    { ox: -54, oy: -4, rx: 28, ry: 22, tier: 0 },
    { ox: 56, oy: -2, rx: 28, ry: 22, tier: 0 },
    { ox: -26, oy: -14, rx: 32, ry: 24, tier: 0 },
    { ox: 28, oy: -14, rx: 32, ry: 24, tier: 0 },
    { ox: 0, oy: -20, rx: 28, ry: 20, tier: 0 },
    { ox: 0, oy: -38, rx: 34, ry: 26, tier: 0 },
    // Mid foliage puffs
    { ox: -48, oy: -16, rx: 26, ry: 20, tier: 1 },
    { ox: 48, oy: -16, rx: 26, ry: 20, tier: 1 },
    { ox: -16, oy: -28, rx: 28, ry: 22, tier: 1 },
    { ox: 18, oy: -30, rx: 28, ry: 22, tier: 1 },
    { ox: 0, oy: -50, rx: 30, ry: 22, tier: 1 },
    // Sunlit crown highlights
    { ox: -36, oy: -30, rx: 20, ry: 15, tier: 2 },
    { ox: 34, oy: -28, rx: 20, ry: 15, tier: 2 },
    { ox: -10, oy: -44, rx: 22, ry: 16, tier: 2 },
    { ox: 12, oy: -42, rx: 20, ry: 15, tier: 2 },
    { ox: 0, oy: -58, rx: 22, ry: 15, tier: 2 },
  ];

  const cDeep = shadeByDay(pal.leafDeep, d, 0.7);
  const cDark = shadeByDay(pal.leafDark, d, 0.68);
  const cMid = shadeByDay(pal.leafMid, d, 0.62);
  const cLight = shadeByDay(mixRgb(pal.leafLight, d.sunTint, d.dayFactor * 0.25), d, 0.55);
  const cRim = shadeByDay(mixRgb(pal.leafRim, d.sunTint, 0.3), d, 0.45);
  const canopyCY = Math.round(buf.h * 0.42);

  for (const p of puffs) {
    const px = treeX + p.ox * s + wind * (p.tier === 2 ? 1 : p.tier === 1 ? 0.65 : 0.35);
    const py = canopyCY + p.oy * s;
    const rx = p.rx * s;
    const ry = p.ry * s;
    const x0 = Math.max(0, Math.floor(px - rx));
    const x1 = Math.min(buf.w - 1, Math.ceil(px + rx));
    const y0 = Math.max(0, Math.floor(py - ry));
    const y1 = Math.min(buf.h - 1, Math.ceil(py + ry));

    for (let y = y0; y <= y1; y++) {
      const ny = (y - (py - ry)) / (2 * ry);
      for (let x = x0; x <= x1; x++) {
        const dx = (x - px) / rx;
        const dy = (y - py) / ry;
        if (dx * dx + dy * dy > 1) continue;
        // Organic leafy pixel stipple along edges
        if (dx * dx + dy * dy > 0.8 && hash2(x, y, 42) < 0.25) continue;

        const sideBias = sunRight ? dx * 0.25 : -dx * 0.25;
        const light = clamp(1 - ny + sideBias + p.tier * 0.14, 0, 1);
        let col: RGB;
        if (light < 0.26) col = ditherPick(cDeep, cDark, light / 0.26, x, y);
        else if (light < 0.52) col = ditherPick(cDark, cMid, (light - 0.26) / 0.26, x, y);
        else if (light < 0.82) col = ditherPick(cMid, cLight, (light - 0.52) / 0.3, x, y);
        else col = ditherPick(cLight, cRim, (light - 0.82) / 0.18, x, y);
        buf.set(x, y, col);
      }
    }
  }

  // 9. Falling petals / leaves / snow
  const petalCount = season === "summer" ? 16 : 46;
  for (let i = 0; i < petalCount; i++) {
    const bx = hash2(i, 1, 303) * buf.w;
    const by = hash2(i, 2, 303) * buf.h * 0.88;
    const spd = (season === "winter" ? 18 : 22) + hash2(i, 3, 303) * 16;
    const px = ((bx - timeSec * 14 * s + Math.sin(timeSec * 1.8 + i) * 12 * s) % buf.w + buf.w) % buf.w;
    const py = (by + timeSec * spd * s) % (buf.h * 0.88);
    const col = i % 2 === 0 ? shadeByDay(pal.petalA, d, 0.45) : shadeByDay(pal.petalB, d, 0.45);
    buf.set(px, py, col);
    if (i % 3 === 0 && buf.w >= 160) {
      buf.set(px + 1, py, col);
      if (season === "autumn") buf.set(px, py + 1, col);
    }
  }

  // 10. Daytime circling pixel birds OR nighttime golden fireflies
  if (d.dayFactor > 0.35) {
    const birdCol: RGB = shadeByDay([36, 40, 56], d, 0.5);
    for (let i = 0; i < 4; i++) {
      const bx = ((timeSec * (14 + i * 3) + i * 68) % (VW + 40) - 20) * s;
      const by = (56 + i * 16 + Math.sin(timeSec * 2 + i) * 6) * s;
      const flap = Math.sin(timeSec * 9 + i * 1.9) > 0 ? -1 : 1;
      buf.set(bx, by, birdCol);
      buf.set(bx - 2 * s, by + flap * s, birdCol);
      buf.set(bx + 2 * s, by + flap * s, birdCol);
    }
  }
  drawFireflies(buf, d.lightGlow, timeSec, 18, 0.48, 0.82, 404);

  // Weather overlay if user combines rain/snow
  if (weather === "rain" || weather === "storm" || weather === "snow") {
    drawWeatherParticles(buf, weather, timeSec);
  }

  // Rich bottom scrubber scrim
  for (let y = Math.round(buf.h * 0.72); y < buf.h; y++) {
    buf.blendRect(0, y, buf.w, 1, [8, 12, 24], smoothstep(buf.h * 0.72, buf.h, y) * 0.72);
  }
}

/* -------------------------------------------------------------------------- */
/* World 3: Celestial Sky & Ocean (Sun Corona, Cratered Moon, Aurora)         */
/* -------------------------------------------------------------------------- */

function renderCelestialSky(
  buf: PixelBuffer,
  d: DiurnalState,
  weather: PixelLivingWeather,
  timeSec: number,
): void {
  const s = buf.w / VW;
  const horizonY = Math.round(buf.h * 0.64);

  // 1. Continuous Bayer-dithered sky
  buf.skyGradient(horizonY, d.sky);

  // 2. Milky Way + Twinkling Stars
  drawStars(buf, horizonY - Math.round(6 * s), d.starAlpha, timeSec, true);

  // 3. Undulating Bayer-dithered Aurora Borealis at night/dusk
  if (d.starAlpha > 0.25) {
    const auroraStrength = (d.starAlpha - 0.25) / 0.75;
    for (let x = 0; x < buf.w; x++) {
      const xn = x / buf.w;
      const baseY = horizonY * (0.48 + Math.sin(xn * 4.8 + timeSec * 0.45) * 0.11 + Math.cos(xn * 9.5 - timeSec * 0.28) * 0.04);
      const ribbonH = (44 + Math.sin(xn * 7.8 + timeSec * 0.7) * 18) * s;
      for (let dy = 0; dy < ribbonH; dy++) {
        const py = Math.round(baseY - dy);
        if (py < 0 || py >= horizonY) continue;
        const frac = dy / ribbonH;
        const fade = Math.sin(frac * Math.PI) * auroraStrength * 0.78;
        if (fade > bayerAt(x, py)) {
          const col = mixRgb([56, 250, 186], [142, 118, 255], clamp(frac * 0.9 + Math.sin(xn * 4 + timeSec * 0.3) * 0.12, 0, 1));
          buf.blend(x, py, col, fade * 0.78);
        }
      }
    }
  }

  // 4. Shooting meteor occasionally at night
  if (d.starAlpha > 0.55) {
    const mCycle = (timeSec * 0.22) % 1;
    if (mCycle < 0.26) {
      const mp = mCycle / 0.26;
      const mx = (0.15 + mp * 0.6) * buf.w;
      const my = (0.1 + mp * 0.22) * horizonY;
      buf.blendLine(mx, my, mx - 24 * s, my - 9 * s, [238, 248, 255], (1 - mp) * 0.88);
      buf.set(mx, my, [255, 255, 255]);
    }
  }

  // 5. Hero 32-bit Sun with Corona Rays OR Detailed Cratered Moon
  const cel = drawSunOrMoon(buf, d, horizonY, 22, timeSec, true);

  // 6. High wispy horizon clouds
  drawLayeredClouds(buf, d, weather, horizonY * 0.82, timeSec * 0.65);

  // 7. Expansive animated Bayer-dithered pixel ocean (reflects sky/aurora/sun before cliff overlay)
  const sheenCol: RGB = cel.isSun ? d.sunTint : [214, 232, 255];
  for (let y = horizonY; y < buf.h; y++) {
    const t = (y - horizonY) / Math.max(1, buf.h - horizonY);
    const mirrorY = clamp(horizonY - 1 - Math.round((y - horizonY) * 1.15), 0, horizonY - 1);
    const waveShift = Math.round(Math.sin(y * 0.38 - timeSec * 2.4) * (1.5 + t * 3) * s);
    for (let x = 0; x < buf.w; x++) {
      const reflected = buf.getRgb(clamp(x + waveShift, 0, buf.w - 1), mirrorY);
      const deepSea = shadeByDay([14, 48, 96], d, 0.72);
      const baseCol = ditherPick(mixRgb(reflected, deepSea, 0.28 + t * 0.44), deepSea, t * 0.22, x, y);
      buf.set(x, y, baseCol);
    }

    // Crisp horizontal wave crest highlights
    const crestPhase = Math.sin(y * 0.55 - timeSec * 2.8);
    if (crestPhase > 0.74) {
      for (let x = 0; x < buf.w; x++) {
        if (hash2(x >> 2, y, 61) > 0.58) {
          buf.blend(x, y, mixRgb(d.sky[3], [240, 248, 255], 0.5), 0.22 * (1 - t * 0.5));
        }
      }
    }

    // Bright shimmering celestial reflection pillar
    const shimmer = 0.55 + 0.45 * Math.sin(y * 0.62 - timeSec * 3.8);
    const halfSpan = Math.max(4, Math.round((16 + t * 36) * s * shimmer));
    for (let dx = -halfSpan; dx <= halfSpan; dx++) {
      const px = Math.round(cel.cx + dx);
      const norm = 1 - Math.abs(dx) / Math.max(1, halfSpan);
      if (norm * norm * 0.85 > bayerAt(px, y)) {
        buf.blend(px, y, sheenCol, 0.35 + norm * 0.48);
      }
    }
  }

  // 8. Distant sea cliffs / lighthouse cape anchored cleanly on right horizon
  const cliffCol = mixRgb(d.sky[1], [16, 22, 38], 0.76);
  for (let x = Math.round(buf.w * 0.72); x < buf.w; x++) {
    const t = (x - buf.w * 0.72) / (buf.w * 0.28);
    const topY = Math.round(horizonY - (4 + Math.pow(t, 1.35) * 28 + Math.sin(x * 0.12) * 2) * s);
    buf.rect(x, topY, 1, horizonY - topY + Math.round(3 * s), cliffCol);
  }
  const lhX = Math.round(buf.w * 0.86);
  const lhY = Math.round(horizonY - 18 * s);
  buf.rect(lhX, lhY - Math.round(14 * s), Math.round(4 * s), Math.round(14 * s), shadeByDay([238, 232, 224], d, 0.5));
  buf.rect(lhX, lhY - Math.round(10 * s), Math.round(4 * s), Math.round(3 * s), shadeByDay([196, 52, 48], d, 0.5));
  if (d.lightGlow > 0.2) {
    const beamLen = Math.round(48 * s * (0.45 + 0.55 * Math.abs(Math.sin(timeSec * 0.9))));
    for (let dx = 1; dx < beamLen; dx++) {
      const spread = Math.ceil(dx * 0.14);
      const a = (1 - dx / beamLen) * d.lightGlow * 0.4;
      buf.blendRect(lhX - dx, lhY - Math.round(14 * s) - Math.floor(spread / 2), 1, spread, [255, 240, 178], a);
    }
    buf.set(lhX + 1, lhY - Math.round(14 * s), [255, 248, 200]);
  }

  // Dark foreground coastal edge
  for (let x = 0; x < buf.w; x++) {
    const edgeY = Math.round(buf.h - (10 + Math.sin(x * 0.04) * 5) * s);
    buf.rect(x, edgeY, 1, buf.h - edgeY, [10, 14, 28]);
  }

  if (weather === "rain" || weather === "storm" || weather === "snow") {
    drawWeatherParticles(buf, weather, timeSec, horizonY);
  }

  for (let y = Math.round(buf.h * 0.72); y < buf.h; y++) {
    buf.blendRect(0, y, buf.w, 1, [8, 12, 24], smoothstep(buf.h * 0.72, buf.h, y) * 0.74);
  }
}

/* -------------------------------------------------------------------------- */
/* World 4: Bloom Garden (Sun-tracking Flowers, Bees, Butterflies, Dew)       */
/* -------------------------------------------------------------------------- */

function drawSunflower(
  buf: PixelBuffer,
  baseX: number,
  baseY: number,
  stemH: number,
  headR: number,
  bloom: number,
  tiltNorm: number,
  sway: number,
  d: DiurnalState,
): { hx: number; hy: number } {
  const s = buf.w / VW;
  const hx = baseX + sway + tiltNorm * 8 * s;
  const hy = baseY - stemH;

  // Stem & curved leaves
  const stemCol = shadeByDay([42, 126, 52], d, 0.62);
  const stemDark = shadeByDay([26, 82, 38], d, 0.68);
  const midX = baseX + sway * 0.4;
  const midY = baseY - stemH * 0.5;
  buf.line(baseX, baseY, midX, midY, stemCol, Math.max(2, Math.round(3.5 * s)));
  buf.line(midX, midY, hx, hy, stemCol, Math.max(2, Math.round(3.5 * s)));

  // Opposite leaves
  buf.ellipse(midX - 9 * s, midY + 4 * s, 9 * s, 4 * s, stemCol);
  buf.ellipse(midX + 9 * s, midY - 6 * s, 8 * s, 3.8 * s, stemDark);

  // Petals open/close dynamically with diurnal bloomFactor — lush overlapping pointed rays!
  const openScale = 0.52 + 0.48 * bloom;
  const petalDark = shadeByDay(mixRgb([224, 124, 16], d.sunTint, 0.16), d, 0.55);
  const petalMid = shadeByDay(mixRgb([248, 178, 32], d.sunTint, 0.2), d, 0.48);
  const petalHi = shadeByDay([255, 232, 74], d, 0.38);
  const petalCount = 16;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = pass; i < petalCount; i += 2) {
      const ang = (i / petalCount) * Math.PI * 2 + (pass === 1 ? 0.04 : 0);
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const innerR = headR * 0.42;
      const outerR = headR * (pass === 0 ? 1.0 + openScale * 0.56 : 0.92 + openScale * 0.48);
      const maxW = headR * (pass === 0 ? 0.26 : 0.22);
      const steps = Math.ceil((outerR - innerR) * 1.4);
      for (let st = 0; st <= steps; st++) {
        const f = st / Math.max(1, steps);
        const rad = innerR + (outerR - innerR) * f;
        const w = Math.sin(f * Math.PI * 0.92) * maxW;
        const px = hx + cosA * rad * (0.9 + Math.abs(tiltNorm) * 0.05);
        const py = hy + sinA * rad * openScale;
        const col = f > 0.62 ? petalHi : pass === 0 ? petalMid : petalDark;
        buf.circle(px, py, Math.max(1, w), col);
      }
    }
  }

  // Dark spiral seed disc tracking the sun slightly
  const discX = hx + tiltNorm * 2 * s;
  buf.circle(discX, hy, headR * 0.66, shadeByDay([72, 42, 22], d, 0.65));
  buf.circle(discX - headR * 0.12, hy - headR * 0.12, headR * 0.42, shadeByDay([116, 68, 32], d, 0.6));
  // Crisp seed dots
  for (let sy = -2; sy <= 2; sy++) {
    for (let sx = -2; sx <= 2; sx++) {
      if (sx * sx + sy * sy <= 5 && (sx + sy) % 2 === 0) {
        buf.set(discX + sx * 2.5 * s, hy + sy * 2.5 * s, shadeByDay([168, 108, 48], d, 0.6));
      }
    }
  }
  return { hx, hy };
}

function drawRose(
  buf: PixelBuffer,
  baseX: number,
  baseY: number,
  stemH: number,
  r: number,
  bloom: number,
  sway: number,
  d: DiurnalState,
  hue: "crimson" | "pink",
): void {
  const s = buf.w / VW;
  const hx = baseX + sway;
  const hy = baseY - stemH;
  buf.line(baseX, baseY, hx, hy, shadeByDay([38, 112, 54], d, 0.65), Math.max(2, Math.round(2.5 * s)));
  buf.ellipse(hx - 6 * s, hy + stemH * 0.45, 6 * s, 2.8 * s, shadeByDay([46, 134, 62], d, 0.65));

  const dark = shadeByDay(hue === "crimson" ? [126, 22, 48] : [168, 52, 98], d, 0.58);
  const mid = shadeByDay(hue === "crimson" ? [208, 42, 68] : [236, 106, 152], d, 0.5);
  const hi = shadeByDay(hue === "crimson" ? [255, 116, 132] : [255, 194, 218], d, 0.44);

  const openW = r * (0.62 + bloom * 0.48);
  const openH = r * (0.8 + bloom * 0.16);
  // Green calyx
  buf.ellipse(hx, hy + openH * 0.4, openW * 0.72, openH * 0.35, shadeByDay([34, 104, 48], d, 0.65));
  // Layered spiral petals
  buf.ellipse(hx, hy, openW, openH, dark);
  buf.ellipse(hx - openW * 0.28, hy - openH * 0.1, openW * 0.58, openH * 0.68, mid);
  buf.ellipse(hx + openW * 0.28, hy - openH * 0.08, openW * 0.54, openH * 0.64, mid);
  buf.ellipse(hx, hy - openH * 0.22, openW * 0.42, openH * 0.42, hi);
}

function drawTulip(
  buf: PixelBuffer,
  baseX: number,
  baseY: number,
  stemH: number,
  r: number,
  bloom: number,
  sway: number,
  d: DiurnalState,
  colorMain: RGB,
  colorHi: RGB,
): void {
  const s = buf.w / VW;
  const hx = baseX + sway;
  const hy = baseY - stemH;
  buf.line(baseX, baseY, hx, hy, shadeByDay([52, 140, 64], d, 0.65), Math.max(1, Math.round(2 * s)));
  const cMid = shadeByDay(colorMain, d, 0.5);
  const cHi = shadeByDay(colorHi, d, 0.45);
  const spread = (0.55 + bloom * 0.55) * r;
  buf.ellipse(hx - spread * 0.45, hy, r * 0.5, r * 0.9, cMid);
  buf.ellipse(hx + spread * 0.45, hy, r * 0.5, r * 0.9, cMid);
  buf.ellipse(hx, hy - r * 0.12, r * 0.58, r * 0.95, cHi);
}

function drawBee(buf: PixelBuffer, x: number, y: number, timeSec: number): void {
  const s = buf.w / VW;
  const flap = Math.sin(timeSec * 36) > 0 ? 1 : -1;
  // Translucent fluttering wings
  buf.blendEllipse(x - 2 * s, y - (3 + flap) * s, 3 * s, 2 * s, [242, 248, 255], 0.8);
  buf.blendEllipse(x + 2 * s, y - (3 + flap) * s, 3 * s, 2 * s, [242, 248, 255], 0.8);
  // Striped fuzzy body
  buf.ellipse(x, y, 4.5 * s, 2.8 * s, [255, 210, 48]);
  buf.rect(x - Math.round(1.5 * s), y - Math.round(2.5 * s), Math.max(1, Math.round(1.5 * s)), Math.round(5 * s), [34, 24, 18]);
  buf.rect(x + Math.round(1.5 * s), y - Math.round(2.2 * s), Math.max(1, Math.round(1.4 * s)), Math.round(4.4 * s), [34, 24, 18]);
}

function drawButterfly(
  buf: PixelBuffer,
  x: number,
  y: number,
  timeSec: number,
  phase: number,
  wingCol: RGB,
): void {
  const s = buf.w / VW;
  const wingOpen = 0.32 + 0.68 * Math.abs(Math.sin(timeSec * 8 + phase));
  const w = Math.max(2.2, 6.2 * wingOpen) * s;
  const rimCol = scaleRgb(wingCol, 0.25);
  // Crisp dark-rimmed upper & lower wings
  buf.ellipse(x - w * 0.85, y - 1.5 * s, w * 1.12, 4.4 * s, rimCol);
  buf.ellipse(x + w * 0.85, y - 1.5 * s, w * 1.12, 4.4 * s, rimCol);
  buf.ellipse(x - w * 0.85, y - 1.5 * s, w * 0.82, 3.3 * s, wingCol);
  buf.ellipse(x + w * 0.85, y - 1.5 * s, w * 0.82, 3.3 * s, wingCol);
  buf.ellipse(x - w * 0.62, y + 2.8 * s, w * 0.72, 2.8 * s, rimCol);
  buf.ellipse(x + w * 0.62, y + 2.8 * s, w * 0.72, 2.8 * s, rimCol);
  buf.ellipse(x - w * 0.62, y + 2.8 * s, w * 0.48, 1.9 * s, mixRgb(wingCol, [255, 250, 224], 0.25));
  buf.ellipse(x + w * 0.62, y + 2.8 * s, w * 0.48, 1.9 * s, mixRgb(wingCol, [255, 250, 224], 0.25));
  // Tiny body + wing spot
  buf.rect(Math.round(x), Math.round(y - 3.5 * s), Math.max(1, Math.round(1.2 * s)), Math.round(7.5 * s), [26, 20, 26]);
  buf.set(x - w * 0.8, y - 2 * s, [255, 255, 255]);
  buf.set(x + w * 0.8, y - 2 * s, [255, 255, 255]);
}

function renderBloomGarden(
  buf: PixelBuffer,
  d: DiurnalState,
  weather: PixelLivingWeather,
  timeSec: number,
): void {
  const s = buf.w / VW;
  const horizonY = Math.round(buf.h * 0.56);

  // 1. Continuous Bayer-dithered sky + sun/moon + clouds
  buf.skyGradient(horizonY, d.sky);
  drawStars(buf, horizonY - Math.round(18 * s), d.starAlpha, timeSec, false);
  drawSunOrMoon(buf, d, horizonY - Math.round(6 * s), 12, timeSec, false);
  drawLayeredClouds(buf, d, weather, horizonY, timeSec);

  // 2. Rolling distant meadow hills
  const farMeadow = shadeByDay([112, 184, 98], d, 0.65);
  const midMeadow = shadeByDay([64, 146, 68], d, 0.7);
  for (let x = 0; x < buf.w; x++) {
    const fy = Math.round(horizonY - (8 + Math.sin(x * 0.025 + 1.2) * 12) * s);
    buf.rect(x, fy, 1, horizonY - fy + Math.round(12 * s), farMeadow);
  }
  for (let x = 0; x < buf.w; x++) {
    const my = Math.round(horizonY + (4 + Math.cos(x * 0.03) * 8) * s);
    buf.rect(x, my, 1, buf.h - my, midMeadow);
  }

  // 3. Charming white wooden picket fence curving across midground
  const fenceY = Math.round(buf.h * 0.55);
  const fenceLit = shadeByDay([244, 238, 224], d, 0.62);
  const fenceShade = shadeByDay([196, 188, 174], d, 0.68);
  buf.rect(0, fenceY + Math.round(6 * s), buf.w, Math.round(3 * s), fenceShade);
  buf.rect(0, fenceY + Math.round(15 * s), buf.w, Math.round(3 * s), fenceShade);
  for (let fx = Math.round(4 * s); fx < buf.w; fx += Math.round(14 * s)) {
    const curve = Math.round(Math.sin(fx * 0.025) * 3 * s);
    const py = fenceY + curve;
    buf.rect(fx, py, Math.round(7 * s), Math.round(24 * s), fenceLit);
    buf.rect(fx + Math.round(5 * s), py, Math.round(2 * s), Math.round(24 * s), fenceShade);
    buf.ellipse(fx + Math.round(3.5 * s), py, Math.round(3.5 * s), Math.round(3 * s), fenceLit);
  }

  // 4. Layered lush garden bed with rich grass depth
  const grassLit = shadeByDay([92, 178, 76], d, 0.72);
  const grassDark = shadeByDay([24, 72, 36], d, 0.78);
  const bedY = Math.round(buf.h * 0.62);
  for (let y = bedY; y < buf.h; y++) {
    const t = (y - bedY) / Math.max(1, buf.h - bedY);
    for (let x = 0; x < buf.w; x++) {
      const col = ditherPick(grassLit, grassDark, clamp(t * 1.15, 0, 1), x, y);
      buf.set(x, y, col);
    }
  }
  // Soft rounded garden bushes hugging the picket fence
  const bushDark = shadeByDay([28, 92, 46], d, 0.72);
  const bushLit = shadeByDay([68, 152, 68], d, 0.68);
  for (const bx of [18, 54, 138, 198, 226]) {
    buf.ellipse(bx * s, bedY + 2 * s, 20 * s, 10 * s, bushDark);
    buf.ellipse((bx - 4) * s, bedY - 1 * s, 14 * s, 7 * s, bushLit);
  }

  const wind = Math.sin(timeSec * 1.7) * 3.5 * s;
  const tilt = d.isDay ? d.sunXNorm : 0;

  // 5. Back row pastel tulips & lavender sprigs
  const tulips = [
    { x: 24, h: 42, r: 9, m: [198, 108, 232] as RGB, hi: [238, 178, 255] as RGB },
    { x: 48, h: 36, r: 8, m: [255, 132, 168] as RGB, hi: [255, 204, 222] as RGB },
    { x: 108, h: 40, r: 9, m: [255, 184, 76] as RGB, hi: [255, 232, 148] as RGB },
    { x: 186, h: 44, r: 9.5, m: [122, 168, 255] as RGB, hi: [198, 224, 255] as RGB },
    { x: 214, h: 38, r: 8.5, m: [255, 118, 138] as RGB, hi: [255, 194, 204] as RGB },
  ];
  for (let i = 0; i < tulips.length; i++) {
    const tp = tulips[i];
    drawTulip(
      buf,
      tp.x * s,
      bedY + Math.round(30 * s),
      tp.h * s,
      tp.r * s,
      d.bloomFactor,
      wind * (0.6 + (i % 3) * 0.2),
      d,
      tp.m,
      tp.hi,
    );
  }

  // 6. Hero Sun-tracking Sunflowers
  const sf1 = drawSunflower(buf, 74 * s, bedY + Math.round(52 * s), 76 * s, 19 * s, d.bloomFactor, tilt, wind * 0.85, d);
  const sf2 = drawSunflower(buf, 160 * s, bedY + Math.round(56 * s), 64 * s, 16 * s, d.bloomFactor, tilt, -wind * 0.7, d);

  // 7. Foreground Velvet Roses & Daisies
  drawRose(buf, 42 * s, bedY + Math.round(78 * s), 48 * s, 13 * s, d.bloomFactor, wind * 0.75, d, "crimson");
  drawRose(buf, 122 * s, bedY + Math.round(84 * s), 42 * s, 12 * s, d.bloomFactor, -wind * 0.65, d, "pink");
  drawRose(buf, 198 * s, bedY + Math.round(78 * s), 46 * s, 12.5 * s, d.bloomFactor, wind * 0.6, d, "crimson");

  // White daisies along the very bottom grass
  const daisies = [16, 62, 92, 146, 174, 224];
  for (let i = 0; i < daisies.length; i++) {
    const dx = daisies[i] * s + wind * 0.4;
    const dy = bedY + (64 + (i % 3) * 8) * s;
    buf.circle(dx, dy, 4.5 * s * (0.7 + 0.3 * d.bloomFactor), shadeByDay([255, 255, 250], d, 0.45));
    buf.circle(dx, dy, 2 * s, shadeByDay([255, 206, 52], d, 0.5));
  }

  // Swaying foreground grass blades
  for (let i = 0; i < 42; i++) {
    const gx = (i * 5.8 + 2) * s;
    const gy = bedY + (74 + (i % 4) * 6) * s;
    const bh = (10 + (i % 3) * 6) * s;
    buf.line(gx, gy + bh, gx + wind * 0.9, gy, i % 2 === 0 ? grassLit : shadeByDay([126, 206, 98], d, 0.68), 1);
  }

  // 8. Night/Dawn Sparkling Dew Drops on petals
  if (d.bloomFactor < 0.7) {
    const dewAlpha = clamp((0.7 - d.bloomFactor) * 2.2, 0, 0.95);
    const dewSpots = [
      [sf1.hx - 8 * s, sf1.hy + 6 * s],
      [sf1.hx + 10 * s, sf1.hy - 4 * s],
      [sf2.hx - 6 * s, sf2.hy + 4 * s],
      [40 * s, bedY + 34 * s],
      [124 * s, bedY + 46 * s],
    ];
    for (const [dx, dy] of dewSpots) {
      buf.blend(dx, dy, [202, 244, 255], dewAlpha);
      buf.blend(dx, dy + 1, [142, 212, 248], dewAlpha * 0.8);
    }
  }

  // 9. Busy Daytime Pollinators (Bumblebees & Butterflies)
  if (d.dayFactor > 0.25 && weather !== "storm" && weather !== "rain") {
    const bee1X = sf1.hx + Math.cos(timeSec * 2.2) * 22 * s;
    const bee1Y = sf1.hy + Math.sin(timeSec * 3.1) * 12 * s;
    const bee2X = sf2.hx + Math.sin(timeSec * 1.9 + 1.4) * 20 * s;
    const bee2Y = sf2.hy + Math.cos(timeSec * 2.8 + 0.9) * 11 * s;
    drawBee(buf, bee1X, bee1Y, timeSec);
    drawBee(buf, bee2X, bee2Y, timeSec + 1.3);

    const bf1X = (112 + Math.sin(timeSec * 0.9) * 68) * s;
    const bf1Y = (146 + Math.cos(timeSec * 1.9) * 18) * s;
    const bf2X = (132 + Math.cos(timeSec * 0.75 + 2) * 64) * s;
    const bf2Y = (128 + Math.sin(timeSec * 1.6 + 1) * 16) * s;
    drawButterfly(buf, bf1X, bf1Y, timeSec, 0, [255, 148, 48]);
    drawButterfly(buf, bf2X, bf2Y, timeSec, 2.2, [118, 214, 255]);
  }

  // 10. Nighttime warm golden fireflies among the flowers
  drawFireflies(buf, d.lightGlow, timeSec, 18, 0.5, 0.86, 606);

  if (weather === "rain" || weather === "storm" || weather === "snow") {
    drawWeatherParticles(buf, weather, timeSec);
  }

  for (let y = Math.round(buf.h * 0.72); y < buf.h; y++) {
    buf.blendRect(0, y, buf.w, 1, [8, 12, 24], smoothstep(buf.h * 0.72, buf.h, y) * 0.74);
  }
}

/* -------------------------------------------------------------------------- */
/* Crisp Inline Pixel Icons & 5x7 Pixel Display Digits                        */
/* -------------------------------------------------------------------------- */

const PIXEL_FONT_5X7: Record<string, readonly string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "°": ["0110", "1001", "1001", "0110", "0000", "0000", "0000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
};

function PixelBigText({
  text,
  color = "#FFFFFF",
  shadowColor = "rgba(8,12,28,0.45)",
  className,
}: {
  text: string;
  color?: string;
  shadowColor?: string;
  className?: string;
}) {
  let cursor = 0;
  const rects: Array<{ x: number; y: number }> = [];
  for (const ch of text) {
    const glyph = PIXEL_FONT_5X7[ch];
    if (!glyph) {
      cursor += 3;
      continue;
    }
    const w = glyph[0].length;
    for (let y = 0; y < glyph.length; y++) {
      for (let x = 0; x < w; x++) {
        if (glyph[y][x] === "1") {
          rects.push({ x: cursor + x, y });
        }
      }
    }
    cursor += w + 1;
  }
  const vw = Math.max(1, cursor - 1) + 1;
  const vh = 8;

  return (
    <svg
      viewBox={`0 0 ${vw} ${vh}`}
      className={cn("h-10 w-auto shrink-0 select-none nb-pixelated", className)}
      shapeRendering="crispEdges"
      aria-label={text}
      role="img"
    >
      {rects.map((r, i) => (
        <rect
          key={`s-${i}`}
          x={r.x + 1}
          y={r.y + 1}
          width={1}
          height={1}
          fill={shadowColor}
        />
      ))}
      {rects.map((r, i) => (
        <rect key={`f-${i}`} x={r.x} y={r.y} width={1} height={1} fill={color} />
      ))}
    </svg>
  );
}

function MiniPixelIcon({ kind }: { kind: "play" | "pause" | PixelLivingWorld }) {
  return (
    <svg
      viewBox="0 0 8 8"
      className="h-3 w-3 shrink-0"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {kind === "play" && <path d="M2 1h1v1h1v1h2v2H4v1H3v1H2V1z" />}
      {kind === "pause" && <path d="M2 1h2v6H2V1zm3 0h2v6H5V1z" />}
      {kind === "alpine-weather" && <path d="M3 1h2v1h1v2h1v2H1V4h1V2h1V1z" />}
      {kind === "sacred-tree" && <path d="M2 1h4v1h1v2H6v1H5v2H3V5H2V4H1V2h1V1z" />}
      {kind === "celestial-sky" && <path d="M3 1h2v1H4v1H3v2h1v1h2v1H3V6H2V5H1V3h1V2h1V1z" />}
      {kind === "bloom-garden" && <path d="M3 1h2v1h1v1h1v2H6v1H5v1H3V6H2V5H1V3h1V2h1V1z" />}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Scrubber Histogram Data per World                                          */
/* -------------------------------------------------------------------------- */

function getScrubberBars(
  world: PixelLivingWorld,
  baseTempC: number,
  weather: PixelLivingWeather,
): number[] {
  const bars: number[] = [];
  for (let h = 0; h < 24; h++) {
    if (world === "alpine-weather") {
      const temp = computeTemperature(baseTempC, h, weather);
      const min = baseTempC - 6 + (weather === "snow" ? -12 : weather === "storm" ? -4 : weather === "rain" ? -3 : weather === "cloudy" ? -1.5 : 0);
      bars.push(clamp((temp - min) / 11, 0.16, 1));
    } else if (world === "celestial-sky") {
      const d = computeDiurnalState(h, "sunny", 0);
      bars.push(clamp(0.18 + d.sunHeight * 0.82, 0.18, 1));
    } else if (world === "bloom-garden") {
      const d = computeDiurnalState(h, "sunny", 0);
      bars.push(clamp(d.bloomFactor, 0.22, 1));
    } else {
      const d = computeDiurnalState(h, "sunny", 0);
      bars.push(clamp(0.24 + d.dayFactor * 0.76, 0.24, 1));
    }
  }
  return bars;
}

/* -------------------------------------------------------------------------- */
/* World Metadata                                                             */
/* -------------------------------------------------------------------------- */

const WORLD_ORDER: readonly PixelLivingWorld[] = [
  "alpine-weather",
  "sacred-tree",
  "celestial-sky",
  "bloom-garden",
];

const WORLD_LABELS: Record<PixelLivingWorld, { en: string; vi: string }> = {
  "alpine-weather": { en: "Weather", vi: "Thời tiết" },
  "sacred-tree": { en: "Tree", vi: "Đại thụ" },
  "celestial-sky": { en: "Sky", vi: "Bầu trời" },
  "bloom-garden": { en: "Garden", vi: "Vườn hoa" },
};

/* -------------------------------------------------------------------------- */
/* Main Component: PixelLivingCard                                            */
/* -------------------------------------------------------------------------- */

export function PixelLivingCard({
  world: controlledWorld,
  defaultWorld = "alpine-weather",
  onWorldChange,
  hour: controlledHour,
  defaultHour = 11,
  onHourChange,
  autoPlay: controlledAutoPlay,
  onAutoPlayChange,
  weather = "sunny",
  season = "spring",
  bitDepth = "32bit",
  locale = "en",
  location,
  temperatureC = 14,
  showWorldSwitcher = false,
  showScrubber = true,
  animated = true,
  className,
  ...rest
}: PixelLivingCardProps) {
  const { playSound } = usePixelSound();

  const [internalWorld, setInternalWorld] = React.useState<PixelLivingWorld>(defaultWorld);
  const [internalHour, setInternalHour] = React.useState<number>(wrapHour(defaultHour));
  const [internalAutoPlay, setInternalAutoPlay] = React.useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const activeWorld = controlledWorld ?? internalWorld;
  const activeHour = wrapHour(controlledHour ?? internalHour);
  const isPlaying = controlledAutoPlay ?? internalAutoPlay;

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const accentStripRef = React.useRef<HTMLCanvasElement | null>(null);
  const scrubberRef = React.useRef<HTMLDivElement | null>(null);
  const draggingRef = React.useRef(false);
  const hourRef = React.useRef(activeHour);
  const lastSnappedHourRef = React.useRef(Math.floor(activeHour));

  hourRef.current = activeHour;

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const updateHour = React.useCallback(
    (next: number, emitSound = false) => {
      const wrapped = wrapHour(next);
      hourRef.current = wrapped;
      if (controlledHour === undefined) {
        setInternalHour(wrapped);
      }
      onHourChange?.(wrapped);
      if (emitSound) {
        const floored = Math.floor(wrapped);
        if (floored !== lastSnappedHourRef.current) {
          lastSnappedHourRef.current = floored;
          playSound("blip");
        }
      }
    },
    [controlledHour, onHourChange, playSound],
  );

  const handleWorldSelect = React.useCallback(
    (next: PixelLivingWorld) => {
      if (controlledWorld === undefined) {
        setInternalWorld(next);
      }
      onWorldChange?.(next);
      playSound("click");
    },
    [controlledWorld, onWorldChange, playSound],
  );

  const toggleAutoPlay = React.useCallback(() => {
    const next = !isPlaying;
    if (controlledAutoPlay === undefined) {
      setInternalAutoPlay(next);
    }
    onAutoPlayChange?.(next);
    playSound("toggle");
  }, [controlledAutoPlay, isPlaying, onAutoPlayChange, playSound]);

  // Draw crisp Bayer-dithered accent separator strip using shared drawDitherBand helper
  React.useEffect(() => {
    const strip = accentStripRef.current;
    if (!strip) return;
    const ctx = strip.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const d = computeDiurnalState(activeHour, weather, 0);
    drawDitherBand(
      ctx,
      0,
      0,
      strip.width,
      strip.height,
      rgbToHex(d.sky[0]),
      rgbToHex(d.sky[3]),
      0.5,
    );
  }, [activeHour, weather]);

  // Main 60fps Canvas 2D living pixel renderer
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const { w, h } = BIT_DEPTH_CANVAS[bitDepth];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const imageData = ctx.createImageData(w, h);
    const buf = new PixelBuffer(w, h, imageData.data);

    let simTime = 0;
    let autoEmitAccum = 0;
    const shouldRun = (animated && !reducedMotion) || (isPlaying && !reducedMotion);

    const renderFrame = (dtRaw: number) => {
      const dt = Math.min(0.05, Math.max(0, dtRaw));

      if (animated && !reducedMotion) {
        simTime += dt;
      }

      if (isPlaying && !reducedMotion && !draggingRef.current && dt > 0) {
        const nextHour = wrapHour(hourRef.current + dt * 1.15);
        hourRef.current = nextHour;
        autoEmitAccum += dt;
        if (autoEmitAccum >= 0.12) {
          autoEmitAccum = 0;
          if (controlledHour === undefined) {
            setInternalHour(nextHour);
          }
          onHourChange?.(nextHour);
        }
      }

      const flashWave = Math.sin(simTime * 1.9) * Math.sin(simTime * 7.3);
      const lightningFlash =
        weather === "storm" && flashWave > 0.92 ? clamp((flashWave - 0.92) * 12, 0, 1) : 0;

      const d = computeDiurnalState(hourRef.current, weather, lightningFlash);

      if (activeWorld === "alpine-weather") {
        renderAlpineWeather(buf, d, weather, simTime, lightningFlash);
      } else if (activeWorld === "sacred-tree") {
        renderSacredTree(buf, d, season, weather, simTime);
      } else if (activeWorld === "celestial-sky") {
        renderCelestialSky(buf, d, weather, simTime);
      } else {
        renderBloomGarden(buf, d, weather, simTime);
      }

      ctx.putImageData(imageData, 0, 0);
    };

    return startViewportRafLoop({
      element: canvas,
      enabled: shouldRun,
      targetFps: 24,
      initialTime: 0,
      onFrame: (_elapsed, _nowMs, dtSec) => {
        renderFrame(dtSec);
      },
    });
  }, [
    activeWorld,
    animated,
    bitDepth,
    controlledHour,
    isPlaying,
    onHourChange,
    reducedMotion,
    season,
    weather,
    // Re-trigger single frame immediately when user scrubs while paused
    activeHour,
  ]);

  // Scrubber pointer math
  const setHourFromPointer = React.useCallback(
    (clientX: number, emitSound: boolean) => {
      const el = scrubberRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const norm = clamp((clientX - rect.left) / rect.width, 0, 1);
      updateHour(norm * 23.99, emitSound);
    },
    [updateHour],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setHourFromPointer(e.clientX, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    setHourFromPointer(e.clientX, true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.25 : 1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      updateHour(activeHour + step, true);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      updateHour(activeHour - step, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      updateHour(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      updateHour(23, true);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleAutoPlay();
    }
  };

  // Computed HUD state
  const diurnal = computeDiurnalState(activeHour, weather, 0);
  const { w: canvasW, h: canvasH } = BIT_DEPTH_CANVAS[bitDepth];
  const displayTemp = computeTemperature(temperatureC, activeHour, weather);
  const sunAngleDeg = diurnal.isDay
    ? Math.round(diurnal.sunHeight * 72)
    : -Math.round((1 - diurnal.starAlpha * 0.6) * 18 + 12);
  const bloomPct = Math.round(diurnal.bloomFactor * 100);

  const hudTitle =
    location ??
    (activeWorld === "alpine-weather"
      ? locale === "vi"
        ? "Đà Lạt"
        : "Glen Orrin"
      : activeWorld === "sacred-tree"
        ? locale === "vi"
          ? "Cây Cổ Thụ"
          : "Sacred Tree"
        : activeWorld === "celestial-sky"
          ? locale === "vi"
            ? "Biển Đêm"
            : "Celestial Sea"
          : locale === "vi"
            ? "Vườn Hoa"
            : "Bloom Garden");

  const hudSubtitle =
    activeWorld === "alpine-weather"
      ? getWeatherLabel(weather, locale)
      : activeWorld === "sacred-tree"
        ? getSeasonLabel(season, locale)
        : activeWorld === "celestial-sky"
          ? getCelestialLabel(activeHour, locale)
          : getGardenLabel(diurnal.bloomFactor, weather, locale);

  const hudReadout =
    activeWorld === "alpine-weather"
      ? `${displayTemp}°`
      : activeWorld === "bloom-garden"
        ? `${bloomPct}%`
        : activeWorld === "celestial-sky"
          ? `${sunAngleDeg >= 0 ? "+" : ""}${sunAngleDeg}°`
          : `${displayTemp}°`;

  const bars = React.useMemo(
    () => getScrubberBars(activeWorld, temperatureC, weather),
    [activeWorld, temperatureC, weather],
  );

  const thumbPercent = (activeHour / 23.99) * 100;
  const activeHourBucket = Math.floor(activeHour);
  const headerDarkText = diurnal.isLightSky;
  const headerFg = headerDarkText ? "text-[var(--nb-fg)]" : "text-white";
  const headerSub = headerDarkText ? "text-[var(--nb-fg)]/85" : "text-white/85";
  const headerShadow = headerDarkText
    ? "rgba(255,255,255,0.45)"
    : "rgba(8,12,28,0.52)";

  return (
    <div
      data-slot="pixel-living-card"
      data-world={activeWorld}
      data-bit-depth={bitDepth}
      data-weather={weather}
      data-season={season}
      data-hour={activeHour.toFixed(2)}
      data-autoplay={isPlaying ? "true" : "false"}
      className={cn(
        "relative flex w-full max-w-[340px] flex-col overflow-hidden border-[length:var(--nb-border-width,2px)] border-[var(--nb-border,#17141f)] bg-[var(--nb-screen-surface)] text-white shadow-[var(--nb-shadow-offset,3px)_var(--nb-shadow-offset,3px)_0_0_var(--nb-shadow-color,#17141f)] select-none",
        className,
      )}
      {...rest}
    >
      {/* Portrait Living Pixel Viewport (3:4) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          width={canvasW}
          height={canvasH}
          style={{ imageRendering: "pixelated" }}
          className="block h-full w-full nb-pixelated"
          aria-hidden="true"
        />

        {/* Crisp top scrim for guaranteed legibility across all 24h sky tones */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-28",
            headerDarkText
              ? "bg-gradient-to-b from-white/30 to-transparent"
              : "bg-gradient-to-b from-[#080c1f]/55 to-transparent",
          )}
        />

        {/* Top HUD Header */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 px-4 pt-4">
          <div className="min-w-0 flex-1">
            <div
              className={cn(
                "truncate nb-font-display text-lg font-bold leading-tight tracking-wide",
                headerFg,
              )}
              style={{
                textShadow: headerDarkText
                  ? "0 1px 0 rgba(255,255,255,0.5)"
                  : "0 2px 0 rgba(8,12,28,0.55)",
              }}
            >
              {hudTitle}
            </div>
            <div
              className={cn(
                "mt-0.5 truncate nb-font-mono text-xs font-medium",
                headerSub,
              )}
            >
              {hudSubtitle}
            </div>
            <div
              className={cn(
                "mt-2 inline-flex max-w-full items-center gap-1 whitespace-nowrap border px-1.5 py-0.5 nb-font-mono text-[10px] font-semibold uppercase tracking-wider",
                headerDarkText
                  ? "border-[var(--nb-screen-border)]/25 bg-[var(--nb-surface)]/50 text-[var(--nb-fg)]"
                  : "border-white/25 bg-[var(--nb-screen-bg)]/52 text-white/95",
              )}
            >
              <span className="truncate">{getPeriodLabel(activeHour, locale)}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{formatHour(activeHour, locale)}</span>
            </div>
          </div>

          <PixelBigText
            text={hudReadout}
            color={headerDarkText ? "#1A162B" : "#FFFFFF"}
            shadowColor={headerShadow}
            className="mt-0.5 h-8 max-w-[42%] sm:h-9"
          />
        </div>

        {/* Bottom 24h Interactive Scrubber Overlay */}
        {showScrubber && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 px-3 pb-3 pt-2">
            {/* Top label row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleAutoPlay}
                  aria-label={
                    isPlaying
                      ? locale === "vi"
                        ? "Tạm dừng chu kỳ 24 giờ"
                        : "Pause 24-hour cycle"
                      : locale === "vi"
                        ? "Chạy chu kỳ 24 giờ"
                        : "Play 24-hour cycle"
                  }
                  aria-pressed={isPlaying}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-white/35 bg-[var(--nb-screen-bg)]/75 text-white transition-colors hover:bg-[var(--nb-surface)]/20 focus-visible:outline-2 focus-visible:outline-[#FFD166]"
                >
                  <MiniPixelIcon kind={isPlaying ? "pause" : "play"} />
                </button>
                <span className="nb-font-mono text-xs font-bold tabular-nums text-white drop-shadow-[0_1px_0_rgba(0,0,0,0.8)]">
                  {formatHour(activeHour, locale)}
                </span>
              </div>

              <span className="nb-font-mono text-[10px] font-semibold uppercase tracking-wider text-white/95 [text-shadow:0_1px_2px_rgba(8,12,28,0.9)]">
                {locale === "vi" ? "Kéo 24 giờ" : "Scrub 24h"}
              </span>
            </div>

            {/* Bayer-dithered diurnal accent separator strip */}
            <canvas
              ref={accentStripRef}
              width={64}
              height={4}
              style={{ imageRendering: "pixelated" }}
              className="block h-1 w-full border border-white/15 nb-pixelated"
              aria-hidden="true"
            />

            {/* 24-column interactive histogram slider */}
            <div
              ref={scrubberRef}
              role="slider"
              tabIndex={0}
              aria-label={
                locale === "vi"
                  ? "Chọn giờ trong ngày (0 đến 23)"
                  : "Hour of day (0 to 23)"
              }
              aria-valuemin={0}
              aria-valuemax={23}
              aria-valuenow={activeHourBucket}
              aria-valuetext={`${formatHour(activeHour, locale)} - ${getPeriodLabel(activeHour, locale)}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              className="relative flex h-12 w-full cursor-ew-resize touch-none items-end gap-[2px] border border-white/25 bg-[var(--nb-screen-bg)]/72 px-1.5 pb-1.5 pt-2 focus-visible:outline-2 focus-visible:outline-[#FFD166]"
            >
              {bars.map((val, hIdx) => {
                const isActive = hIdx === activeHourBucket;
                const isDayBar = hIdx >= 6 && hIdx <= 18;
                return (
                  <span
                    key={hIdx}
                    style={{ height: `${Math.round(val * 100)}%` }}
                    className={cn(
                      "block flex-1 transition-colors duration-75",
                      isActive
                        ? "bg-[var(--nb-screen-amber)] shadow-[0_0_0_1px_#FFFFFF]"
                        : isDayBar
                          ? "bg-[var(--nb-screen-amber)]/55"
                          : "bg-[var(--nb-accent)]/42",
                    )}
                  />
                );
              })}

              {/* Crisp pixel playhead marker */}
              <span
                aria-hidden="true"
                style={{ left: `${thumbPercent}%` }}
                className="pointer-events-none absolute -top-1.5 bottom-0 w-[2px] -translate-x-1/2 bg-[var(--nb-surface)] shadow-[0_0_0_1px_#090E22]"
              >
                <span className="absolute -left-[4px] -top-1 h-2.5 w-2.5 border border-[var(--nb-screen-border)] bg-[var(--nb-screen-amber)]" />
              </span>
            </div>

            {/* Time tick markers */}
            <div className="flex justify-between nb-font-mono text-[9px] tabular-nums text-white/75">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>
        )}
      </div>

      {/* Optional World Switcher Footer */}
      {showWorldSwitcher && (
        <div
          role="group"
          aria-label={locale === "vi" ? "Chọn thế giới pixel" : "Select pixel world"}
          className="grid grid-cols-4 border-t-[length:var(--nb-border-width,2px)] border-[var(--nb-border,#17141f)] bg-[var(--nb-surface,#111629)]"
        >
          {WORLD_ORDER.map((w) => {
            const active = w === activeWorld;
            return (
              <button
                key={w}
                type="button"
                onClick={() => handleWorldSelect(w)}
                aria-pressed={active}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2 nb-font-mono text-[10px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--nb-accent,#d93025)] text-[var(--nb-accent-fg,#ffffff)]"
                    : "bg-[var(--nb-surface,#111629)] text-[var(--nb-fg,#f5f2ea)] hover:bg-[var(--nb-surface-alt,#1e2540)]",
                )}
              >
                <MiniPixelIcon kind={w} />
                <span className="truncate">{WORLD_LABELS[w][locale]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Convenience Wrappers                                                       */
/* -------------------------------------------------------------------------- */

export function PixelWeatherWorld(props: PixelWeatherWorldProps) {
  return <PixelLivingCard {...props} world="alpine-weather" />;
}

export function PixelTreeCard(props: PixelTreeCardProps) {
  return <PixelLivingCard {...props} world="sacred-tree" />;
}

export function PixelCelestialCard(props: PixelCelestialCardProps) {
  return <PixelLivingCard {...props} world="celestial-sky" />;
}

export function PixelGardenCard(props: PixelGardenCardProps) {
  return <PixelLivingCard {...props} world="bloom-garden" />;
}
