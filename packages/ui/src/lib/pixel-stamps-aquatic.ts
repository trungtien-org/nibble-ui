/**
 * Nibble UI — Reusable Aquatic & Cut-Out Prop Pixel Art Stamp Library (v0.21)
 *
 * 20 self-contained, Bayer 4x4 dithered pixel art stamps crafted on a virtual
 * 64x64 grid (supports both 32x32 and 64x64 RGBA output buffers) with
 * continuous 24-hour diurnal lighting, automatic night glow emissions, and
 * ambient animation driven by `time`.
 *
 * Structurally compatible with `StampBuf` and `StampLight` in `pixel-stamps.ts`.
 * Zero external dependencies and fully SSR-safe (no top-level DOM access).
 */

import { BAYER_4X4 } from "./pixel-engine";

/* -------------------------------------------------------------------------- */
/* Public Types & Duck-Type Contracts (matches pixel-stamps.ts 100%)          */
/* -------------------------------------------------------------------------- */

export type AquaticRGB = readonly [number, number, number];

export type AquaticStampCategory =
  | "fish"
  | "buildings"
  | "celestial"
  | "critters";

export type AquaticStampId =
  // Fish & Aquatic Flora (10)
  | "koi-kohaku"
  | "koi-gold"
  | "koi-calico"
  | "betta-crimson"
  | "goldfish-ryukin"
  | "neon-tetra-school"
  | "clownfish-reef"
  | "moon-jellyfish"
  | "pond-turtle"
  | "lily-pad-cluster"
  // Buildings & Architectural Props (8)
  | "riviera-villa"
  | "cyclades-dome"
  | "oak-hill-cottage"
  | "ramen-stall"
  | "sailboat-white"
  | "lunar-streetlamp"
  | "stained-glass-arch"
  | "wisteria-trellis"
  // Celestial (1)
  | "ringed-saturn"
  // Critters (1)
  | "emerald-black-cat";

export interface AquaticStampBufLike {
  readonly size: number;
  readonly s: number;
  readonly data: Uint8ClampedArray;
  set(x: number, y: number, c: AquaticRGB, a?: number): void;
  blend(x: number, y: number, c: AquaticRGB, alpha: number): void;
  add(x: number, y: number, c: AquaticRGB, strength: number): void;
  p(vx: number, vy: number, c: AquaticRGB, alpha?: number): void;
  rect(
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    c: AquaticRGB,
    alpha?: number,
  ): void;
  circle(vcx: number, vcy: number, vr: number, c: AquaticRGB, alpha?: number): void;
  ellipse(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    c: AquaticRGB,
    alpha?: number,
  ): void;
  glowHalo(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    c: AquaticRGB,
    strength: number,
    innerFrac?: number,
  ): void;
  puff(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    deep: AquaticRGB,
    mid: AquaticRGB,
    lit: AquaticRGB,
    rimCol: AquaticRGB,
    sunDir: number,
    stippleEdge?: boolean,
    seed?: number,
  ): void;
  line(
    vx0: number,
    vy0: number,
    vx1: number,
    vy1: number,
    c: AquaticRGB,
    thickness?: number,
    alpha?: number,
  ): void;
  sparkle(vx: number, vy: number, r: number, c: AquaticRGB, alpha?: number): void;
}

export interface AquaticStampLightLike {
  hour: number;
  dayFactor: number;
  warmFactor: number;
  glow: number;
  tint: AquaticRGB;
  tintStrength: number;
  sunDir: number;
  shade: (c: AquaticRGB, strength?: number) => AquaticRGB;
  rim: (c: AquaticRGB) => AquaticRGB;
}

export interface AquaticStampMeta {
  id: AquaticStampId;
  category: AquaticStampCategory;
  name: { en: string; vi: string };
  defaultScale: number;
  defaultLayer: "sky" | "midground" | "foreground";
  emitsLightAtNight?: boolean;
}

export type AquaticStampRenderer = (
  buf: AquaticStampBufLike,
  light: AquaticStampLightLike,
  time: number,
) => void;

/* -------------------------------------------------------------------------- */
/* Catalog Metadata (20 Stamps)                                               */
/* -------------------------------------------------------------------------- */

export const AQUATIC_STAMP_CATALOG: readonly AquaticStampMeta[] = [
  // A. Fish & Aquatic Life (10)
  {
    id: "koi-kohaku",
    category: "fish",
    name: { en: "Kohaku Koi", vi: "Cá Koi Đỏ Trắng" },
    defaultScale: 1.0,
    defaultLayer: "foreground",
  },
  {
    id: "koi-gold",
    category: "fish",
    name: { en: "Yamabuki Gold Koi", vi: "Cá Koi Vàng Kim" },
    defaultScale: 1.0,
    defaultLayer: "foreground",
  },
  {
    id: "koi-calico",
    category: "fish",
    name: { en: "Sanke Calico Koi", vi: "Cá Koi Tam Thể" },
    defaultScale: 1.0,
    defaultLayer: "foreground",
  },
  {
    id: "betta-crimson",
    category: "fish",
    name: { en: "Crimson Betta", vi: "Cá Betta Vây Lụa" },
    defaultScale: 0.95,
    defaultLayer: "foreground",
  },
  {
    id: "goldfish-ryukin",
    category: "fish",
    name: { en: "Ryukin Goldfish", vi: "Cá Vàng Đuôi Bướm" },
    defaultScale: 0.9,
    defaultLayer: "foreground",
  },
  {
    id: "neon-tetra-school",
    category: "fish",
    name: { en: "Neon Tetra School", vi: "Đàn Cá Neon" },
    defaultScale: 1.0,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "clownfish-reef",
    category: "fish",
    name: { en: "Reef Clownfish", vi: "Cá Hề San Hô" },
    defaultScale: 0.95,
    defaultLayer: "foreground",
  },
  {
    id: "moon-jellyfish",
    category: "fish",
    name: { en: "Moon Jellyfish", vi: "Sứa Mặt Trăng" },
    defaultScale: 1.0,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "pond-turtle",
    category: "fish",
    name: { en: "Pond Turtle", vi: "Rùa Hồ Xanh" },
    defaultScale: 0.95,
    defaultLayer: "foreground",
  },
  {
    id: "lily-pad-cluster",
    category: "fish",
    name: { en: "Lotus & Lily Pads", vi: "Khóm Lá Sen & Hoa Súng" },
    defaultScale: 1.15,
    defaultLayer: "foreground",
  },
  // B. Architectural Props & Iconic Landmarks (10)
  {
    id: "riviera-villa",
    category: "buildings",
    name: { en: "Riviera Villa", vi: "Biệt Thự Địa Trung Hải" },
    defaultScale: 1.35,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "cyclades-dome",
    category: "buildings",
    name: { en: "Santorini Blue Dome", vi: "Tháp Vòm Xanh Santorini" },
    defaultScale: 1.35,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "oak-hill-cottage",
    category: "buildings",
    name: { en: "Moonlit Oak Cottage", vi: "Nhà Đá Dưới Cây Sồi" },
    defaultScale: 1.35,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "ramen-stall",
    category: "buildings",
    name: { en: "Night Ramen Stall", vi: "Quán Mì Ramen Đêm" },
    defaultScale: 1.3,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "sailboat-white",
    category: "buildings",
    name: { en: "Coastal Sailboat", vi: "Thuyền Buồm Trắng" },
    defaultScale: 1.1,
    defaultLayer: "midground",
  },
  {
    id: "lunar-streetlamp",
    category: "buildings",
    name: { en: "Solitary Streetlamp", vi: "Đèn Đường & Ghế Đá" },
    defaultScale: 1.15,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
  {
    id: "stained-glass-arch",
    category: "buildings",
    name: { en: "Stained Glass Arch", vi: "Vòm Kính Màu Thánh Đường" },
    defaultScale: 1.3,
    defaultLayer: "midground",
    emitsLightAtNight: true,
  },
  {
    id: "wisteria-trellis",
    category: "buildings",
    name: { en: "Wisteria Trellis", vi: "Giàn Hoa Tử Đằng" },
    defaultScale: 1.35,
    defaultLayer: "midground",
  },
  {
    id: "ringed-saturn",
    category: "celestial",
    name: { en: "Ringed Saturn", vi: "Sao Thổ Vành Đai" },
    defaultScale: 1.25,
    defaultLayer: "sky",
    emitsLightAtNight: true,
  },
  {
    id: "emerald-black-cat",
    category: "critters",
    name: { en: "Emerald-Eyed Cat", vi: "Mèo Đen Mắt Ngọc" },
    defaultScale: 0.9,
    defaultLayer: "foreground",
    emitsLightAtNight: true,
  },
];

/* -------------------------------------------------------------------------- */
/* Math, Color & Bayer Dithering Helpers                                      */
/* -------------------------------------------------------------------------- */

const VSIZE = 64;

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

function mixRgb(a: AquaticRGB, b: AquaticRGB, t: number): AquaticRGB {
  const c = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

function scaleRgb(c: AquaticRGB, f: number): AquaticRGB {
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

function ditherPick(
  a: AquaticRGB,
  b: AquaticRGB,
  t: number,
  x: number,
  y: number,
): AquaticRGB {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return t > bayerAt(x, y) ? b : a;
}

function fillPolygon(
  buf: AquaticStampBufLike,
  pts: readonly (readonly [number, number])[],
  colorAt: (vx: number, vy: number, px: number, py: number) => AquaticRGB,
  alpha = 1,
): void {
  if (pts.length < 3) return;
  let minY = VSIZE;
  let maxY = 0;
  for (let i = 0; i < pts.length; i++) {
    const py = pts[i][1];
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const y0 = Math.max(0, Math.floor(minY * buf.s));
  const y1 = Math.min(buf.size - 1, Math.ceil(maxY * buf.s));
  const xs: number[] = [];
  for (let py = y0; py <= y1; py++) {
    const vy = (py + 0.5) / buf.s;
    xs.length = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const yi = pts[i][1];
      const yj = pts[j][1];
      if ((yi > vy) !== (yj > vy)) {
        const xi = pts[i][0];
        const xj = pts[j][0];
        xs.push(xi + ((vy - yi) / (yj - yi)) * (xj - xi));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const x0 = Math.max(0, Math.floor(xs[k] * buf.s));
      const x1 = Math.min(buf.size - 1, Math.ceil(xs[k + 1] * buf.s));
      for (let px = x0; px <= x1; px++) {
        const vx = (px + 0.5) / buf.s;
        const c = colorAt(vx, vy, px, py);
        if (alpha >= 0.995) buf.set(px, py, c, 255);
        else buf.blend(px, py, c, alpha);
      }
    }
  }
}

function drawEllipseRing(
  buf: AquaticStampBufLike,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  c: AquaticRGB,
  alpha = 0.55,
  arcStart = 0,
  arcEnd = Math.PI * 2,
): void {
  const steps = Math.max(16, Math.round(Math.max(rx, ry) * 6));
  for (let i = 0; i <= steps; i++) {
    const ang = lerp(arcStart, arcEnd, i / steps);
    buf.p(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, c, alpha);
  }
}

function drawBubble(
  buf: AquaticStampBufLike,
  cx: number,
  cy: number,
  r: number,
  l: AquaticStampLightLike,
): void {
  const rim = l.rim([182, 240, 255]);
  const fill = l.shade([110, 200, 232], 0.5);
  buf.circle(cx, cy, r, fill, 0.35);
  if (r >= 2.2) {
    drawEllipseRing(buf, cx, cy, r, r, rim, 0.72);
    buf.p(cx - r * 0.42, cy - r * 0.42, [248, 254, 255], 0.92);
  } else {
    buf.p(cx - 0.3, cy - 0.3, [240, 252, 255], 0.85);
  }
}

/* -------------------------------------------------------------------------- */
/* Shared Standalone Light & Buffer (exact parity with pixel-stamps.ts)       */
/* -------------------------------------------------------------------------- */

function computeAquaticLight(rawHour: number): AquaticStampLightLike {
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

  const nightTint: AquaticRGB = [26, 38, 78];
  const warmTint: AquaticRGB = [255, 168, 92];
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

  const shade = (c: AquaticRGB, strength = 1): AquaticRGB => {
    const s = clamp(tintStrength * strength, 0, 0.72);
    const tinted = mixRgb(c, tint, s);
    const lumScale = lerp(0.76, 1.0, dayFactor);
    return warmFactor > 0.1
      ? mixRgb(
          tinted,
          mixRgb(c, [255, 198, 128], 0.25),
          warmFactor * 0.22 * strength,
        )
      : scaleRgb(tinted, lerp(1, lumScale, strength * 0.6));
  };

  const rim = (c: AquaticRGB): AquaticRGB => {
    if (warmFactor > 0.15) return mixRgb(c, [255, 224, 152], warmFactor * 0.48);
    if (dayFactor < 0.35)
      return mixRgb(c, [142, 178, 232], (1 - dayFactor) * 0.26);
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

class StandaloneStampBuf implements AquaticStampBufLike {
  readonly size: number;
  readonly s: number;
  readonly data: Uint8ClampedArray;

  constructor(size: number) {
    this.size = size;
    this.s = size / VSIZE;
    this.data = new Uint8ClampedArray(size * size * 4);
  }

  set(x: number, y: number, c: AquaticRGB, a = 255): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.size || iy < 0 || iy >= this.size) return;
    const i = (iy * this.size + ix) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = a;
  }

  blend(x: number, y: number, c: AquaticRGB, alpha: number): void {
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

  add(x: number, y: number, c: AquaticRGB, strength: number): void {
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

  p(vx: number, vy: number, c: AquaticRGB, alpha = 1): void {
    const x = Math.round(vx * this.s);
    const y = Math.round(vy * this.s);
    if (alpha >= 0.995) this.set(x, y, c, 255);
    else this.blend(x, y, c, alpha);
  }

  rect(
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    c: AquaticRGB,
    alpha = 1,
  ): void {
    const x0 = Math.max(0, Math.round(vx * this.s));
    const y0 = Math.max(0, Math.round(vy * this.s));
    const x1 = Math.min(
      this.size,
      Math.max(x0 + 1, Math.round((vx + vw) * this.s)),
    );
    const y1 = Math.min(
      this.size,
      Math.max(y0 + 1, Math.round((vy + vh) * this.s)),
    );
    if (vw <= 0 || vh <= 0) return;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (alpha >= 0.995) this.set(x, y, c, 255);
        else this.blend(x, y, c, alpha);
      }
    }
  }

  circle(vcx: number, vcy: number, vr: number, c: AquaticRGB, alpha = 1): void {
    this.ellipse(vcx, vcy, vr, vr, c, alpha);
  }

  ellipse(
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    c: AquaticRGB,
    alpha = 1,
  ): void {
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
    c: AquaticRGB,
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
    deep: AquaticRGB,
    mid: AquaticRGB,
    lit: AquaticRGB,
    rimCol: AquaticRGB,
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
        const lightVal = clamp(0.55 - dy * 0.55 + dx * sunDir * 0.34, 0, 1);
        let col: AquaticRGB;
        if (lightVal < 0.3) col = ditherPick(deep, mid, lightVal / 0.3, x, y);
        else if (lightVal < 0.68)
          col = ditherPick(mid, lit, (lightVal - 0.3) / 0.38, x, y);
        else col = ditherPick(lit, rimCol, (lightVal - 0.68) / 0.32, x, y);
        this.set(x, y, col, 255);
      }
    }
  }

  line(
    vx0: number,
    vy0: number,
    vx1: number,
    vy1: number,
    c: AquaticRGB,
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

  sparkle(vx: number, vy: number, r: number, c: AquaticRGB, alpha = 1): void {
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
/* A. Fish & Aquatic Life (10 Hand-Crafted Stamps)                            */
/* -------------------------------------------------------------------------- */

interface KoiStyle {
  base: AquaticRGB;
  shadow: AquaticRGB;
  highlight: AquaticRGB;
  outline: AquaticRGB;
  fin: AquaticRGB;
  finTip: AquaticRGB;
  dorsal: AquaticRGB;
  spots: readonly {
    u: number;
    v: number;
    ru: number;
    rv: number;
    col: AquaticRGB;
    hi: AquaticRGB;
  }[];
  scaleHint?: AquaticRGB;
  phaseOffset: number;
}

function drawKoiTopDown(
  buf: AquaticStampBufLike,
  l: AquaticStampLightLike,
  t: number,
  style: KoiStyle,
): void {
  const phase = t * 2.9 + style.phaseOffset;
  const cx = 34.5;
  const cy = 32;
  // Oriented diagonally bottom-left -> top-right head for lively composition
  const heading = -0.68;
  const cosH = Math.cos(heading);
  const sinH = Math.sin(heading);

  const spineLen = 36; // Head at u=0, tail base at u=1 (leaves margin for flowing tail!)
  const spineAt = (u: number): { x: number; y: number; nx: number; ny: number; w: number; dx: number; dy: number } => {
    const along = (0.42 - u) * spineLen;
    const amp = (0.14 + u * u * 0.86) * 5.2;
    const sway = Math.sin(phase - u * 3.8) * amp;
    const dSway =
      Math.cos(phase - u * 3.8) * (-3.8 * amp) +
      Math.sin(phase - u * 3.8) * (1.72 * u * 5.2);
    const lx = along;
    const ly = sway;
    const x = cx + lx * cosH - ly * sinH;
    const y = cy + lx * sinH + ly * cosH;

    // Tangent pointing head -> tail
    const txL = -spineLen;
    const tyL = dSway;
    const tLen = Math.hypot(txL, tyL) || 1;
    const tLx = txL / tLen;
    const tLy = tyL / tLen;
    const dx = tLx * cosH - tLy * sinH;
    const dy = tLx * sinH + tLy * cosH;
    const nx = -dy;
    const ny = dx;

    // Organic koi width envelope: rounded snout, broad shoulders, tapered peduncle
    let w: number;
    if (u < 0.14) w = 1.9 + 5.7 * Math.sin((u / 0.14) * (Math.PI / 2));
    else if (u < 0.34) w = 7.6 + Math.sin(((u - 0.14) / 0.2) * Math.PI) * 1.1;
    else w = lerp(7.6, 1.55, Math.pow((u - 0.34) / 0.66, 1.25));
    return { x, y, nx, ny, w, dx, dy };
  };

  // Subtle pond surface ripple ahead of snout
  const head = spineAt(0.02);
  const ripplePulse = (t * 0.9) % 1;
  drawEllipseRing(
    buf,
    head.x + head.dx * (-3),
    head.y + head.dy * (-3),
    6 + ripplePulse * 7,
    5 + ripplePulse * 6,
    l.rim([184, 240, 248]),
    (1 - ripplePulse) * 0.38,
    heading - 0.9 + Math.PI,
    heading + 0.9 + Math.PI,
  );

  // 1. Soft submerged shadow underneath body
  for (let i = 0; i <= 48; i++) {
    const sp = spineAt(i / 48);
    buf.circle(sp.x + 1.4, sp.y + 3.2, sp.w * 0.92, [10, 28, 38], 0.24);
  }

  // 2. Pectoral & pelvic translucent silk fins (flared clearly beyond body silhouette)
  const finSway = Math.sin(phase - 0.7) * 0.22;
  const pectSp = spineAt(0.29);
  for (const side of [-1, 1] as const) {
    const baseAngle = heading + side * (Math.PI * 0.6 + finSway * side);
    const fx0 = pectSp.x + pectSp.nx * side * (pectSp.w - 0.8);
    const fy0 = pectSp.y + pectSp.ny * side * (pectSp.w - 0.8);
    const pts: [number, number][] = [[fx0, fy0]];
    for (let k = 0; k <= 6; k++) {
      const a = baseAngle + side * (k * 0.16 - 0.14);
      const len = k === 2 || k === 3 ? 11.4 : k === 1 || k === 4 ? 10.2 : 7.4;
      pts.push([fx0 + Math.cos(a) * len, fy0 + Math.sin(a) * len]);
    }
    fillPolygon(
      buf,
      pts,
      (vx, vy, px, py) => {
        const d = clamp(Math.hypot(vx - fx0, vy - fy0) / 11.4, 0, 1);
        const ray = Math.sin((Math.atan2(vy - fy0, vx - fx0) - baseAngle) * 18) > 0.65;
        if (d > 0.84) return l.shade(mixRgb(style.outline, style.finTip, 0.55), 0.75);
        const col = ray
          ? l.shade(mixRgb(style.fin, [255, 255, 255], 0.35), 0.7)
          : ditherPick(l.shade(style.fin, 0.8), l.shade(style.finTip, 0.7), d, px, py);
        return col;
      },
      0.86,
    );
  }

  const pelvicSp = spineAt(0.56);
  for (const side of [-1, 1] as const) {
    const baseAngle = heading + side * (Math.PI * 0.76 + finSway * 0.6);
    const fx0 = pelvicSp.x + pelvicSp.nx * side * (pelvicSp.w - 0.8);
    const fy0 = pelvicSp.y + pelvicSp.ny * side * (pelvicSp.w - 0.8);
    const pts: [number, number][] = [
      [fx0, fy0],
      [fx0 + Math.cos(baseAngle) * 5.8, fy0 + Math.sin(baseAngle) * 5.8],
      [fx0 + Math.cos(baseAngle + side * 0.55) * 5.2, fy0 + Math.sin(baseAngle + side * 0.55) * 5.2],
      [fx0 + Math.cos(baseAngle + side * 0.92) * 3.0, fy0 + Math.sin(baseAngle + side * 0.92) * 3.0],
    ];
    fillPolygon(buf, pts, () => l.shade(style.fin, 0.75), 0.68);
  }

  // 3. Long graceful forked fan tail waving with phase
  const tailBase = spineAt(0.97);
  const tailAngle = Math.atan2(tailBase.dy, tailBase.dx);
  const tailWave = Math.sin(phase - 4.4) * 0.28;
  const tailPts: [number, number][] = [[tailBase.x + tailBase.nx * 1.4, tailBase.y + tailBase.ny * 1.4]];
  for (let k = -5; k <= 5; k++) {
    const f = k / 5;
    const spread = f * 0.85 + tailWave;
    const notch = 1 - Math.exp(-f * f * 5) * 0.34;
    const len = 13.5 * notch;
    const a = tailAngle + spread;
    tailPts.push([tailBase.x + Math.cos(a) * len, tailBase.y + Math.sin(a) * len]);
  }
  tailPts.push([tailBase.x - tailBase.nx * 1.4, tailBase.y - tailBase.ny * 1.4]);
  fillPolygon(
    buf,
    tailPts,
    (vx, vy, px, py) => {
      const dist = clamp(Math.hypot(vx - tailBase.x, vy - tailBase.y) / 13.5, 0, 1);
      const angDiff = Math.atan2(vy - tailBase.y, vx - tailBase.x) - tailAngle - tailWave;
      const isRay = Math.abs(Math.sin(angDiff * 14)) > 0.84;
      if (dist > 0.86) {
        return l.shade(mixRgb(style.outline, style.finTip, 0.48), 0.78);
      }
      const c = isRay
        ? mixRgb(style.fin, [255, 255, 255], 0.35)
        : ditherPick(style.fin, style.finTip, dist, px, py);
      return l.shade(c, 0.78);
    },
    0.92,
  );

  // 4. Body outline pass
  const outlineCol = l.shade(style.outline, 0.9);
  for (let i = 0; i <= 60; i++) {
    const sp = spineAt(i / 60);
    buf.circle(sp.x, sp.y, sp.w + 0.95, outlineCol, 1);
  }

  // 5. Shaded curved koi body + spots + delicate dorsal scales
  const baseCol = l.shade(style.base, 0.85);
  const shCol = l.shade(style.shadow, 0.9);
  const hiCol = l.rim(style.highlight);

  // Precompute spine samples for crisp per-pixel curvilinear coordinates (u, v)
  const samples = 44;
  const spinePts = Array.from({ length: samples + 1 }, (_, idx) => spineAt(idx / samples));
  for (let py = 0; py < buf.size; py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = 0; px < buf.size; px++) {
      const vx = (px + 0.5) / buf.s;
      // Find closest spine sample
      let bestIdx = 0;
      let bestD2 = 9999;
      for (let i = 0; i <= samples; i++) {
        const dx = vx - spinePts[i].x;
        const dy = vy - spinePts[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestIdx = i;
        }
      }
      const sp = spinePts[bestIdx];
      const dist = Math.sqrt(bestD2);
      if (dist > sp.w) continue;
      const u = bestIdx / samples;
      const signedV = ((vx - sp.x) * sp.nx + (vy - sp.y) * sp.ny) / Math.max(0.5, sp.w);
      const rNorm = dist / Math.max(0.5, sp.w);

      // Start with base breed albedo
      let colBase: AquaticRGB = baseCol;
      let colHi: AquaticRGB = hiCol;
      let colSh: AquaticRGB = shCol;

      // Apply organic breed patches (Kohaku / Calico / Gold markings)
      for (let sIdx = 0; sIdx < style.spots.length; sIdx++) {
        const spot = style.spots[sIdx];
        const warp = Math.sin(u * 14 + sIdx * 2.1) * 0.08 + Math.cos(signedV * 6 + sIdx) * 0.06;
        const sd =
          Math.pow((u - spot.u) / spot.ru, 2) +
          Math.pow((signedV - spot.v + warp) / spot.rv, 2);
        if (sd <= 1.0) {
          colBase = l.shade(spot.col, 0.85);
          colHi = l.rim(spot.hi);
          colSh = l.shade(scaleRgb(spot.col, 0.68), 0.9);
        }
      }

      // Optional subtle overlapping scale diamond pattern along mid-back
      if (style.scaleHint && u > 0.22 && u < 0.86 && Math.abs(signedV) < 0.72) {
        const scalePhase = ((Math.floor(u * 26) + (Math.floor((signedV + 1) * 5) & 1)) & 1);
        const rimLine = (u * 26) % 1 > 0.74;
        if (rimLine && scalePhase === 0) {
          colBase = mixRgb(colBase, l.shade(style.scaleHint, 0.8), 0.36);
        }
      }

      // Round top-lit cylinder shading across dorsal curve
      const lightAmt = clamp(0.62 - signedV * 0.26 - rNorm * rNorm * 0.44 + l.sunDir * 0.08, 0, 1);
      let finalCol: AquaticRGB;
      if (lightAmt < 0.34) finalCol = ditherPick(colSh, colBase, lightAmt / 0.34, px, py);
      else if (lightAmt < 0.76) finalCol = ditherPick(colBase, colHi, (lightAmt - 0.34) / 0.42, px, py);
      else finalCol = colHi;

      // Subtle glossy wet specular streak near dorsal ridge
      if (u > 0.12 && u < 0.52 && signedV > -0.35 && signedV < -0.05 && (px + py) % 3 === 0) {
        finalCol = mixRgb(finalCol, [255, 255, 250], 0.35);
      }

      buf.set(px, py, finalCol, 255);
    }
  }

  // 6. Delicate dorsal ridge fin sweeping subtly along the center spine
  for (let i = 13; i <= 31; i++) {
    const u = i / 44;
    const sp = spineAt(u);
    const wave = Math.sin(phase - u * 4.5) * 1.15;
    buf.p(
      sp.x + sp.nx * wave,
      sp.y + sp.ny * wave,
      l.rim(mixRgb(style.dorsal, [255, 255, 255], 0.35)),
      0.78,
    );
  }

  // 7. Expressive dark glossy eyes + cute koi whiskers (barbels)
  const eyeSp = spineAt(0.14);
  for (const side of [-1, 1] as const) {
    const ex = eyeSp.x + eyeSp.nx * side * (eyeSp.w - 1.1);
    const ey = eyeSp.y + eyeSp.ny * side * (eyeSp.w - 1.1);
    buf.circle(ex, ey, 1.35, [18, 20, 28], 1);
    buf.p(ex - 0.4, ey - 0.4, [240, 248, 255], 0.95);
  }
  const snout = spineAt(0.02);
  const snoutAngle = Math.atan2(-snout.dy, -snout.dx);
  for (const side of [-1, 1] as const) {
    const bx = snout.x + snout.nx * side * 1.9;
    const by = snout.y + snout.ny * side * 1.9;
    const ba = snoutAngle + side * 0.72 + Math.sin(phase) * 0.08;
    buf.line(bx, by, bx + Math.cos(ba) * 3.8, by + Math.sin(ba) * 3.8, l.shade([240, 210, 175], 0.7), 1, 0.85);
  }
}

function drawKoiKohaku(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  drawKoiTopDown(buf, l, t, {
    base: [248, 245, 238],
    shadow: [188, 194, 204],
    highlight: [255, 255, 252],
    outline: [110, 88, 92],
    fin: [248, 242, 236],
    finTip: [255, 218, 204],
    dorsal: [255, 250, 246],
    spots: [
      { u: 0.14, v: -0.1, ru: 0.11, rv: 0.62, col: [236, 78, 36], hi: [255, 134, 72] },
      { u: 0.42, v: 0.08, ru: 0.16, rv: 0.85, col: [230, 62, 28], hi: [255, 118, 56] },
      { u: 0.72, v: -0.12, ru: 0.13, rv: 0.72, col: [242, 86, 38], hi: [255, 146, 82] },
    ],
    scaleHint: [224, 218, 210],
    phaseOffset: 0,
  });
}

function drawKoiGold(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  drawKoiTopDown(buf, l, t, {
    base: [250, 198, 46],
    shadow: [186, 116, 18],
    highlight: [255, 240, 136],
    outline: [112, 70, 14],
    fin: [255, 224, 120],
    finTip: [255, 246, 206],
    dorsal: [255, 232, 112],
    spots: [
      { u: 0.18, v: 0.0, ru: 0.14, rv: 0.56, col: [255, 216, 68], hi: [255, 248, 178] },
      { u: 0.48, v: -0.04, ru: 0.22, rv: 0.52, col: [244, 166, 28], hi: [255, 224, 96] },
      { u: 0.78, v: 0.06, ru: 0.11, rv: 0.45, col: [255, 212, 72], hi: [255, 246, 170] },
    ],
    scaleHint: [198, 122, 22],
    phaseOffset: 1.7,
  });
}

function drawKoiCalico(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  drawKoiTopDown(buf, l, t, {
    base: [245, 242, 234],
    shadow: [180, 186, 198],
    highlight: [255, 255, 250],
    outline: [62, 62, 76],
    fin: [238, 236, 234],
    finTip: [255, 238, 224],
    dorsal: [250, 246, 240],
    spots: [
      { u: 0.15, v: 0.12, ru: 0.1, rv: 0.58, col: [226, 64, 34], hi: [255, 118, 66] },
      { u: 0.36, v: -0.18, ru: 0.12, rv: 0.6, col: [232, 72, 34], hi: [255, 126, 70] },
      { u: 0.58, v: 0.24, ru: 0.11, rv: 0.56, col: [224, 58, 30], hi: [252, 114, 62] },
      { u: 0.32, v: 0.38, ru: 0.065, rv: 0.34, col: [28, 30, 38], hi: [68, 72, 88] },
      { u: 0.52, v: -0.34, ru: 0.08, rv: 0.4, col: [24, 26, 34], hi: [64, 68, 86] },
      { u: 0.74, v: 0.05, ru: 0.085, rv: 0.44, col: [26, 28, 38], hi: [66, 70, 88] },
    ],
    scaleHint: [204, 200, 198],
    phaseOffset: 3.1,
  });
}

function drawBettaCrimson(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const bob = Math.sin(t * 2.2) * 1.4;
  const cx = 36;
  const cy = 32 + bob;

  // Flowing halfmoon silk tail fin (layered sweeping ribbons!)
  const tailPivotX = cx - 9;
  const tailPivotY = cy;
  const tailPts: [number, number][] = [[tailPivotX + 2, tailPivotY - 3]];
  for (let i = 0; i <= 18; i++) {
    const f = i / 18;
    const ang = lerp(-Math.PI * 0.44, Math.PI * 0.44, f) + Math.PI;
    const wave = Math.sin(t * 3.4 + f * 5.2) * 2.3;
    const ruffle = Math.sin(f * Math.PI * 10 + t * 2.8) * 1.25;
    const len = 21 + Math.sin(f * Math.PI) * 5.5 + ruffle;
    tailPts.push([tailPivotX + Math.cos(ang) * len, tailPivotY + Math.sin(ang) * len + wave]);
  }
  tailPts.push([tailPivotX + 2, tailPivotY + 3]);

  fillPolygon(
    buf,
    tailPts,
    (vx, vy, px, py) => {
      const dx = vx - tailPivotX;
      const dy = vy - tailPivotY;
      const dist = clamp(Math.hypot(dx, dy) / 25, 0, 1);
      const ang = Math.atan2(dy, dx);
      const ray = Math.abs(Math.sin(ang * 14 + Math.sin(t * 2.2) * 0.3)) > 0.85;
      let col: AquaticRGB;
      if (dist < 0.32) col = ditherPick([96, 18, 48], [186, 28, 54], dist / 0.32, px, py);
      else if (dist < 0.72) col = ditherPick([186, 28, 54], [240, 74, 96], (dist - 0.32) / 0.4, px, py);
      else col = ditherPick([240, 74, 96], [255, 178, 186], (dist - 0.72) / 0.28, px, py);
      if (ray && dist > 0.18 && dist < 0.9) col = mixRgb(col, [255, 210, 214], 0.32);
      return l.shade(col, 0.76);
    },
    0.92,
  );

  // Flowing dorsal crown silk fin
  const dorsalPts: [number, number][] = [
    [cx + 5, cy - 6],
    [cx + 1, cy - 15 + Math.sin(t * 3.1) * 1.1],
    [cx - 6, cy - 20 + Math.sin(t * 3.1 + 0.8) * 1.4],
    [cx - 14, cy - 22 + Math.sin(t * 3.1 + 1.5) * 1.8],
    [cx - 18, cy - 16 + Math.sin(t * 3.1 + 2.0) * 1.6],
    [cx - 10, cy - 5],
  ];
  fillPolygon(
    buf,
    dorsalPts,
    (_vx, vy, px, py) => {
      const h = clamp((cy - 5 - vy) / 18, 0, 1);
      const col = ditherPick([146, 24, 58], [246, 102, 120], h, px, py);
      return l.shade(h > 0.82 ? mixRgb(col, [255, 206, 212], 0.6) : col, 0.76);
    },
    0.9,
  );

  // Long billowing anal skirt fin
  const analPts: [number, number][] = [
    [cx + 4, cy + 5],
    [cx - 1, cy + 16 + Math.sin(t * 3.0 + 0.5) * 1.2],
    [cx - 8, cy + 22 + Math.sin(t * 3.0 + 1.3) * 1.6],
    [cx - 17, cy + 20 + Math.sin(t * 3.0 + 2.1) * 1.8],
    [cx - 19, cy + 12 + Math.sin(t * 3.0 + 2.5) * 1.4],
    [cx - 10, cy + 3],
  ];
  fillPolygon(
    buf,
    analPts,
    (_vx, vy, px, py) => {
      const h = clamp((vy - (cy + 3)) / 19, 0, 1);
      const col = ditherPick([132, 20, 56], [238, 86, 114], h, px, py);
      return l.shade(h > 0.82 ? mixRgb(col, [255, 198, 210], 0.6) : col, 0.76);
    },
    0.9,
  );

  // Iridescent royal sapphire-violet betta body
  buf.ellipse(cx + 1, cy, 13, 6.9, l.shade([24, 22, 56], 0.9), 1);
  for (let py = Math.floor((cy - 7) * buf.s); py <= Math.ceil((cy + 7) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - 12) * buf.s); px <= Math.ceil((cx + 14) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - (cx + 1)) / 12.1;
      const ny = (vy - cy) / 5.9;
      if (nx * nx + ny * ny > 1) continue;
      // Taper tail end sharper and nose slightly upturned
      const iridescence = clamp(0.5 + Math.sin(vx * 0.45 + vy * 0.35 + t * 1.6) * 0.14 - ny * 0.42, 0, 1);
      let col: AquaticRGB;
      if (nx < -0.35) col = ditherPick([146, 30, 68], [58, 72, 168], clamp((nx + 0.85) / 0.55, 0, 1), px, py);
      else if (iridescence < 0.38) col = ditherPick([32, 42, 116], [56, 98, 196], iridescence / 0.38, px, py);
      else if (iridescence < 0.72) col = ditherPick([56, 98, 196], [88, 182, 232], (iridescence - 0.38) / 0.34, px, py);
      else col = [148, 220, 250];
      // Subtle sapphire scale shimmer
      if ((Math.floor(vx * 0.65) + Math.floor(vy * 0.85)) % 2 === 0 && nx < 0.4) {
        col = mixRgb(col, [120, 212, 255], 0.18);
      }
      buf.set(px, py, l.shade(col, 0.78), 255);
    }
  }

  // Head details: gill crescent, tiny upturned mouth, glossy dark eye
  buf.line(cx + 4.5, cy - 3.5, cx + 3.2, cy + 3.5, l.shade([28, 24, 64], 0.85), 1, 0.8);
  buf.line(cx + 11.5, cy - 1.5, cx + 13.5, cy - 2.6, l.shade([168, 48, 78], 0.7), 1.2, 0.95);
  buf.circle(cx + 8.6, cy - 1.6, 2.0, [18, 16, 28], 1);
  buf.circle(cx + 8.6, cy - 1.6, 1.35, [30, 56, 108], 0.55);
  buf.p(cx + 8.0, cy - 2.2, [246, 252, 255], 0.96);

  // Delicate fluttering ventral ribbon & pectoral fin
  buf.line(cx + 2, cy + 5.5, cx + 3.5 + Math.sin(t * 3.5) * 1.6, cy + 15.5, l.shade([232, 68, 100], 0.72), 2.1, 0.85);
  buf.line(cx + 2.6, cy + 6.5, cx + 4.2 + Math.sin(t * 3.5) * 1.6, cy + 16.5, l.rim([255, 198, 210]), 1, 0.75);
  const pFinWave = Math.sin(t * 4.2) * 1.5;
  buf.ellipse(cx + 1.5, cy + 1.5 + pFinWave * 0.4, 4.2, 2.3, l.shade([228, 198, 224], 0.65), 0.52);
}

function drawGoldfishRyukin(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const bob = Math.sin(t * 2.5) * 1.6;
  const cx = 36;
  const cy = 34 + bob;

  // Rising oxygen bubbles!
  for (let i = 0; i < 3; i++) {
    const cycle = (t * 0.45 + i * 0.33) % 1;
    const bx = 51 + Math.sin(t * 3.1 + i * 2.4) * 2.2 - i * 2.1;
    const by = lerp(30, 8, cycle);
    const br = i === 0 ? 2.6 : i === 1 ? 1.8 : 1.3;
    drawBubble(buf, bx, by, br, l);
  }

  // Flowing double butterfly veil tail (upper & lower diaphanous sails)
  const tx0 = cx - 10;
  const tw = Math.sin(t * 3.8) * 2.4;
  const upperTail: [number, number][] = [
    [tx0 + 1, cy - 3],
    [tx0 - 11, cy - 15 + tw],
    [tx0 - 21, cy - 12 + tw * 1.2],
    [tx0 - 17, cy - 1 + tw * 0.8],
    [tx0, cy + 1],
  ];
  const lowerTail: [number, number][] = [
    [tx0 + 1, cy + 1],
    [tx0 - 16, cy - 2 + tw * 0.9],
    [tx0 - 22, cy + 9 + tw * 1.3],
    [tx0 - 13, cy + 16 + tw],
    [tx0 + 1, cy + 5],
  ];
  for (const pts of [upperTail, lowerTail]) {
    fillPolygon(
      buf,
      pts,
      (vx, vy, px, py) => {
        const d = clamp(Math.hypot(vx - tx0, vy - cy) / 22, 0, 1);
        const col =
          d < 0.42
            ? ditherPick([246, 128, 36], [255, 198, 134], d / 0.42, px, py)
            : ditherPick([255, 198, 134], [255, 248, 236], (d - 0.42) / 0.58, px, py);
        return l.shade(col, 0.78);
      },
      0.86,
    );
  }

  // High crested dorsal sail fin
  const dorsalPts: [number, number][] = [
    [cx + 3, cy - 10],
    [cx - 4, cy - 19 + Math.sin(t * 3.2) * 1.1],
    [cx - 11, cy - 14 + Math.sin(t * 3.2 + 0.6) * 1.0],
    [cx - 8, cy - 4],
  ];
  fillPolygon(
    buf,
    dorsalPts,
    (_, vy, px, py) => {
      const h = clamp((cy - 4 - vy) / 16, 0, 1);
      return l.shade(ditherPick([244, 122, 32], [255, 236, 208], h, px, py), 0.78);
    },
    0.85,
  );

  // Chubby round Ryukin body outline
  buf.ellipse(cx, cy, 13.8, 11.4, l.shade([148, 56, 20], 0.88), 1);

  // Plump tangerine-orange back fading to creamy pearl belly
  for (let py = Math.floor((cy - 11) * buf.s); py <= Math.ceil((cy + 11) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - 13) * buf.s); px <= Math.ceil((cx + 13) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - cx) / 12.6;
      const ny = (vy - cy) / 10.2;
      if (nx * nx + ny * ny > 1) continue;
      let col: AquaticRGB;
      if (ny < -0.25) col = ditherPick([255, 168, 52], [242, 96, 26], clamp((ny + 0.85) / 0.6, 0, 1), px, py);
      else if (ny < 0.34) col = ditherPick([242, 96, 26], [255, 178, 78], (ny + 0.25) / 0.59, px, py);
      else col = ditherPick([255, 214, 148], [255, 248, 234], clamp((ny - 0.34) / 0.52, 0, 1), px, py);
      // Warm orange crown cap
      if (nx > 0.32 && ny < -0.05) col = mixRgb(col, [242, 76, 26], 0.42);
      // Glossy specular oval
      if (Math.hypot((nx - 0.15) * 1.4, ny + 0.52) < 0.24) {
        col = mixRgb(col, [255, 250, 224], 0.55);
      }
      buf.set(px, py, l.shade(col, 0.82), 255);
    }
  }

  // Gill curve, cute smiling mouth & big shiny eye
  buf.line(cx + 3.8, cy - 3, cx + 2.6, cy + 4.5, l.shade([168, 66, 24], 0.78), 1, 0.72);
  buf.circle(cx + 12.2, cy + 0.2, 1.4, l.shade([242, 98, 42], 0.75), 1);
  buf.circle(cx + 7.6, cy - 1.8, 2.7, [248, 246, 240], 1);
  buf.circle(cx + 8.0, cy - 1.8, 1.75, [22, 18, 26], 1);
  buf.p(cx + 7.2, cy - 2.6, [255, 255, 255], 1);

  // Cute fanning pectoral & pelvic fins
  const flap = Math.sin(t * 4.5) * 1.2;
  buf.ellipse(cx + 1.2, cy + 4.2 + flap * 0.3, 4.4, 2.8, l.shade([255, 232, 198], 0.75), 0.78);
  buf.ellipse(cx - 2.5, cy + 10.6 + flap * 0.2, 3.4, 2.2, l.shade([255, 224, 188], 0.75), 0.72);
}

function drawNeonTetraSchool(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const fishList: readonly { x: number; y: number; scale: number; phase: number }[] = [
    { x: 16, y: 19, scale: 0.92, phase: 0.0 },
    { x: 35, y: 16, scale: 0.98, phase: 1.3 },
    { x: 28, y: 31, scale: 1.12, phase: 2.2 },
    { x: 47, y: 30, scale: 0.95, phase: 3.1 },
    { x: 21, y: 45, scale: 0.96, phase: 4.3 },
  ];

  // Soft bioluminescent cyan aura at night around the darting school
  if (l.glow > 0.05) {
    for (const f of fishList) {
      const fx = f.x + Math.sin(t * 1.6 + f.phase) * 2.0;
      const fy = f.y + Math.cos(t * 2.3 + f.phase) * 1.6;
      buf.glowHalo(fx, fy, 8.5 * f.scale, 5.2 * f.scale, [42, 238, 255], 0.38 * l.glow, 0.2);
    }
  }

  for (const f of fishList) {
    const fx = f.x + Math.sin(t * 1.6 + f.phase) * 2.0;
    const fy = f.y + Math.cos(t * 2.3 + f.phase) * 1.6;
    const s = f.scale;
    const tailWag = Math.sin(t * 7.5 + f.phase) * 1.5 * s;

    // Translucent forked tail
    const tailPts: [number, number][] = [
      [fx - 6 * s, fy],
      [fx - 11.2 * s, fy - 3.6 * s + tailWag],
      [fx - 9.2 * s, fy + tailWag * 0.5],
      [fx - 11.2 * s, fy + 3.6 * s + tailWag],
    ];
    fillPolygon(buf, tailPts, () => l.shade([216, 238, 255], 0.55), 0.72);

    // Sleek dark-backed silver body
    buf.ellipse(fx, fy, 6.8 * s, 2.85 * s, l.shade([28, 42, 62], 0.8), 1);
    buf.ellipse(fx, fy - 0.6 * s, 6.2 * s, 1.9 * s, l.shade([72, 92, 118], 0.75), 1);
    buf.ellipse(fx + 1.2 * s, fy + 1.0 * s, 4.4 * s, 1.25 * s, l.shade([216, 228, 238], 0.7), 1);

    // Signature scarlet-crimson posterior belly band
    buf.ellipse(fx - 2.6 * s, fy + 1.0 * s, 3.6 * s, 1.35 * s, [248, 52, 68], 1);

    // Signature glowing electric cyan neon stripe!
    const neonCol: AquaticRGB = l.glow > 0.2 ? [84, 252, 255] : [36, 230, 248];
    buf.line(fx - 1.4 * s, fy - 0.4 * s, fx + 4.8 * s, fy - 0.5 * s, neonCol, 1.65 * s, 1);
    buf.line(fx + 0.2 * s, fy - 0.55 * s, fx + 4.2 * s, fy - 0.55 * s, [202, 255, 255], 1, 0.92);

    // Tiny glowing cyan iris ring
    buf.circle(fx + 4.7 * s, fy - 0.35 * s, 1.05 * s, [12, 16, 28], 1);
    buf.p(fx + 4.5 * s, fy - 0.65 * s, [240, 255, 255], 1);
  }
}

function drawClownfishReef(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Swaying coral anemone base (bottom-left to bottom-right)
  buf.ellipse(32, 55, 21, 5.2, l.shade([74, 52, 72], 0.9), 1);
  buf.ellipse(31, 53.2, 18, 3.6, l.shade([108, 72, 92], 0.85), 1);

  const tentacleRoots: readonly { x: number; h: number; lean: number; col: AquaticRGB; tip: AquaticRGB }[] = [
    { x: 16, h: 17, lean: -5, col: [212, 76, 128], tip: [255, 198, 224] },
    { x: 22, h: 21, lean: -2, col: [228, 92, 136], tip: [255, 214, 182] },
    { x: 28, h: 16, lean: 1, col: [188, 66, 136], tip: [252, 182, 232] },
    { x: 36, h: 18, lean: 2, col: [228, 86, 122], tip: [255, 206, 192] },
    { x: 43, h: 22, lean: 5, col: [198, 68, 128], tip: [255, 186, 218] },
    { x: 48, h: 15, lean: 7, col: [168, 66, 146], tip: [232, 178, 255] },
  ];
  for (let i = 0; i < tentacleRoots.length; i++) {
    const tr = tentacleRoots[i];
    const sway = Math.sin(t * 2.2 + i * 0.95) * 2.4;
    const baseY = 52;
    for (let s = 0; s <= 10; s++) {
      const f = s / 10;
      const px = tr.x + (tr.lean + sway) * f * f;
      const py = baseY - tr.h * f;
      const r = lerp(2.5, 1.35, f);
      buf.circle(px, py, r, l.shade(mixRgb(tr.col, tr.tip, f * f), 0.8), 1);
    }
    const tx = tr.x + tr.lean + sway;
    const ty = baseY - tr.h;
    buf.circle(tx, ty, 1.8, l.rim(tr.tip), 1);
  }

  // Rising tiny reef bubbles
  const bCycle = (t * 0.42) % 1;
  drawBubble(buf, 50 + Math.sin(t * 2.6) * 1.4, lerp(34, 8, bCycle), 1.6, l);
  drawBubble(buf, 13 + Math.cos(t * 2.1) * 1.2, lerp(30, 10, (bCycle + 0.52) % 1), 1.2, l);

  // Vibrant reef clownfish hovering over anemone!
  const bob = Math.sin(t * 2.4) * 1.8;
  const cx = 33 + Math.sin(t * 0.95) * 1.6;
  const cy = 24 + bob;
  const tailWag = Math.sin(t * 4.5) * 1.8;

  // Tail fin (orange with crisp black outer trim)
  const tailPts: [number, number][] = [
    [cx - 12, cy],
    [cx - 21, cy - 6.8 + tailWag],
    [cx - 22.5, cy + tailWag * 0.6],
    [cx - 21, cy + 6.8 + tailWag],
  ];
  fillPolygon(buf, tailPts, (vx, vy) => {
    const d = Math.hypot(vx - (cx - 12), vy - cy);
    if (d > 9.4) return [24, 18, 24];
    return l.shade(mixRgb([246, 114, 24], [255, 168, 56], clamp((d - 2) / 7, 0, 1)), 0.82);
  });

  // Rounded dorsal fins with black rim
  buf.ellipse(cx - 1, cy - 9.2, 6.2, 3.6, [24, 18, 24], 1);
  buf.ellipse(cx - 1, cy - 8.4, 5.1, 2.7, l.shade([248, 120, 26], 0.82), 1);
  buf.ellipse(cx + 6.2, cy - 8.1, 3.5, 2.6, [24, 18, 24], 1);
  buf.ellipse(cx + 6.2, cy - 7.3, 2.6, 1.9, l.shade([250, 128, 30], 0.82), 1);

  // Anal/ventral rounded fins
  buf.ellipse(cx - 5.5, cy + 8.6, 4.4, 2.8, [24, 18, 24], 1);
  buf.ellipse(cx - 5.5, cy + 7.9, 3.4, 2.0, l.shade([242, 110, 24], 0.82), 1);

  // Outer black ink outline of clownfish body
  buf.ellipse(cx, cy, 14.2, 9.2, [24, 18, 24], 1);

  // Orange body + 3 crisp curved black-edged white bands
  for (let py = Math.floor((cy - 9) * buf.s); py <= Math.ceil((cy + 9) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - 14) * buf.s); px <= Math.ceil((cx + 14) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - cx) / 13.0;
      const ny = (vy - cy) / 8.0;
      if (nx * nx + ny * ny > 1) continue;

      const curveHead = nx - 0.5 + ny * ny * 0.28;
      const curveMid = nx + 0.08 + Math.sin(ny * 1.4) * 0.08 + (ny < 0 ? ny * -0.1 : 0);
      const curveTail = nx + 0.68 - ny * ny * 0.14;

      const inWhiteHead = Math.abs(curveHead) < 0.13;
      const inWhiteMid = Math.abs(curveMid) < 0.155;
      const inWhiteTail = Math.abs(curveTail) < 0.115;

      const inEdge =
        (!inWhiteHead && Math.abs(curveHead) < 0.205) ||
        (!inWhiteMid && Math.abs(curveMid) < 0.23) ||
        (!inWhiteTail && Math.abs(curveTail) < 0.185);

      let col: AquaticRGB;
      if (inEdge) {
        col = [26, 20, 26];
      } else if (inWhiteHead || inWhiteMid || inWhiteTail) {
        col = ny > 0.35 ? [216, 224, 232] : [252, 252, 250];
      } else {
        col =
          ny < -0.22
            ? ditherPick([255, 168, 52], [244, 108, 22], clamp((ny + 0.85) / 0.63, 0, 1), px, py)
            : ditherPick([244, 108, 22], [218, 78, 16], clamp((ny + 0.22) / 0.8, 0, 1), px, py);
      }
      buf.set(px, py, l.shade(col, 0.82), 255);
    }
  }

  // Glossy eye & tiny smiling snout
  buf.circle(cx + 9.2, cy - 1.6, 1.9, [18, 16, 22], 1);
  buf.p(cx + 8.6, cy - 2.2, [255, 255, 255], 1);
  buf.ellipse(cx + 1.8, cy + 2.6, 3.6, 2.2, [24, 18, 24], 1);
  buf.ellipse(cx + 1.8, cy + 2.4, 2.7, 1.5, l.shade([250, 128, 30], 0.84), 1);
}

function drawMoonJellyfish(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const pulse = Math.sin(t * 2.1);
  const cx = 32;
  const bellY = 23 + Math.sin(t * 2.1 - 0.6) * 2.2;
  const rx = 18.5 + pulse * 1.9;
  const ry = 13.8 - pulse * 1.4;

  // Bioluminescent dreamy halo (strongest at night, softly visible by day)
  const glowAmt = lerp(0.32, 0.78, l.glow);
  buf.glowHalo(cx, bellY + 1, rx + 9, ry + 11, [118, 206, 255], glowAmt, 0.22);
  buf.glowHalo(cx, bellY + 6, rx + 5, 16, [224, 138, 252], glowAmt * 0.6, 0.16);

  // 6 slender trailing outer tentacles swaying softly
  for (let i = 0; i < 6; i++) {
    const f = (i - 2.5) / 2.5;
    const rootX = cx + f * (rx - 4.2);
    const len = 23 + (i % 2) * 5;
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const sway = Math.sin(t * 2.4 - k * 4.2 + i * 1.1) * (1.2 + k * 4.6);
      const px = rootX + sway;
      const py = bellY + 4 + k * len;
      const col = mixRgb([124, 224, 255], [226, 148, 252], k * 0.72 + (i & 1) * 0.18);
      buf.p(px, py, l.rim(col), (1 - k * 0.62) * 0.78);
    }
  }

  // 4 wider frilled inner oral arms
  for (let i = 0; i < 4; i++) {
    const f = (i - 1.5) / 1.5;
    const rootX = cx + f * 6.5;
    const len = 18 + (i === 1 || i === 2 ? 4 : 0);
    for (let s = 0; s <= 16; s++) {
      const k = s / 16;
      const wave = Math.sin(t * 2.7 - k * 5.0 + i * 1.6) * (0.8 + k * 3.0);
      const frill = Math.cos(k * 20 + t * 3.0 + i) * 1.0;
      const px = rootX + wave + frill * 0.6;
      const py = bellY + 3 + k * len;
      const col = mixRgb([242, 186, 255], [148, 232, 255], k);
      buf.circle(px, py, lerp(1.5, 0.75, k), l.rim(col), (1 - k * 0.48) * 0.72);
    }
  }

  // Translucent dome bell (outer rim brighter than center for true glass feel)
  for (let py = Math.floor((bellY - ry - 1) * buf.s); py <= Math.ceil((bellY + 6) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - rx - 1) * buf.s); px <= Math.ceil((cx + rx + 1) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - cx) / rx;
      const ny = (vy - bellY) / ry;
      if (ny > 0.36) continue;
      // Scalloped lower bell skirt wave
      const skirtWave = Math.sin(nx * Math.PI * 5 + t * 2.0) * 0.08;
      if (ny > 0.14 + skirtWave) continue;
      const d = Math.hypot(nx, ny);
      if (d > 1) continue;

      const edgeGlow = smoothstep(0.52, 0.98, d);
      const col = ditherPick(
        [82, 148, 232],
        mixRgb([146, 214, 255], [228, 162, 248], clamp(0.5 + nx * 0.5, 0, 1)),
        clamp(edgeGlow * 0.92 + (ny < -0.55 ? 0.35 : 0), 0, 1),
        px,
        py,
      );
      const alpha = clamp(0.38 + edgeGlow * 0.58 + (ny > 0.0 ? 0.16 : 0), 0, 0.96);
      buf.blend(px, py, l.dayFactor > 0.5 ? col : l.rim(col), alpha);
    }
  }

  // Crisp translucent azure-violet rim contour for strong readability on light & dark backgrounds
  drawEllipseRing(buf, cx, bellY, rx, ry, l.dayFactor > 0.5 ? [88, 132, 216] : [206, 236, 255], 0.62, Math.PI, Math.PI * 2);

  // Signature 4 horseshoe-shaped rosy-violet gonads visible inside the bell!
  for (let g = -1; g <= 1; g += 2) {
    drawEllipseRing(buf, cx + g * 4.6, bellY - 3.6, 2.8, 2.0, [252, 168, 238], 0.82, 0.15, Math.PI * 1.45);
    drawEllipseRing(buf, cx + g * 2.2, bellY - 6.0, 2.2, 1.5, [255, 198, 248], 0.72, 0.3, Math.PI * 1.6);
  }

  // Specular rim arcs on glassy dome
  drawEllipseRing(buf, cx - 2, bellY - 1.5, rx - 3, ry - 3, [238, 250, 255], 0.78, Math.PI * 1.15, Math.PI * 1.58);
}

function drawPondTurtle(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const cx = 32;
  const cy = 32 + Math.sin(t * 1.6) * 0.9;
  const paddle = Math.sin(t * 3.1);

  // Expanding concentric water ripples
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const cyc = (t * 0.42 + rIdx * 0.5) % 1;
    drawEllipseRing(
      buf,
      cx,
      cy + 1,
      15 + cyc * 14,
      13 + cyc * 12,
      l.rim([186, 242, 248]),
      (1 - cyc) * 0.46,
    );
  }

  // Soft submerged drop shadow
  buf.ellipse(cx + 1.5, cy + 4.5, 15.5, 12.8, [12, 28, 36], 0.28);

  // Tiny pointed tail
  const tailWag = Math.sin(t * 3.8) * 1.2;
  const tailPts: [number, number][] = [
    [cx - 3, cy + 12],
    [cx + tailWag, cy + 20],
    [cx + 3, cy + 12],
  ];
  fillPolygon(buf, tailPts, () => l.shade([94, 134, 72], 0.85));

  // 4 paddling sage-green flipper legs
  const legDefs: readonly { x: number; y: number; dx: number; dy: number; r: number }[] = [
    { x: cx - 12, y: cy - 6, dx: -5.2, dy: -4.2 + paddle * 2.1, r: 4.1 },
    { x: cx + 12, y: cy - 6, dx: 5.2, dy: -4.2 - paddle * 2.1, r: 4.1 },
    { x: cx - 11, y: cy + 8, dx: -4.4, dy: 4.6 - paddle * 1.8, r: 3.6 },
    { x: cx + 11, y: cy + 8, dx: 4.4, dy: 4.6 + paddle * 1.8, r: 3.6 },
  ];
  for (const leg of legDefs) {
    buf.line(leg.x, leg.y, leg.x + leg.dx, leg.y + leg.dy, l.shade([54, 82, 42], 0.9), leg.r + 1.4, 1);
    buf.line(leg.x, leg.y, leg.x + leg.dx, leg.y + leg.dy, l.shade([108, 156, 84], 0.85), leg.r - 0.3, 1);
    buf.circle(leg.x + leg.dx, leg.y + leg.dy, leg.r * 0.56, l.rim([142, 186, 102]), 0.85);
  }

  // Cute peeking turtle head
  const hx = cx;
  const hy = cy - 17.5 + Math.sin(t * 2.1) * 0.6;
  buf.ellipse(cx, cy - 13.5, 4.4, 5.2, l.shade([88, 128, 66], 0.88), 1);
  buf.ellipse(hx, hy, 5.2, 5.8, l.shade([52, 78, 38], 0.92), 1);
  buf.ellipse(hx, hy, 4.1, 4.7, l.shade([116, 166, 90], 0.86), 1);
  buf.ellipse(hx, hy - 1.2, 2.8, 2.6, l.rim([152, 198, 114]), 0.82);
  // Warm cheek marks & bright eyes
  buf.p(hx - 3.0, hy - 0.6, [238, 156, 124], 0.8);
  buf.p(hx + 3.0, hy - 0.6, [238, 156, 124], 0.8);
  buf.circle(hx - 2.4, hy - 2.4, 1.15, [18, 20, 24], 1);
  buf.circle(hx + 2.4, hy - 2.4, 1.15, [18, 20, 24], 1);
  buf.p(hx - 2.7, hy - 2.8, [255, 255, 255], 0.95);
  buf.p(hx + 2.1, hy - 2.8, [255, 255, 255], 0.95);

  // Domed hexagonal carapace shell!
  const shellRx = 14.2;
  const shellRy = 15.6;
  buf.ellipse(cx, cy, shellRx + 1.1, shellRy + 1.1, l.shade([46, 52, 32], 0.95), 1);

  // Rim skirt of shell (warm amber-brown trim plates)
  for (let py = Math.floor((cy - shellRy) * buf.s); py <= Math.ceil((cy + shellRy) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - shellRx) * buf.s); px <= Math.ceil((cx + shellRx) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - cx) / shellRx;
      const ny = (vy - cy) / shellRy;
      const d = Math.hypot(nx, ny);
      if (d > 1) continue;

      if (d > 0.78) {
        // Scalloped marginal rim plates
        const ang = Math.atan2(ny, nx);
        const seam = Math.abs(Math.sin(ang * 6)) < 0.08;
        const rimCol: AquaticRGB = seam
          ? [64, 52, 30]
          : ditherPick([152, 126, 56], [198, 168, 86], clamp(0.6 - ny * 0.4, 0, 1), px, py);
        buf.set(px, py, l.shade(rimCol, 0.85), 255);
      } else {
        // Hexagonal scute tessellation via nearest scute center distance
        const scutes: readonly [number, number][] = [
          [0, -0.44],
          [0, 0.0],
          [0, 0.44],
          [-0.44, -0.22],
          [0.44, -0.22],
          [-0.44, 0.22],
          [0.44, 0.22],
        ];
        let d1 = 9;
        let d2 = 9;
        let bestIdx = 0;
        for (let i = 0; i < scutes.length; i++) {
          const dist = Math.hypot(nx - scutes[i][0], ny - scutes[i][1]);
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
            bestIdx = i;
          } else if (dist < d2) {
            d2 = dist;
          }
        }
        const isGroove = d2 - d1 < 0.065;
        if (isGroove) {
          buf.set(px, py, l.shade([46, 54, 30], 0.92), 255);
        } else {
          const shadeVal = clamp(0.68 - d1 * 1.1 - ny * 0.24 - nx * 0.14, 0, 1);
          const base = bestIdx < 3 ? [68, 118, 62] as const : [82, 126, 60] as const;
          const mid = bestIdx < 3 ? [116, 158, 72] as const : [132, 156, 74] as const;
          const hi = [178, 198, 102] as const;
          let col: AquaticRGB;
          if (shadeVal < 0.45) col = ditherPick(base, mid, shadeVal / 0.45, px, py);
          else col = ditherPick(mid, hi, (shadeVal - 0.45) / 0.55, px, py);
          buf.set(px, py, l.shade(col, 0.85), 255);
        }
      }
    }
  }
}

function drawLilyPad(
  buf: AquaticStampBufLike,
  l: AquaticStampLightLike,
  cx: number,
  cy: number,
  r: number,
  tilt: number,
  notchAng: number,
  dark: AquaticRGB,
  mid: AquaticRGB,
  hi: AquaticRGB,
): void {
  const ry = r * tilt;
  // Shadow underneath
  buf.ellipse(cx + 0.8, cy + 2.2, r * 1.02, ry * 1.02, [10, 32, 38], 0.3);
  for (let py = Math.floor((cy - ry - 1) * buf.s); py <= Math.ceil((cy + ry + 1) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - r - 1) * buf.s); px <= Math.ceil((cx + r + 1) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - cx) / r;
      const ny = (vy - cy) / ry;
      const d = Math.hypot(nx, ny);
      if (d > 1) continue;
      let a = Math.atan2(ny, nx) - notchAng;
      while (a > Math.PI) a -= Math.PI * 2;
      while (a < -Math.PI) a += Math.PI * 2;
      if (Math.abs(a) < 0.32 && d > 0.08) continue; // Iconic notched slice!

      // Subtle radiating veins
      const vein = Math.abs(Math.sin(a * 5.5)) < 0.06 && d > 0.14 && d < 0.9;
      const lightVal = clamp(0.62 - ny * 0.32 - nx * 0.22 - (d > 0.88 ? 0.22 : 0), 0, 1);
      let col: AquaticRGB;
      if (vein) col = mixRgb(mid, dark, 0.45);
      else if (lightVal < 0.4) col = ditherPick(dark, mid, lightVal / 0.4, px, py);
      else col = ditherPick(mid, hi, (lightVal - 0.4) / 0.6, px, py);
      if (d > 0.92 && ny < 0.2) col = l.rim(hi);
      buf.set(px, py, l.shade(col, 0.86), 255);
    }
  }
}

function drawLilyPadCluster(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const drift = Math.sin(t * 1.4) * 0.6;

  // Expanding thin water ripples around cluster
  const rip1 = (t * 0.38) % 1;
  drawEllipseRing(buf, 31, 35, 22 + rip1 * 9, 16 + rip1 * 6, l.rim([186, 242, 246]), (1 - rip1) * 0.38);

  // Cluster of 3 notched emerald/teal lily pads
  drawLilyPad(buf, l, 20 + drift * 0.4, 24, 13.5, 0.78, 0.85, [28, 86, 68], [46, 132, 96], [96, 186, 132]);
  drawLilyPad(buf, l, 46 - drift * 0.3, 30, 11.5, 0.76, -2.2, [24, 78, 66], [42, 122, 92], [88, 174, 126]);
  drawLilyPad(buf, l, 30 + drift * 0.5, 43, 16.5, 0.74, -0.55, [32, 96, 70], [56, 148, 102], [116, 204, 142]);

  // Tiny pink unopened lotus bud on top-right pad
  const budX = 43 - drift * 0.3;
  const budY = 26;
  buf.ellipse(budX, budY, 3.0, 4.4, l.shade([214, 78, 128], 0.85), 1);
  buf.ellipse(budX, budY - 0.8, 1.9, 3.2, l.rim([252, 174, 204]), 1);
  buf.p(budX - 0.6, budY - 2.2, [255, 236, 242], 0.9);

  // Gorgeous layered pink-cream blooming lotus / water-lily!
  const fx = 28 + drift * 0.5;
  const fy = 36;
  const breath = 1 + Math.sin(t * 2.0) * 0.03;

  // Back petal ring (deep rose -> blush)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.18;
    const px = fx + Math.cos(a) * 6.8 * breath;
    const py = fy + Math.sin(a) * 4.8 * breath;
    buf.ellipse(px, py, 4.1, 2.7, l.shade([214, 72, 122], 0.84), 1);
    buf.ellipse(px, py - 0.6, 2.8, 1.7, l.shade([248, 142, 178], 0.82), 1);
  }
  // Middle petal ring (rose-pink -> cream)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 - 0.25;
    const px = fx + Math.cos(a) * 4.5 * breath;
    const py = fy - 1.2 + Math.sin(a) * 3.1 * breath;
    buf.ellipse(px, py, 3.0, 2.4, l.rim([252, 174, 202]), 1);
    buf.ellipse(px, py - 0.6, 1.8, 1.5, [255, 232, 240], 1);
  }
  // Luminous golden stamen crown
  buf.ellipse(fx, fy - 1.6, 3.3, 2.3, [238, 156, 28], 1);
  buf.ellipse(fx, fy - 2.0, 2.2, 1.5, [255, 226, 92], 1);
  buf.p(fx - 0.6, fy - 2.4, [255, 250, 198], 1);
  buf.p(fx + 0.9, fy - 1.8, [255, 246, 172], 1);

  // Dewdrop sparkles on main pad
  buf.sparkle(20, 42, 1.6, [218, 255, 246], 0.65 + 0.25 * Math.sin(t * 3.0));
}

/* -------------------------------------------------------------------------- */
/* B. Iconic Cut-Out Architecture & Props (10 Hand-Crafted Stamps)            */
/* -------------------------------------------------------------------------- */

function drawRivieraVilla(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Subtle coastal stone terrace plinth
  fillPolygon(buf, [[10, 48], [32, 57], [55, 48], [32, 41]], (_, __, px, py) =>
    l.shade(ditherPick([172, 158, 138], [208, 192, 168], (px % 5) / 5, px, py), 0.9),
  );
  fillPolygon(buf, [[10, 48], [32, 57], [32, 60], [10, 51]], () => l.shade([124, 112, 98], 0.92));
  fillPolygon(buf, [[32, 57], [55, 48], [55, 51], [32, 60]], () => l.shade([102, 92, 82], 0.92));

  // Left sunlit peach-cream stucco facade
  fillPolygon(buf, [[14, 28], [32, 36], [32, 55], [14, 46]], (_, vy, px, py) => {
    const g = clamp((vy - 28) / 26, 0, 1);
    return l.shade(ditherPick([248, 212, 174], [224, 176, 136], g, px, py), 0.85);
  });
  // Right shaded warm apricot wall
  fillPolygon(buf, [[32, 36], [50, 28], [50, 46], [32, 55]], (_, vy, px, py) => {
    const g = clamp((vy - 28) / 26, 0, 1);
    return l.shade(ditherPick([206, 158, 122], [176, 128, 96], g, px, py), 0.9);
  });

  // Terracotta barrel-tile pitched hip roof cleanly covering BOTH walls (zero gap!)
  fillPolygon(buf, [[10, 29], [32, 39], [32, 20], [22, 16]], (vx, vy, px, _py) => {
    const tile = ((Math.floor(vx * 0.9 + vy * 0.45) & 1) === 0);
    return l.shade(tile ? [222, 112, 74] : [192, 86, 54], px % 2 === 0 ? 0.82 : 0.9);
  });
  fillPolygon(buf, [[32, 39], [54, 29], [42, 16], [32, 20]], (vx, vy) => {
    const tile = ((Math.floor(vx * 0.85 - vy * 0.4) & 1) === 0);
    return l.shade(tile ? [184, 82, 52] : [152, 66, 42], 0.9);
  });
  // Upper front hip triangle connecting both slopes cleanly at the ridge
  fillPolygon(buf, [[22, 16], [42, 16], [32, 22]], (vx, vy) => {
    const tile = ((Math.floor(vx * 0.8 + vy * 0.5) & 1) === 0);
    return l.shade(tile ? [232, 128, 86] : [206, 98, 62], 0.84);
  });
  // Crisp sunlit ridge cap & eaves cornice
  buf.line(22, 16, 42, 16, l.rim([246, 168, 124]), 2, 1);
  buf.line(22, 16, 32, 22, l.rim([240, 152, 108]), 1.2, 1);
  buf.line(42, 16, 32, 22, l.shade([168, 76, 48], 0.9), 1.2, 1);
  buf.line(10, 29, 32, 39, l.shade([244, 224, 198], 0.85), 1.3, 1);
  buf.line(32, 39, 54, 29, l.shade([196, 166, 138], 0.9), 1.2, 1);

  // Shuttered coastal windows (warm golden glow at night!)
  const winGlow = clamp(l.glow * (0.94 + Math.sin(t * 2.1) * 0.06), 0, 1);
  const drawWin = (x: number, y: number, w: number, h: number): void => {
    buf.rect(x - 1.5, y, 1.5, h, l.shade([52, 122, 116], 0.88)); // Left shutter
    buf.rect(x + w, y, 1.5, h, l.shade([46, 108, 102], 0.9)); // Right shutter
    if (winGlow > 0.1) {
      buf.glowHalo(x + w / 2, y + h / 2, 7, 7, [255, 198, 92], winGlow * 0.56, 0.2);
      buf.rect(x, y, w, h, mixRgb([44, 58, 76], [255, 218, 116], winGlow));
      buf.p(x + 1, y + 1, [255, 248, 206], winGlow);
    } else {
      buf.rect(x, y, w, h, l.shade([48, 74, 98], 0.92));
      buf.p(x + 0.5, y + 0.5, [126, 172, 208], 0.8);
    }
  };
  drawWin(18.5, 34, 4.2, 5.4);
  drawWin(25.5, 37.5, 4.2, 5.4);
  drawWin(37.5, 37.5, 4.2, 5.4);
  drawWin(43.5, 34.5, 3.6, 4.8);

  // Arched terracotta front doorway
  buf.rect(20.5, 46, 4.8, 5.8, l.shade([104, 62, 42], 0.92));
  buf.ellipse(22.9, 46, 2.4, 2.0, l.shade([104, 62, 42], 0.92), 1);

  // Wrought-iron balcony + cascading magenta bougainvillea!
  buf.line(24.5, 43.2, 31, 46, [44, 38, 42], 1.2, 1);
  buf.puff(26.5, 42.5, 3.2, 2.1, [142, 30, 82], [218, 56, 126], [252, 132, 184], [255, 210, 228], l.sunDir, true, 13);
  buf.puff(29.5, 44.2, 2.4, 1.8, [132, 28, 78], [208, 48, 118], [248, 126, 176], [255, 204, 224], l.sunDir, true, 17);

  // Miniature Mediterranean cypress tree accent beside villa
  buf.rect(52.5, 43, 1.6, 6, l.shade([96, 68, 48], 0.9));
  buf.puff(53.3, 35, 3.4, 9.2, [24, 62, 42], [44, 96, 58], [76, 138, 76], [122, 176, 102], l.sunDir, true, 19);
}

function drawCycladesDome(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Bright white stepped Aegean stone plinth
  fillPolygon(buf, [[10, 50], [32, 59], [54, 50], [32, 42]], () => l.shade([232, 238, 246], 0.72));
  fillPolygon(buf, [[10, 50], [32, 59], [32, 62], [10, 53]], () => l.shade([168, 188, 214], 0.85));
  fillPolygon(buf, [[32, 59], [54, 50], [54, 53], [32, 62]], () => l.shade([124, 148, 186], 0.9));

  // Main limewashed chapel cube (crisp sunlight left vs cool cerulean shadow right)
  fillPolygon(buf, [[14, 30], [32, 38], [32, 57], [14, 48]], () => l.shade([250, 252, 255], 0.66));
  fillPolygon(buf, [[32, 38], [50, 30], [50, 48], [32, 57]], () => l.shade([186, 206, 232], 0.85));
  // Upper white stepped parapet drum
  fillPolygon(buf, [[14, 30], [32, 38], [50, 30], [32, 23]], () => l.shade([242, 246, 252], 0.68));
  buf.ellipse(32, 26.5, 11.2, 4.4, l.shade([244, 248, 255], 0.68), 1);
  buf.rect(20.8, 21.8, 22.4, 5.2, l.shade([242, 246, 252], 0.7));
  buf.rect(32, 21.8, 11.2, 5.2, l.shade([184, 206, 234], 0.85));
  // Crisp cobalt trim cornice band
  buf.rect(20.2, 21.0, 23.6, 1.5, l.shade([36, 102, 208], 0.78));

  // Iconic Santorini Aegean cobalt blue hemispherical dome (seated snugly on drum!)
  for (let py = Math.floor(8 * buf.s); py <= Math.ceil(23 * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor(20 * buf.s); px <= Math.ceil(44 * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = (vx - 32) / 11.9;
      const ny = (vy - 22.0) / 11.6;
      if (ny > 0 || nx * nx + ny * ny > 1) continue;
      const lightAmt = clamp(0.62 - nx * 0.48 - ny * 0.25 + l.sunDir * 0.14, 0, 1);
      let col: AquaticRGB;
      if (lightAmt < 0.34) col = ditherPick([18, 52, 134], [34, 96, 204], lightAmt / 0.34, px, py);
      else if (lightAmt < 0.74) col = ditherPick([34, 96, 204], [74, 152, 242], (lightAmt - 0.34) / 0.4, px, py);
      else col = ditherPick([74, 152, 242], [166, 218, 255], (lightAmt - 0.74) / 0.26, px, py);
      buf.set(px, py, l.shade(col, 0.78), 255);
    }
  }

  // White dome finial & crisp cross
  buf.line(32, 4.5, 32, 10.8, l.rim([252, 254, 255]), 1.3, 1);
  buf.line(29.6, 6.8, 34.4, 6.8, l.rim([252, 254, 255]), 1.3, 1);

  // Distinct white bell-gable arch on right corner with blue trim & golden bell
  buf.rect(44.2, 19.5, 7.2, 12.2, l.shade([248, 252, 255], 0.7));
  buf.rect(48.6, 19.5, 2.8, 12.2, l.shade([162, 186, 222], 0.86));
  buf.rect(43.6, 18.8, 8.4, 1.4, l.shade([38, 102, 206], 0.78));
  buf.rect(46.0, 22.4, 3.6, 5.2, l.shade([32, 68, 138], 0.86));
  buf.ellipse(47.8, 22.4, 1.8, 1.6, l.shade([32, 68, 138], 0.86), 1);
  buf.circle(47.8, 26.1 + Math.sin(t * 2.5) * 1.4, 1.25, l.rim([246, 198, 72]), 1);
  const gullX = 8 + ((t * 7.5) % 16);
  buf.p(gullX, 11.2, l.shade([36, 44, 62], 0.8), 0.95);
  buf.p(gullX + 1.4, 10.5, l.shade([36, 44, 62], 0.75), 0.9);
  buf.p(gullX - 1.2, 10.6, l.shade([36, 44, 62], 0.75), 0.9);
  buf.line(47.8, 15.8, 47.8, 19.0, l.rim([252, 254, 255]), 1.1, 1);

  // Arched cobalt doorway & glowing night windows
  const glow = l.glow;
  buf.rect(19.5, 43.2, 4.6, 6.4, l.shade([30, 92, 196], 0.8));
  buf.ellipse(21.8, 43.2, 2.3, 2.0, l.shade([30, 92, 196], 0.8), 1);

  const winPos: readonly [number, number][] = [[25.8, 38.6], [37.8, 39.2], [43.2, 36.8]];
  for (const [wx, wy] of winPos) {
    if (glow > 0.1) {
      buf.glowHalo(wx + 1.5, wy + 2, 5.5, 5.5, [255, 206, 102], glow * 0.52, 0.2);
      buf.rect(wx, wy, 3.2, 4.4, mixRgb([34, 88, 182], [255, 222, 122], glow));
    } else {
      buf.rect(wx, wy, 3.2, 4.4, l.shade([32, 84, 172], 0.84));
      buf.p(wx + 0.6, wy + 0.6, [138, 194, 248], 0.85);
    }
  }

  // Tiny terracotta pot of pink bougainvillea at doorstep
  buf.rect(15.2, 48.2, 3.2, 2.8, l.shade([196, 98, 66], 0.88));
  buf.puff(16.8, 46.2, 2.6, 2.0, [154, 34, 86], [228, 62, 134], [255, 148, 196], [255, 218, 232], l.sunDir, true, 23);
}

function drawOakHillCottage(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Mossy grassy hilltop mound base
  buf.ellipse(32, 53.5, 26, 7.2, l.shade([44, 78, 42], 0.9), 1);
  buf.ellipse(32, 51.8, 23, 5.5, l.shade([72, 122, 54], 0.84), 1);

  // Golden-amber fairytale oak canopy wrapping behind upper-left shoulder
  buf.rect(12, 26, 4.2, 24, l.shade([74, 52, 38], 0.92));
  buf.puff(14, 19, 11.5, 9.8, [126, 68, 22], [198, 124, 38], [244, 186, 64], [255, 230, 132], l.sunDir, true, 29);
  buf.puff(24, 14, 8.8, 7.4, [118, 62, 22], [186, 112, 34], [238, 178, 62], [255, 224, 126], l.sunDir, true, 31);

  // Cozy cream-stone fairytale cottage walls
  buf.rect(20, 32, 26, 20, l.shade([232, 226, 208], 0.82));
  buf.rect(36, 32, 10, 20, l.shade([182, 178, 168], 0.88));
  // Subtle stone masonry speckles
  for (let i = 0; i < 12; i++) {
    buf.p(21 + (i * 7) % 23, 35 + (i * 5) % 15, l.shade([168, 160, 144], 0.86), 0.7);
  }

  // Curling chimney smoke rising smoothly upward!
  buf.rect(39.5, 16, 4.6, 10, l.shade([124, 114, 108], 0.9));
  buf.rect(38.8, 15.2, 6.0, 1.8, l.shade([154, 142, 132], 0.88));
  for (let s = 0; s < 5; s++) {
    const cyc = (t * 0.42 + s * 0.2) % 1;
    const sx = 41.8 + Math.sin(t * 2.2 + s * 1.3) * (1.2 + cyc * 3.8) + cyc * 3.2;
    const sy = lerp(14.5, 2.5, cyc);
    buf.circle(sx, sy, lerp(1.6, 3.8, cyc), l.rim([224, 228, 238]), (1 - cyc) * 0.62);
  }

  // Steep pitched slate-blue mossy roof
  fillPolygon(buf, [[16, 33], [33, 18], [50, 33]], (vx, vy, px, py) => {
    const isRight = vx > 33;
    const sh = ((Math.floor(vy * 0.8) + (Math.floor(vx * 0.5) & 1)) & 1) === 0;
    const c: AquaticRGB = isRight
      ? sh ? [56, 66, 94] : [42, 50, 74]
      : sh ? [82, 96, 128] : [64, 76, 104];
    return l.shade(c, (px + py) % 5 === 0 ? 0.96 : 0.84);
  });
  buf.line(16, 33, 33, 18, l.rim([156, 178, 212]), 1.4, 1);

  // Warm timber arched doorway + glowing multi-pane golden windows!
  const glow = lerp(0.45, 1.0, l.glow);
  buf.rect(29.8, 41.5, 6.4, 10.5, l.shade([108, 66, 38], 0.9));
  buf.ellipse(33, 41.5, 3.2, 2.6, l.shade([108, 66, 38], 0.9), 1);

  const windows: readonly [number, number][] = [[22.4, 39], [39.2, 39], [30.6, 26.5]];
  for (const [wx, wy] of windows) {
    buf.glowHalo(wx + 2.4, wy + 2.4, 8.2, 7.6, [255, 188, 66], glow * 0.58, 0.22);
    buf.rect(wx, wy, 4.8, 5.2, [255, 206, 86]);
    buf.rect(wx + 0.8, wy + 0.8, 3.2, 3.6, [255, 242, 172]);
    // Window cross mullions
    buf.line(wx + 2.4, wy, wx + 2.4, wy + 5.2, [92, 58, 34], 0.9, 1);
    buf.line(wx, wy + 2.6, wx + 4.8, wy + 2.6, [92, 58, 34], 0.9, 1);
  }

  // Tiny scattered meadow wildflowers on hill
  buf.p(16, 54, [255, 224, 96], 0.9);
  buf.p(23, 55.5, [255, 152, 184], 0.9);
  buf.p(44, 54.5, [255, 248, 212], 0.9);
}

function drawRamenStall(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Grounded stone pavement strip
  buf.rect(6, 55, 52, 3.5, l.shade([68, 64, 72], 0.9));

  // Cozy timber booth body & warm interior back wall
  buf.rect(12, 24, 40, 29, l.shade([56, 36, 28], 0.92));
  const innerGlow = lerp(0.55, 1.0, l.glow);
  buf.glowHalo(32, 36, 22, 16, [255, 174, 76], innerGlow * 0.42, 0.24);
  buf.rect(15, 27, 34, 15, mixRgb([124, 82, 46], [244, 178, 86], innerGlow * 0.72));

  // Slanted wooden roof with corrugated tile ridges
  fillPolygon(buf, [[7, 25], [13, 14], [51, 14], [57, 25]], (vx, vy) => {
    const ridge = (Math.floor(vx * 0.7) & 1) === 0;
    return l.shade(ridge ? [86, 62, 54] : [62, 44, 42], vy < 19 ? 0.8 : 0.92);
  });
  buf.line(13, 14, 51, 14, l.rim([146, 112, 92]), 1.6, 1);

  // Iconic vermilion-red swaying noren curtain panels with authentic cream ring crests!
  for (let i = 0; i < 4; i++) {
    const nx = 15 + i * 8.6;
    const sway = Math.sin(t * 2.2 + i * 0.65) * 0.9;
    buf.rect(nx + sway * 0.4, 24.6, 7.6, 9.2, l.shade([196, 40, 42], 0.86));
    buf.rect(nx + sway * 0.4, 24.6, 7.6, 1.3, l.rim([238, 76, 64]));
    // Minimal traditional cream mon ring crest + bottom hem wave
    drawEllipseRing(buf, nx + 3.8 + sway * 0.4, 29.2, 2.0, 2.0, [252, 238, 214], 0.9);
    buf.p(nx + 3.8 + sway * 0.4, 29.2, [252, 238, 214], 0.88);
    buf.line(nx + 1.0 + sway * 0.4, 33.0, nx + 6.6 + sway * 0.4, 33.0, [154, 28, 32], 1, 0.85);
  }

  // Rising hot ramen broth steam wisps!
  for (let s = 0; s < 4; s++) {
    const cyc = (t * 0.65 + s * 0.25) % 1;
    const sx = 24 + s * 5 + Math.sin(t * 3.1 + s * 1.4) * 1.8;
    const sy = lerp(40, 29, cyc);
    buf.circle(sx, sy, lerp(1.1, 2.2, cyc), [255, 248, 236], (1 - cyc) * 0.56);
  }

  // Warm wooden serving counter & tiny ceramic ramen bowls
  buf.rect(10, 41, 44, 4.2, l.shade([168, 108, 62], 0.84));
  buf.rect(10, 41, 44, 1.1, l.rim([214, 152, 92]));
  buf.rect(13, 45.2, 38, 9.8, l.shade([108, 64, 38], 0.9));
  // 2 ramen bowls on counter
  for (const bx of [23, 38]) {
    buf.ellipse(bx, 40.6, 2.8, 1.5, [242, 236, 224], 1);
    buf.ellipse(bx, 40.2, 2.1, 0.9, [238, 146, 56], 1);
  }

  // 3 cute wooden round stools in front
  for (const sx of [18, 32, 46]) {
    buf.rect(sx - 2.6, 48.2, 5.2, 1.8, l.shade([156, 98, 56], 0.86));
    buf.line(sx - 1.8, 50, sx - 2.2, 55.2, l.shade([88, 52, 32], 0.92), 1.1, 1);
    buf.line(sx + 1.8, 50, sx + 2.2, 55.2, l.shade([88, 52, 32], 0.92), 1.1, 1);
  }

  // Two glowing swinging red paper chochin lanterns flanking the eaves!
  const lGlow = lerp(0.58, 1.0, l.glow);
  for (const lx of [9.8, 54.2]) {
    const swing = Math.sin(t * 2.4 + lx * 0.2) * 1.1;
    buf.line(lx, 24.5, lx + swing, 28, [34, 24, 22], 1, 1);
    buf.glowHalo(lx + swing, 32.5, 11, 12, [255, 108, 54], lGlow * 0.68, 0.2);
    buf.ellipse(lx + swing, 32.5, 3.8, 4.8, mixRgb([214, 48, 38], [255, 116, 62], lGlow * 0.55), 1);
    buf.ellipse(lx + swing, 32.5, 1.8, 2.8, [255, 222, 134], lGlow * 0.85);
    buf.rect(lx + swing - 2.1, 27.6, 4.2, 1.1, [34, 24, 22]);
    buf.rect(lx + swing - 2.1, 36.8, 4.2, 1.1, [34, 24, 22]);
  }
}

function drawSailboatWhite(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const bob = Math.sin(t * 2.2) * 1.4;
  const tilt = Math.sin(t * 1.7) * 0.04;
  const cx = 32;
  const waterY = 48.5;

  // Sapphire coastal wave crest & white foam wake underneath
  fillPolygon(
    buf,
    [[8, waterY + 2], [18, waterY - 1 + Math.sin(t * 3) * 0.8], [32, waterY + 1], [48, waterY - 1 + Math.cos(t * 3) * 0.8], [56, waterY + 2], [50, waterY + 7], [14, waterY + 7]],
    (_, vy, px, py) => l.shade(ditherPick([28, 124, 178], [16, 68, 122], clamp((vy - waterY) / 7, 0, 1), px, py), 0.85),
    0.85,
  );
  buf.line(10, waterY + 1, 22, waterY + 1.6, l.rim([238, 250, 255]), 1.2, 0.88);
  buf.line(42, waterY + 0.6, 54, waterY + 2.2, l.rim([238, 250, 255]), 1.1, 0.72);

  // Tall wooden mast & boom (with subtle rocking pivot)
  const mastX = cx - 2 + Math.sin(tilt) * 10;
  const mastTopY = 8 + bob;
  buf.line(cx - 2, waterY - 2 + bob, mastX, mastTopY, l.shade([102, 68, 42], 0.9), 1.8, 1);
  buf.line(cx - 2, 37.5 + bob, cx + 19, 36.2 + bob, l.shade([114, 76, 46], 0.88), 1.4, 1);

  // Billowing creamy-white mainsail (curved belly!)
  const sailBelly = Math.sin(t * 2.5) * 1.1;
  fillPolygon(
    buf,
    [
      [mastX + 0.5, mastTopY + 3],
      [cx + 12 + sailBelly, 22 + bob],
      [cx + 18 + sailBelly, 35.8 + bob],
      [cx - 1.5, 36.8 + bob],
    ],
    (vx, vy, px, py) => {
      const f = clamp((vx - cx) / 18, 0, 1);
      const fold = Math.sin((vy - 12) * 0.25) * 0.14;
      const tVal = clamp(f * 0.72 + fold, 0, 1);
      return l.shade(ditherPick([255, 252, 244], [208, 214, 226], tVal, px, py), 0.76);
    },
    1,
  );

  // Crisp triangular foresail jib
  fillPolygon(
    buf,
    [
      [mastX - 0.5, mastTopY + 6],
      [cx - 1.2, 38.5 + bob],
      [cx - 19.5 - sailBelly * 0.5, 40.5 + bob],
    ],
    (vx, _, px, py) => {
      const f = clamp((cx - vx) / 20, 0, 1);
      return l.shade(ditherPick([252, 248, 238], [218, 224, 234], f * 0.65, px, py), 0.78);
    },
    1,
  );

  // Fluttering crimson masthead pennant!
  const flagWave = Math.sin(t * 5.6) * 1.4;
  fillPolygon(
    buf,
    [[mastX, mastTopY], [mastX + 8.2, mastTopY + 1.4 + flagWave], [mastX, mastTopY + 3.2]],
    () => l.shade([228, 62, 54], 0.8),
  );

  // Varnished mahogany wooden hull with crisp white sheer stripe
  fillPolygon(
    buf,
    [[11, 41.2 + bob], [50, 41.2 + bob], [45, 48.2 + bob], [16, 48.2 + bob]],
    (_, vy, px, py) => {
      const g = clamp((vy - (41 + bob)) / 7, 0, 1);
      return l.shade(ditherPick([154, 78, 42], [96, 44, 24], g, px, py), 0.86);
    },
    1,
  );
  buf.line(12.5, 42.4 + bob, 48.5, 42.4 + bob, l.rim([248, 246, 240]), 1.3, 1);
  // Warm rigging stay line
  buf.line(mastX, mastTopY + 5, 11.5, 41 + bob, l.shade([168, 178, 194], 0.7), 1, 0.55);
}

function drawLunarStreetlamp(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Flagstone ground strip
  buf.ellipse(32, 56.5, 24, 3.6, l.shade([58, 64, 76], 0.92), 1);

  // Atmospheric misty light cone projected downward from the lamp head!
  const coneStrength = lerp(0.28, 0.68, l.glow);
  const coneCol: AquaticRGB = l.glow > 0.2 ? [255, 232, 168] : [206, 234, 255];
  for (let py = Math.floor(17 * buf.s); py <= Math.ceil(56 * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    const f = (vy - 17) / 39;
    const halfW = lerp(3.4, 22.0, f);
    for (let px = Math.floor((22 - halfW) * buf.s); px <= Math.ceil((22 + halfW) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const nx = Math.abs(vx - 22) / halfW;
      const fade = (1 - nx * nx) * (1 - f * 0.68);
      if (fade * coneStrength > bayerAt(px, py) * 0.85) {
        buf.blend(px, py, coneCol, fade * coneStrength * 0.45);
      }
    }
  }

  // Tall Victorian cast-iron lamp post & decorative curved scroll arm
  buf.rect(19.6, 51, 4.8, 5.8, l.shade([44, 52, 66], 0.92));
  buf.rect(20.9, 17.5, 2.2, 34, l.shade([52, 62, 78], 0.9));
  buf.line(22, 17.5, 22, 10, l.shade([56, 66, 84], 0.9), 1.6, 1);
  // Subtle highlight on iron post catching moonlight
  buf.line(21.2, 20, 21.2, 50, l.rim([126, 148, 178]), 1, 0.55);

  // Ornate glass lantern head + glowing core halo
  buf.glowHalo(22, 14, 13, 12, [255, 224, 136], lerp(0.35, 0.82, l.glow), 0.22);
  fillPolygon(buf, [[18, 10], [26, 10], [24.8, 17], [19.2, 17]], () => [255, 240, 176], 0.95);
  buf.circle(22, 13.5, 2.2, [255, 255, 236], 1);
  fillPolygon(buf, [[17, 10], [22, 6.5], [27, 10]], () => l.shade([40, 48, 62], 0.92));

  // Cozy weathered wooden park bench standing inside the beam
  const bx = 29;
  const by = 43.5;
  buf.rect(bx, by, 21, 2.6, l.shade([124, 86, 56], 0.88)); // Top backrest slat
  buf.rect(bx, by + 3.8, 21, 2.4, l.shade([108, 74, 48], 0.9)); // Lower backrest slat
  buf.rect(bx - 1.2, by + 7.2, 23.4, 2.4, l.shade([136, 94, 62], 0.86)); // Bench seat
  // Iron legs & scroll armrests
  for (const lx of [bx + 1.2, bx + 19.2]) {
    buf.line(lx, by + 1, lx, 56.2, l.shade([42, 48, 62], 0.92), 1.6, 1);
    buf.rect(lx - 1.4, by + 6.2, 2.8, 1.5, l.shade([58, 68, 86], 0.9));
  }

  // Tiny drifting luminous dust motes / moths floating inside light cone!
  for (let i = 0; i < 4; i++) {
    const mx = 22 + Math.sin(t * 1.9 + i * 2.1) * (4.5 + i * 2.2);
    const my = 21 + ((i * 8 + t * 2.4) % 24);
    buf.p(mx, my, [255, 252, 216], 0.72 + Math.sin(t * 5 + i) * 0.25);
  }
}

function drawStainedGlassArch(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const cx = 32;
  const shimmer = 0.86 + Math.sin(t * 2.2) * 0.14;
  const glowBoost = lerp(0.45, 1.0, l.glow);

  // Outer ambient prismatic light halo at night
  if (l.glow > 0.08) {
    buf.glowHalo(cx, 30, 24, 28, [122, 168, 255], glowBoost * 0.42, 0.28);
    buf.glowHalo(cx, 22, 15, 14, [255, 198, 96], glowBoost * 0.36, 0.22);
  }

  // Inside Gothic pointed arch predicate
  const inArch = (vx: number, vy: number, margin: number): boolean => {
    const w = 17.5 - margin;
    if (vy < 6 + margin || vy > 56 - margin) return false;
    if (vy >= 26) return Math.abs(vx - cx) <= w;
    // Two intersecting Gothic pointed arcs
    const r = 27.5 - margin;
    const dl = Math.hypot(vx - (cx + 10), vy - 26);
    const dr = Math.hypot(vx - (cx - 10), vy - 26);
    return dl <= r && dr <= r;
  };

  // Carved slate stone outer arch frame + glowing stained glass panes
  for (let py = 0; py < buf.size; py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = 0; px < buf.size; px++) {
      const vx = (px + 0.5) / buf.s;
      if (!inArch(vx, vy, 0)) continue;
      if (!inArch(vx, vy, 3.2)) {
        const bevel = clamp(0.65 - (vx - cx) * 0.025, 0.2, 0.9);
        const stone = ditherPick([44, 48, 64], [96, 102, 126], bevel, px, py);
        buf.set(px, py, l.shade(stone, 0.88), 255);
        continue;
      }

      // Jewel-toned Gothic stained glass!
      let col: AquaticRGB;
      const distRose = Math.hypot(vx - cx, vy - 21);
      const angRose = Math.atan2(vy - 21, vx - cx);

      if (vy < 32 && distRose < 9.2) {
        // Upper circular rose-window medallion
        if (distRose < 2.2) {
          col = [255, 232, 118]; // Golden sun core
        } else if (Math.abs(distRose - 5.4) < 0.7 || Math.abs(distRose - 8.6) < 0.8 || Math.abs(Math.sin(angRose * 4)) < 0.14) {
          col = [24, 24, 34]; // Dark lead came
        } else {
          const slice = (Math.floor((angRose + Math.PI) / (Math.PI / 4)) & 3);
          col =
            slice === 0 ? [246, 86, 128] : slice === 1 ? [56, 146, 255] : slice === 2 ? [255, 198, 68] : [64, 212, 168];
        }
      } else {
        // Tall diamond-leaded lancet panes
        const isMullion = Math.abs(vx - cx) < 1.35 || Math.abs(vy - 31) < 1.25;
        const diagA = Math.abs(((vx + vy) % 8.5) - 4.25) > 3.7;
        const diagB = Math.abs(((vx - vy + 64) % 8.5) - 4.25) > 3.7;
        if (isMullion || diagA || diagB) {
          col = [24, 24, 34];
        } else {
          const band = (Math.floor((vx + vy) / 8.5) + Math.floor((vx - vy + 64) / 8.5)) & 3;
          col =
            band === 0 ? [42, 124, 248] : band === 1 ? [252, 188, 62] : band === 2 ? [226, 68, 122] : [54, 188, 178];
        }
      }
      // Luminous backlight shimmer
      const bright = lerp(0.84, 1.18, glowBoost * shimmer);
      buf.set(px, py, scaleRgb(col, bright), 255);
    }
  }

  // Carved stone sill plinth
  buf.rect(11.5, 55, 41, 4.5, l.shade([78, 84, 104], 0.9));
  buf.line(12, 55.2, 52, 55.2, l.rim([152, 162, 188]), 1.2, 0.9);
  buf.sparkle(cx, 21, 2.2, [255, 246, 192], 0.72 * glowBoost);
}

function drawWisteriaTrellis(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  // Stone pillar footing bases
  buf.rect(8, 52.5, 7, 5.5, l.shade([132, 134, 144], 0.9));
  buf.rect(49, 52.5, 7, 5.5, l.shade([132, 134, 144], 0.9));

  // Aged dark cedar trellis posts & overhead pergola lattice
  buf.rect(9.5, 16, 4.0, 38, l.shade([86, 58, 44], 0.92));
  buf.rect(50.5, 16, 4.0, 38, l.shade([76, 50, 38], 0.92));
  buf.rect(4, 12, 56, 3.6, l.shade([102, 68, 50], 0.88));
  buf.rect(7, 16.2, 50, 2.6, l.shade([82, 54, 40], 0.9));
  for (let x = 10; x <= 54; x += 7) {
    buf.rect(x, 8.8, 2.2, 4.2, l.shade([114, 78, 56], 0.86));
  }

  // Lush emerald vine canopy crowning the pergola
  const leaves: readonly [number, number, number, number][] = [
    [13, 12, 9.5, 5.5], [24, 10, 10.5, 6.2], [36, 11, 11.2, 6.0], [49, 12, 9.8, 5.6],
  ];
  for (let i = 0; i < leaves.length; i++) {
    const [lx, ly, rx, ry] = leaves[i];
    buf.puff(lx, ly, rx, ry, [28, 74, 46], [52, 122, 68], [94, 168, 92], [156, 212, 132], l.sunDir, true, 41 + i * 7);
  }

  // Cascading tapering clusters of airy swaying wisteria racemes (staggered with gaps!)
  const clusters: readonly { x: number; len: number; phase: number }[] = [
    { x: 15.5, len: 22, phase: 0.2 },
    { x: 22.0, len: 30, phase: 0.9 },
    { x: 29.0, len: 18, phase: 1.7 },
    { x: 35.5, len: 33, phase: 2.4 },
    { x: 42.5, len: 25, phase: 3.1 },
    { x: 48.2, len: 19, phase: 4.0 },
  ];
  for (const cl of clusters) {
    const swayBase = Math.sin(t * 2.1 + cl.phase);
    const topY = 17.5;
    for (let k = 0; k <= 9; k++) {
      const f = k / 9;
      const sway = swayBase * (f * f * 2.6);
      const px = cl.x + sway + Math.sin(k * 2.4 + cl.phase) * 0.8;
      const py = topY + f * cl.len;
      const rad = lerp(2.5, 0.95, f);
      const col: AquaticRGB =
        f < 0.34
          ? mixRgb([102, 52, 174], [156, 98, 224], f / 0.34)
          : f < 0.72
            ? mixRgb([156, 98, 224], [212, 172, 250], (f - 0.34) / 0.38)
            : mixRgb([212, 172, 250], [250, 240, 255], (f - 0.72) / 0.28);
      buf.circle(px, py, rad, l.shade(col, 0.78), 1);
      if (f < 0.65) {
        buf.circle(px + (k % 2 === 0 ? -1.4 : 1.4), py + 0.5, rad * 0.68, l.shade(mixRgb(col, [242, 224, 255], 0.25), 0.76), 1);
      }
      if (f < 0.55 && k % 2 === 0) {
        buf.p(px - rad * 0.4, py - 0.4, l.rim([246, 232, 255]), 0.92);
      }
    }
  }

  // Drifting fallen lilac petals!
  for (let i = 0; i < 4; i++) {
    const cyc = (t * 0.28 + i * 0.25) % 1;
    const px = 16 + i * 11 + Math.sin(t * 2.5 + i * 1.9) * 3.5;
    const py = lerp(34, 59, cyc);
    buf.p(px, py, [226, 188, 255], (1 - cyc * 0.5) * 0.9);
    buf.p(px + 0.8, py + 0.4, [248, 234, 255], (1 - cyc * 0.5) * 0.7);
  }
}

function drawRingedSaturn(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const cx = 32;
  const cy = 32 + Math.sin(t * 1.4) * 0.8;
  const tilt = -0.34;
  const cosT = Math.cos(-tilt);
  const sinT = Math.sin(-tilt);
  const planetR = 12.8;

  // Soft celestial starlight aura halo
  const haloAmt = lerp(0.28, 0.68, l.glow);
  buf.glowHalo(cx, cy, 27, 22, [156, 206, 255], haloAmt, 0.34);

  // Subtle twinkling corner stars
  buf.sparkle(10, 12, 1.8, [226, 240, 255], 0.55 + 0.4 * Math.sin(t * 2.7));
  buf.sparkle(54, 16, 1.4, [255, 242, 204], 0.45 + 0.45 * Math.cos(t * 3.2));
  buf.sparkle(14, 52, 1.3, [202, 228, 255], 0.4 + 0.35 * Math.sin(t * 2.1 + 1));

  // Helper to shade Saturn ring band
  const drawRingHalf = (front: boolean): void => {
    for (let py = Math.floor((cy - 18) * buf.s); py <= Math.ceil((cy + 18) * buf.s); py++) {
      const vy = (py + 0.5) / buf.s;
      for (let px = Math.floor((cx - 30) * buf.s); px <= Math.ceil((cx + 30) * buf.s); px++) {
        const vx = (px + 0.5) / buf.s;
        const dx = vx - cx;
        const dy = vy - cy;
        const rx = dx * cosT - dy * sinT;
        const ry = (dx * sinT + dy * cosT) * 3.15; // Foreshorten ellipse!
        if ((front && ry < 0) || (!front && ry >= 0)) continue;
        const d = Math.hypot(rx, ry);
        if (d < 15.8 || d > 28.4) continue;
        // Crisp dark Cassini Division gap!
        if (d > 22.8 && d < 24.4) continue;

        let col: AquaticRGB;
        let a: number;
        if (d < 17.5) {
          col = [152, 174, 206]; // Inner translucent C-ring
          a = 0.52;
        } else if (d < 22.8) {
          const band = Math.sin(d * 2.1) > 0;
          col = band ? [246, 232, 202] : [206, 214, 234]; // Bright B-ring
          a = 0.94;
        } else {
          col = ditherPick([186, 204, 232], [234, 238, 250], clamp((d - 24.4) / 4, 0, 1), px, py);
          a = 0.84;
        }
        // Smooth soft shadow cast by Saturn onto rear-right side of ring
        if (!front && rx > 8 && rx < 20) {
          const sAmt = smoothstep(8, 12, rx) * (1 - smoothstep(15, 20, rx));
          col = mixRgb(col, [48, 62, 102], sAmt * 0.52);
        }
        buf.blend(px, py, col, a);
      }
    }
  };

  // 1. Back half of Saturn rings
  drawRingHalf(false);

  // 2. Banded ice-blue & ivory Saturn globe
  for (let py = Math.floor((cy - planetR) * buf.s); py <= Math.ceil((cy + planetR) * buf.s); py++) {
    const vy = (py + 0.5) / buf.s;
    for (let px = Math.floor((cx - planetR) * buf.s); px <= Math.ceil((cx + planetR) * buf.s); px++) {
      const vx = (px + 0.5) / buf.s;
      const dx = vx - cx;
      const dy = vy - cy;
      const d = Math.hypot(dx, dy) / planetR;
      if (d > 1) continue;
      // Tilted atmospheric bands
      const bandCoord = (dx * sinT + dy * cosT) / planetR;
      const stripe = Math.sin(bandCoord * 13.5) * 0.5 + 0.5;
      const baseCol: AquaticRGB = ditherPick([148, 178, 218], [242, 232, 204], stripe, px, py);
      // Spherical crescent shading from upper-left sunlight
      const lightVal = clamp(0.66 - (dx / planetR) * 0.44 - (dy / planetR) * 0.34, 0, 1);
      let col: AquaticRGB;
      if (lightVal < 0.32) col = ditherPick([42, 54, 92], baseCol, lightVal / 0.32, px, py);
      else if (lightVal > 0.78) col = mixRgb(baseCol, [255, 252, 240], 0.46);
      else col = baseCol;
      buf.set(px, py, col, 255);
    }
  }

  // 3. Front half of Saturn rings cleanly crossing in front of the globe!
  drawRingHalf(true);
}

function drawEmeraldBlackCat(buf: AquaticStampBufLike, l: AquaticStampLightLike, t: number): void {
  const cx = 32;
  const tailWag = Math.sin(t * 2.1) * 3.8;
  // Periodic natural blink every ~4 seconds
  const blinkPhase = t % 4.2;
  const eyeOpen = blinkPhase > 3.92 && blinkPhase < 4.08 ? 0.2 : 1.0;

  // Soft ground shadow
  buf.ellipse(cx + 1, 55.2, 16, 3.2, [10, 14, 24], 0.32);

  // Sleek curling tail swaying behind and sweeping forward on right!
  for (let s = 0; s <= 20; s++) {
    const k = s / 20;
    const tx = cx + 10 + Math.sin(k * 2.8) * 11 + tailWag * k * k;
    const ty = lerp(52, 28, k) - Math.sin(k * Math.PI) * 5;
    const r = lerp(2.8, 1.9, k);
    buf.circle(tx, ty, r, [20, 22, 32], 1);
    if (k > 0.15) buf.p(tx - 0.9, ty - 0.7, [98, 124, 166], 0.68); // Crisp moonlight rim on tail
  }

  // Seated sleek black cat silhouette with crisp indigo rim highlights so it reads on ANY background!
  buf.ellipse(cx, 44.5, 11.4, 12.2, [20, 22, 32], 1);
  buf.ellipse(cx - 2.6, 42.5, 7.6, 9.2, [28, 32, 46], 0.9);
  // Subtle left rim highlight catching starlight/moonlight
  drawEllipseRing(buf, cx, 44.5, 10.6, 11.4, [88, 112, 152], 0.52, Math.PI * 0.72, Math.PI * 1.28);

  // Chest tuft & dainty tucked front paws
  buf.ellipse(cx - 3.6, 53.6, 3.4, 2.2, [24, 26, 38], 1);
  buf.ellipse(cx + 3.6, 53.6, 3.4, 2.2, [24, 26, 38], 1);
  buf.line(cx - 2.8, 41, cx - 2.8, 52.5, [48, 58, 82], 1, 0.55);
  buf.line(cx + 2.8, 41, cx + 2.8, 52.5, [48, 58, 82], 1, 0.55);

  // Perked pointed ears with subtle rose inner tint
  const earL: [number, number][] = [[cx - 10, 22], [cx - 11.5, 9], [cx - 2.2, 17]];
  const earR: [number, number][] = [[cx + 10, 22], [cx + 11.5, 9], [cx + 2.2, 17]];
  fillPolygon(buf, earL, () => [20, 22, 32]);
  fillPolygon(buf, earR, () => [20, 22, 32]);
  fillPolygon(buf, [[cx - 8.8, 19], [cx - 9.8, 12.2], [cx - 4.2, 17.5]], () => [88, 56, 78]);
  fillPolygon(buf, [[cx + 8.8, 19], [cx + 9.8, 12.2], [cx + 4.2, 17.5]], () => [88, 56, 78]);

  // Graceful cat head
  buf.ellipse(cx, 24.5, 11.2, 9.4, [20, 22, 32], 1);
  drawEllipseRing(buf, cx, 24.5, 10.4, 8.6, [92, 118, 162], 0.52, Math.PI * 0.9, Math.PI * 1.48);

  // Mesmerizing luminous emerald-jade almond eyes (with glowing night halo & blink!)
  const eyeGlow = lerp(0.45, 0.88, l.glow);
  for (const side of [-1, 1] as const) {
    const ex = cx + side * 4.5;
    const ey = 23.6;
    if (eyeOpen > 0.5) {
      buf.glowHalo(ex, ey, 5.2, 4.2, [42, 248, 164], eyeGlow * 0.52, 0.2);
      buf.ellipse(ex, ey, 2.75, 2.15, [28, 228, 146], 1);
      buf.ellipse(ex, ey - 0.15, 2.0, 1.5, [118, 255, 198], 1);
      // Vertical slit pupil
      buf.rect(ex - 0.45, ey - 1.65, 1.0, 3.3, [10, 24, 18]);
      buf.p(ex - 0.9, ey - 0.9, [242, 255, 248], 1);
    } else {
      buf.line(ex - 2.4, ey, ex + 2.4, ey, [62, 228, 154], 1.1, 0.9);
    }
  }

  // Tiny rose button nose & delicate whiskers
  buf.p(cx, 27.6, [186, 116, 134], 0.95);
  for (const side of [-1, 1] as const) {
    buf.line(cx + side * 8.5, 26.8, cx + side * 15.5, 25.5, [148, 164, 196], 0.8, 0.58);
    buf.line(cx + side * 8.5, 28.4, cx + side * 15.0, 29.2, [148, 164, 196], 0.8, 0.52);
  }
}

/* -------------------------------------------------------------------------- */
/* Renderer Registry & Standalone Entry Point                                 */
/* -------------------------------------------------------------------------- */

export const AQUATIC_STAMP_RENDERERS: Record<AquaticStampId, AquaticStampRenderer> = {
  // Fish & Aquatic Flora (10)
  "koi-kohaku": drawKoiKohaku,
  "koi-gold": drawKoiGold,
  "koi-calico": drawKoiCalico,
  "betta-crimson": drawBettaCrimson,
  "goldfish-ryukin": drawGoldfishRyukin,
  "neon-tetra-school": drawNeonTetraSchool,
  "clownfish-reef": drawClownfishReef,
  "moon-jellyfish": drawMoonJellyfish,
  "pond-turtle": drawPondTurtle,
  "lily-pad-cluster": drawLilyPadCluster,
  // Iconic Architectural Props & Landmarks (10)
  "riviera-villa": drawRivieraVilla,
  "cyclades-dome": drawCycladesDome,
  "oak-hill-cottage": drawOakHillCottage,
  "ramen-stall": drawRamenStall,
  "sailboat-white": drawSailboatWhite,
  "lunar-streetlamp": drawLunarStreetlamp,
  "stained-glass-arch": drawStainedGlassArch,
  "wisteria-trellis": drawWisteriaTrellis,
  "ringed-saturn": drawRingedSaturn,
  "emerald-black-cat": drawEmeraldBlackCat,
};

/**
 * Render any aquatic or cut-out prop stamp directly into a standalone RGBA
 * buffer (transparent background, 32x32 or 64x64). Fully SSR-safe.
 */
export function renderAquaticStampStandalone(
  id: AquaticStampId,
  resolution: 32 | 64 = 64,
  hour = 11,
  time = 0,
): { width: number; height: number; data: Uint8ClampedArray } {
  const buf = new StandaloneStampBuf(resolution);
  const light = computeAquaticLight(hour);
  const drawFn = AQUATIC_STAMP_RENDERERS[id];
  if (drawFn) drawFn(buf, light, time);
  return { width: resolution, height: resolution, data: buf.data };
}
