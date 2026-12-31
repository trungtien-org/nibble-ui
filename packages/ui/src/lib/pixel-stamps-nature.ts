/**
 * Nibble UI — Reusable Procedural Nature, Mountain & Path Pixel Stamps
 *
 * 16 self-contained, Bayer 4x4 dithered pixel art stamps crafted on a virtual
 * 64x64 grid (rendered natively at 64x64 or 32x32 onto a transparent RGBA buffer)
 * with continuous 24-hour diurnal lighting, automatic night glow emissions, and
 * smooth ambient animation.
 *
 * Zero external dependencies and fully SSR-safe (no top-level DOM access).
 */

import { BAYER_4X4 } from "./pixel-engine";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type NatureStampCategory = "mountains" | "paths";

export type NatureStampId =
  // Mountains (7)
  | "fuji-volcano"
  | "karst-spire"
  | "canyon-mesa"
  | "alpine-ridge"
  | "misty-pine-range"
  | "floating-sky-cliff"
  | "volcanic-crater"
  // Paths, Bridges & Streams (9)
  | "winding-dirt-road"
  | "cobblestone-lane"
  | "stepping-stones"
  | "wooden-boardwalk"
  | "shrine-torii-steps"
  | "winding-stream"
  | "canal-lantern-bank"
  | "stone-stairway"
  | "sakura-petal-path";

type RGB = readonly [number, number, number];

export interface NatureStampBufLike {
  readonly size: number;
  readonly s: number;
  readonly data: Uint8ClampedArray;
  set(x: number, y: number, c: RGB, a?: number): void;
  blend(x: number, y: number, c: RGB, alpha: number): void;
  add(x: number, y: number, c: RGB, strength: number): void;
  p(vx: number, vy: number, c: RGB, alpha?: number): void;
  rect(vx: number, vy: number, vw: number, vh: number, c: RGB, alpha?: number): void;
  circle(vcx: number, vcy: number, vr: number, c: RGB, alpha?: number): void;
  ellipse(vcx: number, vcy: number, vrx: number, vry: number, c: RGB, alpha?: number): void;
  glowHalo(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    c: RGB,
    strength: number,
    innerFrac?: number,
  ): void;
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
    stippleEdge?: boolean,
    seed?: number,
  ): void;
}

export interface NatureStampLightLike {
  hour: number;
  /** 0 = deep night, 1 = bright day */
  dayFactor: number;
  /** 0 = neutral, 1 = strong golden sunset/dawn */
  warmFactor: number;
  /** 0 = off, 1 = full night emission (lava, shrine lamps, canal lanterns) */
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

export interface NatureStampMeta {
  id: NatureStampId;
  category: NatureStampCategory;
  name: { en: string; vi: string };
  /** Recommended placement scale in scene composers (1.0 = 64px). */
  defaultScale: number;
  /** Suggested depth layer when composing a living pixel scene. */
  defaultLayer: "sky" | "midground" | "foreground";
  /** True when the stamp emits warm/molten light during dusk & night. */
  emitsLightAtNight?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Catalog Metadata (16 Stamps)                                               */
/* -------------------------------------------------------------------------- */

export const NATURE_STAMP_CATALOG: readonly NatureStampMeta[] = [
  // Mountains (7)
  {
    id: "fuji-volcano",
    category: "mountains",
    name: { en: "Mount Fuji", vi: "Núi Phú Sĩ" },
    defaultScale: 1.9,
    defaultLayer: "sky",
  },
  {
    id: "karst-spire",
    category: "mountains",
    name: { en: "Karst Limestone Peaks", vi: "Núi Đá Vôi Tháp" },
    defaultScale: 1.8,
    defaultLayer: "midground",
  },
  {
    id: "canyon-mesa",
    category: "mountains",
    name: { en: "Red Canyon Mesa", vi: "Núi Cao Nguyên Đá Đỏ" },
    defaultScale: 1.8,
    defaultLayer: "midground",
  },
  {
    id: "alpine-ridge",
    category: "mountains",
    name: { en: "Alpine Twin Ridge", vi: "Dãy Núi Tuyết Đôi" },
    defaultScale: 1.9,
    defaultLayer: "sky",
  },
  {
    id: "misty-pine-range",
    category: "mountains",
    name: { en: "Misty Pine Hills", vi: "Đồi Núi Rừng Thông" },
    defaultScale: 1.75,
    defaultLayer: "midground",
  },
  {
    id: "floating-sky-cliff",
    category: "mountains",
    name: { en: "Floating Sky Island", vi: "Đảo Đá Nổi Trên Mây" },
    defaultScale: 1.5,
    defaultLayer: "sky",
  },
  {
    id: "volcanic-crater",
    category: "mountains",
    name: { en: "Glowing Volcano", vi: "Núi Lửa Rực Sáng" },
    defaultScale: 1.85,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  // Paths, Bridges & Streams (9)
  {
    id: "winding-dirt-road",
    category: "paths",
    name: { en: "Winding Dirt Trail", vi: "Đường Đất Uốn Lượn" },
    defaultScale: 1.25,
    defaultLayer: "foreground",
  },
  {
    id: "cobblestone-lane",
    category: "paths",
    name: { en: "Cobblestone Lane", vi: "Phố Lát Đá Cổ" },
    defaultScale: 1.2,
    defaultLayer: "foreground",
  },
  {
    id: "stepping-stones",
    category: "paths",
    name: { en: "Stream Stepping Stones", vi: "Đá Bước Qua Suối" },
    defaultScale: 1.15,
    defaultLayer: "foreground",
  },
  {
    id: "wooden-boardwalk",
    category: "paths",
    name: { en: "Lakeside Boardwalk", vi: "Sàn Gỗ Ven Hồ" },
    defaultScale: 1.3,
    defaultLayer: "foreground",
  },
  {
    id: "shrine-torii-steps",
    category: "paths",
    name: { en: "Torii Stone Steps", vi: "Bậc Thang Cổng Torii" },
    defaultScale: 1.35,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "winding-stream",
    category: "paths",
    name: { en: "Serpentine Brook", vi: "Khúc Suối Uốn Lượn" },
    defaultScale: 1.25,
    defaultLayer: "foreground",
  },
  {
    id: "canal-lantern-bank",
    category: "paths",
    name: { en: "Lantern Canal Bank", vi: "Bờ Kênh Đèn Lồng" },
    defaultScale: 1.3,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "stone-stairway",
    category: "paths",
    name: { en: "Mossy Stone Stairs", vi: "Cầu Thang Đá Rêu" },
    defaultScale: 1.2,
    defaultLayer: "foreground",
  },
  {
    id: "sakura-petal-path",
    category: "paths",
    name: { en: "Sakura Petal Path", vi: "Con Đường Hoa Anh Đào" },
    defaultScale: 1.2,
    defaultLayer: "foreground",
  },
];

/* -------------------------------------------------------------------------- */
/* Color, Math & Diurnal Lighting Helpers                                     */
/* -------------------------------------------------------------------------- */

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

function computeStampLight(rawHour: number): NatureStampLightLike {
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
/* Standalone Transparent Buffer (Virtual 64x64 -> 32x32 or 64x64)            */
/* -------------------------------------------------------------------------- */

const VSIZE = 64;

class NatureStampBuf implements NatureStampBufLike {
  readonly size: number;
  readonly s: number;
  readonly data: Uint8ClampedArray;

  constructor(size: number, target?: Uint8ClampedArray) {
    this.size = size;
    this.s = size / VSIZE;
    this.data = target ?? new Uint8ClampedArray(size * size * 4);
    if (target) target.fill(0);
  }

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

  p(vx: number, vy: number, c: RGB, alpha = 1): void {
    const x = Math.round(vx * this.s);
    const y = Math.round(vy * this.s);
    if (alpha >= 0.995) this.set(x, y, c, 255);
    else this.blend(x, y, c, alpha);
  }

  rect(vx: number, vy: number, vw: number, vh: number, c: RGB, alpha = 1): void {
    if (vw <= 0 || vh <= 0) return;
    const x0 = Math.max(0, Math.round(vx * this.s));
    const y0 = Math.max(0, Math.round(vy * this.s));
    const x1 = Math.min(this.size, Math.max(x0 + 1, Math.round((vx + vw) * this.s)));
    const y1 = Math.min(this.size, Math.max(y0 + 1, Math.round((vy + vh) * this.s)));
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (alpha >= 0.995) this.set(x, y, c, 255);
        else this.blend(x, y, c, alpha);
      }
    }
  }

  circle(vcx: number, vcy: number, vr: number, c: RGB, alpha = 1): void {
    this.ellipse(vcx, vcy, vr, vr, c, alpha);
  }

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
}

/* -------------------------------------------------------------------------- */
/* Drawing Helpers Operating Strictly on NatureStampBufLike                   */
/* -------------------------------------------------------------------------- */

function drawLine(
  buf: NatureStampBufLike,
  vx0: number,
  vy0: number,
  vx1: number,
  vy1: number,
  c: RGB,
  thickness = 1,
  alpha = 1,
): void {
  let x0 = Math.round(vx0 * buf.s);
  let y0 = Math.round(vy0 * buf.s);
  const x1 = Math.round(vx1 * buf.s);
  const y1 = Math.round(vy1 * buf.s);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const t = Math.max(1, Math.round(thickness * buf.s));
  const off = Math.floor((t - 1) / 2);
  while (true) {
    for (let ty = 0; ty < t; ty++) {
      for (let tx = 0; tx < t; tx++) {
        if (alpha >= 0.995) buf.set(x0 - off + tx, y0 - off + ty, c, 255);
        else buf.blend(x0 - off + tx, y0 - off + ty, c, alpha);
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

function drawSparkle(
  buf: NatureStampBufLike,
  vx: number,
  vy: number,
  r: number,
  c: RGB,
  alpha = 1,
): void {
  const x = Math.round(vx * buf.s);
  const y = Math.round(vy * buf.s);
  const len = Math.max(1, Math.round(r * buf.s));
  buf.blend(x, y, [255, 255, 255], alpha);
  for (let i = 1; i <= len; i++) {
    const a = alpha * (1 - i / (len + 1)) * 0.9;
    buf.blend(x - i, y, c, a);
    buf.blend(x + i, y, c, a);
    buf.blend(x, y - i, c, a);
    buf.blend(x, y + i, c, a);
  }
}

/** Draw a soft translucent Bayer-dithered mist band. */
function drawMistBand(
  buf: NatureStampBufLike,
  vcx: number,
  vcy: number,
  vrx: number,
  vry: number,
  c: RGB,
  strength: number,
  seed: number,
): void {
  const cx = vcx * buf.s;
  const cy = vcy * buf.s;
  const rx = Math.max(1, vrx * buf.s);
  const ry = Math.max(1, vry * buf.s);
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(buf.size - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(buf.size - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    const ny = (y + 0.5 - cy) / ry;
    for (let x = x0; x <= x1; x++) {
      const nx = (x + 0.5 - cx) / rx;
      const d = Math.hypot(nx, ny);
      if (d > 1) continue;
      const wisp = Math.sin((x / buf.s) * 0.25 + seed) * 0.12;
      const f = clamp((1 - d) * 1.15 + wisp, 0, 1);
      if (f * strength > bayerAt(x, y)) {
        buf.blend(x, y, c, clamp(0.28 + f * 0.55, 0, 0.85));
      }
    }
  }
}

/** Tiny pixel pine tree silhouette used for distant forested mountain ridges. */
function drawTinyPine(
  buf: NatureStampBufLike,
  vcx: number,
  vbaseY: number,
  vh: number,
  lit: RGB,
  mid: RGB,
  dark: RGB,
  sunRight: boolean,
): void {
  const h = Math.max(3, vh);
  const trunk = dark;
  buf.rect(vcx - 0.5, vbaseY - 1.5, 1.1, 2.0, trunk);
  const tiers = 3;
  for (let tier = 0; tier < tiers; tier++) {
    const tf = tier / tiers;
    const topY = vbaseY - h + tf * (h * 0.45);
    const botY = topY + h * (0.42 + tf * 0.1);
    const maxW = 1.6 + tf * (h * 0.26);
    for (let py = Math.floor(topY * buf.s); py <= Math.ceil(botY * buf.s); py++) {
      const vy = (py + 0.5) / buf.s;
      const f = clamp((vy - topY) / Math.max(0.5, botY - topY), 0, 1);
      const hw = Math.max(0.5, f * maxW);
      const x0 = Math.max(0, Math.floor((vcx - hw) * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil((vcx + hw) * buf.s));
      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const onSun = sunRight ? vx >= vcx - 0.2 : vx <= vcx + 0.2;
        const col = onSun ? (f < 0.45 ? lit : mid) : dark;
        buf.set(px, py, col, 255);
      }
    }
  }
}

/** Smooth S-curve center X for perspective paths anchored at bottom-center. */
function perspectiveCurveX(
  f: number,
  amp = 7.5,
  freq = 1.35,
  phase = 0.4,
): number {
  return 32 + Math.sin(f * Math.PI * freq + phase) * amp * (0.35 + f * 0.65);
}

/* -------------------------------------------------------------------------- */
/* Category A: Mountains (7 Hand-Crafted Stamps)                              */
/* -------------------------------------------------------------------------- */

function drawFujiVolcano(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const topY = 14;
  const baseY = 58;
  const craterHW = 4.6;
  const sunRight = l.sunDir >= -0.05;

  const snowLit = l.rim(l.shade([252, 254, 255], 0.36));
  const snowMid = l.shade([208, 224, 248], 0.52);
  const snowDark = l.shade([148, 174, 220], 0.66);

  const rockRim = l.shade([114, 128, 176], 0.72);
  const rockLit = l.shade([84, 98, 146], 0.78);
  const rockMid = l.shade([58, 68, 112], 0.84);
  const rockDark = l.shade([36, 42, 78], 0.88);
  const outline = l.shade([24, 28, 56], 0.92);

  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(baseY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - topY) / (baseY - topY), 0, 1);
    // Iconic concave Mount Fuji profile: graceful wide flaring base
    const flare = Math.pow(f, 1.38) * 24.8;
    const halfW = craterHW + flare;
    const x0 = Math.max(0, Math.floor((32 - halfW) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((32 + halfW) * buf.s));
    const ridgeX = 32 + Math.sin(f * 3.2) * 0.9;

    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const dx = vx - 32;
      const nx = dx / Math.max(1, halfW);
      const isSunSide = sunRight ? vx >= ridgeX : vx <= ridgeX;

      // Soft scalloped snow tongues descending along vertical gullies
      const gullyWave =
        Math.sin(nx * 10.5) * 0.085 + Math.cos(nx * 21.0 + 0.7) * 0.032;
      const snowLine = 0.4 + gullyWave - (isSunSide ? 0.03 : -0.02);

      // Gentle crater notch at the summit rim
      if (f < 0.035 && Math.abs(dx) < craterHW * 0.65 && vy < topY + 0.75) {
        continue;
      }

      const isEdge = Math.abs(nx) > 0.94;
      let col: RGB;

      if (f < snowLine) {
        const edgeBand = snowLine - f;
        const sunGrad = clamp((isSunSide ? 0.72 : 0.25) - Math.abs(nx) * 0.2, 0, 1);
        if (edgeBand < 0.055) {
          col = ditherPick(
            isSunSide ? snowLit : snowMid,
            isSunSide ? rockLit : rockDark,
            (0.055 - edgeBand) / 0.055,
            px,
            py,
          );
        } else if (isSunSide) {
          col = ditherPick(snowMid, snowLit, clamp(sunGrad * 1.15, 0, 1), px, py);
        } else {
          col = ditherPick(snowDark, snowMid, clamp(0.6 - f * 0.8 + nx * 0.3, 0, 1), px, py);
        }
        if (isEdge && f > 0.06) {
          col = ditherPick(col, isSunSide ? snowMid : snowDark, 0.7, px, py);
        }
      } else {
        // Subtle radial volcanic ridges & gullies
        const streak = Math.sin(nx * 15.0 + Math.sin(f * 5.0) * 0.4);
        if (isSunSide) {
          const litFactor = clamp(0.65 - f * 0.45 + streak * 0.22, 0, 1);
          col =
            litFactor > 0.62
              ? ditherPick(rockLit, rockRim, (litFactor - 0.62) / 0.38, px, py)
              : ditherPick(rockMid, rockLit, litFactor / 0.62, px, py);
        } else {
          const shadeFactor = clamp(0.45 - f * 0.35 + streak * 0.18, 0, 1);
          col = ditherPick(rockDark, rockMid, shadeFactor, px, py);
        }
        // Subtle warm sunset glow across the upper right snow slope
        if (l.warmFactor > 0.12 && isSunSide && f < 0.55) {
          col = mixRgb(col, [255, 168, 122], l.warmFactor * 0.22);
        }
        if (isEdge) col = outline;
      }

      // Soft bottom atmospheric mist fade so stacked layers blend cleanly
      const baseAlpha = f > 0.87 ? clamp(1 - (f - 0.87) / 0.18, 0.35, 1) : 1;
      buf.set(px, py, col, Math.round(baseAlpha * 255));
    }
  }

  // Crisp subtle snow summit highlight along the crater rim
  const rimCol = l.rim([255, 255, 255]);
  drawLine(buf, 32 - craterHW + 0.5, topY + 0.5, 32 + craterHW - 0.5, topY + 0.5, rimCol, 1.0, 0.8);

  // Drifting layered mid-mountain cloud ribbon weaving gracefully across Fuji's waist
  const driftA = Math.sin(t * 0.65) * 3.4;
  const driftB = Math.cos(t * 0.52) * 2.6;
  const cDeep = l.shade([168, 192, 224], 0.58);
  const cMid = l.shade([216, 232, 248], 0.48);
  const cLit = l.rim(l.shade([248, 252, 255], 0.36));

  buf.puff(15 + driftA, 42.5, 5.2, 2.5, cDeep, cMid, cLit, rimCol, l.sunDir, true, 11);
  buf.puff(22 + driftA, 41.4, 6.2, 3.0, cDeep, cMid, cLit, rimCol, l.sunDir, true, 13);
  buf.puff(29 + driftA, 42.8, 4.4, 2.0, cDeep, cMid, cLit, rimCol, l.sunDir, true, 17);

  buf.puff(48 - driftB, 49.0, 5.2, 2.2, cDeep, cMid, cLit, rimCol, l.sunDir, true, 19);
  buf.puff(41 - driftB, 49.6, 4.2, 1.9, cDeep, cMid, cLit, rimCol, l.sunDir, true, 23);

  // Ground mist foot band
  drawMistBand(buf, 32 + driftA * 0.4, 56.8, 28, 2.8, cLit, 0.58, 9);
}

function drawKarstSpire(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const sunRight = l.sunDir >= 0;

  // 3 distinct slender limestone tower peaks with clear transparent sky gaps between them
  const spires = [
    // Low distant shoulder peeking behind left gap
    {
      cx: 22.5,
      top: 34,
      base: 57,
      halfW: 4.5,
      lean: -0.6,
      rockLit: l.shade([124, 142, 148], 0.8),
      rockDark: l.shade([68, 84, 96], 0.84),
      mossLit: l.shade([78, 134, 108], 0.78),
      mossDark: l.shade([42, 82, 74], 0.86),
      seed: 11,
    },
    // Left tower spire
    {
      cx: 13.0,
      top: 22,
      base: 58,
      halfW: 5.8,
      lean: 0.7,
      rockLit: l.shade([148, 154, 142], 0.72),
      rockDark: l.shade([60, 74, 84], 0.82),
      mossLit: l.shade([86, 166, 86], 0.72),
      mossDark: l.shade([36, 94, 62], 0.82),
      seed: 23,
    },
    // Right slender leaning tower spire
    {
      cx: 50.5,
      top: 17,
      base: 58,
      halfW: 6.0,
      lean: -1.6,
      rockLit: l.shade([148, 154, 140], 0.72),
      rockDark: l.shade([56, 72, 82], 0.82),
      mossLit: l.shade([88, 170, 84], 0.72),
      mossDark: l.shade([34, 88, 58], 0.82),
      seed: 37,
    },
    // Tallest central Hạ Long / Guilin hero spire
    {
      cx: 32.5,
      top: 8.5,
      base: 58,
      halfW: 7.4,
      lean: 0.5,
      rockLit: l.shade([166, 168, 154], 0.68),
      rockDark: l.shade([54, 68, 78], 0.82),
      mossLit: l.rim(l.shade([108, 188, 90], 0.66)),
      mossDark: l.shade([36, 96, 62], 0.8),
      seed: 53,
    },
  ];

  for (const sp of spires) {
    const h = sp.base - sp.top;
    for (let py = Math.floor(sp.top * buf.s); py <= Math.ceil(sp.base * buf.s); py++) {
      const vy = (py + 0.5) / buf.s;
      const f = clamp((vy - sp.top) / h, 0, 1);
      // Rounded dome top dropping into sheer dramatic vertical limestone cliffs
      const dome = f < 0.2 ? Math.pow(f / 0.2, 0.5) : 1 + (f - 0.2) * 0.26;
      const crag = Math.sin(f * 11 + sp.seed) * 0.55 + Math.cos(f * 6 + sp.seed) * 0.35;
      const hw = Math.max(1.0, sp.halfW * dome + crag);
      const center = sp.cx + sp.lean * (1 - f);
      const ridge = center + Math.sin(f * 4.2 + sp.seed) * 1.1;

      const x0 = Math.max(0, Math.floor((center - hw) * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil((center + hw) * buf.s));
      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const onLit = sunRight ? vx >= ridge : vx <= ridge;
        const nx = (vx - center) / Math.max(1, hw);
        const strata = Math.sin(vy * 0.42 + sp.seed);
        const mossCover =
          f < 0.24 + Math.sin(nx * 4.5 + sp.seed) * 0.06 ||
          (strata > 0.72 && f < 0.62 && Math.abs(nx) < 0.85);

        let col: RGB;
        if (mossCover) {
          col = onLit ? sp.mossLit : sp.mossDark;
        } else {
          // Cleaner vertical karst cliff faces with crisp horizontal strata shelves
          col = onLit
            ? strata < -0.55
              ? mixRgb(sp.rockLit, sp.rockDark, 0.28)
              : sp.rockLit
            : strata > 0.58
              ? mixRgb(sp.rockDark, sp.rockLit, 0.22)
              : sp.rockDark;
        }
        // Subtle dark crease near ridge line
        if (Math.abs(vx - ridge) < 0.6 && f > 0.24) {
          col = mixRgb(col, sp.rockDark, 0.52);
        }
        const a = f > 0.88 ? clamp(1 - (f - 0.88) / 0.16, 0.35, 1) : 1;
        buf.set(px, py, col, Math.round(a * 255));
      }
    }
    // Lush crown jungle moss puff at summit
    buf.puff(
      sp.cx + sp.lean * 0.9,
      sp.top + 2.6,
      sp.halfW * 0.68,
      2.4,
      sp.mossDark,
      sp.mossLit,
      l.rim(sp.mossLit),
      l.rim([164, 224, 128]),
      l.sunDir,
      true,
      sp.seed,
    );
  }

  // Animated crisp drifting valley mist puffs hugging ONLY the spire foothills
  const drift = Math.sin(t * 0.85) * 3.0;
  const mDeep = l.shade([168, 198, 218], 0.58);
  const mMid = l.shade([214, 234, 246], 0.46);
  const mLit = l.rim(l.shade([244, 251, 255], 0.36));
  buf.puff(18 + drift, 53.0, 9.0, 3.0, mDeep, mMid, mLit, mLit, l.sunDir, true, 12);
  buf.puff(44 - drift * 0.8, 52.0, 9.5, 3.2, mDeep, mMid, mLit, mLit, l.sunDir, true, 18);
  buf.puff(31 + drift * 0.5, 55.2, 11.5, 3.4, mDeep, mMid, mLit, mLit, l.sunDir, true, 24);
  drawMistBand(buf, 32 + drift * 0.4, 57.0, 26, 2.4, mLit, 0.55, 13);
}

function drawCanyonMesa(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const sunRight = l.sunDir >= 0;

  // Distinct stratified desert sedimentary palette (Moebius / Grand Canyon)
  const capLit = l.rim(l.shade([228, 132, 74], 0.62));
  const strataLit: readonly RGB[] = [
    l.shade([216, 102, 58], 0.68),
    l.shade([232, 148, 84], 0.62),
    l.shade([186, 74, 48], 0.74),
    l.shade([212, 122, 68], 0.68),
    l.shade([158, 62, 46], 0.78),
  ];
  const strataDark: readonly RGB[] = [
    l.shade([114, 44, 48], 0.82),
    l.shade([132, 62, 52], 0.78),
    l.shade([88, 34, 44], 0.86),
    l.shade([108, 48, 48], 0.82),
    l.shade([72, 30, 42], 0.88),
  ];
  const talusLit = l.shade([196, 114, 72], 0.72);
  const talusDark = l.shade([96, 48, 52], 0.82);

  const mesas = [
    // Secondary narrow sandstone butte on right
    { cx: 50, top: 28, topHW: 5.5, base: 58, talusStart: 0.62, seed: 17 },
    // Grand flat-topped main mesa
    { cx: 26, top: 16, topHW: 13.5, base: 58, talusStart: 0.56, seed: 5 },
  ];

  for (const m of mesas) {
    const h = m.base - m.top;
    for (let py = Math.floor(m.top * buf.s); py <= Math.ceil(m.base * buf.s); py++) {
      const vy = (py + 0.5) / buf.s;
      const f = clamp((vy - m.top) / h, 0, 1);

      let hw: number;
      if (f < 0.08) {
        // Crisp flat plateau edge
        hw = m.topHW + f * 3;
      } else if (f < m.talusStart) {
        // Stepped sheer vertical sedimentary cliffs
        const step = Math.floor(f * 7) * 0.55;
        hw = m.topHW + step + (f - 0.08) * 3.8 + Math.sin(f * 18 + m.seed) * 0.45;
      } else {
        // Sloping alluvial talus apron fanning outward to ground
        const tf = (f - m.talusStart) / (1 - m.talusStart);
        hw = m.topHW + 5.2 + Math.pow(tf, 1.15) * 10.5;
      }

      const x0 = Math.max(0, Math.floor((m.cx - hw) * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil((m.cx + hw) * buf.s));
      const ridgeX = m.cx + (sunRight ? -2.2 : 2.2) + Math.sin(f * 5.2 + m.seed) * 1.1;

      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const onLit = sunRight ? vx >= ridgeX : vx <= ridgeX;
        const bandFloat = (vy * 0.24 + Math.sin(vx * 0.14 + m.seed) * 0.18) % strataLit.length;
        const bIdx = Math.floor((bandFloat + strataLit.length) % strataLit.length);
        const bFrac = bandFloat - Math.floor(bandFloat);

        let col: RGB;
        if (f < 0.055) {
          col = onLit ? capLit : mixRgb(strataDark[0], capLit, 0.22);
        } else if (f < m.talusStart) {
          const baseCol = onLit ? strataLit[bIdx] : strataDark[bIdx];
          const nextIdx = (bIdx + 1) % strataLit.length;
          const nextCol = onLit ? strataLit[nextIdx] : strataDark[nextIdx];
          col =
            bFrac > 0.82
              ? ditherPick(baseCol, nextCol, (bFrac - 0.82) / 0.18, px, py)
              : baseCol;
          // Deep vertical erosion fissures carved down the cliff face
          const fissure = Math.sin(vx * 0.85 + m.seed * 0.7);
          if (fissure > 0.78 && f > 0.1) {
            col = mixRgb(col, strataDark[4], onLit ? 0.45 : 0.65);
          }
          // Subtle sunlit ledge highlight at each horizontal shelf
          if (bFrac < 0.14 && onLit) {
            col = mixRgb(col, l.rim([255, 212, 156]), 0.42);
          }
        } else {
          // Cleaner terraced sandstone talus slopes
          const band = Math.floor(vy * 0.34) % 2;
          col = onLit
            ? band === 0
              ? talusLit
              : mixRgb(talusLit, strataLit[1], 0.52)
            : band === 0
              ? talusDark
              : mixRgb(talusDark, strataDark[0], 0.45);
        }

        const a = f > 0.9 ? clamp(1 - (f - 0.9) / 0.14, 0.4, 1) : 1;
        buf.set(px, py, col, Math.round(a * 255));
      }
    }
  }

  // Subtle desert canyon base shrubs
  const sageLit = l.shade([132, 148, 92]);
  const sageDark = l.shade([72, 90, 56]);
  buf.ellipse(12, 57, 2.8, 1.4, sageDark);
  buf.ellipse(12.4, 56.2, 2.0, 1.1, sageLit);
  buf.ellipse(42, 57.5, 3.2, 1.5, sageDark);
  buf.ellipse(42.5, 56.6, 2.2, 1.1, sageLit);

  // Subtle warm drifting dust motes across the canyon rim
  const dX = ((t * 4.5) % 28) + 20;
  const dY = 39 + Math.sin(t * 1.4) * 2.5;
  drawMistBand(buf, dX, dY, 8.5, 2.2, l.rim([238, 182, 128]), 0.28, 3);
}

function drawAlpineRidge(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const sunRight = l.sunDir >= -0.1;

  const snowPeak = l.rim(l.shade([252, 255, 255], 0.32));
  const snowLit = l.shade([228, 240, 252], 0.48);
  const snowShd = l.shade([124, 152, 198], 0.68);
  const snowDeep = l.shade([86, 114, 168], 0.78);
  const rockLit = l.shade([102, 114, 142], 0.76);
  const rockDark = l.shade([38, 48, 76], 0.88);

  const drawPeak = (
    cx: number,
    top: number,
    base: number,
    halfWL: number,
    halfWR: number,
    ridgeShift: number,
    seed: number,
  ): void => {
    const h = base - top;
    for (let py = Math.floor(top * buf.s); py <= Math.ceil(base * buf.s); py++) {
      const vy = (py + 0.5) / buf.s;
      const f = clamp((vy - top) / h, 0, 1);
      const jagL = Math.sin(f * 10 + seed) * 1.2 + Math.cos(f * 19 + seed) * 0.5;
      const jagR = Math.cos(f * 11 + seed) * 1.3 + Math.sin(f * 17 + seed) * 0.5;
      const leftEdge = cx - Math.pow(f, 0.94) * halfWL - jagL * f;
      const rightEdge = cx + Math.pow(f, 0.94) * halfWR + jagR * f;
      const ridgeX = cx + f * ridgeShift + Math.sin(f * 7.2 + seed) * 1.8;

      const x0 = Math.max(0, Math.floor(leftEdge * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil(rightEdge * buf.s));
      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const onRight = vx >= ridgeX;
        const isLit = sunRight ? onRight : !onRight;
        const distRidge = Math.abs(vx - ridgeX) / Math.max(2, isLit ? rightEdge - ridgeX : ridgeX - leftEdge);

        // Dramatic sweeping snow ribbons clinging to ridges & crevices
        const snowStreak = Math.sin(vx * 0.55 - vy * 0.28 + seed) * 0.14;
        const isSnow = f < 0.52 + snowStreak - distRidge * 0.24;

        let col: RGB;
        if (isSnow) {
          if (isLit) {
            col = distRidge < 0.35 && f < 0.46 ? snowPeak : snowLit;
          } else {
            col = f < 0.38 ? snowShd : ditherPick(snowDeep, snowShd, clamp(0.62 - f * 0.5, 0, 1), px, py);
          }
        } else {
          const streak = Math.sin(vx * 0.6 - vy * 0.3 + seed);
          col = isLit
            ? streak > 0.72
              ? mixRgb(rockLit, snowLit, 0.45)
              : rockLit
            : streak > 0.78
              ? mixRgb(rockDark, snowDeep, 0.35)
              : rockDark;
        }

        // Sharp sunlit ridge highlight edge
        if (Math.abs(vx - ridgeX) < 0.7 && f < 0.75) {
          col = isLit ? snowPeak : ditherPick(col, snowShd, 0.55, px, py);
        }
        const a = f > 0.88 ? clamp(1 - (f - 0.88) / 0.14, 0.38, 1) : 1;
        buf.set(px, py, col, Math.round(a * 255));
      }
    }
  };

  // Back right alpine twin peak
  drawPeak(43.5, 16, 58, 18, 19, 3.2, 9);
  // Hero left towering Matterhorn-style peak
  drawPeak(21.5, 8.5, 58, 19, 22, -2.5, 2);
  // Smaller foreground dark rocky spur bridging the twin saddle
  drawPeak(34, 34, 58, 13, 14, 2.0, 21);

  // Subtle blowing snow plumes drifting off both high summits
  const puffX = (t * 6.0) % 10;
  for (let i = 0; i < 4; i++) {
    const prog = ((i / 4) * 10 + puffX) / 10;
    const wx = 21.5 + prog * 10.5;
    const wy = 9.5 + prog * 2.2 + Math.sin(prog * 6 + t) * 0.8;
    buf.p(wx, wy, snowPeak, (1 - prog) * 0.72);
    const wx2 = 43.5 + prog * 7.5;
    const wy2 = 17.0 + prog * 1.8;
    buf.p(wx2, wy2, snowLit, (1 - prog) * 0.6);
  }
}

function drawMistyPineRange(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const sunRight = l.sunDir >= 0;

  const drawHill = (
    profile: (vx: number) => number,
    baseY: number,
    topCol: RGB,
    deepCol: RGB,
    treeLit: RGB,
    treeMid: RGB,
    treeDark: RGB,
    treeStep: number,
    seed: number,
  ): void => {
    for (let px = 0; px < buf.size; px++) {
      const vx = (px + 0.5) / buf.s;
      const topY = profile(vx);
      if (topY >= baseY) continue;
      // Soft side taper so edges never look clipped straight
      const sideFade = Math.min(clamp((vx - 2) / 5, 0, 1), clamp((62 - vx) / 5, 0, 1));
      if (sideFade <= 0.05) continue;
      const y0 = Math.max(0, Math.floor(topY * buf.s));
      const y1 = Math.min(buf.size - 1, Math.ceil(baseY * buf.s));
      for (let py = y0; py <= y1; py++) {
        const vy = (py + 0.5) / buf.s;
        const f = clamp((vy - topY) / Math.max(1, baseY - topY), 0, 1);
        const col = f < 0.35 ? topCol : f < 0.7 ? ditherPick(topCol, deepCol, (f - 0.35) / 0.35, px, py) : deepCol;
        const botFade = f > 0.85 ? clamp(1 - (f - 0.85) / 0.18, 0.35, 1) : 1;
        buf.set(px, py, col, Math.round(botFade * sideFade * 255));
      }
    }
    // Line ridge crest with varied crisp pine silhouettes
    for (let tx = 8; tx <= 56; tx += treeStep) {
      const jitter = (hash2(Math.floor(tx), seed, 3) - 0.5) * 2.0;
      const x = tx + jitter;
      const y = profile(x);
      if (y > baseY - 5 || x < 6 || x > 58) continue;
      const h = 5.6 + hash2(Math.floor(x), seed, 7) * 4.4;
      drawTinyPine(buf, x, y + 1.5, h, treeLit, treeMid, treeDark, sunRight);
    }
  };

  const mistCol = l.rim(l.shade([228, 244, 248], 0.45));
  const drift = Math.sin(t * 0.72) * 2.8;

  // Layer 1: Distant cool slate-blue forested ridge
  drawHill(
    (x) => 27 - Math.sin((x - 10) * 0.085) * 11 - Math.cos(x * 0.15) * 2.2,
    56,
    l.shade([98, 134, 158], 0.74),
    l.shade([68, 102, 132], 0.8),
    l.shade([114, 152, 166], 0.72),
    l.shade([78, 118, 140], 0.8),
    l.shade([58, 92, 118], 0.84),
    6.4,
    1,
  );

  // Soft crisp mist ribbon tucked between layer 1 and layer 2
  drawMistBand(buf, 28 + drift, 35.5, 22, 2.8, mistCol, 0.74, 4);

  // Layer 2: Mid sage-teal rolling hills
  drawHill(
    (x) => 36 - Math.cos((x - 18) * 0.11) * 8.5 + Math.sin(x * 0.2) * 1.8,
    58,
    l.shade([68, 118, 114], 0.74),
    l.shade([42, 82, 92], 0.82),
    l.shade([86, 144, 118], 0.72),
    l.shade([48, 98, 86], 0.8),
    l.shade([32, 68, 70], 0.86),
    5.8,
    2,
  );

  // Lower valley mist ribbon
  drawMistBand(buf, 36 - drift * 0.9, 46.5, 23, 2.7, mistCol, 0.72, 11);

  // Layer 3: Nearer deep emerald pine hills
  drawHill(
    (x) => 46 - Math.sin((x - 4) * 0.13) * 5.2 - Math.cos(x * 0.24) * 1.4,
    58,
    l.shade([52, 106, 82], 0.74),
    l.shade([28, 66, 62], 0.84),
    l.shade([78, 152, 90], 0.68),
    l.shade([38, 92, 66], 0.8),
    l.shade([22, 56, 48], 0.88),
    5.2,
    3,
  );

  // Soft bottom ground mist tie-in
  drawMistBand(buf, 32 + drift * 0.5, 56.8, 28, 2.6, mistCol, 0.72, 19);
}

function drawFloatingSkyCliff(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const bob = Math.sin(t * 1.5) * 1.7;
  const topY = 20 + bob;
  const sunRight = l.sunDir >= 0;

  // Soft cloud sea swirling far beneath the floating cliff
  const cDeep = l.shade([168, 192, 224], 0.62);
  const cMid = l.shade([216, 232, 248], 0.5);
  const cLit = l.rim(l.shade([250, 253, 255], 0.36));
  const cDrift = Math.sin(t * 0.9) * 2.2;
  buf.puff(23 + cDrift, 55, 8.5, 3.4, cDeep, cMid, cLit, cLit, l.sunDir, true, 7);
  buf.puff(39 - cDrift * 0.6, 54.5, 8.0, 3.2, cDeep, cMid, cLit, cLit, l.sunDir, true, 13);
  buf.puff(32 + cDrift * 0.4, 53.5, 6.8, 3.0, cDeep, cMid, cLit, cLit, l.sunDir, true, 19);

  // Floating orbiting rock fragments beside the main cliff
  const shard1Y = 34 + Math.sin(t * 2.1 + 1.0) * 2.2;
  const shard2Y = 38 + Math.cos(t * 1.8 + 0.5) * 2.0;
  const shard3Y = 27 + Math.sin(t * 2.4 + 2.2) * 1.6;
  const rLit = l.shade([148, 144, 152]);
  const rMid = l.shade([98, 94, 108]);
  const rDark = l.shade([54, 54, 72]);

  const drawShard = (sx: number, sy: number, rx: number, ry: number): void => {
    buf.ellipse(sx, sy + 0.7, rx, ry, rDark);
    buf.ellipse(sx - (sunRight ? -0.4 : 0.4), sy, rx * 0.85, ry * 0.72, rLit);
    buf.p(sx, sy + ry * 0.75, rDark);
  };
  drawShard(9.5, shard1Y, 2.8, 2.4);
  drawShard(54.5, shard2Y, 3.0, 2.5);
  drawShard(51, shard3Y, 1.8, 1.5);

  // Inverted craggy conical underside of the floating sky island
  const tipY = topY + 26.5;
  for (let py = Math.floor((topY + 2) * buf.s); py <= Math.ceil(tipY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - (topY + 2)) / 24.5, 0, 1);
    const hw = Math.max(0.8, 17.5 * Math.pow(1 - f, 0.78) + Math.sin(f * 15) * 1.25);
    const cx = 32 + Math.sin(f * 4.5) * 1.1;
    const ridgeX = cx + (sunRight ? -2.0 : 2.0) + Math.cos(f * 6) * 1.5;

    const x0 = Math.max(0, Math.floor((cx - hw) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((cx + hw) * buf.s));
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const onLit = sunRight ? vx >= ridgeX : vx <= ridgeX;
      const crag = Math.sin(vy * 0.7 + vx * 0.35);
      let col: RGB;
      if (f < 0.14) {
        // Warm topsoil rim band directly beneath grass
        col = l.shade([118, 78, 56]);
      } else if (onLit) {
        col = ditherPick(rMid, rLit, clamp(0.65 - f * 0.3 + crag * 0.22, 0, 1), px, py);
      } else {
        col = ditherPick(rDark, rMid, clamp(0.28 + crag * 0.18, 0, 0.65), px, py);
      }
      buf.set(px, py, col, 255);
    }
  }

  // Lush meadow grass plateau crowning the floating cliff
  const gDeep = l.shade([44, 118, 58]);
  const gMid = l.shade([78, 168, 74]);
  const gLit = l.rim(l.shade([136, 214, 96], 0.76));
  buf.ellipse(32, topY + 2.2, 18.2, 4.0, gDeep);
  buf.ellipse(32, topY + 1.1, 17.6, 3.6, gMid);
  buf.ellipse(32, topY + 0.2, 15.6, 2.5, gLit);

  // Overhanging grass lips & delicate hanging vines
  for (let vx = 16; vx <= 48; vx += 4.2) {
    const droop = 1.6 + (hash2(Math.floor(vx), 9, 4) * 2.2);
    drawLine(buf, vx, topY + 2.8, vx, topY + 2.8 + droop, gDeep, 1.2);
  }
  drawLine(buf, 18, topY + 4, 17.5, topY + 13, gMid, 1.0);
  drawLine(buf, 45.5, topY + 4, 46, topY + 11.5, gDeep, 1.0);

  // Tiny charming pine tree + cozy shrub on top of the sky island
  drawTinyPine(buf, 23.5, topY + 0.8, 10.5, l.rim(l.shade([94, 186, 98])), gMid, gDeep, sunRight);
  drawTinyPine(buf, 29.5, topY + 1.2, 7.5, gLit, gMid, gDeep, sunRight);
  buf.puff(18, topY + 0.3, 3.0, 2.1, gDeep, gMid, gLit, gLit, l.sunDir, true, 31);
  // Tiny blooming flowers on the cliff crown
  buf.p(33, topY + 0.6, [255, 224, 102]);
  buf.p(35.5, topY + 0.9, [255, 168, 198]);

  // Animated cascading waterfall pouring off the right plateau down into the clouds!
  const wDeep = l.shade([44, 148, 214], 0.68);
  const wMid = l.shade([102, 208, 248], 0.6);
  const wFoam: RGB = [242, 252, 255];
  const wfTop = topY + 0.8;
  const wfBot = 53.5;
  for (let py = Math.floor(wfTop * buf.s); py <= Math.ceil(wfBot * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - wfTop) / Math.max(1, wfBot - wfTop), 0, 1);
    const hw = 1.9 + f * 0.65;
    const cx = 40.9 + Math.sin(f * 3.0) * 0.35;
    const x0 = Math.floor((cx - hw) * buf.s);
    const x1 = Math.ceil((cx + hw) * buf.s);
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const streak = Math.sin(vx * 1.9) + Math.cos(vy * 0.65 - t * 9.0);
      const col = streak > 0.85 ? wFoam : streak > 0.05 ? wMid : wDeep;
      buf.set(px, py, col, 255);
    }
  }
  buf.ellipse(40.9, wfTop + 0.4, 2.7, 1.2, wFoam);
  // Splash foam where waterfall hits the drifting cloud bed
  const sPulse = Math.sin(t * 7.2) * 0.7;
  buf.ellipse(40.8, 53.2, 4.0 + sPulse, 1.8, wFoam, 0.92);
  buf.p(36.5, 50.5 - Math.abs(Math.sin(t * 6.0)) * 2.5, wFoam, 0.88);
  buf.p(44.5, 50.8 - Math.abs(Math.cos(t * 5.2)) * 2.2, wFoam, 0.85);
}

function drawVolcanicCrater(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const pulse = 0.86 + 0.14 * Math.sin(t * 4.5);
  const lavaStrength = clamp(0.68 + l.glow * 0.32, 0.65, 1) * pulse;
  const topY = 20;
  const baseY = 58;
  const craterHW = 7.4;

  // Rising animated ash & volcanic smoke plume billowing behind/above crater
  for (let i = 0; i < 6; i++) {
    const cyc = (t * 0.32 + i / 6) % 1;
    const sx = 32 + Math.sin(t * 1.1 + i * 1.6) * (1.8 + cyc * 4.5) + cyc * 6.0;
    const sy = 18 - cyc * 13.5;
    const rx = 4.6 + cyc * 5.0;
    const ry = 2.8 + cyc * 2.4;
    const sDeep: RGB = [38, 34, 48];
    const sMid: RGB = [72, 64, 80];
    const sLit: RGB = [98, 88, 106];
    const sUnder: RGB = mixRgb(sMid, [255, 126, 48], (1 - cyc) * lavaStrength * 0.55);
    buf.puff(sx, sy, rx, ry, sDeep, sUnder, sMid, sLit, l.sunDir, true, i * 5 + 1);
  }

  // Intense radiant crater glow halo (stronger at night)
  buf.glowHalo(
    32,
    18.5,
    22,
    15,
    [255, 98, 24],
    clamp(0.42 + l.glow * 0.58, 0.35, 1) * pulse,
    0.2,
  );

  // Dark basalt volcano cone with glowing molten lava fissures snaking down slopes
  const bLit = mixRgb(l.shade([78, 66, 76], 0.85), [168, 72, 42], lavaStrength * 0.25);
  const bMid = l.shade([44, 38, 52], 0.9);
  const bDark = l.shade([24, 22, 34], 0.94);

  const lavaCore: RGB = [255, 246, 148];
  const lavaHot: RGB = [255, 168, 38];
  const lavaRed: RGB = [228, 58, 24];

  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(baseY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - topY) / (baseY - topY), 0, 1);
    const hw = craterHW + Math.pow(f, 1.16) * 21.8 + Math.sin(f * 13) * 0.9;
    const x0 = Math.max(0, Math.floor((32 - hw) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((32 + hw) * buf.s));

    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - 32) / Math.max(1, hw);
      // Center molten lava river winding down the volcano slope
      const veinCenter = Math.sin(f * 7.8) * 0.16;
      const veinDist = Math.abs(nx - veinCenter);
      const sideVeinCenter = -0.34 - Math.sin(f * 6.2) * 0.08;
      const sideVeinDist = Math.abs(nx - sideVeinCenter);

      let col: RGB;
      const rimGlow = f < 0.16 ? (1 - f / 0.16) * lavaStrength : 0;

      if (f < 0.82 && veinDist < 0.055 + (1 - f) * 0.04) {
        const flow = Math.sin(vy * 0.65 - t * 6.5);
        col = flow > 0.45 ? lavaCore : flow > -0.2 ? lavaHot : lavaRed;
      } else if (f > 0.08 && f < 0.62 && sideVeinDist < 0.032) {
        const flow = Math.cos(vy * 0.7 - t * 5.2);
        col = flow > 0.1 ? lavaHot : lavaRed;
      } else {
        const crag = Math.sin(nx * 14 + Math.cos(f * 6) * 0.5);
        if (vx < 31) {
          col = ditherPick(bDark, bMid, clamp(0.32 + crag * 0.25, 0, 1), px, py);
        } else {
          col = ditherPick(bMid, bLit, clamp(0.45 + crag * 0.28, 0, 1), px, py);
        }
        // Subtle warm bounce lighting radiating from crater & main lava stream
        const lavaBounce = clamp((0.18 - veinDist) * 3.0, 0, 1) * (1 - f * 0.5);
        const totalWarm = clamp(rimGlow * 0.75 + lavaBounce * 0.55 * lavaStrength, 0, 0.85);
        if (totalWarm > 0.08) {
          col = mixRgb(col, lavaRed, totalWarm * 0.52);
        }
      }
      const a = f > 0.88 ? clamp(1 - (f - 0.88) / 0.16, 0.42, 1) : 1;
      buf.set(px, py, col, Math.round(a * 255));
    }
  }

  // Molten boiling magma rim inside crater top
  buf.ellipse(32, topY + 0.2, craterHW - 0.4, 2.4, lavaRed);
  buf.ellipse(32, topY - 0.2, craterHW - 1.7, 1.7, lavaHot);
  buf.ellipse(32, topY - 0.4, craterHW - 3.6, 1.0, lavaCore);

  // Rising glowing ember sparks popping from the crater
  for (let i = 0; i < 6; i++) {
    const cyc = (t * 0.85 + i * 0.19) % 1;
    const ex = 32 + Math.sin(t * 3.8 + i * 2.3) * (3.5 + cyc * 6.5);
    const ey = topY - 1.5 - cyc * 14.5;
    buf.p(ex, ey, i % 2 === 0 ? lavaCore : lavaHot, clamp(1 - cyc, 0, 1));
  }
}

/* -------------------------------------------------------------------------- */
/* Category B: Paths, Bridges & Streams (9 Hand-Crafted Stamps)               */
/* -------------------------------------------------------------------------- */

function drawWindingDirtRoad(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const topY = 15;
  const botY = 59;

  const grassDeep = l.shade([44, 108, 48]);
  const grassMid = l.shade([76, 158, 66]);
  const grassLit = l.rim(l.shade([124, 198, 86], 0.8));

  const dirtDark = l.shade([126, 86, 52]);
  const dirtMid = l.shade([178, 132, 82]);
  const dirtLit = l.rim(l.shade([216, 174, 118], 0.78));

  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(botY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - topY) / (botY - topY), 0, 1);
    const cx = perspectiveCurveX(f, 8.8, 1.35, 0.35);
    const roadHW = lerp(2.2, 13.5, Math.pow(f, 1.15));
    const vergeHW = roadHW + lerp(2.8, 10.2, f);

    const x0 = Math.max(0, Math.floor((cx - vergeHW) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((cx + vergeHW) * buf.s));

    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const dist = Math.abs(vx - cx);
      const rough = (hash2(px, py, 12) - 0.5) * 0.9;

      if (dist <= roadHW + rough * 0.55) {
        const nx = (vx - cx) / Math.max(1, roadHW);
        // Subtle twin cart ruts & sunlit central crown
        const rut = Math.exp(-Math.pow((Math.abs(nx) - 0.42) * 5.2, 2));
        const edgeShd = smoothstep(0.68, 1.0, Math.abs(nx));
        let col = ditherPick(dirtMid, dirtLit, clamp(0.65 - edgeShd * 0.65 - rut * 0.5, 0, 1), px, py);
        if (edgeShd > 0.45 || rut > 0.55) {
          col = ditherPick(col, dirtDark, clamp(Math.max(edgeShd * 0.75, rut * 0.55), 0, 1), px, py);
        }
        // Scattered pebbles
        if (hash2(px, py, 44) > 0.94 && f > 0.25) {
          col = l.shade([148, 136, 122]);
        }
        const topFade = f < 0.08 ? clamp(f / 0.08, 0.25, 1) : 1;
        buf.set(px, py, col, Math.round(topFade * 255));
      } else {
        // Lush tapered meadow verge flanking the S-curve trail
        const vg = clamp((dist - roadHW) / Math.max(1, vergeHW - roadHW), 0, 1);
        const tuft = Math.sin(vx * 0.9 + vy * 0.4);
        const col =
          vg < 0.22
            ? ditherPick(grassDeep, grassMid, tuft > 0 ? 0.6 : 0.2, px, py)
            : ditherPick(grassMid, grassLit, clamp(0.5 + tuft * 0.35 - vg * 0.45, 0, 1), px, py);
        const topFade = f < 0.1 ? clamp(f / 0.1, 0.25, 1) : 1;
        const a = (vg > 0.8 ? clamp(1 - (vg - 0.8) / 0.22, 0.35, 1) : 1) * topFade;
        buf.set(px, py, col, Math.round(a * 255));
      }
    }
  }

  // Tiny swaying grass blades & cheerful wildflowers framing foreground curves
  const sway = Math.sin(t * 2.0) * 1.1;
  const flowerCoords: readonly { f: number; side: number; col: RGB }[] = [
    { f: 0.45, side: -1, col: [255, 224, 96] },
    { f: 0.58, side: 1, col: [255, 248, 224] },
    { f: 0.74, side: -1, col: [255, 174, 198] },
    { f: 0.84, side: 1, col: [255, 218, 92] },
    { f: 0.91, side: -1, col: [184, 214, 255] },
  ];
  for (const fl of flowerCoords) {
    const vy = lerp(topY, botY, fl.f);
    const cx = perspectiveCurveX(fl.f, 8.8, 1.35, 0.35);
    const rHW = lerp(2.2, 13.5, Math.pow(fl.f, 1.15));
    const fx = cx + fl.side * (rHW + 2.4);
    drawLine(buf, fx, vy, fx + sway, vy - 2.4, grassDeep, 0.9);
    buf.p(fx + sway, vy - 2.6, fl.col);
  }
  // Two drifting warm pollen/breeze motes above the winding country trail
  for (let i = 0; i < 2; i++) {
    const mx = 22 + ((t * 5.5 + i * 15) % 24);
    const my = 34 + i * 11 + Math.sin(t * 3.1 + i * 2.0) * 2.6;
    buf.p(mx, my, [255, 246, 178], 0.85);
  }
}

function drawCobblestoneLane(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  _t: number,
): void {
  const topY = 16;
  const botY = 59;
  const sunShift = l.sunDir * 3.0;

  const mortar = l.shade([58, 62, 68]);
  const curbLit = l.shade([174, 172, 166]);
  const curbDark = l.shade([92, 94, 102]);
  const moss = l.shade([72, 148, 66]);
  const stoneTones: readonly RGB[] = [
    l.shade([184, 180, 174]),
    l.shade([162, 160, 158]),
    l.shade([198, 190, 176]),
    l.shade([142, 144, 150]),
  ];

  // Fill organic lane bed + side curbs + mossy grass fringe
  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(botY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - topY) / (botY - topY), 0, 1);
    const cx = perspectiveCurveX(f, 4.8, 1.0, 0.2);
    const hw = lerp(4.2, 19.5, Math.pow(f, 1.06));
    const x0 = Math.max(0, Math.floor((cx - hw - 3.5) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((cx + hw + 3.5) * buf.s));
    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const d = Math.abs(vx - cx);
      const topFade = f < 0.08 ? clamp(f / 0.08, 0.28, 1) : 1;
      if (d <= hw) {
        buf.set(px, py, mortar, Math.round(topFade * 255));
      } else if (d <= hw + 1.8) {
        buf.set(px, py, vx < cx ? curbLit : curbDark, Math.round(topFade * 255));
      } else {
        const gf = (d - hw - 1.8) / 1.7;
        buf.set(px, py, gf < 0.5 ? moss : l.shade([46, 102, 52]), Math.round((1 - gf * 0.45) * topFade * 255));
      }
    }
  }

  // Perspective-foreshortened interlocking staggered cobblestones
  let vy = topY + 0.5;
  let row = 0;
  while (vy < botY) {
    const f = clamp((vy - topY) / (botY - topY), 0, 1);
    const rowH = lerp(1.6, 4.2, f);
    const cx = perspectiveCurveX(f, 4.8, 1.0, 0.2);
    const hw = lerp(4.0, 18.8, Math.pow(f, 1.06));
    const cols = 6;
    const tileW = (hw * 2) / cols;
    const stagger = (row % 2) * (tileW * 0.5);

    for (let c = -1; c <= cols; c++) {
      const sx = cx - hw + c * tileW + stagger;
      const left = Math.max(cx - hw + 0.3, sx + 0.35);
      const right = Math.min(cx + hw - 0.3, sx + tileW - 0.35);
      if (right - left < 0.9) continue;

      const midX = (left + right) * 0.5;
      const toneIdx = Math.floor(hash2(c + 10, row, 7) * stoneTones.length) % stoneTones.length;
      let col = stoneTones[toneIdx];

      // Diagonal dappled sunlight bands across the old lane
      const sunWave = Math.sin((vy - midX * 0.55 + sunShift) * 0.25);
      if (sunWave > 0.38 && l.dayFactor > 0.25) {
        col = mixRgb(col, l.rim([255, 244, 206]), 0.36 * l.dayFactor);
      } else if (sunWave < -0.5) {
        col = mixRgb(col, curbDark, 0.28);
      }

      buf.rect(left, vy + 0.35, right - left, Math.max(0.8, rowH - 0.75), col);
      // Crisp sunlit top bevel edge on closer stones
      if (f > 0.32) {
        drawLine(buf, left + 0.3, vy + 0.4, right - 0.3, vy + 0.4, l.rim(col), 0.7, 0.65);
      }
      // Subtle moss tucked in occasional mortar cracks
      if (hash2(c + 4, row, 21) > 0.8 && (c === 0 || c === cols - 1 || f > 0.5)) {
        buf.p(left, vy + rowH * 0.5, moss, 0.92);
      }
    }
    vy += rowH;
    row++;
  }
}

function drawSteppingStones(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const wDeep = l.shade([34, 114, 168], 0.76);
  const wMid = l.shade([68, 174, 224], 0.66);
  const wLit = l.rim(l.shade([148, 224, 250], 0.56));
  const wFoam: RGB = [240, 252, 255];

  const grassDark = l.shade([42, 102, 48]);
  const grassLit = l.shade([86, 172, 74]);

  // Organic curved river channel framing the stepping stones
  for (let py = Math.floor(20 * buf.s); py <= Math.ceil(58 * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - 20) / 38, 0, 1);
    const wave = Math.sin(f * 3.8 + 0.6) * 4.5;
    const halfW = 19 + Math.sin(f * Math.PI) * 9.5;
    const cx = 32 + wave * 0.45;
    const x0 = Math.max(0, Math.floor((cx - halfW) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((cx + halfW) * buf.s));

    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = Math.abs(vx - cx) / halfW;
      // Soft mossy green grassy banks on top-left & bottom-right corners
      if (nx > 0.82 && Math.sin(vy * 0.35 + vx * 0.15) > -0.25) {
        const gf = (nx - 0.82) / 0.18;
        buf.set(px, py, gf < 0.45 ? grassLit : grassDark, Math.round(clamp(1.15 - gf * 0.6, 0.5, 1) * 255));
        continue;
      }
      // Animated flowing brook ripples
      const flow = Math.sin(vy * 0.58 - t * 4.2 + Math.sin(vx * 0.3) * 2.0);
      const col =
        flow > 0.72
          ? ditherPick(wMid, wLit, (flow - 0.72) / 0.28, px, py)
          : nx > 0.62
            ? ditherPick(wDeep, wMid, 0.72, px, py)
            : ditherPick(wDeep, wMid, clamp(0.42 + flow * 0.32, 0, 1), px, py);
      buf.set(px, py, col, Math.round(clamp(1.15 - nx * 0.35, 0.72, 1) * 255));
    }
  }

  // Animated bright water current glint lines flowing between stones
  for (let i = 0; i < 6; i++) {
    const prog = (t * 0.45 + i * 0.18) % 1;
    const rx = 14 + (i % 3) * 14 + Math.sin(prog * 6 + i) * 2.0;
    const ry = 23 + prog * 32;
    drawLine(buf, rx - 2.0, ry, rx + 2.0, ry, wFoam, 0.85, (1 - Math.abs(prog - 0.5) * 1.9) * 0.75);
  }

  // 6 sculpted flat stepping stones winding rhythmically across the stream
  const stones = [
    { x: 24, y: 26, rx: 4.5, ry: 2.3 },
    { x: 35, y: 31, rx: 5.2, ry: 2.6 },
    { x: 26, y: 37, rx: 5.8, ry: 2.8 },
    { x: 38, y: 42.5, rx: 6.2, ry: 3.1 },
    { x: 25, y: 48.5, rx: 6.8, ry: 3.3 },
    { x: 36, y: 54, rx: 7.4, ry: 3.5 },
  ];
  const sDark = l.shade([72, 82, 96]);
  const sMid = l.shade([148, 152, 156]);
  const sLit = l.rim(l.shade([212, 208, 198]));

  for (const st of stones) {
    // Swirling white foam crescent hugging upstream edge of stone
    const foamPulse = 0.72 + 0.25 * Math.sin(t * 4.5 + st.x * 0.4);
    buf.ellipse(st.x, st.y - 0.5, st.rx + 1.3, st.ry + 0.8, wFoam, foamPulse * 0.65);
    // Wet dark rock side skirt
    buf.ellipse(st.x, st.y + 1.3, st.rx, st.ry, sDark);
    // Flat stepped top face
    buf.ellipse(st.x, st.y, st.rx, st.ry * 0.85, sMid);
    buf.ellipse(st.x - 0.7, st.y - 0.5, st.rx * 0.72, st.ry * 0.52, sLit);
  }
}

function drawWoodenBoardwalk(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const wDeep = l.shade([30, 88, 138], 0.8);
  const wMid = l.shade([58, 138, 186], 0.7);
  const wRim = l.rim(l.shade([148, 212, 240], 0.58));

  // Calm shimmering lake water beneath the boardwalk pilings
  buf.ellipse(32, 47, 29, 12.2, wDeep, 0.94);
  buf.ellipse(32, 45, 25, 9.2, wMid, 0.6);

  // Animated water ripple arcs underneath
  const rShift = Math.sin(t * 2.2) * 2.6;
  drawLine(buf, 10 + rShift, 52, 25 + rShift, 52, wRim, 1.0, 0.68);
  drawLine(buf, 35 - rShift, 54, 52 - rShift, 54, wRim, 1.0, 0.72);
  drawLine(buf, 16 - rShift * 0.7, 46, 28 - rShift * 0.7, 46, wRim, 0.85, 0.55);

  // Timber colors
  const woodLit = l.rim(l.shade([196, 144, 92], 0.72));
  const woodMid = l.shade([154, 104, 62]);
  const woodDark = l.shade([92, 58, 34]);
  const postTop = l.rim(l.shade([168, 118, 72], 0.75));
  const postDark = l.shade([68, 42, 26]);
  const rope = l.shade([196, 162, 108]);
  const ropeDark = l.shade([118, 86, 48]);

  // 4 vertical timber pilings standing in water with wavy reflections
  const pilings = [
    { x: 10, top: 24, bot: 51, w: 3.2 },
    { x: 24, top: 26, bot: 52, w: 3.2 },
    { x: 39, top: 27, bot: 53, w: 3.2 },
    { x: 52, top: 25, bot: 51, w: 3.2 },
  ];
  for (const p of pilings) {
    // Under-deck piling leg + wavy water reflection
    buf.rect(p.x - p.w * 0.5, 38, p.w, p.bot - 38, postDark);
    const refWave = Math.sin(t * 3.8 + p.x) * 1.1;
    drawLine(buf, p.x + refWave, p.bot, p.x - refWave * 0.6, p.bot + 4.5, postDark, 1.6, 0.5);
    // White water foam ring at piling base
    drawLine(buf, p.x - 2.6, p.bot - 0.5, p.x + 2.6, p.bot - 0.5, wRim, 0.9, 0.8);
  }

  // Heavy horizontal deck rim beam
  buf.rect(4, 38.2, 56, 3.6, woodDark);
  buf.rect(4, 37.0, 56, 1.8, woodMid);

  // Slatted 3/4-perspective boardwalk planks
  const numPlanks = 14;
  for (let i = 0; i < numPlanks; i++) {
    const px = 4.5 + i * 3.95;
    const shade = (i % 3 === 0 ? woodLit : i % 3 === 1 ? woodMid : mixRgb(woodMid, woodDark, 0.25));
    buf.rect(px, 31.2, 3.2, 6.2, shade);
    drawLine(buf, px, 31.4, px + 3.0, 31.4, woodLit, 0.8, 0.72);
    // Tiny iron nail heads
    buf.p(px + 1.0, 32.5, postDark);
    buf.p(px + 2.2, 36.2, postDark);
  }

  // Upper rope-railing posts protruding above planks
  for (const p of pilings) {
    buf.rect(p.x - p.w * 0.5, p.top, p.w, 33.5 - p.top, woodMid);
    buf.rect(p.x + p.w * 0.05, p.top, p.w * 0.45, 33.5 - p.top, postDark);
    buf.rect(p.x - p.w * 0.5 - 0.3, p.top - 1.0, p.w + 0.6, 1.8, postTop);
  }

  // Draped catenary hemp ropes connecting the railing posts
  for (let i = 0; i < pilings.length - 1; i++) {
    const a = pilings[i];
    const b = pilings[i + 1];
    const steps = 16;
    for (let s = 0; s < steps; s++) {
      const f0 = s / steps;
      const f1 = (s + 1) / steps;
      const sag0 = Math.sin(f0 * Math.PI) * 3.2;
      const sag1 = Math.sin(f1 * Math.PI) * 3.2;
      const x0 = lerp(a.x, b.x, f0);
      const y0 = lerp(a.top + 3.2, b.top + 3.2, f0) + sag0;
      const x1 = lerp(a.x, b.x, f1);
      const y1 = lerp(a.top + 3.2, b.top + 3.2, f1) + sag1;
      drawLine(buf, x0, y0 + 0.8, x1, y1 + 0.8, ropeDark, 0.9);
      drawLine(buf, x0, y0, x1, y1, rope, 1.15);
    }
  }
}

function drawShrineToriiSteps(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const flicker = 0.86 + 0.14 * Math.sin(t * 7.2 + Math.cos(t * 11.4));
  const glow = l.glow * flicker;

  // Lush emerald & soft sakura foliage canopy framing behind the Torii gate
  const fDeep = l.shade([36, 92, 52]);
  const fMid = l.shade([68, 146, 72]);
  const fLit = l.rim(l.shade([114, 194, 92], 0.8));
  const sDeep = l.shade([174, 88, 118]);
  const sMid = l.shade([232, 144, 174]);
  const sLit = l.rim(l.shade([255, 212, 226], 0.65));

  buf.puff(15, 25, 10, 8, fDeep, fMid, fLit, fLit, l.sunDir, true, 7);
  buf.puff(49, 25, 10, 8, fDeep, fMid, fLit, fLit, l.sunDir, true, 11);
  buf.puff(17, 17, 7.5, 5.5, sDeep, sMid, sLit, sLit, l.sunDir, true, 13);
  buf.puff(47, 18, 7.2, 5.2, sDeep, sMid, sLit, sLit, l.sunDir, true, 17);

  // Mossy stone steps ascending in perspective from bottom (y=59) up to the gate (y=32)
  const stDark = l.shade([82, 88, 96]);
  const stMid = l.shade([136, 140, 144]);
  const stLit = l.rim(l.shade([186, 186, 182], 0.78));
  const moss = l.shade([68, 148, 66]);

  const numSteps = 8;
  for (let i = 0; i < numSteps; i++) {
    const f = i / (numSteps - 1);
    const sy = lerp(33, 56.5, f);
    const hw = lerp(11.5, 21.5, f);
    const stepH = lerp(2.6, 3.6, f);
    // Side stone curb blocks
    buf.rect(32 - hw - 2.2, sy, 2.4, stepH + 0.5, stDark);
    buf.rect(32 + hw - 0.2, sy, 2.4, stepH + 0.5, stDark);
    // Step tread + riser
    const treadCol = mixRgb(stLit, [255, 196, 108], glow * 0.24 * (1 - Math.abs(f - 0.45)));
    buf.rect(32 - hw, sy, hw * 2, stepH * 0.55, treadCol);
    buf.rect(32 - hw, sy + stepH * 0.55, hw * 2, stepH * 0.45, stMid);
    drawLine(buf, 32 - hw, sy + stepH, 32 + hw, sy + stepH, stDark, 0.8);
    if (i % 2 === 0) {
      buf.p(32 - hw + 1.5, sy + 0.5, moss);
      buf.p(32 + hw - 1.5, sy + 0.5, moss);
    }
  }

  // Iconic vermilion-red Torii gate perched atop the stairway
  const redLit = l.rim(l.shade([232, 68, 48], 0.65));
  const redMid = l.shade([196, 42, 34]);
  const redDark = l.shade([132, 26, 26]);
  const capBlack = l.shade([36, 34, 44]);

  // Twin pillars (hashira) with dark stone bases (kamebara)
  for (const px of [21.5, 38.5]) {
    buf.rect(px, 16, 4.0, 17, redMid);
    buf.rect(px, 16, 1.4, 17, redLit);
    buf.rect(px + 2.8, 16, 1.2, 17, redDark);
    buf.rect(px - 0.7, 30.5, 5.4, 3.0, capBlack);
  }
  // Lower tie beam (nuki) with protruding ends
  buf.rect(16.5, 20.5, 31, 2.6, redMid);
  buf.rect(16.5, 20.5, 31, 0.9, redLit);
  // Central tablet (gakuzuka) with gold inscription mark
  buf.rect(29.8, 16.0, 4.4, 5.2, capBlack);
  buf.rect(31.2, 17.2, 1.6, 2.8, l.shade([238, 198, 92], 0.55));
  // Sweeping upturned top lintel (kasagi & shimaki)
  buf.rect(14.0, 14.2, 36, 2.4, redMid);
  buf.rect(13.0, 12.6, 38, 1.8, capBlack);
  // Subtle upturned outer ear tips
  drawLine(buf, 11.5, 11.8, 14.0, 13.0, capBlack, 1.6);
  drawLine(buf, 50.0, 13.0, 52.5, 11.8, capBlack, 1.6);

  // Pair of glowing stone tōrō lanterns flanking the stairs
  for (const lx of [11.5, 52.5]) {
    if (glow > 0.08) {
      buf.glowHalo(lx, 41.5, 14, 12, [255, 184, 54], glow * 0.85, 0.25);
    }
    buf.rect(lx - 2.6, 51.5, 5.2, 3.2, stDark);
    buf.rect(lx - 1.4, 44.5, 2.8, 7.2, stMid);
    buf.rect(lx - 2.4, 39.5, 4.8, 5.0, stDark);
    const flame = mixRgb(l.shade([72, 76, 86]), [255, 220, 96], glow);
    buf.rect(lx - 1.4, 40.5, 2.8, 3.0, flame);
    if (glow > 0.14) {
      buf.ellipse(lx, 41.9, 1.1, 1.2, [255, 255, 228], glow);
    }
    // Lantern roof cap
    buf.rect(lx - 3.6, 38.0, 7.2, 1.8, stLit);
    buf.rect(lx - 2.0, 36.8, 4.0, 1.2, stMid);
  }

  // Animated drifting sakura petals falling across the steps
  for (let i = 0; i < 4; i++) {
    const cyc = (t * 0.35 + i * 0.25) % 1;
    const px = 14 + i * 11 + Math.sin(t * 2.2 + i * 2.0) * 3.5;
    const py = 12 + cyc * 45;
    buf.p(px, py, i % 2 === 0 ? sLit : sMid, clamp(1 - cyc * 0.4, 0.3, 1));
  }
}

function drawWindingStream(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const topY = 15;
  const botY = 59;

  const grassDeep = l.shade([42, 108, 52]);
  const grassMid = l.shade([76, 162, 72]);
  const grassLit = l.rim(l.shade([124, 202, 92], 0.8));
  const bankLit = l.shade([168, 134, 92]);
  const bankDark = l.shade([114, 86, 58]);

  const wDeep = l.shade([24, 106, 164], 0.72);
  const wMid = l.shade([58, 168, 224], 0.64);
  const wLit = l.rim(l.shade([148, 224, 250], 0.56));
  const wFoam: RGB = [242, 252, 255];

  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(botY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - topY) / (botY - topY), 0, 1);
    const cx = perspectiveCurveX(f, 9.2, 1.45, -0.3);
    const streamHW = lerp(2.2, 13.0, Math.pow(f, 1.1));
    const bankHW = streamHW + lerp(1.2, 3.2, f);
    const grassHW = bankHW + lerp(2.8, 9.4, f);

    const x0 = Math.max(0, Math.floor((cx - grassHW) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((cx + grassHW) * buf.s));

    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const dist = Math.abs(vx - cx);
      const topFade = f < 0.1 ? clamp(f / 0.1, 0.25, 1) : 1;
      if (dist <= streamHW) {
        const nx = dist / Math.max(1, streamHW);
        const ripple = Math.sin(vy * 0.62 - t * 4.6 + nx * 3.8);
        let col: RGB;
        if (ripple > 0.8 && nx < 0.82) col = wLit;
        else if (nx > 0.72) col = ditherPick(wMid, wLit, 0.35 + ripple * 0.25, px, py);
        else col = ditherPick(wDeep, wMid, clamp(0.45 + ripple * 0.35 + nx * 0.25, 0, 1), px, py);
        buf.set(px, py, col, Math.round(topFade * 255));
      } else if (dist <= bankHW) {
        const peb = hash2(px, py, 33);
        const col = peb > 0.65 ? l.shade([148, 144, 140]) : ditherPick(bankDark, bankLit, peb, px, py);
        buf.set(px, py, col, Math.round(topFade * 255));
      } else {
        const gf = clamp((dist - bankHW) / Math.max(1, grassHW - bankHW), 0, 1);
        const tuft = Math.sin(vx * 0.8 + vy * 0.4);
        const col = ditherPick(grassMid, gf < 0.28 ? grassDeep : grassLit, clamp(0.4 + tuft * 0.3, 0, 1), px, py);
        const a = (gf > 0.82 ? clamp(1 - (gf - 0.82) / 0.2, 0.35, 1) : 1) * topFade;
        buf.set(px, py, col, Math.round(a * 255));
      }
    }
  }

  // Animated flowing sunlit foam ribbons & drifting blossom petals along the S-curve!
  for (let i = 0; i < 4; i++) {
    const f = (t * 0.24 + i * 0.25) % 1;
    const vy = lerp(topY + 2, botY - 2, f);
    const cx = perspectiveCurveX(f, 9.2, 1.45, -0.3);
    const hw = lerp(2.2, 13.0, Math.pow(f, 1.1));
    const off = Math.sin(f * 10 + i * 2.1) * (hw * 0.45);
    drawLine(buf, cx + off - 1.5, vy, cx + off + 1.5, vy, wFoam, 0.85, 0.85);
    // Tiny pink petal floating downstream
    buf.p(cx - off * 0.6, vy + 1.2, i % 2 === 0 ? [255, 206, 224] : [255, 248, 250], 0.95);
  }
}

function drawCanalLanternBank(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const flicker = 0.86 + 0.14 * Math.sin(t * 6.5 + Math.sin(t * 10.2));
  const glow = clamp(0.32 + l.glow * 0.68, 0.3, 1) * flicker;

  // Lush dark garden foliage peeking along top canal terrace
  const fDeep = l.shade([30, 68, 52], 0.85);
  const fMid = l.shade([54, 108, 68], 0.8);
  const fLit = l.shade([88, 152, 82], 0.75);
  buf.puff(12, 31, 9, 5.5, fDeep, fMid, fLit, fLit, l.sunDir, true, 5);
  buf.puff(52, 30, 9.5, 5.5, fDeep, fMid, fLit, fLit, l.sunDir, true, 9);

  // Historic coursed stone canal embankment quay wall
  const sLit = l.shade([148, 150, 156]);
  const sMid = l.shade([102, 106, 118]);
  const sDark = l.shade([62, 66, 82]);
  const moss = l.shade([56, 126, 66]);

  buf.rect(4, 33, 56, 11, sMid);
  buf.rect(4, 31.8, 56, 1.8, sLit);
  // Stone block seams across the quay wall
  for (let row = 0; row < 3; row++) {
    const ry = 34 + row * 3.4;
    drawLine(buf, 4, ry, 60, ry, sDark, 0.8);
    const offset = (row % 2) * 4;
    for (let bx = 8 + offset; bx < 58; bx += 8) {
      drawLine(buf, bx, ry, bx, ry + 3.4, sDark, 0.75);
    }
  }
  // Damp mossy tide mark along canal waterline
  drawLine(buf, 4, 42.6, 60, 42.6, moss, 1.4, 0.82);

  // Shimmering canal water plane below the quay wall
  const wDeep = l.shade([22, 54, 88], 0.88);
  const wMid = l.shade([38, 86, 126], 0.8);
  buf.rect(4, 44, 56, 14.5, wDeep);
  for (let i = 0; i < 6; i++) {
    const ry = 46 + i * 2.2;
    const rx = 8 + ((i * 11 + t * 5) % 44);
    drawLine(buf, rx - 3, ry, rx + 3, ry, wMid, 0.85, 0.55);
  }

  // Timber lantern posts framing the canal bank
  const woodDark = l.shade([56, 38, 30]);
  const posts = [7, 32, 57];
  for (const px of posts) {
    buf.rect(px - 1.2, 17, 2.4, 16, woodDark);
    buf.rect(px - 2.0, 16.2, 4.0, 1.2, sLit);
  }

  // Draped lantern cord + 4 balanced red/gold paper lanterns casting shimmering water reflections!
  const lanterns: readonly { x: number; y: number; red: boolean }[] = [
    { x: 14.5, y: 22.8, red: true },
    { x: 24.5, y: 22.8, red: false },
    { x: 39.5, y: 22.8, red: true },
    { x: 49.5, y: 22.8, red: false },
  ];

  // Graceful sagging catenary wires spanning between posts [7..32] and [32..57]
  for (const [xA, xB] of [[7, 32], [32, 57]] as const) {
    for (let s = 0; s < 14; s++) {
      const f0 = s / 14;
      const f1 = (s + 1) / 14;
      const y0 = 18.0 + Math.sin(f0 * Math.PI) * 2.8;
      const y1 = 18.0 + Math.sin(f1 * Math.PI) * 2.8;
      drawLine(buf, lerp(xA, xB, f0), y0, lerp(xA, xB, f1), y1, [42, 38, 48], 0.9);
    }
  }

  for (const ln of lanterns) {
    const sway = Math.sin(t * 2.1 + ln.x * 0.25) * 0.65;
    const lx = ln.x + sway;
    const wireF = ln.x < 32 ? (ln.x - 7) / 25 : (ln.x - 32) / 25;
    const wireY = 18.0 + Math.sin(wireF * Math.PI) * 2.8;
    drawLine(buf, ln.x, wireY, lx, ln.y - 2.3, [48, 44, 54], 0.85);

    const haloCol: RGB = ln.red ? [255, 118, 54] : [255, 206, 74];
    const outerCol: RGB = ln.red ? [224, 48, 36] : [248, 172, 46];
    const coreCol: RGB = ln.red ? [255, 206, 98] : [255, 250, 188];

    // Warm radiant glow halo (much richer at night)
    buf.glowHalo(lx, ln.y, 11.5, 10.0, haloCol, glow * 0.88, 0.22);

    // Lantern caps & fuller rounded body
    buf.rect(lx - 1.8, ln.y - 2.6, 3.6, 0.9, woodDark);
    buf.rect(lx - 1.8, ln.y + 2.2, 3.6, 0.9, woodDark);
    buf.ellipse(lx, ln.y, 2.7, 2.6, outerCol);
    buf.ellipse(lx, ln.y, 1.5, 1.6, coreCol);

    // Shimmering broken water reflection ribbons dancing directly underneath
    for (let r = 0; r < 5; r++) {
      const ry = 45.2 + r * 2.4;
      const rw = lerp(3.6, 1.6, r / 5) + Math.sin(t * 4.5 + r + ln.x) * 1.1;
      const rx = lx + Math.sin(t * 3.2 + r * 1.4) * 1.4;
      drawLine(buf, rx - rw, ry, rx + rw, ry, r < 2 ? coreCol : haloCol, 0.95, glow * (0.76 - r * 0.12));
    }
  }
}

function drawStoneStairway(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  _t: number,
): void {
  const numSteps = 10;
  const stDark = l.shade([78, 84, 96]);
  const stMid = l.shade([134, 138, 146]);
  const stLit = l.rim(l.shade([196, 194, 188], 0.78));
  const wallDark = l.shade([68, 72, 82]);
  const wallMid = l.shade([112, 118, 126]);
  const moss = l.shade([68, 152, 66]);
  const mossLit = l.rim(l.shade([118, 196, 86], 0.8));

  for (let i = 0; i < numSteps; i++) {
    const f = i / (numSteps - 1);
    const sy = lerp(15.5, 56.5, f);
    // Gentle scenic curve climbing from bottom-left up toward top-right
    const cx = lerp(42, 23, Math.pow(f, 0.9)) + Math.sin(f * Math.PI) * 3.5;
    const hw = lerp(6.8, 16.5, f);
    const stepH = lerp(2.8, 4.4, f);

    // Stepped low mossy parapet walls flanking both edges
    const wallW = lerp(2.8, 4.2, f);
    // Left parapet
    buf.rect(cx - hw - wallW, sy - 2.2, wallW, stepH + 3.2, wallMid);
    buf.rect(cx - hw - wallW, sy - 2.5, wallW, 1.4, stLit);
    buf.rect(cx - hw - wallW, sy - 2.8, wallW * 0.85, 1.2, i % 2 === 0 ? mossLit : moss);
    // Right parapet
    buf.rect(cx + hw, sy - 2.2, wallW, stepH + 3.2, wallDark);
    buf.rect(cx + hw, sy - 2.5, wallW, 1.4, stMid);
    if (i % 3 !== 0) {
      buf.rect(cx + hw + 0.4, sy - 2.8, wallW * 0.8, 1.2, moss);
    }

    // Main curved stone step tread + shaded riser
    buf.rect(cx - hw, sy, hw * 2, stepH * 0.56, stLit);
    buf.rect(cx - hw, sy + stepH * 0.56, hw * 2, stepH * 0.44, stMid);
    drawLine(buf, cx - hw, sy + stepH, cx + hw, sy + stepH, stDark, 0.85);
    // Block joints breaking wide steps into individual cut stones
    const segs = i > 4 ? 3 : 2;
    for (let s = 1; s < segs; s++) {
      const jx = cx - hw + (hw * 2 * s) / segs;
      drawLine(buf, jx, sy, jx, sy + stepH, stDark, 0.75, 0.65);
    }
    // Lush moss tufts & tiny flowers spilling over edges
    if (i % 2 === 1) {
      buf.ellipse(cx - hw + 1.5, sy + 0.8, 2.2, 1.1, moss);
    }
    if (i === 4 || i === 7) {
      buf.p(cx + hw + 1.6, sy - 2.8, [255, 224, 102]);
      buf.p(cx - hw - 1.5, sy - 2.9, [255, 248, 232]);
    }
    if (i === 6) {
      buf.p(cx - hw - 2.2, sy - 1.5, [202, 178, 255]);
    }
  }
}

function drawSakuraPetalPath(
  buf: NatureStampBufLike,
  l: NatureStampLightLike,
  t: number,
): void {
  const topY = 16;
  const botY = 59;

  const grassDeep = l.shade([46, 114, 58]);
  const grassMid = l.shade([78, 166, 76]);
  const grassLit = l.rim(l.shade([124, 202, 92], 0.8));

  const pDeep = l.shade([214, 114, 148]);
  const pMid = l.shade([244, 176, 200]);
  const pLit = l.rim(l.shade([255, 228, 238], 0.62));
  const pWhite = l.rim([255, 248, 250]);

  const stoneMid = l.shade([168, 164, 162]);
  const stoneLit = l.rim(l.shade([214, 208, 202], 0.76));
  const stoneDark = l.shade([114, 110, 114]);

  // Curved garden bed bordered heavily with soft fallen cherry blossom petals
  for (let py = Math.floor(topY * buf.s); py <= Math.ceil(botY * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = clamp((vy - topY) / (botY - topY), 0, 1);
    const cx = perspectiveCurveX(f, 6.2, 1.15, 0.5);
    const pathHW = lerp(3.4, 13.5, Math.pow(f, 1.08));
    const grassHW = pathHW + lerp(2.8, 9.5, f);

    const x0 = Math.max(0, Math.floor((cx - grassHW) * buf.s));
    const x1 = Math.min(buf.size - 1, Math.ceil((cx + grassHW) * buf.s));

    for (let px = x0; px <= x1; px++) {
      const vx = (px + 0.5) / buf.s;
      const dist = Math.abs(vx - cx);
      const r = hash2(px, py, 71);
      const topFade = f < 0.1 ? clamp(f / 0.1, 0.25, 1) : 1;
      if (dist <= pathHW) {
        // Soft carpet of pale pink petals under flagstones
        const col = r > 0.72 ? pWhite : r > 0.35 ? pLit : pMid;
        buf.set(px, py, col, Math.round(topFade * 255));
      } else {
        const gf = clamp((dist - pathHW) / Math.max(1, grassHW - pathHW), 0, 1);
        const petalSprinkle = r > 0.52 + gf * 0.42;
        const col = petalSprinkle
          ? r > 0.85
            ? pLit
            : pDeep
          : gf < 0.25
            ? grassDeep
            : ditherPick(grassMid, grassLit, clamp(0.5 - gf * 0.4, 0, 1), px, py);
        const a = (gf > 0.82 ? clamp(1 - (gf - 0.82) / 0.2, 0.35, 1) : 1) * topFade;
        buf.set(px, py, col, Math.round(a * 255));
      }
    }
  }

  // Flagstone walkway emerging gently through the pink blossom carpet
  const stones = [
    { f: 0.14, rx: 3.4, ry: 1.8, off: 0.2 },
    { f: 0.29, rx: 4.5, ry: 2.2, off: -0.9 },
    { f: 0.45, rx: 5.8, ry: 2.7, off: 1.1 },
    { f: 0.62, rx: 7.2, ry: 3.2, off: -0.8 },
    { f: 0.79, rx: 8.6, ry: 3.7, off: 1.2 },
    { f: 0.94, rx: 10.2, ry: 4.1, off: -0.4 },
  ];
  for (const st of stones) {
    const vy = lerp(topY, botY, st.f);
    const cx = perspectiveCurveX(st.f, 6.2, 1.15, 0.5) + st.off;
    buf.ellipse(cx, vy + 0.9, st.rx, st.ry, stoneDark);
    buf.ellipse(cx, vy, st.rx, st.ry * 0.86, stoneMid);
    buf.ellipse(cx - 0.6, vy - 0.4, st.rx * 0.72, st.ry * 0.56, stoneLit);
    // Scattered pink petals resting on top of each flagstone
    buf.p(cx + st.rx * 0.4, vy - 0.2, pLit);
    buf.p(cx - st.rx * 0.45, vy + 0.4, pWhite);
  }

  // Animated tumbling sakura petals drifting softly through the air!
  for (let i = 0; i < 8; i++) {
    const cyc = (t * 0.34 + i * 0.125) % 1;
    const px = 12 + ((i * 7 + cyc * 32) % 44) + Math.sin(t * 2.4 + i * 1.9) * 3.0;
    const py = 12 + cyc * 46;
    const col = i % 3 === 0 ? pWhite : i % 3 === 1 ? pLit : pMid;
    buf.p(px, py, col, clamp(1 - Math.abs(cyc - 0.5) * 1.4, 0.35, 1));
    if (i % 2 === 0) {
      drawSparkle(buf, px, py, 0.9, pWhite, 0.28);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Renderer Dispatch & Standalone Render Helper                               */
/* -------------------------------------------------------------------------- */

export const NATURE_STAMP_RENDERERS: Record<
  NatureStampId,
  (buf: NatureStampBufLike, light: NatureStampLightLike, time: number) => void
> = {
  "fuji-volcano": drawFujiVolcano,
  "karst-spire": drawKarstSpire,
  "canyon-mesa": drawCanyonMesa,
  "alpine-ridge": drawAlpineRidge,
  "misty-pine-range": drawMistyPineRange,
  "floating-sky-cliff": drawFloatingSkyCliff,
  "volcanic-crater": drawVolcanicCrater,
  "winding-dirt-road": drawWindingDirtRoad,
  "cobblestone-lane": drawCobblestoneLane,
  "stepping-stones": drawSteppingStones,
  "wooden-boardwalk": drawWoodenBoardwalk,
  "shrine-torii-steps": drawShrineToriiSteps,
  "winding-stream": drawWindingStream,
  "canal-lantern-bank": drawCanalLanternBank,
  "stone-stairway": drawStoneStairway,
  "sakura-petal-path": drawSakuraPetalPath,
};

/**
 * Render any nature stamp directly onto a standalone transparent RGBA buffer.
 * Fully SSR-safe and ideal for unit tests, tooling, and contact-sheet exports.
 */
export function renderNatureStampStandalone(
  id: NatureStampId,
  resolution: 32 | 64 = 64,
  hour = 11,
  time = 0,
): { width: number; height: number; data: Uint8ClampedArray } {
  const buf = new NatureStampBuf(resolution);
  const light = computeStampLight(hour);
  const drawFn = NATURE_STAMP_RENDERERS[id];
  if (drawFn) drawFn(buf, light, time);
  return { width: resolution, height: resolution, data: buf.data };
}
