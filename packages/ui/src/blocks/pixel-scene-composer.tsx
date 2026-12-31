/**
 * @registry
 * name="pixel-scene-composer"
 * type="block"
 * title="Pixel Scene Composer"
 * description="Interactive drag-and-drop living pixel art painting studio with 72 animated 32px/64px stamps, 24-hour Bayer-dithered sky/terrain/lake backdrop, weather overlays, layer ordering, 6 presets, PNG export, and React JSX export."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import {
  drawPixelStamp,
  getPixelStampMeta,
  PIXEL_STAMP_CATALOG,
  PIXEL_STAMP_CATEGORIES,
  type PixelStampCategory,
  type PixelStampId,
} from "../lib/pixel-stamps";
import {
  observeCanvasVisibility,
  observeTabVisibility,
  shouldAnimateTab,
  startViewportRafLoop,
} from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type ComposerBackdrop =
  | "alpine-lake"
  | "sakura-meadow"
  | "starry-sea"
  | "forest-valley";

export type ComposerWeather =
  | "clear"
  | "rain"
  | "snow"
  | "sakura"
  | "fireflies";

export type ComposerPresetId =
  | "alpine-cabin"
  | "sakura-shrine"
  | "starry-lighthouse"
  | "sunlit-garden"
  | "koi-karst-garden"
  | "coastal-lantern-lane";

export type ComposerLocale = "en" | "vi";

export interface ComposedStampItem {
  uid: string;
  stamp: PixelStampId;
  /** 0..100 (% across canvas width). */
  x: number;
  /** 0..100 (% across canvas height — bottom-center anchor matching pixel-stamps.ts). */
  y: number;
  /** 0.4..2.5 scale multiplier (default from stamp metadata). */
  scale: number;
  flipX?: boolean;
  zIndex: number;
}

export interface ComposerPreset {
  id: ComposerPresetId;
  label: { en: string; vi: string };
  backdrop: ComposerBackdrop;
  hour: number;
  weather: ComposerWeather;
  items: ComposedStampItem[];
}

export interface PixelComposedSceneProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  items: ComposedStampItem[];
  backdrop?: ComposerBackdrop;
  /** 0..24 time of day (defaults to 17.5 golden hour). */
  hour?: number;
  weather?: ComposerWeather;
  /** Internal pixel resolution preset (32 = 320x180, 64 = 640x360). Defaults to 64. */
  resolution?: 32 | 64;
  animated?: boolean;
  /** Fixed animation clock in seconds (overrides rAF when provided). */
  time?: number;
  /** Shows a crisp dashed pixel selection frame around the active stamp (editor only). */
  selectedUid?: string | null;
  className?: string;
}

export interface ExportComposedScenePngOptions {
  items: ComposedStampItem[];
  backdrop?: ComposerBackdrop;
  hour?: number;
  weather?: ComposerWeather;
  resolution?: 32 | 64;
  time?: number;
  /** Multiplier applied over logical canvas size (defaults to 2 => 1280x720 at 64px). */
  exportScale?: number;
}

export interface PixelSceneComposerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  defaultPreset?: ComposerPresetId;
  defaultItems?: ComposedStampItem[];
  defaultBackdrop?: ComposerBackdrop;
  defaultHour?: number;
  defaultWeather?: ComposerWeather;
  defaultResolution?: 32 | 64;
  locale?: ComposerLocale;
  animated?: boolean;
  onSceneChange?: (scene: {
    items: ComposedStampItem[];
    backdrop: ComposerBackdrop;
    hour: number;
    weather: ComposerWeather;
    resolution: 32 | 64;
  }) => void;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Metadata & Presets                                                         */
/* -------------------------------------------------------------------------- */

export const COMPOSER_BACKDROPS: readonly {
  id: ComposerBackdrop;
  label: { en: string; vi: string };
}[] = [
  { id: "alpine-lake", label: { en: "Alpine Lake", vi: "Hồ núi" } },
  { id: "sakura-meadow", label: { en: "Sakura Meadow", vi: "Đồi anh đào" } },
  { id: "starry-sea", label: { en: "Starry Sea", vi: "Biển đêm" } },
  { id: "forest-valley", label: { en: "Forest Valley", vi: "Thung lũng" } },
];

export const COMPOSER_WEATHERS: readonly {
  id: ComposerWeather;
  label: { en: string; vi: string };
}[] = [
  { id: "clear", label: { en: "Clear", vi: "Quang đãng" } },
  { id: "rain", label: { en: "Rain", vi: "Mưa" } },
  { id: "snow", label: { en: "Snow", vi: "Tuyết" } },
  { id: "sakura", label: { en: "Sakura", vi: "Hoa đào" } },
  { id: "fireflies", label: { en: "Fireflies", vi: "Đom đóm" } },
];

const TIME_PRESETS = [
  { hour: 6.2, en: "Dawn", vi: "Bình minh" },
  { hour: 11.5, en: "Noon", vi: "Trưa" },
  { hour: 17.5, en: "Sunset", vi: "Hoàng hôn" },
  { hour: 22, en: "Night", vi: "Đêm" },
] as const;

export const COMPOSER_PRESETS: readonly ComposerPreset[] = [
  {
    id: "alpine-cabin",
    label: { en: "Alpine Cabin", vi: "Nhà gỗ hồ núi" },
    backdrop: "alpine-lake",
    hour: 17.5,
    weather: "fireflies",
    items: [
      { uid: "ac-cloud-1", stamp: "fluffy-cloud", x: 18, y: 22, scale: 1.05, zIndex: 2 },
      { uid: "ac-cloud-2", stamp: "fluffy-cloud", x: 84, y: 20, scale: 0.96, flipX: true, zIndex: 3 },
      { uid: "ac-birds", stamp: "bird-flock", x: 52, y: 26, scale: 0.9, zIndex: 4 },
      { uid: "ac-mtn-1", stamp: "snow-mountain", x: 27, y: 60, scale: 1.95, zIndex: 5 },
      { uid: "ac-mtn-2", stamp: "snow-mountain", x: 70, y: 60, scale: 2.05, flipX: true, zIndex: 6 },
      { uid: "ac-pine-1", stamp: "alpine-pine", x: 8, y: 78, scale: 1.15, zIndex: 10 },
      { uid: "ac-pine-2", stamp: "alpine-pine", x: 17, y: 82, scale: 1.35, zIndex: 11 },
      { uid: "ac-pine-3", stamp: "alpine-pine", x: 91, y: 79, scale: 1.3, flipX: true, zIndex: 12 },
      { uid: "ac-sakura", stamp: "sakura-tree", x: 80, y: 85, scale: 1.38, flipX: true, zIndex: 14 },
      { uid: "ac-cabin", stamp: "alpine-cabin", x: 33, y: 85, scale: 1.35, zIndex: 16 },
      { uid: "ac-duck", stamp: "pond-duck", x: 51, y: 72, scale: 0.68, zIndex: 18 },
      { uid: "ac-dock", stamp: "dock-rowboat", x: 59, y: 88, scale: 1.25, zIndex: 22 },
      { uid: "ac-lantern", stamp: "stone-lantern", x: 45, y: 89, scale: 0.78, zIndex: 24 },
      { uid: "ac-firefly", stamp: "firefly-cluster", x: 22, y: 89, scale: 0.95, zIndex: 30 },
    ],
  },
  {
    id: "sakura-shrine",
    label: { en: "Sakura Shrine", vi: "Chùa anh đào" },
    backdrop: "sakura-meadow",
    hour: 6.25,
    weather: "sakura",
    items: [
      { uid: "ss-sun", stamp: "radiant-sun", x: 39, y: 39, scale: 1.12, zIndex: 1 },
      { uid: "ss-cloud", stamp: "fluffy-cloud", x: 20, y: 24, scale: 1.08, zIndex: 2 },
      { uid: "ss-peak", stamp: "misty-peak", x: 76, y: 66, scale: 1.95, zIndex: 4 },
      { uid: "ss-tree-l", stamp: "sakura-tree", x: 18, y: 80, scale: 1.5, zIndex: 10 },
      { uid: "ss-pagoda", stamp: "sakura-pagoda", x: 52, y: 79, scale: 1.55, zIndex: 12 },
      { uid: "ss-tree-r", stamp: "sakura-tree", x: 83, y: 82, scale: 1.48, flipX: true, zIndex: 13 },
      { uid: "ss-lantern-l", stamp: "stone-lantern", x: 32, y: 88, scale: 0.8, zIndex: 20 },
      { uid: "ss-lantern-r", stamp: "stone-lantern", x: 71, y: 89, scale: 0.8, flipX: true, zIndex: 21 },
      { uid: "ss-bridge", stamp: "arched-bridge", x: 52, y: 97, scale: 1.38, zIndex: 22 },
      { uid: "ss-lotus", stamp: "lotus-bloom", x: 21, y: 97, scale: 0.78, zIndex: 26 },
      { uid: "ss-butterfly", stamp: "butterfly-duo", x: 36, y: 66, scale: 0.78, zIndex: 30 },
    ],
  },
  {
    id: "starry-lighthouse",
    label: { en: "Starry Lighthouse", vi: "Hải đăng cực quang" },
    backdrop: "starry-sea",
    hour: 22,
    weather: "clear",
    items: [
      { uid: "sl-aurora", stamp: "aurora-ribbon", x: 47, y: 34, scale: 2.15, zIndex: 1 },
      { uid: "sl-moon", stamp: "crescent-moon", x: 78, y: 28, scale: 0.95, zIndex: 3 },
      { uid: "sl-star", stamp: "shooting-star", x: 25, y: 28, scale: 1.0, zIndex: 4 },
      { uid: "sl-fall", stamp: "waterfall-rock", x: 19, y: 81, scale: 1.5, zIndex: 10 },
      { uid: "sl-tower", stamp: "coastal-lighthouse", x: 76, y: 82, scale: 1.68, zIndex: 14 },
      { uid: "sl-dock", stamp: "dock-rowboat", x: 42, y: 86, scale: 1.25, zIndex: 18 },
      { uid: "sl-shroom", stamp: "glow-mushrooms", x: 13, y: 93, scale: 0.82, zIndex: 22 },
      { uid: "sl-fire", stamp: "campfire", x: 29, y: 94, scale: 0.88, zIndex: 24 },
    ],
  },
  {
    id: "sunlit-garden",
    label: { en: "Sunlit Garden", vi: "Vườn hoa nắng trưa" },
    backdrop: "forest-valley",
    hour: 11.5,
    weather: "clear",
    items: [
      { uid: "sg-sun", stamp: "radiant-sun", x: 82, y: 29, scale: 1.05, zIndex: 1 },
      { uid: "sg-rainbow", stamp: "rainbow-arc", x: 52, y: 65, scale: 2.15, zIndex: 2 },
      { uid: "sg-cloud", stamp: "fluffy-cloud", x: 21, y: 26, scale: 1.15, zIndex: 3 },
      { uid: "sg-oak", stamp: "ancient-oak", x: 20, y: 83, scale: 1.52, zIndex: 10 },
      { uid: "sg-arch", stamp: "mossy-arch", x: 56, y: 82, scale: 1.35, zIndex: 12 },
      { uid: "sg-grass", stamp: "wild-grass", x: 10, y: 95, scale: 0.85, zIndex: 18 },
      { uid: "sg-sunflower", stamp: "sunflower-patch", x: 35, y: 94, scale: 0.88, zIndex: 20 },
      { uid: "sg-rose", stamp: "rose-bush", x: 73, y: 93, scale: 0.86, zIndex: 21 },
      { uid: "sg-tulip", stamp: "tulip-row", x: 87, y: 95, scale: 0.85, zIndex: 22 },
      { uid: "sg-bee", stamp: "honey-bee", x: 39, y: 81, scale: 0.68, zIndex: 28 },
      { uid: "sg-butterfly", stamp: "butterfly-duo", x: 71, y: 78, scale: 0.78, zIndex: 29 },
    ],
  },
  {
    id: "koi-karst-garden",
    label: { en: "Koi Karst Garden", vi: "Vườn koi núi đá vôi" },
    backdrop: "sakura-meadow",
    hour: 11,
    weather: "clear",
    items: [
      { uid: "kk-cliff", stamp: "floating-sky-cliff", x: 18, y: 42, scale: 1.45, zIndex: 2 },
      { uid: "kk-karst", stamp: "karst-spire", x: 72, y: 62, scale: 1.85, zIndex: 5 },
      { uid: "kk-stream", stamp: "winding-stream", x: 48, y: 78, scale: 1.7, zIndex: 8 },
      { uid: "kk-steps", stamp: "stepping-stones", x: 36, y: 86, scale: 1.15, zIndex: 12 },
      { uid: "kk-torii", stamp: "shrine-torii-steps", x: 78, y: 84, scale: 1.2, zIndex: 14 },
      { uid: "kk-lily", stamp: "lily-pad-cluster", x: 52, y: 90, scale: 1.15, zIndex: 16 },
      { uid: "kk-kohaku", stamp: "koi-kohaku", x: 42, y: 93, scale: 0.85, zIndex: 20 },
      { uid: "kk-gold", stamp: "koi-gold", x: 58, y: 96, scale: 0.8, flipX: true, zIndex: 21 },
      { uid: "kk-calico", stamp: "koi-calico", x: 28, y: 95, scale: 0.78, zIndex: 22 },
      { uid: "kk-betta", stamp: "betta-crimson", x: 66, y: 94, scale: 0.72, zIndex: 23 },
    ],
  },
  {
    id: "coastal-lantern-lane",
    label: { en: "Coastal Lantern Lane", vi: "Phố đèn ven biển" },
    backdrop: "starry-sea",
    hour: 21.5,
    weather: "clear",
    items: [
      { uid: "cl-fuji", stamp: "fuji-volcano", x: 22, y: 58, scale: 1.9, zIndex: 3 },
      { uid: "cl-villa", stamp: "riviera-villa", x: 58, y: 70, scale: 1.25, zIndex: 8 },
      { uid: "cl-dome", stamp: "cyclades-dome", x: 78, y: 66, scale: 1.15, zIndex: 9 },
      { uid: "cl-path", stamp: "sakura-petal-path", x: 48, y: 84, scale: 1.45, zIndex: 12 },
      { uid: "cl-canal", stamp: "canal-lantern-bank", x: 30, y: 88, scale: 1.25, zIndex: 14 },
      { uid: "cl-ramen", stamp: "ramen-stall", x: 68, y: 86, scale: 1.15, zIndex: 16 },
      { uid: "cl-boat", stamp: "sailboat-white", x: 16, y: 78, scale: 1.05, zIndex: 18 },
      { uid: "cl-cat", stamp: "emerald-black-cat", x: 86, y: 94, scale: 0.85, zIndex: 24 },
    ],
  },
];

const COPY = {
  en: {
    title: "Pixel Scene Composer",
    subtitle: "Drag & drop 72 living pixel stamps · 24h Bayer sky · Export PNG & JSX",
    presets: "Presets",
    backdrop: "Backdrop",
    weather: "Weather",
    lighting: "Lighting",
    palette: "Stamp Palette",
    layers: "Layers",
    all: "All",
    resolution: "Grid",
    undo: "Undo",
    clear: "Clear all",
    copyJsx: "Copy JSX",
    copied: "Copied!",
    downloadPng: "Download PNG",
    playCycle: "Play day cycle",
    pauseCycle: "Pause day cycle",
    inspectorEmpty: "Click a stamp on canvas to edit, or drag/click from palette to add.",
    placeHint: "Click anywhere on the canvas to place:",
    cancelPlace: "Cancel",
    scale: "Scale",
    flip: "Flip X",
    forward: "Front",
    backward: "Back",
    duplicate: "Duplicate",
    remove: "Delete",
    dragTip: "Drag to move",
    noLayers: "Canvas is empty",
    layerHint: "items",
    glowTag: "Glow",
  },
  vi: {
    title: "Xưởng Ghép Tranh Pixel Sống",
    subtitle: "Kéo thả 72 mảnh pixel động · Ánh sáng Bayer 24h · Xuất PNG & JSX",
    presets: "Mẫu tranh",
    backdrop: "Cảnh nền",
    weather: "Thời tiết",
    lighting: "Ánh sáng",
    palette: "Kho mảnh ghép",
    layers: "Các lớp",
    all: "Tất cả",
    resolution: "Lưới",
    undo: "Hoàn tác",
    clear: "Dọn tranh",
    copyJsx: "Chép JSX",
    copied: "Đã chép!",
    downloadPng: "Tải PNG",
    playCycle: "Chạy ngày đêm",
    pauseCycle: "Tạm dừng",
    inspectorEmpty: "Chọn 1 mảnh trên tranh để chỉnh sửa, hoặc kéo/bấm mảnh từ kho để thêm.",
    placeHint: "Chạm bất kỳ vị trí nào trên tranh để đặt:",
    cancelPlace: "Hủy",
    scale: "Tỉ lệ",
    flip: "Lật ngang",
    forward: "Lên trên",
    backward: "Xuống dưới",
    duplicate: "Nhân bản",
    remove: "Xóa",
    dragTip: "Kéo để di chuyển",
    noLayers: "Khung tranh đang trống",
    layerHint: "lớp",
    glowTag: "Phát sáng",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Color, Math & Diurnal Sky Helpers                                          */
/* -------------------------------------------------------------------------- */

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

function rgbCss(c: RGB, alpha = 1): string {
  if (alpha >= 0.999) return `rgb(${c[0]},${c[1]},${c[2]})`;
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(2)})`;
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

function sampleStops(stops: readonly RGB[], t: number, x: number, y: number): RGB {
  const last = stops.length - 1;
  const scaled = clamp(t, 0, 1) * last;
  const idx = Math.min(last - 1, Math.floor(scaled));
  const local = scaled - idx;
  return local > bayerAt(x, y) ? stops[idx + 1] : stops[idx];
}

function rgbLuminance(c: RGB): number {
  return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
}

interface DiurnalPalette {
  sky: readonly [RGB, RGB, RGB, RGB];
  ambientTint: RGB;
  ambientStrength: number;
  starAlpha: number;
  waterTint: RGB;
}

const DIURNAL_KEYFRAMES: readonly {
  hour: number;
  sky: readonly [RGB, RGB, RGB, RGB];
  ambientTint: RGB;
  ambientStrength: number;
  starAlpha: number;
}[] = [
  {
    hour: 0,
    sky: [hexToRgb("#080C22"), hexToRgb("#0F1638"), hexToRgb("#192250"), hexToRgb("#26306B")],
    ambientTint: hexToRgb("#10173A"),
    ambientStrength: 0.72,
    starAlpha: 1,
  },
  {
    hour: 4.5,
    sky: [hexToRgb("#12173A"), hexToRgb("#232559"), hexToRgb("#46356C"), hexToRgb("#7B4D78")],
    ambientTint: hexToRgb("#24204A"),
    ambientStrength: 0.56,
    starAlpha: 0.72,
  },
  {
    hour: 6.2,
    sky: [hexToRgb("#E78DA5"), hexToRgb("#FCA3A4"), hexToRgb("#FDD2C7"), hexToRgb("#FEE2CE")],
    ambientTint: hexToRgb("#F7A99A"),
    ambientStrength: 0.2,
    starAlpha: 0.14,
  },
  {
    hour: 9,
    sky: [hexToRgb("#B7E3FB"), hexToRgb("#ABE0FD"), hexToRgb("#B7CAFA"), hexToRgb("#E4C3EA")],
    ambientTint: hexToRgb("#C8E4FB"),
    ambientStrength: 0.08,
    starAlpha: 0,
  },
  {
    hour: 12.5,
    sky: [hexToRgb("#2174D4"), hexToRgb("#479CEE"), hexToRgb("#7EC4FA"), hexToRgb("#C2E8FF")],
    ambientTint: hexToRgb("#FFFFFF"),
    ambientStrength: 0,
    starAlpha: 0,
  },
  {
    hour: 15.5,
    sky: [hexToRgb("#2A6DB8"), hexToRgb("#5496D6"), hexToRgb("#94BEE8"), hexToRgb("#EBD1B5")],
    ambientTint: hexToRgb("#FCD5A4"),
    ambientStrength: 0.12,
    starAlpha: 0,
  },
  {
    hour: 17.5,
    sky: [hexToRgb("#3D2B66"), hexToRgb("#9C3E6B"), hexToRgb("#EB6D4F"), hexToRgb("#FFC26B")],
    ambientTint: hexToRgb("#E0664F"),
    ambientStrength: 0.3,
    starAlpha: 0.18,
  },
  {
    hour: 19.2,
    sky: [hexToRgb("#171940"), hexToRgb("#382861"), hexToRgb("#7A3E6B"), hexToRgb("#C86B6B")],
    ambientTint: hexToRgb("#281D4D"),
    ambientStrength: 0.54,
    starAlpha: 0.65,
  },
  {
    hour: 21.5,
    sky: [hexToRgb("#0A0F28"), hexToRgb("#121A40"), hexToRgb("#1E2859"), hexToRgb("#2D3873")],
    ambientTint: hexToRgb("#10173A"),
    ambientStrength: 0.7,
    starAlpha: 0.98,
  },
  {
    hour: 24,
    sky: [hexToRgb("#080C22"), hexToRgb("#0F1638"), hexToRgb("#192250"), hexToRgb("#26306B")],
    ambientTint: hexToRgb("#10173A"),
    ambientStrength: 0.72,
    starAlpha: 1,
  },
];

function computeDiurnalPalette(rawHour: number, weather: ComposerWeather): DiurnalPalette {
  const hour = wrapHour(rawHour);
  let a = DIURNAL_KEYFRAMES[0];
  let b = DIURNAL_KEYFRAMES[DIURNAL_KEYFRAMES.length - 1];
  for (let i = 0; i < DIURNAL_KEYFRAMES.length - 1; i++) {
    if (hour >= DIURNAL_KEYFRAMES[i].hour && hour <= DIURNAL_KEYFRAMES[i + 1].hour) {
      a = DIURNAL_KEYFRAMES[i];
      b = DIURNAL_KEYFRAMES[i + 1];
      break;
    }
  }
  const t = smoothstep(0, 1, (hour - a.hour) / Math.max(0.0001, b.hour - a.hour));
  const sky: [RGB, RGB, RGB, RGB] = [
    mixRgb(a.sky[0], b.sky[0], t),
    mixRgb(a.sky[1], b.sky[1], t),
    mixRgb(a.sky[2], b.sky[2], t),
    mixRgb(a.sky[3], b.sky[3], t),
  ];
  let ambientTint = mixRgb(a.ambientTint, b.ambientTint, t);
  let ambientStrength = lerp(a.ambientStrength, b.ambientStrength, t);
  let starAlpha = lerp(a.starAlpha, b.starAlpha, t);

  if (weather === "rain") {
    const slate: RGB = [66, 84, 114];
    for (let i = 0; i < 4; i++) {
      const lum = 0.35 + 0.7 * rgbLuminance(sky[i]);
      sky[i] = mixRgb(sky[i], [Math.round(slate[0] * lum), Math.round(slate[1] * lum), Math.round(slate[2] * lum)], 0.52);
    }
    ambientTint = mixRgb(ambientTint, [36, 48, 72], 0.45);
    ambientStrength = Math.min(0.8, ambientStrength + 0.16);
    starAlpha *= 0.12;
  } else if (weather === "snow") {
    const frost: RGB = [196, 212, 232];
    for (let i = 0; i < 4; i++) {
      const lum = 0.32 + 0.75 * rgbLuminance(sky[i]);
      sky[i] = mixRgb(sky[i], [Math.round(frost[0] * lum), Math.round(frost[1] * lum), Math.round(frost[2] * lum)], 0.36);
    }
    starAlpha *= 0.45;
  }

  const waterTint = mixRgb([34, 88, 128], sky[2], 0.42);
  return { sky, ambientTint, ambientStrength, starAlpha, waterTint };
}

function shadeLand(base: RGB, d: DiurnalPalette, strength = 0.68): RGB {
  return mixRgb(base, d.ambientTint, d.ambientStrength * strength);
}

function formatHour(hour: number): string {
  const h = wrapHour(hour);
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function getCanvasDims(resolution: 32 | 64): { width: number; height: number; baseSize: number } {
  return resolution === 32
    ? { width: 320, height: 180, baseSize: 44 }
    : { width: 640, height: 360, baseSize: 88 };
}

function clonePresetItems(preset: ComposerPreset): ComposedStampItem[] {
  return preset.items.map((item) => ({ ...item }));
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* -------------------------------------------------------------------------- */
/* Cached Bayer-Dithered Backdrop Renderer                                    */
/* -------------------------------------------------------------------------- */

const BACKDROP_CACHE = new Map<string, HTMLCanvasElement>();

function setPixel(data: Uint8ClampedArray, w: number, h: number, x: number, y: number, c: RGB): void {
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  const i = (y * w + x) * 4;
  data[i] = c[0];
  data[i + 1] = c[1];
  data[i + 2] = c[2];
  data[i + 3] = 255;
}

function paintBackdropPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  backdrop: ComposerBackdrop,
  hour: number,
  weather: ComposerWeather,
): void {
  const d = computeDiurnalPalette(hour, weather);
  const horizonY = Math.round(
    backdrop === "starry-sea" ? h * 0.56 : backdrop === "sakura-meadow" ? h * 0.6 : h * 0.58,
  );

  // 1. Bayer-dithered sky gradient
  for (let y = 0; y < horizonY + 12 && y < h; y++) {
    const t = clamp(y / Math.max(1, horizonY - 1), 0, 1);
    for (let x = 0; x < w; x++) {
      setPixel(data, w, h, x, y, sampleStops(d.sky, t, x, y));
    }
  }

  // 2. Subtle Milky Way diagonal dust band on dark nights
  if (d.starAlpha > 0.35) {
    for (let y = 0; y < horizonY; y++) {
      for (let x = 0; x < w; x++) {
        const bandDist = Math.abs((x / w) * 0.72 + (y / horizonY) * 0.52 - 0.62);
        if (bandDist < 0.14) {
          const strength = (1 - bandDist / 0.14) * d.starAlpha * 0.28;
          if (strength > bayerAt(x, y)) {
            const idx = (y * w + x) * 4;
            data[idx] = Math.min(255, data[idx] + 28);
            data[idx + 1] = Math.min(255, data[idx + 1] + 34);
            data[idx + 2] = Math.min(255, data[idx + 2] + 56);
          }
        }
      }
    }
  }

  // 3. Static distant starfield
  if (d.starAlpha > 0.08) {
    const count = backdrop === "starry-sea" ? 130 : 88;
    for (let i = 0; i < count; i++) {
      const sx = Math.floor(hash2(i, 1, 17) * w);
      const sy = Math.floor(hash2(i, 2, 31) * (horizonY - 4));
      const bright = hash2(i, 3, 53);
      if (bright > 1 - d.starAlpha * 0.92) {
        const starColor: RGB =
          bright > 0.88 ? [255, 248, 224] : bright > 0.68 ? [214, 232, 255] : [170, 194, 235];
        setPixel(data, w, h, sx, sy, starColor);
        if (bright > 0.94 && sy + 1 < horizonY) {
          setPixel(data, w, h, sx + 1, sy, mixRgb(starColor, d.sky[0], 0.5));
          setPixel(data, w, h, sx - 1, sy, mixRgb(starColor, d.sky[0], 0.5));
        }
      }
    }
  }

  // 4. Backdrop-specific terrain & water
  if (backdrop === "alpine-lake") {
    const ridgeDark = shadeLand(mixRgb([64, 88, 120], d.sky[2], 0.42), d, 0.48);
    const farTree = shadeLand([42, 78, 72], d, 0.62);
    const waterTop = mixRgb(d.sky[3], [58, 118, 152], 0.45);
    const waterMid = mixRgb(d.waterTint, [36, 82, 120], 0.52);
    const waterDeep = shadeLand([26, 62, 98], d, 0.55);
    const grassLight = shadeLand([96, 152, 86], d, 0.62);
    const grassMid = shadeLand([66, 118, 66], d, 0.68);
    const grassDark = shadeLand([42, 84, 52], d, 0.72);
    const pebble = shadeLand([124, 118, 108], d, 0.65);

    const lakeEnd = Math.round(h * 0.84);
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const ridgeH = Math.round(
        horizonY - 8 - Math.sin(nx * Math.PI * 3.1 + 0.4) * 7 - Math.cos(nx * Math.PI * 7.2) * 3,
      );
      for (let y = ridgeH; y < horizonY; y++) {
        setPixel(data, w, h, x, y, ridgeDark);
      }

      // Far shoreline treeline silhouette
      const treeH = horizonY - 2 - Math.round((Math.sin(nx * 52) * 0.5 + 0.5) * 3 + hash2(x, 4, 7) * 2);
      for (let y = treeH; y < horizonY + 1; y++) {
        setPixel(data, w, h, x, y, farTree);
      }

      // Lake water with mirrored Bayer sky reflection
      for (let y = horizonY; y < lakeEnd; y++) {
        const wt = (y - horizonY) / Math.max(1, lakeEnd - horizonY);
        const c = sampleStops([waterTop, waterMid, waterDeep], wt, x, y);
        setPixel(data, w, h, x, y, c);
      }

      // Foreground bank curves inward around the center dock bay
      const bay = Math.exp(-Math.pow((nx - 0.56) / 0.16, 2)) * (h * 0.12);
      const bankY = Math.round(
        h * 0.76 +
          bay +
          Math.sin(nx * Math.PI * 2.4 + 0.7) * (h * 0.028) +
          Math.cos(nx * 19) * 1.1,
      );
      for (let y = bankY; y < h; y++) {
        const gt = clamp((y - bankY) / Math.max(1, h - bankY), 0, 1);
        let col = sampleStops([grassLight, grassMid, grassDark], gt, x, y);
        if (y - bankY <= 2) {
          col = (x + y) % 3 === 0 ? pebble : mixRgb(grassLight, pebble, 0.35);
        } else if (hash2(x, y, 12) > 0.985) {
          col = mixRgb(grassLight, [252, 232, 168], 0.6);
        }
        setPixel(data, w, h, x, y, col);
      }
    }
    return;
  }

  if (backdrop === "sakura-meadow") {
    const hillFar = shadeLand(mixRgb([144, 152, 164], d.sky[3], 0.38), d, 0.45);
    const hillMid = shadeLand([112, 148, 96], d, 0.56);
    const grassLight = shadeLand([142, 178, 102], d, 0.58);
    const grassMid = shadeLand([104, 144, 78], d, 0.66);
    const grassDark = shadeLand([72, 110, 62], d, 0.72);
    const streamTop = mixRgb(d.sky[2], [116, 178, 212], 0.45);
    const streamDeep = mixRgb(d.waterTint, [74, 128, 168], 0.48);
    const petal = shadeLand([252, 200, 214], d, 0.3);

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const yFar = Math.round(horizonY - 5 - Math.sin(nx * Math.PI * 2.2) * 8);
      for (let y = yFar; y < h; y++) {
        setPixel(data, w, h, x, y, hillFar);
      }

      const yMid = Math.round(h * 0.66 + Math.sin(nx * Math.PI * 2.6 + 1.5) * (h * 0.045));
      for (let y = yMid; y < h; y++) {
        const mt = clamp((y - yMid) / (h * 0.16), 0, 1);
        setPixel(data, w, h, x, y, mt > bayerAt(x, y) ? grassMid : hillMid);
      }

      const yFront = Math.round(h * 0.77 + Math.cos(nx * Math.PI * 3.1 + 0.5) * (h * 0.025));
      for (let y = yFront; y < h; y++) {
        const ft = clamp((y - yFront) / Math.max(1, h - yFront), 0, 1);
        let col = sampleStops([grassLight, grassMid, grassDark], ft, x, y);
        // Gentle garden stream meandering across lower foreground for arched bridge & lotus
        const streamCenter = h * 0.91 + Math.sin(nx * Math.PI * 2.0 + 0.6) * (h * 0.032);
        const streamHalf = h * 0.045 + Math.cos(nx * 5) * (h * 0.01);
        if (Math.abs(y - streamCenter) < streamHalf) {
          const st = clamp((y - (streamCenter - streamHalf)) / (streamHalf * 2), 0, 1);
          col = sampleStops([streamTop, streamDeep], st, x, y);
        } else if (hash2(x, y, 27) > 0.978) {
          col = petal;
        }
        setPixel(data, w, h, x, y, col);
      }
    }
    return;
  }

  if (backdrop === "starry-sea") {
    const seaTop = mixRgb(d.sky[3], [32, 74, 128], 0.55);
    const seaMid = mixRgb(d.waterTint, [20, 48, 92], 0.65);
    const seaDeep = shadeLand([12, 28, 62], d, 0.52);
    const rockLight = shadeLand([92, 92, 108], d, 0.58);
    const rockDark = shadeLand([44, 46, 62], d, 0.72);
    const sandLight = shadeLand([188, 166, 128], d, 0.64);
    const sandDark = shadeLand([126, 108, 86], d, 0.7);

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      for (let y = horizonY; y < h; y++) {
        const st = clamp((y - horizonY) / Math.max(1, h - horizonY), 0, 1);
        setPixel(data, w, h, x, y, sampleStops([seaTop, seaMid, seaDeep], st, x, y));
      }

      // Left basalt rock headland & sandy campfire cove
      if (nx < 0.42) {
        const t = nx / 0.42;
        const shoreY = Math.round(h * (0.7 + t * t * 0.28) + Math.sin(nx * 24) * 2.2);
        for (let y = shoreY; y < h; y++) {
          const gt = clamp((y - shoreY) / Math.max(1, h - shoreY), 0, 1);
          const isSand = nx > 0.14 && y > h * 0.85;
          setPixel(
            data,
            w,
            h,
            x,
            y,
            isSand
              ? sampleStops([sandLight, sandDark], gt, x, y)
              : sampleStops([rockLight, rockDark], gt, x, y),
          );
        }
      }

      // Right cliff shelf supporting the lighthouse
      if (nx > 0.58) {
        const t = (nx - 0.58) / 0.42;
        const cliffY = Math.round(h * (0.98 - Math.pow(t, 0.62) * 0.26) + Math.cos(nx * 26) * 2);
        for (let y = cliffY; y < h; y++) {
          const gt = clamp((y - cliffY) / Math.max(1, h - cliffY), 0, 1);
          setPixel(data, w, h, x, y, sampleStops([rockLight, rockDark], gt, x, y));
        }
      }
    }
    return;
  }

  // "forest-valley"
  const distantForest = shadeLand(mixRgb([58, 108, 104], d.sky[2], 0.36), d, 0.48);
  const midHill = shadeLand([68, 128, 72], d, 0.58);
  const meadowLight = shadeLand([124, 174, 82], d, 0.55);
  const meadowMid = shadeLand([88, 142, 66], d, 0.64);
  const meadowDark = shadeLand([56, 98, 52], d, 0.72);
  const wildFlowerA = shadeLand([254, 232, 122], d, 0.3);
  const wildFlowerB = shadeLand([248, 166, 198], d, 0.3);

  for (let x = 0; x < w; x++) {
    const nx = x / w;
    const canopyY = Math.round(
      horizonY - 8 - Math.sin(nx * Math.PI * 2.5 + 0.3) * 5 - Math.abs(Math.sin(nx * 36)) * 3.5,
    );
    for (let y = canopyY; y < h; y++) {
      setPixel(data, w, h, x, y, distantForest);
    }

    const hillY = Math.round(h * 0.64 + Math.sin(nx * Math.PI * 2.8 + 2.2) * (h * 0.04));
    for (let y = hillY; y < h; y++) {
      const ht = clamp((y - hillY) / (h * 0.14), 0, 1);
      setPixel(data, w, h, x, y, ht > bayerAt(x, y) ? meadowMid : midHill);
    }

    const valleyY = Math.round(h * 0.74 + Math.cos(nx * Math.PI * 2.2 - 0.3) * (h * 0.028));
    for (let y = valleyY; y < h; y++) {
      const vt = clamp((y - valleyY) / Math.max(1, h - valleyY), 0, 1);
      let col = sampleStops([meadowLight, meadowMid, meadowDark], vt, x, y);
      const n = hash2(x, y, 41);
      if (n > 0.992) col = wildFlowerA;
      else if (n > 0.985) col = wildFlowerB;
      setPixel(data, w, h, x, y, col);
    }
  }
}

function getBackdropCanvas(
  backdrop: ComposerBackdrop,
  hour: number,
  weather: ComposerWeather,
  resolution: 32 | 64,
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const qHour = Math.round(wrapHour(hour) * 4) / 4; // 15-min cache step
  const key = `${backdrop}|${qHour}|${weather}|${resolution}`;
  const cached = BACKDROP_CACHE.get(key);
  if (cached) return cached;

  const w = resolution === 32 ? 160 : 320;
  const h = resolution === 32 ? 90 : 180;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof ctx.createImageData !== "function" || typeof ctx.putImageData !== "function") {
    return null;
  }

  const img = ctx.createImageData(w, h);
  paintBackdropPixels(img.data, w, h, backdrop, qHour, weather);
  ctx.putImageData(img, 0, 0);

  if (BACKDROP_CACHE.size > 48) {
    const firstKey = BACKDROP_CACHE.keys().next().value;
    if (firstKey !== undefined) BACKDROP_CACHE.delete(firstKey);
  }
  BACKDROP_CACHE.set(key, canvas);
  return canvas;
}

function drawBackdropFallback(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  backdrop: ComposerBackdrop,
  hour: number,
  weather: ComposerWeather,
): void {
  const d = computeDiurnalPalette(hour, weather);
  const horizonY = Math.round(h * 0.58);
  const bandH = Math.ceil(horizonY / 4);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = rgbCss(d.sky[i]);
    ctx.fillRect(0, i * bandH, w, bandH + 1);
  }
  ctx.fillStyle =
    backdrop === "starry-sea" || backdrop === "alpine-lake"
      ? rgbCss(d.waterTint)
      : rgbCss(shadeLand([94, 148, 82], d));
  ctx.fillRect(0, horizonY, w, h - horizonY);
}

/* -------------------------------------------------------------------------- */
/* Animated Ambient & Weather Overlays                                        */
/* -------------------------------------------------------------------------- */

function drawAnimatedWaterAndStars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  backdrop: ComposerBackdrop,
  hour: number,
  weather: ComposerWeather,
  time: number,
): void {
  const d = computeDiurnalPalette(hour, weather);
  const px = w >= 600 ? 2 : 1;

  // Twinkling star highlights
  if (d.starAlpha > 0.25) {
    ctx.fillStyle = rgbCss([255, 250, 232], d.starAlpha * 0.9);
    for (let i = 0; i < 18; i++) {
      const phase = time * (1.8 + (i % 5) * 0.45) + i * 1.7;
      if (Math.sin(phase) < 0.35) continue;
      const sx = Math.round(hash2(i, 9, 77) * w);
      const sy = Math.round(hash2(i, 11, 88) * (h * 0.5));
      ctx.fillRect(sx, sy, px, px);
    }
  }

  // Animated water shimmer ripples
  if (backdrop === "alpine-lake" || backdrop === "starry-sea") {
    const startY = Math.round(h * (backdrop === "starry-sea" ? 0.59 : 0.6));
    const spanY = Math.round(h * (backdrop === "starry-sea" ? 0.36 : 0.22));
    const rippleColor = mixRgb(d.sky[3], [255, 255, 255], 0.45);
    ctx.fillStyle = rgbCss(rippleColor, backdrop === "starry-sea" ? 0.45 : 0.5);
    const count = 20;
    for (let i = 0; i < count; i++) {
      const rowNorm = hash2(i, 3, 19);
      const ry = Math.round(startY + rowNorm * spanY);
      const speed = 4 + (i % 4) * 2;
      const baseW = (6 + (i % 5) * 4) * px * 0.7;
      const rx = ((hash2(i, 7, 29) * w + time * speed) % (w + baseW)) - baseW;
      if (Math.sin(time * 2.1 + i * 1.3) > -0.2) {
        ctx.fillRect(Math.round(rx), ry, Math.round(baseW), px);
      }
    }
  }
}

function drawWeatherOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weather: ComposerWeather,
  time: number,
): void {
  if (weather === "clear") return;
  const px = w >= 600 ? 2 : 1;

  if (weather === "rain") {
    const count = 56;
    ctx.fillStyle = "rgba(210, 232, 255, 0.58)";
    for (let i = 0; i < count; i++) {
      const seedX = hash2(i, 1, 101);
      const seedY = hash2(i, 2, 103);
      const speed = 1.1 + (i % 4) * 0.22;
      const progress = (seedY + time * speed) % 1;
      const ry = Math.round(progress * (h + 24)) - 12;
      const rx = Math.round(((seedX * w - progress * (h * 0.24)) % w + w) % w);
      ctx.fillRect(rx, ry, px, px * 5);
      if (progress > 0.92 && i % 2 === 0) {
        ctx.fillRect(rx - px, Math.min(h - px, ry + px * 4), px * 3, px);
      }
    }
    return;
  }

  if (weather === "snow") {
    const count = 48;
    for (let i = 0; i < count; i++) {
      const seedX = hash2(i, 3, 211);
      const seedY = hash2(i, 4, 223);
      const fall = 0.14 + (i % 5) * 0.035;
      const sway = Math.sin(time * 1.4 + i * 1.9) * (6 * px);
      const ry = Math.round(((seedY + time * fall) % 1) * h);
      const rx = Math.round(((seedX * w + sway) % w + w) % w);
      const size = i % 3 === 0 ? px * 2 : px;
      ctx.fillStyle = i % 4 === 0 ? "rgba(220,236,255,0.85)" : "rgba(255,255,255,0.92)";
      ctx.fillRect(rx, ry, size, size);
    }
    return;
  }

  if (weather === "sakura") {
    const count = 28;
    for (let i = 0; i < count; i++) {
      const seedX = hash2(i, 5, 307);
      const seedY = hash2(i, 6, 311);
      const fall = 0.1 + (i % 4) * 0.025;
      const drift = time * 14 + Math.sin(time * 1.8 + i * 2.1) * 10;
      const ry = Math.round(((seedY + time * fall) % 1) * h);
      const rx = Math.round(((seedX * w + drift) % w + w) % w);
      ctx.fillStyle = i % 3 === 0 ? "#FFE2EB" : i % 2 === 0 ? "#FFB4CB" : "#FF8FB3";
      ctx.fillRect(rx, ry, px * 2, px);
      if (Math.sin(time * 4 + i) > 0.1) {
        ctx.fillRect(rx + px, ry + px, px, px);
      }
    }
    return;
  }

  // "fireflies"
  const count = 22;
  for (let i = 0; i < count; i++) {
    const pulse = Math.sin(time * (2.0 + (i % 4) * 0.55) + i * 2.3) * 0.5 + 0.5;
    if (pulse < 0.2) continue;
    const bx = hash2(i, 7, 401) * w;
    const by = h * 0.42 + hash2(i, 8, 409) * (h * 0.52);
    const rx = Math.round(bx + Math.sin(time * 0.8 + i * 1.7) * (8 * px));
    const ry = Math.round(by + Math.cos(time * 1.1 + i * 2.1) * (5 * px));
    ctx.fillStyle = `rgba(255, 214, 92, ${(pulse * 0.35).toFixed(2)})`;
    ctx.fillRect(rx - px, ry - px, px * 3, px * 3);
    ctx.fillStyle = `rgba(255, 248, 178, ${(0.55 + pulse * 0.45).toFixed(2)})`;
    ctx.fillRect(rx, ry, px, px);
  }
}

/* -------------------------------------------------------------------------- */
/* Core Scene Frame Renderer (shared by display & HD PNG export)              */
/* -------------------------------------------------------------------------- */

function renderSceneFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  baseSize: number,
  options: {
    items: ComposedStampItem[];
    backdrop: ComposerBackdrop;
    hour: number;
    weather: ComposerWeather;
    resolution: 32 | 64;
    time: number;
  },
): void {
  const { items, backdrop, hour, weather, resolution, time } = options;
  ctx.imageSmoothingEnabled = false;

  const bgCanvas = getBackdropCanvas(backdrop, hour, weather, resolution);
  if (bgCanvas && typeof ctx.drawImage === "function") {
    ctx.drawImage(bgCanvas, 0, 0, width, height);
  } else {
    drawBackdropFallback(ctx, width, height, backdrop, hour, weather);
  }

  drawAnimatedWaterAndStars(ctx, width, height, backdrop, hour, weather, time);

  // Draw stamps sorted back-to-front by zIndex
  const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
  for (const item of sorted) {
    drawPixelStamp({
      id: item.stamp,
      ctx,
      x: (item.x / 100) * width,
      y: (item.y / 100) * height,
      size: baseSize * clamp(item.scale, 0.4, 2.5),
      resolution,
      hour,
      time,
      flipX: Boolean(item.flipX),
    });
  }

  drawWeatherOverlay(ctx, width, height, weather, time);
}

/* -------------------------------------------------------------------------- */
/* Export Helpers (PNG & React JSX)                                           */
/* -------------------------------------------------------------------------- */

/**
 * Render a composed scene to a crisp HD PNG data URL (`imageSmoothingEnabled = false`).
 * Returns `null` in SSR or headless environments lacking a Canvas 2D context.
 */
export function exportComposedScenePng(
  options: ExportComposedScenePngOptions,
): string | null {
  if (typeof document === "undefined") return null;
  const resolution = options.resolution ?? 64;
  const backdrop = options.backdrop ?? "alpine-lake";
  const hour = options.hour ?? 17.5;
  const weather = options.weather ?? "clear";
  const time = options.time ?? 0;
  const exportScale = options.exportScale ?? (resolution === 32 ? 3 : 2);
  const { width, height, baseSize } = getCanvasDims(resolution);

  const work = document.createElement("canvas");
  work.width = width;
  work.height = height;
  const wCtx = work.getContext("2d");
  if (!wCtx) return null;

  renderSceneFrame(wCtx, width, height, baseSize, {
    items: options.items,
    backdrop,
    hour,
    weather,
    resolution,
    time,
  });

  const out = document.createElement("canvas");
  out.width = width * exportScale;
  out.height = height * exportScale;
  const oCtx = out.getContext("2d");
  if (!oCtx || typeof oCtx.drawImage !== "function") {
    return typeof work.toDataURL === "function" ? work.toDataURL("image/png") : null;
  }
  oCtx.imageSmoothingEnabled = false;
  oCtx.drawImage(work, 0, 0, out.width, out.height);
  if (typeof out.toDataURL !== "function") return null;
  return out.toDataURL("image/png");
}

/** Generate clean copy-pasteable React JSX for `<PixelComposedScene ... />`. */
export function buildComposedSceneJsx(scene: {
  items: ComposedStampItem[];
  backdrop: ComposerBackdrop;
  hour: number;
  weather: ComposerWeather;
  resolution?: 32 | 64;
}): string {
  const resAttr = scene.resolution && scene.resolution !== 64 ? ` resolution={${scene.resolution}}` : "";
  const formattedItems = [...scene.items]
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((it) => {
      const flipPart = it.flipX ? `, flipX: true` : "";
      return `    { uid: "${it.uid}", stamp: "${it.stamp}", x: ${Number(it.x.toFixed(1))}, y: ${Number(it.y.toFixed(1))}, scale: ${Number(it.scale.toFixed(2))}${flipPart}, zIndex: ${it.zIndex} },`;
    })
    .join("\n");

  const itemsBlock = formattedItems ? `[\n${formattedItems}\n  ]` : "[]";
  return `<PixelComposedScene\n  backdrop="${scene.backdrop}"\n  hour={${Number(wrapHour(scene.hour).toFixed(1))}}\n  weather="${scene.weather}"${resAttr}\n  items={${itemsBlock}}\n/>`;
}

/* -------------------------------------------------------------------------- */
/* Crisp Inline Pixel Icons (Self-Contained, Zero Dependencies)               */
/* -------------------------------------------------------------------------- */

function IconSvg({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={cn("shrink-0", className)}
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  undo: "M5 3H3v2H1v2h2v2h2V7h6v3H9v2h4V5H5V3z",
  trash: "M5 2h6v1h3v2H2V3h3V2zm-1 4h8v8H4V6zm2 2v4h1V8H6zm3 0v4h1V8H9z",
  copy: "M2 2h8v2H4v6H2V2zm4 4h8v8H6V6zm2 2v4h4V8H8z",
  download: "M7 2h2v6h2v2H9v2H7v-2H5V8h2V2zm-4 9h2v2h6v-2h2v4H3v-4z",
  play: "M4 2h2v2h2v2h2v4H8v2H6v2H4V2z",
  pause: "M3 2h4v12H3V2zm6 0h4v12H9V2z",
  flip: "M7 1h2v14H7V1zM1 5h4v6H1V5zm10 0h4v6h-4V5z",
  up: "M7 2h2v2h2v2h2v2H9v6H7V8H3V6h2V4h2V2z",
  down: "M7 2h2v6h4v2h-2v2H9v2H7v-2H5v-2H3V8h4V2z",
  duplicate: "M2 2h7v2H4v5H2V2zm3 3h9v9H5V5zm2 2v5h5V7H7z",
  close: "M3 3h2v2h2v2h2V5h2V3h2v2h-2v2H9v2h2v2h2v2h-2v-2H9V9H7v2H5v2H3v-2h2V9h2V7H5V5H3V3z",
} as const;

/* -------------------------------------------------------------------------- */
/* Reusable Read-Only Display Component: PixelComposedScene                   */
/* -------------------------------------------------------------------------- */

export function PixelComposedScene({
  items,
  backdrop = "alpine-lake",
  hour = 17.5,
  weather = "clear",
  resolution = 64,
  animated = true,
  time,
  selectedUid = null,
  className,
  style,
  ...props
}: PixelComposedSceneProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { width, height, baseSize } = getCanvasDims(resolution);

  // Keep latest props in a ref so the 24fps loop doesn't restart on every drag pixel
  const stateRef = React.useRef({ items, backdrop, hour, weather, resolution, width, height, baseSize });
  stateRef.current = { items, backdrop, hour, weather, resolution, width, height, baseSize };
  const lastTimeRef = React.useRef<number>(typeof time === "number" ? time : 0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paint = (t: number) => {
      lastTimeRef.current = t;
      const s = stateRef.current;
      renderSceneFrame(ctx, s.width, s.height, s.baseSize, {
        items: s.items,
        backdrop: s.backdrop,
        hour: s.hour,
        weather: s.weather,
        resolution: s.resolution,
        time: t,
      });
    };

    const canAnimate = typeof time !== "number" && animated && !prefersReducedMotion();

    return startViewportRafLoop({
      element: canvas,
      enabled: canAnimate,
      targetFps: 24,
      initialTime: typeof time === "number" ? time : 0,
      onFrame: (elapsedSec) => {
        paint(elapsedSec);
      },
    });
  }, [animated, time, resolution]);

  // Repaint immediately when props update (even while paused, throttled, or frozen off-screen)
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderSceneFrame(ctx, width, height, baseSize, {
      items,
      backdrop,
      hour,
      weather,
      resolution,
      time: typeof time === "number" ? time : lastTimeRef.current,
    });
  }, [items, backdrop, hour, weather, resolution, width, height, baseSize, animated, time]);

  const selectedItem = selectedUid ? items.find((i) => i.uid === selectedUid) : null;
  const selW = selectedItem ? ((baseSize * clamp(selectedItem.scale, 0.4, 2.5)) / width) * 100 : 0;
  const selH = selectedItem ? ((baseSize * clamp(selectedItem.scale, 0.4, 2.5)) / height) * 100 : 0;

  return (
    <div
      data-slot="pixel-composed-scene"
      data-backdrop={backdrop}
      data-weather={weather}
      data-resolution={resolution}
      data-item-count={items.length}
      className={cn(
        "relative aspect-[16/9] w-full overflow-hidden border-2 border-[var(--nb-border)] bg-[var(--nb-screen-bg)] select-none",
        className,
      )}
      style={style}
      {...props}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="nb-pixelated block h-full w-full"
        style={{ imageRendering: "pixelated" }}
      />
      {selectedItem && (
        <div
          data-slot="scene-selection-box"
          aria-hidden="true"
          className="pointer-events-none absolute border-2 border-dashed border-[var(--nb-screen-amber)] shadow-[0_0_0_1px_#14121d]"
          style={{
            left: `${selectedItem.x - selW / 2}%`,
            top: `${selectedItem.y - selH}%`,
            width: `${selW}%`,
            height: `${selH}%`,
          }}
        >
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap border border-[var(--nb-screen-border)] bg-[var(--nb-screen-amber)] px-1.5 py-0.5 font-[var(--nb-font-mono)] text-[9px] font-bold text-[var(--nb-fg)]">
            {selectedItem.stamp}
          </span>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Palette Thumbnail Canvas                                                   */
/* -------------------------------------------------------------------------- */

function PaletteStampThumb({
  id,
  hour,
  resolution,
}: {
  id: PixelStampId;
  hour: number;
  resolution: 32 | 64;
}) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);
  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (typeof ctx.clearRect === "function") ctx.clearRect(0, 0, resolution, resolution);
    ctx.imageSmoothingEnabled = false;
    drawPixelStamp({
      id,
      ctx,
      x: resolution / 2,
      y: resolution,
      size: resolution,
      resolution,
      hour,
      time: 0,
    });
  }, [id, hour, resolution]);

  return (
    <canvas
      ref={ref}
      width={resolution}
      height={resolution}
      aria-hidden="true"
      className="nb-pixelated block h-11 w-11"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

function paletteSkyBg(hour: number): string {
  const h = wrapHour(hour);
  if (h >= 5 && h < 7.5) return "linear-gradient(180deg,#e78da5 0%,#fca3a4 55%,#fee2ce 100%)";
  if (h >= 7.5 && h < 15.5) return "linear-gradient(180deg,#4f9ee8 0%,#98d2fd 70%,#d6f0ff 100%)";
  if (h >= 15.5 && h < 19.2) return "linear-gradient(180deg,#462e6a 0%,#c75665 56%,#ffc273 100%)";
  return "linear-gradient(180deg,#090e26 0%,#151f49 60%,#25326c 100%)";
}

/* -------------------------------------------------------------------------- */
/* Full Interactive Studio: PixelSceneComposer                                */
/* -------------------------------------------------------------------------- */

const DRAG_MIME = "application/x-nibble-stamp";

export function PixelSceneComposer({
  defaultPreset = "alpine-cabin",
  defaultItems,
  defaultBackdrop,
  defaultHour,
  defaultWeather,
  defaultResolution = 64,
  locale = "en",
  animated = true,
  onSceneChange,
  className,
  ...props
}: PixelSceneComposerProps) {
  const { playSound } = usePixelSound();
  const initialPreset =
    COMPOSER_PRESETS.find((p) => p.id === defaultPreset) ?? COMPOSER_PRESETS[0];

  const [activePreset, setActivePreset] = React.useState<ComposerPresetId | null>(
    defaultItems ? null : initialPreset.id,
  );
  const [items, setItems] = React.useState<ComposedStampItem[]>(() =>
    defaultItems ? defaultItems.map((i) => ({ ...i })) : clonePresetItems(initialPreset),
  );
  const [history, setHistory] = React.useState<ComposedStampItem[][]>([]);
  const [backdrop, setBackdrop] = React.useState<ComposerBackdrop>(
    defaultBackdrop ?? initialPreset.backdrop,
  );
  const [hour, setHour] = React.useState<number>(defaultHour ?? initialPreset.hour);
  const [weather, setWeather] = React.useState<ComposerWeather>(
    defaultWeather ?? initialPreset.weather,
  );
  const [resolution, setResolution] = React.useState<32 | 64>(defaultResolution);
  const [isPlayingCycle, setIsPlayingCycle] = React.useState<boolean>(false);

  const [selectedUid, setSelectedUid] = React.useState<string | null>(
    () => (defaultItems ? defaultItems[0]?.uid ?? null : "ac-cabin"),
  );
  const [armedStamp, setArmedStamp] = React.useState<PixelStampId | null>(null);
  const [category, setCategory] = React.useState<PixelStampCategory | "all">("all");
  const [isDragOver, setIsDragOver] = React.useState<boolean>(false);
  const [isDraggingStamp, setIsDraggingStamp] = React.useState<boolean>(false);
  const [copied, setCopied] = React.useState<boolean>(false);

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const dragStateRef = React.useRef<{
    uid: string;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
    moved: boolean;
    snapshot: ComposedStampItem[];
  } | null>(null);
  const uidCounterRef = React.useRef<number>(100);

  const t = COPY[locale];
  const selectedItem = items.find((i) => i.uid === selectedUid) ?? null;

  const filteredCatalog = React.useMemo(
    () =>
      category === "all"
        ? PIXEL_STAMP_CATALOG
        : PIXEL_STAMP_CATALOG.filter((m) => m.category === category),
    [category],
  );

  // Notify consumer on scene changes
  React.useEffect(() => {
    onSceneChange?.({ items, backdrop, hour, weather, resolution });
  }, [items, backdrop, hour, weather, resolution, onSceneChange]);

  // Day-night auto cycle (viewport- and tab-aware, throttled to 24fps)
  React.useEffect(() => {
    if (!isPlayingCycle || prefersReducedMotion()) return;
    const minIntervalMs = 1000 / 24 - 0.5;
    let disposed = false;
    let rafId: number | null = null;
    let inViewport = typeof IntersectionObserver === "undefined";
    let tabVisible = shouldAnimateTab();
    let active = false;
    let lastMs = -Infinity;

    const cancelRaf = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const step = (now: number) => {
      if (disposed || !active) return;
      if (lastMs === -Infinity) {
        lastMs = now;
      } else if (now - lastMs >= minIntervalMs) {
        const dt = Math.min(0.1, Math.max(0, (now - lastMs) / 1000));
        lastMs = now;
        setHour((prev) => wrapHour(prev + dt * 1.4));
      }
      if (!disposed && active) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const sync = () => {
      if (disposed) return;
      const shouldRun = inViewport && tabVisible;
      if (shouldRun === active) return;
      active = shouldRun;
      if (active) {
        lastMs = -Infinity;
        rafId = window.requestAnimationFrame(step);
      } else {
        cancelRaf();
      }
    };

    const stage = stageRef.current;
    const stopVis = stage ? observeCanvasVisibility(stage, (v) => { inViewport = v; sync(); }) : () => { inViewport = true; sync(); };
    const stopTab = observeTabVisibility((v) => { tabVisible = v; sync(); });
    sync();

    return () => {
      disposed = true;
      active = false;
      cancelRaf();
      stopVis();
      stopTab();
    };
  }, [isPlayingCycle]);

  const pushHistory = React.useCallback((prev: ComposedStampItem[]) => {
    setHistory((h) => [...h.slice(-24), prev.map((it) => ({ ...it }))]);
  }, []);

  const addStampAt = React.useCallback(
    (stampId: PixelStampId, xPct: number, yPct: number) => {
      const meta = getPixelStampMeta(stampId);
      const nextUid = `${stampId}-${uidCounterRef.current++}`;
      const clampedX = clamp(Math.round(xPct * 10) / 10, 4, 96);
      const clampedY = clamp(Math.round(yPct * 10) / 10, 12, 99);
      setItems((prev) => {
        pushHistory(prev);
        const maxZ = prev.reduce((m, it) => Math.max(m, it.zIndex), 0);
        return [
          ...prev,
          {
            uid: nextUid,
            stamp: stampId,
            x: clampedX,
            y: clampedY,
            scale: clamp(meta.defaultScale, 0.4, 2.5),
            zIndex: maxZ + 1,
          },
        ];
      });
      setSelectedUid(nextUid);
      setActivePreset(null);
      playSound("equip");
    },
    [pushHistory, playSound],
  );

  const loadPreset = React.useCallback(
    (preset: ComposerPreset) => {
      pushHistory(items);
      const nextItems = clonePresetItems(preset);
      setItems(nextItems);
      setBackdrop(preset.backdrop);
      setHour(preset.hour);
      setWeather(preset.weather);
      setActivePreset(preset.id);
      setArmedStamp(null);
      setSelectedUid(nextItems[Math.min(nextItems.length - 1, 8)]?.uid ?? nextItems[0]?.uid ?? null);
      playSound("open");
    },
    [items, pushHistory, playSound],
  );

  const handleUndo = React.useCallback(() => {
    setHistory((prevHist) => {
      if (prevHist.length === 0) return prevHist;
      const last = prevHist[prevHist.length - 1];
      setItems(last);
      setSelectedUid((curr) => (last.some((i) => i.uid === curr) ? curr : last[0]?.uid ?? null));
      playSound("click");
      return prevHist.slice(0, -1);
    });
  }, [playSound]);

  const handleClear = React.useCallback(() => {
    if (items.length === 0) return;
    pushHistory(items);
    setItems([]);
    setSelectedUid(null);
    setActivePreset(null);
    playSound("close");
  }, [items, pushHistory, playSound]);

  const updateSelected = React.useCallback(
    (patch: Partial<ComposedStampItem>, recordHistory = false) => {
      if (!selectedUid) return;
      setItems((prev) => {
        if (recordHistory) pushHistory(prev);
        return prev.map((it) => (it.uid === selectedUid ? { ...it, ...patch } : it));
      });
      setActivePreset(null);
    },
    [selectedUid, pushHistory],
  );

  const shiftLayer = React.useCallback(
    (delta: 1 | -1) => {
      if (!selectedUid) return;
      setItems((prev) => {
        const sorted = [...prev].sort((a, b) => a.zIndex - b.zIndex);
        const idx = sorted.findIndex((i) => i.uid === selectedUid);
        if (idx === -1) return prev;
        const swapIdx = idx + delta;
        if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
        pushHistory(prev);
        const reordered = [...sorted];
        const [moved] = reordered.splice(idx, 1);
        reordered.splice(swapIdx, 0, moved);
        return reordered.map((item, i) => ({ ...item, zIndex: i + 1 }));
      });
      playSound("hover");
    },
    [selectedUid, pushHistory, playSound],
  );

  const handleDuplicate = React.useCallback(() => {
    if (!selectedItem) return;
    const nextUid = `${selectedItem.stamp}-${uidCounterRef.current++}`;
    setItems((prev) => {
      pushHistory(prev);
      const maxZ = prev.reduce((m, it) => Math.max(m, it.zIndex), 0);
      return [
        ...prev,
        {
          ...selectedItem,
          uid: nextUid,
          x: clamp(selectedItem.x + 5, 4, 96),
          y: clamp(selectedItem.y + 2, 12, 99),
          zIndex: maxZ + 1,
        },
      ];
    });
    setSelectedUid(nextUid);
    setActivePreset(null);
    playSound("toggle");
  }, [selectedItem, pushHistory, playSound]);

  const handleDelete = React.useCallback(() => {
    if (!selectedUid) return;
    setItems((prev) => {
      pushHistory(prev);
      return prev.filter((it) => it.uid !== selectedUid);
    });
    setSelectedUid(null);
    setActivePreset(null);
    playSound("close");
  }, [selectedUid, pushHistory, playSound]);

  // Keyboard shortcuts (Delete/Backspace to delete selected item, Escape to disarm)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if ((e.key === "Delete" || e.key === "Backspace") && selectedUid) {
      e.preventDefault();
      handleDelete();
    } else if (e.key === "Escape") {
      setArmedStamp(null);
      setSelectedUid(null);
    }
  };

  // Convert client pointer coordinate to stage %
  const toStagePercent = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const el = stageRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: clamp(((clientX - rect.left) / rect.width) * 100, 0, 100),
      y: clamp(((clientY - rect.top) / rect.height) * 100, 0, 100),
    };
  };

  // Top-down hit testing matching bottom-center stamp bounds
  const hitTestStamp = (xPct: number, yPct: number): ComposedStampItem | null => {
    const { width, height, baseSize } = getCanvasDims(resolution);
    const sorted = [...items].sort((a, b) => b.zIndex - a.zIndex);
    for (const item of sorted) {
      const halfW = ((baseSize * item.scale) / width) * 50;
      const boxH = ((baseSize * item.scale) / height) * 100;
      const pad = 2;
      if (
        xPct >= item.x - halfW - pad &&
        xPct <= item.x + halfW + pad &&
        yPct >= item.y - boxH - pad &&
        yPct <= item.y + pad
      ) {
        return item;
      }
    }
    return null;
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const pos = toStagePercent(e.clientX, e.clientY);
    if (!pos) return;

    if (armedStamp) {
      addStampAt(armedStamp, pos.x, pos.y);
      return;
    }

    const hit = hitTestStamp(pos.x, pos.y);
    if (hit) {
      setSelectedUid(hit.uid);
      dragStateRef.current = {
        uid: hit.uid,
        pointerId: e.pointerId,
        offsetX: hit.x - pos.x,
        offsetY: hit.y - pos.y,
        startX: hit.x,
        startY: hit.y,
        moved: false,
        snapshot: items.map((i) => ({ ...i })),
      };
      setIsDraggingStamp(true);
      if (typeof e.currentTarget.setPointerCapture === "function") {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore synthetic pointer events
        }
      }
    } else {
      setSelectedUid(null);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const pos = toStagePercent(e.clientX, e.clientY);
    if (!pos) return;
    const nextX = clamp(Math.round((pos.x + drag.offsetX) * 10) / 10, 2, 98);
    const nextY = clamp(Math.round((pos.y + drag.offsetY) * 10) / 10, 10, 99);
    if (
      !drag.moved &&
      Math.abs(nextX - drag.startX) < 0.25 &&
      Math.abs(nextY - drag.startY) < 0.25
    ) {
      return;
    }
    drag.moved = true;
    setItems((prev) =>
      prev.map((it) => (it.uid === drag.uid ? { ...it, x: nextX, y: nextY } : it)),
    );
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (
      typeof e.currentTarget.hasPointerCapture === "function" &&
      typeof e.currentTarget.releasePointerCapture === "function"
    ) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore synthetic pointer events
      }
    }
    if (drag.moved) {
      setHistory((h) => [...h.slice(-24), drag.snapshot]);
      setActivePreset(null);
    }
    dragStateRef.current = null;
    setIsDraggingStamp(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const rawId =
      e.dataTransfer.getData(DRAG_MIME) || e.dataTransfer.getData("text/plain");
    if (!rawId) return;
    const valid = PIXEL_STAMP_CATALOG.find((m) => m.id === rawId);
    if (!valid) return;
    const pos = toStagePercent(e.clientX, e.clientY) ?? { x: 50, y: 78 };
    addStampAt(valid.id, pos.x, pos.y);
  };

  const handleCopyJsx = async () => {
    const jsx = buildComposedSceneJsx({ items, backdrop, hour, weather, resolution });
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(jsx);
      }
    } catch {
      // clipboard blocked in headless/http contexts
    }
    setCopied(true);
    playSound("success");
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadPng = () => {
    const url = exportComposedScenePng({
      items,
      backdrop,
      hour,
      weather,
      resolution,
      time: 0,
    });
    if (!url || typeof document === "undefined") return;
    const link = document.createElement("a");
    link.href = url;
    link.download = `nibble-scene-${backdrop}-${resolution}px.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    playSound("confirm");
  };

  const orderedLayers = React.useMemo(
    () => [...items].sort((a, b) => b.zIndex - a.zIndex),
    [items],
  );
  const trayBg = paletteSkyBg(hour);

  return (
    <div
      data-slot="pixel-scene-composer"
      data-backdrop={backdrop}
      data-weather={weather}
      data-resolution={resolution}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(
        "nb-frame flex w-full flex-col gap-3 p-3 sm:p-4 lg:p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
        className,
      )}
      {...props}
    >
      {/* Top Header & Primary Export Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <h2 className="nb-font-display text-sm sm:text-base font-bold text-[var(--nb-fg)]">
            {t.title}
          </h2>
          <p className="mt-0.5 text-[11px] sm:text-xs text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center" role="group" aria-label={t.resolution}>
            {([32, 64] as const).map((res) => (
              <button
                key={res}
                type="button"
                onClick={() => setResolution(res)}
                aria-pressed={resolution === res}
                className={cn(
                  "nb-interactive border-2 border-[var(--nb-border)] px-2 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer",
                  res === 64 && "-ml-[2px]",
                  resolution === res
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] z-10"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {res}PX
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="nb-interactive inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
          >
            <IconSvg d={ICONS.undo} />
            <span>{t.undo}</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={items.length === 0}
            className="nb-interactive inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
          >
            <IconSvg d={ICONS.trash} />
            <span>{t.clear}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyJsx}
            className="nb-interactive inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
          >
            <IconSvg d={ICONS.copy} />
            <span>{copied ? t.copied : t.copyJsx}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="nb-interactive inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--nb-accent-fg)]"
          >
            <IconSvg d={ICONS.download} />
            <span>{t.downloadPng}</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_316px]">
        {/* Left: Presets + Living Canvas + Inspector + Environment */}
        <div className="flex min-w-0 flex-col gap-3">
          {/* Preset Selector Strip */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.presets}>
            <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {t.presets}:
            </span>
            {COMPOSER_PRESETS.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadPreset(preset)}
                  aria-pressed={active}
                  className={cn(
                    "nb-interactive border-2 border-[var(--nb-border)] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold cursor-pointer",
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                  )}
                >
                  {preset.label[locale]}
                </button>
              );
            })}
          </div>

          {/* Click-to-Place Active Banner */}
          {armedStamp && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[var(--nb-accent)] bg-[var(--nb-surface-alt)] px-3 py-1.5 text-[11px] text-[var(--nb-fg)]">
              <span>
                {t.placeHint}{" "}
                <strong className="nb-font-display">
                  {getPixelStampMeta(armedStamp).name[locale]}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setArmedStamp(null)}
                className="nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[10px] font-bold uppercase"
              >
                <IconSvg d={ICONS.close} />
                <span>{t.cancelPlace}</span>
              </button>
            </div>
          )}

          {/* Interactive Canvas Dropzone */}
          <div
            ref={stageRef}
            data-slot="composer-stage"
            data-dragging={isDraggingStamp ? "true" : "false"}
            draggable={false}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onDragOver={handleDragOver}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={cn(
              "relative touch-none select-none",
              armedStamp
                ? "cursor-crosshair"
                : isDraggingStamp
                  ? "cursor-grabbing"
                  : "cursor-grab active:cursor-grabbing",
              isDragOver && "ring-4 ring-[var(--nb-accent)]",
            )}
          >
            <PixelComposedScene
              items={items}
              backdrop={backdrop}
              hour={hour}
              weather={weather}
              resolution={resolution}
              animated={animated}
              selectedUid={selectedUid}
            />
            <div className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5">
              <span className="border border-[var(--nb-screen-border)] bg-[var(--nb-screen-bg)]/75 px-1.5 py-0.5 nb-font-mono text-[10px] font-bold text-[var(--nb-screen-fg)]">
                {formatHour(hour)}
              </span>
              <span className="border border-[var(--nb-screen-border)] bg-[var(--nb-screen-bg)]/75 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-screen-fg)]">
                {resolution}PX
              </span>
            </div>
            <div className="pointer-events-none absolute top-2 right-2">
              <span className="border border-[var(--nb-screen-border)] bg-[var(--nb-screen-bg)]/70 px-1.5 py-0.5 nb-font-mono text-[10px] text-[var(--nb-screen-fg)]">
                {items.length} {t.layerHint}
              </span>
            </div>
          </div>

          {/* Selected Stamp Inspector Bar */}
          <div className="nb-inset flex min-h-[54px] flex-wrap items-center justify-between gap-2.5 px-3 py-2">
            {selectedItem ? (
              <>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="nb-font-display text-xs font-bold text-[var(--nb-fg)]">
                    {getPixelStampMeta(selectedItem.stamp).name[locale]}
                  </span>
                  <span className="nb-font-mono text-[10px] text-[var(--nb-muted)]">
                    {Math.round(selectedItem.x)}%, {Math.round(selectedItem.y)}% · z{selectedItem.zIndex}
                  </span>
                  <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[var(--nb-fg)]">
                    <span>{t.scale}</span>
                    <input
                      type="range"
                      min={0.5}
                      max={2.2}
                      step={0.05}
                      value={selectedItem.scale}
                      onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                      aria-label={t.scale}
                      className="w-20 sm:w-24 accent-[var(--nb-accent)] cursor-pointer"
                    />
                    <span className="w-8 nb-font-mono tabular-nums">
                      {selectedItem.scale.toFixed(1)}x
                    </span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateSelected({ flipX: !selectedItem.flipX }, true)}
                    aria-pressed={Boolean(selectedItem.flipX)}
                    title={t.flip}
                    className={cn(
                      "nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] px-2 py-1 text-[10px] font-bold uppercase",
                      selectedItem.flipX
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                    )}
                  >
                    <IconSvg d={ICONS.flip} />
                    <span>{t.flip}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftLayer(-1)}
                    title={t.backward}
                    className="nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
                  >
                    <IconSvg d={ICONS.down} />
                    <span className="hidden sm:inline">{t.backward}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftLayer(1)}
                    title={t.forward}
                    className="nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
                  >
                    <IconSvg d={ICONS.up} />
                    <span className="hidden sm:inline">{t.forward}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicate}
                    title={t.duplicate}
                    className="nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--nb-fg)]"
                  >
                    <IconSvg d={ICONS.duplicate} />
                    <span className="hidden sm:inline">{t.duplicate}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    title={t.remove}
                    className="nb-interactive inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-danger)] px-2 py-1 text-[10px] font-bold uppercase text-white"
                  >
                    <IconSvg d={ICONS.trash} />
                    <span className="hidden sm:inline">{t.remove}</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-[11px] text-[var(--nb-muted)]">{t.inspectorEmpty}</p>
            )}
          </div>

          {/* Environment Controls Bar */}
          <div className="nb-inset flex flex-col gap-2.5 p-3">
            {/* 24h Lighting Row */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlayingCycle((p) => !p)}
                aria-label={isPlayingCycle ? t.pauseCycle : t.playCycle}
                aria-pressed={isPlayingCycle}
                className={cn(
                  "nb-interactive inline-flex h-7 w-7 items-center justify-center border-2 border-[var(--nb-border)]",
                  isPlayingCycle
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                <IconSvg d={isPlayingCycle ? ICONS.pause : ICONS.play} />
              </button>

              <label className="flex min-w-[160px] flex-1 items-center gap-2 text-[11px] font-bold text-[var(--nb-fg)]">
                <span className="shrink-0 text-[10px] uppercase tracking-wider">{t.lighting}</span>
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={0.1}
                  value={hour}
                  onChange={(e) => setHour(Number(e.target.value))}
                  aria-label={t.lighting}
                  className="w-full accent-[var(--nb-accent)] cursor-pointer"
                />
                <span className="w-11 shrink-0 text-right nb-font-mono tabular-nums">
                  {formatHour(hour)}
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-1">
                {TIME_PRESETS.map((tp) => (
                  <button
                    key={tp.en}
                    type="button"
                    onClick={() => setHour(tp.hour)}
                    className={cn(
                      "nb-interactive border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold uppercase",
                      Math.abs(hour - tp.hour) < 0.8
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {tp[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* Backdrop & Weather Rows */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t.backdrop}>
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {t.backdrop}:
                </span>
                {COMPOSER_BACKDROPS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBackdrop(b.id);
                      setActivePreset(null);
                    }}
                    aria-pressed={backdrop === b.id}
                    className={cn(
                      "nb-interactive border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold",
                      backdrop === b.id
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                    )}
                  >
                    {b.label[locale]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t.weather}>
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {t.weather}:
                </span>
                {COMPOSER_WEATHERS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setWeather(w.id);
                      setActivePreset(null);
                    }}
                    aria-pressed={weather === w.id}
                    className={cn(
                      "nb-interactive border border-[var(--nb-border)] px-2 py-0.5 text-[10px] font-bold",
                      weather === w.id
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                    )}
                  >
                    {w.label[locale]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Draggable 36-Stamp Palette + Compact Layers Stack */}
        <aside className="flex min-w-0 flex-col gap-3">
          <div className="nb-inset flex flex-col gap-2 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="nb-font-display text-xs font-bold uppercase text-[var(--nb-fg)]">
                {t.palette} ({filteredCatalog.length})
              </span>
              <span className="text-[9px] uppercase text-[var(--nb-muted)]">
                {locale === "vi" ? "kéo / chạm" : "drag / click"}
              </span>
            </div>

            {/* Category filter tabs */}
            <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto" role="tablist" aria-label={t.palette}>
              <button
                type="button"
                role="tab"
                aria-selected={category === "all"}
                onClick={() => setCategory("all")}
                className={cn(
                  "nb-interactive border border-[var(--nb-border)] px-1.5 py-0.5 text-[9px] font-bold uppercase",
                  category === "all"
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {t.all}
              </button>
              {PIXEL_STAMP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "nb-interactive border border-[var(--nb-border)] px-1.5 py-0.5 text-[9px] font-bold uppercase",
                    category === cat.id
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                  )}
                >
                  {cat.label[locale]}
                </button>
              ))}
            </div>

            {/* 3-Column Draggable Stamp Tray */}
            <div className="grid max-h-[300px] touch-pan-y grid-cols-3 gap-1.5 overflow-y-auto pr-0.5 lg:max-h-[416px]">
              {filteredCatalog.map((meta) => {
                const armed = armedStamp === meta.id;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    draggable
                    data-stamp-item={meta.id}
                    aria-pressed={armed}
                    title={meta.name[locale]}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(DRAG_MIME, meta.id);
                      e.dataTransfer.setData("text/plain", meta.id);
                      e.dataTransfer.effectAllowed = "copy";
                      setArmedStamp(null);
                    }}
                    onClick={() => setArmedStamp((curr) => (curr === meta.id ? null : meta.id))}
                    className={cn(
                      "nb-interactive group flex select-none flex-col items-center gap-1 border-2 p-1 text-center cursor-grab active:cursor-grabbing",
                      armed
                        ? "border-[var(--nb-accent)] bg-[var(--nb-surface-alt)]"
                        : "border-[var(--nb-border)] bg-[var(--nb-surface)]",
                    )}
                  >
                    <div
                      className="flex h-12 w-full items-center justify-center border border-[var(--nb-border)]"
                      style={{ background: trayBg }}
                    >
                      <PaletteStampThumb id={meta.id} hour={hour} resolution={resolution} />
                    </div>
                    <span className="line-clamp-1 w-full text-[9px] font-semibold leading-tight text-[var(--nb-fg)]">
                      {meta.name[locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Layers Panel */}
          <div className="nb-inset flex flex-col gap-1.5 p-2.5">
            <div className="flex items-center justify-between">
              <span className="nb-font-display text-xs font-bold uppercase text-[var(--nb-fg)]">
                {t.layers} ({items.length})
              </span>
            </div>
            {orderedLayers.length === 0 ? (
              <p className="py-2 text-center text-[10px] text-[var(--nb-muted)]">{t.noLayers}</p>
            ) : (
              <div className="flex max-h-[140px] flex-wrap gap-1 overflow-y-auto pr-0.5">
                {orderedLayers.map((it) => {
                  const meta = getPixelStampMeta(it.stamp);
                  const active = selectedUid === it.uid;
                  return (
                    <button
                      key={it.uid}
                      type="button"
                      onClick={() => {
                        setSelectedUid(it.uid);
                        setArmedStamp(null);
                      }}
                      className={cn(
                        "nb-interactive inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10px]",
                        active
                          ? "border-[var(--nb-accent)] bg-[var(--nb-accent)] font-bold text-[var(--nb-accent-fg)]"
                          : "border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                      )}
                    >
                      <span className="nb-font-mono text-[9px] opacity-75">z{it.zIndex}</span>
                      <span className="max-w-[132px] truncate">{meta.name[locale]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
