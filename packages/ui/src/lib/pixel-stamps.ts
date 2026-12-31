/**
 * Nibble UI — Procedural 32px / 64px Animated Pixel Art Stamp Library
 *
 * 72 self-contained, Bayer 4x4 dithered pixel art stamps crafted on a virtual
 * 64x64 grid (rendered natively at 64x64 or 32x32 onto a transparent RGBA buffer)
 * with continuous 24-hour diurnal lighting, automatic night glow emissions, and
 * 60fps ambient animation.
 *
 * Zero external dependencies and fully SSR-safe (no top-level DOM access).
 */

import { BAYER_4X4 } from "./pixel-engine";
import {
  AQUATIC_STAMP_CATALOG,
  AQUATIC_STAMP_RENDERERS,
  type AquaticStampId,
} from "./pixel-stamps-aquatic";
import {
  NATURE_STAMP_CATALOG,
  NATURE_STAMP_RENDERERS,
  type NatureStampId,
} from "./pixel-stamps-nature";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelStampCategory =
  | "mountains"
  | "fish"
  | "paths"
  | "celestial"
  | "trees"
  | "flowers"
  | "buildings"
  | "terrain"
  | "critters"
  | "atmosphere";

export type PixelStampId =
  | NatureStampId
  | AquaticStampId
  // Celestial (6)
  | "radiant-sun"
  | "crescent-moon"
  | "full-moon"
  | "fluffy-cloud"
  | "shooting-star"
  | "aurora-ribbon"
  // Trees (6)
  | "sakura-tree"
  | "alpine-pine"
  | "ancient-oak"
  | "autumn-maple"
  | "weeping-willow"
  | "palm-tree"
  // Flowers & Plants (6)
  | "sunflower-patch"
  | "rose-bush"
  | "tulip-row"
  | "lotus-bloom"
  | "glow-mushrooms"
  | "wild-grass"
  // Buildings & Cozy Props (6)
  | "alpine-cabin"
  | "sakura-pagoda"
  | "arched-bridge"
  | "coastal-lighthouse"
  | "stone-lantern"
  | "dock-rowboat"
  // Terrain & Landmarks (5)
  | "snow-mountain"
  | "misty-peak"
  | "mossy-arch"
  | "waterfall-rock"
  | "stone-path"
  // Critters (5)
  | "bird-flock"
  | "butterfly-duo"
  | "honey-bee"
  | "firefly-cluster"
  | "pond-duck"
  // Atmosphere & Effects (2)
  | "campfire"
  | "rainbow-arc";

export interface PixelStampMeta {
  id: PixelStampId;
  category: PixelStampCategory;
  name: { en: string; vi: string };
  /** Recommended placement scale in scene composers (1.0 = 64px). */
  defaultScale: number;
  /** Suggested depth layer when composing a living pixel scene. */
  defaultLayer: "sky" | "midground" | "foreground";
  /** True when the stamp emits warm/bioluminescent light during dusk & night. */
  emitsLightAtNight?: boolean;
}

export interface DrawPixelStampOptions {
  id: PixelStampId;
  ctx: CanvasRenderingContext2D;
  /** Horizontal center coordinate on the target canvas. */
  x: number;
  /** Bottom-edge anchor coordinate on the target canvas (`bottom-center` convention). */
  y: number;
  /** Rendered square size in pixels on the target canvas (e.g. 32, 48, 64, 96, 128). */
  size: number;
  /** Internal pixel-grid resolution. Defaults to `64`. */
  resolution?: 32 | 64;
  /** Time of day in hours (`0..24`). Shifts lighting tint and enables night glows. Defaults to `11`. */
  hour?: number;
  /** Animation clock in seconds. Defaults to `0`. */
  time?: number;
  /** Mirror horizontally around the stamp's vertical center axis. */
  flipX?: boolean;
}

export interface RenderPixelStampBufferOptions {
  id: PixelStampId;
  resolution?: 32 | 64;
  hour?: number;
  time?: number;
}

export interface PixelStampCategoryMeta {
  id: PixelStampCategory;
  label: { en: string; vi: string };
}

/* -------------------------------------------------------------------------- */
/* Catalog & Category Metadata (72 Stamps)                                    */
/* -------------------------------------------------------------------------- */

export const PIXEL_STAMP_CATEGORIES: readonly PixelStampCategoryMeta[] = [
  { id: "mountains", label: { en: "Mountains", vi: "Núi non" } },
  { id: "fish", label: { en: "Fish & Pond", vi: "Cá & Thủy sinh" } },
  { id: "paths", label: { en: "Roads & Paths", vi: "Đường & Dòng chảy" } },
  { id: "celestial", label: { en: "Celestial", vi: "Bầu trời" } },
  { id: "trees", label: { en: "Trees", vi: "Cây cối" } },
  { id: "flowers", label: { en: "Flowers", vi: "Hoa lá" } },
  { id: "buildings", label: { en: "Buildings", vi: "Kiến trúc" } },
  { id: "terrain", label: { en: "Terrain", vi: "Địa hình" } },
  { id: "critters", label: { en: "Critters", vi: "Sinh vật" } },
  { id: "atmosphere", label: { en: "Atmosphere", vi: "Hiệu ứng" } },
];

const LEGACY_STAMP_CATALOG: readonly PixelStampMeta[] = [
  // Celestial (6)
  {
    id: "radiant-sun",
    category: "celestial",
    name: { en: "Radiant Sun", vi: "Mặt trời rạng rỡ" },
    defaultScale: 1.0,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  {
    id: "crescent-moon",
    category: "celestial",
    name: { en: "Crescent Moon", vi: "Trăng lưỡi liềm" },
    defaultScale: 0.9,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  {
    id: "full-moon",
    category: "celestial",
    name: { en: "Full Moon", vi: "Trăng rằm" },
    defaultScale: 0.95,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  {
    id: "fluffy-cloud",
    category: "celestial",
    name: { en: "Fluffy Cloud", vi: "Mây bông" },
    defaultScale: 1.2,
    defaultLayer: "sky",
  },
  {
    id: "shooting-star",
    category: "celestial",
    name: { en: "Shooting Star", vi: "Sao băng" },
    defaultScale: 1.0,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  {
    id: "aurora-ribbon",
    category: "celestial",
    name: { en: "Aurora Ribbon", vi: "Dải cực quang" },
    defaultScale: 1.6,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  // Trees (6)
  {
    id: "sakura-tree",
    category: "trees",
    name: { en: "Sakura Tree", vi: "Cây anh đào" },
    defaultScale: 1.4,
    defaultLayer: "midground",
  },
  {
    id: "alpine-pine",
    category: "trees",
    name: { en: "Alpine Pine", vi: "Cây thông núi" },
    defaultScale: 1.25,
    defaultLayer: "midground",
  },
  {
    id: "ancient-oak",
    category: "trees",
    name: { en: "Ancient Oak", vi: "Cây sồi cổ thụ" },
    defaultScale: 1.45,
    defaultLayer: "midground",
  },
  {
    id: "autumn-maple",
    category: "trees",
    name: { en: "Autumn Maple", vi: "Cây phong mùa thu" },
    defaultScale: 1.35,
    defaultLayer: "midground",
  },
  {
    id: "weeping-willow",
    category: "trees",
    name: { en: "Weeping Willow", vi: "Cây liễu rủ" },
    defaultScale: 1.4,
    defaultLayer: "midground",
  },
  {
    id: "palm-tree",
    category: "trees",
    name: { en: "Palm Tree", vi: "Cây dừa biển" },
    defaultScale: 1.3,
    defaultLayer: "midground",
  },
  // Flowers & Plants (6)
  {
    id: "sunflower-patch",
    category: "flowers",
    name: { en: "Sunflower Patch", vi: "Khóm hướng dương" },
    defaultScale: 0.85,
    defaultLayer: "foreground",
  },
  {
    id: "rose-bush",
    category: "flowers",
    name: { en: "Rose Bush", vi: "Bụi hoa hồng" },
    defaultScale: 0.8,
    defaultLayer: "foreground",
  },
  {
    id: "tulip-row",
    category: "flowers",
    name: { en: "Tulip Row", vi: "Hàng hoa tulip" },
    defaultScale: 0.8,
    defaultLayer: "foreground",
  },
  {
    id: "lotus-bloom",
    category: "flowers",
    name: { en: "Lotus Bloom", vi: "Đóa sen hồng" },
    defaultScale: 0.75,
    defaultLayer: "foreground",
  },
  {
    id: "glow-mushrooms",
    category: "flowers",
    name: { en: "Glow Mushrooms", vi: "Nấm phát sáng" },
    defaultScale: 0.7,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "wild-grass",
    category: "flowers",
    name: { en: "Wild Grass", vi: "Bụi cỏ dại" },
    defaultScale: 0.75,
    defaultLayer: "foreground",
  },
  // Buildings & Cozy Props (6)
  {
    id: "alpine-cabin",
    category: "buildings",
    name: { en: "Alpine Cabin", vi: "Nhà gỗ vùng núi" },
    defaultScale: 1.3,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "sakura-pagoda",
    category: "buildings",
    name: { en: "Sakura Pagoda", vi: "Tháp chùa cổ" },
    defaultScale: 1.5,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "arched-bridge",
    category: "buildings",
    name: { en: "Arched Bridge", vi: "Cầu gỗ cong" },
    defaultScale: 1.35,
    defaultLayer: "midground",
  },
  {
    id: "coastal-lighthouse",
    category: "buildings",
    name: { en: "Lighthouse", vi: "Ngọn hải đăng" },
    defaultScale: 1.45,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "stone-lantern",
    category: "buildings",
    name: { en: "Stone Lantern", vi: "Đèn đá Tōrō" },
    defaultScale: 0.75,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "dock-rowboat",
    category: "buildings",
    name: { en: "Dock & Rowboat", vi: "Bến gỗ & thuyền" },
    defaultScale: 1.25,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  // Terrain & Landmarks (5)
  {
    id: "snow-mountain",
    category: "terrain",
    name: { en: "Snow Mountain", vi: "Núi tuyết" },
    defaultScale: 1.85,
    defaultLayer: "sky",
  },
  {
    id: "misty-peak",
    category: "terrain",
    name: { en: "Misty Peak", vi: "Đỉnh núi mây mù" },
    defaultScale: 1.8,
    defaultLayer: "sky",
  },
  {
    id: "mossy-arch",
    category: "terrain",
    name: { en: "Mossy Arch", vi: "Cổng đá rêu phong" },
    defaultScale: 1.25,
    defaultLayer: "midground",
  },
  {
    id: "waterfall-rock",
    category: "terrain",
    name: { en: "Waterfall Rock", vi: "Thác nước vách đá" },
    defaultScale: 1.4,
    defaultLayer: "midground",
  },
  {
    id: "stone-path",
    category: "terrain",
    name: { en: "Stone Path", vi: "Lối đá cuội" },
    defaultScale: 1.0,
    defaultLayer: "foreground",
  },
  // Critters (5)
  {
    id: "bird-flock",
    category: "critters",
    name: { en: "Bird Flock", vi: "Đàn chim bay" },
    defaultScale: 0.95,
    defaultLayer: "sky",
  },
  {
    id: "butterfly-duo",
    category: "critters",
    name: { en: "Butterfly Duo", vi: "Đôi bướm lượn" },
    defaultScale: 0.75,
    defaultLayer: "foreground",
  },
  {
    id: "honey-bee",
    category: "critters",
    name: { en: "Honey Bee", vi: "Ong mật" },
    defaultScale: 0.65,
    defaultLayer: "foreground",
  },
  {
    id: "firefly-cluster",
    category: "critters",
    name: { en: "Firefly Cluster", vi: "Đàn đom đóm" },
    defaultScale: 0.9,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "pond-duck",
    category: "critters",
    name: { en: "Pond Duck", vi: "Vịt bơi hồ" },
    defaultScale: 0.7,
    defaultLayer: "foreground",
  },
  // Atmosphere & Effects (2)
  {
    id: "campfire",
    category: "atmosphere",
    name: { en: "Campfire", vi: "Lửa trại" },
    defaultScale: 0.85,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "rainbow-arc",
    category: "atmosphere",
    name: { en: "Rainbow Arc", vi: "Cầu vồng" },
    defaultScale: 1.7,
    defaultLayer: "sky",
  },
];

export const PIXEL_STAMP_CATALOG: readonly PixelStampMeta[] = [
  ...NATURE_STAMP_CATALOG,
  ...AQUATIC_STAMP_CATALOG,
  ...LEGACY_STAMP_CATALOG,
];

const CATALOG_MAP: ReadonlyMap<PixelStampId, PixelStampMeta> = new Map(
  PIXEL_STAMP_CATALOG.map((meta) => [meta.id, meta]),
);

export function getPixelStampMeta(id: PixelStampId): PixelStampMeta {
  return CATALOG_MAP.get(id) ?? PIXEL_STAMP_CATALOG[0];
}

/* -------------------------------------------------------------------------- */
/* Color, Math & Diurnal Lighting Helpers                                     */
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

interface StampLight {
  hour: number;
  /** 0 = deep night, 1 = bright day */
  dayFactor: number;
  /** 0 = neutral, 1 = strong golden sunset/dawn */
  warmFactor: number;
  /** 0 = off, 1 = full night emission (windows, lanterns, mushrooms, fireflies) */
  glow: number;
  /** Tint applied to diffuse surfaces */
  tint: RGB;
  /** Strength of tint mix */
  tintStrength: number;
  /** Sun horizontal bias (-1 left, +1 right) */
  sunDir: number;
  /** Helper to shade a daylight albedo color for the current hour. */
  shade: (c: RGB, strength?: number) => RGB;
  /** Helper to shade a rim/highlight color slightly brighter at dawn/sunset. */
  rim: (c: RGB) => RGB;
}

function computeStampLight(rawHour: number): StampLight {
  const hour = wrapHour(rawHour);
  const dayFactor =
    smoothstep(4.8, 7.6, hour) * (1 - smoothstep(17.4, 20.0, hour));

  const dawnPeak =
    smoothstep(4.8, 6.4, hour) * (1 - smoothstep(6.6, 8.8, hour));
  const duskPeak =
    smoothstep(15.8, 17.8, hour) * (1 - smoothstep(18.2, 20.2, hour));
  const warmFactor = clamp(Math.max(dawnPeak, duskPeak), 0, 1);

  const isNightWindow = hour >= 18 || hour < 6;
  const nightRamp =
    hour >= 16.8 && hour < 19.2
      ? smoothstep(16.8, 18.8, hour)
      : hour >= 4.5 && hour < 7.0
        ? 1 - smoothstep(5.0, 6.9, hour)
        : isNightWindow
          ? 1
          : 0;
  const glow = clamp(nightRamp, 0, 1);

  const nightTint: RGB = [26, 38, 78];
  const warmTint: RGB = [255, 168, 92];
  const tint =
    warmFactor > 0.08
      ? mixRgb(nightTint, warmTint, clamp(warmFactor * 1.15, 0, 1))
      : nightTint;
  const tintStrength = clamp(
    (1 - dayFactor) * 0.48 + warmFactor * 0.24,
    0,
    0.58,
  );
  const sunDir =
    hour >= 5 && hour <= 19 ? clamp(((hour - 12) / 7) * 0.9, -1, 1) : -0.45;

  const shade = (c: RGB, strength = 1): RGB => {
    const s = clamp(tintStrength * strength, 0, 0.72);
    const tinted = mixRgb(c, tint, s);
    // Keep silhouettes crisp and readable even at midnight
    const lumScale = lerp(0.76, 1.0, dayFactor);
    return warmFactor > 0.1
      ? mixRgb(tinted, mixRgb(c, [255, 198, 128], 0.25), warmFactor * 0.22 * strength)
      : scaleRgb(tinted, lerp(1, lumScale, strength * 0.6));
  };

  const rim = (c: RGB): RGB => {
    if (warmFactor > 0.15) return mixRgb(c, [255, 224, 152], warmFactor * 0.48);
    if (dayFactor < 0.35) return mixRgb(c, [142, 178, 232], (1 - dayFactor) * 0.26);
    return mixRgb(c, [255, 250, 228], 0.12);
  };

  return {
    hour,
    dayFactor,
    warmFactor,
    glow,
    tint,
    tintStrength,
    sunDir,
    shade,
    rim,
  };
}

/* -------------------------------------------------------------------------- */
/* Transparent RGBA Pixel Buffer (Virtual 64x64 -> 32x32 or 64x64)            */
/* -------------------------------------------------------------------------- */

const VSIZE = 64;

class StampBuf {
  readonly size: number;
  readonly s: number;
  readonly data: Uint8ClampedArray;

  constructor(size: number, target?: Uint8ClampedArray) {
    this.size = size;
    this.s = size / VSIZE;
    this.data = target ?? new Uint8ClampedArray(size * size * 4);
    if (target) target.fill(0);
  }

  /** Direct integer pixel write (opaque or custom alpha 0..255). */
  set(x: number, y: number, c: RGB, a = 255): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.size || iy < 0 || iy >= this.size) return;
    const i = (iy * this.size + ix) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = a;
  }

  /** Proper Porter-Duff source-over alpha blending over transparent canvas. */
  blend(x: number, y: number, c: RGB, alpha: number): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.size || iy < 0 || iy >= this.size) return;
    const sa = clamp(alpha, 0, 1);
    if (sa <= 0.004) return;
    const i = (iy * this.size + ix) * 4;
    const da = this.data[i + 3] / 255;
    const outA = sa + da * (1 - sa);
    if (outA <= 0.004) return;
    const dr = this.data[i];
    const dg = this.data[i + 1];
    const db = this.data[i + 2];
    this.data[i] = Math.round((c[0] * sa + dr * da * (1 - sa)) / outA);
    this.data[i + 1] = Math.round((c[1] * sa + dg * da * (1 - sa)) / outA);
    this.data[i + 2] = Math.round((c[2] * sa + db * da * (1 - sa)) / outA);
    this.data[i + 3] = Math.round(outA * 255);
  }

  /** Additive pixel glow ideal for fire, lanterns, beacons, stars. */
  add(x: number, y: number, c: RGB, strength: number): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.size || iy < 0 || iy >= this.size) return;
    const sa = clamp(strength, 0, 1);
    if (sa <= 0.004) return;
    const i = (iy * this.size + ix) * 4;
    const da = this.data[i + 3] / 255;
    if (da < 0.05) {
      this.data[i] = c[0];
      this.data[i + 1] = c[1];
      this.data[i + 2] = c[2];
      this.data[i + 3] = Math.round(sa * 255);
    } else {
      this.data[i] = Math.min(255, Math.round(this.data[i] + c[0] * sa * 0.72));
      this.data[i + 1] = Math.min(255, Math.round(this.data[i + 1] + c[1] * sa * 0.72));
      this.data[i + 2] = Math.min(255, Math.round(this.data[i + 2] + c[2] * sa * 0.72));
      this.data[i + 3] = Math.min(255, Math.round(Math.max(da, sa) * 255));
    }
  }

  /** Virtual coordinate pixel write (automatically scales from 64x64 grid). */
  p(vx: number, vy: number, c: RGB, alpha = 1): void {
    const x = Math.round(vx * this.s);
    const y = Math.round(vy * this.s);
    if (alpha >= 0.995) this.set(x, y, c, 255);
    else this.blend(x, y, c, alpha);
  }

  /** Virtual rectangle (at least 1x1 physical pixel). */
  rect(vx: number, vy: number, vw: number, vh: number, c: RGB, alpha = 1): void {
    const x0 = Math.max(0, Math.round(vx * this.s));
    const y0 = Math.max(0, Math.round(vy * this.s));
    const x1 = Math.min(this.size, Math.max(x0 + 1, Math.round((vx + vw) * this.s)));
    const y1 = Math.min(this.size, Math.max(y0 + 1, Math.round((vy + vh) * this.s)));
    if (vw <= 0 || vh <= 0) return;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (alpha >= 0.995) this.set(x, y, c, 255);
        else this.blend(x, y, c, alpha);
      }
    }
  }

  /** Virtual filled circle. */
  circle(vcx: number, vcy: number, vr: number, c: RGB, alpha = 1): void {
    this.ellipse(vcx, vcy, vr, vr, c, alpha);
  }

  /** Virtual filled ellipse. */
  ellipse(vcx: number, vcy: number, vrx: number, vry: number, c: RGB, alpha = 1): void {
    const cx = vcx * this.s;
    const cy = vcy * this.s;
    const rx = Math.max(0.5, vrx * this.s);
    const ry = Math.max(0.5, vry * this.s);
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.size - 1, Math.ceil(cy + ry));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      const dy2 = dy * dy * invRy2;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        if (dx * dx * invRx2 + dy2 <= 1) {
          if (alpha >= 0.995) this.set(x, y, c, 255);
          else this.blend(x, y, c, alpha);
        }
      }
    }
  }

  /** Crisp Bayer 4x4 dithered halo radiating from center (for sun, moon, fire, lamps). */
  glowHalo(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    c: RGB,
    strength: number,
    innerFrac = 0.25,
  ): void {
    if (strength <= 0.02) return;
    const cx = vcx * this.s;
    const cy = vcy * this.s;
    const rx = Math.max(1, vrx * this.s);
    const ry = Math.max(1, vry * this.s);
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.size - 1, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y + 0.5 - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx;
        const dist = Math.hypot(nx, ny);
        if (dist > 1) continue;
        const falloff =
          dist <= innerFrac
            ? 1
            : 1 - (dist - innerFrac) / Math.max(0.01, 1 - innerFrac);
        const prob = falloff * falloff * strength;
        if (prob > bayerAt(x, y)) {
          this.blend(x, y, c, clamp(0.22 + falloff * 0.42 * strength, 0, 0.78));
        }
      }
    }
  }

  /** Shaded Bayer 4x4 foliage/cloud puff with directional top-left/sun light. */
  puff(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    deep: RGB,
    mid: RGB,
    lit: RGB,
    rimCol: RGB,
    sunDir: number,
    stippleEdge = true,
    seed = 7,
  ): void {
    const cx = vcx * this.s;
    const cy = vcy * this.s;
    const rx = Math.max(1, vrx * this.s);
    const ry = Math.max(1, vry * this.s);
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.size - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.size - 1, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x + 0.5 - cx) / rx;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        if (stippleEdge && d2 > 0.78 && hash2(x, y, seed) < 0.28) continue;
        const light = clamp(0.55 - dy * 0.55 + dx * sunDir * 0.34, 0, 1);
        let col: RGB;
        if (light < 0.3) col = ditherPick(deep, mid, light / 0.3, x, y);
        else if (light < 0.68) col = ditherPick(mid, lit, (light - 0.3) / 0.38, x, y);
        else col = ditherPick(lit, rimCol, (light - 0.68) / 0.32, x, y);
        this.set(x, y, col, 255);
      }
    }
  }

  /** Thick Bresenham line in virtual coordinates. */
  line(
    vx0: number,
    vy0: number,
    vx1: number,
    vy1: number,
    c: RGB,
    thickness = 1,
    alpha = 1,
  ): void {
    let x0 = Math.round(vx0 * this.s);
    let y0 = Math.round(vy0 * this.s);
    const x1 = Math.round(vx1 * this.s);
    const y1 = Math.round(vy1 * this.s);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const t = Math.max(1, Math.round(thickness * this.s));
    const off = Math.floor((t - 1) / 2);
    while (true) {
      for (let ty = 0; ty < t; ty++) {
        for (let tx = 0; tx < t; tx++) {
          if (alpha >= 0.995) this.set(x0 - off + tx, y0 - off + ty, c, 255);
          else this.blend(x0 - off + tx, y0 - off + ty, c, alpha);
        }
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  /** 4-point crisp pixel sparkle cross. */
  sparkle(vx: number, vy: number, r: number, c: RGB, alpha = 1): void {
    const x = Math.round(vx * this.s);
    const y = Math.round(vy * this.s);
    const len = Math.max(1, Math.round(r * this.s));
    this.blend(x, y, [255, 255, 255], alpha);
    for (let i = 1; i <= len; i++) {
      const a = alpha * (1 - i / (len + 1)) * 0.9;
      this.blend(x - i, y, c, a);
      this.blend(x + i, y, c, a);
      this.blend(x, y - i, c, a);
      this.blend(x, y + i, c, a);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Individual Stamp Renderers (36 Hand-Crafted Artworks)                      */
/* -------------------------------------------------------------------------- */

function drawRadiantSun(buf: StampBuf, l: StampLight, t: number): void {
  const cx = 32;
  const cy = 32;
  const pulse = 1 + Math.sin(t * 2.4) * 0.04;

  // Soft outer Bayer corona halo
  buf.glowHalo(cx, cy, 29 * pulse, 29 * pulse, [255, 192, 68], 0.56, 0.34);

  // Rotating 12 sharp alternating solar rays
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + t * 0.22;
    const isLong = i % 2 === 0;
    const rIn = 14.5;
    const rOut = (isLong ? 27.5 : 22.0) + Math.sin(t * 3.1 + i) * 1.4;
    const rayCol: RGB = isLong ? [255, 224, 96] : [255, 178, 56];
    const x0 = cx + Math.cos(ang) * rIn;
    const y0 = cy + Math.sin(ang) * rIn;
    const x1 = cx + Math.cos(ang) * rOut;
    const y1 = cy + Math.sin(ang) * rOut;
    buf.line(x0, y0, x1, y1, rayCol, isLong ? 2.4 : 1.5, isLong ? 0.92 : 0.78);
    if (isLong) {
      buf.p(x1, y1, [255, 250, 210], 0.85);
    }
  }

  // 4-tone layered solar sphere with Bayer transition
  const outer: RGB = [255, 146, 36];
  const warm: RGB = [255, 196, 56];
  const bright: RGB = [255, 234, 118];
  const core: RGB = [255, 252, 226];
  const r = 13.5 * pulse;
  const rx0 = Math.floor((cx - r) * buf.s);
  const rx1 = Math.ceil((cx + r) * buf.s);
  const ry0 = Math.floor((cy - r) * buf.s);
  const ry1 = Math.ceil((cy + r) * buf.s);
  for (let py = ry0; py <= ry1; py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = rx0; px <= rx1; px++) {
      const vx = (px + 0.5) / buf.s;
      const d = Math.hypot(vx - cx, vy - cy) / r;
      if (d > 1) continue;
      const shiftD = Math.hypot(vx - (cx - 3.2), vy - (cy - 3.2)) / r;
      let col: RGB;
      if (shiftD < 0.34) col = core;
      else if (shiftD < 0.62) col = ditherPick(core, bright, (shiftD - 0.34) / 0.28, px, py);
      else if (d < 0.82) col = ditherPick(bright, warm, (shiftD - 0.62) / 0.38, px, py);
      else col = ditherPick(warm, outer, (d - 0.82) / 0.18, px, py);
      buf.set(px, py, col, 255);
    }
  }
  // Tiny twinkling lens sparkles
  if (Math.sin(t * 3.5) > -0.2) buf.sparkle(14, 15, 2.5, [255, 246, 198], 0.8);
  if (Math.cos(t * 2.8) > 0.1) buf.sparkle(50, 48, 2.2, [255, 236, 168], 0.72);
  void l;
}

function drawCrescentMoon(buf: StampBuf, _l: StampLight, t: number): void {
  const cx = 31;
  const cy = 32;
  const r = 18;
  const cutX = cx + 8.5;
  const cutY = cy - 4.5;
  const cutR = 15.2;

  // Silvery-blue Bayer moon glow halo
  buf.glowHalo(cx - 2, cy + 1, 28, 28, [164, 200, 255], 0.52, 0.35);

  const cream: RGB = [248, 249, 255];
  const silver: RGB = [210, 224, 250];
  const shade: RGB = [152, 176, 224];
  const crater: RGB = [128, 152, 202];

  const x0 = Math.floor((cx - r) * buf.s);
  const x1 = Math.ceil((cx + r) * buf.s);
  const y0 = Math.floor((cy - r) * buf.s);
  const y1 = Math.ceil((cy + r) * buf.s);

  for (let py = y0; py <= y1; py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const dist = Math.hypot(vx - cx, vy - cy);
      if (dist > r) continue;
      const cutDist = Math.hypot(vx - cutX, vy - cutY);
      if (cutDist < cutR) continue;

      const innerEdge = clamp((cutDist - cutR) / 4.2, 0, 1);
      const outerEdge = dist / r;
      let col: RGB;
      if (outerEdge > 0.85 || innerEdge < 0.25) {
        col = ditherPick(shade, silver, innerEdge * 1.4, px, py);
      } else {
        col = ditherPick(cream, silver, clamp((vy - cy + 8) / 26, 0, 0.85), px, py);
      }
      // Subtle pixel craters on crescent body
      if (
        Math.hypot(vx - (cx - 10), vy - (cy + 3)) < 3.1 ||
        Math.hypot(vx - (cx - 4), vy - (cy + 12)) < 2.2 ||
        Math.hypot(vx - (cx - 12), vy - (cy - 5)) < 1.8
      ) {
        col = mixRgb(col, crater, 0.65);
      }
      buf.set(px, py, col, 255);
    }
  }

  // Sparkling companion stars tucked in the crescent hollow
  const tw1 = 0.55 + 0.45 * Math.sin(t * 2.8);
  const tw2 = 0.55 + 0.45 * Math.cos(t * 2.2 + 1.2);
  const tw3 = 0.5 + 0.5 * Math.sin(t * 3.4 + 2.4);
  buf.sparkle(42, 22, 4.2, [255, 246, 200], tw1);
  buf.sparkle(49, 34, 2.8, [198, 228, 255], tw2);
  buf.sparkle(36, 13, 2.2, [255, 255, 255], tw3 * 0.9);
  buf.p(12, 50, [214, 232, 255], 0.6 * tw2);
}

function drawFullMoon(buf: StampBuf, _l: StampLight, t: number): void {
  const cx = 32;
  const cy = 32;
  const r = 18.5;

  // Dreamy silvery-pearl glow halo
  buf.glowHalo(cx, cy, 30, 30, [186, 212, 255], 0.54, 0.42);

  const bright: RGB = [250, 252, 255];
  const mid: RGB = [218, 228, 248];
  const cool: RGB = [174, 192, 228];
  const mare: RGB = [132, 154, 198];
  const mareDeep: RGB = [108, 128, 174];

  const craters = [
    { x: -6.5, y: -5.5, r: 5.2, d: 0.78 },
    { x: 5.5, y: -4.0, r: 4.1, d: 0.65 },
    { x: -2.0, y: 6.5, r: 4.8, d: 0.72 },
    { x: 7.5, y: 5.0, r: 3.0, d: 0.55 },
    { x: -10.5, y: 2.5, r: 2.6, d: 0.6 },
    { x: 1.0, y: -11.0, r: 2.4, d: 0.5 },
  ];

  const x0 = Math.floor((cx - r) * buf.s);
  const x1 = Math.ceil((cx + r) * buf.s);
  const y0 = Math.floor((cy - r) * buf.s);
  const y1 = Math.ceil((cy + r) * buf.s);

  for (let py = y0; py <= y1; py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const dx = vx - cx;
      const dy = vy - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > r) continue;

      const light = clamp(0.75 - (dx * 0.25 + dy * 0.35) / r - (dist / r) * 0.36, 0, 1);
      let col: RGB =
        light > 0.58
          ? ditherPick(mid, bright, (light - 0.58) / 0.34, px, py)
          : light > 0.28
            ? ditherPick(cool, mid, (light - 0.28) / 0.3, px, py)
            : cool;

      for (const cr of craters) {
        const cd = Math.hypot(dx - cr.x, dy - cr.y);
        if (cd < cr.r) {
          const rim = cd > cr.r * 0.72;
          col = rim
            ? ditherPick(col, mare, cr.d * 0.65, px, py)
            : ditherPick(mare, mareDeep, (1 - cd / cr.r) * 0.55, px, py);
        }
      }
      // Subtle rim light around upper-left lunar limb
      if (dist > r - 1.4 && dx + dy < 0) col = bright;
      buf.set(px, py, col, 255);
    }
  }

  // Orbiting twinkling star dust
  const tw = 0.55 + 0.45 * Math.sin(t * 2.5);
  buf.sparkle(10, 14, 2.8, [255, 248, 210], tw);
  buf.sparkle(54, 18, 2.2, [196, 226, 255], 0.45 + 0.5 * Math.cos(t * 2.1));
  buf.p(52, 50, [224, 238, 255], tw * 0.8);
}

function drawFluffyCloud(buf: StampBuf, l: StampLight, t: number): void {
  const bob = Math.sin(t * 1.4) * 1.6;
  const cx = 32;
  const cy = 35 + bob;

  const topCol = l.rim([255, 254, 252]);
  const litCol = l.shade([242, 246, 255], 0.5);
  const midCol = l.shade([208, 222, 244], 0.65);
  const shadeCol = l.shade([150, 174, 214], 0.75);

  const puffs = [
    { ox: -17, oy: 5, rx: 11, ry: 8.5 },
    { ox: -8, oy: -4, rx: 12.5, ry: 11 },
    { ox: 6, oy: -7, rx: 13.5, ry: 12 },
    { ox: 17, oy: 3, rx: 11.5, ry: 9 },
    { ox: 0, oy: 6, rx: 22, ry: 8 },
  ];

  // Soft outer rim drop-shadow along bottom belly first
  buf.ellipse(cx, cy + 9.5, 25, 4.5, mixRgb(shadeCol, [64, 86, 132], 0.35), 0.32);

  for (const pf of puffs) {
    const px = cx + pf.ox;
    const py = cy + pf.oy;
    const x0 = Math.max(0, Math.floor((px - pf.rx) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((px + pf.rx) * buf.s));
    const y0 = Math.max(0, Math.floor((py - pf.ry) * buf.s));
    const y1 = Math.min(buf.size - 1, Math.ceil((py + pf.ry) * buf.s));
    for (let y = y0; y <= y1; y++) {
      const vy = (y + 0.5) / buf.s;
      const ny = clamp((vy - (cy - 18)) / 31, 0, 1);
      const dy = (vy - py) / pf.ry;
      for (let x = x0; x <= x1; x++) {
        const vx = (x + 0.5) / buf.s;
        const dx = (vx - px) / pf.rx;
        if (dx * dx + dy * dy > 1) continue;
        // Flat puffy bottom edge
        if (vy > cy + 12) continue;
        let col: RGB;
        if (ny < 0.28) col = ditherPick(topCol, litCol, ny / 0.28, x, y);
        else if (ny < 0.62) col = ditherPick(litCol, midCol, (ny - 0.28) / 0.34, x, y);
        else col = ditherPick(midCol, shadeCol, (ny - 0.62) / 0.38, x, y);
        buf.set(x, y, col, 255);
      }
    }
  }
  // Golden-hour rim kiss on upper puff ridges
  if (l.warmFactor > 0.1) {
    buf.ellipse(cx - 8, cy - 11, 6, 2.2, [255, 224, 158], l.warmFactor * 0.45);
    buf.ellipse(cx + 6, cy - 15, 7, 2.4, [255, 232, 174], l.warmFactor * 0.5);
  }
}

function drawShootingStar(buf: StampBuf, _l: StampLight, t: number): void {
  const drift = Math.sin(t * 2.2) * 1.8;
  const hx = 16 + drift * 0.35;
  const hy = 46 - drift * 0.18;

  // Sweeping luminous Bayer-dithered stardust tail
  for (let i = 0; i < 46; i++) {
    const f = i / 45;
    const tx = lerp(hx, 58, f);
    const ty = lerp(hy, 9, f) - Math.sin(f * Math.PI) * 4.5;
    const halfW = (1 - f) * 6.8 + 1.0;
    const alpha = Math.pow(1 - f, 0.95);
    const tailCol =
      f < 0.28
        ? ([255, 250, 198] as RGB)
        : f < 0.62
          ? ([124, 224, 255] as RGB)
          : ([166, 134, 255] as RGB);
    const y0 = Math.floor((ty - halfW) * buf.s);
    const y1 = Math.ceil((ty + halfW) * buf.s);
    const px = Math.round(tx * buf.s);
    for (let py = y0; py <= y1; py++) {
      const dist = Math.abs((py + 0.5) / buf.s - ty) / halfW;
      const p = (1 - dist * 0.85) * alpha;
      if (p > bayerAt(px, py) * 0.92) {
        buf.blend(px, py, tailCol, clamp(p * 0.85 + 0.15, 0, 0.96));
      }
    }
    // Crisp bright center spine
    if (f < 0.82) {
      buf.line(
        tx,
        ty,
        tx + 0.8,
        ty - 0.6,
        mixRgb([255, 255, 255], [190, 240, 255], f),
        f < 0.35 ? 2.2 : 1.2,
        clamp((1 - f * 0.85), 0.3, 1),
      );
    }
  }

  // Sparkling trailing embers
  for (let i = 0; i < 10; i++) {
    const phase = (t * 1.4 + i * 0.11) % 1;
    const ex = lerp(hx + 3, 56, phase) + Math.sin(i * 4.3) * 3.8;
    const ey = lerp(hy - 2, 11, phase) + Math.cos(i * 3.1) * 3.4;
    buf.p(ex, ey, i % 2 === 0 ? [255, 248, 178] : [178, 232, 255], (1 - phase) * 0.95);
  }
  buf.sparkle(34, 28, 3.0, [198, 240, 255], 0.85);
  buf.sparkle(46, 18, 2.2, [255, 244, 186], 0.78);

  // Star head glow halo + 4-point hero star
  buf.glowHalo(hx, hy, 14, 14, [255, 224, 118], 0.88, 0.34);
  buf.sparkle(hx, hy, 10.5, [255, 246, 198], 1);
  buf.circle(hx, hy, 3.8, [255, 248, 210]);
  buf.circle(hx, hy, 2.2, [255, 255, 255]);
}

function drawAuroraRibbon(buf: StampBuf, _l: StampLight, t: number): void {
  const ribbons = [
    {
      yOff: 38,
      amp: 9.0,
      freq: 0.105,
      phase: 0,
      h: 24,
      cBot: [52, 255, 178] as RGB,
      cMid: [38, 218, 238] as RGB,
      cTop: [152, 104, 255] as RGB,
    },
    {
      yOff: 47,
      amp: 6.5,
      freq: 0.125,
      phase: 1.7,
      h: 19,
      cBot: [92, 255, 148] as RGB,
      cMid: [68, 206, 255] as RGB,
      cTop: [224, 88, 238] as RGB,
    },
  ];

  for (const rb of ribbons) {
    for (let px = 2; px < buf.size - 2; px++) {
      const vx = (px + 0.5) / buf.s;
      const edgeFade = Math.pow(Math.sin(clamp((vx - 2) / 60, 0, 1) * Math.PI), 0.72);
      const baseY = rb.yOff + Math.sin(vx * rb.freq + t * 0.9 + rb.phase) * rb.amp;
      const colWave = 0.5 + 0.5 * Math.sin(vx * 0.24 - t * 1.4 + rb.phase);
      const localH = rb.h * (0.74 + 0.36 * colWave);
      const topPy = Math.max(0, Math.floor((baseY - localH) * buf.s));
      const botPy = Math.min(buf.size - 1, Math.ceil((baseY + 2) * buf.s));

      for (let py = topPy; py <= botPy; py++) {
        const vy = (py + 0.5) / buf.s;
        const frac = clamp((baseY - vy) / localH, 0, 1);
        const streak = 0.72 + 0.28 * Math.sin(vx * 0.75 + t * 0.4 + rb.phase);
        const bodyFade =
          Math.pow(1 - frac, 0.55) *
          Math.sin(clamp(frac * 4.5, 0, 1) * Math.PI * 0.5) *
          edgeFade *
          streak;
        const col =
          frac < 0.42
            ? mixRgb(rb.cBot, rb.cMid, frac / 0.42)
            : mixRgb(rb.cMid, rb.cTop, (frac - 0.42) / 0.58);
        // Solid luminous base band fading smoothly via Bayer at top
        if (frac < 0.28 && bodyFade > 0.22) {
          buf.blend(px, py, mixRgb(col, [220, 255, 240], (0.28 - frac) * 0.9), clamp(bodyFade * 0.92, 0, 0.95));
        } else if (bodyFade * 1.05 > bayerAt(px, py)) {
          buf.blend(px, py, col, clamp(bodyFade * 0.88, 0, 0.92));
        }
      }
    }
  }
  // Twinkling stars peeking above aurora
  buf.sparkle(12, 11, 2.6, [220, 244, 255], 0.8 + 0.2 * Math.sin(t * 2.5));
  buf.sparkle(49, 9, 2.8, [255, 246, 210], 0.75 + 0.25 * Math.cos(t * 2.1));
  buf.p(30, 10, [255, 255, 255], 0.9);
}

function drawTreeTrunk(
  buf: StampBuf,
  cx: number,
  topY: number,
  baseY: number,
  topW: number,
  baseW: number,
  l: StampLight,
  barkBase: readonly [RGB, RGB, RGB],
  lean = 0,
): void {
  const bDark = l.shade(barkBase[0]);
  const bMid = l.shade(barkBase[1]);
  const bLit = l.rim(l.shade(barkBase[2], 0.85));

  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(baseY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const t = clamp((vy - topY) / Math.max(1, baseY - topY), 0, 1);
    const halfW = lerp(topW, baseW, Math.pow(t, 1.8));
    const sway = Math.sin(t * Math.PI) * lean;
    const center = cx + sway;
    const x0 = Math.floor((center - halfW) * buf.s);
    const x1 = Math.ceil((center + halfW) * buf.s);
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - center) / Math.max(0.5, halfW);
      const groove = hash2(px, py >> 1, 53) > 0.78;
      let col: RGB;
      if (groove) col = bDark;
      else if (nx * l.sunDir > 0.25) col = bLit;
      else if (Math.abs(nx) > 0.6) col = bDark;
      else col = bMid;
      buf.set(px, py, col, 255);
    }
  }
}

function drawSakuraTree(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.45) * 1.1;
  const bark: readonly [RGB, RGB, RGB] = [
    [54, 34, 32],
    [92, 58, 48],
    [138, 92, 74],
  ];
  // Ground moss tuft & roots
  buf.ellipse(32, 60, 14, 3.2, l.shade([54, 114, 62]), 0.85);
  buf.ellipse(32, 59.5, 11, 2.2, l.shade([88, 156, 78]), 0.75);
  buf.line(29, 53, 21, 60, l.shade(bark[0]), 2.6);
  buf.line(35, 53, 43, 60, l.shade(bark[1]), 2.6);
  drawTreeTrunk(buf, 32, 29, 59, 3.2, 5.4, l, bark, -1.6);
  // Spreading upper boughs
  buf.line(31, 35, 18 + sway * 0.4, 24, l.shade(bark[0]), 2.4);
  buf.line(33, 35, 46 + sway * 0.4, 23, l.shade(bark[1]), 2.4);
  buf.line(32, 31, 30 + sway * 0.3, 18, l.shade(bark[1]), 2.2);

  const deep = l.shade([124, 42, 78]);
  const mid = l.shade([216, 98, 146], 0.85);
  const lit = l.shade([255, 178, 210], 0.72);
  const rim = l.rim([255, 240, 246]);

  const puffs = [
    // Deep shadow underside
    { ox: -15, oy: 25, rx: 11, ry: 8 },
    { ox: 15, oy: 24, rx: 11, ry: 8 },
    { ox: 0, oy: 23, rx: 13, ry: 8.5 },
    // Mid crown
    { ox: -13, oy: 18, rx: 10.5, ry: 8.5 },
    { ox: 13, oy: 18, rx: 11, ry: 8.5 },
    { ox: 0, oy: 15, rx: 13.5, ry: 9.5 },
    // Sunlit blooms
    { ox: -8, oy: 11, rx: 9.5, ry: 7.5 },
    { ox: 8, oy: 11, rx: 9.5, ry: 7.5 },
    { ox: 0, oy: 8.5, rx: 10, ry: 7 },
  ];

  for (let i = 0; i < puffs.length; i++) {
    const pf = puffs[i];
    const sw = sway * (i >= 6 ? 1 : i >= 3 ? 0.6 : 0.3);
    buf.puff(32 + pf.ox + sw, pf.oy, pf.rx, pf.ry, deep, mid, lit, rim, l.sunDir, true, 10 + i);
  }

  // Fallen petals resting on ground
  buf.p(19, 59, l.shade([255, 194, 220], 0.6));
  buf.p(25, 60, l.shade([255, 224, 236], 0.6));
  buf.p(41, 59, l.shade([255, 184, 214], 0.6));
  buf.p(46, 60, l.shade([255, 232, 240], 0.6));

  // Animated drifting sakura petals
  for (let i = 0; i < 5; i++) {
    const cyc = (t * 0.35 + i * 0.21) % 1;
    const px = 16 + i * 8 + Math.sin(t * 2 + i * 1.9) * 4.5 + cyc * 7;
    const py = 26 + cyc * 34;
    if (px > 3 && px < 61 && py < 61) {
      buf.p(px, py, i % 2 === 0 ? [255, 198, 224] : [255, 242, 248], 1 - cyc * 0.3);
    }
  }
}

function drawAlpinePine(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.2) * 0.9;
  const cx = 32;

  // Ground shadow & snow/moss cushion
  buf.ellipse(cx, 60, 12, 2.8, l.shade([26, 54, 42]), 0.8);
  // Trunk
  drawTreeTrunk(buf, cx, 44, 60, 2.4, 3.6, l, [
    [48, 30, 22],
    [82, 52, 34],
    [118, 76, 50],
  ]);

  const deep = l.shade([14, 48, 42]);
  const dark = l.shade([24, 82, 58]);
  const mid = l.shade([44, 124, 74]);
  const lit = l.shade([88, 174, 92], 0.85);
  const tip = l.rim(l.shade([146, 214, 118], 0.8));

  const tiers = [
    { topY: 4, h: 16, maxW: 9.5 },
    { topY: 13, h: 17, maxW: 13.5 },
    { topY: 23, h: 17, maxW: 17.5 },
    { topY: 33, h: 16, maxW: 21.0 },
    { topY: 42, h: 12, maxW: 22.5 },
  ];

  for (let ti = 0; ti < tiers.length; ti++) {
    const tr = tiers[ti];
    const sw = sway * (1 - ti * 0.18);
    const y0 = Math.floor(tr.topY * buf.s);
    const y1 = Math.ceil((tr.topY + tr.h) * buf.s);
    for (let py = y0; py <= y1; py++) {
      const vy = (py + 0.5) / buf.s;
      const frac = clamp((vy - tr.topY) / tr.h, 0, 1);
      const halfW = frac * tr.maxW;
      const x0 = Math.floor((cx + sw - halfW) * buf.s);
      const x1 = Math.ceil((cx + sw + halfW) * buf.s);
      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const dx = vx - (cx + sw);
        const nx = dx / Math.max(0.5, halfW);
        // Scalloped bough fringe along bottom edge
        if (frac > 0.82 && Math.sin(dx * 0.9 + ti) > 0.45 && hash2(px, py, ti) < 0.55) continue;
        const onLit = nx * l.sunDir > 0.05;
        let col: RGB;
        if (frac < 0.25) col = onLit ? ditherPick(mid, tip, 0.5, px, py) : mid;
        else if (onLit) col = Math.abs(nx) > 0.52 ? lit : mid;
        else col = Math.abs(nx) > 0.45 ? deep : dark;
        if (frac > 0.88) col = ditherPick(col, deep, 0.5, px, py);
        buf.set(px, py, col, 255);
      }
    }
  }
  buf.p(cx + sway, 3.5, tip);
}

function drawAncientOak(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.1) * 0.8;
  const bark: readonly [RGB, RGB, RGB] = [
    [48, 34, 24],
    [88, 62, 42],
    [134, 98, 66],
  ];

  // Lush root bed & moss
  buf.ellipse(32, 60, 18, 3.5, l.shade([46, 102, 52]), 0.85);
  buf.line(25, 51, 15, 60, l.shade(bark[0]), 3.8);
  buf.line(28, 54, 23, 61, l.shade(bark[1]), 2.6);
  buf.line(39, 51, 49, 60, l.shade(bark[1]), 3.8);
  buf.line(36, 54, 41, 61, l.shade(bark[0]), 2.6);
  drawTreeTrunk(buf, 32, 27, 59, 6.2, 8.2, l, bark, 0.9);
  // Moss patch clinging to left root
  buf.ellipse(24, 57, 3.5, 2, l.shade([78, 158, 64]));
  // Sturdy boughs
  buf.line(27, 32, 13, 22, l.shade(bark[0]), 3.2);
  buf.line(37, 32, 51, 22, l.shade(bark[1]), 3.2);

  const deep = l.shade([16, 58, 34]);
  const mid = l.shade([46, 128, 62]);
  const lit = l.shade([102, 188, 78], 0.86);
  const rim = l.rim([178, 232, 114]);

  const puffs = [
    { ox: -17, oy: 24, rx: 12, ry: 9.5 },
    { ox: 17, oy: 24, rx: 12, ry: 9.5 },
    { ox: 0, oy: 22, rx: 15, ry: 9.5 },
    { ox: -14, oy: 16, rx: 12, ry: 9.5 },
    { ox: 14, oy: 16, rx: 12, ry: 9.5 },
    { ox: 0, oy: 13, rx: 15, ry: 10 },
    { ox: -9, oy: 9, rx: 10, ry: 7.5 },
    { ox: 9, oy: 9, rx: 10, ry: 7.5 },
    { ox: 0, oy: 6.5, rx: 10.5, ry: 6 },
  ];
  for (let i = 0; i < puffs.length; i++) {
    const pf = puffs[i];
    buf.puff(32 + pf.ox + sway * (i >= 6 ? 1 : 0.45), pf.oy, pf.rx, pf.ry, deep, mid, lit, rim, l.sunDir, true, 21 + i);
  }

  // Hanging woodland vines
  for (const vx of [15, 22, 42, 49]) {
    const len = 6 + (vx % 3) * 2;
    const vw = sway * 1.4;
    buf.line(vx, 29, vx + vw, 29 + len, l.shade([68, 152, 68]), 1);
  }
  // Tiny hollow knot in trunk
  buf.ellipse(32, 46, 2.2, 3, [26, 18, 14]);
  // One drifting leaf
  const cyc = (t * 0.28) % 1;
  buf.p(20 + Math.sin(t * 2.2) * 5 + cyc * 14, 32 + cyc * 28, [138, 214, 96]);
}

function drawAutumnMaple(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.55) * 1.2;
  const bark: readonly [RGB, RGB, RGB] = [
    [42, 32, 32],
    [76, 56, 48],
    [116, 86, 68],
  ];
  buf.ellipse(32, 60, 14, 3, l.shade([124, 78, 38]), 0.8);
  buf.line(29, 54, 21, 60, l.shade(bark[0]), 2.6);
  buf.line(35, 54, 42, 60, l.shade(bark[1]), 2.4);
  drawTreeTrunk(buf, 32, 29, 59, 3.0, 4.8, l, bark, 2.0);
  buf.line(32, 35, 19, 25, l.shade(bark[0]), 2.2);
  buf.line(34, 34, 46, 23, l.shade(bark[1]), 2.2);

  const deep = l.shade([108, 22, 26]);
  const mid = l.shade([196, 58, 32], 0.88);
  const lit = l.shade([244, 142, 36], 0.78);
  const rim = l.rim([255, 216, 86]);

  const puffs = [
    { ox: -14, oy: 24, rx: 11, ry: 8 },
    { ox: 15, oy: 23, rx: 10.5, ry: 8 },
    { ox: 0, oy: 22, rx: 12.5, ry: 8 },
    { ox: -11, oy: 16, rx: 10.5, ry: 8 },
    { ox: 12, oy: 16, rx: 10.5, ry: 8 },
    { ox: 0, oy: 13, rx: 13, ry: 8.5 },
    { ox: -7, oy: 9, rx: 8.5, ry: 6.5 },
    { ox: 8, oy: 9.5, rx: 8, ry: 6 },
    { ox: 0, oy: 7, rx: 8.5, ry: 5.5 },
  ];
  for (let i = 0; i < puffs.length; i++) {
    const pf = puffs[i];
    buf.puff(32 + pf.ox + sway * (i >= 6 ? 1 : 0.5), pf.oy, pf.rx, pf.ry, deep, mid, lit, rim, l.sunDir, true, 33 + i);
  }

  // Scattered fallen autumn leaves on ground
  buf.p(18, 59, [224, 78, 36]);
  buf.p(23, 60, [248, 174, 48]);
  buf.p(40, 59, [196, 48, 34]);
  buf.p(45, 60, [242, 152, 42]);

  // Falling maple leaves
  for (let i = 0; i < 4; i++) {
    const cyc = (t * 0.38 + i * 0.25) % 1;
    const lx = 15 + i * 10 + Math.sin(t * 2.4 + i) * 5;
    const ly = 26 + cyc * 34;
    const col: RGB = i % 2 === 0 ? [246, 156, 42] : [214, 52, 38];
    buf.p(lx, ly, col);
    buf.p(lx + 1, ly, col, 0.7);
  }
}

function drawWeepingWillow(buf: StampBuf, l: StampLight, t: number): void {
  const bark: readonly [RGB, RGB, RGB] = [
    [48, 36, 28],
    [88, 66, 48],
    [126, 98, 70],
  ];
  buf.ellipse(32, 60, 15, 3, l.shade([46, 98, 58]), 0.8);
  drawTreeTrunk(buf, 31, 26, 59, 3.8, 6.0, l, bark, -2.5);
  buf.line(27, 53, 19, 60, l.shade(bark[0]), 2.6);
  buf.line(35, 53, 43, 60, l.shade(bark[1]), 2.4);

  const deep = l.shade([24, 74, 48]);
  const mid = l.shade([58, 138, 76]);
  const lit = l.shade([114, 198, 102], 0.85);
  const rim = l.rim([178, 232, 132]);

  // Crown domes
  buf.puff(20, 19, 13, 10, deep, mid, lit, rim, l.sunDir, true, 41);
  buf.puff(44, 19, 13, 10, deep, mid, lit, rim, l.sunDir, true, 42);
  buf.puff(32, 13, 16, 10, deep, mid, lit, rim, l.sunDir, true, 43);

  // Flowing weeping vine curtains swaying smoothly
  const strands = [
    { x: 10, top: 20, len: 31 },
    { x: 14, top: 22, len: 33 },
    { x: 18, top: 21, len: 34 },
    { x: 22, top: 22, len: 29 },
    { x: 26, top: 20, len: 26 },
    { x: 38, top: 20, len: 27 },
    { x: 42, top: 22, len: 32 },
    { x: 46, top: 21, len: 35 },
    { x: 50, top: 22, len: 32 },
    { x: 54, top: 20, len: 29 },
  ];
  for (let i = 0; i < strands.length; i++) {
    const st = strands[i];
    const col = i % 3 === 0 ? lit : i % 2 === 0 ? mid : deep;
    for (let dy = 0; dy < st.len; dy++) {
      const f = dy / st.len;
      const sway = Math.sin(t * 1.8 + i * 0.7 + f * 1.5) * (f * 3.0);
      const vy = st.top + dy;
      if (vy > 60) break;
      buf.p(st.x + sway, vy, f > 0.75 ? lit : col, f > 0.9 ? 0.65 : 1);
      if (dy % 4 === 1 && f < 0.85) {
        buf.p(st.x + sway + (i % 2 === 0 ? 1 : -1), vy, i % 2 === 0 ? mid : lit, 0.85);
      }
    }
  }
}

function drawPalmTree(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.6) * 1.3;
  // Golden sand patch at base
  buf.ellipse(26, 60, 12, 3.2, l.shade([228, 194, 126]), 0.88);
  buf.ellipse(26, 59, 9, 2, l.shade([248, 224, 162]), 0.78);

  // Curved segmented tropical trunk
  const crownX = 35 + sway;
  const crownY = 19;
  const baseX = 24;
  const baseY = 59;
  for (let i = 0; i <= 42; i++) {
    const f = i / 42;
    const vx = lerp(baseX, crownX, f) + Math.sin(f * Math.PI) * -5;
    const vy = lerp(baseY, crownY, f);
    const halfW = lerp(3.4, 2.0, f);
    const seg = Math.floor(f * 13) % 2 === 0;
    const cDark = l.shade(seg ? [96, 64, 42] : [76, 50, 32]);
    const cLit = l.rim(l.shade(seg ? [168, 122, 82] : [142, 98, 64]));
    for (let dx = -halfW; dx <= halfW; dx += 0.6) {
      buf.p(vx + dx, vy, dx > 0 ? cLit : cDark);
    }
  }

  // Feathered palm fronds radiating from crown
  const darkLeaf = l.shade([26, 98, 48]);
  const midLeaf = l.shade([58, 162, 68]);
  const litLeaf = l.rim(l.shade([122, 212, 88], 0.85));

  const fronds = [
    { ang: -2.65, len: 23, droop: 14 },
    { ang: -2.15, len: 21, droop: 9 },
    { ang: -1.55, len: 17, droop: 6 },
    { ang: -0.95, len: 21, droop: 10 },
    { ang: -0.42, len: 23, droop: 15 },
    { ang: 0.12, len: 20, droop: 16 },
    { ang: 2.95, len: 19, droop: 15 },
  ];
  for (let fi = 0; fi < fronds.length; fi++) {
    const fr = fronds[fi];
    const fSway = Math.sin(t * 1.9 + fi) * 0.08;
    const ang = fr.ang + fSway;
    for (let s = 0; s <= 24; s++) {
      const f = s / 24;
      const fx = crownX + Math.cos(ang) * (fr.len * f);
      const fy = crownY + Math.sin(ang) * (fr.len * f) + f * f * fr.droop;
      const col = f < 0.35 ? litLeaf : f < 0.72 ? midLeaf : darkLeaf;
      buf.p(fx, fy, col);
      // Drooping leaflet blades
      const bladeLen = Math.sin(f * Math.PI) * 5.2;
      for (let b = 1; b <= bladeLen; b++) {
        buf.p(fx, fy + b, b > bladeLen * 0.55 ? darkLeaf : midLeaf, 0.96);
      }
      if (f < 0.6) buf.p(fx, fy - 1, litLeaf, 0.85);
    }
  }

  // Tucked cluster of 3 brown coconuts under crown
  buf.circle(crownX - 2.2, crownY + 2.5, 2.3, l.shade([98, 58, 32]));
  buf.circle(crownX + 2.2, crownY + 2.5, 2.3, l.shade([84, 48, 26]));
  buf.circle(crownX, crownY + 4.2, 2.1, l.shade([118, 72, 38]));
}

function drawSingleSunflower(
  buf: StampBuf,
  bx: number,
  by: number,
  stemH: number,
  r: number,
  sway: number,
  l: StampLight,
): void {
  const hx = bx + sway;
  const hy = by - stemH;
  const stem = l.shade([46, 134, 54]);
  const leaf = l.shade([68, 168, 68]);
  buf.line(bx, by, hx, hy, stem, 2.1);
  buf.ellipse(bx - 5.5 + sway * 0.4, by - stemH * 0.46, 5.2, 2.4, leaf);
  buf.ellipse(bx + 5.5 + sway * 0.4, by - stemH * 0.36, 4.8, 2.2, stem);

  const pDark = l.shade([228, 134, 22], 0.8);
  const pMid = l.shade([255, 194, 38], 0.72);
  const pHi = l.rim([255, 238, 92]);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const px = hx + Math.cos(a) * (r * 0.85);
    const py = hy + Math.sin(a) * (r * 0.85);
    buf.circle(px, py, Math.max(1.8, r * 0.38), i % 2 === 0 ? pMid : pDark);
    buf.p(hx + Math.cos(a) * (r * 1.12), hy + Math.sin(a) * (r * 1.12), pHi);
  }
  buf.circle(hx, hy, r * 0.56, l.shade([76, 42, 20]));
  buf.circle(hx - 0.8, hy - 0.8, r * 0.34, l.shade([124, 72, 34]));
  buf.p(hx - 1.2, hy - 1.2, l.shade([186, 122, 56]));
}

function drawSunflowerPatch(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.7) * 1.8;
  buf.ellipse(32, 59.5, 22, 3.2, l.shade([44, 114, 48]), 0.88);
  drawSingleSunflower(buf, 17, 59, 31, 7.6, sway * 0.85, l);
  drawSingleSunflower(buf, 47, 59, 27, 6.8, -sway * 0.75, l);
  drawSingleSunflower(buf, 32, 60, 41, 9.8, sway, l);
  // Grass blades framing stems
  for (const gx of [10, 23, 39, 54]) {
    buf.line(gx, 60, gx + sway * 0.8, 50 + (gx % 5), l.shade([74, 168, 66]), 1.2);
  }
}

function drawRoseBush(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.3) * 0.6;
  const deep = l.shade([18, 68, 36]);
  const mid = l.shade([44, 126, 56]);
  const lit = l.shade([88, 178, 76], 0.85);
  const rim = l.rim([134, 212, 98]);

  // Lush rounded hedge mound
  buf.puff(18, 43, 13, 12, deep, mid, lit, rim, l.sunDir, true, 51);
  buf.puff(46, 43, 13, 12, deep, mid, lit, rim, l.sunDir, true, 52);
  buf.puff(32, 33, 17, 14, deep, mid, lit, rim, l.sunDir, true, 53);
  buf.puff(32, 48, 22, 10, deep, mid, mid, lit, l.sunDir, false, 54);

  const roses = [
    { x: 20, y: 36, r: 5.0, pink: false },
    { x: 32, y: 27, r: 5.8, pink: true },
    { x: 44, y: 35, r: 4.8, pink: false },
    { x: 27, y: 45, r: 4.8, pink: true },
    { x: 39, y: 46, r: 4.5, pink: false },
    { x: 14, y: 48, r: 3.8, pink: true },
    { x: 50, y: 47, r: 3.8, pink: true },
  ];

  for (const rs of roses) {
    const rx = rs.x + sway;
    const ry = rs.y;
    const cDark = l.shade(rs.pink ? [168, 44, 96] : [126, 18, 38], 0.82);
    const cMid = l.shade(rs.pink ? [238, 104, 152] : [214, 42, 66], 0.72);
    const cHi = l.rim(rs.pink ? [255, 198, 222] : [255, 124, 138]);
    buf.circle(rx, ry, rs.r, cDark);
    buf.circle(rx - 0.8, ry - 0.8, rs.r * 0.7, cMid);
    buf.circle(rx - 1.2, ry - 1.2, rs.r * 0.36, cHi);
  }
  // Tiny ivory buds
  buf.p(23, 25, [255, 246, 240]);
  buf.p(41, 24, [255, 246, 240]);
}

function drawTulipRow(buf: StampBuf, l: StampLight, t: number): void {
  const sway = Math.sin(t * 1.8) * 1.4;
  buf.ellipse(32, 60, 26, 3, l.shade([52, 118, 52]), 0.88);
  const specs = [
    { x: 11, h: 27, m: [248, 86, 108] as RGB, hi: [255, 178, 192] as RGB },
    { x: 21, h: 35, m: [255, 188, 46] as RGB, hi: [255, 238, 146] as RGB },
    { x: 32, h: 39, m: [192, 92, 238] as RGB, hi: [238, 178, 255] as RGB },
    { x: 43, h: 33, m: [255, 116, 168] as RGB, hi: [255, 206, 226] as RGB },
    { x: 53, h: 26, m: [255, 134, 62] as RGB, hi: [255, 212, 148] as RGB },
  ];

  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const sw = sway * (0.7 + (i % 3) * 0.2);
    const hx = sp.x + sw;
    const hy = 59 - sp.h;
    buf.line(sp.x, 59, hx, hy + 4, l.shade([46, 136, 62]), 1.6);
    // Tall swept leaf blades
    buf.line(sp.x, 59, sp.x - 4 + sw * 0.4, 59 - sp.h * 0.55, l.shade([68, 166, 78]), 2.0);
    buf.line(sp.x, 59, sp.x + 3.5 + sw * 0.4, 59 - sp.h * 0.45, l.shade([36, 108, 52]), 1.6);

    const cMid = l.shade(sp.m, 0.72);
    const cHi = l.rim(sp.hi);
    // Classic 3-petal tulip cup
    buf.ellipse(hx - 2.6, hy, 2.7, 5.2, cMid);
    buf.ellipse(hx + 2.6, hy, 2.7, 5.2, cMid);
    buf.ellipse(hx, hy - 0.8, 3.0, 5.6, cHi);
    buf.p(hx - 2.6, hy - 5.2, cHi);
    buf.p(hx, hy - 6.2, cHi);
    buf.p(hx + 2.6, hy - 5.2, cHi);
  }
}

function drawLotusBloom(buf: StampBuf, l: StampLight, t: number): void {
  const bob = Math.sin(t * 1.5) * 0.8;
  // Soft water ripple rings underneath lily pads
  const ripW = 26 + Math.sin(t * 2.2) * 2.0;
  buf.ellipse(32, 48, ripW, 6.2, l.shade([88, 178, 224], 0.7), 0.35);
  buf.ellipse(32, 48, ripW - 5, 4.4, l.shade([174, 226, 250], 0.6), 0.42);

  // Notched emerald lily pads
  const padDark = l.shade([24, 98, 56]);
  const padMid = l.shade([48, 148, 72]);
  const padLit = l.shade([92, 194, 94], 0.85);
  buf.ellipse(22, 47 + bob * 0.5, 13, 5.5, padDark);
  buf.ellipse(22, 46 + bob * 0.5, 11.5, 4.6, padMid);
  buf.ellipse(43, 47 + bob * 0.5, 12, 5.0, padDark);
  buf.ellipse(43, 46 + bob * 0.5, 10.5, 4.1, padLit);
  // Crisp V-notches showing water
  buf.line(12, 47 + bob * 0.5, 18, 46 + bob * 0.5, [76, 158, 212], 1.6);
  buf.line(52, 46 + bob * 0.5, 47, 46 + bob * 0.5, [76, 158, 212], 1.6);

  // Layered sacred lotus petals
  const cy = 37 + bob;
  const cx = 32;
  const pDeep = l.shade([188, 62, 122], 0.75);
  const pMid = l.shade([246, 126, 178], 0.68);
  const pLit = l.rim([255, 206, 228]);
  const pCore: RGB = [255, 244, 248];

  // Outer wide petals
  buf.ellipse(cx - 11, cy + 3, 7, 4.2, pDeep);
  buf.ellipse(cx + 11, cy + 3, 7, 4.2, pDeep);
  buf.ellipse(cx - 8, cy + 1, 6.2, 5.2, pMid);
  buf.ellipse(cx + 8, cy + 1, 6.2, 5.2, pMid);
  // Middle upright petals
  buf.ellipse(cx - 5, cy - 3.5, 4.8, 7.6, pLit);
  buf.ellipse(cx + 5, cy - 3.5, 4.8, 7.6, pLit);
  buf.ellipse(cx, cy - 6.5, 5.0, 9.2, pCore);
  buf.ellipse(cx, cy - 3.5, 4.2, 7.0, pLit);
  // Golden stamen heart
  buf.ellipse(cx, cy + 2, 4.2, 2.8, [255, 214, 58]);
  buf.p(cx - 2, cy + 1, [255, 248, 168]);
  buf.p(cx + 2, cy + 1, [255, 248, 168]);
  buf.p(cx, cy, [255, 255, 210]);

  // Small closed side bud
  buf.ellipse(49, 39 + bob * 0.6, 3.0, 5.2, pMid);
  buf.ellipse(49, 37.5 + bob * 0.6, 2.0, 3.5, pLit);
}

function drawGlowMushrooms(buf: StampBuf, l: StampLight, t: number): void {
  const pulse = 0.72 + 0.28 * Math.sin(t * 2.4);
  const glowAmt = clamp(0.32 + l.glow * 0.68, 0, 1) * pulse;

  // Bioluminescent Bayer halos (dramatic at night!)
  buf.glowHalo(25, 31, 18, 16, [72, 252, 214], glowAmt * 0.62, 0.25);
  buf.glowHalo(44, 39, 13, 12, [156, 128, 255], glowAmt * 0.52, 0.2);

  // Mossy woodland soil mound
  buf.ellipse(32, 58, 22, 5.0, l.shade([36, 78, 48]));
  buf.ellipse(32, 56, 18, 3.6, l.shade([64, 136, 72]));

  const mush = [
    { x: 24, stemH: 25, w: 12.5, h: 7.5, cap: [46, 232, 206] as RGB, hi: [176, 255, 242] as RGB, deep: [22, 118, 126] as RGB },
    { x: 43, stemH: 18, w: 9.5, h: 6.2, cap: [148, 112, 255] as RGB, hi: [224, 206, 255] as RGB, deep: [72, 48, 148] as RGB },
    { x: 13, stemH: 12, w: 6.2, h: 4.5, cap: [68, 248, 178] as RGB, hi: [198, 255, 228] as RGB, deep: [28, 124, 98] as RGB },
    { x: 52, stemH: 10, w: 5.5, h: 4.0, cap: [92, 224, 255] as RGB, hi: [210, 246, 255] as RGB, deep: [36, 108, 142] as RGB },
  ];

  for (const m of mush) {
    const baseY = 56;
    const topY = baseY - m.stemH;
    // Cream stem lit slightly by cap glow
    const stemCol = mixRgb(l.shade([216, 224, 212]), m.hi, 0.25 + glowAmt * 0.28);
    buf.rect(m.x - 2.1, topY, 4.2, m.stemH, stemCol);
    buf.rect(m.x - 2.1, topY, 1.4, m.stemH, l.shade([148, 162, 154]));

    // Rounded glowing cap + gill underside
    buf.ellipse(m.x, topY + 2, m.w * 0.85, 2.4, m.deep);
    const capCol = mixRgb(l.shade(m.cap, 0.4), m.cap, 0.55 + glowAmt * 0.45);
    buf.ellipse(m.x, topY - 1, m.w, m.h, capCol);
    buf.ellipse(m.x - m.w * 0.2, topY - m.h * 0.3, m.w * 0.55, m.h * 0.45, mixRgb(m.hi, [255, 255, 255], glowAmt * 0.3));
    // Luminous spots on cap
    buf.circle(m.x - m.w * 0.42, topY - 0.5, 1.2, [255, 255, 255], 0.92);
    buf.circle(m.x + m.w * 0.28, topY - 2.4, 1.4, [255, 255, 255], 0.92);
    buf.p(m.x + m.w * 0.48, topY + 0.5, m.hi);
  }

  // Rising luminous spore motes
  for (let i = 0; i < 6; i++) {
    const cyc = (t * 0.36 + i * 0.17) % 1;
    const sx = 14 + i * 7 + Math.sin(t * 2 + i * 1.6) * 2.5;
    const sy = 36 - cyc * 24;
    buf.p(sx, sy, i % 2 === 0 ? [126, 255, 224] : [206, 178, 255], (1 - cyc) * (0.4 + glowAmt * 0.6));
  }
}

function drawWildGrass(buf: StampBuf, l: StampLight, t: number): void {
  buf.ellipse(32, 60, 22, 2.8, l.shade([36, 88, 42]), 0.72);
  const blades = [
    { x: 13, h: 19, lean: -7 },
    { x: 17, h: 27, lean: -5 },
    { x: 22, h: 33, lean: -3 },
    { x: 27, h: 24, lean: -1 },
    { x: 31, h: 38, lean: 1 },
    { x: 35, h: 28, lean: 2 },
    { x: 40, h: 34, lean: 4 },
    { x: 45, h: 26, lean: 6 },
    { x: 50, h: 20, lean: 8 },
    { x: 25, h: 18, lean: -4 },
    { x: 38, h: 19, lean: 5 },
  ];
  const dark = l.shade([28, 96, 46]);
  const mid = l.shade([68, 164, 68]);
  const lit = l.rim(l.shade([144, 218, 96], 0.85));

  for (let i = 0; i < blades.length; i++) {
    const b = blades[i];
    const sw = Math.sin(t * 2.1 + i * 0.55) * 2.6;
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const vx = b.x + (b.lean + sw) * f * f;
      const vy = 60 - b.h * f;
      const col = f < 0.35 ? dark : f < 0.72 ? mid : lit;
      buf.p(vx, vy, col);
      if (f < 0.5) buf.p(vx + 0.8, vy, i % 2 === 0 ? mid : dark);
    }
  }
  // Tiny scattered meadow wildflowers
  const blooms = [
    { x: 19, y: 40, c: [255, 255, 245] as RGB },
    { x: 32, y: 27, c: [255, 224, 64] as RGB },
    { x: 44, y: 39, c: [178, 198, 255] as RGB },
    { x: 26, y: 46, c: [255, 164, 198] as RGB },
  ];
  for (const bl of blooms) {
    const sw = Math.sin(t * 2.1 + bl.x * 0.2) * 1.4;
    buf.circle(bl.x + sw, bl.y, 1.9, l.shade(bl.c, 0.65));
    buf.p(bl.x + sw, bl.y, [255, 206, 48]);
  }
}

function drawAlpineCabin(buf: StampBuf, l: StampLight, t: number): void {
  const glow = l.glow;

  // Stone chimney puffing animated drifting smoke
  buf.rect(40, 14, 6, 15, l.shade([114, 112, 122]));
  buf.rect(39, 13, 8, 2.5, l.shade([148, 146, 154]));
  for (let p = 0; p < 4; p++) {
    const cyc = (t * 0.45 + p * 0.25) % 1;
    const sx = 43 + cyc * 9 + Math.sin(cyc * 5 + t) * 1.5;
    const sy = 11 - cyc * 9;
    buf.ellipse(sx, sy, 2.1 + cyc * 2.6, 1.6 + cyc * 1.8, l.shade([232, 238, 248], 0.5), (1 - cyc) * 0.72);
  }

  // Ground snow/grass yard foundation
  buf.ellipse(32, 59, 25, 3.6, l.shade([66, 118, 62]), 0.85);
  buf.rect(12, 55, 40, 4, l.shade([98, 96, 108]));

  // Warm timber walls with horizontal log grooves
  const wLit = l.shade([174, 118, 72]);
  const wMid = l.shade([138, 88, 52]);
  const wDark = l.shade([92, 56, 34]);
  buf.rect(14, 33, 36, 22, wMid);
  buf.rect(14, 33, 22, 22, wLit);
  buf.rect(46, 33, 4, 22, wDark);
  for (let ly = 36; ly < 55; ly += 4) {
    buf.line(14, ly, 50, ly, wDark, 0.8);
  }

  // Steep pitched A-frame shingle roof
  const rLit = l.shade([168, 62, 54]);
  const rDark = l.shade([108, 36, 34]);
  const rTrim = l.rim(l.shade([216, 186, 148]));
  for (let dy = 0; dy <= 20; dy++) {
    const hw = 4 + dy * 1.15;
    const vy = 15 + dy;
    buf.line(32 - hw, vy, 32, vy, dy % 4 === 0 ? rDark : rLit, 1.2);
    buf.line(32, vy, 32 + hw, vy, dy % 4 === 0 ? [78, 24, 24] : rDark, 1.2);
  }
  // Timber bargeboard roof trim
  buf.line(32, 15, 9, 35, rTrim, 1.6);
  buf.line(32, 15, 55, 35, l.shade([148, 122, 92]), 1.6);
  buf.circle(32, 15, 1.8, rTrim);

  // Wooden door & porch step
  buf.rect(20, 42, 9, 13, l.shade([78, 46, 28]));
  buf.rect(21, 43, 7, 12, l.shade([112, 68, 40]));
  buf.p(26.5, 49, [238, 198, 92]);
  buf.rect(19, 55, 11, 2, l.shade([132, 128, 138]));

  // Cozy windows (automatically glow blazing amber at dusk/night!)
  const winGlowCol = mixRgb(l.shade([78, 116, 154]), [255, 198, 66], glow);
  const winCore = mixRgb(winGlowCol, [255, 252, 206], glow * 0.95);
  const wins = [
    { x: 34, y: 40, w: 9, h: 8 },
    { x: 28, y: 24, w: 8, h: 6 },
  ];
  if (glow > 0.08) {
    buf.glowHalo(38.5, 44, 18, 15, [255, 186, 58], glow * 0.85, 0.3);
    buf.glowHalo(32, 27, 13, 11, [255, 198, 78], glow * 0.72, 0.25);
  }
  for (const w of wins) {
    buf.rect(w.x - 1, w.y - 1, w.w + 2, w.h + 2, l.shade([58, 36, 24]));
    buf.rect(w.x, w.y, w.w, w.h, winGlowCol);
    buf.rect(w.x + 1, w.y + 1, w.w - 2, w.h - 2, winCore);
    buf.line(w.x + w.w / 2, w.y, w.x + w.w / 2, w.y + w.h - 1, l.shade([58, 36, 24]), 0.9);
    buf.line(w.x, w.y + w.h / 2, w.x + w.w - 1, w.y + w.h / 2, l.shade([58, 36, 24]), 0.9);
  }
  // Tiny window flowerbox
  buf.rect(33, 48, 11, 2.5, l.shade([86, 56, 36]));
  buf.p(35, 47, [248, 104, 132]);
  buf.p(38, 47, [255, 224, 72]);
  buf.p(41, 47, [248, 104, 132]);
}

function drawPagodaTierRoof(
  buf: StampBuf,
  cy: number,
  halfW: number,
  h: number,
  l: StampLight,
): void {
  const tileLit = l.shade([78, 86, 112]);
  const tileDark = l.shade([42, 48, 68]);
  const eaveGold = l.rim(l.shade([214, 168, 76]));
  for (let dy = 0; dy <= h; dy++) {
    const f = dy / h;
    const hw = halfW * (0.52 + Math.pow(f, 0.85) * 0.48);
    const vy = cy + dy;
    buf.line(32 - hw, vy, 32, vy, dy % 2 === 0 ? tileLit : tileDark, 1.1);
    buf.line(32, vy, 32 + hw, vy, tileDark, 1.1);
  }
  // Classic upturned flying pagoda corner tips
  buf.line(32 - halfW, cy + h, 32 - halfW - 3.5, cy + h - 2.6, tileLit, 1.6);
  buf.line(32 + halfW, cy + h, 32 + halfW + 3.5, cy + h - 2.6, tileDark, 1.6);
  buf.p(32 - halfW - 3.5, cy + h - 3, eaveGold);
  buf.p(32 + halfW + 3.5, cy + h - 3, eaveGold);
}

function drawSakuraPagoda(buf: StampBuf, l: StampLight, _t: number): void {
  const glow = l.glow;
  const verm = l.shade([196, 54, 48]);
  const vermDark = l.shade([132, 34, 34]);
  const plaster = l.shade([242, 232, 218]);
  const gold = l.rim([248, 206, 86]);

  // Ground stone plinth
  buf.rect(11, 56, 42, 4, l.shade([124, 122, 132]));
  buf.rect(14, 54, 36, 2.5, l.shade([158, 156, 164]));

  // Golden spire finial (sōrin)
  buf.line(32, 4, 32, 14, gold, 1.6);
  buf.p(32, 3.5, [255, 248, 186]);
  buf.line(30, 8, 34, 8, gold, 0.9);
  buf.line(30, 10.5, 34, 10.5, gold, 0.9);

  // Night glowing halos behind shoji tiers
  if (glow > 0.08) {
    buf.glowHalo(32, 49, 20, 13, [255, 184, 58], glow * 0.82, 0.28);
    buf.glowHalo(32, 34, 15, 10, [255, 194, 72], glow * 0.72, 0.24);
    buf.glowHalo(32, 21, 11, 7, [255, 206, 86], glow * 0.62, 0.2);
  }

  const shoji = mixRgb(plaster, [255, 198, 76], glow * 0.95);

  // Tier 1 (base)
  buf.rect(17, 44, 30, 10, shoji);
  buf.rect(16, 44, 2.4, 10, verm);
  buf.rect(45.6, 44, 2.4, 10, vermDark);
  buf.rect(28, 46, 8, 8, glow > 0.1 ? [255, 246, 174] : l.shade([86, 52, 38]));
  buf.rect(16, 52, 32, 1.8, vermDark);

  // Tier 2 (middle)
  buf.rect(20, 31, 24, 8, shoji);
  buf.rect(19, 31, 2, 8, verm);
  buf.rect(43, 31, 2, 8, vermDark);
  buf.rect(26, 33, 4, 4, glow > 0.1 ? [255, 246, 178] : vermDark);
  buf.rect(34, 33, 4, 4, glow > 0.1 ? [255, 246, 178] : vermDark);

  // Tier 3 (top)
  buf.rect(24, 19, 16, 6.5, shoji);
  buf.rect(23, 19, 1.8, 6.5, verm);
  buf.rect(41.2, 19, 1.8, 6.5, vermDark);
  buf.rect(29, 20.5, 6, 4, glow > 0.1 ? [255, 248, 186] : vermDark);

  // Sweeping stacked pagoda roofs
  drawPagodaTierRoof(buf, 38, 21.5, 6.5, l);
  drawPagodaTierRoof(buf, 25, 17.5, 6.0, l);
  drawPagodaTierRoof(buf, 13, 13.5, 6.0, l);
  // Hanging warm eave lanterns when dusk/night
  const lanCol: RGB = glow > 0.15 ? [255, 212, 92] : verm;
  buf.circle(12.5, 46, 1.5, lanCol);
  buf.circle(51.5, 46, 1.5, lanCol);
  buf.circle(16.5, 32.5, 1.3, lanCol);
  buf.circle(47.5, 32.5, 1.3, lanCol);
}

function drawArchedBridge(buf: StampBuf, l: StampLight, t: number): void {
  const verm = l.shade([196, 52, 48]);
  const vermDark = l.shade([124, 32, 32]);
  const wood = l.shade([154, 108, 68]);
  const stone = l.shade([132, 136, 146]);
  const gold = l.rim([246, 204, 82]);

  // Rippling water beneath bridge
  buf.ellipse(32, 54, 28, 4.8, l.shade([48, 126, 186], 0.78), 0.78);
  const sh1 = Math.sin(t * 2.5) * 3;
  buf.line(18 + sh1, 53, 30 + sh1, 53, l.shade([168, 224, 252], 0.6), 1.1);
  buf.line(34 - sh1, 56, 48 - sh1, 56, l.shade([148, 212, 246], 0.6), 1.1);

  // Stone bank abutments
  buf.rect(4, 46, 9, 10, stone);
  buf.rect(51, 46, 9, 10, l.shade([98, 102, 112]));

  // Arched deck and red side rails
  for (let vx = 8; vx <= 56; vx++) {
    const f = (vx - 8) / 48;
    const arch = Math.sin(f * Math.PI);
    const deckY = 47 - arch * 14.5;
    // Lower dark wooden arch beam
    buf.rect(vx, deckY + 2, 1.3, 4.2, vermDark);
    // Warm wooden walkway plank
    buf.rect(vx, deckY, 1.3, 2.2, wood);
    // Top curved handrail
    buf.rect(vx, deckY - 8, 1.3, 1.8, verm);
    // Mid rail bar
    buf.rect(vx, deckY - 4, 1.3, 1.0, vermDark);
    // Baluster posts every 8px with golden finial caps
    if (vx % 8 === 0) {
      buf.rect(vx - 0.8, deckY - 9.2, 2.2, 9.5, verm);
      buf.circle(vx + 0.3, deckY - 9.8, 1.35, gold);
    }
  }
}

function drawCoastalLighthouse(buf: StampBuf, l: StampLight, t: number): void {
  const glow = l.glow;
  const rockDark = l.shade([58, 68, 86]);
  const rockMid = l.shade([92, 102, 118]);

  // Sweeping Bayer-dithered beacon beam (rotates smoothly right <-> left with angle & reach!)
  const beamStrength = clamp(0.32 + glow * 0.68, 0, 1);
  const sweepPhase = Math.sin(t * 1.15 + 0.35);
  const sign = sweepPhase >= 0 ? 1 : -1;
  const beamLen = 19 + Math.abs(sweepPhase) * 12;
  const beamTilt = Math.cos(t * 1.15 + 0.35) * 0.08;
  for (let d = 2; d < beamLen; d++) {
    const bx = 32 + sign * d;
    const byCenter = 15 + d * beamTilt;
    const spread = 1.8 + d * 0.34;
    const falloff = Math.pow(1 - d / beamLen, 0.85) * beamStrength;
    const y0 = Math.floor((byCenter - spread) * buf.s);
    const y1 = Math.ceil((byCenter + spread) * buf.s);
    const px = Math.round(bx * buf.s);
    for (let py = y0; py <= y1; py++) {
      const dist = Math.abs((py + 0.5) / buf.s - byCenter) / spread;
      const p = (1 - dist * dist) * falloff * 1.05;
      if (p > bayerAt(px, py)) {
        buf.blend(px, py, [255, 236, 146], clamp(p * 0.88, 0, 0.86));
      }
    }
  }
  buf.glowHalo(32, 15, 14, 14, [255, 226, 112], beamStrength * 0.9, 0.3);

  // Rocky sea bluff base
  buf.ellipse(32, 57, 22, 5.8, rockDark);
  buf.ellipse(29, 54, 15, 4.5, rockMid);
  buf.ellipse(38, 55, 10, 3.6, rockDark);

  // Tapered red-and-white lighthouse tower
  const white = l.shade([242, 238, 232]);
  const whiteSh = l.shade([188, 188, 198]);
  const red = l.shade([206, 54, 48]);
  const redSh = l.shade([142, 34, 34]);
  for (let vy = 19; vy <= 53; vy++) {
    const f = (vy - 19) / 34;
    const hw = lerp(5.2, 9.2, f);
    const band = Math.floor(f * 5) % 2 === 1;
    const cLit = band ? red : white;
    const cSh = band ? redSh : whiteSh;
    const x0 = Math.floor((32 - hw) * buf.s);
    const x1 = Math.ceil((32 + hw) * buf.s);
    const py = Math.round(vy * buf.s);
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      buf.set(px, py, vx > 33.5 ? cSh : cLit, 255);
    }
  }

  // Tiny warm glowing tower door & porthole
  buf.rect(29, 46, 6, 7, l.shade([68, 44, 32]));
  buf.circle(32, 34, 2.0, glow > 0.15 ? [255, 224, 118] : l.shade([68, 92, 128]));

  // Iron gallery railing & lantern room
  buf.rect(25, 18.5, 14, 2, l.shade([44, 52, 66]));
  buf.rect(27.5, 12, 9, 6.5, [255, 244, 178]);
  buf.rect(29, 13, 6, 4.5, [255, 255, 232]);
  buf.line(27.5, 12, 27.5, 18.5, [42, 48, 62], 1);
  buf.line(36.5, 12, 36.5, 18.5, [42, 48, 62], 1);
  // Dome roof & lightning rod
  buf.ellipse(32, 11.5, 6.2, 3.8, red);
  buf.line(32, 4, 32, 8.5, [196, 206, 224], 1.1);
  buf.p(32, 3.8, [255, 248, 198]);
}

function drawStoneLantern(buf: StampBuf, l: StampLight, t: number): void {
  const flicker = 0.85 + 0.15 * Math.sin(t * 7.5 + Math.sin(t * 13.0));
  const glow = l.glow * flicker;

  // Warm ambient golden glow at night
  if (glow > 0.08) {
    buf.glowHalo(32, 28, 25, 22, [255, 184, 52], glow * 0.88, 0.28);
  }

  const sLit = l.shade([186, 190, 198]);
  const sMid = l.shade([142, 146, 156]);
  const sDark = l.shade([92, 96, 108]);
  const moss = l.shade([76, 148, 66]);

  // Stepped base (kiso)
  buf.rect(19, 55, 26, 4, sDark);
  buf.rect(21, 52, 22, 3, sMid);
  // Carved pedestal pillar (sao)
  buf.rect(28, 36, 8, 16, sMid);
  buf.rect(28, 36, 3.5, 16, sLit);
  buf.rect(34, 36, 2, 16, sDark);
  // Firebox base tray (chūdai)
  buf.rect(22, 33, 20, 3.2, sDark);
  buf.rect(23, 32, 18, 1.8, mixRgb(sLit, [255, 198, 92], glow * 0.35));

  // Firebox chamber (hibukuro)
  buf.rect(23, 23.5, 18, 9, sDark);
  const flameCol = mixRgb(l.shade([68, 72, 82]), [255, 194, 58], glow);
  buf.rect(25.5, 24.5, 13, 7.5, flameCol);
  if (glow > 0.12) {
    buf.ellipse(32, 28.5, 4.5, 3.6, [255, 242, 152], clamp(glow * 1.1, 0, 1));
    buf.circle(32, 27.8, 2.0, [255, 255, 232], clamp(glow * 1.1, 0, 1));
  }
  // Outer carved corner mullions leaving luminous flame wide open
  buf.line(26.5, 24, 26.5, 32.5, sDark, 0.8);
  buf.line(37.5, 24, 37.5, 32.5, sDark, 0.8);

  // Wide sweeping eaves roof (kasa) with upturned corners
  for (let dy = 0; dy <= 7; dy++) {
    const hw = 6 + dy * 1.9;
    buf.line(32 - hw, 17 + dy, 32, 17 + dy, dy < 3 ? sLit : sMid, 1.1);
    buf.line(32, 17 + dy, 32 + hw, 17 + dy, sDark, 1.1);
  }
  buf.p(13, 23, sLit);
  buf.p(51, 23, sDark);
  // Lotus jewel finial (hōju)
  buf.circle(32, 14.5, 2.8, sLit);
  buf.p(32, 11, sLit);
  // Soft green moss flecks on roof & base
  buf.p(23, 19, moss);
  buf.p(25, 20, moss);
  buf.p(41, 53, moss);
  buf.p(22, 56, moss);
}

function drawDockRowboat(buf: StampBuf, l: StampLight, t: number): void {
  const bob = Math.sin(t * 2.0) * 1.4;
  const glow = l.glow;

  // Shimmering water base
  buf.ellipse(32, 54, 28, 5.2, l.shade([38, 108, 168], 0.8), 0.82);
  const wShift = Math.sin(t * 2.8) * 2.2;
  buf.line(18 + wShift, 55, 32 + wShift, 55, l.shade([148, 214, 248], 0.65), 1.0);
  buf.line(38 - wShift, 52, 52 - wShift, 52, l.shade([174, 226, 255], 0.65), 1.0);

  // Wooden pier dock on left
  const woodLit = l.shade([168, 118, 76]);
  const woodDark = l.shade([98, 64, 38]);
  buf.rect(4, 39, 25, 3.2, woodLit);
  buf.rect(4, 42, 25, 2.4, woodDark);
  for (let px = 8; px <= 25; px += 8) {
    buf.rect(px, 43, 3, 12, woodDark);
  }
  // Tiny dock lantern post glowing warmly at night
  buf.rect(25, 26, 2.4, 14, l.shade([54, 38, 28]));
  if (glow > 0.08) {
    buf.glowHalo(26.2, 24, 15, 15, [255, 196, 68], glow * 0.85, 0.25);
    // Warm golden reflection shimmer on the water directly underneath
    buf.ellipse(26.2, 53.5, 7, 2.2, [255, 198, 78], glow * 0.45);
  }
  buf.rect(24.5, 22.5, 3.6, 3.6, glow > 0.12 ? [255, 242, 168] : l.shade([146, 152, 168]));
  buf.rect(23.8, 21.5, 5.0, 1.4, l.shade([44, 34, 28]));

  // Curved bobbing wooden rowboat
  const by = 45 + bob;
  const hLit = l.shade([172, 108, 64]);
  const hMid = l.shade([128, 74, 42]);
  const hDark = l.shade([82, 46, 26]);
  buf.rect(31, by, 26, 2.6, hLit);
  buf.rect(33, by + 2.5, 22, 2.6, hMid);
  buf.rect(36, by + 5, 16, 2.2, hDark);
  // Upturned bow & stern
  buf.rect(29, by - 1.4, 3, 2.8, hLit);
  buf.rect(56, by - 1.6, 3, 2.8, hMid);
  // Bench seat + wooden oar resting diagonally
  buf.rect(40, by - 1.2, 7.5, 2.0, l.shade([206, 156, 104]));
  buf.line(37, by - 0.5, 52, by - 3.8, l.shade([216, 182, 126]), 1.1);
  // Mooring rope to pier
  buf.line(27.5, 39.5, 31, by - 0.5, l.shade([208, 188, 152]), 0.9);
}

function drawSnowMountain(buf: StampBuf, l: StampLight, _t: number): void {
  const snowLit = l.rim(l.shade([250, 253, 255], 0.45));
  const snowMid = l.shade([196, 216, 244], 0.58);
  const rockLit = l.shade([128, 138, 166]);
  const rockDark = l.shade([52, 66, 98]);

  const peaks = [
    { cx: 18, top: 24, base: 58, halfW: 16, snow: 0.3 },
    { cx: 36, top: 9, base: 58, halfW: 26, snow: 0.38 },
  ];

  for (const pk of peaks) {
    for (let py = Math.floor(pk.top * buf.s); py <= Math.ceil(pk.base * buf.s); py++) {
      const vy = (py + 0.5) / buf.s;
      const f = clamp((vy - pk.top) / (pk.base - pk.top), 0, 1);
      const spread = Math.pow(f, 0.92) * pk.halfW;
      const leftEdge = pk.cx - spread - Math.sin(f * 11) * 1.1;
      const rightEdge = pk.cx + spread + Math.cos(f * 9) * 1.1;
      const ridgeX = pk.cx + Math.sin(f * 5.2) * 2.6;
      const x0 = Math.max(0, Math.floor(leftEdge * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil(rightEdge * buf.s));

      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const isLeft = vx < ridgeX;
        const lit = l.sunDir >= 0 ? !isLeft : isLeft;
        const snowLine = pk.snow + Math.sin(vx * 0.42) * 0.09;
        let col: RGB;
        if (f < snowLine) {
          col = lit ? snowLit : snowMid;
          if (f > snowLine - 0.1) {
            col = ditherPick(col, lit ? rockLit : rockDark, (f - (snowLine - 0.1)) / 0.1, px, py);
          }
        } else {
          col = lit ? ditherPick(rockLit, rockDark, f * 0.38, px, py) : rockDark;
        }
        buf.set(px, py, col, f > 0.88 ? Math.round(clamp(1 - (f - 0.88) / 0.25, 0.45, 1) * 255) : 255);
      }
    }
  }
}

function drawMistyPeak(buf: StampBuf, l: StampLight, t: number): void {
  const peaks = [
    { cx: 19, top: 20, w: 16, lit: l.shade([118, 154, 184], 0.7), dark: l.shade([68, 98, 132], 0.76) },
    { cx: 42, top: 10, w: 19, lit: l.shade([72, 138, 108], 0.72), dark: l.shade([34, 78, 72], 0.8) },
  ];

  for (const pk of peaks) {
    for (let vy = pk.top; vy <= 58; vy++) {
      const f = (vy - pk.top) / (58 - pk.top);
      const hw = pk.w * Math.pow(f, 0.65) + Math.sin(f * 10) * 1.2;
      const x0 = Math.max(0, Math.floor((pk.cx - hw) * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil((pk.cx + hw) * buf.s));
      const py = Math.round(vy * buf.s);
      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const onLit = vx < pk.cx + Math.sin(f * 4.5) * 1.6;
        let col = onLit ? pk.lit : pk.dark;
        // Organic horizontal moss/limestone strata bands
        if (Math.sin(vy * 0.45 + vx * 0.15) > 0.55) {
          col = ditherPick(col, onLit ? l.rim(pk.lit) : pk.lit, 0.35, px, py);
        }
        buf.set(px, py, col, 255);
      }
    }
  }

  // Animated drifting Bayer-dithered mist ribbons wrapping the mountain waist
  const drift = Math.sin(t * 0.9) * 3.0;
  buf.glowHalo(23 + drift, 42, 22, 5.8, l.rim([240, 248, 255]), 0.9, 0.4);
  buf.glowHalo(40 - drift * 0.8, 35, 20, 5.0, l.rim([230, 242, 255]), 0.84, 0.36);
  buf.glowHalo(32 + drift * 0.6, 53, 28, 5.4, l.rim([248, 252, 255]), 0.9, 0.38);
}

function drawMossyArch(buf: StampBuf, l: StampLight, _t: number): void {
  const sLit = l.shade([174, 178, 176]);
  const sMid = l.shade([124, 128, 132]);
  const sDark = l.shade([76, 82, 92]);
  const moss = l.shade([72, 152, 68]);
  const mossHi = l.rim(l.shade([126, 204, 88], 0.85));

  // Ground fern base
  buf.ellipse(32, 59, 24, 3.2, l.shade([46, 102, 52]), 0.88);
  // Left & right stone pillars
  for (const px of [12, 42]) {
    buf.rect(px, 26, 10, 32, sMid);
    buf.rect(px, 26, 3.5, 32, sLit);
    buf.rect(px + 7.5, 26, 2.5, 32, sDark);
    for (let y = 32; y < 56; y += 7) buf.line(px, y, px + 9.5, y, sDark, 0.9);
  }
  // Curved stone arch lintel
  for (let i = 0; i <= 36; i++) {
    const a = Math.PI + (i / 36) * Math.PI;
    const vx = 32 + Math.cos(a) * 19.5;
    const vy = 26 + Math.sin(a) * 14.5;
    buf.circle(vx, vy, 5.2, i % 4 === 0 ? sDark : sMid);
    if (vy < 18) buf.circle(vx - 0.6, vy - 1.2, 3.0, sLit);
  }
  // Lush draped moss & hanging vines
  buf.ellipse(22, 15, 7, 2.8, moss);
  buf.ellipse(41, 16, 6, 2.5, moss);
  buf.ellipse(32, 10.5, 9, 2.5, mossHi);
  buf.line(18, 18, 18, 30, moss, 1.4);
  buf.line(23, 16, 23, 25, mossHi, 1.1);
  buf.line(45, 19, 45, 29, moss, 1.3);
  buf.line(39, 17, 39, 23, mossHi, 1.0);
  // Glowing tiny lichen specks at night
  if (l.glow > 0.15) {
    buf.p(17, 30, [134, 255, 198], l.glow);
    buf.p(44, 29, [134, 255, 198], l.glow);
    buf.p(31, 12, [168, 255, 214], l.glow * 0.9);
  }
}

function drawWaterfallRock(buf: StampBuf, l: StampLight, t: number): void {
  const rDark = l.shade([54, 64, 84]);
  const rMid = l.shade([96, 106, 126]);
  const rLit = l.shade([140, 152, 172]);
  const moss = l.shade([64, 152, 68]);
  const mossLit = l.rim(l.shade([124, 206, 92], 0.85));

  // Sculpted tapered organic cliff massif
  for (let vy = 15; vy <= 55; vy++) {
    const f = (vy - 15) / 40;
    const hw = 18 + f * 9 + Math.sin(f * 10) * 1.4;
    const x0 = Math.max(0, Math.floor((32 - hw) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((32 + hw) * buf.s));
    const py = Math.round(vy * buf.s);
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - 32) / hw;
      let col = nx < -0.35 ? rLit : nx < 0.2 ? rMid : rDark;
      if (Math.sin(vy * 0.65 + vx * 0.3) > 0.65) {
        col = ditherPick(col, rDark, 0.45, px, py);
      }
      buf.set(px, py, col, 255);
    }
  }
  // Lush mossy plateau crown with rounded tufts
  buf.ellipse(20, 15, 11, 4.5, moss);
  buf.ellipse(44, 15.5, 11, 4.2, moss);
  buf.ellipse(32, 14, 17, 4.8, mossLit);
  buf.ellipse(18, 13.5, 8, 3.0, mossLit);
  // Draped side moss vines
  buf.line(17, 18, 16, 29, moss, 1.5);
  buf.line(46, 18, 47, 27, moss, 1.4);

  // Animated 60fps cascading waterfall stream
  const wDeep = l.shade([34, 134, 202], 0.68);
  const wMid = l.shade([88, 202, 248], 0.62);
  const wFoam: RGB = [242, 252, 255];

  for (let py = Math.floor(15 * buf.s); py <= Math.ceil(54 * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const x0 = Math.floor(24 * buf.s);
    const x1 = Math.ceil(40 * buf.s);
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const streak = Math.sin(vx * 1.4) + Math.cos(vy * 0.62 - t * 9.5);
      const col = streak > 0.95 ? wFoam : streak > 0.12 ? wMid : wDeep;
      buf.set(px, py, col, 255);
    }
  }
  // Top foaming lip
  buf.ellipse(32, 15.2, 8.8, 2.0, wFoam);

  // Churning plunge pool & splash mist clouds
  buf.ellipse(32, 56, 25, 5.2, wDeep, 0.94);
  const fPulse = Math.sin(t * 7.0) * 1.8;
  buf.ellipse(32, 54.5, 14 + fPulse * 0.5, 3.4, wFoam, 0.95);
  buf.ellipse(22, 53.5, 5.5, 2.6, wFoam, 0.8);
  buf.ellipse(42, 53.5, 5.5, 2.6, wFoam, 0.8);
  buf.sparkle(20, 49 - Math.abs(Math.sin(t * 6)) * 4, 2.2, wFoam, 0.9);
  buf.sparkle(44, 48 - Math.abs(Math.cos(t * 5.2)) * 4, 2.2, wFoam, 0.9);
}

function drawStonePath(buf: StampBuf, l: StampLight, _t: number): void {
  // Continuous lush curving meadow bed framing stepping stones
  buf.ellipse(32, 41, 25, 18, l.shade([52, 118, 54]), 0.88);
  buf.ellipse(32, 41, 20, 14.5, l.shade([82, 162, 68]), 0.9);
  buf.ellipse(32, 27, 13, 8, l.shade([96, 178, 78]), 0.85);

  const stones = [
    { x: 31, y: 21, rx: 6.2, ry: 3.0 },
    { x: 37, y: 29, rx: 7.6, ry: 3.4 },
    { x: 26, y: 38, rx: 9.0, ry: 3.9 },
    { x: 38, y: 46, rx: 10.2, ry: 4.3 },
    { x: 25, y: 54, rx: 11.8, ry: 4.6 },
  ];
  const sDark = l.shade([98, 100, 108]);
  const sMid = l.shade([156, 156, 160]);
  const sLit = l.rim(l.shade([206, 204, 198]));

  for (const st of stones) {
    buf.ellipse(st.x, st.y + 1.4, st.rx, st.ry, sDark);
    buf.ellipse(st.x, st.y, st.rx - 0.6, st.ry - 0.4, sMid);
    buf.ellipse(st.x - st.rx * 0.18, st.y - st.ry * 0.22, st.rx * 0.56, st.ry * 0.46, sLit);
  }
  // Tiny daisy accents beside stepping stones
  buf.circle(16, 35, 1.5, [255, 250, 232]);
  buf.p(16, 35, [255, 206, 52]);
  buf.circle(48, 39, 1.4, [255, 226, 98]);
  buf.circle(49, 51, 1.4, [255, 192, 214]);
  buf.circle(14, 48, 1.4, [255, 255, 240]);
}

function drawBirdFlock(buf: StampBuf, l: StampLight, t: number): void {
  const isNight = l.dayFactor < 0.35;
  const col: RGB = isNight ? [196, 216, 248] : [36, 48, 76];
  const bellyCol: RGB = isNight ? [238, 246, 255] : [132, 156, 196];
  const birds = [
    { x: 32, y: 24, s: 1.35, ph: 0 },
    { x: 19, y: 33, s: 1.12, ph: 1.1 },
    { x: 45, y: 31, s: 1.12, ph: 2.2 },
    { x: 11, y: 43, s: 0.92, ph: 3.1 },
    { x: 53, y: 41, s: 0.96, ph: 4.0 },
  ];

  for (const b of birds) {
    const bob = Math.sin(t * 4.5 + b.ph) * 2.0;
    const flap = Math.sin(t * 10.5 + b.ph) * 4.6 * b.s;
    const bx = b.x;
    const by = b.y + bob;
    const span = 6.8 * b.s;
    // Left & right swept flapping wings with pale underside accent
    buf.line(bx, by, bx - span, by - flap - 1.5, col, 2.2 * b.s);
    buf.line(bx, by, bx + span, by - flap - 1.5, col, 2.2 * b.s);
    buf.ellipse(bx, by, 2.6 * b.s, 1.5 * b.s, col);
    buf.p(bx, by + 0.9 * b.s, bellyCol);
    buf.p(bx + 1.8 * b.s, by - 0.5, bellyCol);
  }
}

function drawSingleButterfly(
  buf: StampBuf,
  cx: number,
  cy: number,
  t: number,
  phase: number,
  wingCol: RGB,
  accent: RGB,
  scale = 1,
): void {
  const open = 0.42 + 0.58 * Math.abs(Math.sin(t * 7.8 + phase));
  const w = 7.4 * open * scale;
  const rim = mixRgb(scaleRgb(wingCol, 0.28), [42, 26, 22], 0.45);
  // Upper & lower wings with delicate rim
  buf.ellipse(cx - w * 0.95, cy - 2.6 * scale, w * 1.02, 5.2 * scale, rim);
  buf.ellipse(cx + w * 0.95, cy - 2.6 * scale, w * 1.02, 5.2 * scale, rim);
  buf.ellipse(cx - w * 0.92, cy - 2.6 * scale, w * 0.84, 4.1 * scale, wingCol);
  buf.ellipse(cx + w * 0.92, cy - 2.6 * scale, w * 0.84, 4.1 * scale, wingCol);
  buf.ellipse(cx - w * 0.68, cy + 3.2 * scale, w * 0.72, 3.4 * scale, rim);
  buf.ellipse(cx + w * 0.68, cy + 3.2 * scale, w * 0.72, 3.4 * scale, rim);
  buf.ellipse(cx - w * 0.66, cy + 3.2 * scale, w * 0.56, 2.5 * scale, accent);
  buf.ellipse(cx + w * 0.66, cy + 3.2 * scale, w * 0.56, 2.5 * scale, accent);
  // Wing spots & shimmer highlight
  buf.p(cx - w * 1.15, cy - 3.6 * scale, [255, 255, 255]);
  buf.p(cx + w * 1.15, cy - 3.6 * scale, [255, 255, 255]);
  buf.p(cx - w * 0.75, cy - 1.5 * scale, [255, 255, 240], 0.75);
  buf.p(cx + w * 0.75, cy - 1.5 * scale, [255, 255, 240], 0.75);
  // Body & antennae
  buf.rect(cx - 0.8, cy - 4 * scale, 1.6, 8.2 * scale, [38, 28, 30]);
  buf.line(cx - 0.5, cy - 4 * scale, cx - 2.8 * scale, cy - 7.5 * scale, [48, 36, 40], 0.8);
  buf.line(cx + 0.5, cy - 4 * scale, cx + 2.8 * scale, cy - 7.5 * scale, [48, 36, 40], 0.8);
}

function drawButterflyDuo(buf: StampBuf, _l: StampLight, t: number): void {
  const x1 = 22 + Math.sin(t * 1.8) * 3.0;
  const y1 = 24 + Math.cos(t * 3.6) * 2.2;
  const x2 = 43 + Math.cos(t * 1.6 + 1) * 3.0;
  const y2 = 41 + Math.sin(t * 3.2 + 1) * 2.2;
  drawSingleButterfly(buf, x1, y1, t, 0, [255, 142, 34], [255, 214, 92], 1.25);
  drawSingleButterfly(buf, x2, y2, t, 2.1, [68, 198, 255], [174, 236, 255], 1.12);
}

function drawHoneyBee(buf: StampBuf, _l: StampLight, t: number): void {
  const bob = Math.sin(t * 5.2) * 2.6;
  const flap = Math.sin(t * 32) > 0 ? -1.4 : 1.4;
  const cx = 32;
  const cy = 34 + bob;

  // Translucent fluttering wings
  buf.ellipse(cx - 3.5, cy - 10 + flap, 7.2, 5.2, [238, 248, 255], 0.85);
  buf.ellipse(cx + 4.5, cy - 9.5 + flap, 6.2, 4.6, [224, 242, 255], 0.82);
  // Crisp dark outline around fuzzy golden body
  buf.ellipse(cx, cy, 13.5, 9.8, [34, 24, 20]);
  buf.ellipse(cx, cy, 11.8, 8.2, [255, 212, 52]);
  buf.ellipse(cx - 2, cy - 2.6, 8.5, 3.6, [255, 238, 128]);
  // Classic charcoal stripes
  buf.rect(cx - 2, cy - 8.2, 4.2, 16.4, [34, 24, 20]);
  buf.rect(cx + 5, cy - 6.8, 3.6, 13.6, [34, 24, 20]);
  // Cute face + rosy cheek + stinger
  buf.circle(cx - 8.5, cy - 1.5, 1.8, [22, 18, 22]);
  buf.p(cx - 9, cy - 2.2, [255, 255, 255]);
  buf.circle(cx - 6.5, cy + 2.5, 1.5, [255, 146, 152]);
  buf.line(cx + 12.5, cy, cx + 16.5, cy, [34, 24, 20], 1.4);
  // Antennae
  buf.line(cx - 10, cy - 6, cx - 14.5, cy - 11.5, [34, 24, 20], 1.2);
  buf.line(cx - 7, cy - 7, cx - 9.5, cy - 13, [34, 24, 20], 1.2);
  // Trailing pollen dust sparkles
  buf.p(cx + 20, cy + Math.sin(t * 6) * 3, [255, 232, 92], 0.85);
  buf.p(cx + 24, cy - 4 + Math.cos(t * 5) * 2.5, [255, 244, 156], 0.65);
}

function drawFireflyCluster(buf: StampBuf, l: StampLight, t: number): void {
  const boost = clamp(0.55 + l.glow * 0.45, 0.55, 1);
  const flies = [
    { bx: 18, by: 22, r: 9.5, sp: 1.5, ph: 0.2 },
    { bx: 44, by: 18, r: 8.5, sp: 1.8, ph: 1.4 },
    { bx: 31, by: 34, r: 10.5, sp: 1.3, ph: 2.3 },
    { bx: 15, by: 45, r: 7.5, sp: 2.0, ph: 3.1 },
    { bx: 48, by: 42, r: 8.8, sp: 1.6, ph: 4.0 },
    { bx: 26, by: 15, r: 6.8, sp: 2.2, ph: 5.1 },
    { bx: 38, by: 51, r: 7.2, sp: 1.7, ph: 0.9 },
    { bx: 52, by: 29, r: 6.5, sp: 1.9, ph: 2.8 },
    { bx: 23, by: 52, r: 6.2, sp: 2.1, ph: 4.6 },
  ];

  for (const f of flies) {
    const px = f.bx + Math.sin(t * f.sp + f.ph) * 3.8;
    const py = f.by + Math.cos(t * f.sp * 1.15 + f.ph) * 3.0;
    const pulse = 0.52 + 0.48 * Math.pow(Math.max(0, Math.sin(t * (2.2 + f.sp * 0.4) + f.ph * 2)), 1.5);
    const a = pulse * boost;
    buf.glowHalo(px, py, f.r, f.r, [255, 204, 58], a * 0.86, 0.25);
    buf.circle(px, py, 2.0, [255, 246, 148], clamp(a + 0.32, 0, 1));
    buf.p(px, py, [255, 255, 244], clamp(a + 0.36, 0, 1));
  }
}

function drawPondDuck(buf: StampBuf, l: StampLight, t: number): void {
  const bob = Math.sin(t * 2.4) * 1.1;
  const cx = 32;
  const cy = 38 + bob;

  // Expanding water ripple rings
  const rip = Math.sin(t * 2.8) * 1.8;
  buf.ellipse(cx, 48, 22 + rip, 5.2, l.shade([98, 192, 238], 0.7), 0.45);
  buf.ellipse(cx, 48, 16 + rip * 0.6, 3.6, l.shade([214, 242, 255], 0.6), 0.65);

  // Soft plume body (warm ivory-white with cool under-shading)
  const wLit = l.rim(l.shade([255, 253, 246], 0.6));
  const wMid = l.shade([228, 232, 242], 0.7);
  const wShade = l.shade([168, 182, 206], 0.78);
  buf.ellipse(cx + 2, cy + 4.5, 13.5, 7.6, wShade);
  buf.ellipse(cx + 2, cy + 2.8, 13.0, 6.8, wMid);
  buf.ellipse(cx + 1.5, cy + 1.2, 10.5, 5.0, wLit);
  // Swept tail feather
  buf.ellipse(cx + 14.5, cy - 0.5, 3.8, 2.8, wLit);
  // Tucked wing detail
  buf.ellipse(cx + 3.5, cy + 3.5, 7.5, 3.8, wShade);
  buf.ellipse(cx + 2.5, cy + 2.6, 6.2, 2.8, wMid);

  // Emerald mallard head & glossy neck
  const hDark = l.shade([18, 92, 62]);
  const hLit = l.shade([48, 168, 108], 0.85);
  buf.circle(cx - 8.5, cy - 7.5, 6.6, hDark);
  buf.circle(cx - 9.4, cy - 8.5, 4.8, hLit);
  // White collar ring
  buf.ellipse(cx - 7.5, cy - 1.2, 5.2, 1.5, wLit);
  // Warm golden-orange bill + cute shiny eye
  buf.ellipse(cx - 16.5, cy - 6.6, 4.2, 2.1, [255, 166, 42]);
  buf.ellipse(cx - 16.0, cy - 7.2, 2.8, 1.1, [255, 212, 92]);
  buf.circle(cx - 10.8, cy - 8.4, 1.35, [20, 20, 26]);
  buf.p(cx - 11.2, cy - 8.9, [255, 255, 255]);
}

function drawCampfire(buf: StampBuf, l: StampLight, t: number): void {
  const flick = 0.88 + 0.12 * Math.sin(t * 9.5 + Math.sin(t * 15));
  const glow = clamp(0.65 + l.glow * 0.35, 0.6, 1) * flick;

  // Warm pulsating ground & air Bayer glow
  buf.glowHalo(32, 41, 27, 22, [255, 146, 42], glow * 0.62, 0.24);
  buf.glowHalo(32, 36, 16, 14, [255, 216, 86], glow * 0.56, 0.2);

  // Stacked dark river stones forming fire ring
  const stones = [17, 23, 29, 35, 41, 47];
  for (const sx of stones) {
    buf.ellipse(sx, 53.5 + (sx % 2) * 1.2, 4.2, 3.0, l.shade([78, 76, 84]));
    buf.ellipse(sx - 0.6, 52.5 + (sx % 2) * 1.2, 2.6, 1.5, mixRgb(l.shade([124, 122, 130]), [255, 168, 86], glow * 0.35));
  }

  // Crossed charred logs glowing warmly underneath
  buf.line(21, 51, 43, 44, [66, 38, 24], 4.2);
  buf.line(21, 44, 43, 51, [88, 52, 32], 4.2);
  buf.ellipse(32, 48, 7.5, 2.8, [255, 108, 28], 0.85);

  // Multi-layered 60fps dancing pixel flames
  const sw1 = Math.sin(t * 8.2) * 2.4;
  const sw2 = Math.cos(t * 11.1) * 2.0;
  // Outer crimson tongues
  buf.ellipse(32 + sw1 * 0.5, 39, 10.2, 11.0, [224, 54, 28]);
  buf.ellipse(27 + sw2 * 0.5, 35, 5.2, 9.2, [238, 82, 32]);
  buf.ellipse(37 - sw1 * 0.5, 34, 5.0, 9.8, [238, 82, 32]);
  buf.ellipse(32 + sw1, 24, 3.8, 7.5, [246, 112, 32]);
  // Mid blazing orange flame
  buf.ellipse(32 + sw2 * 0.4, 40, 7.6, 8.8, [255, 166, 38]);
  buf.ellipse(32 + sw1 * 0.6, 31, 4.2, 7.2, [255, 186, 54]);
  // Hot golden inner tongue + white-hot core
  buf.ellipse(32, 42, 4.8, 6.2, [255, 234, 102]);
  buf.ellipse(32, 44, 2.8, 3.8, [255, 255, 224]);

  // Rising glowing embers & sparks
  for (let i = 0; i < 6; i++) {
    const cyc = (t * 0.9 + i * 0.17) % 1;
    const ex = 32 + Math.sin(t * 4.5 + i * 2.1) * (5 + cyc * 5);
    const ey = 34 - cyc * 24;
    buf.p(ex, ey, i % 2 === 0 ? [255, 232, 112] : [255, 146, 48], 1 - cyc);
  }
}

function drawRainbowArc(buf: StampBuf, l: StampLight, t: number): void {
  const cx = 32;
  const cy = 50;
  const bands: readonly RGB[] = [
    [255, 92, 108],
    [255, 162, 62],
    [255, 226, 78],
    [82, 222, 126],
    [76, 186, 255],
    [164, 112, 255],
  ];
  const outerR = 28;
  const bandW = 2.6;
  const shimmer = 0.84 + 0.16 * Math.sin(t * 2.2);

  for (let py = Math.floor(14 * buf.s); py <= Math.ceil(cy * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = 0; px < buf.size; px++) {
      const vx = (px + 0.5) / buf.s;
      const dist = Math.hypot(vx - cx, vy - cy);
      if (dist > outerR || dist < outerR - bands.length * bandW) continue;
      const idxF = (outerR - dist) / bandW;
      const idx = Math.floor(idxF);
      const frac = idxF - idx;
      if (idx < 0 || idx >= bands.length) continue;
      const col =
        idx < bands.length - 1 && frac > 0.72
          ? ditherPick(bands[idx], bands[idx + 1], (frac - 0.72) / 0.28, px, py)
          : bands[idx];
      buf.blend(px, py, l.shade(col, 0.45), clamp(shimmer * 0.92, 0, 1));
    }
  }

  // Fluffy twin base clouds anchoring both ends of the rainbow
  const cLit = l.rim([255, 254, 252]);
  const cMid = l.shade([218, 232, 250], 0.6);
  for (const bx of [13, 51]) {
    buf.ellipse(bx, 50, 9.5, 5.2, cMid);
    buf.ellipse(bx - 3, 47.5, 5.5, 4.5, cLit);
    buf.ellipse(bx + 3, 48, 5.0, 4.0, cLit);
  }
  buf.sparkle(32, 20, 2.6, [255, 252, 224], 0.5 + 0.45 * Math.sin(t * 3.0));
}

/* -------------------------------------------------------------------------- */
/* Renderer Dispatch & Offscreen Canvas Cache (60fps Zero-Allocation)         */
/* -------------------------------------------------------------------------- */

type StampDrawFn = (buf: StampBuf, light: StampLight, time: number) => void;

const LEGACY_STAMP_RENDERERS: Readonly<Record<string, StampDrawFn>> = {
  "radiant-sun": drawRadiantSun,
  "crescent-moon": drawCrescentMoon,
  "full-moon": drawFullMoon,
  "fluffy-cloud": drawFluffyCloud,
  "shooting-star": drawShootingStar,
  "aurora-ribbon": drawAuroraRibbon,
  "sakura-tree": drawSakuraTree,
  "alpine-pine": drawAlpinePine,
  "ancient-oak": drawAncientOak,
  "autumn-maple": drawAutumnMaple,
  "weeping-willow": drawWeepingWillow,
  "palm-tree": drawPalmTree,
  "sunflower-patch": drawSunflowerPatch,
  "rose-bush": drawRoseBush,
  "tulip-row": drawTulipRow,
  "lotus-bloom": drawLotusBloom,
  "glow-mushrooms": drawGlowMushrooms,
  "wild-grass": drawWildGrass,
  "alpine-cabin": drawAlpineCabin,
  "sakura-pagoda": drawSakuraPagoda,
  "arched-bridge": drawArchedBridge,
  "coastal-lighthouse": drawCoastalLighthouse,
  "stone-lantern": drawStoneLantern,
  "dock-rowboat": drawDockRowboat,
  "snow-mountain": drawSnowMountain,
  "misty-peak": drawMistyPeak,
  "mossy-arch": drawMossyArch,
  "waterfall-rock": drawWaterfallRock,
  "stone-path": drawStonePath,
  "bird-flock": drawBirdFlock,
  "butterfly-duo": drawButterflyDuo,
  "honey-bee": drawHoneyBee,
  "firefly-cluster": drawFireflyCluster,
  "pond-duck": drawPondDuck,
  campfire: drawCampfire,
  "rainbow-arc": drawRainbowArc,
};

const STAMP_RENDERERS = {
  ...LEGACY_STAMP_RENDERERS,
  ...NATURE_STAMP_RENDERERS,
  ...AQUATIC_STAMP_RENDERERS,
} as unknown as Readonly<Record<PixelStampId, StampDrawFn>>;

interface CachedScratch {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  imageData: ImageData;
  buf: StampBuf;
}

const SCRATCH_CACHE = new Map<number, CachedScratch | null>();

function getScratch(resolution: 32 | 64): CachedScratch | null {
  if (typeof document === "undefined") return null;
  if (SCRATCH_CACHE.has(resolution)) return SCRATCH_CACHE.get(resolution) ?? null;

  const canvas = document.createElement("canvas");
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof ctx.createImageData !== "function") {
    SCRATCH_CACHE.set(resolution, null);
    return null;
  }
  const imageData = ctx.createImageData(resolution, resolution);
  const scratch: CachedScratch = {
    canvas,
    ctx,
    imageData,
    buf: new StampBuf(resolution, imageData.data),
  };
  SCRATCH_CACHE.set(resolution, scratch);
  return scratch;
}

/**
 * Render a pixel stamp directly into a raw RGBA `Uint8ClampedArray` buffer.
 * Fully SSR-safe and useful for unit tests, Node tooling, or custom WebGL uploads.
 */
export function renderPixelStampRgba(
  options: RenderPixelStampBufferOptions,
): { width: number; height: number; data: Uint8ClampedArray } {
  const resolution = options.resolution ?? 64;
  const hour = options.hour ?? 11;
  const time = options.time ?? 0;
  const buf = new StampBuf(resolution);
  const light = computeStampLight(hour);
  const drawFn = STAMP_RENDERERS[options.id];
  if (drawFn) drawFn(buf, light, time);
  return { width: resolution, height: resolution, data: buf.data };
}

/**
 * Draw a crisp, animated, Bayer-dithered pixel stamp onto any 2D Canvas context.
 *
 * Anchor convention:
 * - `x` is the horizontal center of the stamp on `ctx`.
 * - `y` is the **bottom-center** baseline of the stamp box (`drawY = y - size`).
 */
export function drawPixelStamp(options: DrawPixelStampOptions): void {
  const {
    id,
    ctx,
    x,
    y,
    size,
    resolution = 64,
    hour = 11,
    time = 0,
    flipX = false,
  } = options;
  if (!ctx || size <= 0) return;

  const drawFn = STAMP_RENDERERS[id];
  if (!drawFn) return;

  const scratch = getScratch(resolution);
  const light = computeStampLight(hour);

  if (scratch) {
    scratch.buf.data.fill(0);
    drawFn(scratch.buf, light, time);
    scratch.ctx.putImageData(scratch.imageData, 0, 0);

    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y - size));
      ctx.scale(-1, 1);
      ctx.drawImage(scratch.canvas, Math.round(-size / 2), 0, Math.round(size), Math.round(size));
      ctx.restore();
    } else {
      ctx.drawImage(
        scratch.canvas,
        Math.round(x - size / 2),
        Math.round(y - size),
        Math.round(size),
        Math.round(size),
      );
    }
    ctx.imageSmoothingEnabled = prevSmooth;
    return;
  }

  // Fallback for mocked/limited Canvas 2D contexts without createImageData/drawImage
  if (typeof ctx.fillRect === "function") {
    const buf = new StampBuf(resolution);
    drawFn(buf, light, time);
    const scale = size / resolution;
    const ox = Math.round(x - size / 2);
    const oy = Math.round(y - size);
    for (let py = 0; py < resolution; py++) {
      for (let px = 0; px < resolution; px++) {
        const i = (py * resolution + px) * 4;
        const a = buf.data[i + 3];
        if (a < 10) continue;
        ctx.fillStyle = `rgba(${buf.data[i]},${buf.data[i + 1]},${buf.data[i + 2]},${(a / 255).toFixed(2)})`;
        const dx = flipX ? resolution - 1 - px : px;
        ctx.fillRect(ox + dx * scale, oy + py * scale, Math.ceil(scale), Math.ceil(scale));
      }
    }
  }
}
