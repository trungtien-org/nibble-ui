/**
 * @registry
 * name="pixel-weather"
 * type="block"
 * title="Pixel Weather"
 * description="Painterly 6-mode living pixel weather card (sunny, rain, storm, snow, night, sakura) featuring a real-time Bayer 4x4 dithered alpine-lake Canvas 2D hero, bit-depth adaptive pixel icons (8/16/32/64-bit), hourly pixel bar chart, UV/humidity/wind metrics, °C/°F toggle, and 5-day forecast."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop, useViewportAnimation } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

export type PixelWeatherKind =
  | "sunny"
  | "rain"
  | "storm"
  | "snow"
  | "night"
  | "sakura";

export type PixelWeatherBitDepth = PixelBitDepth;

export interface PixelForecastDay {
  day: string;
  weather: PixelWeatherKind;
  highC: number;
  lowC: number;
}

export interface PixelWeatherProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  weather?: PixelWeatherKind;
  defaultWeather?: PixelWeatherKind;
  onWeatherChange?: (weather: PixelWeatherKind) => void;
  bitDepth?: PixelWeatherBitDepth;
  location?: string;
  temperatureC?: number;
  unit?: "C" | "F";
  defaultUnit?: "C" | "F";
  onUnitChange?: (unit: "C" | "F") => void;
  humidity?: number;
  windKmh?: number;
  uvIndex?: number;
  forecast?: PixelForecastDay[];
  interactive?: boolean;
  locale?: "en" | "vi";
  compact?: boolean;
  animated?: boolean;
  className?: string;
}

const WEATHER_ORDER: readonly PixelWeatherKind[] = [
  "sunny",
  "rain",
  "storm",
  "snow",
  "night",
  "sakura",
];

const BIT_DEPTH_VIEWBOX: Record<PixelWeatherBitDepth, number> = {
  "8bit": 16,
  "16bit": 24,
  "32bit": 32,
  "64bit": 32,
};

const WEATHER_CANVAS_RES: Record<PixelWeatherBitDepth, { w: number; h: number }> = {
  "8bit": { w: 120, h: 64 },
  "16bit": { w: 180, h: 96 },
  "32bit": { w: 260, h: 138 },
  "64bit": { w: 320, h: 170 },
};

/* -------------------------------------------------------------------------- */
/* Color & Bayer Dither Mini-Engine (Self-contained for Registry portability) */
/* -------------------------------------------------------------------------- */

type RGB = readonly [number, number, number];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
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

function bayerAt(x: number, y: number): number {
  return (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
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
  const sc = clamp(t, 0, 1) * last;
  const idx = Math.min(last - 1, Math.floor(sc));
  return ditherPick(stops[idx], stops[idx + 1], sc - idx, x, y);
}

interface WeatherPreset {
  tempC: number;
  humidity: number;
  windKmh: number;
  uvIndex: number;
  sky: readonly [RGB, RGB, RGB, RGB];
  mist: RGB;
  waterTint: RGB;
  sunTint: RGB;
  skyBgCss: string;
  barColor: string;
  labelEn: string;
  labelVi: string;
  shortEn: string;
  shortVi: string;
  hourlyOffsets: readonly number[];
  isNight: boolean;
  lightsOn: number;
  snowy: boolean;
}

const WEATHER_PRESETS: Record<PixelWeatherKind, WeatherPreset> = {
  sunny: {
    tempC: 29,
    humidity: 46,
    windKmh: 11,
    uvIndex: 7,
    sky: [
      hexToRgb("#4A8FD6"),
      hexToRgb("#79BDF2"),
      hexToRgb("#B7E3FB"),
      hexToRgb("#E8F4FA"),
    ],
    mist: hexToRgb("#D9ECF8"),
    waterTint: hexToRgb("#327FC2"),
    sunTint: hexToRgb("#FFF3BF"),
    skyBgCss: "linear-gradient(to bottom, #4A8FD6 0%, #82C2F4 55%, #E8F4FA 100%)",
    barColor: "#f59e0b",
    labelEn: "Clear & Sunny",
    labelVi: "Nắng ráo",
    shortEn: "Sun",
    shortVi: "Nắng",
    hourlyOffsets: [-3, -1, 1, 2, 0, -2],
    isNight: false,
    lightsOn: 0.08,
    snowy: false,
  },
  rain: {
    tempC: 21,
    humidity: 86,
    windKmh: 18,
    uvIndex: 2,
    sky: [
      hexToRgb("#293852"),
      hexToRgb("#3D5170"),
      hexToRgb("#5B7190"),
      hexToRgb("#869DB8"),
    ],
    mist: hexToRgb("#788FA8"),
    waterTint: hexToRgb("#2A425E"),
    sunTint: hexToRgb("#CBD5E1"),
    skyBgCss: "linear-gradient(to bottom, #293852 0%, #4E6482 60%, #869DB8 100%)",
    barColor: "#38bdf8",
    labelEn: "Pixel Shower",
    labelVi: "Mưa rào",
    shortEn: "Rain",
    shortVi: "Mưa",
    hourlyOffsets: [-1, 0, -1, -2, -1, 0],
    isNight: false,
    lightsOn: 0.78,
    snowy: false,
  },
  storm: {
    tempC: 19,
    humidity: 94,
    windKmh: 38,
    uvIndex: 1,
    sky: [
      hexToRgb("#0D1326"),
      hexToRgb("#1C2744"),
      hexToRgb("#2E3D60"),
      hexToRgb("#47587C"),
    ],
    mist: hexToRgb("#39496B"),
    waterTint: hexToRgb("#17243D"),
    sunTint: hexToRgb("#DDE8FF"),
    skyBgCss: "linear-gradient(to bottom, #0D1326 0%, #1E293B 62%, #47587C 100%)",
    barColor: "#facc15",
    labelEn: "Thunderstorm",
    labelVi: "Giông bão",
    shortEn: "Storm",
    shortVi: "Bão",
    hourlyOffsets: [0, -1, -2, -2, -1, 0],
    isNight: true,
    lightsOn: 0.96,
    snowy: false,
  },
  snow: {
    tempC: -2,
    humidity: 72,
    windKmh: 14,
    uvIndex: 3,
    sky: [
      hexToRgb("#6A96C2"),
      hexToRgb("#98BADB"),
      hexToRgb("#C8DCEB"),
      hexToRgb("#EEF4FA"),
    ],
    mist: hexToRgb("#E2EDF7"),
    waterTint: hexToRgb("#547A9E"),
    sunTint: hexToRgb("#FFFFFF"),
    skyBgCss: "linear-gradient(to bottom, #6A96C2 0%, #A9C9E3 58%, #EEF4FA 100%)",
    barColor: "#93c5fd",
    labelEn: "Snowfall",
    labelVi: "Tuyết rơi",
    shortEn: "Snow",
    shortVi: "Tuyết",
    hourlyOffsets: [-2, -1, 0, 1, -1, -3],
    isNight: false,
    lightsOn: 0.56,
    snowy: true,
  },
  night: {
    tempC: 18,
    humidity: 60,
    windKmh: 8,
    uvIndex: 0,
    sky: [
      hexToRgb("#0B1228"),
      hexToRgb("#152046"),
      hexToRgb("#243466"),
      hexToRgb("#3A4D86"),
    ],
    mist: hexToRgb("#2B3D70"),
    waterTint: hexToRgb("#16254A"),
    sunTint: hexToRgb("#DCE8FF"),
    skyBgCss: "linear-gradient(to bottom, #0B1228 0%, #18254A 58%, #3A4D86 100%)",
    barColor: "#818cf8",
    labelEn: "Starry Night",
    labelVi: "Đêm sao",
    shortEn: "Night",
    shortVi: "Đêm",
    hourlyOffsets: [1, 0, -1, -2, -2, -1],
    isNight: true,
    lightsOn: 1.0,
    snowy: false,
  },
  sakura: {
    tempC: 22,
    humidity: 54,
    windKmh: 10,
    uvIndex: 5,
    sky: [
      hexToRgb("#6AAAE6"),
      hexToRgb("#A3CEF7"),
      hexToRgb("#DFDCF7"),
      hexToRgb("#FCE0EE"),
    ],
    mist: hexToRgb("#F5D8E8"),
    waterTint: hexToRgb("#6B97CC"),
    sunTint: hexToRgb("#FFF2DC"),
    skyBgCss: "linear-gradient(to bottom, #6AAAE6 0%, #B6D7F8 56%, #FCE0EE 100%)",
    barColor: "#f472b6",
    labelEn: "Sakura Breeze",
    labelVi: "Hoa anh đào",
    shortEn: "Sakura",
    shortVi: "Đào",
    hourlyOffsets: [-2, 0, 1, 2, 0, -1],
    isNight: false,
    lightsOn: 0.2,
    snowy: false,
  },
};

const DEFAULT_FORECAST_EN: PixelForecastDay[] = [
  { day: "MON", weather: "sunny", highC: 29, lowC: 21 },
  { day: "TUE", weather: "sakura", highC: 24, lowC: 17 },
  { day: "WED", weather: "rain", highC: 21, lowC: 16 },
  { day: "THU", weather: "storm", highC: 19, lowC: 15 },
  { day: "FRI", weather: "snow", highC: 0, lowC: -5 },
];

const DEFAULT_FORECAST_VI: PixelForecastDay[] = [
  { day: "T2", weather: "sunny", highC: 29, lowC: 21 },
  { day: "T3", weather: "sakura", highC: 24, lowC: 17 },
  { day: "T4", weather: "rain", highC: 21, lowC: 16 },
  { day: "T5", weather: "storm", highC: 19, lowC: 15 },
  { day: "T6", weather: "snow", highC: 0, lowC: -5 },
];

const HOURLY_LABELS = ["09h", "12h", "15h", "18h", "21h", "00h"] as const;

function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

function formatTemp(tempC: number, unit: "C" | "F"): string {
  return `${unit === "F" ? cToF(tempC) : Math.round(tempC)}°${unit}`;
}

/* -------------------------------------------------------------------------- */
/* Living Bayer-Dithered Alpine Weather Canvas Renderer                       */
/* -------------------------------------------------------------------------- */

function renderWeatherHeroCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weather: PixelWeatherKind,
  timeSec: number,
  data: Uint8ClampedArray,
  cachedImg: ImageData | null,
): ImageData | null {
  const preset = WEATHER_PRESETS[weather];
  const s = w / 260;
  const horizonY = Math.round(h * 0.62);

  const set = (x: number, y: number, c: RGB) => {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
    const i = (iy * w + ix) * 4;
    data[i] = c[0];
    data[i + 1] = c[1];
    data[i + 2] = c[2];
    data[i + 3] = 255;
  };
  const blend = (x: number, y: number, c: RGB, a: number) => {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= w || iy < 0 || iy >= h || a <= 0.01) return;
    const i = (iy * w + ix) * 4;
    const inv = 1 - clamp(a, 0, 1);
    data[i] = (data[i] * inv + c[0] * a) | 0;
    data[i + 1] = (data[i + 1] * inv + c[1] * a) | 0;
    data[i + 2] = (data[i + 2] * inv + c[2] * a) | 0;
    data[i + 3] = 255;
  };
  const rect = (x: number, y: number, rw: number, rh: number, c: RGB) => {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(w, (x + rw) | 0);
    const y1 = Math.min(h, (y + rh) | 0);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) set(px, py, c);
    }
  };
  const get = (x: number, y: number): RGB => {
    const ix = clamp(x | 0, 0, w - 1);
    const iy = clamp(y | 0, 0, h - 1);
    const i = (iy * w + ix) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };

  // Lightning flash for storm
  const lCycle = timeSec % 4.0;
  const flash =
    weather === "storm" && lCycle > 1.7 && lCycle < 1.92
      ? Math.max(0, 1 - (lCycle - 1.7) / 0.22)
      : 0;
  const skyStops = flash > 0.02
    ? preset.sky.map((c) => mixRgb(c, [232, 242, 255], flash * 0.58))
    : preset.sky;

  // 1. Bayer-dithered sky gradient
  for (let y = 0; y < horizonY; y++) {
    const t = y / Math.max(1, horizonY - 1);
    for (let x = 0; x < w; x++) {
      set(x, y, sampleStops(skyStops, t, x, y));
    }
  }

  // 2. Stars on night sky
  if (weather === "night") {
    const count = Math.floor((w * horizonY) / 190);
    for (let i = 0; i < count; i++) {
      const sx = Math.floor(hash2(i, 1, 31) * w);
      const sy = Math.floor(hash2(i, 2, 31) * (horizonY - 8));
      const tw = 0.5 + 0.5 * Math.sin(timeSec * (1.6 + hash2(i, 3, 31) * 2.5) + i);
      blend(sx, sy, i % 5 === 0 ? [255, 244, 198] : [220, 236, 255], 0.35 + tw * 0.65);
    }
  }

  // 3. Sun or Moon with Bayer halo
  if (weather !== "storm" && weather !== "rain") {
    const cx = Math.round(w * (weather === "night" ? 0.8 : 0.78));
    const cy = Math.round(h * 0.22);
    const r = Math.max(5, Math.round(10 * s));
    const haloR = r * 3.1;
    for (let py = Math.max(0, cy - Math.ceil(haloR)); py <= Math.min(horizonY, cy + Math.ceil(haloR)); py++) {
      for (let px = Math.max(0, cx - Math.ceil(haloR)); px <= Math.min(w - 1, cx + Math.ceil(haloR)); px++) {
        const dist = Math.hypot(px - cx, py - cy);
        if (dist <= haloR && dist > r * 0.85) {
          const f = 1 - (dist - r * 0.85) / (haloR - r * 0.85);
          if (f * f * 0.62 > bayerAt(px, py)) {
            blend(px, py, preset.sunTint, 0.24 + f * 0.32);
          }
        }
      }
    }
    for (let py = cy - r; py <= cy + r; py++) {
      for (let px = cx - r; px <= cx + r; px++) {
        if (Math.hypot(px - cx, py - cy) <= r) {
          // Seamless crescent cutout matching sky gradient behind moon!
          const isShadow =
            weather === "night" &&
            Math.hypot(px - (cx + r * 0.46), py - (cy - r * 0.14)) <= r * 0.8;
          if (!isShadow) {
            set(px, py, weather === "night" ? [246, 249, 255] : [255, 248, 212]);
          }
        }
      }
    }
  }

  // 4. Layered soft drifting clouds
  const heavy = weather === "rain" || weather === "storm";
  const cTop: RGB = heavy ? [146, 162, 188] : weather === "night" ? [72, 92, 142] : [255, 250, 246];
  const cShade: RGB = heavy ? [64, 78, 108] : weather === "night" ? [34, 46, 86] : [188, 206, 232];
  const cloudSpecs = [
    { bx: 52, by: 0.2, rx: 32, ry: 11, spd: 3.0 },
    { bx: 158, by: 0.28, rx: 38, ry: 12, spd: 2.2 },
    { bx: 230, by: 0.18, rx: 28, ry: 10, spd: 2.6 },
  ];
  for (const sp of cloudSpecs) {
    const cx = (((sp.bx + timeSec * sp.spd) % 340) - 40) * s;
    const cy = sp.by * horizonY;
    const puffs = [
      { ox: -0.45, oy: 0.2, rx: 0.42, ry: 0.55 },
      { ox: -0.1, oy: -0.15, rx: 0.48, ry: 0.72 },
      { ox: 0.28, oy: 0.0, rx: 0.44, ry: 0.62 },
    ];
    for (const p of puffs) {
      const px = cx + p.ox * sp.rx * s;
      const py = cy + p.oy * sp.ry * s;
      const rx = p.rx * sp.rx * s;
      const ry = p.ry * sp.ry * s;
      for (let y = Math.max(0, Math.floor(py - ry)); y <= Math.min(horizonY, Math.ceil(py + ry)); y++) {
        for (let x = Math.max(0, Math.floor(px - rx)); x <= Math.min(w - 1, Math.ceil(px + rx)); x++) {
          const dx = (x - px) / Math.max(1, rx);
          const dy = (y - py) / Math.max(1, ry);
          if (dx * dx + dy * dy <= 1) {
            const ny = (y - (cy - sp.ry * s)) / Math.max(1, sp.ry * 2 * s);
            blend(x, y, ditherPick(cTop, cShade, clamp(ny, 0, 1), x, y), heavy ? 0.92 : 0.8);
          }
        }
      }
    }
  }

  // Lightning bolt on storm
  if (flash > 0.35) {
    let lx = Math.round(w * 0.66);
    let ly = Math.round(h * 0.04);
    for (let i = 0; i < 6; i++) {
      const nx = lx + Math.round((hash2(i, Math.floor(timeSec * 4), 17) - 0.5) * 16 * s);
      const ny = ly + Math.round(12 * s);
      const steps = Math.max(1, Math.abs(ny - ly));
      for (let k = 0; k <= steps; k++) {
        const bx = Math.round(lx + ((nx - lx) * k) / steps);
        const by = Math.round(ly + ((ny - ly) * k) / steps);
        rect(bx, by, Math.max(1, Math.round(1.5 * s)), 2, [248, 252, 255]);
      }
      lx = nx;
      ly = ny;
    }
  }

  // 5. Layered alpine ridges — rounded shoulders, not flat triangles
  const rockLit = mixRgb([120, 134, 158], preset.sky[2], preset.isNight ? 0.3 : 0.16);
  const rockDark = mixRgb([44, 58, 86], preset.sky[0], 0.35);
  const rockDeep = mixRgb([28, 40, 62], preset.sky[0], 0.2);
  const snowLit = mixRgb([248, 252, 255], preset.sunTint, 0.25);
  const snowDark = mixRgb([164, 188, 224], preset.sky[1], 0.3);
  const ridge = (xn: number, center: number, width: number, height: number) => {
    const d = Math.abs(xn - center) / width;
    if (d >= 1) return 0;
    const shoulder = (1 - d * d) * (1 - d * 0.35);
    const grit = (hash2(Math.floor(xn * 90), Math.floor(center * 20), 9) - 0.5) * 0.06;
    return Math.max(0, shoulder * height + grit);
  };

  for (let x = 0; x < w; x++) {
    const xn = x / w;
    const far = Math.max(ridge(xn, 0.18, 0.34, 0.55), ridge(xn, 0.46, 0.28, 0.42));
    const near = Math.max(ridge(xn, 0.3, 0.22, 0.92), ridge(xn, 0.72, 0.26, 1), ridge(xn, 0.94, 0.16, 0.7));
    if (far > 0.04) {
      const peakY = Math.round(horizonY - far * h * 0.28);
      for (let y = peakY; y < horizonY; y++) {
        const depth = (y - peakY) / Math.max(1, horizonY - peakY);
        set(x, y, ditherPick(mixRgb(rockDark, preset.mist, 0.45), preset.mist, depth * 0.35, x, y));
      }
    }
    if (near <= 0.03) continue;
    const peakY = Math.round(horizonY - near * h * 0.4);
    const lit = xn < 0.62;
    for (let y = peakY; y < horizonY; y++) {
      const depth = (y - peakY) / Math.max(1, horizonY - peakY);
      const snowLine = preset.snowy ? 0.58 : 0.26;
      const isSnow = depth < snowLine && near > 0.42;
      let col = isSnow ? (lit ? snowLit : snowDark) : lit ? rockLit : rockDark;
      if (!isSnow && hash2(x, y, 4) > 0.72) col = ditherPick(col, rockDeep, 0.45, x, y);
      if (depth > 0.7) col = ditherPick(col, preset.mist, (depth - 0.7) * 2.2, x, y);
      set(x, y, col);
    }
  }

  // 6. Reflective alpine lake below horizon
  for (let y = horizonY; y < h; y++) {
    const t = (y - horizonY) / Math.max(1, h - horizonY);
    const mirrorY = clamp(horizonY - 1 - Math.round((y - horizonY) * 0.85), 0, horizonY - 1);
    const rip = Math.round(Math.sin(y * 0.55 + timeSec * 2.6) * (0.9 + t * 1.8) * s);
    for (let x = 0; x < w; x++) {
      const src = get(clamp(x + rip, 0, w - 1), mirrorY);
      let col = ditherPick(mixRgb(src, preset.waterTint, 0.42 + t * 0.28), preset.waterTint, t * 0.16, x, y);
      const spark = Math.sin(x * 0.08 + timeSec * 1.6) * Math.sin(y * 0.9);
      if (spark > 0.82 && t < 0.55 && hash2(x, y, 6) > 0.55) {
        col = ditherPick(col, [214, 236, 255], 0.55, x, y);
      }
      set(x, y, col);
    }
  }
  for (let x = 0; x < w; x++) {
    if (hash2(x, 2, 8) > 0.35) {
      blend(x, horizonY, [232, 244, 255], 0.35);
      if (hash2(x, 3, 8) > 0.7) blend(x, horizonY + 1, preset.waterTint, 0.4);
    }
  }

  // 7. Far shore pine silhouettes & tiny glowing lakeside cabin
  const pineCol = mixRgb(preset.snowy ? [48, 86, 86] : [26, 68, 48], preset.sky[0], preset.isNight ? 0.4 : 0.15);
  const pineLit = mixRgb(pineCol, [86, 140, 72], preset.isNight ? 0.1 : 0.35);
  const shoreY = horizonY + Math.round(2 * s);
  for (let i = 0; i < 11; i++) {
    const px = Math.round((18 + i * 22 + (i % 2) * 6) * s);
    if (px > w * 0.58 && px < w * 0.86) continue;
    const ph = Math.round((14 + (i % 4) * 7) * s);
    const lean = (i % 2 === 0 ? -1 : 1) * Math.round(s);
    for (let dy = 0; dy < ph; dy++) {
      const hw = Math.max(1, Math.round((dy / ph) * (5.2 + (i % 3)) * s));
      const col = dy < ph * 0.35 ? pineLit : pineCol;
      rect(px - hw + Math.round((lean * dy) / ph), shoreY - ph + dy, hw * 2 + 1, 1, col);
    }
    rect(px, shoreY - Math.round(3 * s), Math.max(1, Math.round(s)), Math.round(4 * s), [62, 46, 32]);
  }
  // Small timber cabin, not a flat brown box
  const cabX = Math.round(w * 0.68);
  const cabY = shoreY - Math.round(11 * s);
  const wall = mixRgb([146, 104, 68], preset.sky[0], preset.isNight ? 0.38 : 0.08);
  const wallShade = mixRgb([96, 64, 42], preset.sky[0], preset.isNight ? 0.4 : 0.12);
  rect(cabX, cabY + Math.round(8 * s), Math.round(22 * s), Math.round(3 * s), [92, 96, 102]);
  rect(cabX + Math.round(1 * s), cabY, Math.round(16 * s), Math.round(10 * s), wall);
  rect(cabX + Math.round(15 * s), cabY + Math.round(1 * s), Math.round(4 * s), Math.round(9 * s), wallShade);
  rect(cabX + Math.round(18 * s), cabY - Math.round(4 * s), Math.max(2, Math.round(2 * s)), Math.round(6 * s), [72, 74, 78]);
  for (let ry = 0; ry < Math.round(8 * s); ry++) {
    const hw = Math.round(((13 * s) * ry) / Math.max(1, 8 * s));
    rect(cabX + Math.round(9 * s) - hw, cabY - Math.round(7 * s) + ry, hw * 2, 1, preset.snowy ? [238, 246, 255] : [122, 48, 42]);
  }
  const winC = mixRgb([70, 92, 118], [255, 214, 102], preset.lightsOn);
  const wx = cabX + Math.round(4 * s);
  const wy = cabY + Math.round(3 * s);
  rect(wx, wy, Math.max(2, Math.round(3 * s)), Math.max(2, Math.round(3 * s)), winC);
  rect(cabX + Math.round(10 * s), wy, Math.max(2, Math.round(3 * s)), Math.max(2, Math.round(3 * s)), winC);
  if (preset.lightsOn > 0.2) {
    for (let ry = 0; ry < Math.round(28 * s * preset.lightsOn); ry++) {
      const f = (1 - ry / (28 * s * preset.lightsOn)) * preset.lightsOn * 0.55;
      const wob = Math.round(Math.sin(ry * 0.6 + timeSec * 3.8) * 1.8 * s);
      if (f > bayerAt(wx, shoreY + ry)) {
        for (let dx = -1; dx <= Math.round(4 * s); dx++) {
          blend(wx + wob + dx, shoreY + Math.round(2 * s) + ry, [255, 206, 98], f);
        }
      }
    }
  }

  // 8. Weather particles
  if (weather === "rain" || weather === "storm") {
    const cnt = weather === "storm" ? 95 : 58;
    const slant = weather === "storm" ? 0.32 : 0.15;
    for (let i = 0; i < cnt; i++) {
      const bx = hash2(i, 1, 55) * (w + 30) - 15;
      const by = hash2(i, 2, 55) * h;
      const py = (by + timeSec * (weather === "storm" ? 160 : 120) * s) % (h + 12) - 6;
      const px = (((bx - py * slant) % (w + 20)) + w + 20) % (w + 20) - 10;
      const len = Math.max(3, Math.round((weather === "storm" ? 8 : 5) * s));
      for (let k = 0; k < len; k++) {
        blend(px - k * slant, py + k, [198, 224, 252], 0.55);
      }
    }
  } else if (weather === "snow") {
    for (let i = 0; i < 65; i++) {
      const px = ((hash2(i, 1, 88) * w + Math.sin(timeSec * 1.4 + i) * 6 * s) % w + w) % w;
      const py = (hash2(i, 2, 88) * h + timeSec * 22 * s) % h;
      blend(px, py, [255, 255, 255], i % 3 === 0 ? 0.96 : 0.72);
    }
  } else if (weather === "sakura") {
    for (let i = 0; i < 42; i++) {
      const px = (hash2(i, 1, 404) * w + timeSec * 20 * s + Math.sin(timeSec * 2 + i) * 8 * s) % w;
      const py = (hash2(i, 2, 404) * h + timeSec * 16 * s) % h;
      set(px, py, i % 2 === 0 ? [255, 204, 226] : [255, 232, 244]);
      set(px + 1, py, [246, 156, 192]);
    }
  } else if (weather === "night") {
    for (let i = 0; i < 10; i++) {
      const px = (0.1 + hash2(i, 1, 101) * 0.8) * w + Math.sin(timeSec + i * 2) * 8 * s;
      const py = (0.55 + hash2(i, 2, 101) * 0.35) * h + Math.cos(timeSec * 1.2 + i) * 4 * s;
      const a = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(timeSec * 2.2 + i * 2.4)), 2);
      blend(px, py, [255, 248, 178], a);
      blend(px - 1, py, [255, 214, 96], a * 0.45);
      blend(px + 1, py, [255, 214, 96], a * 0.45);
    }
  }

  // 9. Soft left-to-right readability scrim so white pixel temp pops clearly on ANY sky
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const leftScrim = clamp(1 - x / (w * 0.66), 0, 1) * 0.48;
      const botScrim = clamp((y - h * 0.65) / (h * 0.35), 0, 1) * 0.38;
      const alpha = Math.max(leftScrim, botScrim);
      if (alpha > 0.02) blend(x, y, [10, 14, 28], alpha);
    }
  }

  if (typeof ctx.createImageData === "function" && typeof ctx.putImageData === "function") {
    const img =
      cachedImg && cachedImg.width === w && cachedImg.height === h
        ? cachedImg
        : ctx.createImageData(w, h);
    img.data.set(data);
    ctx.putImageData(img, 0, 0);
    return img;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* Crisp Pixel SVG Icons (16x16 / 24x24 / 32x32)                              */
/* -------------------------------------------------------------------------- */

function WeatherIcon8Bit({ kind, odd }: { kind: PixelWeatherKind; odd: boolean }) {
  if (kind === "sunny") {
    return (
      <>
        <rect x={7} y={odd ? 0 : 1} width={2} height={2} fill="#f59e0b" />
        <rect x={7} y={odd ? 14 : 13} width={2} height={2} fill="#f59e0b" />
        <rect x={odd ? 0 : 1} y={7} width={2} height={2} fill="#f59e0b" />
        <rect x={odd ? 14 : 13} y={7} width={2} height={2} fill="#f59e0b" />
        <rect x={5} y={4} width={6} height={8} fill="#facc15" />
        <rect x={4} y={5} width={8} height={6} fill="#facc15" />
        <rect x={5} y={5} width={2} height={2} fill="#fef9c3" />
      </>
    );
  }
  if (kind === "rain") {
    return (
      <>
        <rect x={4} y={3} width={7} height={3} fill="#e2e8f0" />
        <rect x={2} y={5} width={12} height={4} fill="#94a3b8" />
        <rect x={4} y={odd ? 11 : 10} width={1} height={3} fill="#38bdf8" />
        <rect x={8} y={odd ? 12 : 10} width={1} height={3} fill="#7dd3fc" />
        <rect x={11} y={odd ? 10 : 12} width={1} height={3} fill="#38bdf8" />
      </>
    );
  }
  if (kind === "storm") {
    return (
      <>
        <rect x={4} y={2} width={7} height={3} fill="#64748b" />
        <rect x={2} y={4} width={12} height={4} fill="#334155" />
        <rect x={7} y={8} width={3} height={2} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={6} y={10} width={3} height={2} fill="#fde047" />
        <rect x={7} y={12} width={2} height={3} fill="#f59e0b" />
      </>
    );
  }
  if (kind === "snow") {
    return (
      <>
        <rect x={4} y={3} width={7} height={3} fill="#f8fafc" />
        <rect x={2} y={5} width={12} height={4} fill="#cbd5e1" />
        <rect x={4} y={odd ? 11 : 10} width={2} height={2} fill="#ffffff" />
        <rect x={9} y={odd ? 12 : 10} width={2} height={2} fill="#e0f2fe" />
        <rect x={7} y={odd ? 13 : 11} width={1} height={2} fill="#ffffff" />
      </>
    );
  }
  if (kind === "night") {
    return (
      <>
        <path
          d="M9 2h-3v1h-2v2h-1v6h1v2h2v1h5v-1h2v-2h-1v1h-4v-1h-2v-2h-1v-4h1v-2h2v-1z"
          fill="#fef08a"
        />
        <rect x={4} y={4} width={2} height={7} fill="#fde047" />
        <rect x={6} y={11} width={4} height={2} fill="#facc15" />
        <rect x={odd ? 12 : 11} y={2} width={2} height={1} fill="#ffffff" />
        <rect x={odd ? 13 : 12} y={1} width={1} height={3} fill="#93c5fd" />
        <rect x={12} y={7} width={1} height={1} fill="#fef08a" />
      </>
    );
  }
  return (
    <>
      <rect x={6} y={3} width={4} height={4} fill="#f472b6" />
      <rect x={3} y={6} width={4} height={4} fill="#f9a8d4" />
      <rect x={9} y={6} width={4} height={4} fill="#f9a8d4" />
      <rect x={5} y={10} width={6} height={3} fill="#f472b6" />
      <rect x={6} y={6} width={4} height={4} fill="#fef08a" />
      <rect x={odd ? 2 : 3} y={odd ? 3 : 4} width={2} height={1} fill="#fbcfe8" />
    </>
  );
}

function WeatherIcon16Bit({ kind, odd }: { kind: PixelWeatherKind; odd: boolean }) {
  if (kind === "sunny") {
    return (
      <>
        <rect x={11} y={odd ? 1 : 2} width={2} height={3} fill="#d97706" />
        <rect x={11} y={odd ? 20 : 19} width={2} height={3} fill="#d97706" />
        <rect x={odd ? 1 : 2} y={11} width={3} height={2} fill="#d97706" />
        <rect x={odd ? 20 : 19} y={11} width={3} height={2} fill="#d97706" />
        <rect x={7} y={6} width={10} height={12} fill="#f59e0b" />
        <rect x={6} y={7} width={12} height={10} fill="#f59e0b" />
        <rect x={7} y={7} width={10} height={10} fill="#fde047" />
        <rect x={8} y={8} width={3} height={3} fill="#fef9c3" />
      </>
    );
  }
  if (kind === "rain") {
    return (
      <>
        <rect x={7} y={4} width={9} height={3} fill="#f8fafc" />
        <rect x={4} y={6} width={16} height={5} fill="#cbd5e1" />
        <rect x={3} y={9} width={18} height={4} fill="#64748b" />
        <rect x={5} y={odd ? 15 : 14} width={2} height={4} fill="#38bdf8" />
        <rect x={10} y={odd ? 18 : 15} width={2} height={4} fill="#7dd3fc" />
        <rect x={15} y={odd ? 15 : 17} width={2} height={4} fill="#38bdf8" />
      </>
    );
  }
  if (kind === "storm") {
    return (
      <>
        <rect x={7} y={3} width={9} height={3} fill="#94a3b8" />
        <rect x={4} y={5} width={16} height={5} fill="#475569" />
        <rect x={3} y={8} width={18} height={4} fill="#1e293b" />
        <rect x={11} y={12} width={4} height={2} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={9} y={14} width={4} height={2} fill="#fde047" />
        <rect x={10} y={16} width={3} height={4} fill="#f59e0b" />
      </>
    );
  }
  if (kind === "snow") {
    return (
      <>
        <rect x={7} y={4} width={9} height={3} fill="#ffffff" />
        <rect x={4} y={6} width={16} height={4} fill="#e2e8f0" />
        <rect x={3} y={9} width={18} height={3} fill="#94a3b8" />
        <rect x={5} y={odd ? 15 : 14} width={3} height={1} fill="#ffffff" />
        <rect x={6} y={odd ? 14 : 13} width={1} height={3} fill="#bae6fd" />
        <rect x={13} y={odd ? 17 : 15} width={3} height={1} fill="#ffffff" />
        <rect x={14} y={odd ? 16 : 14} width={1} height={3} fill="#bae6fd" />
      </>
    );
  }
  if (kind === "night") {
    return (
      <>
        <path
          d="M13 4h-4v1h-2v2h-1v2h-1v6h1v2h2v2h3v1h4v-1h3v-2h1v-2h-2v1h-3v1h-3v-1h-2v-2h-1v-5h1v-2h2v-1h2z"
          fill="#fef08a"
        />
        <rect x={6} y={9} width={2} height={6} fill="#fde047" />
        <rect x={8} y={15} width={2} height={2} fill="#facc15" />
        <rect x={10} y={17} width={6} height={2} fill="#facc15" />
        <rect x={odd ? 18 : 17} y={5} width={1} height={3} fill="#93c5fd" />
        <rect x={odd ? 17 : 16} y={6} width={3} height={1} fill="#ffffff" />
        <rect x={16} y={11} width={2} height={2} fill="#fef08a" />
      </>
    );
  }
  return (
    <>
      <rect x={9} y={4} width={6} height={5} fill="#db2777" />
      <rect x={4} y={9} width={6} height={5} fill="#f9a8d4" />
      <rect x={14} y={9} width={6} height={5} fill="#f9a8d4" />
      <rect x={6} y={14} width={5} height={5} fill="#f472b6" />
      <rect x={13} y={14} width={5} height={5} fill="#f472b6" />
      <rect x={10} y={10} width={4} height={4} fill="#fef08a" />
    </>
  );
}

function WeatherIcon32Bit({ kind, odd }: { kind: PixelWeatherKind; odd: boolean }) {
  if (kind === "sunny") {
    return (
      <>
        <rect x={15} y={odd ? 0 : 1} width={2} height={5} fill="#d97706" />
        <rect x={15} y={odd ? 27 : 26} width={2} height={5} fill="#d97706" />
        <rect x={odd ? 0 : 1} y={15} width={5} height={2} fill="#d97706" />
        <rect x={odd ? 27 : 26} y={15} width={5} height={2} fill="#d97706" />
        <rect x={odd ? 4 : 5} y={odd ? 4 : 5} width={3} height={3} fill="#fbbf24" />
        <rect x={odd ? 25 : 24} y={odd ? 4 : 5} width={3} height={3} fill="#fbbf24" />
        <rect x={odd ? 4 : 5} y={odd ? 25 : 24} width={3} height={3} fill="#fbbf24" />
        <rect x={odd ? 25 : 24} y={odd ? 25 : 24} width={3} height={3} fill="#fbbf24" />
        <rect x={10} y={7} width={12} height={18} fill="#d97706" />
        <rect x={7} y={10} width={18} height={12} fill="#d97706" />
        <rect x={9} y={9} width={14} height={14} fill="#facc15" />
        <rect x={10} y={10} width={11} height={11} fill="#fde047" />
        <rect x={10} y={10} width={5} height={3} fill="#fef9c3" />
        <rect x={11} y={11} width={2} height={1} fill="#ffffff" />
      </>
    );
  }
  if (kind === "rain") {
    return (
      <>
        <rect x={10} y={5} width={12} height={5} fill="#f8fafc" />
        <rect x={6} y={8} width={20} height={6} fill="#e2e8f0" />
        <rect x={4} y={11} width={24} height={6} fill="#cbd5e1" />
        <rect x={4} y={15} width={24} height={3} fill="#64748b" />
        <rect x={6} y={odd ? 21 : 19} width={2} height={5} fill="#38bdf8" />
        <rect x={12} y={odd ? 24 : 20} width={2} height={5} fill="#0ea5e9" />
        <rect x={18} y={odd ? 20 : 23} width={2} height={5} fill="#38bdf8" />
        <rect x={23} y={odd ? 23 : 20} width={2} height={4} fill="#7dd3fc" />
      </>
    );
  }
  if (kind === "storm") {
    return (
      <>
        <rect x={9} y={4} width={13} height={5} fill="#64748b" />
        <rect x={5} y={7} width={22} height={6} fill="#334155" />
        <rect x={3} y={11} width={26} height={6} fill="#1e293b" />
        <rect x={14} y={16} width={6} height={3} fill={odd ? "#ffffff" : "#facc15"} />
        <rect x={12} y={19} width={6} height={3} fill="#fde047" />
        <rect x={11} y={22} width={8} height={2} fill="#facc15" />
        <rect x={13} y={24} width={5} height={3} fill="#f59e0b" />
        <rect x={11} y={27} width={3} height={3} fill="#ea580c" />
      </>
    );
  }
  if (kind === "snow") {
    return (
      <>
        <rect x={9} y={4} width={13} height={5} fill="#ffffff" />
        <rect x={5} y={7} width={22} height={5} fill="#e2e8f0" />
        <rect x={3} y={10} width={26} height={6} fill="#cbd5e1" />
        <rect x={6} y={odd ? 20 : 18} width={5} height={1} fill="#ffffff" />
        <rect x={8} y={odd ? 18 : 16} width={1} height={5} fill="#e0f2fe" />
        <rect x={14} y={odd ? 24 : 21} width={5} height={1} fill="#bae6fd" />
        <rect x={16} y={odd ? 22 : 19} width={1} height={5} fill="#ffffff" />
        <rect x={22} y={odd ? 20 : 22} width={4} height={1} fill="#e0f2fe" />
      </>
    );
  }
  if (kind === "night") {
    return (
      <>
        {/* Transparent-cutout crisp crescent moon (never a dark box!) */}
        <path
          d="M17 5h-5v1h-2v2h-2v2h-1v2h-1v8h1v2h1v2h2v2h3v1h6v-1h3v-2h2v-2h1v-2h-2v1h-2v1h-5v-1h-2v-1h-2v-2h-1v-6h1v-2h2v-2h2v-1h1z"
          fill="#fef08a"
        />
        <rect x={9} y={11} width={2} height={8} fill="#fde047" />
        <rect x={11} y={19} width={2} height={3} fill="#fde047" />
        <rect x={13} y={22} width={8} height={2} fill="#facc15" />
        <rect x={11} y={8} width={2} height={2} fill="#fef9c3" />
        <rect x={odd ? 23 : 22} y={5} width={1} height={5} fill="#93c5fd" />
        <rect x={odd ? 21 : 20} y={7} width={5} height={1} fill="#93c5fd" />
        <rect x={odd ? 23 : 22} y={7} width={1} height={1} fill="#ffffff" />
        <rect x={21} y={14} width={2} height={2} fill="#fef08a" />
        <rect x={26} y={21} width={2} height={2} fill="#e0e7ff" />
      </>
    );
  }
  return (
    <>
      <rect x={13} y={4} width={6} height={7} fill="#db2777" />
      <rect x={14} y={5} width={4} height={6} fill="#f472b6" />
      <rect x={5} y={11} width={7} height={6} fill="#f9a8d4" />
      <rect x={20} y={11} width={7} height={6} fill="#f9a8d4" />
      <rect x={8} y={19} width={6} height={7} fill="#f472b6" />
      <rect x={18} y={19} width={6} height={7} fill="#f472b6" />
      <rect x={11} y={11} width={10} height={10} fill="#fce7f3" />
      <rect x={13} y={13} width={6} height={6} fill="#fde047" />
      <rect x={15} y={15} width={2} height={2} fill="#b45309" />
    </>
  );
}

function PixelWeatherArt({
  kind,
  bitDepth = "32bit",
  size = 64,
  frame = 0,
}: {
  kind: PixelWeatherKind;
  bitDepth?: PixelWeatherBitDepth;
  size?: number;
  frame?: number;
}) {
  const odd = frame % 2 === 1;
  const vb = BIT_DEPTH_VIEWBOX[bitDepth];

  return (
    <svg
      viewBox={`0 0 ${vb} ${vb}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      data-icon-grid={`${vb}x${vb}`}
      aria-hidden="true"
      className="nb-pixelated block shrink-0"
    >
      {bitDepth === "8bit" ? (
        <WeatherIcon8Bit kind={kind} odd={odd} />
      ) : bitDepth === "16bit" ? (
        <WeatherIcon16Bit kind={kind} odd={odd} />
      ) : (
        <WeatherIcon32Bit kind={kind} odd={odd} />
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main PixelWeather Card Component                                           */
/* -------------------------------------------------------------------------- */

export function PixelWeather({
  weather: controlledWeather,
  defaultWeather = "sunny",
  onWeatherChange,
  bitDepth = "32bit",
  location = "Pixel Valley",
  temperatureC,
  unit: controlledUnit,
  defaultUnit = "C",
  onUnitChange,
  humidity,
  windKmh,
  uvIndex,
  forecast,
  interactive = true,
  locale = "en",
  compact = false,
  animated = true,
  className,
  ...rest
}: PixelWeatherProps) {
  const { playSound } = usePixelSound();
  const [internalWeather, setInternalWeather] =
    React.useState<PixelWeatherKind>(defaultWeather);
  const [internalUnit, setInternalUnit] = React.useState<"C" | "F">(defaultUnit);
  const [frame, setFrame] = React.useState(0);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const weather = controlledWeather ?? internalWeather;
  const unit = controlledUnit ?? internalUnit;
  const preset = WEATHER_PRESETS[weather];

  const resolvedTempC = temperatureC ?? preset.tempC;
  const resolvedHumidity = humidity ?? preset.humidity;
  const resolvedWind = windKmh ?? preset.windKmh;
  const resolvedUv = uvIndex ?? preset.uvIndex;
  const resolvedForecast =
    forecast ?? (locale === "vi" ? DEFAULT_FORECAST_VI : DEFAULT_FORECAST_EN);

  const canvasRes = WEATHER_CANVAS_RES[bitDepth];
  const { isActive: isViewportActive } = useViewportAnimation(canvasRef, {
    enabled: animated,
    targetFps: 20,
    markAttribute: false,
  });

  React.useEffect(() => {
    if (!animated || !isViewportActive) return;
    const id = window.setInterval(() => setFrame((prev) => (prev + 1) % 2), 620);
    return () => window.clearInterval(id);
  }, [animated, isViewportActive]);

  // Animated Bayer-dithered alpine hero canvas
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
    const data = new Uint8ClampedArray(canvasRes.w * canvasRes.h * 4);
    let cachedImg: ImageData | null = null;

    const draw = (t: number) => {
      if (!ctx) return;
      cachedImg = renderWeatherHeroCanvas(ctx, canvasRes.w, canvasRes.h, weather, t, data, cachedImg);
    };

    return startViewportRafLoop({
      element: canvas,
      enabled: animated,
      targetFps: 20,
      initialTime: animated ? 0 : 2.0,
      onFrame: (t) => {
        draw(t);
      },
    });
  }, [weather, canvasRes.w, canvasRes.h, animated]);

  const hourlyTemps = preset.hourlyOffsets.map((off) => resolvedTempC + off);
  const minH = Math.min(...hourlyTemps);
  const maxH = Math.max(...hourlyTemps);
  const spanH = Math.max(1, maxH - minH);

  const handleSelectWeather = (next: PixelWeatherKind) => {
    if (controlledWeather === undefined) setInternalWeather(next);
    playSound("toggle");
    onWeatherChange?.(next);
  };

  const handleToggleUnit = () => {
    const next = unit === "C" ? "F" : "C";
    if (controlledUnit === undefined) setInternalUnit(next);
    playSound("click");
    onUnitChange?.(next);
  };

  return (
    <div
      data-weather={weather}
      data-unit={unit}
      data-bit-depth={bitDepth}
      className={cn(
        "nb-frame overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Titlebar */}
      <div className="nb-titlebar">
        <span className="truncate text-xs font-bold tracking-wide uppercase">
          {locale === "vi" ? "THỜI TIẾT PIXEL" : "PIXEL WEATHER"} · {location}
        </span>
        <button
          type="button"
          onClick={handleToggleUnit}
          aria-label={
            locale === "vi"
              ? `Đổi đơn vị nhiệt độ sang độ ${unit === "C" ? "F" : "C"}`
              : `Switch temperature unit to °${unit === "C" ? "F" : "C"}`
          }
          className="nb-interactive border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--nb-fg)]"
        >
          °{unit}
        </button>
      </div>

      {/* Living Bayer-Dithered Alpine Lake Weather Hero */}
      <div
        className={cn(
          "relative overflow-hidden border-b-2 border-[var(--nb-border)] text-white",
          compact ? "min-h-[108px]" : "min-h-[168px]",
        )}
        style={{ background: preset.skyBgCss }}
      >
        <canvas
          ref={canvasRef}
          width={canvasRes.w}
          height={canvasRes.h}
          aria-hidden="true"
          className="nb-pixelated absolute inset-0 h-full w-full object-cover"
          style={{ imageRendering: "pixelated" }}
        />

        <div
          className={cn(
            "relative z-10 flex h-full flex-col justify-between gap-3",
            compact ? "p-2.5" : "p-4",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="shrink-0 drop-shadow-[2px_2px_0_rgba(10,14,28,0.65)]">
                <PixelWeatherArt
                  kind={weather}
                  bitDepth={bitDepth}
                  size={compact ? 44 : 58}
                  frame={frame}
                />
              </div>
              <div className="min-w-0">
                <div
                  className={cn(
                    "nb-font-display font-bold leading-none tracking-tight text-white",
                    compact ? "text-2xl" : "text-4xl",
                  )}
                  style={{ textShadow: "2px 2px 0 rgba(10,14,28,0.72)" }}
                >
                  {formatTemp(resolvedTempC, unit)}
                </div>
                <div
                  className="mt-1 truncate text-xs font-bold text-white/95"
                  style={{ textShadow: "1px 1px 0 rgba(10,14,28,0.78)" }}
                >
                  {locale === "vi" ? preset.labelVi : preset.labelEn}
                </div>
              </div>
            </div>

            <span className="nb-font-mono shrink-0 border border-white/30 bg-[var(--nb-screen-bg)]/65 px-1.5 py-0.5 text-[10px] font-bold text-white/95">
              {bitDepth.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
            <span className="border border-white/25 bg-[var(--nb-screen-bg)]/70 px-1.5 py-0.5 text-white">
              {locale === "vi" ? "Ẩm" : "HUM"}: {resolvedHumidity}%
            </span>
            <span className="border border-white/25 bg-[var(--nb-screen-bg)]/70 px-1.5 py-0.5 text-white">
              {locale === "vi" ? "Gió" : "WIND"}: {resolvedWind} km/h
            </span>
            <span className="border border-white/25 bg-[var(--nb-screen-bg)]/70 px-1.5 py-0.5 text-white">
              UV: {resolvedUv}
            </span>
          </div>
        </div>
      </div>

      {/* Hourly Pixel Bar Chart */}
      {!compact ? (
        <div
          aria-label={locale === "vi" ? "Biểu đồ theo giờ" : "Hourly temperature"}
          className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 py-2.5"
        >
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
            <span>{locale === "vi" ? "Nhiệt độ theo giờ" : "Hourly Curve"}</span>
            <span className="nb-font-mono">{formatTemp(minH, unit)} – {formatTemp(maxH, unit)}</span>
          </div>
          <div className="grid h-14 grid-cols-6 items-end gap-1.5">
            {hourlyTemps.map((tVal, i) => {
              const pct = 28 + Math.round(((tVal - minH) / spanH) * 56);
              return (
                <div key={HOURLY_LABELS[i]} className="flex h-full flex-col items-center justify-end gap-0.5">
                  <span className="nb-font-mono text-[9px] font-bold leading-none text-[var(--nb-fg)]">
                    {unit === "F" ? cToF(tVal) : Math.round(tVal)}°
                  </span>
                  <div
                    className="w-full border border-[var(--nb-border)]/70 transition-[height] duration-300"
                    style={{ height: `${pct}%`, backgroundColor: preset.barColor }}
                  />
                  <span className="nb-font-mono text-[8px] leading-none text-[var(--nb-muted)]">
                    {HOURLY_LABELS[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 5-day forecast */}
      {!compact ? (
        <div
          aria-label={locale === "vi" ? "Dự báo 5 ngày" : "5-day forecast"}
          className="grid grid-cols-5 gap-1 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-2"
        >
          {resolvedForecast.slice(0, 5).map((item) => (
            <div
              key={item.day}
              className="flex flex-col items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1 py-1.5 text-center"
            >
              <span className="nb-font-display text-[10px] font-bold">
                {item.day}
              </span>
              <PixelWeatherArt
                kind={item.weather}
                bitDepth={bitDepth}
                size={24}
                frame={frame}
              />
              <div className="text-[10px] font-bold leading-none">
                {formatTemp(item.highC, unit)}
              </div>
              <div className="text-[9px] leading-none text-[var(--nb-muted)]">
                {formatTemp(item.lowC, unit)}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Interactive weather selector */}
      {interactive ? (
        <div
          role="group"
          aria-label={locale === "vi" ? "Chọn thời tiết" : "Select weather"}
          className="flex flex-wrap gap-1.5 p-2"
        >
          {WEATHER_ORDER.map((item) => {
            const active = item === weather;
            const info = WEATHER_PRESETS[item];
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectWeather(item)}
                className={cn(
                  "nb-interactive inline-flex items-center gap-1 border-2 border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]",
                )}
              >
                <PixelWeatherArt
                  kind={item}
                  bitDepth={bitDepth}
                  size={16}
                  frame={active ? frame : 0}
                />
                <span>{locale === "vi" ? info.shortVi : info.shortEn}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
