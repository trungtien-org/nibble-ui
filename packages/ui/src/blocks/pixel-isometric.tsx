/**
 * @registry
 * name="pixel-isometric-weather"
 * type="block"
 * title="Pixel Isometric Weather"
 * description="32-bit floating isometric pixel island weather diorama with cottage, swaying trees, glowing lamp, hourly curve, and 5-day forecast."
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

const VIRTUAL_W = 320;
const VIRTUAL_H = 240;

type RGB = readonly [number, number, number];

interface ConditionMeta {
  tempC: number;
  humidity: number;
  windKmh: number;
  labelEn: string;
  labelVi: string;
  shortEn: string;
  shortVi: string;
  skyTop: RGB;
  skyMid: RGB;
  skyLow: RGB;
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
    skyTop: [46, 118, 206],
    skyMid: [96, 174, 238],
    skyLow: [186, 228, 250],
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
    skyTop: [78, 96, 124],
    skyMid: [122, 140, 166],
    skyLow: [184, 198, 214],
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
    skyTop: [28, 46, 74],
    skyMid: [54, 78, 108],
    skyLow: [98, 124, 148],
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
    skyTop: [48, 72, 114],
    skyMid: [108, 138, 178],
    skyLow: [204, 222, 238],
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
    skyTop: [12, 16, 44],
    skyMid: [28, 32, 76],
    skyLow: [62, 58, 114],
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
/* Fast Pixel Rasterizer (320×240 RGBA Buffer)                                */
/* -------------------------------------------------------------------------- */

function hashInt(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function bayerAt(x: number, y: number): number {
  return (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
}

function lerpColor(a: RGB, b: RGB, t: number): RGB {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

class PixelSurface {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8ClampedArray;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  set(x: number, y: number, c: RGB, alpha = 255): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const p = (iy * this.w + ix) * 4;
    if (alpha >= 255) {
      this.data[p] = c[0];
      this.data[p + 1] = c[1];
      this.data[p + 2] = c[2];
      this.data[p + 3] = 255;
    } else {
      const a = alpha / 255;
      this.data[p] = Math.round(this.data[p] * (1 - a) + c[0] * a);
      this.data[p + 1] = Math.round(this.data[p + 1] * (1 - a) + c[1] * a);
      this.data[p + 2] = Math.round(this.data[p + 2] * (1 - a) + c[2] * a);
      this.data[p + 3] = 255;
    }
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.floor(x + w));
    const y1 = Math.min(this.h, Math.floor(y + h));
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

  ditherDisc(cx: number, cy: number, r: number, c: RGB, strength = 1): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const falloff = (1 - Math.sqrt(d2) / r) * strength;
        if (falloff > bayerAt(x, y)) {
          this.set(x, y, c);
        }
      }
    }
  }

  ditherEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB, strength = 1): void {
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        if ((1 - d) * strength > bayerAt(x, y)) {
          this.set(x, y, c);
        }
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
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          this.set(x, y, c);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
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
      this.set(ix0, iy0, c);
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

  fillPoly(pts: readonly (readonly [number, number])[], colorFn: (x: number, y: number) => RGB): void {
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
          this.set(x, y, colorFn(x, y));
        }
      }
    }
  }

  drawCloud(cx: number, cy: number, scale: number, lit: RGB, mid: RGB, shade: RGB): void {
    const puffs: readonly (readonly [number, number, number])[] = [
      [-18, 3, 9],
      [-8, -3, 12],
      [4, -5, 13],
      [16, 1, 10],
      [24, 5, 7],
      [-2, 5, 11],
    ];
    for (const [ox, oy, rad] of puffs) {
      this.disc(cx + ox * scale, cy + oy * scale + 2 * scale, rad * scale, shade);
    }
    for (const [ox, oy, rad] of puffs) {
      this.disc(cx + ox * scale, cy + oy * scale, rad * scale, mid);
    }
    for (const [ox, oy, rad] of puffs) {
      this.disc(cx + ox * scale - scale, cy + oy * scale - 2.5 * scale, rad * scale * 0.72, lit);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Isometric Diorama Scene Renderer                                           */
/* -------------------------------------------------------------------------- */

function isoPoint(cx: number, cy: number, u: number, v: number, z = 0): [number, number] {
  // u = right-down axis, v = left-down axis (true 2:1 isometric projection)
  return [cx + (u - v), cy + (u + v) * 0.5 - z];
}

function renderIsometricDiorama(
  condition: IsometricCondition,
  timeSec: number,
  targetW: number,
  targetH: number,
): Uint8ClampedArray {
  const s = new PixelSurface(VIRTUAL_W, VIRTUAL_H);
  const preset = CONDITION_PRESETS[condition];
  const isDark = condition === "night" || condition === "rain";
  const isSnow = condition === "snow";
  const lampLit = condition !== "sunny";

  // 1. Ordered-dithered Sky Gradient
  for (let y = 0; y < VIRTUAL_H; y++) {
    const ny = y / (VIRTUAL_H - 1);
    const band = ny < 0.52 ? ny / 0.52 : (ny - 0.52) / 0.48;
    const cA = ny < 0.52 ? preset.skyTop : preset.skyMid;
    const cB = ny < 0.52 ? preset.skyMid : preset.skyLow;
    // Quantize sky transition into 6 crisp retro steps with Bayer 4x4 dithering
    const steps = 6;
    const scaled = band * steps;
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    for (let x = 0; x < VIRTUAL_W; x++) {
      const pick = Math.min(steps, idx + (frac > bayerAt(x, y) ? 1 : 0)) / steps;
      s.set(x, y, lerpColor(cA, cB, pick));
    }
  }

  // 2. Stars (Night) or Sun / Moon
  if (condition === "night") {
    for (let i = 0; i < 64; i++) {
      const sx = Math.floor(hashInt(i * 13 + 7) * VIRTUAL_W);
      const sy = Math.floor(hashInt(i * 29 + 3) * (VIRTUAL_H * 0.72));
      const twinkle = Math.sin(timeSec * (1.8 + (i % 5) * 0.45) + i * 2.1);
      const starCol: RGB = twinkle > 0.35 ? [255, 250, 224] : twinkle > -0.3 ? [196, 208, 248] : [118, 128, 178];
      s.set(sx, sy, starCol);
      if (i % 11 === 0 && twinkle > 0.2) {
        s.set(sx - 1, sy, [176, 192, 238]);
        s.set(sx + 1, sy, [176, 192, 238]);
        s.set(sx, sy - 1, [176, 192, 238]);
        s.set(sx, sy + 1, [176, 192, 238]);
      }
    }
    // Crescent pixel moon
    s.ditherDisc(262, 46, 30, [132, 146, 208], 0.45);
    s.disc(262, 46, 15, [246, 242, 212]);
    s.disc(256, 42, 13, preset.skyTop);
  } else if (condition === "sunny") {
    // Glowing golden sun with dithered rays
    s.ditherDisc(258, 48, 44, [255, 244, 186], 0.58);
    s.ditherDisc(258, 48, 27, [255, 234, 138], 0.9);
    s.disc(258, 48, 16, [255, 248, 208]);
    s.disc(258, 48, 11, [255, 255, 242]);
  } else if (condition === "snow") {
    s.ditherDisc(258, 46, 28, [224, 238, 252], 0.45);
    s.disc(258, 46, 12, [236, 244, 252]);
  }

  // 3. Subtle lightning flash tint in rain
  const lightningOn = condition === "rain" && Math.sin(timeSec * 0.9) > 0.965;
  if (lightningOn) {
    for (let y = 0; y < 90; y++) {
      for (let x = 0; x < VIRTUAL_W; x++) {
        if (bayerAt(x, y) < 0.35) s.set(x, y, [212, 232, 255]);
      }
    }
  }

  // 4. Drifting Background Pixel Clouds
  const cloudDrift = (timeSec * (condition === "rain" ? 9 : 4.5)) % (VIRTUAL_W + 120);
  const cLit: RGB =
    condition === "rain"
      ? [116, 134, 156]
      : condition === "night"
        ? [74, 78, 124]
        : condition === "cloudy"
          ? [230, 236, 244]
          : [255, 253, 246];
  const cMid: RGB =
    condition === "rain"
      ? [82, 98, 122]
      : condition === "night"
        ? [48, 52, 92]
        : condition === "cloudy"
          ? [184, 196, 212]
          : [228, 238, 250];
  const cShade: RGB =
    condition === "rain"
      ? [54, 66, 88]
      : condition === "night"
        ? [30, 32, 66]
        : condition === "cloudy"
          ? [136, 150, 172]
          : [176, 204, 232];

  const c1x = ((34 + cloudDrift) % (VIRTUAL_W + 120)) - 60;
  const c2x = ((110 + cloudDrift * 0.68) % (VIRTUAL_W + 120)) - 60;
  s.drawCloud(c1x, 42, condition === "cloudy" || condition === "rain" ? 1.1 : 0.8, cLit, cMid, cShade);
  s.drawCloud(c2x, 68, condition === "cloudy" ? 0.95 : 0.62, cLit, cMid, cShade);
  if (condition === "cloudy" || condition === "rain") {
    const c3x = ((226 + cloudDrift * 1.05) % (VIRTUAL_W + 120)) - 60;
    s.drawCloud(c3x, 30, 1.0, cLit, cMid, cShade);
  }

  // Island bobbing animation (centered with full rock underside + hanging roots + shadow visible!)
  const bob = Math.round(Math.sin(timeSec * 1.25) * 2.5);
  const icx = 160;
  const icy = 94 + bob;
  const R = 74; // isometric half-span in u/v

  // 5. Floating Shadow Beneath Island (scales inversely with bob)
  const shadowScale = 1 - bob * 0.03;
  s.ditherEllipse(160, 224, 58 * shadowScale, 8 * shadowScale, isDark ? [6, 8, 22] : [36, 58, 92], 0.4);

  // 6. Floating Mini Pebbles Orbiting Near Island
  const pebbleBob1 = Math.round(Math.sin(timeSec * 1.7 + 1.2) * 3);
  const pebbleBob2 = Math.round(Math.sin(timeSec * 1.4 + 3.4) * 2.5);
  const drawPebble = (px: number, py: number, sz: number) => {
    s.fillPoly(
      [
        [px, py - sz],
        [px + sz, py],
        [px, py + sz * 0.6],
        [px - sz, py],
      ],
      (x) => (x < px ? [148, 124, 108] : [86, 72, 82]),
    );
    s.fillPoly(
      [
        [px - sz, py],
        [px, py + sz * 0.6],
        [px, py + sz * 1.7],
        [px - sz * 0.5, py + sz * 1.2],
      ],
      () => [102, 78, 66],
    );
    s.fillPoly(
      [
        [px, py + sz * 0.6],
        [px + sz, py],
        [px + sz * 0.5, py + sz * 1.2],
        [px, py + sz * 1.7],
      ],
      () => [62, 50, 62],
    );
  };
  drawPebble(56, 152 + pebbleBob1, 6);
  drawPebble(264, 146 + pebbleBob2, 6);
  drawPebble(114, 198 - pebbleBob2, 4);

  // 7. Hanging Roots & Emerald Vines Below the Rock Cone
  const roots: readonly (readonly [number, number, number])[] = [
    [-46, 58, 18],
    [-28, 72, 22],
    [-12, 86, 18],
    [6, 92, 22],
    [24, 76, 16],
    [42, 62, 20],
  ];
  roots.forEach(([ox, oy, len], i) => {
    const sway = Math.round(Math.sin(timeSec * 1.6 + i * 1.3) * 1.5);
    for (let dy = 0; dy < len; dy++) {
      const rx = icx + ox + Math.round((sway * dy) / len);
      const ry = icy + oy + dy;
      const col: RGB = i % 2 === 0 ? (dy < 7 ? [92, 64, 48] : [64, 46, 40]) : dy % 4 < 2 ? [54, 132, 78] : [38, 96, 62];
      s.set(rx, ry, col);
      if (dy < len * 0.4) s.set(rx + 1, ry, [48, 36, 36]);
    }
  });

  // 8. Underside Stratified Rock Cone (Left-lit / Right-shaded)
  const pLeft = isoPoint(icx, icy, 0, R);
  const pFront = isoPoint(icx, icy, R, R);
  const pRight = isoPoint(icx, icy, R, 0);
  const pBack = isoPoint(icx, icy, 0, 0);

  const rockLightA: RGB = isDark ? [92, 78, 86] : [164, 122, 92];
  const rockLightB: RGB = isDark ? [70, 58, 72] : [128, 90, 68];
  const rockLightC: RGB = isDark ? [50, 42, 58] : [94, 68, 56];

  const rockDarkA: RGB = isDark ? [56, 48, 66] : [104, 78, 72];
  const rockDarkB: RGB = isDark ? [40, 34, 52] : [76, 58, 60];
  const rockDarkC: RGB = isDark ? [28, 24, 40] : [54, 42, 48];

  const soilBandTop: RGB = isDark ? [68, 48, 46] : [118, 76, 50];
  const soilBandBot: RGB = isDark ? [50, 36, 38] : [90, 58, 42];

  // Left sunlit rock facet (fully framed inside 240px height)
  s.fillPoly(
    [
      pLeft,
      pFront,
      [icx - 2, icy + 108],
      [icx - 18, icy + 94],
      [icx - 34, icy + 86],
      [icx - 50, icy + 66],
      [icx - 64, icy + 56],
    ],
    (x, y) => {
      const depth = (y - (icy + 38)) / 70;
      const crack = hashInt(Math.floor(x / 6) * 31 + Math.floor(y / 12) * 17);
      if (depth < 0.16) return crack > 0.5 ? soilBandTop : soilBandBot;
      if (depth < 0.52) return crack > 0.65 ? rockLightB : rockLightA;
      if (depth < 0.82) return crack > 0.5 ? rockLightC : rockLightB;
      return rockLightC;
    },
  );

  // Right cool-shaded rock facet
  s.fillPoly(
    [
      pFront,
      pRight,
      [icx + 62, icy + 54],
      [icx + 48, icy + 72],
      [icx + 30, icy + 86],
      [icx + 14, icy + 98],
      [icx - 2, icy + 108],
    ],
    (x, y) => {
      const depth = (y - (icy + 38)) / 70;
      const crack = hashInt(Math.floor(x / 6) * 43 + Math.floor(y / 10) * 19);
      if (depth < 0.16) return soilBandBot;
      if (depth < 0.52) return crack > 0.6 ? rockDarkB : rockDarkA;
      if (depth < 0.82) return crack > 0.5 ? rockDarkC : rockDarkB;
      return rockDarkC;
    },
  );

  // Crisp center rock ridge highlight
  s.line(pFront[0], pFront[1], icx - 2, icy + 108, isDark ? [66, 56, 76] : [132, 98, 78]);

  // 9. Lush Isometric Grass Top Diamond
  const grassA: RGB = isSnow
    ? [236, 244, 252]
    : isDark
      ? [36, 92, 68]
      : condition === "cloudy"
        ? [82, 152, 76]
        : [96, 184, 72];
  const grassB: RGB = isSnow
    ? [206, 222, 238]
    : isDark
      ? [26, 72, 56]
      : condition === "cloudy"
        ? [66, 128, 66]
        : [72, 152, 62];
  const grassEdge: RGB = isSnow
    ? [178, 198, 222]
    : isDark
      ? [20, 56, 46]
      : [46, 114, 48];

  s.fillPoly([pBack, pRight, pFront, pLeft], (x, y) => {
    const checker = ((Math.floor(x / 8) + Math.floor(y / 4)) & 1) === 0;
    const tuft = hashInt(x * 17 + y * 53);
    if (tuft > 0.88) return grassEdge;
    if (checker && tuft > 0.2) return grassA;
    return grassB;
  });

  // Stepped grass overhang lip draping over soil rim
  for (let i = 0; i <= R; i++) {
    const lp = isoPoint(icx, icy, i, R);
    const rp = isoPoint(icx, icy, R, i);
    const hangL = 3 + Math.floor(hashInt(i * 19 + 5) * 4);
    const hangR = 3 + Math.floor(hashInt(i * 23 + 9) * 4);
    for (let d = 0; d < hangL; d++) {
      s.set(lp[0], lp[1] + d, d === hangL - 1 ? grassEdge : grassA);
    }
    for (let d = 0; d < hangR; d++) {
      s.set(rp[0], rp[1] + d, d === hangR - 1 ? grassEdge : grassB);
    }
  }

  // 10. Tiny Shimmering Isometric Pond (front-left corner)
  const pondCenter = isoPoint(icx, icy, 56, 62);
  const waterMain: RGB = isSnow ? [146, 198, 228] : isDark ? [26, 66, 112] : [48, 158, 214];
  const waterHi: RGB = isSnow ? [218, 240, 255] : isDark ? [74, 134, 186] : [132, 220, 248];
  const pondPts: [number, number][] = [
    isoPoint(icx, icy, 44, 58),
    isoPoint(icx, icy, 62, 52),
    isoPoint(icx, icy, 72, 62),
    isoPoint(icx, icy, 56, 72),
  ];
  s.fillPoly(pondPts, (x, y) => {
    const ripple = Math.sin(x * 0.45 + timeSec * 2.5 + y * 0.25);
    return ripple > 0.72 ? waterHi : waterMain;
  });
  // Pond lily pad
  s.disc(pondCenter[0] - 4, pondCenter[1] + 1, 2.5, isDark ? [34, 88, 62] : [58, 168, 72]);

  // 11. Stepping Stone Path (Cottage Door -> Street Lamp)
  const stones: readonly (readonly [number, number])[] = [
    [39, 32],
    [46, 36],
    [52, 41],
    [59, 44],
    [66, 40],
  ];
  for (const [su, sv] of stones) {
    const sp = isoPoint(icx, icy, su, sv);
    s.fillPoly(
      [
        [sp[0], sp[1] - 3],
        [sp[0] + 5, sp[1]],
        [sp[0], sp[1] + 3],
        [sp[0] - 5, sp[1]],
      ],
      () => (isSnow ? [188, 202, 218] : isDark ? [92, 96, 114] : [188, 184, 174]),
    );
  }

  // Tiny wildflowers scattered on grass
  if (!isSnow) {
    const flowers: readonly (readonly [number, number, RGB])[] = [
      [18, 56, [255, 224, 96]],
      [24, 62, [255, 252, 240]],
      [66, 26, [255, 134, 168]],
      [70, 32, [255, 224, 96]],
      [34, 66, [255, 152, 180]],
      [14, 48, [255, 252, 240]],
      [72, 48, [255, 224, 96]],
    ];
    for (const [fu, fv, fc] of flowers) {
      const fp = isoPoint(icx, icy, fu, fv);
      s.set(fp[0], fp[1], fc);
      s.set(fp[0] + 1, fp[1], fc);
    }
  }

  // 12. Warm Lamp Light Pool on Grass (subtle & crisp)
  const lampBase = isoPoint(icx, icy, 62, 34);
  const flicker = 0.92 + Math.sin(timeSec * 6.5) * 0.06;
  if (lampLit) {
    s.ditherEllipse(lampBase[0], lampBase[1] + 1, 18, 9, [255, 198, 86], isDark ? 0.46 * flicker : 0.25 * flicker);
  }

  // 13. Isometric Cottage (left-back quadrant)
  const cu = 16;
  const cv = 18;
  const cw = 26;
  const cd = 22;
  const ch = 22;

  const bRight = isoPoint(icx, icy, cu + cw, cv, 0);
  const bFront = isoPoint(icx, icy, cu + cw, cv + cd, 0);
  const bLeft = isoPoint(icx, icy, cu, cv + cd, 0);

  const tRight = isoPoint(icx, icy, cu + cw, cv, ch);
  const tFront = isoPoint(icx, icy, cu + cw, cv + cd, ch);
  const tLeft = isoPoint(icx, icy, cu, cv + cd, ch);

  const wallSun: RGB = isDark ? [146, 134, 136] : [244, 232, 206];
  const wallShade: RGB = isDark ? [94, 88, 108] : [196, 184, 166];
  const plinth: RGB = isDark ? [66, 62, 78] : [126, 118, 112];
  const timber: RGB = isDark ? [56, 38, 38] : [96, 62, 42];
  const roofSun: RGB = isSnow ? [232, 242, 252] : isDark ? [126, 52, 64] : [198, 78, 56];
  const roofSunHi: RGB = isSnow ? [248, 252, 255] : isDark ? [152, 66, 76] : [224, 104, 72];
  const roofShade: RGB = isSnow ? [184, 206, 230] : isDark ? [82, 36, 52] : [142, 52, 44];

  // Left-front wall (sunlit plaster)
  s.fillPoly([bLeft, bFront, tFront, tLeft], (_x, y) => {
    if (y > bFront[1] - 4) return plinth;
    return wallSun;
  });

  // Right-front wall (cool shaded plaster)
  s.fillPoly([bFront, bRight, tRight, tFront], (_x, y) => {
    if (y > bFront[1] - 4) return [plinth[0] - 18, plinth[1] - 16, plinth[2] - 14];
    return wallShade;
  });

  // Gable triangle above right-front wall
  const ridgeFront = isoPoint(icx, icy, cu + cw, cv + cd * 0.5, ch + 14);
  s.fillPoly([tFront, tRight, ridgeFront], () => wallShade);

  // Timber corner beams
  s.line(bLeft[0], bLeft[1], tLeft[0], tLeft[1], timber);
  s.line(bFront[0], bFront[1], tFront[0], tFront[1], timber);
  s.line(bRight[0], bRight[1], tRight[0], tRight[1], timber);
  s.line(tLeft[0], tLeft[1], tFront[0], tFront[1], timber);
  s.line(tFront[0], tFront[1], tRight[0], tRight[1], timber);

  // Arched wooden door on left-front wall
  const dBL = isoPoint(icx, icy, cu + 10, cv + cd, 0);
  const dBR = isoPoint(icx, icy, cu + 16, cv + cd, 0);
  const dTL = isoPoint(icx, icy, cu + 10, cv + cd, 11);
  const dTR = isoPoint(icx, icy, cu + 16, cv + cd, 11);
  s.fillPoly([dBL, dBR, dTR, dTL], () => (isDark ? [68, 42, 34] : [118, 72, 42]));
  s.set(dBR[0] - 2, dBR[1] - 5, [242, 206, 98]); // brass knob

  // Warm glowing mullioned windows
  const winGlow: RGB = lampLit ? [255, 224, 118] : [132, 186, 228];
  const drawWin = (wu: number, wv: number, side: "left" | "right") => {
    const p0 = isoPoint(icx, icy, wu, wv, 8);
    const p1 = side === "left" ? isoPoint(icx, icy, wu + 6, wv, 8) : isoPoint(icx, icy, wu, wv + 6, 8);
    const p2 = side === "left" ? isoPoint(icx, icy, wu + 6, wv, 15) : isoPoint(icx, icy, wu, wv + 6, 15);
    const p3 = isoPoint(icx, icy, wu, wv, 15);
    if (lampLit) {
      s.ditherDisc((p0[0] + p2[0]) * 0.5, (p0[1] + p2[1]) * 0.5, 9, [255, 196, 84], isDark ? 0.55 : 0.25);
    }
    s.fillPoly([p0, p1, p2, p3], () => winGlow);
    // Window frame & mullions
    s.line(p0[0], p0[1], p1[0], p1[1], timber);
    s.line(p1[0], p1[1], p2[0], p2[1], timber);
    s.line(p2[0], p2[1], p3[0], p3[1], timber);
    s.line(p3[0], p3[1], p0[0], p0[1], timber);
  };
  drawWin(cu + 2, cv + cd, "left");
  drawWin(cu + cw, cv + 8, "right");

  // Two-slope terracotta tiled roof with overhang
  const rOL = isoPoint(icx, icy, cu - 2, cv + cd + 2, ch - 1);
  const rOF = isoPoint(icx, icy, cu + cw + 2, cv + cd + 2, ch - 1);
  const rOR = isoPoint(icx, icy, cu + cw + 2, cv - 2, ch - 1);
  const rBack = isoPoint(icx, icy, cu - 2, cv - 2, ch - 1);
  const rgF = isoPoint(icx, icy, cu + cw + 2, cv + cd * 0.5, ch + 15);
  const rgB = isoPoint(icx, icy, cu - 2, cv + cd * 0.5, ch + 15);

  // Back slope (shaded)
  s.fillPoly([rgB, rgF, rOR, rBack], (x, y) => {
    const shingle = ((Math.floor(x / 4) + Math.floor(y / 3)) & 1) === 0;
    return shingle ? roofShade : [Math.max(0, roofShade[0] - 14), Math.max(0, roofShade[1] - 10), Math.max(0, roofShade[2] - 8)];
  });
  // Front-left slope (sunlit staggered shingles)
  s.fillPoly([rOL, rOF, rgF, rgB], (x, y) => {
    const row = Math.floor(y / 3);
    const stagger = (row & 1) * 2;
    const tile = ((Math.floor((x + stagger) / 4) + row) & 1) === 0;
    return tile ? roofSunHi : roofSun;
  });
  // Crisp roof ridge trim
  s.line(rgB[0], rgB[1], rgF[0], rgF[1], isSnow ? [255, 255, 255] : [248, 224, 198]);

  // Stone chimney + gentle drifting smoke puffs
  const chB = isoPoint(icx, icy, cu + 5, cv + 6, ch + 11);
  s.rect(chB[0] - 3, chB[1] - 10, 6, 12, isDark ? [92, 86, 98] : [148, 138, 132]);
  s.rect(chB[0] - 4, chB[1] - 12, 8, 3, isSnow ? [238, 246, 255] : isDark ? [116, 108, 122] : [178, 168, 162]);

  for (let i = 0; i < 4; i++) {
    const phase = (timeSec * 0.45 + i * 0.25) % 1;
    const smX = chB[0] + phase * 18 + Math.sin(timeSec * 1.8 + i) * 3;
    const smY = chB[1] - 14 - phase * 26;
    const smR = 2.5 + phase * 4.5;
    s.ditherDisc(smX, smY, smR, isDark ? [174, 182, 206] : [244, 246, 250], (1 - phase) * 0.78);
  }

  // 14. Swaying Pixel Tree (right-back quadrant)
  const treeBase = isoPoint(icx, icy, 42, 16, 0);
  const treeSway = Math.round(Math.sin(timeSec * 1.85) * 2);
  // Shadow
  s.ditherEllipse(treeBase[0] - 2, treeBase[1] + 2, 14, 7, isDark ? [12, 32, 28] : [42, 92, 42], 0.45);
  // Trunk
  s.rect(treeBase[0] - 3, treeBase[1] - 22, 6, 22, isDark ? [66, 44, 38] : [114, 72, 44]);
  s.rect(treeBase[0] + 1, treeBase[1] - 22, 2, 22, isDark ? [44, 30, 28] : [82, 50, 32]);
  // Layered canopy clusters
  const leafDark: RGB = isSnow ? [144, 178, 204] : isDark ? [24, 68, 56] : [42, 118, 52];
  const leafMid: RGB = isSnow ? [196, 222, 240] : isDark ? [38, 102, 74] : [72, 162, 64];
  const leafLit: RGB = isSnow ? [244, 250, 255] : isDark ? [66, 138, 96] : [132, 212, 86];

  s.disc(treeBase[0] - 9 + Math.round(treeSway * 0.5), treeBase[1] - 26, 9, leafDark);
  s.disc(treeBase[0] + 9 + Math.round(treeSway * 0.5), treeBase[1] - 25, 9, leafDark);
  s.disc(treeBase[0] + treeSway, treeBase[1] - 36, 12, leafMid);
  s.disc(treeBase[0] - 6 + Math.round(treeSway * 0.7), treeBase[1] - 30, 10, leafMid);
  s.disc(treeBase[0] + 7 + Math.round(treeSway * 0.7), treeBase[1] - 29, 9, leafDark);
  s.disc(treeBase[0] - 2 + treeSway, treeBase[1] - 40, 8, leafLit);
  s.disc(treeBase[0] - 8 + Math.round(treeSway * 0.6), treeBase[1] - 33, 6, leafLit);

  // Small decorative bush next to cottage
  const bushP = isoPoint(icx, icy, 20, 48, 0);
  s.disc(bushP[0], bushP[1] - 3, 5, leafDark);
  s.disc(bushP[0] - 1, bushP[1] - 5, 4, leafMid);
  s.disc(bushP[0] - 2, bushP[1] - 6, 2, leafLit);

  // 15. Glowing Isometric Street Lamp
  const iron: RGB = [42, 46, 62];
  s.rect(lampBase[0] - 1, lampBase[1] - 24, 3, 24, iron);
  s.rect(lampBase[0] - 3, lampBase[1] - 2, 7, 2, iron);
  s.rect(lampBase[0] - 4, lampBase[1] - 29, 9, 2, iron);
  s.rect(lampBase[0] - 3, lampBase[1] - 27, 7, 5, lampLit ? [255, 224, 118] : [176, 198, 214]);
  s.rect(lampBase[0] - 2, lampBase[1] - 26, 5, 3, lampLit ? [255, 250, 210] : [224, 236, 246]);
  s.rect(lampBase[0] - 2, lampBase[1] - 31, 5, 2, iron);
  if (lampLit) {
    s.ditherDisc(lampBase[0], lampBase[1] - 25, 13, [255, 214, 102], isDark ? 0.45 * flicker : 0.28 * flicker);
  }

  // 16. Condition Atmospheric Particles (Rain, Snow, Night Fireflies)
  if (condition === "rain") {
    for (let i = 0; i < 65; i++) {
      const rx = ((hashInt(i * 31 + 11) * VIRTUAL_W + timeSec * 52) % (VIRTUAL_W + 20)) - 10;
      const ry = ((hashInt(i * 47 + 5) * VIRTUAL_H + timeSec * 190) % (VIRTUAL_H + 20)) - 10;
      s.line(rx, ry, rx - 3, ry + 8, i % 3 === 0 ? [184, 216, 244] : [126, 166, 204]);
    }
  } else if (condition === "snow") {
    for (let i = 0; i < 64; i++) {
      const depth = i % 3;
      const speed = 16 + depth * 12;
      const swayX = Math.sin(timeSec * (0.9 + depth * 0.4) + i) * (6 + depth * 2);
      const sx = ((hashInt(i * 23 + 17) * VIRTUAL_W + swayX + VIRTUAL_W) % VIRTUAL_W);
      const sy = (hashInt(i * 41 + 9) * VIRTUAL_H + timeSec * speed) % VIRTUAL_H;
      s.set(sx, sy, depth === 2 ? [255, 255, 255] : [214, 230, 248]);
      if (depth === 2) {
        s.set(sx + 1, sy, [238, 246, 255]);
      }
    }
  } else if (condition === "night") {
    for (let i = 0; i < 10; i++) {
      const fx = icx + Math.sin(timeSec * (0.7 + i * 0.13) + i * 2.3) * 66;
      const fy = icy + Math.cos(timeSec * (0.85 + i * 0.09) + i * 1.9) * 26 - 10;
      const pulse = Math.sin(timeSec * 3.2 + i * 1.7);
      if (pulse > -0.1) {
        s.ditherDisc(fx, fy, 4, [255, 224, 108], 0.45);
        s.set(fx, fy, [255, 250, 198]);
      }
    }
  }

  // Nearest-neighbor downsample when bitDepth is 8bit or 16bit
  if (targetW === VIRTUAL_W && targetH === VIRTUAL_H) {
    return s.data;
  }
  const out = new Uint8ClampedArray(targetW * targetH * 4);
  for (let y = 0; y < targetH; y++) {
    const sy = Math.min(VIRTUAL_H - 1, Math.floor((y * VIRTUAL_H) / targetH));
    for (let x = 0; x < targetW; x++) {
      const sx = Math.min(VIRTUAL_W - 1, Math.floor((x * VIRTUAL_W) / targetW));
      const src = (sy * VIRTUAL_W + sx) * 4;
      const dst = (y * targetW + x) * 4;
      out[dst] = s.data[src];
      out[dst + 1] = s.data[src + 1];
      out[dst + 2] = s.data[src + 2];
      out[dst + 3] = 255;
    }
  }
  return out;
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
  const h = 56;
  const padX = 16;
  const padTop = 10;
  const padBot = 8;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBot;

  const coords = points.map((pt, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * plotW;
    const y = padTop + plotH - ((pt.tempC - minT) / span) * plotH;
    return { x: Math.round(x), y: Math.round(y), ...pt };
  });

  // Build stepped SVG path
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
        className="w-full h-14 block overflow-visible"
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
      <div className="flex justify-between px-1 mt-1 nb-font-mono text-[10px] text-[var(--nb-muted)]">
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

    // Draw initial crisp frame immediately
    draw(1.2);

    if (!animated) {
      return;
    }

    const tick = (now: number) => {
      // Smooth 24fps cadence keeps 32-bit pixel island diorama super crisp and light on CPU
      if (now - lastDrawMs >= 42) {
        lastDrawMs = now;
        draw((now - startMs) / 1000 + 1.2);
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
        "nb-surface flex flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)] border-[var(--nb-border-width)] border-[var(--nb-border)] w-full max-w-[440px]",
        className,
      )}
      {...props}
    >
      {/* Diorama Viewport */}
      <div className="relative w-full aspect-[4/3] bg-[#0f172a] border-b-[var(--nb-border-width)] border-[var(--nb-border)] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={dims.w}
          height={dims.h}
          className="block w-full h-full"
          style={{ imageRendering: "pixelated" }}
          aria-label={`${resolvedLocation} — ${isVi ? preset.labelVi : preset.labelEn}`}
        />

        {/* Top Location & Live Temp Badge */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
          <div className="px-2 py-1 bg-[#0b1020]/75 border border-white/25 text-white">
            <div className="nb-font-display text-xs font-bold leading-tight tracking-wide">
              {resolvedLocation}
            </div>
            <div className="nb-font-mono text-[10px] text-white/80">
              {isVi ? preset.labelVi : preset.labelEn}
            </div>
          </div>
          <div className="px-2 py-1 bg-[#0b1020]/75 border border-white/25 text-white text-right">
            <div className="nb-font-display text-xl font-bold leading-none">
              {resolvedTemp}°C
            </div>
            <div className="nb-font-mono text-[9px] text-white/75 uppercase mt-0.5">
              {bitDepth}
            </div>
          </div>
        </div>

        {/* Bottom Compact Metrics Overlay */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 flex items-center gap-1.5">
          <span className="nb-font-mono text-[10px] px-1.5 py-0.5 bg-[#0b1020]/75 border border-white/20 text-white">
            {isVi ? "Ẩm" : "HUM"} {resolvedHumidity}%
          </span>
          <span className="nb-font-mono text-[10px] px-1.5 py-0.5 bg-[#0b1020]/75 border border-white/20 text-white">
            {isVi ? "Gió" : "WND"} {resolvedWind}km/h
          </span>
        </div>
      </div>

      {/* Weather Controls & Telemetry */}
      <div className="flex flex-col gap-3 p-3">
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
                    "px-1 py-1.5 text-[10px] font-bold uppercase tracking-tight border cursor-pointer truncate transition-colors",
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
        <div className="border-t border-[var(--nb-border)]/30 pt-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1">
            {isVi ? "Nhiệt độ theo giờ" : "Hourly Temperature"}
          </div>
          <HourlyStepChart points={resolvedHourly} />
        </div>

        {/* 5-Day Forecast Strip */}
        <div className="border-t border-[var(--nb-border)]/30 pt-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] mb-1.5">
            {isVi ? "Dự báo 5 ngày" : "5-Day Forecast"}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {resolvedForecast.slice(0, 5).map((day) => (
              <div
                key={day.day}
                className="flex flex-col items-center gap-1 py-1.5 px-1 bg-[var(--nb-bg)] border border-[var(--nb-border)]/35"
              >
                <span className="nb-font-mono text-[10px] font-bold uppercase">
                  {day.day}
                </span>
                <MiniWeatherIcon condition={day.condition} />
                <div className="nb-font-mono text-[10px] leading-none">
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
