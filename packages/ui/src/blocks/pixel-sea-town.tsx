/**
 * @registry
 * name="pixel-sea-town"
 * type="block"
 * title="Pixel Sea Town"
 * description="Interactive floating coastal island city block in 3/4 isometric pixel art inspired by Risen Isles, featuring 640x360 64-bit rendering, Bayer 4x4 dithering, emerald shallow reefs with dynamic caustics, three instant architectural styles (Riviera, Cyclades, Sakura), four lighting presets, click-to-build terraced towers, gliding sailboats, circling seagulls, harbor reflections, bilingual EN/VI controls, and SSR/jsdom-safe fallback."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  FlameIcon,
  LayersIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  SparklesIcon,
  SunIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelSeaTownStyle = "riviera" | "cyclades" | "sakura";
export type PixelSeaTownTime = "morning" | "midday" | "golden" | "lantern-night";
export type PixelSeaTownBitDepth = PixelBitDepth;
export type PixelSeaTownLocale = "en" | "vi";

export interface PixelSeaTownCanvasProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  styleTheme?: PixelSeaTownStyle;
  timeOfDay?: PixelSeaTownTime;
  bitDepth?: PixelSeaTownBitDepth;
  animated?: boolean;
  interactive?: boolean;
  buildMode?: "build" | "lower";
  layoutSeed?: number;
  locale?: PixelSeaTownLocale;
  title?: string;
  className?: string;
}

export interface PixelSeaTownProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  styleTheme?: PixelSeaTownStyle;
  defaultStyleTheme?: PixelSeaTownStyle;
  onStyleThemeChange?: (style: PixelSeaTownStyle) => void;
  timeOfDay?: PixelSeaTownTime;
  defaultTimeOfDay?: PixelSeaTownTime;
  onTimeOfDayChange?: (time: PixelSeaTownTime) => void;
  bitDepth?: PixelSeaTownBitDepth;
  defaultBitDepth?: PixelSeaTownBitDepth;
  onBitDepthChange?: (bitDepth: PixelSeaTownBitDepth) => void;
  animated?: boolean;
  interactive?: boolean;
  showControls?: boolean;
  locale?: PixelSeaTownLocale;
  title?: string;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Lookup Tables                                                  */
/* -------------------------------------------------------------------------- */

const VIRTUAL_W = 480;
const VIRTUAL_H = 270;

const BIT_DEPTH_SIZES: Record<PixelSeaTownBitDepth, { w: number; h: number }> = {
  "8bit": { w: 160, h: 90 },
  "16bit": { w: 288, h: 162 },
  "32bit": { w: 480, h: 270 },
  "64bit": { w: 640, h: 360 },
};

const BAYER_4X4: readonly number[] = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

const SIN_LUT_SIZE = 256;
const SIN_LUT_MASK = SIN_LUT_SIZE - 1;
const SIN_LUT = new Float32Array(SIN_LUT_SIZE);
for (let i = 0; i < SIN_LUT_SIZE; i++) {
  SIN_LUT[i] = Math.sin((i / SIN_LUT_SIZE) * Math.PI * 2);
}

function fastSin(radians: number): number {
  const idx = ((radians * (SIN_LUT_SIZE / (Math.PI * 2))) | 0) & SIN_LUT_MASK;
  return SIN_LUT[idx];
}

const STYLE_ORDER: readonly PixelSeaTownStyle[] = ["riviera", "cyclades", "sakura"];
const TIME_ORDER: readonly PixelSeaTownTime[] = [
  "morning",
  "midday",
  "golden",
  "lantern-night",
];
const BIT_DEPTH_ORDER: readonly PixelSeaTownBitDepth[] = [
  "8bit",
  "16bit",
  "32bit",
  "64bit",
];

type RGB = readonly [number, number, number];

/* -------------------------------------------------------------------------- */
/* Copy & Localization                                                        */
/* -------------------------------------------------------------------------- */

const COPY: Record<
  PixelSeaTownLocale,
  {
    defaultTitle: string;
    canvasLabel: string;
    live: string;
    paused: string;
    play: string;
    pause: string;
    styleGroup: string;
    timeGroup: string;
    depthGroup: string;
    buildModeLabel: string;
    lowerModeLabel: string;
    randomize: string;
    hintBuild: string;
    hintLower: string;
    styles: Record<PixelSeaTownStyle, string>;
    times: Record<PixelSeaTownTime, string>;
  }
> = {
  en: {
    defaultTitle: "Floating Sea Town",
    canvasLabel:
      "Interactive isometric pixel-art floating island city with sailboats, caustics, seagulls, and click-to-build towers",
    live: "LIVE",
    paused: "PAUSED",
    play: "Resume animation",
    pause: "Pause animation",
    styleGroup: "Architectural style",
    timeGroup: "Time of day",
    depthGroup: "Pixel resolution",
    buildModeLabel: "Build",
    lowerModeLabel: "Lower",
    randomize: "New Island",
    hintBuild: "Click any lot to build upward (0→3). Right-click lowers a story.",
    hintLower: "Lower mode: click any building to step down its height.",
    styles: {
      riviera: "Riviera",
      cyclades: "Cyclades",
      sakura: "Sakura",
    },
    times: {
      morning: "Morning",
      midday: "Midday",
      golden: "Golden",
      "lantern-night": "Lantern Night",
    },
  },
  vi: {
    defaultTitle: "Thị trấn đảo nổi",
    canvasLabel:
      "Thị trấn đảo nổi isometric pixel art tương tác với thuyền buồm, sóng ngọc bích, hải âu và bấm để xây tầng",
    live: "SỐNG",
    paused: "TẠM DỪNG",
    play: "Tiếp tục chuyển động",
    pause: "Tạm dừng chuyển động",
    styleGroup: "Kiểu kiến trúc",
    timeGroup: "Thời gian",
    depthGroup: "Độ phân giải",
    buildModeLabel: "Xây tầng",
    lowerModeLabel: "Hạ tầng",
    randomize: "Ngẫu nhiên đảo mới",
    hintBuild: "Bấm ô đất để nâng tầng (0→3). Chuột phải để hạ tầng.",
    hintLower: "Chế độ hạ tầng: bấm vào nhà để giảm bớt tầng.",
    styles: {
      riviera: "Riviera",
      cyclades: "Cyclades",
      sakura: "Sakura",
    },
    times: {
      morning: "Sáng",
      midday: "Trưa",
      golden: "Hoàng hôn",
      "lantern-night": "Đêm đèn lồng",
    },
  },
};

const STYLE_SWATCH: Record<PixelSeaTownStyle, string> = {
  riviera: "#d4734e",
  cyclades: "#2869d6",
  sakura: "#ee8eb2",
};

/* -------------------------------------------------------------------------- */
/* Color & Math Utilities                                                     */
/* -------------------------------------------------------------------------- */

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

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

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], k)),
    Math.round(lerp(a[1], b[1], k)),
    Math.round(lerp(a[2], b[2], k)),
  ];
}

function shadeRgb(c: RGB, factor: number): RGB {
  return [
    clamp(Math.round(c[0] * factor), 0, 255),
    clamp(Math.round(c[1] * factor), 0, 255),
    clamp(Math.round(c[2] * factor), 0, 255),
  ];
}

function tintRgb(c: RGB, tint: RGB, alpha: number): RGB {
  const k = clamp(alpha, 0, 1);
  return [
    Math.round(c[0] + (tint[0] - c[0]) * k),
    Math.round(c[1] + (tint[1] - c[1]) * k),
    Math.round(c[2] + (tint[2] - c[2]) * k),
  ];
}

function bayerAt(x: number, y: number): number {
  return (BAYER_4X4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
}

function hash2(x: number, y: number, seed = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, period: number, seed = 0): number {
  const gx = Math.floor(x / period);
  const gy = Math.floor(y / period);
  const fx = x / period - gx;
  const fy = y / period - gy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(gx, gy, seed);
  const b = hash2(gx + 1, gy, seed);
  const c = hash2(gx, gy + 1, seed);
  const d = hash2(gx + 1, gy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, basePeriod: number, octaves: number, seed = 0): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let period = basePeriod;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x, y, period, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    period = Math.max(2, period * 0.5);
  }
  return sum / norm;
}

function ditherPick(t: number, x: number, y: number, stops: readonly RGB[]): RGB {
  const c = clamp(t, 0, 1);
  const scaled = c * (stops.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= stops.length - 1) return stops[stops.length - 1];
  return frac > bayerAt(x, y) ? stops[idx + 1] : stops[idx];
}

/* -------------------------------------------------------------------------- */
/* Palettes: Lighting (4 times) x Architecture (3 styles)                     */
/* -------------------------------------------------------------------------- */

interface TimePalette {
  oceanDeep: readonly RGB[];
  oceanShallow: readonly RGB[];
  reefRockDark: RGB;
  reefRockLight: RGB;
  seagrass: RGB;
  causticColor: RGB;
  causticStrength: number;
  foamColor: RGB;
  sparkleColor: RGB;
  sparkleAlpha: number;
  waveHighlight: RGB;
  sunDirX: number; // +1 right, -1 left
  sunPathX: number; // normalized 0..1
  sunPathY: number;
  sunPathSpread: number;
  tintColor: RGB;
  tintAlpha: number;
  leftLight: number;
  rightLight: number;
  topLight: number;
  shadowTint: RGB;
  shadowAlpha: number;
  windowGlow: number;
  lanternGlow: number;
  windowColor: RGB;
  lanternCore: RGB;
  lanternHalo: RGB;
  beaconAlpha: number;
  smokeColor: RGB;
  skyReflectAlpha: number;
}

const TIME_PALETTES: Record<PixelSeaTownTime, TimePalette> = {
  morning: {
    oceanDeep: [hexToRgb("#1d5f94"), hexToRgb("#297ab0"), hexToRgb("#3e97c7"), hexToRgb("#63b6da")],
    oceanShallow: [hexToRgb("#3ca8b3"), hexToRgb("#5bc8c6"), hexToRgb("#86dfd2"), hexToRgb("#bdf0e4")],
    reefRockDark: hexToRgb("#357a85"),
    reefRockLight: hexToRgb("#69b8b4"),
    seagrass: hexToRgb("#2c7e73"),
    causticColor: hexToRgb("#e8fffb"),
    causticStrength: 0.44,
    foamColor: hexToRgb("#f2fcff"),
    sparkleColor: hexToRgb("#fffdf0"),
    sparkleAlpha: 0.92,
    waveHighlight: hexToRgb("#98d8ec"),
    sunDirX: -1,
    sunPathX: 0.17,
    sunPathY: 0.34,
    sunPathSpread: 0.28,
    tintColor: hexToRgb("#fff1d6"),
    tintAlpha: 0.08,
    leftLight: 1.12,
    rightLight: 0.78,
    topLight: 1.1,
    shadowTint: hexToRgb("#4d6e8f"),
    shadowAlpha: 0.28,
    windowGlow: 0.05,
    lanternGlow: 0.08,
    windowColor: hexToRgb("#ffe39a"),
    lanternCore: hexToRgb("#fff4cc"),
    lanternHalo: hexToRgb("#ffb454"),
    beaconAlpha: 0.05,
    smokeColor: hexToRgb("#edf5fb"),
    skyReflectAlpha: 0.16,
  },
  midday: {
    oceanDeep: [hexToRgb("#145283"), hexToRgb("#1f6da0"), hexToRgb("#2d86b6"), hexToRgb("#48a1cb")],
    oceanShallow: [hexToRgb("#2d94a5"), hexToRgb("#45bbb9"), hexToRgb("#6fd7c9"), hexToRgb("#a8efe0")],
    reefRockDark: hexToRgb("#2d6c7a"),
    reefRockLight: hexToRgb("#5daead"),
    seagrass: hexToRgb("#246f68"),
    causticColor: hexToRgb("#ecffff"),
    causticStrength: 0.56,
    foamColor: hexToRgb("#f6ffff"),
    sparkleColor: hexToRgb("#ffffff"),
    sparkleAlpha: 0.96,
    waveHighlight: hexToRgb("#79c4df"),
    sunDirX: 1,
    sunPathX: 0.84,
    sunPathY: 0.42,
    sunPathSpread: 0.28,
    tintColor: hexToRgb("#ffffff"),
    tintAlpha: 0.0,
    leftLight: 0.82,
    rightLight: 1.1,
    topLight: 1.12,
    shadowTint: hexToRgb("#285374"),
    shadowAlpha: 0.34,
    windowGlow: 0.0,
    lanternGlow: 0.0,
    windowColor: hexToRgb("#ffd98a"),
    lanternCore: hexToRgb("#fff6d4"),
    lanternHalo: hexToRgb("#ffad47"),
    beaconAlpha: 0.0,
    smokeColor: hexToRgb("#f2f6fa"),
    skyReflectAlpha: 0.14,
  },
  golden: {
    oceanDeep: [hexToRgb("#1d456b"), hexToRgb("#2c6282"), hexToRgb("#477f96"), hexToRgb("#8ea69a")],
    oceanShallow: [hexToRgb("#32828a"), hexToRgb("#4ca598"), hexToRgb("#79c4ad"), hexToRgb("#c8dfae")],
    reefRockDark: hexToRgb("#325c64"),
    reefRockLight: hexToRgb("#73a893"),
    seagrass: hexToRgb("#2b5c4d"),
    causticColor: hexToRgb("#fff0bd"),
    causticStrength: 0.38,
    foamColor: hexToRgb("#fff1d6"),
    sparkleColor: hexToRgb("#ffe38c"),
    sparkleAlpha: 0.94,
    waveHighlight: hexToRgb("#ebb982"),
    sunDirX: 1,
    sunPathX: 0.85,
    sunPathY: 0.44,
    sunPathSpread: 0.32,
    tintColor: hexToRgb("#ff9a42"),
    tintAlpha: 0.24,
    leftLight: 0.72,
    rightLight: 1.16,
    topLight: 1.08,
    shadowTint: hexToRgb("#4d2c54"),
    shadowAlpha: 0.4,
    windowGlow: 0.72,
    lanternGlow: 0.84,
    windowColor: hexToRgb("#ffd36e"),
    lanternCore: hexToRgb("#fff5c2"),
    lanternHalo: hexToRgb("#ff8e24"),
    beaconAlpha: 0.48,
    smokeColor: hexToRgb("#f5d7bd"),
    skyReflectAlpha: 0.28,
  },
  "lantern-night": {
    oceanDeep: [hexToRgb("#071528"), hexToRgb("#0c2440"), hexToRgb("#14365a"), hexToRgb("#204c74")],
    oceanShallow: [hexToRgb("#13425c"), hexToRgb("#1c6078"), hexToRgb("#298494"), hexToRgb("#47aeb3")],
    reefRockDark: hexToRgb("#122e3f"),
    reefRockLight: hexToRgb("#276574"),
    seagrass: hexToRgb("#113c40"),
    causticColor: hexToRgb("#79e4e2"),
    causticStrength: 0.28,
    foamColor: hexToRgb("#a8dce8"),
    sparkleColor: hexToRgb("#d9f4ff"),
    sparkleAlpha: 0.78,
    waveHighlight: hexToRgb("#3d759c"),
    sunDirX: -1,
    sunPathX: 0.22,
    sunPathY: 0.28,
    sunPathSpread: 0.26,
    tintColor: hexToRgb("#1b2e5e"),
    tintAlpha: 0.34,
    leftLight: 0.72,
    rightLight: 0.56,
    topLight: 0.76,
    shadowTint: hexToRgb("#060f1e"),
    shadowAlpha: 0.52,
    windowGlow: 1.0,
    lanternGlow: 1.0,
    windowColor: hexToRgb("#ffcf66"),
    lanternCore: hexToRgb("#fff7cc"),
    lanternHalo: hexToRgb("#ff9124"),
    beaconAlpha: 0.92,
    smokeColor: hexToRgb("#5d7491"),
    skyReflectAlpha: 0.08,
  },
};

interface StylePalette {
  walls: readonly RGB[];
  wallTrim: RGB;
  roofLight: RGB;
  roofMid: RGB;
  roofDark: RGB;
  roofAccent: RGB;
  shutter: RGB;
  awningA: RGB;
  awningB: RGB;
  door: RGB;
  stoneTop: RGB;
  stoneLight: RGB;
  stoneMid: RGB;
  stoneDark: RGB;
  stoneWet: RGB;
  grassLight: RGB;
  grassMid: RGB;
  grassDark: RGB;
  treeLight: RGB;
  treeMid: RGB;
  treeDark: RGB;
  blossomLight: RGB;
  blossomMid: RGB;
  blossomDark: RGB;
  towerWall: RGB;
  towerDome: RGB;
  towerDomeHighlight: RGB;
  towerTrim: RGB;
  windowGlass: RGB;
  woodLight: RGB;
  woodMid: RGB;
  woodDark: RGB;
  flowerColors: readonly RGB[];
  hasSakuraPetals: boolean;
}

const STYLE_PALETTES: Record<PixelSeaTownStyle, StylePalette> = {
  riviera: {
    walls: [
      hexToRgb("#f4dfd0"), // warm cream
      hexToRgb("#efc0a2"), // soft peach
      hexToRgb("#f4dea1"), // lemon butter
      hexToRgb("#ebb2a8"), // coastal coral
    ],
    wallTrim: hexToRgb("#fbf3e8"),
    roofLight: hexToRgb("#e38c61"),
    roofMid: hexToRgb("#c86843"),
    roofDark: hexToRgb("#8f432c"),
    roofAccent: hexToRgb("#f2ad80"),
    shutter: hexToRgb("#3d7d57"),
    awningA: hexToRgb("#32699e"),
    awningB: hexToRgb("#f7f4ec"),
    door: hexToRgb("#6e4028"),
    stoneTop: hexToRgb("#dcd6c7"),
    stoneLight: hexToRgb("#bfb6a4"),
    stoneMid: hexToRgb("#989081"),
    stoneDark: hexToRgb("#6f6a60"),
    stoneWet: hexToRgb("#4f5b55"),
    grassLight: hexToRgb("#84b85e"),
    grassMid: hexToRgb("#5d9444"),
    grassDark: hexToRgb("#3d6b32"),
    treeLight: hexToRgb("#5d8c46"),
    treeMid: hexToRgb("#3b6633"),
    treeDark: hexToRgb("#244221"),
    blossomLight: hexToRgb("#f07898"),
    blossomMid: hexToRgb("#cc4d74"),
    blossomDark: hexToRgb("#8c2d4c"),
    towerWall: hexToRgb("#f5efe2"),
    towerDome: hexToRgb("#c46d46"),
    towerDomeHighlight: hexToRgb("#ec9f73"),
    towerTrim: hexToRgb("#44785a"),
    windowGlass: hexToRgb("#33485c"),
    woodLight: hexToRgb("#b38458"),
    woodMid: hexToRgb("#8a5f3b"),
    woodDark: hexToRgb("#5c3d25"),
    flowerColors: [hexToRgb("#e85d75"), hexToRgb("#f4c44e"), hexToRgb("#ffffff")],
    hasSakuraPetals: false,
  },
  cyclades: {
    walls: [
      hexToRgb("#f7fafe"),
      hexToRgb("#eef3fa"),
      hexToRgb("#fcfdff"),
      hexToRgb("#e3ecf6"),
    ],
    wallTrim: hexToRgb("#ffffff"),
    roofLight: hexToRgb("#e3ecf5"),
    roofMid: hexToRgb("#b6cadf"),
    roofDark: hexToRgb("#7993b3"),
    roofAccent: hexToRgb("#2468d6"),
    shutter: hexToRgb("#2c74d6"),
    awningA: hexToRgb("#2463c4"),
    awningB: hexToRgb("#ffffff"),
    door: hexToRgb("#1d57b8"),
    stoneTop: hexToRgb("#e5eaef"),
    stoneLight: hexToRgb("#c7d1dc"),
    stoneMid: hexToRgb("#9ba9b9"),
    stoneDark: hexToRgb("#6e7e91"),
    stoneWet: hexToRgb("#4c6475"),
    grassLight: hexToRgb("#88ba68"),
    grassMid: hexToRgb("#60964c"),
    grassDark: hexToRgb("#3f6b36"),
    treeLight: hexToRgb("#578854"),
    treeMid: hexToRgb("#3a643d"),
    treeDark: hexToRgb("#24422a"),
    blossomLight: hexToRgb("#ef5fa8"),
    blossomMid: hexToRgb("#c73881"),
    blossomDark: hexToRgb("#8a2059"),
    towerWall: hexToRgb("#f9fbff"),
    towerDome: hexToRgb("#2163cc"),
    towerDomeHighlight: hexToRgb("#5896f2"),
    towerTrim: hexToRgb("#194b9e"),
    windowGlass: hexToRgb("#21436b"),
    woodLight: hexToRgb("#baa07d"),
    woodMid: hexToRgb("#917756"),
    woodDark: hexToRgb("#634f38"),
    flowerColors: [hexToRgb("#ec4f9a"), hexToRgb("#ff9a76"), hexToRgb("#ffffff")],
    hasSakuraPetals: false,
  },
  sakura: {
    walls: [
      hexToRgb("#efe7da"),
      hexToRgb("#e8dcc8"),
      hexToRgb("#f2ebe0"),
      hexToRgb("#e2d3bf"),
    ],
    wallTrim: hexToRgb("#523a2d"),
    roofLight: hexToRgb("#616e7e"),
    roofMid: hexToRgb("#414c5c"),
    roofDark: hexToRgb("#27303d"),
    roofAccent: hexToRgb("#b9473a"),
    shutter: hexToRgb("#7a4b32"),
    awningA: hexToRgb("#b9473a"),
    awningB: hexToRgb("#f6ebd6"),
    door: hexToRgb("#5a3726"),
    stoneTop: hexToRgb("#d6d2c9"),
    stoneLight: hexToRgb("#b4afa6"),
    stoneMid: hexToRgb("#8c8880"),
    stoneDark: hexToRgb("#615e59"),
    stoneWet: hexToRgb("#43504c"),
    grassLight: hexToRgb("#82b058"),
    grassMid: hexToRgb("#58863d"),
    grassDark: hexToRgb("#395d2b"),
    treeLight: hexToRgb("#ffd4e3"),
    treeMid: hexToRgb("#f296b8"),
    treeDark: hexToRgb("#bd5f86"),
    blossomLight: hexToRgb("#ffe3ed"),
    blossomMid: hexToRgb("#f49dbe"),
    blossomDark: hexToRgb("#c7638c"),
    towerWall: hexToRgb("#f2eadc"),
    towerDome: hexToRgb("#3e4a5c"),
    towerDomeHighlight: hexToRgb("#718096"),
    towerTrim: hexToRgb("#c94635"),
    windowGlass: hexToRgb("#3a322d"),
    woodLight: hexToRgb("#a8734a"),
    woodMid: hexToRgb("#784d2f"),
    woodDark: hexToRgb("#4d301d"),
    flowerColors: [hexToRgb("#ffcadb"), hexToRgb("#f589b1"), hexToRgb("#fff5f8")],
    hasSakuraPetals: true,
  },
};

/* -------------------------------------------------------------------------- */
/* Isometric Island Grid & Layouts                                            */
/* -------------------------------------------------------------------------- */

const GRID_SIZE = 5;
const ISLAND_CX = 240;
const ISLAND_CY = 160;
const TILE_HW = 28;
const TILE_HH = 14;
const BASE_WALL_H = 14;
const STORY_H = 16;

interface IslandLotDef {
  id: number;
  gx: number;
  gy: number;
  cx: number;
  cy: number;
  variant: number; // 0..3 facade color index
  hasDock?: "sw" | "se" | "ne";
  isCourtyardHint?: boolean;
}

// 20 coastal lots forming an organic island with a front-center mini harbor cove at (2,4)
const VALID_MASK: readonly (readonly number[])[] = [
  [0, 1, 1, 1, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [0, 1, 0, 1, 0],
];

function tileToVirtual(gx: number, gy: number): { cx: number; cy: number } {
  const dx = gx - 2;
  const dy = gy - 2;
  return {
    cx: ISLAND_CX + (dx - dy) * TILE_HW,
    cy: ISLAND_CY + (dx + dy) * TILE_HH,
  };
}

const ISLAND_LOTS: readonly IslandLotDef[] = (() => {
  const list: IslandLotDef[] = [];
  let id = 0;
  for (let gy = 0; gy < GRID_SIZE; gy++) {
    for (let gx = 0; gx < GRID_SIZE; gx++) {
      if (!VALID_MASK[gy][gx]) continue;
      const { cx, cy } = tileToVirtual(gx, gy);
      let hasDock: "sw" | "se" | "ne" | undefined;
      if (gx === 1 && gy === 4) hasDock = "sw";
      if (gx === 3 && gy === 4) hasDock = "se";
      if (gx === 4 && gy === 2) hasDock = "ne";
      list.push({
        id,
        gx,
        gy,
        cx,
        cy,
        variant: (gx * 3 + gy * 5 + 1) & 3,
        hasDock,
        isCourtyardHint: gx === 2 && gy === 2,
      });
      id++;
    }
  }
  // Sorted back-to-front by (gx + gy), tie-broken by gx
  list.sort((a, b) => a.gx + a.gy - (b.gx + b.gy) || a.gx - b.gx);
  return list;
})();

const LOT_BY_GRID = new Map<string, IslandLotDef>();
for (const lot of ISLAND_LOTS) {
  LOT_BY_GRID.set(`${lot.gx},${lot.gy}`, lot);
}

// Handcrafted starter layout inspired by Risen Isles frames 00:04-00:14:
// Iconic lighthouse/bell tower/pagoda at (2,1), lush green courtyard at (2,2),
// terraced houses wrapping around the harbor cove, secondary bell tower at (3,2).
const DEFAULT_LEVEL_GRID: Record<string, number> = {
  "1,0": 1,
  "2,0": 2,
  "3,0": 1,
  "0,1": 1,
  "1,1": 2,
  "2,1": 3, // iconic tall peak tower / lighthouse / pagoda
  "3,1": 1,
  "4,1": 1,
  "0,2": 1,
  "1,2": 2,
  "2,2": 0, // lush green central courtyard with fountain & trees
  "3,2": 2,
  "4,2": 1,
  "0,3": 0, // airy coastal terrace overlooking the sea
  "1,3": 1,
  "2,3": 0, // sunny harbor plaza overlooking the cove
  "3,3": 1,
  "4,3": 0, // garden terrace with cypress/sakura
  "1,4": 1, // quay cottage
  "3,4": 1, // boathouse cottage
};

function makeInitialLevels(seed: number): number[] {
  if (seed === 0) {
    return ISLAND_LOTS.map((lot) => DEFAULT_LEVEL_GRID[`${lot.gx},${lot.gy}`] ?? 0);
  }
  // Procedural picturesque island generator preserving a peak tower and courtyard
  const peakIdx = Math.floor(hash2(seed, 7, 19) * 3);
  const peakChoices: readonly string[] = ["2,1", "1,1", "2,2"];
  const peakKey = peakChoices[peakIdx];
  const secondaryKey = peakKey === "2,1" ? "1,3" : "3,1";
  const courtyardKey = peakKey === "2,2" ? "2,3" : "2,2";

  return ISLAND_LOTS.map((lot) => {
    const key = `${lot.gx},${lot.gy}`;
    if (key === peakKey) return 3;
    if (key === courtyardKey) return 0;
    const dist = Math.hypot(lot.gx - 2, lot.gy - 2);
    const r = hash2(lot.gx + seed * 13, lot.gy + seed * 29, 91);
    if (key === secondaryKey) return r > 0.45 ? 2 : 3;
    if (lot.gy === 4) return r > 0.35 ? 1 : 0;
    if (dist <= 1.5) return r > 0.25 ? 2 : 1;
    if (r > 0.72) return 2;
    if (r > 0.28) return 1;
    return 0;
  });
}

/* -------------------------------------------------------------------------- */
/* Simulation State                                                           */
/* -------------------------------------------------------------------------- */

interface SailboatState {
  angle: number;
  speed: number;
  rx: number;
  ry: number;
  phase: number;
  scale: number;
  sailTint: number; // 0 white, 1 warm cream-gold
  trail: Array<{ x: number; y: number; age: number }>;
}

interface GullState {
  angle: number;
  speed: number;
  rx: number;
  ry: number;
  alt: number;
  flapPhase: number;
  cxOffset: number;
  cyOffset: number;
}

interface PuffState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  r: number;
}

interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  color: RGB;
}

interface BuildRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxR: number;
}

interface PetalState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  tone: number;
}

interface VillagerState {
  lotId: number;
  u: number;
  v: number;
  targetU: number;
  targetV: number;
  speed: number;
  shirt: RGB;
  bobPhase: number;
}

interface SeaTownSim {
  time: number;
  levels: number[];
  levelPop: number[]; // 0..1 spring animation on build
  hoveredLotId: number | null;
  boats: SailboatState[];
  gulls: GullState[];
  puffs: PuffState[];
  particles: PopParticle[];
  ripples: BuildRipple[];
  petals: PetalState[];
  villagers: VillagerState[];
  smokeTimer: number;
}

function createInitialSim(layoutSeed: number): SeaTownSim {
  const levels = makeInitialLevels(layoutSeed);
  const levelPop = levels.map(() => 1);

  const boats: SailboatState[] = [
    {
      angle: 2.38,
      speed: 0.145,
      rx: 186,
      ry: 78,
      phase: 0.2,
      scale: 1.05,
      sailTint: 0,
      trail: [],
    },
    {
      angle: -0.52,
      speed: 0.118,
      rx: 204,
      ry: 86,
      phase: 1.8,
      scale: 0.92,
      sailTint: 1,
      trail: [],
    },
    {
      angle: 0.96,
      speed: -0.095,
      rx: 192,
      ry: 92,
      phase: 3.1,
      scale: 0.78,
      sailTint: 0,
      trail: [],
    },
  ];

  // Pre-seed soft boat wakes so initial frame looks alive immediately
  for (const b of boats) {
    for (let k = 1; k <= 8; k++) {
      const a = b.angle - b.speed * k * 0.28;
      b.trail.push({
        x: ISLAND_CX + Math.cos(a) * b.rx,
        y: ISLAND_CY + Math.sin(a) * b.ry,
        age: k * 0.28,
      });
    }
  }

  const gulls: GullState[] = [
    { angle: 0.4, speed: 0.56, rx: 56, ry: 19, alt: 112, flapPhase: 0.1, cxOffset: 6, cyOffset: -14 },
    { angle: 2.1, speed: 0.48, rx: 72, ry: 22, alt: 122, flapPhase: 1.8, cxOffset: -10, cyOffset: -18 },
    { angle: 3.8, speed: 0.62, rx: 46, ry: 16, alt: 102, flapPhase: 3.0, cxOffset: 20, cyOffset: -10 },
    { angle: 5.0, speed: 0.44, rx: 86, ry: 24, alt: 116, flapPhase: 4.5, cxOffset: -6, cyOffset: -12 },
    { angle: 1.3, speed: 0.52, rx: 64, ry: 20, alt: 126, flapPhase: 2.4, cxOffset: 28, cyOffset: -18 },
  ];

  const petals: PetalState[] = [];
  for (let i = 0; i < 28; i++) {
    petals.push({
      x: hash2(i, 3, 41) * VIRTUAL_W,
      y: hash2(i, 9, 43) * VIRTUAL_H,
      vx: -14 - hash2(i, 12, 47) * 14,
      vy: 9 + hash2(i, 17, 53) * 10,
      phase: hash2(i, 21, 59) * Math.PI * 2,
      tone: i % 3,
    });
  }

  const shirtPalette: readonly RGB[] = [
    hexToRgb("#d94f47"),
    hexToRgb("#2d6ec4"),
    hexToRgb("#f2b84b"),
    hexToRgb("#e87aa4"),
    hexToRgb("#f5f5f5"),
  ];
  const courtyardLot = LOT_BY_GRID.get("2,2") ?? ISLAND_LOTS[0];
  const plazaLot = LOT_BY_GRID.get("2,3") ?? ISLAND_LOTS[0];
  const villagers: VillagerState[] = [
    { lotId: courtyardLot.id, u: -0.2, v: 0.25, targetU: 0.3, targetV: 0.2, speed: 0.28, shirt: shirtPalette[0], bobPhase: 0.2 },
    { lotId: plazaLot.id, u: 0.1, v: -0.1, targetU: -0.25, targetV: 0.2, speed: 0.24, shirt: shirtPalette[1], bobPhase: 1.4 },
    { lotId: plazaLot.id, u: -0.15, v: 0.2, targetU: 0.28, targetV: 0.05, speed: 0.22, shirt: shirtPalette[2], bobPhase: 2.7 },
    { lotId: courtyardLot.id, u: 0.2, v: -0.2, targetU: -0.2, targetV: -0.1, speed: 0.26, shirt: shirtPalette[3], bobPhase: 4.1 },
  ];

  // Seed initial puffs so chimney smoke shows up on frame 0
  const puffs: PuffState[] = [];
  const puffSeedLot = LOT_BY_GRID.get("1,1");
  if (puffSeedLot) {
    for (let k = 0; k < 4; k++) {
      puffs.push({
        x: puffSeedLot.cx + 8 - k * 4.5,
        y: puffSeedLot.cy - 44 - k * 6.5,
        vx: -8,
        vy: -11,
        age: k * 0.65,
        maxAge: 2.8,
        r: 1.8 + k * 0.6,
      });
    }
  }

  return {
    time: 0,
    levels,
    levelPop,
    hoveredLotId: null,
    boats,
    gulls,
    puffs,
    particles: [],
    ripples: [],
    petals,
    villagers,
    smokeTimer: 0,
  };
}

function stepSimulation(sim: SeaTownSim, dt: number): void {
  sim.time += dt;

  // Build pop springs
  for (let i = 0; i < sim.levelPop.length; i++) {
    if (sim.levelPop[i] < 1) {
      sim.levelPop[i] = Math.min(1, sim.levelPop[i] + dt * 5.2);
    }
  }

  // Sailboats gliding smoothly around the island
  for (const b of sim.boats) {
    b.angle += b.speed * dt;
    b.phase += dt * 2.1;
    const x = ISLAND_CX + Math.cos(b.angle) * b.rx;
    const y = ISLAND_CY + Math.sin(b.angle) * b.ry;
    const last = b.trail[0];
    if (!last || Math.hypot(x - last.x, y - last.y) > 4.2) {
      b.trail.unshift({ x, y, age: 0 });
      if (b.trail.length > 14) b.trail.pop();
    }
    for (let i = b.trail.length - 1; i >= 0; i--) {
      b.trail[i].age += dt;
      if (b.trail[i].age > 3.2) b.trail.splice(i, 1);
    }
  }

  // Seagulls circling above the lighthouse
  for (const g of sim.gulls) {
    g.angle += g.speed * dt;
    g.flapPhase += dt * (4.2 + (g.alt % 7) * 0.25);
  }

  // Chimney smoke puffs from level-2 houses
  sim.smokeTimer += dt;
  if (sim.smokeTimer > 0.55) {
    sim.smokeTimer = 0;
    for (const lot of ISLAND_LOTS) {
      const idx = ISLAND_LOTS.indexOf(lot);
      if (sim.levels[idx] === 2 && (lot.gx + lot.gy) % 3 === 2) {
        sim.puffs.push({
          x: lot.cx + 7,
          y: lot.cy - STORY_H * 2 - 12,
          vx: -7 - hash2(lot.gx, Math.floor(sim.time * 10), 17) * 4,
          vy: -10 - hash2(lot.gy, Math.floor(sim.time * 10), 23) * 3,
          age: 0,
          maxAge: 2.9,
          r: 1.5,
        });
      }
    }
    if (sim.puffs.length > 26) sim.puffs.splice(0, sim.puffs.length - 26);
  }
  for (let i = sim.puffs.length - 1; i >= 0; i--) {
    const p = sim.puffs[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += dt * 1.1;
    if (p.age >= p.maxAge) sim.puffs.splice(i, 1);
  }

  // Build particles
  for (let i = sim.particles.length - 1; i >= 0; i--) {
    const pt = sim.particles[i];
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 42 * dt;
    if (pt.age >= pt.maxAge) sim.particles.splice(i, 1);
  }

  // Water ripples from builds
  for (let i = sim.ripples.length - 1; i >= 0; i--) {
    const r = sim.ripples[i];
    r.age += dt;
    if (r.age >= r.maxAge) sim.ripples.splice(i, 1);
  }

  // Sakura drifting petals
  for (const pt of sim.petals) {
    pt.phase += dt * 2.8;
    pt.x += (pt.vx + fastSin(pt.phase) * 9) * dt;
    pt.y += (pt.vy + fastSin(pt.phase * 0.7) * 3) * dt;
    if (pt.x < -8) pt.x = VIRTUAL_W + 6;
    if (pt.y > VIRTUAL_H + 8) {
      pt.y = -6;
      pt.x = hash2(Math.floor(sim.time * 20), Math.floor(pt.phase * 10), 101) * VIRTUAL_W;
    }
  }

  // Villagers strolling gently on level-0 plazas/courtyards
  for (const v of sim.villagers) {
    v.bobPhase += dt * 7.0;
    const dx = v.targetU - v.u;
    const dy = v.targetV - v.v;
    const d = Math.hypot(dx, dy);
    if (d < 0.04) {
      v.targetU = (hash2(v.lotId, Math.floor(sim.time * 3 + v.bobPhase), 131) - 0.5) * 0.7;
      v.targetV = (hash2(v.lotId, Math.floor(sim.time * 5 + v.bobPhase), 137) - 0.5) * 0.7;
    } else {
      v.u += (dx / d) * v.speed * dt;
      v.v += (dy / d) * v.speed * dt;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Fast Pixel Surface Rasterizer                                              */
/* -------------------------------------------------------------------------- */

interface PixelSurface {
  w: number;
  h: number;
  sx: number; // w / VIRTUAL_W
  sy: number; // h / VIRTUAL_H
  data: Uint8ClampedArray;
}

function setPx(surf: PixelSurface, x: number, y: number, r: number, g: number, b: number): void {
  if (x < 0 || x >= surf.w || y < 0 || y >= surf.h) return;
  const idx = (y * surf.w + x) << 2;
  surf.data[idx] = r;
  surf.data[idx + 1] = g;
  surf.data[idx + 2] = b;
  surf.data[idx + 3] = 255;
}

function blendPx(
  surf: PixelSurface,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a: number,
): void {
  if (x < 0 || x >= surf.w || y < 0 || y >= surf.h || a <= 0) return;
  const idx = (y * surf.w + x) << 2;
  const inv = 1 - a;
  surf.data[idx] = Math.round(surf.data[idx] * inv + r * a);
  surf.data[idx + 1] = Math.round(surf.data[idx + 1] * inv + g * a);
  surf.data[idx + 2] = Math.round(surf.data[idx + 2] * inv + b * a);
  surf.data[idx + 3] = 255;
}

function addPx(
  surf: PixelSurface,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a: number,
): void {
  if (x < 0 || x >= surf.w || y < 0 || y >= surf.h || a <= 0) return;
  const idx = (y * surf.w + x) << 2;
  surf.data[idx] = Math.min(255, surf.data[idx] + Math.round(r * a));
  surf.data[idx + 1] = Math.min(255, surf.data[idx + 1] + Math.round(g * a));
  surf.data[idx + 2] = Math.min(255, surf.data[idx + 2] + Math.round(b * a));
}

function fillRectV(
  surf: PixelSurface,
  vx: number,
  vy: number,
  vw: number,
  vh: number,
  color: RGB,
  alpha = 1,
): void {
  const x0 = Math.max(0, Math.floor(vx * surf.sx));
  const x1 = Math.min(surf.w - 1, Math.ceil((vx + vw) * surf.sx) - 1);
  const y0 = Math.max(0, Math.floor(vy * surf.sy));
  const y1 = Math.min(surf.h - 1, Math.ceil((vy + vh) * surf.sy) - 1);
  if (alpha >= 0.99) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(surf, x, y, color[0], color[1], color[2]);
    }
  } else {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) blendPx(surf, x, y, color[0], color[1], color[2], alpha);
    }
  }
}

function drawLineV(
  surf: PixelSurface,
  x0v: number,
  y0v: number,
  x1v: number,
  y1v: number,
  color: RGB,
  alpha = 1,
): void {
  let x0 = Math.round(x0v * surf.sx);
  let y0 = Math.round(y0v * surf.sy);
  const x1 = Math.round(x1v * surf.sx);
  const y1 = Math.round(y1v * surf.sy);
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    if (alpha >= 0.99) setPx(surf, x0, y0, color[0], color[1], color[2]);
    else blendPx(surf, x0, y0, color[0], color[1], color[2], alpha);
    if (x0 === x1 && y0 === y1) break;
    const e2 = err << 1;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
}

function fillEllipseV(
  surf: PixelSurface,
  cxv: number,
  cyv: number,
  rxv: number,
  ryv: number,
  color: RGB,
  alpha = 1,
): void {
  const cx = cxv * surf.sx;
  const cy = cyv * surf.sy;
  const rx = Math.max(0.6, rxv * surf.sx);
  const ry = Math.max(0.6, ryv * surf.sy);
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(surf.w - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(surf.h - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    const dy = (y + 0.5 - cy) / ry;
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / rx;
      if (dx * dx + dy * dy <= 1) {
        if (alpha >= 0.99) setPx(surf, x, y, color[0], color[1], color[2]);
        else blendPx(surf, x, y, color[0], color[1], color[2], alpha);
      }
    }
  }
}

function fillPolyV(
  surf: PixelSurface,
  pts: readonly (readonly [number, number])[],
  colorFn: (x: number, y: number, vx: number, vy: number) => RGB,
  alpha = 1,
): void {
  let minY = Infinity;
  let maxY = -Infinity;
  const n = pts.length;
  const spx = new Float32Array(n);
  const spy = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    spx[i] = pts[i][0] * surf.sx;
    spy[i] = pts[i][1] * surf.sy;
    if (spy[i] < minY) minY = spy[i];
    if (spy[i] > maxY) maxY = spy[i];
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(surf.h - 1, Math.ceil(maxY));
  const nodes: number[] = [];

  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5;
    nodes.length = 0;
    let j = n - 1;
    for (let i = 0; i < n; i++) {
      const yi = spy[i];
      const yj = spy[j];
      if ((yi < py && yj >= py) || (yj < py && yi >= py)) {
        nodes.push(spx[i] + ((py - yi) / (yj - yi)) * (spx[j] - spx[i]));
      }
      j = i;
    }
    nodes.sort((a, b) => a - b);
    const vy = py / surf.sy;
    for (let k = 0; k < nodes.length - 1; k += 2) {
      const xa = Math.max(0, Math.floor(nodes[k]));
      const xb = Math.min(surf.w - 1, Math.ceil(nodes[k + 1]) - 1);
      for (let x = xa; x <= xb; x++) {
        const c = colorFn(x, y, (x + 0.5) / surf.sx, vy);
        if (alpha >= 0.99) setPx(surf, x, y, c[0], c[1], c[2]);
        else blendPx(surf, x, y, c[0], c[1], c[2], alpha);
      }
    }
  }
}

function drawGlowHaloV(
  surf: PixelSurface,
  cxv: number,
  cyv: number,
  rv: number,
  color: RGB,
  strength: number,
): void {
  if (strength <= 0.01) return;
  const cx = cxv * surf.sx;
  const cy = cyv * surf.sy;
  const r = Math.max(1.5, rv * surf.sx);
  const x0 = Math.max(0, Math.floor(cx - r));
  const x1 = Math.min(surf.w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r));
  const y1 = Math.min(surf.h - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) {
    const dy = (y + 0.5 - cy) / r;
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const falloff = (1 - d2) * (1 - d2);
      const q = falloff * strength;
      if (q > bayerAt(x, y) * 0.22) {
        addPx(surf, x, y, color[0], color[1], color[2], q);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Layer 1: Static Ocean & Submerged Reef Shelf Bake                          */
/* -------------------------------------------------------------------------- */

interface StaticSeaScene {
  w: number;
  h: number;
  base: Uint8ClampedArray;
  shallowDepth: Float32Array; // 0 = deep ocean, 1 = right against seawall
  shoreDist: Float32Array; // approximate virtual distance to island stone base
  sunGlint: Float32Array; // weight 0..1 for diagonal sun sparkle swath
}

interface ReefBoulder {
  x: number;
  y: number;
  rx: number;
  ry: number;
  tone: number;
  hasGrass: boolean;
}

const REEF_BOULDERS: readonly ReefBoulder[] = [
  { x: 112, y: 174, rx: 32, ry: 18, tone: 0.72, hasGrass: true },
  { x: 148, y: 204, rx: 36, ry: 20, tone: 0.85, hasGrass: true },
  { x: 196, y: 224, rx: 32, ry: 18, tone: 0.8, hasGrass: false },
  { x: 242, y: 232, rx: 34, ry: 17, tone: 0.9, hasGrass: false },
  { x: 288, y: 222, rx: 32, ry: 18, tone: 0.85, hasGrass: true },
  { x: 334, y: 202, rx: 34, ry: 19, tone: 0.78, hasGrass: true },
  { x: 372, y: 170, rx: 30, ry: 17, tone: 0.72, hasGrass: true },
  { x: 364, y: 122, rx: 28, ry: 15, tone: 0.62, hasGrass: false },
  { x: 124, y: 126, rx: 28, ry: 15, tone: 0.64, hasGrass: true },
  { x: 240, y: 92, rx: 34, ry: 16, tone: 0.55, hasGrass: false },
  { x: 166, y: 234, rx: 24, ry: 13, tone: 0.55, hasGrass: true },
  { x: 318, y: 230, rx: 26, ry: 13, tone: 0.6, hasGrass: true },
  { x: 96, y: 152, rx: 22, ry: 13, tone: 0.45, hasGrass: true },
  { x: 388, y: 148, rx: 22, ry: 13, tone: 0.48, hasGrass: true },
];

function distToIsoIsland(vx: number, vy: number): number {
  // Smooth distance to the cluster of 20 island lot bases (plus drop wall height)
  let minD = 9999;
  for (let i = 0; i < ISLAND_LOTS.length; i++) {
    const lot = ISLAND_LOTS[i];
    const dx = Math.abs(vx - lot.cx);
    const dy = Math.abs(vy - (lot.cy + BASE_WALL_H * 0.55));
    // Diamond L1 distance converted to approximate virtual pixels
    const d = (dx / (TILE_HW + 2) + dy / (TILE_HH + 4)) - 1.0;
    const approxPx = d * 22;
    if (approxPx < minD) minD = approxPx;
  }
  return minD;
}

function bakeStaticSeaScene(
  w: number,
  h: number,
  timeOfDay: PixelSeaTownTime,
): StaticSeaScene {
  const pal = TIME_PALETTES[timeOfDay];
  const base = new Uint8ClampedArray(w * h * 4);
  const shallowDepth = new Float32Array(w * h);
  const shoreDist = new Float32Array(w * h);
  const sunGlint = new Float32Array(w * h);

  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;

  for (let y = 0; y < h; y++) {
    const vy = (y + 0.5) / sy;
    const ny = vy / VIRTUAL_H;
    // Perspective wave-band frequency gets tighter toward top horizon
    const waveBand = fastSin(vy * 0.42 + ny * 6) * 0.5 + 0.5;
    for (let x = 0; x < w; x++) {
      const vx = (x + 0.5) / sx;
      const nx = vx / VIRTUAL_W;
      const pIdx = y * w + x;
      const dIdx = pIdx << 2;

      // Subtle organic ocean swell noise
      const swell = fbm(vx * 0.85, vy * 1.9, 32, 3, 17);
      const deepGrad = clamp(
        (1 - ny) * 0.52 + (pal.sunDirX > 0 ? nx * 0.24 : (1 - nx) * 0.24) + (swell - 0.5) * 0.26 + (waveBand - 0.5) * 0.08,
        0,
        1,
      );
      let c = ditherPick(deepGrad, x, y, pal.oceanDeep);

      // Compute organic reef shallow distance blended with a smooth lagoon ellipse
      const rawDist = distToIsoIsland(vx, vy);
      const ovalDx = (vx - ISLAND_CX) / 148;
      const ovalDy = (vy - (ISLAND_CY + 14)) / 78;
      const ovalDist = (Math.sqrt(ovalDx * ovalDx + ovalDy * ovalDy) - 0.88) * 90;
      const blendedDist = lerp(rawDist, ovalDist, 0.36);
      const reefWarp = (fbm(vx + 12, vy * 1.4, 24, 3, 53) - 0.5) * 18;
      const dReef = blendedDist + reefWarp * 0.45;
      shoreDist[pIdx] = rawDist;

      // Broad turquoise shallow shelf extending ~58px around the rock island
      const shallow = 1 - smoothstep(0, 62, dReef);
      shallowDepth[pIdx] = shallow;

      if (shallow > 0.01) {
        const shelfGrad = clamp(shallow * 1.1 + (swell - 0.5) * 0.2, 0, 1);
        const shallowCol = ditherPick(shelfGrad, x, y, pal.oceanShallow);
        // Subtle submerged limestone boulder contours beneath the clear water
        let rockBoost = 0;
        let grassHit = 0;
        for (let bi = 0; bi < REEF_BOULDERS.length; bi++) {
          const b = REEF_BOULDERS[bi];
          const bdx = (vx - b.x) / b.rx;
          const bdy = (vy - b.y) / b.ry;
          const bd = bdx * bdx + bdy * bdy;
          if (bd < 1.0) {
            const hRock = (1 - bd) * b.tone;
            if (hRock > rockBoost) rockBoost = hRock;
            if (b.hasGrass && bd > 0.35 && bd < 0.92) {
              const gN = fbm(vx * 2.2, vy * 2.2, 10, 2, 71 + bi);
              if (gN > 0.56) grassHit = Math.max(grassHit, (gN - 0.56) * 1.6);
            }
          }
        }
        let waterRgb = mixRgb(c, shallowCol, Math.pow(shallow, 0.72));
        if (rockBoost > 0.02) {
          const rockCol = mixRgb(pal.reefRockDark, pal.reefRockLight, clamp(rockBoost * 1.25, 0, 1));
          waterRgb = mixRgb(waterRgb, rockCol, clamp(rockBoost * 0.58 * shallow, 0, 0.62));
        }
        if (grassHit > 0.02) {
          waterRgb = mixRgb(waterRgb, pal.seagrass, clamp(grassHit * 0.52 * shallow, 0, 0.5));
        }
        c = waterRgb;
      }

      // Soft sun-path glitter weight (diagonal sparkling ocean band like Risen Isles!)
      const spx = (nx - pal.sunPathX) / pal.sunPathSpread;
      const spy = (ny - pal.sunPathY) / 0.56;
      const gDist = spx * spx * 1.15 + spy * spy * 0.78;
      sunGlint[pIdx] = clamp(1 - gDist, 0, 1);

      base[dIdx] = c[0];
      base[dIdx + 1] = c[1];
      base[dIdx + 2] = c[2];
      base[dIdx + 3] = 255;
    }
  }

  return { w, h, base, shallowDepth, shoreDist, sunGlint };
}

/* -------------------------------------------------------------------------- */
/* Dynamic Water Pass (Caustics, Shore Foam, Wave Glints, Reflections)        */
/* -------------------------------------------------------------------------- */

function renderDynamicWater(
  surf: PixelSurface,
  baked: StaticSeaScene,
  pal: TimePalette,
  t: number,
): void {
  const { w, h, shallowDepth, shoreDist, sunGlint } = baked;
  const data = surf.data;
  const caust = pal.causticColor;
  const foam = pal.foamColor;
  const waveHi = pal.waveHighlight;
  const spark = pal.sparkleColor;
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;

  for (let y = 0; y < h; y++) {
    const vy = (y + 0.5) / sy;
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const vx = (x + 0.5) / sx;
      const pIdx = rowOff + x;
      const dIdx = pIdx << 2;
      const sd = shallowDepth[pIdx];

      // 1. Silky short broken horizontal sea-wave crests (no long parallel lines)
      const rippleWave = fastSin(vy * 0.52 + fastSin(vx * 0.055 + t * 0.65) * 1.4 - t * 0.85);
      const rippleEnv = fastSin(vx * 0.068 + vy * 0.09 + t * 0.35) * fastSin(vx * 0.031 - vy * 0.07);
      if (rippleWave > 0.86 && rippleEnv > 0.36 && sd < 0.62) {
        const wAmt = ((rippleWave - 0.86) / 0.14) * 0.28 * (1 - sd * 0.6);
        data[dIdx] = Math.min(255, data[dIdx] + Math.round((waveHi[0] - data[dIdx]) * wAmt));
        data[dIdx + 1] = Math.min(255, data[dIdx + 1] + Math.round((waveHi[1] - data[dIdx + 1]) * wAmt));
        data[dIdx + 2] = Math.min(255, data[dIdx + 2] + Math.round((waveHi[2] - data[dIdx + 2]) * wAmt));
      }

      // 2. Luminous emerald reef caustic web strictly inside shallow turquoise shelf
      if (sd > 0.1) {
        const c1 = fastSin(vx * 0.25 + fastSin(vy * 0.16 + t * 1.2) * 1.6 + t * 0.85);
        const c2 = fastSin(vy * 0.31 - fastSin(vx * 0.15 - t * 1.0) * 1.4 - t * 0.65);
        const net = 1 - Math.abs(c1 + c2) * 0.5;
        if (net > 0.8) {
          const innerFade = smoothstep(0.1, 0.55, sd);
          const boost = ((net - 0.8) / 0.2) * pal.causticStrength * innerFade;
          data[dIdx] = Math.min(255, data[dIdx] + Math.round(caust[0] * boost));
          data[dIdx + 1] = Math.min(255, data[dIdx + 1] + Math.round(caust[1] * boost));
          data[dIdx + 2] = Math.min(255, data[dIdx + 2] + Math.round(caust[2] * boost));
        }

        // 3. Lapping seafoam hugging the limestone seawall
        const rd = shoreDist[pIdx];
        const lap = fastSin(vx * 0.26 + vy * 0.18 + t * 2.2) * 1.8;
        if (rd > -4 && rd < 5.0 + lap) {
          const band = 1 - Math.abs(rd - (1.6 + lap * 0.5)) / 3.4;
          if (band > 0.28) {
            const fAmt = clamp(band * 0.68, 0, 0.68);
            data[dIdx] = Math.round(data[dIdx] * (1 - fAmt) + foam[0] * fAmt);
            data[dIdx + 1] = Math.round(data[dIdx + 1] * (1 - fAmt) + foam[1] * fAmt);
            data[dIdx + 2] = Math.round(data[dIdx + 2] * (1 - fAmt) + foam[2] * fAmt);
          }
        }
      }

      // 4. Delicate wave-clustered sunlit specular sparkles (organic, crisp 1px glints)
      const gw = sunGlint[pIdx];
      if (gw > 0.14) {
        const waveMask = fastSin(vy * 0.34 + vx * 0.05 + t * 0.9) * 0.5 + 0.5;
        if (waveMask > 0.38) {
          const cell = hash2(x, y, 211);
          const threshold = 0.994 - gw * gw * 0.016 * waveMask;
          if (cell > threshold) {
            const twinkle = fastSin(t * (3.0 + (cell * 19) % 3) + cell * 64);
            if (twinkle > 0.1) {
              const sAmt = pal.sparkleAlpha * gw * (0.5 + twinkle * 0.5);
              data[dIdx] = Math.min(255, data[dIdx] + Math.round((spark[0] - data[dIdx]) * sAmt));
              data[dIdx + 1] = Math.min(255, data[dIdx + 1] + Math.round((spark[1] - data[dIdx + 1]) * sAmt));
              data[dIdx + 2] = Math.min(255, data[dIdx + 2] + Math.round((spark[2] - data[dIdx + 2]) * sAmt));
              // Rare delicate 4-point cross glint on the brightest sparkles
              if (cell > 0.9968 && twinkle > 0.62 && x > 0 && x < w - 1 && y > 0 && y < h - 1) {
                const cA = sAmt * 0.65;
                for (const off of [-1, 1, -w, w]) {
                  const nIdx = (pIdx + off) << 2;
                  data[nIdx] = Math.min(255, data[nIdx] + Math.round((spark[0] - data[nIdx]) * cA));
                  data[nIdx + 1] = Math.min(255, data[nIdx + 1] + Math.round((spark[1] - data[nIdx + 1]) * cA));
                  data[nIdx + 2] = Math.min(255, data[nIdx + 2] + Math.round((spark[2] - data[nIdx + 2]) * cA));
                }
              }
            }
          }
        }
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Isometric Building & Island Primitives                                     */
/* -------------------------------------------------------------------------- */

function shadeFace(color: RGB, light: number, pal: TimePalette): RGB {
  const lit = shadeRgb(color, light);
  return pal.tintAlpha > 0 ? tintRgb(lit, pal.tintColor, pal.tintAlpha * 0.65) : lit;
}

function drawIsoTopDiamond(
  surf: PixelSurface,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  colorFn: (x: number, y: number, vx: number, vy: number) => RGB,
): void {
  fillPolyV(
    surf,
    [
      [cx, cy - hh],
      [cx + hw, cy],
      [cx, cy + hh],
      [cx - hw, cy],
    ],
    colorFn,
  );
}

function drawIsoLeftFace(
  surf: PixelSurface,
  cx: number,
  cyTop: number,
  hw: number,
  hh: number,
  height: number,
  colorFn: (x: number, y: number, vx: number, vy: number) => RGB,
): void {
  fillPolyV(
    surf,
    [
      [cx - hw, cyTop],
      [cx, cyTop + hh],
      [cx, cyTop + hh + height],
      [cx - hw, cyTop + height],
    ],
    colorFn,
  );
}

function drawIsoRightFace(
  surf: PixelSurface,
  cx: number,
  cyTop: number,
  hw: number,
  hh: number,
  height: number,
  colorFn: (x: number, y: number, vx: number, vy: number) => RGB,
): void {
  fillPolyV(
    surf,
    [
      [cx, cyTop + hh],
      [cx + hw, cyTop],
      [cx + hw, cyTop + height],
      [cx, cyTop + hh + height],
    ],
    colorFn,
  );
}

function drawStoneFoundation(
  surf: PixelSurface,
  lot: IslandLotDef,
  sp: StylePalette,
  tp: TimePalette,
): void {
  const { cx, cy } = lot;
  const hw = TILE_HW;
  const hh = TILE_HH;
  const leftLight = tp.leftLight;
  const rightLight = tp.rightLight;

  // Waterline ambient contact shadow under the seawall
  fillPolyV(
    surf,
    [
      [cx - hw - 1, cy + BASE_WALL_H],
      [cx, cy + hh + BASE_WALL_H + 1],
      [cx + hw + 1, cy + BASE_WALL_H],
      [cx, cy + hh + BASE_WALL_H + 6],
    ],
    () => tp.shadowTint,
    tp.shadowAlpha * 0.65,
  );

  // Left masonry wall with ashlar stone blocks & wet waterline course
  drawIsoLeftFace(surf, cx, cy, hw, hh, BASE_WALL_H, (px, _py, vx, vy) => {
    const u = clamp((vx - (cx - hw)) / hw, 0, 1);
    const topY = cy + u * hh;
    const dy = vy - topY;
    if (dy > BASE_WALL_H - 3.6) return shadeFace(sp.stoneWet, leftLight * 0.85, tp);
    const row = Math.floor(dy / 4.2);
    const mortarH = dy % 4.2 < 0.7;
    const mortarV = ((vx + (row & 1) * 5) % 9) < 0.75;
    if (mortarH || mortarV) return shadeFace(sp.stoneDark, leftLight, tp);
    const tone = hash2(Math.floor(px / 2), row + lot.id, 13);
    const base = tone > 0.62 ? sp.stoneLight : tone > 0.25 ? sp.stoneMid : sp.stoneDark;
    return shadeFace(base, leftLight, tp);
  });

  // Right masonry wall
  drawIsoRightFace(surf, cx, cy, hw, hh, BASE_WALL_H, (px, _py, vx, vy) => {
    const u = clamp((vx - cx) / hw, 0, 1);
    const topY = cy + (1 - u) * hh;
    const dy = vy - topY;
    if (dy > BASE_WALL_H - 3.6) return shadeFace(sp.stoneWet, rightLight * 0.85, tp);
    const row = Math.floor(dy / 4.2);
    const mortarH = dy % 4.2 < 0.7;
    const mortarV = ((vx + (row & 1) * 4) % 9) < 0.75;
    if (mortarH || mortarV) return shadeFace(sp.stoneDark, rightLight, tp);
    const tone = hash2(Math.floor(px / 2), row + lot.id * 3, 29);
    const base = tone > 0.58 ? sp.stoneLight : tone > 0.24 ? sp.stoneMid : sp.stoneDark;
    return shadeFace(base, rightLight, tp);
  });

  // Paved stone top surface
  drawIsoTopDiamond(surf, cx, cy, hw, hh, (_px, _py, vx, vy) => {
    const grain = hash2(Math.floor(vx * 0.7), Math.floor(vy * 0.7), 37 + lot.id);
    const c = grain > 0.7 ? sp.stoneTop : grain > 0.2 ? sp.stoneLight : sp.stoneMid;
    return shadeFace(c, tp.topLight, tp);
  });

  // Crisp stone lip highlight along front edges
  drawLineV(surf, cx - hw, cy, cx, cy + hh, shadeFace(sp.stoneTop, tp.topLight * 1.06, tp), 0.85);
  drawLineV(surf, cx, cy + hh, cx + hw, cy, shadeFace(sp.stoneTop, tp.topLight * 1.02, tp), 0.85);
}

function drawPier(
  surf: PixelSurface,
  lot: IslandLotDef,
  dir: "sw" | "se" | "ne",
  sp: StylePalette,
  tp: TimePalette,
  t: number,
  styleTheme: PixelSeaTownStyle,
): void {
  const bob = Math.sin(t * 2.1 + lot.id) * 0.6;
  let ox = 0;
  let oy = 0;
  let dx = 0;
  let dy = 0;
  if (dir === "se") {
    ox = lot.cx + 10;
    oy = lot.cy + 16;
    dx = 18;
    dy = 9;
  } else if (dir === "sw") {
    ox = lot.cx - 10;
    oy = lot.cy + 16;
    dx = -18;
    dy = 9;
  } else {
    ox = lot.cx + 22;
    oy = lot.cy + 2;
    dx = 18;
    dy = -9;
  }

  // Pilings dropping into water
  const posts: readonly [number, number][] = [
    [ox + dx * 0.45, oy + dy * 0.45],
    [ox + dx, oy + dy],
  ];
  for (const [px, py] of posts) {
    fillRectV(surf, px - 1.5, py + 1, 3, 12, shadeFace(sp.woodDark, tp.topLight, tp));
    fillEllipseV(surf, px, py + 13, 3.2, 1.5, tp.foamColor, 0.35);
  }

  // Wooden deck planks (perpendicular half-width vector depends on pier direction!)
  const pwx = dir === "sw" ? 4.5 : -4.5;
  const pwy = 2.25;
  const plankPts: readonly (readonly [number, number])[] = [
    [ox - pwx, oy - pwy],
    [ox + pwx, oy + pwy],
    [ox + dx + pwx, oy + dy + pwy],
    [ox + dx - pwx, oy + dy - pwy],
  ];
  fillPolyV(surf, plankPts, (_px, _py, vx, vy) => {
    const seam = dir === "sw"
      ? Math.abs((vx - vy * 1.4) % 3.2) < 0.6
      : Math.abs((vx + vy * 1.4) % 3.2) < 0.6;
    return shadeFace(seam ? sp.woodDark : sp.woodLight, tp.topLight, tp);
  });
  // Subtle deck edge rim highlight
  drawLineV(surf, ox - pwx, oy - pwy, ox + dx - pwx, oy + dy - pwy, shadeFace(sp.woodDark, tp.leftLight, tp), 0.7);
  drawLineV(surf, ox + pwx, oy + pwy, ox + dx + pwx, oy + dy + pwy, shadeFace(sp.woodDark, tp.rightLight, tp), 0.7);

  // Harbor lantern post on the front piers
  if (dir === "se" || dir === "sw") {
    const lx = ox + dx * 0.85;
    const ly = oy + dy * 0.85;
    fillRectV(surf, lx - 0.8, ly - 11, 1.6, 11, shadeFace(sp.woodDark, 0.9, tp));
    const core = tp.lanternGlow > 0.25 ? tp.lanternCore : hexToRgb("#e8dfc8");
    fillRectV(surf, lx - 1.4, ly - 12.5, 2.8, 2.6, core);
    if (tp.lanternGlow > 0.2) {
      drawGlowHaloV(surf, lx, ly - 11, 10, tp.lanternHalo, tp.lanternGlow * 0.65);
      // Warm shimmer reflection on water below
      const rx = lx;
      const ry = ly + 11;
      for (let i = 0; i < 6; i++) {
        const wy = ry + i * 2.2;
        const wx = rx + Math.sin(t * 3.4 + i * 1.7) * (1.2 + i * 0.3);
        blendPx(
          surf,
          Math.round(wx * surf.sx),
          Math.round(wy * surf.sy),
          tp.lanternHalo[0],
          tp.lanternHalo[1],
          tp.lanternHalo[2],
          tp.lanternGlow * (0.48 - i * 0.065),
        );
      }
    }
  }

  // Cute wooden rowboat bobbing beside the front piers in open shallow water
  if (dir === "se" || dir === "sw") {
    const bx = ox + dx + (dir === "se" ? 16 : -16);
    const by = oy + dy + 5 + bob;
    const hull = styleTheme === "sakura" ? hexToRgb("#6e442c") : dir === "se" ? hexToRgb("#8a5d3b") : hexToRgb("#f2ede2");
    const trim = styleTheme === "cyclades" ? hexToRgb("#2163cc") : styleTheme === "sakura" ? hexToRgb("#b9473a") : hexToRgb("#4d7a5b");
    fillEllipseV(surf, bx, by + 2.8, 8.2, 3.2, tp.shadowTint, tp.shadowAlpha * 0.6);
    fillEllipseV(surf, bx, by, 7.6, 3.1, shadeFace(hull, tp.topLight, tp));
    fillEllipseV(surf, bx, by - 0.6, 5.4, 1.9, shadeFace(sp.woodDark, tp.topLight, tp));
    drawLineV(surf, bx - 4, by - 0.5, bx + 4, by - 0.5, shadeFace(trim, tp.topLight, tp));
    // Oar seats
    drawLineV(surf, bx - 2.2, by - 1.6, bx - 2.2, by + 0.5, shadeFace(sp.woodLight, tp.topLight, tp));
    drawLineV(surf, bx + 2.0, by - 1.6, bx + 2.0, by + 0.5, shadeFace(sp.woodLight, tp.topLight, tp));
  }
}

function drawCypressTree(
  surf: PixelSurface,
  vx: number,
  vy: number,
  h: number,
  sp: StylePalette,
  tp: TimePalette,
): void {
  fillEllipseV(surf, vx + tp.sunDirX * 1.5, vy + 1, 3.6, 1.8, tp.shadowTint, tp.shadowAlpha * 0.55);
  fillRectV(surf, vx - 0.9, vy - 3, 1.8, 4, shadeFace(sp.woodDark, 0.9, tp));
  for (let i = 0; i < 6; i++) {
    const f = i / 5;
    const rx = (1 - f * 0.72) * 3.8 + 0.7;
    const ry = h * 0.16;
    const cy = vy - 4 - f * h;
    fillEllipseV(surf, vx, cy, rx, ry, shadeFace(sp.treeDark, tp.leftLight * 0.9, tp));
    fillEllipseV(surf, vx + tp.sunDirX * 0.7, cy - 0.5, rx * 0.75, ry * 0.8, shadeFace(sp.treeMid, tp.topLight, tp));
    if (i >= 2) {
      fillEllipseV(surf, vx + tp.sunDirX * 1.0, cy - 0.8, rx * 0.45, ry * 0.55, shadeFace(sp.treeLight, tp.topLight, tp));
    }
  }
}

function drawBlossomTree(
  surf: PixelSurface,
  vx: number,
  vy: number,
  scale: number,
  sp: StylePalette,
  tp: TimePalette,
): void {
  fillEllipseV(surf, vx + tp.sunDirX * 2, vy + 1.5, 7 * scale, 3 * scale, tp.shadowTint, tp.shadowAlpha * 0.5);
  fillRectV(surf, vx - 1.3 * scale, vy - 8 * scale, 2.6 * scale, 9 * scale, shadeFace(sp.woodDark, tp.leftLight, tp));
  drawLineV(surf, vx, vy - 6 * scale, vx - 4 * scale, vy - 11 * scale, shadeFace(sp.woodDark, 0.9, tp));
  drawLineV(surf, vx, vy - 6 * scale, vx + 4 * scale, vy - 11 * scale, shadeFace(sp.woodDark, 0.9, tp));
  const puffs: readonly [number, number, number][] = [
    [-4.8, -11, 5.2],
    [4.6, -11, 5.0],
    [0, -14.5, 6.2],
    [-2.5, -16, 4.6],
    [2.8, -15, 4.5],
  ];
  for (const [ox, oy, r] of puffs) {
    fillEllipseV(surf, vx + ox * scale, vy + oy * scale, r * scale, r * 0.72 * scale, shadeFace(sp.blossomDark, tp.leftLight, tp));
    fillEllipseV(surf, vx + ox * scale + tp.sunDirX * 0.8, vy + (oy - 0.9) * scale, r * 0.82 * scale, r * 0.58 * scale, shadeFace(sp.blossomMid, tp.topLight, tp));
    fillEllipseV(surf, vx + ox * scale + tp.sunDirX * 1.2, vy + (oy - 1.8) * scale, r * 0.5 * scale, r * 0.36 * scale, shadeFace(sp.blossomLight, tp.topLight, tp));
  }
}

function drawWindowIso(
  surf: PixelSurface,
  wx: number,
  wy: number,
  side: "left" | "right",
  lit: boolean,
  sp: StylePalette,
  tp: TimePalette,
): void {
  const dir = side === "left" ? 1 : -1;
  const x0 = wx;
  const y0 = wy;
  const slope = 0.5 * dir;
  const wGlass = lit ? tp.windowColor : shadeFace(sp.windowGlass, side === "left" ? tp.leftLight : tp.rightLight, tp);
  const wFrame = shadeFace(sp.wallTrim, side === "left" ? tp.leftLight : tp.rightLight, tp);
  const wShut = shadeFace(sp.shutter, side === "left" ? tp.leftLight : tp.rightLight, tp);

  // Shutters flanking the window
  fillPolyV(
    surf,
    [
      [x0 - 2.6, y0 - 2.5 - 2.6 * slope],
      [x0 - 1.2, y0 - 2.5 - 1.2 * slope],
      [x0 - 1.2, y0 + 2.5 - 1.2 * slope],
      [x0 - 2.6, y0 + 2.5 - 2.6 * slope],
    ],
    () => wShut,
  );
  fillPolyV(
    surf,
    [
      [x0 + 1.2, y0 - 2.5 + 1.2 * slope],
      [x0 + 2.6, y0 - 2.5 + 2.6 * slope],
      [x0 + 2.6, y0 + 2.5 + 2.6 * slope],
      [x0 + 1.2, y0 + 2.5 + 1.2 * slope],
    ],
    () => wShut,
  );
  // Recessed window pane
  fillPolyV(
    surf,
    [
      [x0 - 1.3, y0 - 2.5 - 1.3 * slope],
      [x0 + 1.3, y0 - 2.5 + 1.3 * slope],
      [x0 + 1.3, y0 + 2.5 + 1.3 * slope],
      [x0 - 1.3, y0 + 2.5 - 1.3 * slope],
    ],
    () => wGlass,
  );
  // Sill line
  drawLineV(surf, x0 - 1.6, y0 + 2.6 - 1.6 * slope, x0 + 1.6, y0 + 2.6 + 1.6 * slope, wFrame);
  if (lit && tp.windowGlow > 0.25) {
    drawGlowHaloV(surf, wx, wy, 5.8, tp.lanternHalo, tp.windowGlow * 0.48);
  }
}

function drawTerracedRoof(
  surf: PixelSurface,
  cx: number,
  cyTop: number,
  hw: number,
  hh: number,
  roofH: number,
  styleTheme: PixelSeaTownStyle,
  sp: StylePalette,
  tp: TimePalette,
): void {
  // Subtle shadow edge below roof eave on Cyclades white roofs & subtle parapet rim
  if (styleTheme === "cyclades") {
    const pH = 3.2;
    drawIsoLeftFace(surf, cx, cyTop - pH, hw + 0.8, hh + 0.4, pH, () => shadeFace(sp.roofMid, tp.leftLight * 0.92, tp));
    drawIsoRightFace(surf, cx, cyTop - pH, hw + 0.8, hh + 0.4, pH, () => shadeFace(sp.roofMid, tp.rightLight, tp));
    drawIsoTopDiamond(surf, cx, cyTop - pH, hw + 0.8, hh + 0.4, (_px, _py, vx, vy) => {
      const edge = Math.abs(vx - cx) / (hw + 0.8) + Math.abs(vy - (cyTop - pH)) / (hh + 0.4);
      if (edge > 0.78) return shadeFace(sp.wallTrim, tp.topLight * 1.05, tp);
      if (edge > 0.68) return shadeFace(sp.roofDark, tp.topLight * 0.9, tp);
      return shadeFace(sp.roofLight, tp.topLight, tp);
    });
    drawLineV(surf, cx - hw - 0.8, cyTop - pH, cx, cyTop - pH + hh + 0.4, shadeFace(sp.wallTrim, tp.topLight, tp));
    drawLineV(surf, cx, cyTop - pH + hh + 0.4, cx + hw + 0.8, cyTop - pH, shadeFace(sp.wallTrim, tp.topLight, tp));
    return;
  }

  if (styleTheme === "sakura") {
    // Sweeping dark-slate kawara hipped roof with upturned eave corners
    const eHw = hw + 4;
    const eHh = hh + 2.5;
    // Left roof slope
    fillPolyV(
      surf,
      [
        [cx - eHw, cyTop + 1.5],
        [cx, cyTop + eHh + 2],
        [cx, cyTop - roofH + 2],
        [cx - 6, cyTop - roofH - 1.5],
      ],
      (_px, _py, vx, vy) => {
        const rib = Math.abs((vx + vy * 0.6) % 3.2) < 0.75;
        return shadeFace(rib ? sp.roofDark : sp.roofMid, tp.leftLight * 1.06, tp);
      },
    );
    // Right roof slope
    fillPolyV(
      surf,
      [
        [cx, cyTop + eHh + 2],
        [cx + eHw, cyTop + 1.5],
        [cx + 6, cyTop - roofH - 1.5],
        [cx, cyTop - roofH + 2],
      ],
      (_px, _py, vx, vy) => {
        const rib = Math.abs((vx - vy * 0.6) % 3.2) < 0.75;
        return shadeFace(rib ? sp.roofDark : sp.roofLight, tp.rightLight * 1.04, tp);
      },
    );
    // Back slope peek
    fillPolyV(
      surf,
      [
        [cx - eHw, cyTop + 1.5],
        [cx - 6, cyTop - roofH - 1.5],
        [cx + 6, cyTop - roofH - 1.5],
        [cx, cyTop - eHh],
      ],
      () => shadeFace(sp.roofLight, tp.topLight, tp),
    );
    // Ridge beam + upturned finials
    drawLineV(surf, cx - 7, cyTop - roofH - 1.5, cx + 7, cyTop - roofH - 1.5, shadeFace(sp.roofAccent, tp.topLight, tp));
    drawLineV(surf, cx - eHw - 1.5, cyTop, cx - eHw + 3, cyTop + 1.8, shadeFace(sp.roofDark, tp.leftLight, tp));
    drawLineV(surf, cx + eHw - 3, cyTop + 1.8, cx + eHw + 1.5, cyTop, shadeFace(sp.roofDark, tp.rightLight, tp));
    return;
  }

  // Riviera pitched terracotta clay tile roof
  const eHw = hw + 2.2;
  const eHh = hh + 1.4;
  // Front-left slope
  fillPolyV(
    surf,
    [
      [cx - eHw, cyTop + 1],
      [cx, cyTop + eHh + 1],
      [cx + 1, cyTop - roofH + 2],
      [cx - eHw * 0.55, cyTop - roofH - 1],
    ],
    (_px, _py, vx, vy) => {
      const tile = Math.abs((vx + vy * 0.75) % 3.0) < 0.68;
      return shadeFace(tile ? sp.roofDark : sp.roofMid, tp.leftLight * 1.05, tp);
    },
  );
  // Front-right slope
  fillPolyV(
    surf,
    [
      [cx, cyTop + eHh + 1],
      [cx + eHw, cyTop + 1],
      [cx + eHw * 0.55, cyTop - roofH - 1],
      [cx + 1, cyTop - roofH + 2],
    ],
    (_px, _py, vx, vy) => {
      const tile = Math.abs((vx - vy * 0.75) % 3.0) < 0.68;
      return shadeFace(tile ? sp.roofMid : sp.roofLight, tp.rightLight * 1.04, tp);
    },
  );
  // Upper back sunlit slope
  fillPolyV(
    surf,
    [
      [cx - eHw, cyTop + 1],
      [cx - eHw * 0.55, cyTop - roofH - 1],
      [cx + eHw * 0.55, cyTop - roofH - 1],
      [cx, cyTop - eHh + 0.5],
    ],
    () => shadeFace(sp.roofAccent, tp.topLight, tp),
  );
  // Ridge tile line
  drawLineV(surf, cx - eHw * 0.55, cyTop - roofH - 1, cx + eHw * 0.55, cyTop - roofH - 1, shadeFace(sp.roofDark, tp.topLight, tp));
  // Eave highlight lines
  drawLineV(surf, cx - eHw, cyTop + 1, cx, cyTop + eHh + 1, shadeFace(sp.roofDark, tp.leftLight, tp));
  drawLineV(surf, cx, cyTop + eHh + 1, cx + eHw, cyTop + 1, shadeFace(sp.roofDark, tp.rightLight, tp));
}

function drawCourtyardTile(
  surf: PixelSurface,
  lot: IslandLotDef,
  sp: StylePalette,
  tp: TimePalette,
  t: number,
  styleTheme: PixelSeaTownStyle,
): void {
  const { cx, cy } = lot;
  // Lush grass courtyard carpet inside stone coping
  drawIsoTopDiamond(surf, cx, cy, TILE_HW - 3.5, TILE_HH - 2, (_px, _py, vx, vy) => {
    const n = fbm(vx * 1.1, vy * 1.4, 8, 2, 19 + lot.id);
    const c = n > 0.62 ? sp.grassLight : n > 0.34 ? sp.grassMid : sp.grassDark;
    return shadeFace(c, tp.topLight, tp);
  });

  if (lot.isCourtyardHint) {
    // Charming stone fountain in the center courtyard
    fillEllipseV(surf, cx, cy + 0.5, 6.2, 3.2, shadeFace(sp.stoneMid, tp.topLight, tp));
    fillEllipseV(surf, cx, cy, 4.4, 2.2, tp.oceanShallow[2]);
    // Animated water jet glint
    const jetH = 2.6 + Math.sin(t * 6.5) * 0.8;
    fillRectV(surf, cx - 0.6, cy - jetH, 1.2, jetH, tp.foamColor, 0.9);
    // Flanking trees
    if (styleTheme === "sakura") {
      drawBlossomTree(surf, cx - 12, cy - 1, 0.9, sp, tp);
      drawBlossomTree(surf, cx + 11, cy - 3, 0.78, sp, tp);
    } else {
      drawCypressTree(surf, cx - 12, cy - 1, 16, sp, tp);
      drawCypressTree(surf, cx + 11, cy - 3, 12, sp, tp);
    }
  } else {
    // Coastal garden terrace with tiny flowers and shrub/tree
    if (lot.gx === 4 || lot.gy === 3) {
      if (styleTheme === "sakura") {
        drawBlossomTree(surf, cx - 5, cy - 1, 0.68, sp, tp);
      } else {
        drawCypressTree(surf, cx - 5, cy - 1, 11, sp, tp);
      }
    }
    for (let i = 0; i < 6; i++) {
      const fx = cx + (hash2(lot.id, i, 223) - 0.5) * 28;
      const fy = cy + (hash2(lot.id, i, 229) - 0.5) * 12;
      const fc = sp.flowerColors[i % sp.flowerColors.length];
      setPx(surf, Math.round(fx * surf.sx), Math.round(fy * surf.sy), fc[0], fc[1], fc[2]);
    }
  }
}

function drawHouse(
  surf: PixelSurface,
  lot: IslandLotDef,
  level: 1 | 2,
  popScale: number,
  styleTheme: PixelSeaTownStyle,
  sp: StylePalette,
  tp: TimePalette,
  t: number,
): void {
  const { cx, cy } = lot;
  const hw = level === 1 ? TILE_HW - 5 : TILE_HW - 3.5;
  const hh = hw * 0.5;
  const h = Math.round((level === 1 ? STORY_H : STORY_H * 2) * popScale);
  const topY = cy - h;
  const wallBase = sp.walls[lot.variant % sp.walls.length];
  const litWindows = tp.windowGlow > 0.2;

  // Soft cast shadow on neighboring courtyard floor
  fillPolyV(
    surf,
    [
      [cx + tp.sunDirX * -hw * 0.8, cy],
      [cx + tp.sunDirX * -hw * 1.15, cy + 4],
      [cx, cy + hh + 3.5],
      [cx, cy + hh],
    ],
    () => tp.shadowTint,
    tp.shadowAlpha * 0.5,
  );

  // Left wall with subtle plaster grain
  drawIsoLeftFace(surf, cx, topY, hw, hh, h, (px, py, _vx, vy) => {
    const g = hash2(Math.floor(px / 2), Math.floor(py / 2), 43 + lot.id);
    const base = g > 0.72 ? tintRgb(wallBase, sp.wallTrim, 0.2) : g < 0.16 ? shadeRgb(wallBase, 0.93) : wallBase;
    // Slight ground-level shadow skirt
    const skirt = vy > cy - 2.5 ? 0.92 : 1.0;
    return shadeFace(base, tp.leftLight * skirt, tp);
  });

  // Right wall
  drawIsoRightFace(surf, cx, topY, hw, hh, h, (px, py, _vx, vy) => {
    const g = hash2(Math.floor(px / 2), Math.floor(py / 2), 61 + lot.id);
    const base = g > 0.72 ? tintRgb(wallBase, sp.wallTrim, 0.2) : g < 0.16 ? shadeRgb(wallBase, 0.93) : wallBase;
    const skirt = vy > cy - 2.5 ? 0.92 : 1.0;
    return shadeFace(base, tp.rightLight * skirt, tp);
  });

  // Corner vertical timber / quoin trim
  drawLineV(surf, cx, topY + hh, cx, cy + hh, shadeFace(sp.wallTrim, (tp.leftLight + tp.rightLight) * 0.5, tp), 0.75);
  if (styleTheme === "sakura") {
    drawLineV(surf, cx - hw, topY, cx - hw, cy, shadeFace(sp.wallTrim, tp.leftLight, tp));
    drawLineV(surf, cx + hw, topY, cx + hw, cy, shadeFace(sp.wallTrim, tp.rightLight, tp));
    // Horizontal cedar belt course between floors
    if (level === 2) {
      drawLineV(surf, cx - hw, topY + STORY_H, cx, topY + STORY_H + hh, shadeFace(sp.wallTrim, tp.leftLight, tp));
      drawLineV(surf, cx, topY + STORY_H + hh, cx + hw, topY + STORY_H, shadeFace(sp.wallTrim, tp.rightLight, tp));
    }
  }

  // Ground-floor arched door + optional striped café awning
    const doorSideLeft = (lot.gx + lot.gy) % 2 === 0;
  const dx = doorSideLeft ? cx - hw * 0.45 : cx + hw * 0.45;
  const dy = cy + hh * 0.56 - 2;
  fillPolyV(
    surf,
    [
      [dx - 2.2, dy - 4.5],
      [dx + 2.2, dy - 4.5],
      [dx + 2.2, dy + 3],
      [dx - 2.2, dy + 3],
    ],
    () => shadeFace(sp.door, doorSideLeft ? tp.leftLight : tp.rightLight, tp),
  );
  if (styleTheme !== "sakura" && lot.gy >= 2) {
    // Charming striped Riviera / Cyclades shop awning
    for (let s = 0; s < 4; s++) {
      const aCol = s % 2 === 0 ? sp.awningA : sp.awningB;
      const sx0 = dx - 4.2 + s * 2.1;
      fillPolyV(
        surf,
        [
          [sx0, dy - 6.8],
          [sx0 + 2.1, dy - 6.8 + (doorSideLeft ? 1 : -1)],
          [sx0 + 2.1, dy - 4.2 + (doorSideLeft ? 1 : -1)],
          [sx0, dy - 4.2],
        ],
        () => shadeFace(aCol, doorSideLeft ? tp.leftLight : tp.rightLight, tp),
      );
    }
  }

  // Crisp facade corner/eave ambient edge lines so white Cyclades & pastel walls pop cleanly
  drawLineV(surf, cx - hw, topY, cx - hw, cy, shadeFace(sp.stoneDark, tp.leftLight * 0.72, tp), 0.35);
  drawLineV(surf, cx + hw, topY, cx + hw, cy, shadeFace(sp.stoneDark, tp.rightLight * 0.72, tp), 0.35);
  drawLineV(surf, cx, topY + hh, cx, cy + hh, shadeFace(sp.stoneDark, 0.88, tp), 0.32);

  // Windows across stories (properly centered along isometric mid-face: +hh * 0.25!)
  for (let floor = 0; floor < level; floor++) {
    const wyCenter = cy - floor * STORY_H - 7 + hh * 0.28;
    const isLit = litWindows && hash2(lot.id, floor, 83) > 0.2;
    drawWindowIso(surf, cx - hw * 0.52, wyCenter, "left", isLit, sp, tp);
    drawWindowIso(surf, cx + hw * 0.52, wyCenter, "right", isLit, sp, tp);
    // Tiny balcony / flower box on upper story
    if (floor === 1) {
      const fx = cx - hw * 0.52;
      const fy = wyCenter + 3.4;
      const bloom = sp.flowerColors[lot.variant % sp.flowerColors.length];
      drawLineV(surf, fx - 2.4, fy - 0.6, fx + 2.4, fy + 0.6, shadeFace(bloom, tp.topLight, tp));
      const rx = cx + hw * 0.52;
      drawLineV(surf, rx - 2.4, fy + 0.6, rx + 2.4, fy - 0.6, shadeFace(bloom, tp.topLight, tp));
    }
  }

  // Roof cap
  drawTerracedRoof(surf, cx, topY, hw, hh, level === 2 ? 12 : 9, styleTheme, sp, tp);

  // Small terracotta chimney on riviera houses
  if (styleTheme === "riviera" && level === 2 && (lot.gx + lot.gy) % 3 === 2) {
    fillRectV(surf, cx + 5.5, topY - 12, 3.2, 6, shadeFace(sp.roofMid, tp.rightLight, tp));
    fillRectV(surf, cx + 5, topY - 12.8, 4.2, 1.4, shadeFace(sp.stoneTop, tp.topLight, tp));
  }

  // Hanging paper lanterns on Sakura houses
  if (styleTheme === "sakura") {
    const lx = cx - hw + 1.5;
    const ly = topY + 5 + Math.sin(t * 2.5 + lot.id) * 0.4;
    fillRectV(surf, lx - 1.1, ly - 1.2, 2.2, 2.8, tp.lanternCore);
    if (tp.lanternGlow > 0.12) {
      drawGlowHaloV(surf, lx, ly, 7.5, tp.lanternHalo, tp.lanternGlow * 0.65);
    }
    if (lot.id % 2 === 0) {
      drawBlossomTree(surf, cx + hw * 0.55, topY + 2, 0.52, sp, tp);
    }
  }

  // Iconic Cyclades mini blue dome on select level-2 villas
  if (styleTheme === "cyclades" && level === 2 && lot.id % 3 === 0) {
    fillEllipseV(surf, cx, topY - 5, 7.5, 5.2, shadeFace(sp.towerDome, tp.leftLight, tp));
    fillEllipseV(surf, cx + tp.sunDirX * 2, topY - 6.6, 3.2, 2.2, shadeFace(sp.towerDomeHighlight, tp.topLight, tp));
    drawLineV(surf, cx, topY - 10, cx, topY - 13, shadeFace(sp.wallTrim, tp.topLight, tp));
  }
}

function drawLandmarkTower(
  surf: PixelSurface,
  lot: IslandLotDef,
  popScale: number,
  styleTheme: PixelSeaTownStyle,
  sp: StylePalette,
  tp: TimePalette,
  t: number,
): void {
  const { cx, cy } = lot;

  if (styleTheme === "sakura") {
    // Tall 3-tier Japanese wooden Pagoda soaring proudly above surrounding roofs
    const tiers = 3;
    let curY = cy - 4;
    for (let ti = 0; ti < tiers; ti++) {
      const f = ti / tiers;
      const hw = Math.round((21 - ti * 4.2) * popScale);
      const hh = Math.round(hw * 0.5);
      const th = Math.round((21 - ti * 2.2) * popScale);
      const topY = curY - th;
      drawIsoLeftFace(surf, cx, topY, hw, hh, th, () => shadeFace(sp.towerWall, tp.leftLight, tp));
      drawIsoRightFace(surf, cx, topY, hw, hh, th, () => shadeFace(sp.towerWall, tp.rightLight, tp));
      // Dark cedar corner posts
      drawLineV(surf, cx - hw, topY, cx - hw, curY, shadeFace(sp.wallTrim, tp.leftLight, tp));
      drawLineV(surf, cx + hw, topY, cx + hw, curY, shadeFace(sp.wallTrim, tp.rightLight, tp));
      drawLineV(surf, cx, topY + hh, cx, curY + hh, shadeFace(sp.wallTrim, tp.topLight, tp));
      // Vermilion balustrade rails
      drawLineV(surf, cx - hw, curY - 2, cx, curY + hh - 2, shadeFace(sp.towerTrim, tp.leftLight, tp));
      drawLineV(surf, cx, curY + hh - 2, cx + hw, curY - 2, shadeFace(sp.towerTrim, tp.rightLight, tp));
      // Warm glowing tier windows
      drawWindowIso(surf, cx - hw * 0.45, topY + th * 0.52 + hh * 0.2, "left", tp.windowGlow > 0.15, sp, tp);
      drawWindowIso(surf, cx + hw * 0.45, topY + th * 0.52 + hh * 0.2, "right", tp.windowGlow > 0.15, sp, tp);
      // Sweeping upturned roof
      drawTerracedRoof(surf, cx, topY, hw + 3.5, hh + 2.0, 10 - f * 1.8, "sakura", sp, tp);
      // Hanging corner lanterns on each tier
      const lxL = cx - hw - 4.5;
      const lxR = cx + hw + 4.5;
      fillRectV(surf, lxL - 1.1, topY + 3, 2.2, 2.8, tp.lanternCore);
      fillRectV(surf, lxR - 1.1, topY + 3, 2.2, 2.8, tp.lanternCore);
      if (tp.lanternGlow > 0.16) {
        drawGlowHaloV(surf, lxL, topY + 4, 8.5, tp.lanternHalo, tp.lanternGlow * 0.78);
        drawGlowHaloV(surf, lxR, topY + 4, 8.5, tp.lanternHalo, tp.lanternGlow * 0.78);
      }
      curY = topY - 8;
    }
    // Golden spire finial
    drawLineV(surf, cx, curY - 2, cx, curY - 17, hexToRgb("#f2c85b"));
    fillEllipseV(surf, cx, curY - 16, 2.0, 2.0, hexToRgb("#fff0a8"));
    return;
  }

  if (styleTheme === "cyclades") {
    // Iconic Santorini whitewashed sanctuary rising high with cobalt Aegean dome
    const hw = Math.round(19 * popScale);
    const hh = Math.round(hw * 0.5);
    const h = Math.round(58 * popScale);
    const topY = cy - h;

    drawIsoLeftFace(surf, cx, topY, hw, hh, h, () => shadeFace(sp.towerWall, tp.leftLight * 0.94, tp));
    drawIsoRightFace(surf, cx, topY, hw, hh, h, () => shadeFace(sp.towerWall, tp.rightLight, tp));
    drawIsoTopDiamond(surf, cx, topY, hw, hh, () => shadeFace(sp.wallTrim, tp.topLight, tp));
    drawLineV(surf, cx, topY + hh, cx, cy + hh, shadeFace(sp.stoneDark, 0.9, tp), 0.3);

    // Arched belfry windows near top
    drawWindowIso(surf, cx - hw * 0.45, topY + 14 + hh * 0.25, "left", tp.windowGlow > 0.25, sp, tp);
    drawWindowIso(surf, cx + hw * 0.45, topY + 14 + hh * 0.25, "right", tp.windowGlow > 0.25, sp, tp);
    drawWindowIso(surf, cx - hw * 0.45, topY + 29 + hh * 0.25, "left", tp.windowGlow > 0.2, sp, tp);
    drawWindowIso(surf, cx + hw * 0.45, topY + 29 + hh * 0.25, "right", tp.windowGlow > 0.2, sp, tp);

    // Blue decorative belt cornice
    drawLineV(surf, cx - hw, topY + 3, cx, topY + hh + 3, shadeFace(sp.towerDome, tp.leftLight, tp));
    drawLineV(surf, cx, topY + hh + 3, cx + hw, topY + 3, shadeFace(sp.towerDome, tp.rightLight, tp));

    // Large luminous Aegean cobalt dome
    fillEllipseV(surf, cx, topY - 4, 16.2, 12.2, shadeFace(sp.towerDome, tp.leftLight * 0.94, tp));
    fillEllipseV(
      surf,
      cx + tp.sunDirX * 3.5,
      topY - 8.2,
      7.6,
      5.6,
      shadeFace(sp.towerDomeHighlight, tp.topLight * 1.05, tp),
    );
    // White cupola lantern & cross finial
    fillRectV(surf, cx - 2.4, topY - 20, 4.8, 5.5, shadeFace(sp.wallTrim, tp.topLight, tp));
    drawLineV(surf, cx, topY - 20, cx, topY - 29, shadeFace(sp.wallTrim, tp.topLight, tp));
    drawLineV(surf, cx - 3.0, topY - 25, cx + 3.0, topY - 25, shadeFace(sp.wallTrim, tp.topLight, tp));
    if (tp.beaconAlpha > 0.2) {
      drawGlowHaloV(surf, cx, topY - 17, 17, tp.lanternHalo, tp.beaconAlpha * 0.65);
    }
    return;
  }

  // Riviera iconic cylindrical lighthouse / bell tower soaring above village roofs
  const h = Math.round(68 * popScale);
  const topY = cy - h;
  const rBase = 14.5;
  const rTop = 12.0;

  // Tapered shaded limestone cylinder iterating in REAL pixel rows (zero gaps!)
  const syStart = Math.max(0, Math.floor(topY * surf.sy));
  const syEnd = Math.min(surf.h - 1, Math.ceil(cy * surf.sy));
  for (let sy = syStart; sy <= syEnd; sy++) {
    const vy = (sy + 0.5) / surf.sy;
    const f = clamp((vy - topY) / h, 0, 1);
    const dy = f * h;
    const r = lerp(rTop, rBase, f);
    const x0 = Math.max(0, Math.floor((cx - r) * surf.sx));
    const x1 = Math.min(surf.w - 1, Math.ceil((cx + r) * surf.sx));
    for (let x = x0; x <= x1; x++) {
      const vx = (x + 0.5) / surf.sx;
      const nx = clamp((vx - cx) / r, -1, 1);
      const lambert = clamp(0.74 + nx * tp.sunDirX * 0.3, 0.5, 1.12);
      const band = dy % 18 < 0.65 ? 0.96 : 1.0;
      const c = shadeFace(sp.towerWall, lambert * band, tp);
      setPx(surf, x, sy, c[0], c[1], c[2]);
    }
  }

  // Arched belfry gallery openings
  const belfryY = topY + 12;
  const archOffsets = [-5.8, 0, 5.8];
  for (const ox of archOffsets) {
    const lit = tp.beaconAlpha > 0.15;
    fillRectV(surf, cx + ox - 1.7, belfryY - 4, 3.4, 7.5, lit ? tp.windowColor : shadeFace(sp.windowGlass, 0.85, tp));
    if (lit) {
      drawGlowHaloV(surf, cx + ox, belfryY, 9, tp.lanternHalo, tp.beaconAlpha * 0.45);
    }
  }

  // Green coastal shutters lower down the tower
  fillRectV(surf, cx - 5.5, topY + 28, 3.2, 6.2, shadeFace(sp.towerTrim, tp.leftLight, tp));
  fillRectV(surf, cx + 2.8, topY + 28, 3.2, 6.2, shadeFace(sp.towerTrim, tp.rightLight, tp));
  fillRectV(surf, cx - 5.5, topY + 42, 3.2, 6.2, shadeFace(sp.towerTrim, tp.leftLight, tp));
  fillRectV(surf, cx + 2.8, topY + 42, 3.2, 6.2, shadeFace(sp.towerTrim, tp.rightLight, tp));

  // Gallery balcony ring
  fillEllipseV(surf, cx, topY + 2, rTop + 2.6, 5.4, shadeFace(sp.stoneMid, tp.topLight, tp));
  fillEllipseV(surf, cx, topY, rTop + 1.5, 4.4, shadeFace(sp.stoneTop, tp.topLight, tp));

  // Terracotta ribbed lighthouse dome roof
  fillEllipseV(surf, cx, topY - 4, rTop + 1.0, 9.2, shadeFace(sp.towerDome, tp.leftLight * 0.92, tp));
  fillEllipseV(
    surf,
    cx + tp.sunDirX * 3.0,
    topY - 6.5,
    5.6,
    5.2,
    shadeFace(sp.towerDomeHighlight, tp.topLight * 1.05, tp),
  );
  // Dome vertical seams
  drawLineV(surf, cx, topY - 13, cx, topY + 1, shadeFace(sp.roofDark, 0.9, tp), 0.55);
  // Lightning rod spire
  drawLineV(surf, cx, topY - 13, cx, topY - 21, shadeFace(sp.stoneDark, 0.9, tp));

  // Rotating soft beacon beam glow in golden / lantern-night
  if (tp.beaconAlpha > 0.1) {
    const beamAngle = t * 0.85;
    const bx = Math.cos(beamAngle) * 62;
    const by = Math.sin(beamAngle) * 16;
    drawGlowHaloV(surf, cx, belfryY, 17, tp.lanternHalo, tp.beaconAlpha * 0.32);
    for (let s = 1; s <= 12; s++) {
      const f = s / 12;
      drawGlowHaloV(
        surf,
        cx + bx * f,
        belfryY + by * f,
        4 + f * 7,
        tp.lanternCore,
        tp.beaconAlpha * (1 - f) * 0.14,
      );
    }
  }
}

function drawHoverWireframe(
  surf: PixelSurface,
  lot: IslandLotDef,
  level: number,
): void {
  const hw = TILE_HW - 3;
  const hh = hw * 0.5;
  const baseY = lot.cy - level * STORY_H;
  const topY = baseY - (level === 3 ? 28 : 16);
  const col: RGB = [255, 255, 240];

  const bPts: readonly [number, number][] = [
    [lot.cx, baseY - hh],
    [lot.cx + hw, baseY],
    [lot.cx, baseY + hh],
    [lot.cx - hw, baseY],
  ];
  const tPts: readonly [number, number][] = [
    [lot.cx, topY - hh],
    [lot.cx + hw, topY],
    [lot.cx, topY + hh],
    [lot.cx - hw, topY],
  ];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) & 3;
    drawLineV(surf, bPts[i][0], bPts[i][1], bPts[n][0], bPts[n][1], col, 0.82);
    drawLineV(surf, tPts[i][0], tPts[i][1], tPts[n][0], tPts[n][1], col, 0.9);
    drawLineV(surf, bPts[i][0], bPts[i][1], tPts[i][0], tPts[i][1], col, 0.72);
  }
}

/* -------------------------------------------------------------------------- */
/* Dynamic Boats, Gulls, Villagers, Smoke & Petals                            */
/* -------------------------------------------------------------------------- */

function drawSailboat(
  surf: PixelSurface,
  boat: SailboatState,
  tp: TimePalette,
): void {
  const x = ISLAND_CX + Math.cos(boat.angle) * boat.rx;
  const y = ISLAND_CY + Math.sin(boat.angle) * boat.ry + Math.sin(boat.phase) * 0.9;
  const s = boat.scale;
  const dir = Math.sin(boat.angle) * boat.speed > 0 ? -1 : 1;

  // Fading V-shaped foam wake trail
  for (let i = 0; i < boat.trail.length; i++) {
    const tr = boat.trail[i];
    const alpha = clamp((1 - tr.age / 3.2) * 0.42, 0, 0.42);
    if (alpha <= 0.02) continue;
    fillEllipseV(surf, tr.x, tr.y + 1, (1.6 + tr.age * 1.4) * s, (0.8 + tr.age * 0.5) * s, tp.foamColor, alpha);
  }

  // Water contact shadow
  fillEllipseV(surf, x, y + 3.2 * s, 9.5 * s, 3.0 * s, tp.shadowTint, tp.shadowAlpha * 0.65);

  // Wooden curved hull
  fillEllipseV(surf, x, y + 0.5 * s, 8.8 * s, 2.8 * s, shadeFace(hexToRgb("#c87b4a"), tp.topLight, tp));
  drawLineV(surf, x - 7.5 * s, y - 0.8 * s, x + 7.5 * s, y - 0.8 * s, shadeFace(hexToRgb("#f5efe2"), tp.topLight, tp));

  // Mast
  drawLineV(surf, x, y - 1 * s, x, y - 20 * s, shadeFace(hexToRgb("#6e4b30"), tp.topLight, tp));

  // Billowing white-gold triangular mainsail
  const sailMain = boat.sailTint === 1 ? hexToRgb("#fff0c8") : hexToRgb("#fbfcff");
  const sailShade = boat.sailTint === 1 ? hexToRgb("#e3cfa0") : hexToRgb("#cfdbe6");
  fillPolyV(
    surf,
    [
      [x, y - 19.5 * s],
      [x + dir * 9.5 * s, y - 3 * s],
      [x + dir * 1.0 * s, y - 2.6 * s],
    ],
    () => shadeFace(sailMain, tp.topLight, tp),
  );
  // Smaller jib sail
  fillPolyV(
    surf,
    [
      [x, y - 17 * s],
      [x - dir * 6.5 * s, y - 2.8 * s],
      [x - dir * 0.8 * s, y - 2.8 * s],
    ],
    () => shadeFace(sailShade, tp.leftLight, tp),
  );
}

function drawSeagull(
  surf: PixelSurface,
  g: GullState,
  tp: TimePalette,
): void {
  const gx = ISLAND_CX + g.cxOffset + Math.cos(g.angle) * g.rx;
  const gy = ISLAND_CY + g.cyOffset - g.alt + Math.sin(g.angle) * g.ry;
  const wing = Math.sin(g.flapPhase) * 2.8;
  const c = tp.tintAlpha > 0.25 ? hexToRgb("#dbe8f5") : hexToRgb("#ffffff");
  drawLineV(surf, gx - 3.6, gy - wing, gx - 0.6, gy + 0.4, c);
  drawLineV(surf, gx + 0.6, gy + 0.4, gx + 3.6, gy - wing, c);
  setPx(surf, Math.round(gx * surf.sx), Math.round(gy * surf.sy), 220, 226, 232);
}

function drawVillagers(
  surf: PixelSurface,
  sim: SeaTownSim,
  tp: TimePalette,
): void {
  for (const v of sim.villagers) {
    const lot = ISLAND_LOTS.find((l) => l.id === v.lotId);
    if (!lot) continue;
    const idx = ISLAND_LOTS.indexOf(lot);
    if (sim.levels[idx] !== 0) continue;
    const px = lot.cx + (v.u - v.v) * (TILE_HW * 0.55);
    const py = lot.cy + (v.u + v.v) * (TILE_HH * 0.55) + Math.abs(Math.sin(v.bobPhase)) * -0.9;
    fillEllipseV(surf, px, py + 1.2, 1.4, 0.7, tp.shadowTint, tp.shadowAlpha * 0.55);
    fillRectV(surf, px - 1.1, py - 3.2, 2.2, 3.6, shadeFace(v.shirt, tp.topLight, tp));
    fillRectV(surf, px - 0.9, py - 4.8, 1.8, 1.8, shadeFace(hexToRgb("#f2cfb3"), tp.topLight, tp));
  }
}

/* -------------------------------------------------------------------------- */
/* Master Frame Renderer                                                      */
/* -------------------------------------------------------------------------- */

function renderSeaTownFrame(
  ctx: CanvasRenderingContext2D,
  imgData: ImageData,
  baked: StaticSeaScene,
  sim: SeaTownSim,
  styleTheme: PixelSeaTownStyle,
  timeOfDay: PixelSeaTownTime,
): void {
  const sp = STYLE_PALETTES[styleTheme];
  const tp = TIME_PALETTES[timeOfDay];
  const surf: PixelSurface = {
    w: baked.w,
    h: baked.h,
    sx: baked.w / VIRTUAL_W,
    sy: baked.h / VIRTUAL_H,
    data: imgData.data,
  };

  // Copy static ocean + reef shelf
  surf.data.set(baked.base);

  // Dynamic shallow caustics, shore foam, waves & sparkles
  renderDynamicWater(surf, baked, tp, sim.time);

  // Back sailboats (behind island center line)
  for (const b of sim.boats) {
    if (Math.sin(b.angle) < 0) drawSailboat(surf, b, tp);
  }

  // Click-to-build ripple rings in water
  for (const rip of sim.ripples) {
    const f = rip.age / rip.maxAge;
    const r = 4 + f * rip.maxR;
    const a = (1 - f) * 0.65;
    for (let deg = 0; deg < 360; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      const rx = rip.x + Math.cos(rad) * r;
      const ry = rip.y + Math.sin(rad) * r * 0.5;
      blendPx(surf, Math.round(rx * surf.sx), Math.round(ry * surf.sy), tp.foamColor[0], tp.foamColor[1], tp.foamColor[2], a);
    }
  }

  // Back pier ("ne") behind island buildings
  for (const lot of ISLAND_LOTS) {
    if (lot.hasDock === "ne") drawPier(surf, lot, "ne", sp, tp, sim.time, styleTheme);
  }

  // Island stone bases + buildings + courtyard painter-sorted back-to-front
  for (let i = 0; i < ISLAND_LOTS.length; i++) {
    const lot = ISLAND_LOTS[i];
    drawStoneFoundation(surf, lot, sp, tp);
    const level = sim.levels[i];
    const popScale = 0.65 + 0.35 * (1 - Math.pow(1 - sim.levelPop[i], 3));
    if (level === 0) {
      drawCourtyardTile(surf, lot, sp, tp, sim.time, styleTheme);
    } else if (level === 1 || level === 2) {
      drawHouse(surf, lot, level, popScale, styleTheme, sp, tp, sim.time);
    } else {
      drawLandmarkTower(surf, lot, popScale, styleTheme, sp, tp, sim.time);
    }

    if (sim.hoveredLotId === lot.id) {
      drawHoverWireframe(surf, lot, level);
    }
  }

  // Front wooden piers & tethered rowboats
  for (const lot of ISLAND_LOTS) {
    if (lot.hasDock === "se" || lot.hasDock === "sw") {
      drawPier(surf, lot, lot.hasDock, sp, tp, sim.time, styleTheme);
    }
  }

  // Tiny strolling townsfolk on courtyard/plaza tiles
  drawVillagers(surf, sim, tp);

  // Front sailboats gliding in front of the harbor
  for (const b of sim.boats) {
    if (Math.sin(b.angle) >= 0) drawSailboat(surf, b, tp);
  }

  // Chimney smoke puffs
  for (const p of sim.puffs) {
    const alpha = clamp((1 - p.age / p.maxAge) * 0.45, 0, 0.45);
    fillEllipseV(surf, p.x, p.y, p.r, p.r * 0.85, tp.smokeColor, alpha);
  }

  // Build pop dust / sparkles
  for (const pt of sim.particles) {
    const alpha = clamp(1 - pt.age / pt.maxAge, 0, 1);
    fillRectV(surf, pt.x - 0.8, pt.y - 0.8, 1.8, 1.8, pt.color, alpha);
  }

  // Circling seagulls
  for (const g of sim.gulls) {
    drawSeagull(surf, g, tp);
  }

  // Drifting pink cherry blossom petals in Sakura style
  if (sp.hasSakuraPetals) {
    for (const pt of sim.petals) {
      const c = pt.tone === 0 ? sp.blossomLight : pt.tone === 1 ? sp.blossomMid : sp.blossomDark;
      fillRectV(surf, pt.x, pt.y, 1.8, 1.2, c, 0.92);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/* -------------------------------------------------------------------------- */
/* Hit Testing (Front-to-Back Pick on Iso Lots + Buildings)                   */
/* -------------------------------------------------------------------------- */

function hitTestLot(vx: number, vy: number, levels: readonly number[]): number | null {
  // Reverse painter's order so tall foreground buildings win picks accurately
  for (let i = ISLAND_LOTS.length - 1; i >= 0; i--) {
    const lot = ISLAND_LOTS[i];
    const lvl = levels[i];
    const bH = lvl === 3 ? 56 : lvl * STORY_H + 10;
    const dx = Math.abs(vx - lot.cx);
    // Pick roof/wall silhouette
    if (lvl > 0 && dx <= TILE_HW - 3 && vy >= lot.cy - bH && vy <= lot.cy + TILE_HH) {
      return lot.id;
    }
    // Pick base diamond
    const dy = Math.abs(vy - lot.cy);
    if (dx / TILE_HW + dy / TILE_HH <= 1.05) {
      return lot.id;
    }
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* Standalone Canvas Component (For Masonry /img Wall & Docs)                 */
/* -------------------------------------------------------------------------- */

export function PixelSeaTownCanvas({
  styleTheme = "riviera",
  timeOfDay = "midday",
  bitDepth = "64bit",
  animated = true,
  interactive = true,
  buildMode = "build",
  layoutSeed = 0,
  locale = "en",
  title,
  className,
  onClick,
  onContextMenu,
  onPointerMove,
  onPointerLeave,
  onKeyDown,
  ...props
}: PixelSeaTownCanvasProps) {
  const { playSound } = usePixelSound();
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const simRef = React.useRef<SeaTownSim | null>(null);
  const staticRef = React.useRef<StaticSeaScene | null>(null);
  const imageDataRef = React.useRef<{ w: number; h: number; img: ImageData } | null>(null);
  const lastSeedRef = React.useRef<number>(layoutSeed);

  if (!simRef.current) {
    simRef.current = createInitialSim(layoutSeed);
  }

  const size = BIT_DEPTH_SIZES[bitDepth];
  const copy = COPY[locale];

  const paintOnce = React.useCallback(() => {
    const canvas = canvasRef.current;
    const sim = simRef.current;
    const baked = staticRef.current;
    const buf = imageDataRef.current;
    if (!canvas || !sim || !baked || !buf) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    renderSeaTownFrame(ctx, buf.img, baked, sim, styleTheme, timeOfDay);
  }, [styleTheme, timeOfDay]);

  // Apply layout seed updates cleanly (reset lots with pop animation)
  React.useEffect(() => {
    if (lastSeedRef.current === layoutSeed) return;
    lastSeedRef.current = layoutSeed;
    const sim = simRef.current;
    if (!sim) return;
    sim.levels = makeInitialLevels(layoutSeed);
    sim.levelPop = sim.levels.map(() => 0.15);
    sim.ripples.push({ x: ISLAND_CX, y: ISLAND_CY + 14, age: 0, maxAge: 1.4, maxR: 72 });
    if (!animated) paintOnce();
  }, [layoutSeed, animated, paintOnce]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    staticRef.current = bakeStaticSeaScene(size.w, size.h, timeOfDay);
    imageDataRef.current = {
      w: size.w,
      h: size.h,
      img: ctx.createImageData(size.w, size.h),
    };

    const stopLoop = startViewportRafLoop({
      element: canvas,
      enabled: animated,
      targetFps: 36,
      initialTime: 0,
      onFrame: (_elapsed, _now, dtSec) => {
        const sim = simRef.current;
        const baked = staticRef.current;
        const buf = imageDataRef.current;
        if (!sim || !baked || !buf) return;
        if (dtSec > 0 && animated) {
          stepSimulation(sim, dtSec);
        }
        renderSeaTownFrame(ctx, buf.img, baked, sim, styleTheme, timeOfDay);
      },
    });

    return stopLoop;
  }, [size.w, size.h, styleTheme, timeOfDay, animated]);

  const mutateLot = React.useCallback(
    (lotId: number, direction: "up" | "down") => {
      const sim = simRef.current;
      if (!sim) return;
      const idx = ISLAND_LOTS.findIndex((l) => l.id === lotId);
      if (idx < 0) return;
      const cur = sim.levels[idx];
      const next =
        direction === "up" ? (cur + 1) % 4 : cur > 0 ? cur - 1 : 0;
      sim.levels[idx] = next;
      sim.levelPop[idx] = 0.08;

      const lot = ISLAND_LOTS[idx];
      sim.ripples.push({ x: lot.cx, y: lot.cy + BASE_WALL_H, age: 0, maxAge: 1.1, maxR: 28 });
      const sp = STYLE_PALETTES[styleTheme];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        sim.particles.push({
          x: lot.cx + Math.cos(ang) * 6,
          y: lot.cy - next * 10 - 6,
          vx: Math.cos(ang) * 26,
          vy: -24 - (i % 3) * 10,
          age: 0,
          maxAge: 0.65,
          color: i % 2 === 0 ? sp.stoneTop : sp.roofLight,
        });
      }
      playSound(direction === "up" ? "confirm" : "click");
      if (!animated) paintOnce();
    },
    [styleTheme, animated, paintOnce, playSound],
  );

  const toVirtual = (clientX: number, clientY: number): { vx: number; vy: number } | null => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    return {
      vx: ((clientX - rect.left) / rect.width) * VIRTUAL_W,
      vy: ((clientY - rect.top) / rect.height) * VIRTUAL_H,
    };
  };

  const handleClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(ev);
    if (!interactive || ev.defaultPrevented) return;
    const sim = simRef.current;
    if (!sim) return;
    const pt = toVirtual(ev.clientX, ev.clientY);
    const picked = pt ? hitTestLot(pt.vx, pt.vy, sim.levels) : ISLAND_LOTS[10].id;
    if (picked !== null) {
      mutateLot(picked, buildMode === "lower" || ev.shiftKey ? "down" : "up");
    }
  };

  const handleContextMenu = (ev: React.MouseEvent<HTMLDivElement>) => {
    onContextMenu?.(ev);
    if (!interactive || ev.defaultPrevented) return;
    const sim = simRef.current;
    if (!sim) return;
    const pt = toVirtual(ev.clientX, ev.clientY);
    const picked = pt ? hitTestLot(pt.vx, pt.vy, sim.levels) : null;
    if (picked !== null) {
      ev.preventDefault();
      mutateLot(picked, "down");
    }
  };

  const handleMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(ev);
    if (!interactive || !simRef.current) return;
    const pt = toVirtual(ev.clientX, ev.clientY);
    const nextHover = pt ? hitTestLot(pt.vx, pt.vy, simRef.current.levels) : null;
    if (simRef.current.hoveredLotId !== nextHover) {
      simRef.current.hoveredLotId = nextHover;
      if (!animated) paintOnce();
    }
  };

  const handleLeave = (ev: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(ev);
    if (simRef.current && simRef.current.hoveredLotId !== null) {
      simRef.current.hoveredLotId = null;
      if (!animated) paintOnce();
    }
  };

  const handleKeyDown = (ev: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(ev);
    if (!interactive || ev.defaultPrevented) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      const sim = simRef.current;
      const targetId = sim?.hoveredLotId ?? LOT_BY_GRID.get("2,2")?.id ?? ISLAND_LOTS[0].id;
      mutateLot(targetId, buildMode === "lower" ? "down" : "up");
    }
  };

  return (
    <div
      data-slot="pixel-sea-town-canvas"
      data-style-theme={styleTheme}
      data-time-of-day={timeOfDay}
      data-bit-depth={bitDepth}
      data-animated={animated ? "true" : "false"}
      data-interactive={interactive ? "true" : "false"}
      role={interactive ? "button" : "img"}
      tabIndex={interactive ? 0 : undefined}
      aria-label={title ?? copy.canvasLabel}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative w-full overflow-hidden select-none bg-[#124874]",
        interactive &&
          "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nb-accent)]",
        className,
      )}
      {...props}
    >
      <canvas
        ref={canvasRef}
        width={size.w}
        height={size.h}
        aria-hidden="true"
        className="nb-pixelated block aspect-video w-full"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Full Interactive Block (For Lightbox / Docs Showcase)                      */
/* -------------------------------------------------------------------------- */

function renderTimeIcon(time: PixelSeaTownTime): React.ReactNode {
  if (time === "morning") return <SunIcon size={12} />;
  if (time === "midday") return <SparklesIcon size={12} />;
  if (time === "golden") return <FlameIcon size={12} />;
  return <MoonIcon size={12} />;
}

export function PixelSeaTown({
  styleTheme: controlledStyle,
  defaultStyleTheme = "riviera",
  onStyleThemeChange,
  timeOfDay: controlledTime,
  defaultTimeOfDay = "midday",
  onTimeOfDayChange,
  bitDepth: controlledBitDepth,
  defaultBitDepth = "64bit",
  onBitDepthChange,
  animated = true,
  interactive = true,
  showControls = true,
  locale = "en",
  title,
  className,
  ...props
}: PixelSeaTownProps) {
  const { playSound } = usePixelSound();
  const [innerStyle, setInnerStyle] = React.useState<PixelSeaTownStyle>(defaultStyleTheme);
  const [innerTime, setInnerTime] = React.useState<PixelSeaTownTime>(defaultTimeOfDay);
  const [innerBitDepth, setInnerBitDepth] = React.useState<PixelSeaTownBitDepth>(defaultBitDepth);
  const [playing, setPlaying] = React.useState(animated);
  const [buildMode, setBuildMode] = React.useState<"build" | "lower">("build");
  const [layoutSeed, setLayoutSeed] = React.useState(0);

  React.useEffect(() => {
    setPlaying(animated);
  }, [animated]);

  const activeStyle = controlledStyle ?? innerStyle;
  const activeTime = controlledTime ?? innerTime;
  const activeBitDepth = controlledBitDepth ?? innerBitDepth;
  const copy = COPY[locale];
  const resolvedTitle = title ?? copy.defaultTitle;

  const handleStyle = (next: PixelSeaTownStyle) => {
    if (controlledStyle === undefined) setInnerStyle(next);
    onStyleThemeChange?.(next);
    playSound("toggle");
  };

  const handleTime = (next: PixelSeaTownTime) => {
    if (controlledTime === undefined) setInnerTime(next);
    onTimeOfDayChange?.(next);
    playSound("toggle");
  };

  const handleBitDepth = (depth: PixelSeaTownBitDepth) => {
    if (controlledBitDepth === undefined) setInnerBitDepth(depth);
    onBitDepthChange?.(depth);
    playSound("toggle");
  };

  const handleRandomize = () => {
    setLayoutSeed((s) => s + 1);
    playSound("confirm");
  };

  const handleTogglePlay = () => {
    setPlaying((p) => !p);
    playSound("toggle");
  };

  return (
    <div
      data-slot="pixel-sea-town"
      data-style-theme={activeStyle}
      data-time-of-day={activeTime}
      data-bit-depth={activeBitDepth}
      data-animated={playing ? "true" : "false"}
      data-locale={locale}
      className={cn(
        "nb-frame overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...props}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "inline-block h-2.5 w-2.5 shrink-0 border border-[var(--nb-border)]",
              playing ? "bg-[var(--nb-success)]" : "bg-[var(--nb-muted)]",
            )}
          />
          <h3 className="nb-font-display truncate text-sm font-bold tracking-wide text-[var(--nb-fg)]">
            {resolvedTitle}
          </h3>
          <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[var(--nb-muted)]">
            {playing ? copy.live : copy.paused}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] text-[var(--nb-muted)]">
            {BIT_DEPTH_SIZES[activeBitDepth].w}×{BIT_DEPTH_SIZES[activeBitDepth].h}
          </span>
          <button
            type="button"
            aria-label={playing ? copy.pause : copy.play}
            aria-pressed={!playing}
            onClick={handleTogglePlay}
            className="nb-interactive inline-flex h-7 w-7 items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]"
          >
            {playing ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
          </button>
        </div>
      </div>

      {/* Living Pixel Island Canvas */}
      <PixelSeaTownCanvas
        styleTheme={activeStyle}
        timeOfDay={activeTime}
        bitDepth={activeBitDepth}
        animated={playing}
        interactive={interactive}
        buildMode={buildMode}
        layoutSeed={layoutSeed}
        locale={locale}
        title={resolvedTitle}
      />

      {/* Interactive Toolbar */}
      {showControls ? (
        <div className="space-y-2 border-t-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Architectural style switcher */}
            <div
              role="group"
              aria-label={copy.styleGroup}
              className="flex flex-wrap items-center gap-1"
            >
              {STYLE_ORDER.map((style) => {
                const selected = activeStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleStyle(style)}
                    className={cn(
                      "nb-interactive inline-flex items-center gap-1.5 border border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold transition-colors",
                      selected
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 border border-black/30"
                      style={{ backgroundColor: STYLE_SWATCH[style] }}
                    />
                    <span>{copy.styles[style]}</span>
                  </button>
                );
              })}
            </div>

            {/* Resolution switcher */}
            <div
              role="group"
              aria-label={copy.depthGroup}
              className="flex flex-wrap items-center gap-1"
            >
              {BIT_DEPTH_ORDER.map((depth) => {
                const selected = activeBitDepth === depth;
                const label = `${depth.replace("bit", "")}-BIT`;
                return (
                  <button
                    key={depth}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleBitDepth(depth)}
                    className={cn(
                      "nb-interactive border border-[var(--nb-border)] px-1.5 py-1 font-mono text-[10px] font-bold transition-colors",
                      selected
                        ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Time of day switcher */}
            <div
              role="group"
              aria-label={copy.timeGroup}
              className="flex flex-wrap items-center gap-1"
            >
              {TIME_ORDER.map((timeKey) => {
                const selected = activeTime === timeKey;
                return (
                  <button
                    key={timeKey}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleTime(timeKey)}
                    className={cn(
                      "nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] px-2 py-1 text-[11px] font-medium transition-colors",
                      selected
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
                    )}
                  >
                    {renderTimeIcon(timeKey)}
                    <span>{copy.times[timeKey]}</span>
                  </button>
                );
              })}
            </div>

            {/* Build actions */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={buildMode === "lower"}
                onClick={() => {
                  setBuildMode((m) => (m === "build" ? "lower" : "build"));
                  playSound("click");
                }}
                className={cn(
                  "nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] px-2 py-1 text-[11px] font-medium transition-colors",
                  buildMode === "lower"
                    ? "bg-[var(--nb-warning)] text-black"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
                )}
              >
                <LayersIcon size={12} />
                <span>{buildMode === "build" ? copy.buildModeLabel : copy.lowerModeLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleRandomize}
                className="nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-medium text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]"
              >
                <RefreshIcon size={12} />
                <span>{copy.randomize}</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] leading-snug text-[var(--nb-muted)]">
            {buildMode === "build" ? copy.hintBuild : copy.hintLower}
          </p>
        </div>
      ) : null}
    </div>
  );
}
