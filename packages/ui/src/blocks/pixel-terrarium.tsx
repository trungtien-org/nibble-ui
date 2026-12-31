/**
 * @registry
 * name="pixel-terrarium"
 * type="block"
 * title="Pixel Terrarium"
 * description="Interactive living pixel-art pond terrarium with Bayer 4x4 dithering, 8/16/32/64-bit resolution scaling, four time-of-day lighting presets, volumetric sunbeams, dynamic caustics, leaping frogs, darting Koi, schooling Medaka, fluttering butterflies, ripples, feeding, fireflies, bilingual EN/VI controls, and SSR/jsdom-safe fallback."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  FlameIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  SunIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { useNibble, usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelPondTerrariumBitDepth = PixelBitDepth;
export type PixelPondTerrariumTime = "sunlit" | "golden" | "dusk" | "firefly-night";
export type PixelPondTerrariumTool = "ripple" | "feed" | "leap";
export type PixelPondTerrariumLocale = "en" | "vi";

export interface PixelPondTerrariumCanvasProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  bitDepth?: PixelPondTerrariumBitDepth;
  timeOfDay?: PixelPondTerrariumTime;
  tool?: PixelPondTerrariumTool;
  animated?: boolean;
  interactive?: boolean;
  locale?: PixelPondTerrariumLocale;
  title?: string;
  className?: string;
}

export interface PixelPondTerrariumProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  bitDepth?: PixelPondTerrariumBitDepth;
  defaultBitDepth?: PixelPondTerrariumBitDepth;
  onBitDepthChange?: (bitDepth: PixelPondTerrariumBitDepth) => void;
  timeOfDay?: PixelPondTerrariumTime;
  defaultTimeOfDay?: PixelPondTerrariumTime;
  onTimeOfDayChange?: (time: PixelPondTerrariumTime) => void;
  tool?: PixelPondTerrariumTool;
  defaultTool?: PixelPondTerrariumTool;
  onToolChange?: (tool: PixelPondTerrariumTool) => void;
  animated?: boolean;
  interactive?: boolean;
  showControls?: boolean;
  locale?: PixelPondTerrariumLocale;
  title?: string;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Resolution Table                                               */
/* -------------------------------------------------------------------------- */

const VIRTUAL_W = 480;
const VIRTUAL_H = 270;

const BIT_DEPTH_SIZES: Record<PixelPondTerrariumBitDepth, { w: number; h: number }> = {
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

const BIT_DEPTH_ORDER: readonly PixelPondTerrariumBitDepth[] = [
  "8bit",
  "16bit",
  "32bit",
  "64bit",
];

const TIME_ORDER: readonly PixelPondTerrariumTime[] = [
  "sunlit",
  "golden",
  "dusk",
  "firefly-night",
];

const TOOL_ORDER: readonly PixelPondTerrariumTool[] = ["ripple", "feed", "leap"];

type RGB = readonly [number, number, number];

/* -------------------------------------------------------------------------- */
/* Labels & Locale Strings                                                    */
/* -------------------------------------------------------------------------- */

const COPY: Record<
  PixelPondTerrariumLocale,
  {
    defaultTitle: string;
    canvasLabel: string;
    live: string;
    paused: string;
    play: string;
    pause: string;
    toolsGroup: string;
    timeGroup: string;
    depthGroup: string;
    tools: Record<PixelPondTerrariumTool, string>;
    times: Record<PixelPondTerrariumTime, string>;
    hints: Record<PixelPondTerrariumTool, string>;
  }
> = {
  en: {
    defaultTitle: "Living Pond Terrarium",
    canvasLabel: "Interactive pixel pond terrarium with frogs, Koi, Medaka fish, and butterflies",
    live: "LIVE",
    paused: "PAUSED",
    play: "Resume animation",
    pause: "Pause animation",
    toolsGroup: "Pond tool",
    timeGroup: "Time of day",
    depthGroup: "Pixel resolution",
    tools: {
      ripple: "Ripple",
      feed: "Feed",
      leap: "Leap",
    },
    times: {
      sunlit: "Sunlit",
      golden: "Golden",
      dusk: "Dusk",
      "firefly-night": "Firefly",
    },
    hints: {
      ripple: "Click the water to send ripples that startle Koi and scatter Medaka.",
      feed: "Click anywhere in the pond to drop food pellets for the Koi and Medaka.",
      leap: "Click a lily pad or water spot to make the nearest frog leap with a splash.",
    },
  },
  vi: {
    defaultTitle: "Hồ thủy sinh sống động",
    canvasLabel: "Hồ thủy sinh pixel tương tác với ếch, cá Koi, đàn Medaka và bướm",
    live: "SỐNG",
    paused: "TẠM DỪNG",
    play: "Tiếp tục chuyển động",
    pause: "Tạm dừng chuyển động",
    toolsGroup: "Công cụ",
    timeGroup: "Ánh sáng",
    depthGroup: "Độ phân giải",
    tools: {
      ripple: "Tạo sóng",
      feed: "Cho ăn",
      leap: "Ếch nhảy",
    },
    times: {
      sunlit: "Nắng trưa",
      golden: "Hoàng hôn",
      dusk: "Chạng vạng",
      "firefly-night": "Đêm đom đóm",
    },
    hints: {
      ripple: "Bấm mặt nước để tạo sóng làm cá Koi giật mình và đàn Medaka tán loạn.",
      feed: "Bấm xuống hồ để thả thức ăn thu hút cá Koi và đàn Medaka bơi lại đớp.",
      leap: "Bấm lá súng hoặc mặt nước để chú ếch gần nhất nhảy vọt tạo sóng.",
    },
  },
};

/* -------------------------------------------------------------------------- */
/* Color & Noise Utilities                                                    */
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

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], k)),
    Math.round(lerp(a[1], b[1], k)),
    Math.round(lerp(a[2], b[2], k)),
  ];
}

function pointInPoly(px: number, py: number, poly: readonly (readonly [number, number])[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 + 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/* -------------------------------------------------------------------------- */
/* Time-of-Day Palettes                                                       */
/* -------------------------------------------------------------------------- */

interface TerrariumPalette {
  waterDeep: readonly RGB[];
  waterShallow: readonly RGB[];
  causticColor: RGB;
  causticStrength: number;
  sunbeamColor: RGB;
  sunbeamStrength: number;
  sparkleColor: RGB;
  sparkleAlpha: number;
  rippleLight: RGB;
  rippleDark: RGB;
  shadowTint: RGB;
  stoneDark: RGB;
  stoneMid: RGB;
  stoneLight: RGB;
  stoneHighlight: RGB;
  mossDark: RGB;
  mossMid: RGB;
  mossLight: RGB;
  grassBright: RGB;
  woodDark: RGB;
  woodMid: RGB;
  woodLight: RGB;
  woodMoss: RGB;
  lanternGlow: number;
  lanternCore: RGB;
  lanternHalo: RGB;
  fireflyCount: number;
  tintOverlay: RGB;
  tintAlpha: number;
  petalShade: number;
  leafShade: number;
  koiShadowAlpha: number;
  sparkleThreshold: number;
  ambientLight: number;
}

const PALETTES: Record<PixelPondTerrariumTime, TerrariumPalette> = {
  sunlit: {
    waterDeep: [hexToRgb("#0c2c30"), hexToRgb("#114042"), hexToRgb("#1a5c58"), hexToRgb("#267e70")],
    waterShallow: [hexToRgb("#227e6f"), hexToRgb("#31ab8f"), hexToRgb("#50cfa7"), hexToRgb("#86ecc4")],
    causticColor: hexToRgb("#baffde"),
    causticStrength: 0.42,
    sunbeamColor: hexToRgb("#fffad6"),
    sunbeamStrength: 0.16,
    sparkleColor: hexToRgb("#fffff0"),
    sparkleAlpha: 0.92,
    rippleLight: hexToRgb("#d6fff0"),
    rippleDark: hexToRgb("#104443"),
    shadowTint: hexToRgb("#071e22"),
    stoneDark: hexToRgb("#263532"),
    stoneMid: hexToRgb("#3f544e"),
    stoneLight: hexToRgb("#647e73"),
    stoneHighlight: hexToRgb("#8ca896"),
    mossDark: hexToRgb("#244521"),
    mossMid: hexToRgb("#3f6f2c"),
    mossLight: hexToRgb("#689e3c"),
    grassBright: hexToRgb("#98c84e"),
    woodDark: hexToRgb("#514a35"),
    woodMid: hexToRgb("#827858"),
    woodLight: hexToRgb("#aea379"),
    woodMoss: hexToRgb("#638640"),
    lanternGlow: 0,
    lanternCore: hexToRgb("#3c4b43"),
    lanternHalo: hexToRgb("#ffcf6b"),
    fireflyCount: 0,
    tintOverlay: hexToRgb("#ffffff"),
    tintAlpha: 0,
    petalShade: 1.0,
    leafShade: 1.0,
    koiShadowAlpha: 0.34,
    sparkleThreshold: 0.85,
    ambientLight: 1.0,
  },
  golden: {
    waterDeep: [hexToRgb("#112830"), hexToRgb("#183c42"), hexToRgb("#255755"), hexToRgb("#3d7567")],
    waterShallow: [hexToRgb("#2f7466"), hexToRgb("#4c9a80"), hexToRgb("#79bd90"), hexToRgb("#c8df9e")],
    causticColor: hexToRgb("#ffe6a8"),
    causticStrength: 0.44,
    sunbeamColor: hexToRgb("#ffc678"),
    sunbeamStrength: 0.24,
    sparkleColor: hexToRgb("#fff0bf"),
    sparkleAlpha: 0.95,
    rippleLight: hexToRgb("#ffedc2"),
    rippleDark: hexToRgb("#163136"),
    shadowTint: hexToRgb("#161b26"),
    stoneDark: hexToRgb("#33312d"),
    stoneMid: hexToRgb("#585245"),
    stoneLight: hexToRgb("#887b61"),
    stoneHighlight: hexToRgb("#c2a87c"),
    mossDark: hexToRgb("#2a421f"),
    mossMid: hexToRgb("#4d6b28"),
    mossLight: hexToRgb("#819639"),
    grassBright: hexToRgb("#bbb44e"),
    woodDark: hexToRgb("#4b3928"),
    woodMid: hexToRgb("#7c5f40"),
    woodLight: hexToRgb("#ba915e"),
    woodMoss: hexToRgb("#6e7e36"),
    lanternGlow: 0.45,
    lanternCore: hexToRgb("#ffd97d"),
    lanternHalo: hexToRgb("#ffab47"),
    fireflyCount: 3,
    tintOverlay: hexToRgb("#ffad5c"),
    tintAlpha: 0.14,
    petalShade: 0.96,
    leafShade: 0.92,
    koiShadowAlpha: 0.36,
    sparkleThreshold: 0.84,
    ambientLight: 0.92,
  },
  dusk: {
    waterDeep: [hexToRgb("#081928"), hexToRgb("#0e2b3c"), hexToRgb("#164151"), hexToRgb("#1e5b68")],
    waterShallow: [hexToRgb("#1b5762"), hexToRgb("#26757f"), hexToRgb("#3c969c"), hexToRgb("#63bbb8")],
    causticColor: hexToRgb("#8ce4e8"),
    causticStrength: 0.28,
    sunbeamColor: hexToRgb("#9da8ff"),
    sunbeamStrength: 0.11,
    sparkleColor: hexToRgb("#d6ecff"),
    sparkleAlpha: 0.72,
    rippleLight: hexToRgb("#9be2eb"),
    rippleDark: hexToRgb("#071521"),
    shadowTint: hexToRgb("#060f1c"),
    stoneDark: hexToRgb("#1c2432"),
    stoneMid: hexToRgb("#2f3c4e"),
    stoneLight: hexToRgb("#4a5c72"),
    stoneHighlight: hexToRgb("#6d839b"),
    mossDark: hexToRgb("#162c25"),
    mossMid: hexToRgb("#244836"),
    mossLight: hexToRgb("#396845"),
    grassBright: hexToRgb("#548550"),
    woodDark: hexToRgb("#2c2a32"),
    woodMid: hexToRgb("#4b4650"),
    woodLight: hexToRgb("#6c636c"),
    woodMoss: hexToRgb("#385441"),
    lanternGlow: 0.85,
    lanternCore: hexToRgb("#ffea9e"),
    lanternHalo: hexToRgb("#ff9a3d"),
    fireflyCount: 10,
    tintOverlay: hexToRgb("#28305a"),
    tintAlpha: 0.26,
    petalShade: 0.76,
    leafShade: 0.72,
    koiShadowAlpha: 0.42,
    sparkleThreshold: 0.88,
    ambientLight: 0.72,
  },
  "firefly-night": {
    waterDeep: [hexToRgb("#040e19"), hexToRgb("#081c2b"), hexToRgb("#0d2c3d"), hexToRgb("#143f50")],
    waterShallow: [hexToRgb("#123d4b"), hexToRgb("#1b5664"), hexToRgb("#287481"), hexToRgb("#469ba2")],
    causticColor: hexToRgb("#70d6d4"),
    causticStrength: 0.2,
    sunbeamColor: hexToRgb("#94beff"),
    sunbeamStrength: 0.08,
    sparkleColor: hexToRgb("#c8f2ff"),
    sparkleAlpha: 0.65,
    rippleLight: hexToRgb("#7ad9df"),
    rippleDark: hexToRgb("#040b14"),
    shadowTint: hexToRgb("#030812"),
    stoneDark: hexToRgb("#131b26"),
    stoneMid: hexToRgb("#202c3d"),
    stoneLight: hexToRgb("#34465d"),
    stoneHighlight: hexToRgb("#516882"),
    mossDark: hexToRgb("#0d1e1b"),
    mossMid: hexToRgb("#17332a"),
    mossLight: hexToRgb("#264c38"),
    grassBright: hexToRgb("#386844"),
    woodDark: hexToRgb("#1c1d26"),
    woodMid: hexToRgb("#30313e"),
    woodLight: hexToRgb("#474857"),
    woodMoss: hexToRgb("#233a32"),
    lanternGlow: 1.0,
    lanternCore: hexToRgb("#fff5ba"),
    lanternHalo: hexToRgb("#ff9e32"),
    fireflyCount: 16,
    tintOverlay: hexToRgb("#0b1830"),
    tintAlpha: 0.34,
    petalShade: 0.62,
    leafShade: 0.58,
    koiShadowAlpha: 0.45,
    sparkleThreshold: 0.9,
    ambientLight: 0.56,
  },
};

/* -------------------------------------------------------------------------- */
/* Scene Geometry (480x270 Virtual Coordinates)                               */
/* -------------------------------------------------------------------------- */

interface LilyPadDef {
  id: number;
  x: number;
  y: number;
  r: number;
  notchAngle: number;
  tilt: number;
  hasLotus?: boolean;
  lotusScale?: number;
  tone: number; // 0 dark, 1 mid, 2 bright
}

const LILY_PADS: readonly LilyPadDef[] = [
  { id: 0, x: 148, y: 120, r: 15, notchAngle: -0.7, tilt: 0.78, hasLotus: true, lotusScale: 0.95, tone: 1 },
  { id: 1, x: 132, y: 147, r: 14, notchAngle: 2.3, tilt: 0.74, tone: 1 },
  { id: 2, x: 129, y: 176, r: 16, notchAngle: 0.9, tilt: 0.75, hasLotus: true, lotusScale: 1.08, tone: 2 },
  { id: 3, x: 164, y: 156, r: 12, notchAngle: -1.6, tilt: 0.76, tone: 0 },
  { id: 4, x: 178, y: 136, r: 13, notchAngle: -0.2, tilt: 0.76, tone: 1 },
  { id: 5, x: 179, y: 175, r: 12, notchAngle: 1.6, tilt: 0.75, tone: 0 },
  { id: 6, x: 204, y: 165, r: 12, notchAngle: -2.2, tilt: 0.76, tone: 1 },
  { id: 7, x: 156, y: 196, r: 14, notchAngle: 0.4, tilt: 0.74, tone: 2 },
  { id: 8, x: 235, y: 124, r: 18, notchAngle: -0.95, tilt: 0.76, tone: 2 },
  { id: 9, x: 332, y: 18, r: 14, notchAngle: 1.35, tilt: 0.72, tone: 2 },
  { id: 10, x: 356, y: 22, r: 9, notchAngle: -0.5, tilt: 0.72, tone: 1 },
];

// Frog-friendly pads (exclude lotus pads 0 & 2 and tiny corner pad 10)
const FROG_PAD_IDS: readonly number[] = [1, 3, 4, 5, 6, 7, 8];

const LEFT_BANK_POLY: readonly (readonly [number, number])[] = [
  [-2, -2],
  [124, -2],
  [112, 34],
  [92, 68],
  [84, 108],
  [64, 146],
  [28, 174],
  [-2, 188],
];

const DOCK_POLY: readonly (readonly [number, number])[] = [
  [370, -4],
  [484, -4],
  [484, 118],
  [448, 96],
  [408, 60],
  [378, 22],
];

const BOTTOM_BANK_POLY: readonly (readonly [number, number])[] = [
  [118, 274],
  [148, 232],
  [192, 220],
  [208, 198],
  [252, 192],
  [298, 200],
  [316, 228],
  [364, 226],
  [408, 240],
  [444, 234],
  [484, 240],
  [484, 274],
];

const BOTTOM_LEFT_BUSH_POLY: readonly (readonly [number, number])[] = [
  [-2, 226],
  [26, 220],
  [54, 232],
  [86, 244],
  [118, 274],
  [-2, 274],
];

interface BoulderDef {
  x: number;
  y: number;
  rx: number;
  ry: number;
  shade: number; // 0 dark deep, 1 mid, 2 shallow bright
  moss: boolean;
  submerged: boolean;
}

const BOULDERS: readonly BoulderDef[] = [
  // Deep left submerged rocks
  { x: 186, y: 34, rx: 22, ry: 13, shade: 0, moss: false, submerged: true },
  { x: 96, y: 156, rx: 20, ry: 14, shade: 0, moss: true, submerged: true },
  { x: 52, y: 184, rx: 24, ry: 15, shade: 0, moss: true, submerged: true },
  { x: 112, y: 208, rx: 26, ry: 16, shade: 1, moss: true, submerged: true },
  { x: 224, y: 196, rx: 22, ry: 12, shade: 1, moss: true, submerged: true },
  // Sunlit right shallow rock ledge & boulders descending from the dock
  { x: 358, y: 66, rx: 28, ry: 19, shade: 2, moss: true, submerged: true },
  { x: 318, y: 84, rx: 26, ry: 18, shade: 2, moss: false, submerged: true },
  { x: 294, y: 108, rx: 22, ry: 16, shade: 1, moss: false, submerged: true },
  { x: 340, y: 106, rx: 26, ry: 20, shade: 2, moss: false, submerged: true },
  { x: 386, y: 86, rx: 22, ry: 16, shade: 2, moss: true, submerged: true },
  { x: 408, y: 108, rx: 26, ry: 17, shade: 2, moss: true, submerged: true },
  { x: 440, y: 126, rx: 22, ry: 16, shade: 2, moss: true, submerged: true },
  { x: 378, y: 138, rx: 28, ry: 20, shade: 2, moss: false, submerged: true },
  { x: 422, y: 162, rx: 24, ry: 17, shade: 2, moss: false, submerged: true },
  { x: 318, y: 156, rx: 22, ry: 14, shade: 1, moss: false, submerged: true },
  { x: 368, y: 198, rx: 28, ry: 16, shade: 1, moss: true, submerged: true },
  { x: 416, y: 214, rx: 24, ry: 15, shade: 1, moss: true, submerged: true },
  { x: 462, y: 198, rx: 22, ry: 17, shade: 1, moss: true, submerged: true },
  // Left stone ledge around lantern
  { x: 74, y: 76, rx: 18, ry: 11, shade: 1, moss: true, submerged: false },
  { x: 38, y: 154, rx: 19, ry: 12, shade: 0, moss: true, submerged: false },
];

interface CattailDef {
  x: number;
  baseY: number;
  height: number;
  lean: number;
  hasHead: boolean;
  phase: number;
}

const CATTAILS: readonly CattailDef[] = [
  // Top-left reeds behind lily pads
  { x: 96, baseY: 54, height: 34, lean: 2, hasHead: true, phase: 0.2 },
  { x: 108, baseY: 48, height: 40, lean: -1, hasHead: false, phase: 0.9 },
  { x: 119, baseY: 52, height: 36, lean: 3, hasHead: true, phase: 1.5 },
  { x: 132, baseY: 44, height: 34, lean: 2, hasHead: false, phase: 2.1 },
  { x: 146, baseY: 48, height: 38, lean: -2, hasHead: true, phase: 2.8 },
  { x: 160, baseY: 56, height: 30, lean: 3, hasHead: false, phase: 3.4 },
  { x: 174, baseY: 62, height: 28, lean: 1, hasHead: true, phase: 4.1 },
  { x: 186, baseY: 68, height: 24, lean: -2, hasHead: false, phase: 4.7 },
  // Bottom-center mossy peninsula reeds & cattails
  { x: 205, baseY: 212, height: 32, lean: -3, hasHead: true, phase: 0.5 },
  { x: 217, baseY: 206, height: 36, lean: -1, hasHead: false, phase: 1.2 },
  { x: 229, baseY: 203, height: 30, lean: 1, hasHead: true, phase: 1.9 },
  { x: 244, baseY: 201, height: 35, lean: 2, hasHead: true, phase: 2.6 },
  { x: 258, baseY: 203, height: 32, lean: -1, hasHead: false, phase: 3.3 },
  { x: 274, baseY: 206, height: 38, lean: 2, hasHead: true, phase: 4.0 },
  { x: 288, baseY: 210, height: 31, lean: 3, hasHead: true, phase: 4.8 },
  { x: 299, baseY: 216, height: 26, lean: 4, hasHead: false, phase: 5.5 },
];

interface IrisDef {
  x: number;
  y: number;
  scale: number;
  phase: number;
}

const IRISES: readonly IrisDef[] = [
  { x: 46, y: 112, scale: 1.05, phase: 0.4 },
  { x: 64, y: 122, scale: 0.9, phase: 1.3 },
  { x: 54, y: 136, scale: 1.1, phase: 2.1 },
  { x: 16, y: 146, scale: 0.85, phase: 3.0 },
  { x: 185, y: 238, scale: 0.95, phase: 0.9 },
  { x: 200, y: 248, scale: 0.88, phase: 2.4 },
  { x: 242, y: 244, scale: 0.92, phase: 3.8 },
];

interface FlowerDef {
  x: number;
  y: number;
  kind: "daisy" | "pink" | "butter" | "blue";
  size: number;
}

const FLOWERS: readonly FlowerDef[] = [
  // Top-left wildflowers nestled around lantern & irises
  { x: 10, y: 66, kind: "daisy", size: 2.3 },
  { x: 18, y: 72, kind: "blue", size: 2.4 },
  { x: 12, y: 78, kind: "daisy", size: 2.1 },
  { x: 26, y: 78, kind: "blue", size: 2.0 },
  { x: 74, y: 88, kind: "blue", size: 2.4 },
  { x: 82, y: 95, kind: "daisy", size: 2.3 },
  { x: 88, y: 103, kind: "daisy", size: 2.0 },
  { x: 14, y: 112, kind: "daisy", size: 2.4 },
  { x: 22, y: 118, kind: "daisy", size: 2.1 },
  { x: 30, y: 104, kind: "butter", size: 1.8 },
  { x: 36, y: 96, kind: "blue", size: 2.3 },
  { x: 66, y: 102, kind: "butter", size: 2.1 },
  { x: 72, y: 112, kind: "blue", size: 2.2 },
  // Lush foreground wildflower meadow carpet (dense clusters matching reference)
  { x: 138, y: 248, kind: "daisy", size: 2.4 },
  { x: 146, y: 241, kind: "daisy", size: 2.8 },
  { x: 154, y: 248, kind: "blue", size: 2.2 },
  { x: 158, y: 235, kind: "daisy", size: 2.9 },
  { x: 164, y: 244, kind: "daisy", size: 2.5 },
  { x: 168, y: 254, kind: "daisy", size: 2.6 },
  { x: 176, y: 240, kind: "butter", size: 2.2 },
  { x: 181, y: 249, kind: "daisy", size: 2.7 },
  { x: 188, y: 257, kind: "daisy", size: 3.1 },
  { x: 196, y: 243, kind: "daisy", size: 2.4 },
  { x: 204, y: 258, kind: "pink", size: 3.4 },
  { x: 210, y: 246, kind: "daisy", size: 2.6 },
  { x: 217, y: 252, kind: "daisy", size: 2.3 },
  { x: 223, y: 256, kind: "pink", size: 4.0 },
  { x: 230, y: 242, kind: "daisy", size: 3.0 },
  { x: 236, y: 251, kind: "butter", size: 2.2 },
  { x: 240, y: 261, kind: "daisy", size: 2.7 },
  { x: 248, y: 248, kind: "daisy", size: 3.0 },
  { x: 255, y: 256, kind: "daisy", size: 2.6 },
  { x: 262, y: 244, kind: "pink", size: 3.4 },
  { x: 268, y: 252, kind: "daisy", size: 2.8 },
  { x: 274, y: 260, kind: "butter", size: 2.4 },
  { x: 280, y: 246, kind: "daisy", size: 2.5 },
  { x: 287, y: 252, kind: "daisy", size: 3.1 },
  { x: 294, y: 259, kind: "butter", size: 2.1 },
  { x: 300, y: 263, kind: "daisy", size: 2.6 },
  { x: 308, y: 254, kind: "daisy", size: 2.9 },
  { x: 315, y: 247, kind: "daisy", size: 2.4 },
  { x: 320, y: 258, kind: "daisy", size: 2.7 },
  { x: 327, y: 245, kind: "pink", size: 4.0 },
  { x: 334, y: 254, kind: "daisy", size: 2.8 },
  { x: 340, y: 260, kind: "daisy", size: 3.0 },
  { x: 347, y: 242, kind: "daisy", size: 2.5 },
  { x: 353, y: 249, kind: "butter", size: 2.2 },
  { x: 359, y: 256, kind: "daisy", size: 3.1 },
  { x: 366, y: 244, kind: "daisy", size: 2.7 },
  { x: 372, y: 250, kind: "pink", size: 3.4 },
  { x: 379, y: 259, kind: "daisy", size: 2.6 },
  { x: 386, y: 246, kind: "butter", size: 2.3 },
  { x: 392, y: 254, kind: "daisy", size: 2.9 },
  { x: 400, y: 250, kind: "daisy", size: 3.0 },
  { x: 406, y: 260, kind: "daisy", size: 2.5 },
  { x: 414, y: 254, kind: "daisy", size: 2.8 },
  { x: 422, y: 261, kind: "butter", size: 2.2 },
  { x: 430, y: 252, kind: "pink", size: 3.3 },
];

const BUTTERFLY_PERCHES: readonly (readonly [number, number])[] = [
  [54, 108],
  [222, 248],
  [372, 242],
  [162, 232],
  [326, 240],
  [68, 126],
];

const SPARKLE_SPOTS: readonly (readonly [number, number, number])[] = [
  [224, 145, 0.0],
  [252, 134, 1.3],
  [308, 118, 2.7],
  [352, 86, 4.1],
  [330, 148, 0.8],
  [272, 166, 3.5],
  [196, 114, 5.1],
  [394, 138, 2.1],
  [214, 78, 4.6],
  [104, 186, 1.9],
  [302, 54, 3.1],
];

/* -------------------------------------------------------------------------- */
/* Simulation State                                                           */
/* -------------------------------------------------------------------------- */

interface Ripple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxR: number;
  strength: number;
}

interface FoodPellet {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  bobPhase: number;
}

interface FrogState {
  id: number;
  padId: number;
  x: number;
  y: number;
  facing: number;
  variant: "green" | "teal";
  state: "idle" | "crouch" | "leap" | "swim";
  stateTimer: number;
  cooldown: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetPadId: number | null;
  jumpDuration: number;
  jumpHeight: number;
  breathPhase: number;
}

interface SpinePoint {
  x: number;
  y: number;
}

interface KoiState {
  id: number;
  kind: "orange" | "white";
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  speed: number;
  baseSpeed: number;
  panicTimer: number;
  targetX: number;
  targetY: number;
  retargetTimer: number;
  swimPhase: number;
  spine: SpinePoint[];
}

interface MedakaState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  panicTimer: number;
  phase: number;
  tint: number;
}

interface ButterflyState {
  x: number;
  y: number;
  homeIdx: number;
  targetIdx: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  state: "perched" | "flying";
  timer: number;
  flightDur: number;
  wingPhase: number;
  color: "yellow" | "cream" | "peach";
}

interface StriderState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  pauseTimer: number;
  rippleTimer: number;
}

interface FireflyState {
  baseX: number;
  baseY: number;
  phaseX: number;
  phaseY: number;
  speedX: number;
  speedY: number;
  blinkPhase: number;
  blinkSpeed: number;
  radius: number;
}

interface TerrariumSim {
  time: number;
  ripples: Ripple[];
  foods: FoodPellet[];
  frogs: FrogState[];
  koi: KoiState[];
  medaka: MedakaState[];
  butterflies: ButterflyState[];
  strider: StriderState;
  fireflies: FireflyState[];
  ambientRippleTimer: number;
}

function makeSpine(x: number, y: number, angle: number, count: number, spacing: number): SpinePoint[] {
  const pts: SpinePoint[] = [];
  for (let i = 0; i < count; i++) {
    pts.push({
      x: x - Math.cos(angle) * i * spacing,
      y: y - Math.sin(angle) * i * spacing,
    });
  }
  return pts;
}

function createInitialSim(): TerrariumSim {
  const pad1 = LILY_PADS[1];
  const pad7 = LILY_PADS[7];

  const frogs: FrogState[] = [
    {
      id: 0,
      padId: pad1.id,
      x: pad1.x,
      y: pad1.y - 1,
      facing: 0.45,
      variant: "teal",
      state: "idle",
      stateTimer: 0,
      cooldown: 4.5,
      startX: pad1.x,
      startY: pad1.y - 1,
      targetX: pad1.x,
      targetY: pad1.y - 1,
      targetPadId: pad1.id,
      jumpDuration: 0.72,
      jumpHeight: 28,
      breathPhase: 0.3,
    },
    {
      id: 1,
      padId: pad7.id,
      x: pad7.x,
      y: pad7.y - 1,
      facing: -0.65,
      variant: "green",
      state: "idle",
      stateTimer: 0,
      cooldown: 2.3,
      startX: pad7.x,
      startY: pad7.y - 1,
      targetX: pad7.x,
      targetY: pad7.y - 1,
      targetPadId: pad7.id,
      jumpDuration: 0.76,
      jumpHeight: 32,
      breathPhase: 1.9,
    },
  ];

  const koi: KoiState[] = [
    {
      id: 0,
      kind: "orange",
      x: 288,
      y: 170,
      vx: 14,
      vy: -3,
      angle: -0.22,
      speed: 14,
      baseSpeed: 13,
      panicTimer: 0,
      targetX: 356,
      targetY: 158,
      retargetTimer: 3.2,
      swimPhase: 0.2,
      spine: makeSpine(288, 170, -0.22, 8, 4.4),
    },
    {
      id: 1,
      kind: "white",
      x: 344,
      y: 162,
      vx: 11,
      vy: -1,
      angle: -0.08,
      speed: 11,
      baseSpeed: 11,
      panicTimer: 0,
      targetX: 398,
      targetY: 138,
      retargetTimer: 4.1,
      swimPhase: 2.6,
      spine: makeSpine(344, 162, -0.08, 8, 4.2),
    },
  ];

  const medaka: MedakaState[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const dist = 10 + (i % 4) * 9;
    const cx = 376 + Math.cos(a) * dist;
    const cy = 114 + Math.sin(a) * dist * 0.68;
    medaka.push({
      x: cx,
      y: cy,
      vx: Math.cos(a + 1.2) * 14,
      vy: Math.sin(a + 1.2) * 10,
      panicTimer: 0,
      phase: i * 0.77,
      tint: i % 3,
    });
  }

  const butterflies: ButterflyState[] = [
    {
      x: BUTTERFLY_PERCHES[0][0],
      y: BUTTERFLY_PERCHES[0][1],
      homeIdx: 0,
      targetIdx: 1,
      startX: BUTTERFLY_PERCHES[0][0],
      startY: BUTTERFLY_PERCHES[0][1],
      ctrlX: 140,
      ctrlY: 130,
      state: "perched",
      timer: 3.1,
      flightDur: 3.6,
      wingPhase: 0.4,
      color: "cream",
    },
    {
      x: BUTTERFLY_PERCHES[1][0],
      y: BUTTERFLY_PERCHES[1][1],
      homeIdx: 1,
      targetIdx: 2,
      startX: BUTTERFLY_PERCHES[1][0],
      startY: BUTTERFLY_PERCHES[1][1],
      ctrlX: 295,
      ctrlY: 180,
      state: "perched",
      timer: 1.6,
      flightDur: 3.4,
      wingPhase: 2.1,
      color: "yellow",
    },
    {
      x: BUTTERFLY_PERCHES[2][0],
      y: BUTTERFLY_PERCHES[2][1],
      homeIdx: 2,
      targetIdx: 0,
      startX: BUTTERFLY_PERCHES[2][0],
      startY: BUTTERFLY_PERCHES[2][1],
      ctrlX: 230,
      ctrlY: 145,
      state: "perched",
      timer: 5.2,
      flightDur: 4.1,
      wingPhase: 3.7,
      color: "peach",
    },
  ];

  const fireflies: FireflyState[] = [];
  for (let i = 0; i < 16; i++) {
    fireflies.push({
      baseX: 28 + hash2(i, 1, 91) * 424,
      baseY: 28 + hash2(i, 2, 91) * 204,
      phaseX: hash2(i, 3, 91) * Math.PI * 2,
      phaseY: hash2(i, 4, 91) * Math.PI * 2,
      speedX: 0.28 + hash2(i, 5, 91) * 0.32,
      speedY: 0.22 + hash2(i, 6, 91) * 0.28,
      blinkPhase: hash2(i, 7, 91) * Math.PI * 2,
      blinkSpeed: 1.2 + hash2(i, 8, 91) * 1.4,
      radius: 14 + hash2(i, 9, 91) * 24,
    });
  }

  return {
    time: 0,
    ripples: [
      { x: 186, y: 80, age: 0.3, maxAge: 2.4, maxR: 22, strength: 0.65 },
      { x: 342, y: 92, age: 1.0, maxAge: 2.2, maxR: 18, strength: 0.55 },
    ],
    foods: [],
    frogs,
    koi,
    medaka,
    butterflies,
    strider: {
      x: 262,
      y: 126,
      targetX: 248,
      targetY: 132,
      pauseTimer: 1.2,
      rippleTimer: 0.8,
    },
    fireflies,
    ambientRippleTimer: 1.6,
  };
}

function addRipple(sim: TerrariumSim, x: number, y: number, maxR = 26, strength = 0.85, maxAge = 2.1): void {
  sim.ripples.push({ x, y, age: 0, maxAge, maxR, strength });
  if (sim.ripples.length > 22) {
    sim.ripples.shift();
  }
}

function startlePond(sim: TerrariumSim, x: number, y: number, radius: number, strength = 1.0): void {
  for (const k of sim.koi) {
    const dx = k.x - x;
    const dy = k.y - y;
    const dist = Math.hypot(dx, dy);
    if (dist < radius) {
      const ang = dist > 1 ? Math.atan2(dy, dx) : k.angle;
      const fleeSpeed = 76 * strength;
      k.vx = Math.cos(ang) * fleeSpeed;
      k.vy = Math.sin(ang) * fleeSpeed;
      k.angle = ang;
      k.panicTimer = 1.35 + (1 - dist / radius) * 0.6;
      k.targetX = clamp(k.x + Math.cos(ang) * 140, 200, 444);
      k.targetY = clamp(k.y + Math.sin(ang) * 90, 56, 202);
    }
  }
  for (const m of sim.medaka) {
    const dx = m.x - x;
    const dy = m.y - y;
    const dist = Math.hypot(dx, dy);
    if (dist < radius * 1.15) {
      const ang = dist > 1 ? Math.atan2(dy, dx) : m.phase;
      m.vx = Math.cos(ang) * 68;
      m.vy = Math.sin(ang) * 68;
      m.panicTimer = 1.2;
    }
  }
  for (const b of sim.butterflies) {
    if (b.state === "perched" && Math.hypot(b.x - x, b.y - y) < radius * 0.9) {
      launchButterfly(b, sim.time);
    }
  }
}

function launchButterfly(b: ButterflyState, seedTime: number): void {
  const candidates = BUTTERFLY_PERCHES.map((_, idx) => idx).filter((idx) => idx !== b.homeIdx);
  const pickIdx = candidates[Math.floor((Math.sin(seedTime * 7.3 + b.homeIdx * 2.1) * 0.5 + 0.5) * candidates.length) % candidates.length];
  const dest = BUTTERFLY_PERCHES[pickIdx];
  b.startX = b.x;
  b.startY = b.y;
  b.targetIdx = pickIdx;
  b.ctrlX = (b.x + dest[0]) * 0.5 + Math.sin(seedTime * 3.1) * 58;
  b.ctrlY = Math.min(b.y, dest[1]) - 42 - Math.abs(Math.cos(seedTime * 2.3)) * 28;
  b.state = "flying";
  b.timer = 0;
  b.flightDur = 3.0 + (Math.abs(Math.sin(seedTime * 5.2)) * 1.4);
}

function triggerFrogLeap(_sim: TerrariumSim, frog: FrogState, targetX: number, targetY: number, targetPadId: number | null): void {
  frog.startX = frog.x;
  frog.startY = frog.y;
  frog.targetX = clamp(targetX, 114, 420);
  frog.targetY = clamp(targetY, 64, 212);
  frog.targetPadId = targetPadId;
  frog.facing = Math.atan2(frog.targetY - frog.y, frog.targetX - frog.x);
  frog.state = "crouch";
  frog.stateTimer = 0;
  frog.jumpDuration = clamp(0.45 + Math.hypot(frog.targetX - frog.x, frog.targetY - frog.y) / 145, 0.48, 0.85);
  frog.jumpHeight = clamp(18 + Math.hypot(frog.targetX - frog.x, frog.targetY - frog.y) * 0.28, 18, 42);
}

function isWaterPoint(x: number, y: number): boolean {
  if (x < 6 || x > VIRTUAL_W - 6 || y < 6 || y > VIRTUAL_H - 6) return false;
  if (pointInPoly(x, y, LEFT_BANK_POLY)) return false;
  if (pointInPoly(x, y, DOCK_POLY)) return false;
  if (pointInPoly(x, y, BOTTOM_BANK_POLY)) return false;
  if (pointInPoly(x, y, BOTTOM_LEFT_BUSH_POLY)) return false;
  return true;
}

function stepSimulation(sim: TerrariumSim, dt: number): void {
  if (dt <= 0) return;
  const step = Math.min(dt, 0.05);
  sim.time += step;

  // Ambient gentle water ripples
  sim.ambientRippleTimer -= step;
  if (sim.ambientRippleTimer <= 0) {
    sim.ambientRippleTimer = 2.4 + Math.sin(sim.time * 1.7) * 0.8;
    const rx = 180 + (hash2(Math.floor(sim.time * 10), 1, 17) * 230);
    const ry = 60 + (hash2(Math.floor(sim.time * 10), 2, 17) * 145);
    if (isWaterPoint(rx, ry)) {
      addRipple(sim, rx, ry, 18, 0.48, 2.2);
    }
  }

  // Update ripples
  for (let i = sim.ripples.length - 1; i >= 0; i--) {
    sim.ripples[i].age += step;
    if (sim.ripples[i].age >= sim.ripples[i].maxAge) {
      sim.ripples.splice(i, 1);
    }
  }

  // Update food pellets
  for (let i = sim.foods.length - 1; i >= 0; i--) {
    sim.foods[i].age += step;
    sim.foods[i].x += Math.sin(sim.time * 0.9 + sim.foods[i].bobPhase) * 1.4 * step;
    if (sim.foods[i].age >= sim.foods[i].maxAge) {
      sim.foods.splice(i, 1);
    }
  }

  // Update water strider (pond fly)
  const st = sim.strider;
  st.rippleTimer -= step;
  if (st.pauseTimer > 0) {
    st.pauseTimer -= step;
    if (st.pauseTimer <= 0) {
      st.targetX = 225 + hash2(Math.floor(sim.time * 5), 3, 29) * 86;
      st.targetY = 92 + hash2(Math.floor(sim.time * 5), 4, 29) * 66;
    }
  } else {
    const dx = st.targetX - st.x;
    const dy = st.targetY - st.y;
    const d = Math.hypot(dx, dy);
    if (d < 3) {
      st.pauseTimer = 1.4 + hash2(Math.floor(sim.time * 7), 5, 29) * 1.5;
    } else {
      st.x += (dx / d) * 32 * step;
      st.y += (dy / d) * 32 * step;
      if (st.rippleTimer <= 0) {
        addRipple(sim, st.x, st.y, 11, 0.35, 1.3);
        st.rippleTimer = 0.48;
      }
    }
  }

  // Update frogs
  for (const frog of sim.frogs) {
    frog.breathPhase += step * 3.1;
    if (frog.state === "idle") {
      frog.cooldown -= step;
      if (frog.cooldown <= 0) {
        const choices = FROG_PAD_IDS.filter((id) => id !== frog.padId);
        const targetId = choices[Math.floor(hash2(Math.floor(sim.time * 13), frog.id, 73) * choices.length) % choices.length];
        const dest = LILY_PADS[targetId];
        triggerFrogLeap(sim, frog, dest.x, dest.y - 1, dest.id);
      }
    } else if (frog.state === "crouch") {
      frog.stateTimer += step;
      if (frog.stateTimer >= 0.3) {
        frog.state = "leap";
        frog.stateTimer = 0;
        addRipple(sim, frog.startX, frog.startY + 2, 16, 0.55, 1.6);
      }
    } else if (frog.state === "leap") {
      frog.stateTimer += step;
      const t = clamp(frog.stateTimer / frog.jumpDuration, 0, 1);
      frog.x = lerp(frog.startX, frog.targetX, t);
      frog.y = lerp(frog.startY, frog.targetY, t);
      if (t >= 1) {
        if (frog.targetPadId !== null) {
          frog.padId = frog.targetPadId;
          frog.state = "idle";
          frog.cooldown = 3.8 + hash2(Math.floor(sim.time * 9), frog.id + 4, 73) * 3.8;
          addRipple(sim, frog.x, frog.y + 3, 28, 0.85, 2.2);
          startlePond(sim, frog.x, frog.y, 128, 0.95);
        } else {
          // Splashed in open water -> short swim then hop back to nearest lily pad
          frog.state = "swim";
          frog.stateTimer = 0;
          addRipple(sim, frog.x, frog.y, 34, 1.0, 2.5);
          startlePond(sim, frog.x, frog.y, 145, 1.05);
        }
      }
    } else if (frog.state === "swim") {
      frog.stateTimer += step;
      if (frog.stateTimer >= 0.9) {
        let nearest = LILY_PADS[FROG_PAD_IDS[0]];
        let bestD = Infinity;
        for (const id of FROG_PAD_IDS) {
          const p = LILY_PADS[id];
          const d = Math.hypot(p.x - frog.x, p.y - frog.y);
          if (d < bestD) {
            bestD = d;
            nearest = p;
          }
        }
        triggerFrogLeap(sim, frog, nearest.x, nearest.y - 1, nearest.id);
      }
    }
  }

  // Update Koi
  for (const k of sim.koi) {
    k.panicTimer = Math.max(0, k.panicTimer - step);
    k.retargetTimer -= step;

    let desiredX = k.targetX;
    let desiredY = k.targetY;
    let seekingFood = false;

    if (sim.foods.length > 0 && k.panicTimer <= 0.1) {
      let bestFoodIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < sim.foods.length; i++) {
        const f = sim.foods[i];
        const d = Math.hypot(f.x - k.x, f.y - k.y);
        if (d < bestDist) {
          bestDist = d;
          bestFoodIdx = i;
        }
      }
      if (bestFoodIdx >= 0) {
        const f = sim.foods[bestFoodIdx];
        desiredX = f.x;
        desiredY = f.y;
        seekingFood = true;
        if (bestDist < 12) {
          addRipple(sim, f.x, f.y, 15, 0.72, 1.5);
          sim.foods.splice(bestFoodIdx, 1);
        }
      }
    } else if (k.retargetTimer <= 0 || Math.hypot(k.targetX - k.x, k.targetY - k.y) < 16) {
      k.retargetTimer = 3.0 + hash2(Math.floor(sim.time * 4), k.id + 1, 55) * 3.5;
      k.targetX = 248 + hash2(Math.floor(sim.time * 4), k.id + 2, 55) * 165;
      k.targetY = 82 + hash2(Math.floor(sim.time * 4), k.id + 3, 55) * 108;
      if (!isWaterPoint(k.targetX, k.targetY)) {
        k.targetX = 318;
        k.targetY = 160;
      }
    }

    const dx = desiredX - k.x;
    const dy = desiredY - k.y;
    const desiredAngle = Math.atan2(dy, dx);
    let diff = desiredAngle - k.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    const turnRate = k.panicTimer > 0 ? 5.2 : seekingFood ? 3.2 : 1.7;
    k.angle += clamp(diff, -turnRate * step, turnRate * step);

    const targetSpeed = k.panicTimer > 0
      ? 62 + k.panicTimer * 24
      : seekingFood
        ? k.baseSpeed * 2.2
        : k.baseSpeed;
    k.speed = lerp(k.speed, targetSpeed, clamp(step * 4.5, 0, 1));
    k.swimPhase += step * (3.6 + k.speed * 0.22);

    k.vx = Math.cos(k.angle) * k.speed;
    k.vy = Math.sin(k.angle) * k.speed;
    let nx = k.x + k.vx * step;
    let ny = k.y + k.vy * step;

    // Gentle pond bounds containment so Koi stay comfortably visible
    if (nx < 160 || nx > 452 || ny < 54 || ny > 206 || !isWaterPoint(nx, ny)) {
      const centerAngle = Math.atan2(148 - k.y, 326 - k.x);
      k.angle = centerAngle;
      k.targetX = 326;
      k.targetY = 148;
      nx = clamp(k.x + Math.cos(centerAngle) * k.speed * step, 160, 452);
      ny = clamp(k.y + Math.sin(centerAngle) * k.speed * step, 54, 206);
    }
    k.x = nx;
    k.y = ny;

    // Update trailing spine segments
    k.spine[0].x = k.x;
    k.spine[0].y = k.y;
    const segLen = 4.2;
    for (let i = 1; i < k.spine.length; i++) {
      const prev = k.spine[i - 1];
      const cur = k.spine[i];
      const sdx = cur.x - prev.x;
      const sdy = cur.y - prev.y;
      const sd = Math.hypot(sdx, sdy) || 0.001;
      cur.x = prev.x + (sdx / sd) * segLen;
      cur.y = prev.y + (sdy / sd) * segLen;
    }
  }

  // Update Medaka schooling fish
  let avgX = 0;
  let avgY = 0;
  let avgVx = 0;
  let avgVy = 0;
  for (const m of sim.medaka) {
    avgX += m.x;
    avgY += m.y;
    avgVx += m.vx;
    avgVy += m.vy;
  }
  avgX /= sim.medaka.length;
  avgY /= sim.medaka.length;
  avgVx /= sim.medaka.length;
  avgVy /= sim.medaka.length;

  for (let i = 0; i < sim.medaka.length; i++) {
    const m = sim.medaka[i];
    m.panicTimer = Math.max(0, m.panicTimer - step);
    m.phase += step * (m.panicTimer > 0 ? 18 : 9);

    let ax = (avgX - m.x) * 0.42 + (avgVx - m.vx) * 0.25;
    let ay = (avgY - m.y) * 0.42 + (avgVy - m.vy) * 0.25;

    // Gentle drift target in the sunlit right shallows (or food!)
    let homeX = 368 + Math.sin(sim.time * 0.25) * 42;
    let homeY = 122 + Math.cos(sim.time * 0.31) * 30;
    if (sim.foods.length > 0 && m.panicTimer <= 0.1) {
      homeX = sim.foods[0].x;
      homeY = sim.foods[0].y;
    }
    ax += (homeX - m.x) * 0.35;
    ay += (homeY - m.y) * 0.35;

    // Separation from peers
    for (let j = 0; j < sim.medaka.length; j++) {
      if (i === j) continue;
      const o = sim.medaka[j];
      const dx = m.x - o.x;
      const dy = m.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.1 && d < 14) {
        ax += (dx / d) * (14 - d) * 4.2;
        ay += (dy / d) * (14 - d) * 4.2;
      }
    }

    // Flee large Koi!
    for (const k of sim.koi) {
      const dx = m.x - k.x;
      const dy = m.y - k.y;
      const d = Math.hypot(dx, dy);
      if (d < 52 && d > 0.1) {
        const fleeStr = ((52 - d) / 52) * (k.panicTimer > 0 ? 220 : 120);
        ax += (dx / d) * fleeStr;
        ay += (dy / d) * fleeStr;
        if (d < 34) m.panicTimer = Math.max(m.panicTimer, 0.7);
      }
    }

    m.vx += ax * step;
    m.vy += ay * step;
    const maxSpd = m.panicTimer > 0 ? 78 : 24;
    const minSpd = 8;
    const spd = Math.hypot(m.vx, m.vy) || 0.001;
    if (spd > maxSpd) {
      m.vx = (m.vx / spd) * maxSpd;
      m.vy = (m.vy / spd) * maxSpd;
    } else if (spd < minSpd) {
      m.vx = (m.vx / spd) * minSpd;
      m.vy = (m.vy / spd) * minSpd;
    }

    let nx = m.x + m.vx * step;
    let ny = m.y + m.vy * step;
    if (nx < 190 || nx > 448 || ny < 48 || ny > 202 || !isWaterPoint(nx, ny)) {
      m.vx = (368 - m.x) * 0.6;
      m.vy = (122 - m.y) * 0.6;
      nx = clamp(nx, 190, 448);
      ny = clamp(ny, 48, 202);
    }
    m.x = nx;
    m.y = ny;
  }

  // Update butterflies
  for (const b of sim.butterflies) {
    if (b.state === "perched") {
      b.wingPhase += step * 2.1;
      b.timer -= step;
      if (b.timer <= 0) {
        launchButterfly(b, sim.time);
      }
    } else {
      b.wingPhase += step * 18.0;
      b.timer += step;
      const t = clamp(b.timer / b.flightDur, 0, 1);
      const u = 1 - t;
      const dest = BUTTERFLY_PERCHES[b.targetIdx];
      b.x = u * u * b.startX + 2 * u * t * b.ctrlX + t * t * dest[0] + Math.sin(t * Math.PI * 4) * 5;
      b.y = u * u * b.startY + 2 * u * t * b.ctrlY + t * t * dest[1] + Math.cos(t * Math.PI * 6) * 4;
      if (t >= 1) {
        b.state = "perched";
        b.homeIdx = b.targetIdx;
        b.x = dest[0];
        b.y = dest[1];
        b.timer = 2.6 + hash2(Math.floor(sim.time * 11), b.homeIdx, 43) * 3.4;
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Low-Level Pixel Buffer Drawing Helpers                                     */
/* -------------------------------------------------------------------------- */

interface PixelSurface {
  w: number;
  h: number;
  sx: number; // scale factor virtual -> actual
  sy: number;
  data: Uint8ClampedArray;
  waterMask: Uint8Array;
  depthMap: Float32Array;
  shadeMap: Float32Array;
}

function setPx(surf: PixelSurface, x: number, y: number, r: number, g: number, b: number): void {
  const ix = x | 0;
  const iy = y | 0;
  if (ix < 0 || ix >= surf.w || iy < 0 || iy >= surf.h) return;
  const o = (iy * surf.w + ix) << 2;
  surf.data[o] = r;
  surf.data[o + 1] = g;
  surf.data[o + 2] = b;
  surf.data[o + 3] = 255;
}

function blendPx(
  surf: PixelSurface,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  alpha: number,
  waterOnly = false,
): void {
  const ix = x | 0;
  const iy = y | 0;
  if (ix < 0 || ix >= surf.w || iy < 0 || iy >= surf.h) return;
  const pi = iy * surf.w + ix;
  if (waterOnly && surf.waterMask[pi] !== 1) return;
  const o = pi << 2;
  const inv = 1 - alpha;
  surf.data[o] = (surf.data[o] * inv + r * alpha) | 0;
  surf.data[o + 1] = (surf.data[o + 1] * inv + g * alpha) | 0;
  surf.data[o + 2] = (surf.data[o + 2] * inv + b * alpha) | 0;
  surf.data[o + 3] = 255;
}

function addPx(
  surf: PixelSurface,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  alpha: number,
): void {
  const ix = x | 0;
  const iy = y | 0;
  if (ix < 0 || ix >= surf.w || iy < 0 || iy >= surf.h) return;
  const o = (iy * surf.w + ix) << 2;
  const nr = surf.data[o] + r * alpha;
  const ng = surf.data[o + 1] + g * alpha;
  const nb = surf.data[o + 2] + b * alpha;
  surf.data[o] = nr > 255 ? 255 : nr | 0;
  surf.data[o + 1] = ng > 255 ? 255 : ng | 0;
  surf.data[o + 2] = nb > 255 ? 255 : nb | 0;
}

function drawEllipseV(
  surf: PixelSurface,
  vx: number,
  vy: number,
  vrx: number,
  vry: number,
  col: RGB,
  alpha = 1,
  waterOnly = false,
): void {
  const cx = vx * surf.sx;
  const cy = vy * surf.sy;
  const rx = Math.max(0.8, vrx * surf.sx);
  const ry = Math.max(0.8, vry * surf.sy);
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(surf.w - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(surf.h - 1, Math.ceil(cy + ry + 1));
  for (let y = y0; y <= y1; y++) {
    const dy = (y - cy) / ry;
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      if (dx * dx + dy * dy <= 1) {
        if (alpha >= 0.999) {
          if (!waterOnly || surf.waterMask[y * surf.w + x] === 1) {
            setPx(surf, x, y, col[0], col[1], col[2]);
          }
        } else {
          blendPx(surf, x, y, col[0], col[1], col[2], alpha, waterOnly);
        }
      }
    }
  }
}

function drawLineV(
  surf: PixelSurface,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  col: RGB,
  thicknessV = 1,
  alpha = 1,
): void {
  const ax = x0 * surf.sx;
  const ay = y0 * surf.sy;
  const bx = x1 * surf.sx;
  const by = y1 * surf.sy;
  const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
  const r = Math.max(0, Math.floor((thicknessV * surf.sx) * 0.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(lerp(ax, bx, t));
    const py = Math.round(lerp(ay, by, t));
    if (r === 0) {
      if (alpha >= 0.999) setPx(surf, px, py, col[0], col[1], col[2]);
      else blendPx(surf, px, py, col[0], col[1], col[2], alpha);
    } else {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) {
            if (alpha >= 0.999) setPx(surf, px + dx, py + dy, col[0], col[1], col[2]);
            else blendPx(surf, px + dx, py + dy, col[0], col[1], col[2], alpha);
          }
        }
      }
    }
  }
}

function drawPolyV(
  surf: PixelSurface,
  poly: readonly (readonly [number, number])[],
  col: RGB,
  alpha = 1,
): void {
  let minX = VIRTUAL_W;
  let maxX = 0;
  let minY = VIRTUAL_H;
  let maxY = 0;
  for (const [px, py] of poly) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const x0 = Math.max(0, Math.floor(minX * surf.sx));
  const x1 = Math.min(surf.w - 1, Math.ceil(maxX * surf.sx));
  const y0 = Math.max(0, Math.floor(minY * surf.sy));
  const y1 = Math.min(surf.h - 1, Math.ceil(maxY * surf.sy));
  for (let y = y0; y <= y1; y++) {
    const vy = (y + 0.5) / surf.sy;
    for (let x = x0; x <= x1; x++) {
      const vx = (x + 0.5) / surf.sx;
      if (pointInPoly(vx, vy, poly)) {
        if (alpha >= 0.999) setPx(surf, x, y, col[0], col[1], col[2]);
        else blendPx(surf, x, y, col[0], col[1], col[2], alpha);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Static Scene Baker (Rebuilt only on bitDepth or timeOfDay change)          */
/* -------------------------------------------------------------------------- */

interface StaticScene {
  w: number;
  h: number;
  base: Uint8ClampedArray;
  waterMask: Uint8Array;
  depthMap: Float32Array;
  shadeMap: Float32Array;
  timeOfDay: PixelPondTerrariumTime;
}

function bakeStaticScene(w: number, h: number, timeOfDay: PixelPondTerrariumTime): StaticScene {
  const pal = PALETTES[timeOfDay];
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const data = new Uint8ClampedArray(w * h * 4);
  const waterMask = new Uint8Array(w * h);
  const depthMap = new Float32Array(w * h);
  const shadeMap = new Float32Array(w * h);

  const surf: PixelSurface = { w, h, sx, sy, data, waterMask, depthMap, shadeMap };

  // 1. Water bed depth gradient + boulders + pebbles + river shade
  for (let y = 0; y < h; y++) {
    const vy = (y + 0.5) / sy;
    for (let x = 0; x < w; x++) {
      const vx = (x + 0.5) / sx;
      const pi = y * w + x;

      // Diagonal shallowness: upper-right under dock is bright turquoise shallow; lower-left is deep jade-slate
      const n1 = fbm(vx, vy, 58, 3, 11);
      const n2 = fbm(vx, vy, 18, 2, 37);
      const shallowGrad =
        smoothstep(185, 420, vx) * (1 - smoothstep(130, 250, vy) * 0.65) +
        smoothstep(240, 415, vx + (120 - vy) * 0.55) * 0.55;
      const depth = clamp(1 - clamp(shallowGrad * 0.85 + (n1 - 0.5) * 0.35, 0, 1), 0.08, 1.0);
      depthMap[pi] = depth;

      // Canopy shade cast from top-left tree over pond
      const shadeDist = vx * 0.68 + vy * 0.44 + (n1 - 0.5) * 58;
      const canopyShade = 1 - smoothstep(118, 226, shadeDist);
      // Extra warm sunlit corridor diagonally across the center
      const beam = 1 - Math.abs((vx - vy * 0.88) - 148) / 72;
      const shade = clamp(canopyShade * 0.62 - Math.max(0, beam) * 0.18, 0, 0.72);
      shadeMap[pi] = shade;

      waterMask[pi] = 1;

      const palettePick =
        depth < 0.48
          ? ditherPick(clamp(1 - depth / 0.48 + (n2 - 0.5) * 0.25, 0, 1), x, y, pal.waterShallow)
          : ditherPick(clamp(1 - (depth - 0.48) / 0.52 + (n2 - 0.5) * 0.2, 0, 1), x, y, pal.waterDeep);

      // Subtle dappled pebble texture in shallow zone
      let col = palettePick;
      if (depth < 0.52) {
        const peb = valueNoise(vx * 1.1, vy * 1.25, 9, 89);
        if (peb > 0.72) {
          col = mixRgb(col, pal.waterShallow[3], 0.28);
        } else if (peb < 0.24) {
          col = mixRgb(col, pal.waterDeep[1], 0.28);
        }
      }

      if (shade > 0.04) {
        col = mixRgb(col, pal.shadowTint, shade * 0.52);
      }

      setPx(surf, x, y, col[0], col[1], col[2]);
    }
  }

  // 2. Submerged boulders & flat stepped dock slabs
  for (const b of BOULDERS) {
    if (!b.submerged) continue;
    const cx = b.x * sx;
    const cy = b.y * sy;
    const rx = b.rx * sx;
    const ry = b.ry * sy;
    const x0 = Math.max(0, Math.floor(cx - rx - 3));
    const x1 = Math.min(w - 1, Math.ceil(cx + rx + 3));
    const y0 = Math.max(0, Math.floor(cy - ry - 3));
    const y1 = Math.min(h - 1, Math.ceil(cy + ry + 3));
    for (let y = y0; y <= y1; y++) {
      const vy = (y + 0.5) / sy;
      for (let x = x0; x <= x1; x++) {
        const vx = (x + 0.5) / sx;
        const n = (fbm(vx, vy, 16, 2, 101 + Math.round(b.x)) - 0.5) * 0.34;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy + n;
        if (d > 1.0) continue;

        const pi = y * w + x;
        const lightVal = clamp((-dx * 0.55 - dy * 0.72 + 0.55), 0, 1);
        const stoneStops: readonly RGB[] =
          b.shade === 2
            ? [pal.waterShallow[1], pal.waterShallow[2], pal.waterShallow[3]]
            : b.shade === 1
              ? [pal.stoneDark, pal.stoneMid, pal.stoneLight]
              : [pal.shadowTint, pal.stoneDark, pal.stoneMid];
        let scol = ditherPick(lightVal, x, y, stoneStops);
        if (b.moss && dy < -0.15 && hash2(Math.floor(vx), Math.floor(vy), 44) > 0.35) {
          scol = mixRgb(scol, pal.mossLight, 0.32);
        }
        // Soft submerged boulder shading (no harsh dark crescent outlines)
        const alpha = d > 0.85 ? 0.36 : b.shade === 2 ? 0.44 : 0.52;
        if (d > 0.8 && dx + dy > 0.2) {
          blendPx(surf, x, y, pal.waterDeep[1][0], pal.waterDeep[1][1], pal.waterDeep[1][2], 0.28);
        } else {
          blendPx(surf, x, y, scol[0], scol[1], scol[2], alpha);
        }
        // Slightly lower depth over submerged shallow rocks so caustics brighten over them
        depthMap[pi] = clamp(depthMap[pi] * (b.shade === 2 ? 0.65 : 0.88), 0.08, 1);
      }
    }
  }

  // 3. Top-right stepping stone ledges under wooden dock
  const slabs = [
    { x: 382, y: 42, w: 32, h: 26 },
    { x: 404, y: 62, w: 34, h: 28 },
    { x: 428, y: 84, w: 38, h: 26 },
    { x: 396, y: 88, w: 28, h: 24 },
  ];
  for (const s of slabs) {
    const poly: readonly (readonly [number, number])[] = [
      [s.x, s.y],
      [s.x + s.w, s.y - 6],
      [s.x + s.w + 8, s.y + s.h - 4],
      [s.x + 6, s.y + s.h],
    ];
    drawPolyV(surf, poly, mixRgb(pal.waterShallow[2], pal.stoneLight, 0.35), 0.72);
    drawLineV(surf, s.x, s.y + s.h, s.x + s.w + 6, s.y + s.h - 4, pal.waterDeep[2], 2, 0.55);
  }

  // 4. Mark water=0 and draw solid banks (left bank, bottom mossy peninsula, corner bush)
  for (let y = 0; y < h; y++) {
    const vy = (y + 0.5) / sy;
    for (let x = 0; x < w; x++) {
      const vx = (x + 0.5) / sx;
      const pi = y * w + x;
      const n = (fbm(vx, vy, 14, 2, 67) - 0.5) * 10;

      if (pointInPoly(vx + n * 0.5, vy + n * 0.4, LEFT_BANK_POLY)) {
        waterMask[pi] = 0;
        const t = clamp(fbm(vx, vy, 18, 3, 21) + (vy > 90 ? 0.14 : -0.06), 0, 1);
        let c = ditherPick(t, x, y, [pal.mossDark, pal.mossMid, pal.mossLight]);
        if (vx < 68 && vy < 90 && hash2(Math.floor(vx), Math.floor(vy), 81) > 0.7) {
          c = mixRgb(c, pal.shadowTint, 0.25);
        }
        setPx(surf, x, y, c[0], c[1], c[2]);
        continue;
      }

      if (pointInPoly(vx + n * 0.45, vy + n * 0.5, BOTTOM_BANK_POLY)) {
        waterMask[pi] = 0;
        const mNoise = fbm(vx, vy, 14, 3, 53);
        const edgeBright = vy < 214 ? 0.08 : 0.24;
        const t = clamp(mNoise * 0.85 + edgeBright, 0, 1);
        const c = ditherPick(t, x, y, [pal.mossDark, pal.mossMid, pal.mossLight, pal.grassBright]);
        setPx(surf, x, y, c[0], c[1], c[2]);
        continue;
      }

      if (pointInPoly(vx + n * 0.4, vy + n * 0.3, BOTTOM_LEFT_BUSH_POLY)) {
        waterMask[pi] = 0;
        const t = clamp(fbm(vx, vy, 12, 2, 93), 0, 1);
        const c = ditherPick(t, x, y, [pal.shadowTint, pal.mossDark, pal.mossMid]);
        setPx(surf, x, y, c[0], c[1], c[2]);
        continue;
      }

      if (pointInPoly(vx, vy, DOCK_POLY)) {
        waterMask[pi] = 0;
        // Slanted wooden plank pattern
        const u = (vx - 374) * 0.78 + vy * 0.62;
        const plankIdx = Math.floor(u / 16);
        const plankFrac = ((u % 16) + 16) % 16;
        const grain = fbm(vx * 0.6, vy * 1.4, 12, 2, 12 + plankIdx * 5);
        let c = ditherPick(grain, x, y, [pal.woodDark, pal.woodMid, pal.woodLight]);
        if (plankFrac < 1.7 || plankFrac > 14.8) {
          c = pal.woodDark;
        } else if (plankFrac < 3.1) {
          c = mixRgb(c, pal.woodLight, 0.42);
        }
        // Subtle moss along lower dock edge & corners
        if (grain > 0.66 && (vy > 48 || vx < 412)) {
          c = mixRgb(c, pal.woodMoss, 0.58);
        }
        setPx(surf, x, y, c[0], c[1], c[2]);
      }
    }
  }

  // Dock edge rim & support beams
  drawLineV(surf, 378, 22, 448, 96, pal.woodDark, 3.5, 0.95);
  drawLineV(surf, 448, 96, 484, 118, pal.woodDark, 3.5, 0.95);
  drawLineV(surf, 374, 24, 446, 98, pal.shadowTint, 5, 0.28);
  // Subtle wood beam border along lower dock edge
  drawEllipseV(surf, 398, 46, 6, 4, pal.stoneMid, 0.9);
  drawEllipseV(surf, 462, 108, 7, 5, pal.stoneMid, 0.9);

  // Soft shoreline shadow in water just outside bank & boulders
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const pi = y * w + x;
      if (waterMask[pi] !== 1) continue;
      if (
        waterMask[pi - 1] === 0 ||
        waterMask[pi + 1] === 0 ||
        waterMask[pi - w] === 0 ||
        waterMask[pi + w] === 0
      ) {
        blendPx(surf, x, y, pal.shadowTint[0], pal.shadowTint[1], pal.shadowTint[2], 0.35);
      }
    }
  }

  // Organic mossy stones near lantern (soft irregular boulders instead of oval discs)
  for (const b of BOULDERS) {
    if (b.submerged) continue;
    const cx = b.x * sx;
    const cy = b.y * sy;
    const rx = b.rx * sx;
    const ry = b.ry * sy;
    const x0 = Math.max(0, Math.floor(cx - rx - 3));
    const x1 = Math.min(w - 1, Math.ceil(cx + rx + 3));
    const y0 = Math.max(0, Math.floor(cy - ry - 3));
    const y1 = Math.min(h - 1, Math.ceil(cy + ry + 3));
    for (let y = y0; y <= y1; y++) {
      const vy = (y + 0.5) / sy;
      for (let x = x0; x <= x1; x++) {
        const vx = (x + 0.5) / sx;
        const n = (fbm(vx, vy, 12, 2, 133 + Math.round(b.x)) - 0.5) * 0.42;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy + n;
        if (d > 1.0) continue;
        const lit = clamp(-dx * 0.5 - dy * 0.72 + 0.52, 0, 1);
        let c = ditherPick(lit, x, y, [pal.stoneDark, pal.stoneMid, pal.stoneLight]);
        if (dy < -0.1 && fbm(vx, vy, 9, 2, 211) > 0.44) {
          c = mixRgb(c, pal.mossLight, 0.52);
        }
        blendPx(surf, x, y, c[0], c[1], c[2], d > 0.84 ? 0.58 : 0.94);
      }
    }
  }

  // Lush leafy corner foliage tufts with organic noisy silhouettes & Bayer dithering
  const bushTufts: readonly (readonly [number, number, number, number])[] = [
    [12, 232, 20, 14],
    [34, 242, 22, 14],
    [56, 252, 24, 15],
    [84, 260, 22, 14],
    [10, 260, 26, 17],
    [8, 16, 24, 16],
    [20, 34, 20, 13],
    [8, 190, 18, 13],
    [12, 208, 20, 14],
  ];
  for (let bi = 0; bi < bushTufts.length; bi++) {
    const [bx, by, brx, bry] = bushTufts[bi];
    const cx = bx * sx;
    const cy = by * sy;
    const rx = brx * sx;
    const ry = bry * sy;
    const x0 = Math.max(0, Math.floor(cx - rx - 3));
    const x1 = Math.min(w - 1, Math.ceil(cx + rx + 3));
    const y0 = Math.max(0, Math.floor(cy - ry - 3));
    const y1 = Math.min(h - 1, Math.ceil(cy + ry + 3));
    for (let y = y0; y <= y1; y++) {
      const vy = (y + 0.5) / sy;
      for (let x = x0; x <= x1; x++) {
        const vx = (x + 0.5) / sx;
        const leafEdge = (fbm(vx, vy, 8, 2, 310 + bi * 13) - 0.5) * 0.55;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy + leafEdge;
        if (d > 1.0) continue;
        const lit = clamp((-dx * 0.4 - dy * 0.72 + 0.52) + (fbm(vx, vy, 6, 2, 420 + bi) - 0.5) * 0.35, 0, 1);
        const c = ditherPick(lit, x, y, [pal.shadowTint, pal.mossDark, pal.mossMid, pal.mossLight]);
        blendPx(surf, x, y, c[0], c[1], c[2], d > 0.85 ? 0.58 : 0.94);
      }
    }
  }

  // Bank moss grass blades along the bottom peninsula & left bank
  for (let i = 0; i < 120; i++) {
    const gx = 136 + hash2(i, 1, 202) * 320;
    const gy = 198 + hash2(i, 2, 202) * 68;
    const ix = Math.min(w - 1, Math.floor(gx * sx));
    const iy = Math.min(h - 1, Math.floor(gy * sy));
    if (waterMask[iy * w + ix] === 0) {
      const bladeCol = i % 3 === 0 ? pal.grassBright : pal.mossLight;
      drawLineV(
        surf,
        gx,
        gy,
        gx + (hash2(i, 3, 202) - 0.5) * 4.5,
        gy - 3.5 - hash2(i, 4, 202) * 6.5,
        bladeCol,
        1.1,
        0.82,
      );
    }
  }

  return { w, h, base: data, waterMask, depthMap, shadeMap, timeOfDay };
}

/* -------------------------------------------------------------------------- */
/* Dynamic Entity & Atmosphere Painters                                       */
/* -------------------------------------------------------------------------- */

function drawStoneLantern(surf: PixelSurface, pal: TerrariumPalette, t: number): void {
  const cx = 44;
  const cy = 54;
  // Soft shadow on bank underneath lantern
  drawEllipseV(surf, cx + 6, cy + 44, 17, 7, pal.shadowTint, 0.48);

  // Base (kiso)
  drawPolyV(
    surf,
    [
      [cx - 12, cy + 43],
      [cx + 12, cy + 43],
      [cx + 10, cy + 36],
      [cx - 10, cy + 36],
    ],
    pal.stoneDark,
  );
  drawLineV(surf, cx - 9, cy + 36, cx + 9, cy + 36, pal.stoneLight, 1.2);

  // Shaft (sao)
  drawPolyV(
    surf,
    [
      [cx - 6, cy + 36],
      [cx + 6, cy + 36],
      [cx + 5, cy + 12],
      [cx - 5, cy + 12],
    ],
    pal.stoneMid,
  );
  drawLineV(surf, cx - 4, cy + 14, cx - 4, cy + 35, pal.stoneHighlight, 1.2, 0.75);
  drawLineV(surf, cx + 4, cy + 14, cx + 4, cy + 35, pal.stoneDark, 1.6, 0.85);

  // Pedestal (chudai)
  drawPolyV(
    surf,
    [
      [cx - 11, cy + 12],
      [cx + 11, cy + 12],
      [cx + 14, cy + 7],
      [cx - 14, cy + 7],
    ],
    pal.stoneDark,
  );
  drawLineV(surf, cx - 12, cy + 7, cx + 12, cy + 7, pal.stoneLight, 1.4);

  // Firebox (hibukuro)
  drawPolyV(
    surf,
    [
      [cx - 9, cy + 7],
      [cx + 9, cy + 7],
      [cx + 9, cy - 6],
      [cx - 9, cy - 6],
    ],
    pal.stoneDark,
  );
  // Warm fire window or dark carved recess
  const flicker = 0.88 + Math.sin(t * 7.2) * 0.08 + Math.sin(t * 13.7) * 0.04;
  if (pal.lanternGlow > 0.05) {
    drawEllipseV(surf, cx, cy, 4.6, 4.6, pal.lanternHalo, 0.85 * pal.lanternGlow * flicker);
    drawEllipseV(surf, cx, cy, 2.8, 3.0, pal.lanternCore, 0.98 * pal.lanternGlow);
    // Soft glowing warm aura radiating around lantern on stone & nearby irises
    drawEllipseV(surf, cx, cy + 1, 22, 18, pal.lanternHalo, 0.14 * pal.lanternGlow * flicker);
    drawEllipseV(surf, cx, cy + 1, 34, 28, pal.lanternHalo, 0.07 * pal.lanternGlow * flicker);
  } else {
    drawEllipseV(surf, cx, cy, 3.5, 3.6, pal.shadowTint, 0.72);
    drawLineV(surf, cx - 3, cy, cx + 3, cy, pal.stoneDark, 1);
  }
  drawLineV(surf, cx - 8, cy - 5, cx - 8, cy + 6, pal.stoneLight, 1.2);
  drawLineV(surf, cx + 8, cy - 5, cx + 8, cy + 6, pal.stoneDark, 1.2);

  // Wide curved pagoda roof (kasa)
  drawPolyV(
    surf,
    [
      [cx - 24, cy - 7],
      [cx - 12, cy - 15],
      [cx, cy - 23],
      [cx + 12, cy - 15],
      [cx + 24, cy - 7],
      [cx + 18, cy - 5],
      [cx - 18, cy - 5],
    ],
    pal.stoneDark,
  );
  drawPolyV(
    surf,
    [
      [cx - 19, cy - 8],
      [cx, cy - 22],
      [cx + 14, cy - 10],
      [cx - 10, cy - 8],
    ],
    pal.stoneMid,
  );
  // Moss tufts on the roof
  drawEllipseV(surf, cx - 8, cy - 12, 6, 2.5, pal.mossLight, 0.8);
  drawEllipseV(surf, cx + 9, cy - 9, 5, 2, pal.mossMid, 0.75);
  // Highlight edge & finial (hoju)
  drawLineV(surf, cx - 22, cy - 7, cx, cy - 22, pal.stoneHighlight, 1.2, 0.7);
  drawEllipseV(surf, cx, cy - 25, 3.2, 3.4, pal.stoneLight);
  drawEllipseV(surf, cx - 1, cy - 26, 1.6, 1.6, pal.stoneHighlight);
}

function drawLilyPad(
  surf: PixelSurface,
  pad: LilyPadDef,
  pal: TerrariumPalette,
  bobX: number,
  bobY: number,
): void {
  const vx = pad.x + bobX;
  const vy = pad.y + bobY;
  // Soft shadow underneath in water
  drawEllipseV(surf, vx + 2, vy + 3.2, pad.r + 0.5, pad.r * pad.tilt, pal.shadowTint, 0.34, true);

  const cx = vx * surf.sx;
  const cy = vy * surf.sy;
  const rx = pad.r * surf.sx;
  const ry = pad.r * pad.tilt * surf.sy;
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(surf.w - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(surf.h - 1, Math.ceil(cy + ry + 1));

  const darkBase = pad.tone === 2 ? hexToRgb("#3c6d36") : pad.tone === 1 ? hexToRgb("#2c5830") : hexToRgb("#214729");
  const lightBase = pad.tone === 2 ? hexToRgb("#73aa4b") : pad.tone === 1 ? hexToRgb("#56893e") : hexToRgb("#416f36");
  const darkCol = mixRgb(pal.shadowTint, darkBase, pal.leafShade);
  const lightCol = mixRgb(pal.shadowTint, lightBase, pal.leafShade);
  const rimCol = mixRgb(pal.shadowTint, hexToRgb("#98c85f"), pal.leafShade * 0.9);

  for (let y = y0; y <= y1; y++) {
    const dy = (y - cy) / ry;
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const rr = dx * dx + dy * dy;
      if (rr > 1.0) continue;
      // V-notch wedge cut
      let ang = Math.atan2(dy, dx) - pad.notchAngle;
      while (ang > Math.PI) ang -= Math.PI * 2;
      while (ang < -Math.PI) ang += Math.PI * 2;
      if (Math.abs(ang) < 0.24 && rr > 0.04) continue;

      const light = clamp((-dx * 0.45 - dy * 0.55 + 0.56), 0, 1);
      let c = ditherPick(light, x, y, [darkCol, lightCol]);
      // Subtle center veins
      if (rr > 0.1 && rr < 0.85 && Math.abs(Math.sin(ang * 4)) < 0.08) {
        c = mixRgb(c, darkCol, 0.35);
      }
      // Subtle sunlit upper rim highlight
      if (rr > 0.82 && dy < 0.1) {
        c = rimCol;
      } else if (rr > 0.88) {
        c = mixRgb(c, pal.shadowTint, 0.32);
      }
      setPx(surf, x, y, c[0], c[1], c[2]);
    }
  }
}

function drawLotusFlower(
  surf: PixelSurface,
  vx: number,
  vy: number,
  scale: number,
  pal: TerrariumPalette,
): void {
  const shade = pal.petalShade;
  const outer = mixRgb(pal.shadowTint, hexToRgb("#b85888"), shade);
  const mid = mixRgb(pal.shadowTint, hexToRgb("#e48ab0"), shade);
  const inner = mixRgb(pal.shadowTint, hexToRgb("#ffd4e3"), shade);
  const center = mixRgb(pal.shadowTint, hexToRgb("#ffde5c"), shade);

  // Soft base shadow on pad
  drawEllipseV(surf, vx + 0.5, vy + 2.2 * scale, 7.2 * scale, 3.8 * scale, pal.shadowTint, 0.32);

  // Outer pink petals radiating cleanly
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const px = vx + Math.cos(a) * 4.5 * scale;
    const py = vy + Math.sin(a) * 2.7 * scale;
    drawEllipseV(surf, px, py, 2.8 * scale, 1.8 * scale, i % 2 === 0 ? outer : mid);
  }
  // Inner upright blush petals
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = vx + Math.cos(a) * 2.3 * scale;
    const py = vy - 1.2 * scale + Math.sin(a) * 1.6 * scale;
    drawEllipseV(surf, px, py, 2.0 * scale, 2.1 * scale, inner);
  }
  // Golden center stamen
  drawEllipseV(surf, vx, vy - 0.8 * scale, 1.9 * scale, 1.4 * scale, center);
}

function drawKoi(surf: PixelSurface, koi: KoiState, pal: TerrariumPalette): void {
  const isOrange = koi.kind === "orange";
  const bodyDark = isOrange ? hexToRgb("#b84b1e") : hexToRgb("#7f99a3");
  const bodyMid = isOrange ? hexToRgb("#f58d38") : hexToRgb("#dcebee");
  const bodyHi = isOrange ? hexToRgb("#ffd996") : hexToRgb("#ffffff");
  const finCol = isOrange ? hexToRgb("#ffe2b3") : hexToRgb("#e8fafa");

  const widths = [4.0, 4.9, 4.6, 3.8, 3.0, 2.2, 1.6, 1.2];
  const perpX = -Math.sin(koi.angle);
  const perpY = Math.cos(koi.angle);

  // Precompute wobbled spine coordinates so head, body, fins and tail stay seamlessly connected
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < koi.spine.length; i++) {
    const p = koi.spine[i];
    const wob = Math.sin(koi.swimPhase - i * 0.68) * (i * 0.48);
    pts.push({ x: p.x + perpX * wob, y: p.y + perpY * wob });
  }

  // Cast soft dark shadow on pond bed beneath Koi
  for (let i = pts.length - 1; i >= 0; i--) {
    drawEllipseV(surf, pts[i].x + 4, pts[i].y + 7, widths[i] * 1.05, widths[i] * 0.92, pal.shadowTint, pal.koiShadowAlpha, true);
  }

  // Flowing pectoral fins near head-shoulder segment
  const shoulder = pts[1];
  const finSweep = Math.sin(koi.swimPhase * 0.7) * 1.3;
  drawEllipseV(
    surf,
    shoulder.x + perpX * 5.8 - Math.cos(koi.angle) * (1.8 + finSweep),
    shoulder.y + perpY * 5.8 - Math.sin(koi.angle) * (1.8 + finSweep),
    3.8,
    1.8,
    finCol,
    0.72,
    true,
  );
  drawEllipseV(
    surf,
    shoulder.x - perpX * 5.8 - Math.cos(koi.angle) * (1.8 - finSweep),
    shoulder.y - perpY * 5.8 - Math.sin(koi.angle) * (1.8 - finSweep),
    3.8,
    1.8,
    finCol,
    0.72,
    true,
  );

  // Seamless filled forked caudal fin (attached directly to wobbled last spine point)
  const tailBase = pts[pts.length - 1];
  const tailPrev = pts[pts.length - 2];
  const tailAng = Math.atan2(tailBase.y - tailPrev.y, tailBase.x - tailPrev.x);
  const tDirX = Math.cos(tailAng);
  const tDirY = Math.sin(tailAng);
  const tPerpX = -tDirY;
  const tPerpY = tDirX;
  const sway = Math.sin(koi.swimPhase - 3.8) * 1.8;
  const tailPoly: readonly (readonly [number, number])[] = [
    [tailBase.x + tPerpX * 1.3, tailBase.y + tPerpY * 1.3],
    [tailBase.x + tDirX * 7.6 + tPerpX * (4.4 + sway), tailBase.y + tDirY * 7.6 + tPerpY * (4.4 + sway)],
    [tailBase.x + tDirX * 4.4 + tPerpX * sway * 0.6, tailBase.y + tDirY * 4.4 + tPerpY * sway * 0.6],
    [tailBase.x + tDirX * 7.6 + tPerpX * (-4.4 + sway), tailBase.y + tDirY * 7.6 + tPerpY * (-4.4 + sway)],
    [tailBase.x - tPerpX * 1.3, tailBase.y - tPerpY * 1.3],
  ];
  drawPolyV(surf, tailPoly, mixRgb(pal.shadowTint, finCol, pal.ambientLight), 0.86);

  // Multi-pass sinuous Koi body (prevents visible segment stripes)
  const darkCol = mixRgb(pal.shadowTint, bodyDark, pal.ambientLight);
  const midCol = mixRgb(pal.shadowTint, bodyMid, pal.ambientLight);
  const hiCol = mixRgb(pal.shadowTint, bodyHi, pal.ambientLight);
  // Pass 1: continuous dark rim silhouette
  for (let i = pts.length - 1; i >= 0; i--) {
    drawEllipseV(surf, pts[i].x, pts[i].y, widths[i], widths[i] * 0.94, darkCol, 0.96, true);
  }
  // Pass 2: smooth inner body fill
  for (let i = pts.length - 1; i >= 0; i--) {
    const r = widths[i];
    drawEllipseV(surf, pts[i].x - 0.3, pts[i].y - 0.45, r * 0.84, r * 0.78, midCol, 0.98, true);
  }
  // Pass 3: dorsal highlight / calico markings
  for (let i = pts.length - 1; i >= 0; i--) {
    if (i === 0 || i === 1 || i === 3 || (!isOrange && i === 2)) {
      const r = widths[i];
      drawEllipseV(surf, pts[i].x - 0.3, pts[i].y - 0.6, r * 0.52, r * 0.46, hiCol, 0.94, true);
    }
  }
  // Tiny dark eyes on Koi head
  const head = pts[0];
  const fdx = Math.cos(koi.angle);
  const fdy = Math.sin(koi.angle);
  drawEllipseV(surf, head.x + fdx * 1.6 + perpX * 2.1, head.y + fdy * 1.6 + perpY * 2.1, 0.7, 0.7, hexToRgb("#182124"), 0.88, true);
  drawEllipseV(surf, head.x + fdx * 1.6 - perpX * 2.1, head.y + fdy * 1.6 - perpY * 2.1, 0.7, 0.7, hexToRgb("#182124"), 0.88, true);
}

function drawMedaka(surf: PixelSurface, m: MedakaState, pal: TerrariumPalette): void {
  const ang = Math.atan2(m.vy, m.vx);
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const col =
    m.tint === 0
      ? mixRgb(pal.shadowTint, hexToRgb("#e8fffb"), pal.ambientLight)
      : m.tint === 1
        ? mixRgb(pal.shadowTint, hexToRgb("#c6f2ec"), pal.ambientLight)
        : mixRgb(pal.shadowTint, hexToRgb("#f7fff4"), pal.ambientLight);
  // Shadow
  drawEllipseV(surf, m.x + 2, m.y + 4, 2.2, 1.0, pal.shadowTint, 0.25, true);
  // Body + swishing tail
  drawLineV(surf, m.x - dx * 2.5, m.y - dy * 2.5, m.x + dx * 2.5, m.y + dy * 2.5, col, 1.5, 0.95);
  const tw = Math.sin(m.phase) * 1.1;
  drawLineV(
    surf,
    m.x - dx * 2.4,
    m.y - dy * 2.4,
    m.x - dx * 4.8 - dy * tw,
    m.y - dy * 4.8 + dx * tw,
    col,
    0.9,
    0.72,
  );
}

function drawFrog(surf: PixelSurface, frog: FrogState, pal: TerrariumPalette): void {
  const isTeal = frog.variant === "teal";
  const darkCol = mixRgb(pal.shadowTint, isTeal ? hexToRgb("#1d5f68") : hexToRgb("#295c26"), pal.ambientLight);
  const midCol = mixRgb(pal.shadowTint, isTeal ? hexToRgb("#3799a3") : hexToRgb("#5aa643"), pal.ambientLight);
  const hiCol = mixRgb(pal.shadowTint, isTeal ? hexToRgb("#6cd1cf") : hexToRgb("#a1da6c"), pal.ambientLight);
  const bellyCol = mixRgb(pal.shadowTint, hexToRgb("#edf7c6"), pal.ambientLight);
  const eyeCol = hexToRgb("#ffe26a");
  const pupilCol = hexToRgb("#12221c");

  let z = 0;
  let stretch = 1.0;
  if (frog.state === "crouch") {
    stretch = 0.82;
  } else if (frog.state === "leap") {
    const t = clamp(frog.stateTimer / frog.jumpDuration, 0, 1);
    z = 4 * t * (1 - t) * frog.jumpHeight;
    stretch = 1.28;
  } else if (frog.state === "swim") {
    z = -1;
    stretch = 1.05;
  }

  const fx = frog.x;
  const fy = frog.y - z;
  const dx = Math.cos(frog.facing);
  const dy = Math.sin(frog.facing);
  const px = -dy;
  const py = dx;

  // Detached ground shadow while leaping!
  const shadowScale = clamp(1 - z / 55, 0.45, 1.0);
  drawEllipseV(surf, frog.x + 1.5, frog.y + 3.2, 5.6 * shadowScale, 3.2 * shadowScale, pal.shadowTint, frog.state === "leap" ? 0.34 : 0.42);

  // Hind legs (extended dramatically during leap)
  const legSpread = frog.state === "leap" ? 4.4 : frog.state === "crouch" ? 4.2 : 3.5;
  const legBack = frog.state === "leap" ? 7.8 : 2.6;
  drawLineV(surf, fx + px * 2.2 - dx * 2, fy + py * 2.2 - dy * 2, fx + px * legSpread - dx * legBack, fy + py * legSpread - dy * legBack, darkCol, 1.9);
  drawLineV(surf, fx - px * 2.2 - dx * 2, fy - py * 2.2 - dy * 2, fx - px * legSpread - dx * legBack, fy - py * legSpread - dy * legBack, darkCol, 1.9);

  // Front legs
  drawLineV(surf, fx + px * 2 + dx * 2.4, fy + py * 2 + dy * 2.4, fx + px * 3.8 + dx * 3.6, fy + py * 3.8 + dy * 3.6, midCol, 1.3);
  drawLineV(surf, fx - px * 2 + dx * 2.4, fy - py * 2 + dy * 2.4, fx - px * 3.8 + dx * 3.6, fy - py * 3.8 + dy * 3.6, midCol, 1.3);

  // Body (slight breathing pulse when idle)
  const pulse = frog.state === "idle" ? Math.sin(frog.breathPhase) * 0.25 : 0;
  drawEllipseV(surf, fx, fy, 4.4 * stretch + pulse, 3.8 - pulse * 0.4, darkCol);
  drawEllipseV(surf, fx - 0.3, fy - 0.5, 3.6 * stretch, 3.0, midCol);
  drawEllipseV(surf, fx - 0.4 + dx * 1.1, fy - 0.8 + dy * 1.1, 2.2, 1.9, hiCol);
  // Subtle cream throat pulse
  if (frog.state === "idle" && Math.sin(frog.breathPhase) > 0.2) {
    drawEllipseV(surf, fx + dx * 2.9, fy + dy * 2.2, 1.3, 1.0, bellyCol, 0.8);
  }
  // Golden eyes
  const ex1 = fx + dx * 2.6 + px * 1.9;
  const ey1 = fy + dy * 2.6 + py * 1.9 - 1.1;
  const ex2 = fx + dx * 2.6 - px * 1.9;
  const ey2 = fy + dy * 2.6 - py * 1.9 - 1.1;
  drawEllipseV(surf, ex1, ey1, 1.25, 1.25, eyeCol);
  drawEllipseV(surf, ex2, ey2, 1.25, 1.25, eyeCol);
  drawEllipseV(surf, ex1 + dx * 0.3, ey1 + dy * 0.3, 0.55, 0.55, pupilCol);
  drawEllipseV(surf, ex2 + dx * 0.3, ey2 + dy * 0.3, 0.55, 0.55, pupilCol);
}

function drawWaterStrider(surf: PixelSurface, st: StriderState, pal: TerrariumPalette): void {
  const col = mixRgb(pal.shadowTint, hexToRgb("#3a3228"), pal.ambientLight);
  drawEllipseV(surf, st.x + 1, st.y + 2.5, 2.6, 1.1, pal.shadowTint, 0.28, true);
  // Slender legs radiating out
  drawLineV(surf, st.x - 1, st.y, st.x - 6, st.y - 3, col, 0.7, 0.72);
  drawLineV(surf, st.x + 1, st.y, st.x + 6, st.y - 3, col, 0.7, 0.72);
  drawLineV(surf, st.x - 1, st.y, st.x - 7, st.y + 2, col, 0.7, 0.72);
  drawLineV(surf, st.x + 1, st.y, st.x + 7, st.y + 2, col, 0.7, 0.72);
  // Tiny dark body
  drawEllipseV(surf, st.x, st.y, 2.2, 0.9, col);
}

function drawRipple(surf: PixelSurface, rip: Ripple, pal: TerrariumPalette): void {
  const t = clamp(rip.age / rip.maxAge, 0, 1);
  const r = 3 + Math.sqrt(t) * rip.maxR;
  const fade = (1 - t) * (1 - t) * rip.strength;
  if (fade < 0.04) return;

  const drawRing = (rad: number, alpha: number) => {
    const steps = Math.max(20, Math.ceil(rad * 4.5 * surf.sx));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const x = Math.round((rip.x + Math.cos(a) * rad) * surf.sx);
      const y = Math.round((rip.y + Math.sin(a) * rad * 0.68) * surf.sy);
      blendPx(surf, x, y, pal.rippleLight[0], pal.rippleLight[1], pal.rippleLight[2], alpha, true);
      if (rad > 5) {
        blendPx(surf, x, y + 1, pal.rippleDark[0], pal.rippleDark[1], pal.rippleDark[2], alpha * 0.45, true);
      }
    }
  };

  drawRing(r, fade * 0.72);
  if (t > 0.22) {
    drawRing(r * 0.64, fade * 0.46);
  }
}

function drawFoodPellets(surf: PixelSurface, foods: readonly FoodPellet[], time: number): void {
  const col = hexToRgb("#e8a848");
  const hi = hexToRgb("#fff0a8");
  for (const f of foods) {
    const bob = Math.sin(time * 4.2 + f.bobPhase) * 0.6;
    drawEllipseV(surf, f.x, f.y + bob, 1.8, 1.3, col);
    drawEllipseV(surf, f.x - 0.3, f.y + bob - 0.3, 0.9, 0.7, hi);
  }
}

function drawCattails(surf: PixelSurface, pal: TerrariumPalette, t: number): void {
  const stalkCol = mixRgb(pal.shadowTint, hexToRgb("#4f7d3a"), pal.leafShade);
  const stalkHi = mixRgb(pal.shadowTint, hexToRgb("#79ad49"), pal.leafShade);
  const headDark = mixRgb(pal.shadowTint, hexToRgb("#6e4324"), pal.ambientLight);
  const headLight = mixRgb(pal.shadowTint, hexToRgb("#ab6b34"), pal.ambientLight);

  for (const c of CATTAILS) {
    // Subtle dark waterline root shadow or mossy tuft at the stalk base
    drawEllipseV(surf, c.x, c.baseY + 1, 3.6, 1.5, pal.shadowTint, 0.34);
    if (c.baseY < 90) {
      drawLineV(surf, c.x - 1, c.baseY + 1, c.x - 4, c.baseY - 12, stalkCol, 1.1, 0.78);
      drawLineV(surf, c.x + 1, c.baseY + 1, c.x + 4, c.baseY - 14, stalkHi, 1.0, 0.72);
    }

    const sway = Math.sin(t * 1.45 + c.phase) * 2.8;
    const tipX = c.x + c.lean + sway;
    const tipY = c.baseY - c.height;
    const midX = c.x + c.lean * 0.45 + sway * 0.4;
    const midY = c.baseY - c.height * 0.55;

    drawLineV(surf, c.x, c.baseY, midX, midY, stalkCol, 1.4);
    drawLineV(surf, midX, midY, tipX, tipY, stalkHi, 1.0);
    if (c.hasHead) {
      const hbx = lerp(midX, tipX, 0.46);
      const hby = lerp(midY, tipY, 0.46);
      const htx = lerp(midX, tipX, 0.86);
      const hty = lerp(midY, tipY, 0.86);
      drawLineV(surf, hbx, hby, htx, hty, headDark, 3.3);
      drawLineV(surf, hbx - 0.5, hby, htx - 0.5, hty, headLight, 1.6);
    }
  }
}

function drawIris(surf: PixelSurface, ir: IrisDef, pal: TerrariumPalette, t: number): void {
  const sway = Math.sin(t * 1.2 + ir.phase) * 1.4;
  const leafCol = mixRgb(pal.shadowTint, hexToRgb("#4e8438"), pal.leafShade);
  const leafHi = mixRgb(pal.shadowTint, hexToRgb("#86bb52"), pal.leafShade);
  const petalDark = mixRgb(pal.shadowTint, hexToRgb("#5439b3"), pal.petalShade);
  const petalMid = mixRgb(pal.shadowTint, hexToRgb("#8066e6"), pal.petalShade);
  const petalHi = mixRgb(pal.shadowTint, hexToRgb("#b9a8ff"), pal.petalShade);
  const throat = mixRgb(pal.shadowTint, hexToRgb("#ffe66b"), pal.petalShade);

  // Upright sword leaves
  drawLineV(surf, ir.x, ir.y + 8 * ir.scale, ir.x - 5 * ir.scale + sway * 0.6, ir.y - 10 * ir.scale, leafCol, 1.5);
  drawLineV(surf, ir.x, ir.y + 8 * ir.scale, ir.x + 6 * ir.scale + sway * 0.5, ir.y - 12 * ir.scale, leafHi, 1.4);
  drawLineV(surf, ir.x, ir.y + 8 * ir.scale, ir.x + sway, ir.y - 5 * ir.scale, leafCol, 1.6);

  // Purple iris petals
  const bx = ir.x + sway;
  const by = ir.y - 6 * ir.scale;
  drawEllipseV(surf, bx, by - 3 * ir.scale, 2.4 * ir.scale, 3.2 * ir.scale, petalMid);
  drawEllipseV(surf, bx - 4.2 * ir.scale, by + 1 * ir.scale, 3.2 * ir.scale, 1.9 * ir.scale, petalDark);
  drawEllipseV(surf, bx + 4.2 * ir.scale, by + 1 * ir.scale, 3.2 * ir.scale, 1.9 * ir.scale, petalMid);
  drawEllipseV(surf, bx, by + 2.5 * ir.scale, 2.2 * ir.scale, 2.6 * ir.scale, petalHi);
  drawEllipseV(surf, bx, by + 0.5 * ir.scale, 1.2 * ir.scale, 0.9 * ir.scale, throat);
}

function drawFlowers(surf: PixelSurface, pal: TerrariumPalette): void {
  const white = mixRgb(pal.shadowTint, hexToRgb("#fffcf2"), pal.petalShade);
  const pinkDark = mixRgb(pal.shadowTint, hexToRgb("#d6536b"), pal.petalShade);
  const pinkHi = mixRgb(pal.shadowTint, hexToRgb("#ff9ca8"), pal.petalShade);
  const butter = mixRgb(pal.shadowTint, hexToRgb("#ffdf4d"), pal.petalShade);
  const blue = mixRgb(pal.shadowTint, hexToRgb("#7baeff"), pal.petalShade);
  const center = mixRgb(pal.shadowTint, hexToRgb("#f5b935"), pal.petalShade);

  for (const f of FLOWERS) {
    if (f.kind === "daisy") {
      drawEllipseV(surf, f.x, f.y, f.size, f.size * 0.85, white);
      if (surf.sx >= 0.48) {
        drawEllipseV(surf, f.x, f.y, Math.max(0.75, f.size * 0.34), Math.max(0.65, f.size * 0.28), center);
      } else {
        setPx(surf, Math.round(f.x * surf.sx), Math.round(f.y * surf.sy), center[0], center[1], center[2]);
      }
    } else if (f.kind === "pink") {
      drawEllipseV(surf, f.x, f.y, f.size, f.size * 0.85, pinkDark);
      drawEllipseV(surf, f.x - 0.5, f.y - 0.5, f.size * 0.72, f.size * 0.6, pinkHi);
      drawEllipseV(surf, f.x, f.y, Math.max(0.75, f.size * 0.34), Math.max(0.65, f.size * 0.28), center);
    } else if (f.kind === "butter") {
      drawEllipseV(surf, f.x, f.y, f.size, f.size * 0.9, butter);
    } else {
      drawEllipseV(surf, f.x, f.y, f.size, f.size * 0.85, blue);
      if (surf.sx >= 0.48) {
        drawEllipseV(surf, f.x, f.y, 0.7, 0.7, white);
      }
    }
  }
}

function drawSalamander(surf: PixelSurface, pal: TerrariumPalette, t: number): void {
  const bx = 456;
  const by = 247;
  const body = mixRgb(pal.shadowTint, hexToRgb("#de7c3b"), pal.ambientLight);
  const hi = mixRgb(pal.shadowTint, hexToRgb("#ffba6b"), pal.ambientLight);
  const tailWag = Math.sin(t * 2.1) * 1.4;
  drawEllipseV(surf, bx, by, 5.2, 2.0, body);
  drawEllipseV(surf, bx - 4.2, by - 0.4, 2.6, 2.1, body);
  drawEllipseV(surf, bx - 1.5, by - 0.5, 2.4, 0.9, hi);
  drawLineV(surf, bx + 4, by, bx + 11, by - 1 + tailWag, body, 1.3);
  drawLineV(surf, bx - 2.5, by + 1.5, bx - 4, by + 4, body, 1.0);
  drawLineV(surf, bx + 2.5, by + 1.5, bx + 4, by + 4, body, 1.0);
  drawEllipseV(surf, bx - 5.4, by - 1.0, 0.65, 0.65, hexToRgb("#1a1410"));
}

function drawButterfly(surf: PixelSurface, b: ButterflyState, pal: TerrariumPalette): void {
  const wingBase =
    b.color === "yellow"
      ? hexToRgb("#ffe359")
      : b.color === "cream"
        ? hexToRgb("#f5ebb0")
        : hexToRgb("#ffcb9c");
  const wingEdge = mixRgb(wingBase, hexToRgb("#d99a38"), 0.45);
  const col = mixRgb(pal.shadowTint, wingBase, clamp(pal.ambientLight + 0.15, 0.72, 1.0));
  const flap = b.state === "flying" ? Math.abs(Math.sin(b.wingPhase)) * 0.85 + 0.2 : Math.abs(Math.sin(b.wingPhase)) * 0.35 + 0.55;
  const rx = 3.2 * flap;

  // Soft shadow on pond below when flying
  if (b.state === "flying") {
    drawEllipseV(surf, b.x + 3, b.y + 18, 2.5, 1.4, pal.shadowTint, 0.2);
  }
  drawEllipseV(surf, b.x - rx * 0.85, b.y - 1.2, rx, 2.6, col);
  drawEllipseV(surf, b.x + rx * 0.85, b.y - 1.2, rx, 2.6, col);
  drawEllipseV(surf, b.x - rx * 0.65, b.y + 1.6, rx * 0.78, 2.0, wingEdge);
  drawEllipseV(surf, b.x + rx * 0.65, b.y + 1.6, rx * 0.78, 2.0, wingEdge);
  drawLineV(surf, b.x, b.y - 2.6, b.x, b.y + 2.8, hexToRgb("#2e241b"), 0.9);
}

function drawSparkles(surf: PixelSurface, pal: TerrariumPalette, t: number): void {
  for (const [vx, vy, phase] of SPARKLE_SPOTS) {
    const wave = Math.sin(t * 2.6 + phase);
    if (wave < pal.sparkleThreshold - 0.15) continue;
    const strength = clamp((wave - (pal.sparkleThreshold - 0.15)) / 0.25, 0, 1);
    const arm = 1.6 + strength * 2.6;
    const cx = Math.round(vx * surf.sx);
    const cy = Math.round(vy * surf.sy);
    const a = strength * pal.sparkleAlpha;
    addPx(surf, cx, cy, pal.sparkleColor[0], pal.sparkleColor[1], pal.sparkleColor[2], a);
    const armPx = Math.max(1, Math.round(arm * surf.sx));
    for (let i = 1; i <= armPx; i++) {
      const k = a * (1 - i / (armPx + 0.8));
      addPx(surf, cx + i, cy, pal.sparkleColor[0], pal.sparkleColor[1], pal.sparkleColor[2], k);
      addPx(surf, cx - i, cy, pal.sparkleColor[0], pal.sparkleColor[1], pal.sparkleColor[2], k);
      addPx(surf, cx, cy + i, pal.sparkleColor[0], pal.sparkleColor[1], pal.sparkleColor[2], k);
      addPx(surf, cx, cy - i, pal.sparkleColor[0], pal.sparkleColor[1], pal.sparkleColor[2], k);
    }
  }
}

function drawFireflies(surf: PixelSurface, sim: TerrariumSim, pal: TerrariumPalette): void {
  if (pal.fireflyCount <= 0) return;
  const glow = hexToRgb("#cfff5c");
  const core = hexToRgb("#ffffcc");
  for (let i = 0; i < pal.fireflyCount && i < sim.fireflies.length; i++) {
    const ff = sim.fireflies[i];
    const pulse = Math.sin(sim.time * ff.blinkSpeed + ff.blinkPhase) * 0.5 + 0.5;
    if (pulse < 0.15) continue;
    const vx = ff.baseX + Math.sin(sim.time * ff.speedX + ff.phaseX) * ff.radius;
    const vy = ff.baseY + Math.cos(sim.time * ff.speedY + ff.phaseY) * (ff.radius * 0.65);
    const cx = Math.round(vx * surf.sx);
    const cy = Math.round(vy * surf.sy);
    const rad = Math.max(3, Math.round((4.5 + pulse * 3.5) * surf.sx));
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const fall = 1 - Math.sqrt(d2) / rad;
        if (fall * pulse > bayerAt(cx + dx, cy + dy) * 0.55) {
          addPx(surf, cx + dx, cy + dy, glow[0], glow[1], glow[2], fall * fall * 0.52 * pulse);
        }
      }
    }
    addPx(surf, cx, cy, core[0], core[1], core[2], pulse * 0.98);
  }
}

function drawVolumetricSunbeamsAndAtmosphere(
  surf: PixelSurface,
  pal: TerrariumPalette,
  t: number,
): void {
  const { w, h, sx, sy } = surf;
  const beamStrength = pal.sunbeamStrength;
  const lGlow = pal.lanternGlow;

  // Dynamic water caustics + sunbeams + lantern water reflection in one tight pass
  for (let y = 0; y < h; y++) {
    const vy = (y + 0.5) / sy;
    for (let x = 0; x < w; x++) {
      const pi = y * w + x;
      const vx = (x + 0.5) / sx;

      // 1. Soft painterly emerald caustics (organic warped dapples concentrated in sunlit shallows)
      if (surf.waterMask[pi] === 1) {
        const depth = surf.depthMap[pi];
        const shade = surf.shadeMap[pi];
        const shallowWeight = clamp((1 - depth) * 1.35, 0, 1);
        const sunWeight = clamp(1 - shade * 0.95, 0.08, 1);
        const causticEnergy = shallowWeight * sunWeight;

        if (causticEnergy > 0.14) {
          const wx = vx * 0.075 + Math.sin(vy * 0.095 + t * 0.72) * 1.15;
          const wy = vy * 0.088 + Math.cos(vx * 0.082 - t * 0.64) * 1.15;
          const cell = Math.sin(wx * 2.1 + t * 0.55) * Math.cos(wy * 2.3 - t * 0.45);
          const ridge = 1 - Math.abs(Math.sin(wx * 1.7 + wy * 1.4 - t * 0.5) * 0.65 + cell * 0.55);
          const dapple = smoothstep(0.66, 0.98, ridge);
          if (dapple > 0.08) {
            const k = dapple * pal.causticStrength * 0.68 * causticEnergy;
            if (k > 0.04 && k > bayerAt(x, y) * 0.34) {
              addPx(surf, x, y, pal.causticColor[0], pal.causticColor[1], pal.causticColor[2], k);
            }
          }
        }

        // Rippling lantern reflection in water during golden/dusk/night
        if (lGlow > 0.1 && vy > 92 && vy < 196 && vx > 16 && vx < 126) {
          const waveX = Math.sin(vy * 0.45 - t * 3.1) * 5.2;
          const distX = Math.abs(vx - 54 - waveX);
          const span = 14 + (vy - 92) * 0.18;
          if (distX < span) {
            const band = Math.sin(vy * 0.92 + t * 2.4) * 0.5 + 0.5;
            const fadeY = 1 - (vy - 92) / 104;
            const fadeX = 1 - distX / span;
            const ra = lGlow * fadeY * fadeX * (0.35 + band * 0.65) * 0.56;
            if (ra > 0.04) {
              addPx(surf, x, y, pal.lanternHalo[0], pal.lanternHalo[1], pal.lanternHalo[2], ra);
            }
          }
        }
      }

      // 2. Soft diagonal volumetric sunbeams slanting from top-left to lower-right
      if (beamStrength > 0.01) {
        const u = vx - vy * 0.92;
        const b1 = Math.max(0, 1 - Math.abs(u - 138 + Math.sin(t * 0.35) * 8) / 28);
        const b2 = Math.max(0, 1 - Math.abs(u - 216 - Math.sin(t * 0.28) * 10) / 36);
        const b3 = Math.max(0, 1 - Math.abs(u - 68) / 22);
        const beam = Math.max(b1 * 0.9, b2 * 0.65, b3 * 0.5) * (1 - smoothstep(140, 270, vy) * 0.45);
        if (beam > 0.06 && beam > bayerAt(x, y) * 0.28) {
          addPx(
            surf,
            x,
            y,
            pal.sunbeamColor[0],
            pal.sunbeamColor[1],
            pal.sunbeamColor[2],
            beam * beamStrength,
          );
        }
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Full Frame Renderer                                                        */
/* -------------------------------------------------------------------------- */

function renderTerrariumFrame(
  ctx: CanvasRenderingContext2D,
  imageData: ImageData,
  staticScene: StaticScene,
  sim: TerrariumSim,
): void {
  const { w, h } = staticScene;
  const pal = PALETTES[staticScene.timeOfDay];
  const data = imageData.data;

  // Instant copy of baked pond bed + banks + dock
  data.set(staticScene.base);

  const surf: PixelSurface = {
    w,
    h,
    sx: w / VIRTUAL_W,
    sy: h / VIRTUAL_H,
    data,
    waterMask: staticScene.waterMask,
    depthMap: staticScene.depthMap,
    shadeMap: staticScene.shadeMap,
  };

  // Layer 1: Dynamic caustics, lantern water reflection, volumetric light shafts
  drawVolumetricSunbeamsAndAtmosphere(surf, pal, sim.time);

  // Layer 2: Underwater creatures (Medaka school + large sinuous Koi)
  for (const m of sim.medaka) {
    drawMedaka(surf, m, pal);
  }
  for (const k of sim.koi) {
    drawKoi(surf, k, pal);
  }

  // Layer 3: Water surface ripples, sinking food pellets & water strider
  for (const rip of sim.ripples) {
    drawRipple(surf, rip, pal);
  }
  drawFoodPellets(surf, sim.foods, sim.time);
  drawWaterStrider(surf, sim.strider, pal);

  // Layer 4: Lily pads, blooming pink lotuses & living frogs
  for (const pad of LILY_PADS) {
    const bobX = Math.sin(sim.time * 0.9 + pad.id * 1.1) * 0.7;
    const bobY = Math.cos(sim.time * 1.1 + pad.id * 0.7) * 0.5;
    drawLilyPad(surf, pad, pal, bobX, bobY);
    if (pad.hasLotus) {
      drawLotusFlower(surf, pad.x + bobX, pad.y + bobY - 1.5, pad.lotusScale ?? 1, pal);
    }
  }
  for (const frog of sim.frogs) {
    drawFrog(surf, frog, pal);
  }

  // Layer 5: Crisp water surface `+` sparkle glints
  drawSparkles(surf, pal, sim.time);

  // Layer 6: Foreground flora, Japanese stone lantern, irises, cattails, wildflowers, salamander
  drawStoneLantern(surf, pal, sim.time);
  drawCattails(surf, pal, sim.time);
  for (const ir of IRISES) {
    drawIris(surf, ir, pal, sim.time);
  }
  drawFlowers(surf, pal);
  drawSalamander(surf, pal, sim.time);

  // Layer 7: Fluttering butterflies & twilight fireflies
  for (const b of sim.butterflies) {
    drawButterfly(surf, b, pal);
  }
  drawFireflies(surf, sim, pal);

  // Subtle time-of-day atmospheric glaze
  if (pal.tintAlpha > 0.005) {
    const inv = 1 - pal.tintAlpha;
    const tr = pal.tintOverlay[0] * pal.tintAlpha;
    const tg = pal.tintOverlay[1] * pal.tintAlpha;
    const tb = pal.tintOverlay[2] * pal.tintAlpha;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = (data[i] * inv + tr) | 0;
      data[i + 1] = (data[i + 1] * inv + tg) | 0;
      data[i + 2] = (data[i + 2] * inv + tb) | 0;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/* -------------------------------------------------------------------------- */
/* Media Query Hook for prefers-reduced-motion                                */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion(): boolean {
  const [prefers, setPrefers] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefers(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setPrefers(ev.matches);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  return prefers;
}

/* -------------------------------------------------------------------------- */
/* Standalone Canvas Component                                                */
/* -------------------------------------------------------------------------- */

/**
 * Bare pixel-art pond terrarium canvas without toolbar controls.
 * Safe in SSR/jsdom environments where Canvas 2D context is unavailable.
 */
export function PixelPondTerrariumCanvas({
  bitDepth = "64bit",
  timeOfDay = "sunlit",
  tool = "ripple",
  animated = true,
  interactive = true,
  locale = "en",
  title,
  className,
  onClick,
  onKeyDown,
  ...props
}: PixelPondTerrariumCanvasProps) {
  const nibble = useNibble();
  const { playSound } = usePixelSound();
  const mediaReduced = usePrefersReducedMotion();
  const shouldAnimate = animated && !nibble.reducedMotion && !mediaReduced;

  const size = BIT_DEPTH_SIZES[bitDepth];
  const copy = COPY[locale];
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const simRef = React.useRef<TerrariumSim | null>(null);
  const staticRef = React.useRef<StaticScene | null>(null);
  const imageDataRef = React.useRef<{ w: number; h: number; img: ImageData } | null>(null);

  if (simRef.current === null) {
    simRef.current = createInitialSim();
  }

  const paintOnce = React.useCallback(() => {
    const canvas = canvasRef.current;
    const sim = simRef.current;
    if (!canvas || !sim) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    if (
      !staticRef.current ||
      staticRef.current.w !== size.w ||
      staticRef.current.h !== size.h ||
      staticRef.current.timeOfDay !== timeOfDay
    ) {
      staticRef.current = bakeStaticScene(size.w, size.h, timeOfDay);
    }

    if (
      !imageDataRef.current ||
      imageDataRef.current.w !== size.w ||
      imageDataRef.current.h !== size.h
    ) {
      imageDataRef.current = {
        w: size.w,
        h: size.h,
        img: ctx.createImageData(size.w, size.h),
      };
    }

    renderTerrariumFrame(ctx, imageDataRef.current.img, staticRef.current, sim);
  }, [size.w, size.h, timeOfDay]);

  const applyInteraction = React.useCallback(
    (vx: number, vy: number) => {
      const sim = simRef.current;
      if (!sim || !interactive) return;

      const x = clamp(vx, 12, VIRTUAL_W - 12);
      const y = clamp(vy, 12, VIRTUAL_H - 12);

      if (tool === "ripple") {
        addRipple(sim, x, y, 36, 1.0, 2.3);
        addRipple(sim, x + 2, y + 1, 20, 0.72, 1.7);
        startlePond(sim, x, y, 138, 1.0);
        playSound("blip");
      } else if (tool === "feed") {
        for (let i = 0; i < 4; i++) {
          const ox = Math.cos(i * 1.57 + sim.time) * (4 + i * 2.2);
          const oy = Math.sin(i * 1.57 + sim.time) * (3 + i * 1.5);
          sim.foods.push({
            x: clamp(x + ox, 120, 448),
            y: clamp(y + oy, 46, 212),
            age: 0,
            maxAge: 9.0,
            bobPhase: i * 1.3 + sim.time,
          });
        }
        if (sim.foods.length > 24) {
          sim.foods.splice(0, sim.foods.length - 24);
        }
        addRipple(sim, x, y, 22, 0.78, 1.8);
        playSound("click");
      } else {
        // leap: pick nearest frog and jump toward clicked spot (snap to pad if close)
        let nearestFrog = sim.frogs[0];
        let bestFrogD = Infinity;
        for (const f of sim.frogs) {
          const d = Math.hypot(f.x - x, f.y - y);
          if (d < bestFrogD) {
            bestFrogD = d;
            nearestFrog = f;
          }
        }
        let targetPadId: number | null = null;
        let tx = x;
        let ty = y;
        for (const id of FROG_PAD_IDS) {
          const pad = LILY_PADS[id];
          if (Math.hypot(pad.x - x, pad.y - y) <= pad.r + 14) {
            targetPadId = pad.id;
            tx = pad.x;
            ty = pad.y - 1;
            break;
          }
        }
        triggerFrogLeap(sim, nearestFrog, tx, ty, targetPadId);
        playSound("confirm");
      }

      if (!shouldAnimate) {
        paintOnce();
      }
    },
    [interactive, tool, playSound, shouldAnimate, paintOnce],
  );

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    staticRef.current = bakeStaticScene(size.w, size.h, timeOfDay);
    imageDataRef.current = {
      w: size.w,
      h: size.h,
      img: ctx.createImageData(size.w, size.h),
    };

    const stopLoop = startViewportRafLoop({
      element: canvas,
      enabled: shouldAnimate,
      targetFps: 40,
      initialTime: 0,
      onFrame: (_elapsed, _now, dtSec) => {
        const sim = simRef.current;
        const baked = staticRef.current;
        const buf = imageDataRef.current;
        if (!sim || !baked || !buf) return;
        if (dtSec > 0 && shouldAnimate) {
          stepSimulation(sim, dtSec);
        }
        renderTerrariumFrame(ctx, buf.img, baked, sim);
      },
    });

    return stopLoop;
  }, [size.w, size.h, timeOfDay, shouldAnimate]);

  const handlePointerClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(ev);
    if (!interactive || ev.defaultPrevented) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      applyInteraction(290, 148);
      return;
    }
    const vx = ((ev.clientX - rect.left) / rect.width) * VIRTUAL_W;
    const vy = ((ev.clientY - rect.top) / rect.height) * VIRTUAL_H;
    applyInteraction(vx, vy);
  };

  const handleKeyDown = (ev: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(ev);
    if (!interactive || ev.defaultPrevented) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      applyInteraction(274, 144);
    }
  };

  return (
    <div
      data-slot="pixel-terrarium-canvas"
      data-bit-depth={bitDepth}
      data-time-of-day={timeOfDay}
      data-tool={tool}
      data-animated={shouldAnimate ? "true" : "false"}
      data-interactive={interactive ? "true" : "false"}
      role={interactive ? "button" : "img"}
      tabIndex={interactive ? 0 : undefined}
      aria-label={title ?? copy.canvasLabel}
      onClick={handlePointerClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative w-full overflow-hidden select-none bg-[#0d2d34]",
        interactive && "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nb-accent)]",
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
/* Full Interactive Terrarium Block                                           */
/* -------------------------------------------------------------------------- */

function renderTimeIcon(time: PixelPondTerrariumTime): React.ReactNode {
  if (time === "sunlit") return <SunIcon size={12} />;
  if (time === "golden") return <FlameIcon size={12} />;
  if (time === "dusk") return <MoonIcon size={12} />;
  return <SparklesIcon size={12} />;
}

/**
 * Living Pixel Pond Terrarium block with interactive canvas, tool selector,
 * time-of-day lighting switcher, 8/16/32/64-bit resolution controls,
 * pause/resume toggle, bilingual EN/VI copy, and Nibble theme compatibility.
 */
export function PixelPondTerrarium({
  bitDepth: controlledBitDepth,
  defaultBitDepth = "64bit",
  onBitDepthChange,
  timeOfDay: controlledTime,
  defaultTimeOfDay = "sunlit",
  onTimeOfDayChange,
  tool: controlledTool,
  defaultTool = "ripple",
  onToolChange,
  animated = true,
  interactive = true,
  showControls = true,
  locale = "en",
  title,
  className,
  ...props
}: PixelPondTerrariumProps) {
  const { playSound } = usePixelSound();
  const [innerBitDepth, setInnerBitDepth] = React.useState<PixelPondTerrariumBitDepth>(defaultBitDepth);
  const [innerTime, setInnerTime] = React.useState<PixelPondTerrariumTime>(defaultTimeOfDay);
  const [innerTool, setInnerTool] = React.useState<PixelPondTerrariumTool>(defaultTool);
  const [playing, setPlaying] = React.useState(animated);

  React.useEffect(() => {
    setPlaying(animated);
  }, [animated]);

  const activeBitDepth = controlledBitDepth ?? innerBitDepth;
  const activeTime = controlledTime ?? innerTime;
  const activeTool = controlledTool ?? innerTool;
  const copy = COPY[locale];
  const resolvedTitle = title ?? copy.defaultTitle;

  const handleBitDepth = (depth: PixelPondTerrariumBitDepth) => {
    if (controlledBitDepth === undefined) setInnerBitDepth(depth);
    onBitDepthChange?.(depth);
    playSound("toggle");
  };

  const handleTime = (next: PixelPondTerrariumTime) => {
    if (controlledTime === undefined) setInnerTime(next);
    onTimeOfDayChange?.(next);
    playSound("toggle");
  };

  const handleTool = (next: PixelPondTerrariumTool) => {
    if (controlledTool === undefined) setInnerTool(next);
    onToolChange?.(next);
    playSound("click");
  };

  const handleTogglePlay = () => {
    setPlaying((prev) => !prev);
    playSound("toggle");
  };

  return (
    <div
      data-slot="pixel-terrarium"
      data-bit-depth={activeBitDepth}
      data-time-of-day={activeTime}
      data-tool={activeTool}
      data-animated={playing ? "true" : "false"}
      data-locale={locale}
      className={cn("nb-frame overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]", className)}
      {...props}
    >
      {/* Title header */}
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

      {/* Living pixel pond canvas */}
      <PixelPondTerrariumCanvas
        bitDepth={activeBitDepth}
        timeOfDay={activeTime}
        tool={activeTool}
        animated={playing}
        interactive={interactive}
        locale={locale}
        title={resolvedTitle}
      />

      {/* Interactive control strip */}
      {showControls ? (
        <div className="space-y-2 border-t-[var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Tool selector */}
            <div
              role="group"
              aria-label={copy.toolsGroup}
              className="flex flex-wrap items-center gap-1"
            >
              {TOOL_ORDER.map((item) => {
                const selected = activeTool === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleTool(item)}
                    className={cn(
                      "nb-interactive border border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold transition-colors",
                      selected
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
                    )}
                  >
                    {copy.tools[item]}
                  </button>
                );
              })}
            </div>

            {/* Resolution selector */}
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

            <p className="text-[11px] leading-snug text-[var(--nb-muted)]">
              {copy.hints[activeTool]}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
