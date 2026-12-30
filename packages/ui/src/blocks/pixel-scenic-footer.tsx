/**
 * @registry
 * name="pixel-scenic-footer"
 * type="block"
 * title="Pixel Scenic Footer"
 * description="Reusable animated 8-bit/16-bit/32-bit/64-bit pixel-art scenic footer and canvas block with Bayer 4x4 dithering and 60fps Canvas 2D motion across eight curated presets (meadow-sky, sakura-pagoda, night-cottage grand ancient Chinese temple, sakura-canal overarching cherry blossom village canal, koi-terrarium sunlit pond diorama, autumn-bridge Kyoto vermilion bridge in maple forest, alpine-aurora Nordic fjords under emerald aurora borealis, and lantern-harbor twilight pier with floating sky lanterns), working newsletter form, bilingual EN/VI labels, and SSR/jsdom-safe fallback."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  GithubIcon,
  GlobeIcon,
  MailIcon,
  ShareIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelScenicVariant =
  | "meadow-sky"
  | "sakura-pagoda"
  | "night-cottage"
  | "sakura-canal"
  | "koi-terrarium"
  | "autumn-bridge"
  | "alpine-aurora"
  | "lantern-harbor";
export type PixelScenicBitDepth = PixelBitDepth;
export type PixelScenicLocale = "en" | "vi";

export interface PixelScenicFooterLink {
  label: string;
  href: string;
}

export interface PixelScenicFooterColumn {
  title: string;
  links: PixelScenicFooterLink[];
}

export interface PixelScenicSocialLink {
  label: string;
  href: string;
  icon: "github" | "globe" | "mail" | "share";
}

export interface PixelScenicCanvasProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  variant?: PixelScenicVariant;
  bitDepth?: PixelScenicBitDepth;
  animated?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export interface PixelScenicFooterProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  variant?: PixelScenicVariant;
  bitDepth?: PixelScenicBitDepth;
  animated?: boolean;
  interactiveSwitcher?: boolean;
  brand?: React.ReactNode;
  tagline?: string;
  columns?: PixelScenicFooterColumn[];
  navLinks?: PixelScenicFooterLink[];
  socialLinks?: PixelScenicSocialLink[];
  showNewsletter?: boolean;
  onSubscribe?: (email: string) => void;
  copyright?: string;
  legalLinks?: PixelScenicFooterLink[];
  locale?: PixelScenicLocale;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Resolution Mapping                                             */
/* -------------------------------------------------------------------------- */

const VIRTUAL_W = 480;
const VIRTUAL_H = 270;

const BIT_DEPTH_SIZES: Record<PixelScenicBitDepth, { w: number; h: number }> = {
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

type RGB = readonly [number, number, number];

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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function ditherPick(t: number, x: number, y: number, stops: readonly RGB[]): RGB {
  const clamped = clamp(t, 0, 1);
  const scaled = clamped * (stops.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= stops.length - 1) return stops[stops.length - 1];
  return frac > bayerAt(x, y) ? stops[idx + 1] : stops[idx];
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shiftRgb(rgb: RGB, delta: number): RGB {
  return [
    clamp(Math.round(rgb[0] + delta), 0, 255),
    clamp(Math.round(rgb[1] + delta), 0, 255),
    clamp(Math.round(rgb[2] + delta), 0, 255),
  ];
}

/* -------------------------------------------------------------------------- */
/* Fast Offscreen Pixel Buffer                                                */
/* -------------------------------------------------------------------------- */

class PixelBuffer {
  readonly w: number;
  readonly h: number;
  readonly sx: number;
  readonly sy: number;
  readonly data: Uint8ClampedArray;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.sx = w / VIRTUAL_W;
    this.sy = h / VIRTUAL_H;
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  toX(vx: number): number {
    return Math.round(vx * this.sx);
  }

  toY(vy: number): number {
    return Math.round(vy * this.sy);
  }

  set(x: number, y: number, rgb: RGB, a = 255): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const idx = (iy * this.w + ix) * 4;
    if (a >= 255) {
      this.data[idx] = rgb[0];
      this.data[idx + 1] = rgb[1];
      this.data[idx + 2] = rgb[2];
      this.data[idx + 3] = 255;
    } else if (a > 0) {
      const alpha = a / 255;
      const da = this.data[idx + 3] / 255;
      const outA = alpha + da * (1 - alpha);
      if (outA > 0) {
        this.data[idx] = Math.round((rgb[0] * alpha + this.data[idx] * da * (1 - alpha)) / outA);
        this.data[idx + 1] = Math.round((rgb[1] * alpha + this.data[idx + 1] * da * (1 - alpha)) / outA);
        this.data[idx + 2] = Math.round((rgb[2] * alpha + this.data[idx + 2] * da * (1 - alpha)) / outA);
        this.data[idx + 3] = Math.round(outA * 255);
      }
    }
  }

  ditherSet(x: number, y: number, rgb: RGB, density: number): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    if (density >= 1 || density > bayerAt(ix, iy)) {
      this.set(ix, iy, rgb, 255);
    }
  }

  rect(vx: number, vy: number, vw: number, vh: number, rgb: RGB, a = 255): void {
    const x0 = Math.max(0, Math.floor(vx * this.sx));
    const y0 = Math.max(0, Math.floor(vy * this.sy));
    const x1 = Math.min(this.w, Math.ceil((vx + vw) * this.sx));
    const y1 = Math.min(this.h, Math.ceil((vy + vh) * this.sy));
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        this.set(x, y, rgb, a);
      }
    }
  }

  discV(vcx: number, vcy: number, vrx: number, vry: number, rgb: RGB, density = 1): void {
    const cx = vcx * this.sx;
    const cy = vcy * this.sy;
    const rx = Math.max(0.75, vrx * this.sx);
    const ry = Math.max(0.75, vry * this.sy);
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1) {
          if (density >= 1) {
            this.set(x, y, rgb);
          } else {
            const edgeFade = d2 > 0.55 ? (1 - d2) / 0.45 : 1;
            this.ditherSet(x, y, rgb, density * edgeFade);
          }
        }
      }
    }
  }

  lineV(vx0: number, vy0: number, vx1: number, vy1: number, rgb: RGB, thicknessV = 1): void {
    const x0 = vx0 * this.sx;
    const y0 = vy0 * this.sy;
    const x1 = vx1 * this.sx;
    const y1 = vy1 * this.sy;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = Math.max(0, (thicknessV * this.sx - 1) * 0.5);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.35) {
        this.set(px, py, rgb);
      } else {
        const ri = Math.ceil(r);
        for (let oy = -ri; oy <= ri; oy++) {
          for (let ox = -ri; ox <= ri; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.3) {
              this.set(px + ox, py + oy, rgb);
            }
          }
        }
      }
    }
  }

  taperedSplineV(
    pts: readonly (readonly [number, number, number])[],
    palette: { dark: RGB; mid: RGB; light: RGB },
    seed = 1,
    samples = 48,
  ): void {
    if (pts.length < 2) return;
    const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) => {
      const t2 = t * t;
      const t3 = t2 * t;
      return (
        0.5 *
        (2 * p1 +
          (-p0 + p2) * t +
          (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
          (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
      );
    };

    const segs = pts.length - 1;
    const total = segs * samples;
    for (let i = 0; i <= total; i++) {
      const u = (i / total) * segs;
      const seg = Math.min(segs - 1, Math.floor(u));
      const t = u - seg;
      const p0 = pts[Math.max(0, seg - 1)];
      const p1 = pts[seg];
      const p2 = pts[Math.min(segs, seg + 1)];
      const p3 = pts[Math.min(segs, seg + 2)];

      const vx = catmull(p0[0], p1[0], p2[0], p3[0], t);
      const vy = catmull(p0[1], p1[1], p2[1], p3[1], t);
      const vr = Math.max(0.45, catmull(p0[2], p1[2], p2[2], p3[2], t));

      const cx = vx * this.sx;
      const cy = vy * this.sy;
      const r = Math.max(0.55, vr * this.sx);
      const ri = Math.ceil(r + 0.5);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          const dist = Math.hypot(ox, oy);
          const jitter = (hash2(Math.round(cx + ox), Math.round(cy + oy), seed) - 0.5) * 0.45;
          if (dist <= r + jitter) {
            const shadeNoise = hash2(Math.round(cx + ox), Math.round(cy + oy), seed + 17);
            const isTopLight = oy < -r * 0.2 && ox > -r * 0.4;
            const isDeepEdge = oy > r * 0.35 || dist > r * 0.72;
            const color =
              isTopLight && shadeNoise > 0.35
                ? palette.light
                : isDeepEdge && shadeNoise > 0.25
                  ? palette.dark
                  : shadeNoise > 0.78
                    ? palette.light
                    : shadeNoise < 0.24
                      ? palette.dark
                      : palette.mid;
            this.set(cx + ox, cy + oy, color);
          }
        }
      }
    }
  }

  toCanvas(): HTMLCanvasElement | null {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = this.w;
    canvas.height = this.h;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return null;
    }
    if (!ctx) return null;
    const img = ctx.createImageData(this.w, this.h);
    img.data.set(this.data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 1: Meadow Sky (Ref Image 1 — Risograph Sky, Clouds, Blue Tree, Hills)*/
/* -------------------------------------------------------------------------- */

const MEADOW_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#629ad7"),
  hexToRgb("#70a5df"),
  hexToRgb("#80b3e7"),
  hexToRgb("#8ebde9"),
];
const MEADOW_CLOUD_LIGHT = hexToRgb("#fcf6ea");
const MEADOW_CLOUD_CREAM = hexToRgb("#f6ede0");
const MEADOW_CLOUD_SHADE = hexToRgb("#ebe0cb");
const MEADOW_BLUE_TREE = hexToRgb("#629ad7");
const MEADOW_BLUE_TREE_LIGHT = hexToRgb("#7cb0e5");
const MEADOW_BLUE_TREE_DARK = hexToRgb("#5087c4");
const MEADOW_CORAL_DARK = hexToRgb("#cf5437");
const MEADOW_CORAL_MID = hexToRgb("#e87752");
const MEADOW_CORAL_LIGHT = hexToRgb("#f29d76");
const MEADOW_GRASS_DARK = hexToRgb("#7f975d");
const MEADOW_GRASS_MID = hexToRgb("#97ad76");
const MEADOW_GRASS_LIGHT = hexToRgb("#adc08c");
const MEADOW_FURROW = hexToRgb("#f7f1e0");
const MEADOW_FURROW_SOFT = hexToRgb("#dce0be");

interface MeadowLayers {
  sky: HTMLCanvasElement | null;
  clouds: HTMLCanvasElement | null;
  foreground: HTMLCanvasElement | null;
  treeCanopy: HTMLCanvasElement | null;
}

function buildMeadowLayers(w: number, h: number): MeadowLayers {
  // 1) Grainy risograph sky
  const skyBuf = new PixelBuffer(w, h);
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const gradT = clamp(ny * 1.15 - 0.04, 0, 1);
      const base = ditherPick(gradT, x, y, MEADOW_SKY_STOPS);
      const grain = (hash2(x, y, 71) - 0.5) * 14;
      const speck = hash2(x, y, 131) > 0.965 ? 16 : 0;
      skyBuf.set(x, y, shiftRgb(base, grain + speck));
    }
  }

  // 2) Seamless horizontal scrolling cream cloud bank (width = w)
  const cloudBuf = new PixelBuffer(w, h);
  const drawWrappedLobe = (
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    rgb: RGB,
  ) => {
    for (const shift of [-VIRTUAL_W, 0, VIRTUAL_W]) {
      if (vcx + shift + vrx < 0 || vcx + shift - vrx > VIRTUAL_W) continue;
      cloudBuf.discV(vcx + shift, vcy, vrx, vry, rgb);
    }
  };

  // Fill lower horizon backing under clouds so meadow joins solidly
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const baseTop =
      188 -
      Math.sin((vx / VIRTUAL_W) * Math.PI * 2 + 0.4) * 16 -
      Math.cos((vx / VIRTUAL_W) * Math.PI * 4 - 0.3) * 8;
    const yStart = Math.max(0, Math.round((baseTop / VIRTUAL_H) * h));
    for (let y = yStart; y < h; y++) {
      const grain = (hash2(x, y, 211) - 0.5) * 5;
      cloudBuf.set(x, y, shiftRgb(MEADOW_CLOUD_CREAM, grain));
    }
  }

  // Big sculptural cumulus puffs (periodic across VIRTUAL_W)
  const lobes: readonly (readonly [number, number, number, number])[] = [
    // Left majestic bank (matches Image 1)
    [48, 174, 52, 40],
    [92, 186, 46, 36],
    [138, 198, 42, 30],
    [22, 192, 44, 34],
    [186, 210, 44, 28],
    // Middle-right sweeping puffs
    [328, 180, 38, 34],
    [368, 186, 42, 36],
    [412, 200, 40, 30],
    [452, 206, 38, 28],
    [264, 204, 48, 30],
  ];
  // Draw warm shade under-layer first, then bright cream top layer for clean gouache massing
  for (const [cx, cy, rx, ry] of lobes) {
    drawWrappedLobe(cx, cy + 5, rx + 2, ry + 1, MEADOW_CLOUD_SHADE);
  }
  for (const [cx, cy, rx, ry] of lobes) {
    drawWrappedLobe(cx, cy, rx, ry, MEADOW_CLOUD_LIGHT);
  }

  // Stretched gouache trailing tongues (iconic detail in Image 1)
  drawWrappedLobe(106, 162, 38, 7, MEADOW_CLOUD_LIGHT);
  drawWrappedLobe(184, 178, 26, 6, MEADOW_CLOUD_LIGHT);
  drawWrappedLobe(292, 178, 44, 7, MEADOW_CLOUD_LIGHT);
  drawWrappedLobe(148, 148, 11, 4, MEADOW_CLOUD_LIGHT);
  // Subtle wisp curved ribbon top-left of clouds
  for (let i = 0; i < 42; i++) {
    const t = i / 41;
    const wx = 58 + t * 62;
    const wy = 114 + t * t * 14;
    const rad = Math.max(1.2, (1 - Math.abs(t - 0.35) * 1.4) * 3.4);
    drawWrappedLobe(wx, wy, rad * 1.8, rad, MEADOW_CLOUD_LIGHT);
  }

  // Subtle negative-space sky inlets carved gently inside lower-mid cloud ledges (away from blue tree crown!)
  const carveBand = (vcx: number, vcy: number, vrx: number, vry: number) => {
    for (const shift of [-VIRTUAL_W, 0, VIRTUAL_W]) {
      const cx = (vcx + shift) * cloudBuf.sx;
      const cy = vcy * cloudBuf.sy;
      const rx = vrx * cloudBuf.sx;
      const ry = Math.max(1.0, vry * cloudBuf.sy);
      const x0 = Math.max(0, Math.floor(cx - rx - 1));
      const x1 = Math.min(w - 1, Math.ceil(cx + rx + 1));
      const y0 = Math.max(0, Math.floor(cy - ry - 1));
      const y1 = Math.min(h - 1, Math.ceil(cy + ry + 1));
      for (let y = y0; y <= y1; y++) {
        const dy = (y - cy) / ry;
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx;
          if (dx * dx + dy * dy <= 1) {
            const idx = (y * w + x) * 4;
            cloudBuf.data[idx + 3] = 0;
          }
        }
      }
    }
  };
  carveBand(186, 186, 18, 2.2);
  carveBand(306, 187, 26, 2.4);

  // Subtle grain pass across opaque cloud pixels
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (cloudBuf.data[idx + 3] === 0) continue;
      const n = (hash2(x, y, 307) - 0.5) * 6;
      cloudBuf.data[idx] = clamp(cloudBuf.data[idx] + n, 0, 255);
      cloudBuf.data[idx + 1] = clamp(cloudBuf.data[idx + 1] + n, 0, 255);
      cloudBuf.data[idx + 2] = clamp(cloudBuf.data[idx + 2] + n, 0, 255);
    }
  }

  // 3) Foreground: coral horizon bushes + olive rolling meadow + sunlit cream furrows + tree trunk
  const fgBuf = new PixelBuffer(w, h);

  const horizonY = (vx: number): number => {
    const t = vx / VIRTUAL_W;
    // Gentle valley dip at x ~ 170 (matches Image 1)
    const dip = Math.exp(-Math.pow((t - 0.36) / 0.16, 2)) * 12;
    const slopeRight = Math.pow(clamp((t - 0.35) / 0.65, 0, 1), 1.35) * 14;
    const slopeLeft = Math.pow(clamp((0.35 - t) / 0.35, 0, 1), 1.5) * 9;
    return 233 + dip - slopeRight - slopeLeft;
  };

  // Coral-orange bush line tucked behind the horizon crest
  const drawBushCluster = (vcx: number, vcy: number, radius: number, seed: number) => {
    const puffs = 7 + Math.floor(hash2(Math.round(vcx), seed, 19) * 5);
    for (let i = 0; i < puffs; i++) {
      const ang = (hash2(i, seed, 41) - 0.5) * Math.PI * 1.1;
      const dist = hash2(i, seed, 53) * radius * 0.85;
      const px = vcx + Math.sin(ang) * dist * 1.2;
      const py = vcy - Math.cos(ang) * dist * 0.65;
      const pr = 2.4 + hash2(i, seed, 67) * (radius * 0.36);
      const tone =
        py < vcy - radius * 0.32
          ? MEADOW_CORAL_LIGHT
          : py > vcy - 2
            ? MEADOW_CORAL_DARK
            : MEADOW_CORAL_MID;
      fgBuf.discV(px, py, pr * 1.1, pr * 0.9, tone, 0.92);
    }
    // Delicate coral leaf flecks on top
    for (let i = 0; i < 6; i++) {
      const lx = vcx + (hash2(i, seed, 97) - 0.5) * radius * 2.1;
      const ly = vcy - hash2(i, seed, 101) * radius * 1.15 - 1;
      fgBuf.set(fgBuf.toX(lx), fgBuf.toY(ly), MEADOW_CORAL_LIGHT);
    }
  };

  // Left low coral bushes
  for (let i = 0; i < 11; i++) {
    const vx = 4 + i * 14 + hash2(i, 1, 7) * 5;
    if (vx > 76 && vx < 108) continue;
    drawBushCluster(vx, horizonY(vx) + 1, 4.5 + hash2(i, 2, 11) * 3.5, 10 + i);
  }
  // Right lush rising coral treeline
  for (let i = 0; i < 29; i++) {
    const vx = 186 + i * 10.5 + (hash2(i, 3, 13) - 0.5) * 4;
    const progress = clamp((vx - 186) / 294, 0, 1);
    const heightScale = 5 + progress * 15 + Math.sin(i * 1.7) * 3;
    drawBushCluster(vx, horizonY(vx) + 2, heightScale, 40 + i);
  }

  // Rolling olive meadow base
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const crest = horizonY(vx);
    const yStart = Math.max(0, Math.round((crest / VIRTUAL_H) * h));
    for (let y = yStart; y < h; y++) {
      const vy = (y / h) * VIRTUAL_H;
      const depth = clamp((vy - crest) / 42, 0, 1);
      const wave = Math.sin(vx * 0.045 + vy * 0.11) * 0.18;
      const tone = ditherPick(
        clamp(0.15 + depth * 0.65 + wave, 0, 1),
        x,
        y,
        [MEADOW_GRASS_LIGHT, MEADOW_GRASS_MID, MEADOW_GRASS_DARK],
      );
      const grain = (hash2(x, y, 401) - 0.5) * 10;
      fgBuf.set(x, y, shiftRgb(tone, grain));
    }
    // Warm cream crest highlight edge
    fgBuf.set(x, yStart, MEADOW_FURROW_SOFT);
  }

  // Radiating sunlit cream grass furrows fanning from horizon center-left dip
  const vanishX = 166;
  const vanishY = horizonY(vanishX);
  const drawFurrow = (endX: number, endY: number, widthEnd: number, bright: boolean) => {
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const vx = lerp(vanishX, endX, t);
      const curve = Math.sin(t * Math.PI) * (endX > vanishX ? -2.2 : 1.4);
      const vy = lerp(vanishY, endY, Math.pow(t, 0.92)) + curve;
      if (vy < horizonY(vx) + 0.5 || vy > VIRTUAL_H + 4) continue;
      const thick = Math.max(0.45, widthEnd * Math.pow(t, 1.15));
      const color = bright ? MEADOW_FURROW : MEADOW_FURROW_SOFT;
      fgBuf.lineV(vx, vy, vx + (endX - vanishX) * 0.015, vy, color, thick);
    }
  };
  // Sweeping right sunlit rows (matches Image 1 right meadow stripes!)
  drawFurrow(490, 224, 1.4, true);
  drawFurrow(492, 232, 1.8, false);
  drawFurrow(494, 242, 2.3, true);
  drawFurrow(490, 254, 2.8, true);
  drawFurrow(468, 272, 3.0, false);
  drawFurrow(418, 274, 2.6, true);
  drawFurrow(368, 274, 2.2, true);
  drawFurrow(312, 274, 1.8, false);
  // Subtle left perspective rows
  drawFurrow(-12, 238, 1.6, true);
  drawFurrow(-14, 252, 2.1, false);
  drawFurrow(24, 274, 2.2, true);
  drawFurrow(82, 274, 1.7, false);

  // Lonely sky-blue tree trunk & roots anchored against the left meadow
  const treeBaseX = 96;
  const treeBaseY = horizonY(treeBaseX) + 3;
  const treePalette = {
    dark: MEADOW_BLUE_TREE_DARK,
    mid: MEADOW_BLUE_TREE,
    light: MEADOW_BLUE_TREE_LIGHT,
  };
  fgBuf.taperedSplineV(
    [
      [treeBaseX + 3, treeBaseY + 1, 5.2],
      [treeBaseX, treeBaseY - 8, 3.8],
      [treeBaseX - 2, treeBaseY - 19, 3.1],
      [treeBaseX - 4, treeBaseY - 28, 2.4],
    ],
    treePalette,
    501,
    18,
  );
  // Subtle blue root flares
  fgBuf.lineV(treeBaseX - 1, treeBaseY - 1, treeBaseX - 7, treeBaseY + 1.5, MEADOW_BLUE_TREE, 1.4);
  fgBuf.lineV(treeBaseX + 3, treeBaseY - 1, treeBaseX + 9, treeBaseY + 1.5, MEADOW_BLUE_TREE_DARK, 1.2);

  // 4) Sky-blue silhouette canopy (separate layer for gentle wind sway!)
  const canopyBuf = new PixelBuffer(w, h);
  const cx0 = treeBaseX - 4;
  const cy0 = treeBaseY - 26;
  const branches: readonly (readonly [number, number, number, number, number])[] = [
    [cx0, cy0, cx0 - 20, cy0 - 14, 1.7],
    [cx0 - 10, cy0 - 7, cx0 - 28, cy0 - 4, 1.2],
    [cx0, cy0, cx0 - 8, cy0 - 25, 1.5],
    [cx0, cy0, cx0 + 14, cy0 - 21, 1.5],
    [cx0 + 5, cy0 - 9, cx0 + 25, cy0 - 9, 1.3],
    [cx0 - 4, cy0 - 12, cx0 + 4, cy0 - 30, 1.1],
  ];
  for (const [bx0, by0, bx1, by1, thick] of branches) {
    canopyBuf.lineV(bx0, by0, bx1, by1, MEADOW_BLUE_TREE, thick);
  }

  // Airy leafy clusters with deliberate cream-sky peek-through gaps
  const leafDomes: readonly (readonly [number, number, number, number])[] = [
    [cx0 - 24, cy0 - 8, 13, 9],
    [cx0 - 18, cy0 - 20, 14, 10],
    [cx0 - 6, cy0 - 29, 15, 11],
    [cx0 + 10, cy0 - 26, 14, 10],
    [cx0 + 22, cy0 - 14, 13, 9],
    [cx0 + 16, cy0 - 4, 12, 8],
    [cx0 - 14, cy0 + 1, 11, 7],
    [cx0 + 2, cy0 - 14, 16, 11],
  ];
  for (let i = 0; i < leafDomes.length; i++) {
    const [dx, dy, rx, ry] = leafDomes[i];
    const subCount = 26;
    for (let k = 0; k < subCount; k++) {
      const ang = hash2(i, k, 601) * Math.PI * 2;
      const dist = Math.sqrt(hash2(i, k, 617));
      const lx = dx + Math.cos(ang) * rx * dist;
      const ly = dy + Math.sin(ang) * ry * dist;
      const lr = 1.6 + hash2(i, k, 631) * 2.3;
      const shade =
        ly < dy - ry * 0.25
          ? MEADOW_BLUE_TREE_LIGHT
          : ly > dy + ry * 0.3
            ? MEADOW_BLUE_TREE_DARK
            : MEADOW_BLUE_TREE;
      canopyBuf.discV(lx, ly, lr * 1.1, lr * 0.85, shade, 0.86);
    }
  }
  // Crisp silhouette cutouts inside crown so cream sky peeks through branches like Image 1
  const crownGaps: readonly (readonly [number, number, number])[] = [
    [cx0 - 6, cy0 - 12, 3.2],
    [cx0 + 5, cy0 - 18, 2.8],
    [cx0 - 15, cy0 - 14, 2.6],
    [cx0 + 12, cy0 - 9, 2.4],
    [cx0 - 2, cy0 - 24, 2.2],
  ];
  for (const [gx, gy, gr] of crownGaps) {
    const px = gx * canopyBuf.sx;
    const py = gy * canopyBuf.sy;
    const pr = gr * canopyBuf.sx;
    const ri = Math.ceil(pr);
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= pr * pr && hash2(Math.round(px + ox), Math.round(py + oy), 677) > 0.35) {
          const ix = Math.round(px + ox);
          const iy = Math.round(py + oy);
          if (ix >= 0 && ix < w && iy >= 0 && iy < h) {
            canopyBuf.data[(iy * w + ix) * 4 + 3] = 0;
          }
        }
      }
    }
  }

  const skyCanvas = skyBuf.toCanvas();
  if (skyCanvas) {
    setBoundedCache(scenicStaticBufferCache, `meadow-sky:${w}x${h}`, skyBuf.data);
  }
  return {
    sky: skyCanvas,
    clouds: cloudBuf.toCanvas(),
    foreground: fgBuf.toCanvas(),
    treeCanopy: canopyBuf.toCanvas(),
  };
}

function drawMeadowFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: MeadowLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;

  if (layers.sky) {
    ctx.drawImage(layers.sky, 0, 0);
  }

  // Seamless horizontally scrolling cream clouds
  if (layers.clouds) {
    const drift = ((timeSec * 5.2 * sx) % w + w) % w;
    const dx = Math.round(drift);
    ctx.drawImage(layers.clouds, dx, 0);
    ctx.drawImage(layers.clouds, dx - w, 0);
  }

  // Subtle soaring cream cloud-bird silhouette (echoing Image 1)
  const birdBob = Math.sin(timeSec * 1.6) * 2.5;
  const birdX = ((288 + timeSec * 3.8) % (VIRTUAL_W + 60)) - 30;
  const birdY = 152 + birdBob;
  const bpx = Math.round(birdX * sx);
  const bpy = Math.round(birdY * sy);
  const flap = Math.sin(timeSec * 3.4);
  const pUnit = Math.max(1, Math.round(sx));
  ctx.fillStyle = "#fcf6ea";
  ctx.fillRect(bpx - 5 * pUnit, bpy + Math.round(flap * 2 * pUnit), 3 * pUnit, 2 * pUnit);
  ctx.fillRect(bpx - 2 * pUnit, bpy - pUnit, 4 * pUnit, 2 * pUnit);
  ctx.fillRect(bpx + 2 * pUnit, bpy - Math.round((2 - flap) * pUnit), 3 * pUnit, 2 * pUnit);
  ctx.fillRect(bpx + 4 * pUnit, bpy - Math.round((4 - flap * 1.5) * pUnit), 2 * pUnit, 2 * pUnit);

  // Small distant pixel birds gliding high across the blue sky
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 124 + timeSec * (11 + i * 2.3) + 40) % (VIRTUAL_W + 30)) - 15;
    const by = 48 + i * 18 + Math.sin(timeSec * 2.2 + i * 1.7) * 3.5;
    const wing = Math.sin(timeSec * 7.5 + i * 2.1) > 0 ? -1 : 1;
    const ix = Math.round(bx * sx);
    const iy = Math.round(by * sy);
    ctx.fillStyle = i % 2 === 0 ? "#e8f0fa" : "#2e4b70";
    ctx.fillRect(ix, iy, pUnit, pUnit);
    ctx.fillRect(ix - pUnit, iy + wing * pUnit, pUnit, pUnit);
    ctx.fillRect(ix + pUnit, iy + wing * pUnit, pUnit, pUnit);
  }

  // Ground + coral bushes + tree trunk
  if (layers.foreground) {
    ctx.drawImage(layers.foreground, 0, 0);
  }

  // Gentle wind shimmer streaks across the sunlit meadow furrows
  const shimmerX = Math.round((((timeSec * 28) % (VIRTUAL_W + 80)) - 40) * sx);
  ctx.fillStyle = "rgba(255, 250, 232, 0.22)";
  for (let row = 0; row < 4; row++) {
    const ry = Math.round((241 + row * 7) * sy);
    const rw = Math.round((18 - row * 2) * sx);
    const offset = row * Math.round(28 * sx);
    ctx.fillRect((shimmerX + offset) % w, ry, rw, Math.max(1, Math.round(sy)));
  }

  // Gently swaying sky-blue tree canopy
  if (layers.treeCanopy) {
    const sway = Math.round(Math.sin(timeSec * 1.15) * 1.15 * sx);
    ctx.drawImage(layers.treeCanopy, sway, 0);
  }

  // Drifting leaves carried rightward from the lonely blue tree
  for (let i = 0; i < 8; i++) {
    const cycle = (timeSec * (0.14 + (i % 3) * 0.04) + i * 0.13) % 1;
    const lx = 94 + cycle * 210 + Math.sin(timeSec * 2.1 + i) * 6;
    const ly = 186 + Math.sin(cycle * Math.PI * 3 + i * 1.4) * 12 + cycle * 44;
    ctx.fillStyle = i % 3 === 0 ? "#e87752" : i % 2 === 0 ? "#629ad7" : "#97ad76";
    ctx.fillRect(Math.round(lx * sx), Math.round(ly * sy), Math.max(1, Math.round(1.6 * sx)), Math.max(1, Math.round(1.2 * sy)));
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 2: Sakura Pagoda (Ref Image 2 — Sumi-e Ink, Bayer Blossoms, Bridge)  */
/* -------------------------------------------------------------------------- */

const SAKURA_PAPER_STOPS: readonly RGB[] = [
  hexToRgb("#f8f4ea"),
  hexToRgb("#f6f1e5"),
  hexToRgb("#f2ecdf"),
];
const SAKURA_MIST = hexToRgb("#e7e0d2");
const SAKURA_INK_DARK = hexToRgb("#241e1b");
const SAKURA_INK_MID = hexToRgb("#3c332e");
const SAKURA_INK_LIGHT = hexToRgb("#594d45");
const SAKURA_INK_MIST = hexToRgb("#8a7e72");

const SAKURA_PINE_DARK = hexToRgb("#3e5047");
const SAKURA_PINE_MID = hexToRgb("#586b62");
const SAKURA_PINE_LIGHT = hexToRgb("#798c82");
const SAKURA_PINE_MIST = hexToRgb("#b2bdb4");

// 5-shade sakura palette matching assignment & Reference Image 2
const SAKURA_P0 = hexToRgb("#fbe2ea"); // Pale cream-pink highlight
const SAKURA_P1 = hexToRgb("#f4b8cb"); // Soft blush
const SAKURA_P2 = hexToRgb("#e588a6"); // Mid cherry pink
const SAKURA_P3 = hexToRgb("#c95d82"); // Deep rose
const SAKURA_P4 = hexToRgb("#9c3b61"); // Rich wine-rose shadow
const SAKURA_SHADES: readonly RGB[] = [SAKURA_P0, SAKURA_P1, SAKURA_P2, SAKURA_P3, SAKURA_P4];

const SAKURA_LANTERN_GLOW = hexToRgb("#f5cf8d");

interface SakuraPetal {
  originX: number;
  originY: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  amp: number;
  freq: number;
  size: number;
  color: string;
}

interface SakuraLayers {
  base: HTMLCanvasElement | null;
  swayCanopy: HTMLCanvasElement | null;
  petals: SakuraPetal[];
}

function buildSakuraPetals(): SakuraPetal[] {
  const paletteHex = ["#fbe2ea", "#f4b8cb", "#e588a6", "#c95d82", "#f7cddb"];
  const petals: SakuraPetal[] = [];
  for (let i = 0; i < 56; i++) {
    const fromRightEdge = i % 5 === 0;
    const originX = fromRightEdge
      ? 442 + hash2(i, 1, 901) * 38
      : 215 + hash2(i, 2, 907) * 210;
    const originY = fromRightEdge
      ? 140 + hash2(i, 3, 911) * 70
      : 82 + hash2(i, 4, 919) * 112;
    petals.push({
      originX,
      originY,
      phase: hash2(i, 5, 929),
      speed: 0.055 + hash2(i, 6, 937) * 0.065,
      driftX: -(42 + hash2(i, 7, 941) * 105),
      driftY: 85 + hash2(i, 8, 947) * 105,
      amp: 6 + hash2(i, 9, 953) * 14,
      freq: 2.2 + hash2(i, 10, 967) * 2.8,
      size: i % 4 === 0 ? 3 : i % 2 === 0 ? 2 : 1,
      color: paletteHex[i % paletteHex.length],
    });
  }
  return petals;
}

function paintSakuraCluster(
  buf: PixelBuffer,
  vcx: number,
  vcy: number,
  vrx: number,
  vry: number,
  shadeBias: number,
  seed: number,
): void {
  const puffs = Math.max(12, Math.round(vrx * 1.15));
  for (let i = 0; i < puffs; i++) {
    const ang = hash2(i, seed, 1103) * Math.PI * 2;
    const dist = Math.sqrt(hash2(i, seed, 1117));
    const px = vcx + Math.cos(ang) * vrx * dist;
    const py = vcy + Math.sin(ang) * vry * dist;
    const pr = 2.6 + hash2(i, seed, 1123) * (Math.min(vrx, vry) * 0.34);

    // Map vertical position & radial distance to 5-shade sakura palette
    const relY = (py - vcy) / Math.max(1, vry);
    const localT = clamp(0.45 + relY * 0.42 + shadeBias + (hash2(i, seed, 1129) - 0.5) * 0.35, 0, 1);

    const cx = px * buf.sx;
    const cy = py * buf.sy;
    const rx = Math.max(0.8, pr * 1.12 * buf.sx);
    const ry = Math.max(0.8, pr * 0.92 * buf.sy);
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(buf.w - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(buf.h - 1, Math.ceil(cy + ry + 1));

    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        // Soft Bayer 4x4 feather along outer blossom rim
        const edgeDensity = d2 > 0.45 ? (1 - d2) / 0.55 : 1;
        const jitter = (hash2(x, y, seed + 43) - 0.5) * 0.22;
        if (edgeDensity + jitter * 0.3 > bayerAt(x, y)) {
          const tone = ditherPick(localT + dy * 0.16 + jitter, x, y, SAKURA_SHADES);
          buf.set(x, y, tone);
        }
      }
    }
  }

  // Scattered ink-wash pixel blossom flecks around the outer halo
  const flecks = Math.round(vrx * 0.7);
  for (let i = 0; i < flecks; i++) {
    const ang = hash2(i, seed, 1151) * Math.PI * 2;
    const dist = 0.85 + hash2(i, seed, 1153) * 0.55;
    const fx = vcx + Math.cos(ang) * vrx * dist;
    const fy = vcy + Math.sin(ang) * vry * dist;
    const tone = hash2(i, seed, 1163) > 0.5 ? SAKURA_P1 : SAKURA_P2;
    buf.set(buf.toX(fx), buf.toY(fy), tone);
  }
}

function buildSakuraLayers(w: number, h: number): SakuraLayers {
  const buf = new PixelBuffer(w, h);

  // 1) Warm washi rice-paper background with subtle fiber grain
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const base = ditherPick(clamp(ny * 0.9 + nx * 0.12, 0, 1), x, y, SAKURA_PAPER_STOPS);
      const fiber = (valueNoise(x, y * 3, 6, 101) - 0.5) * 5;
      const grain = (hash2(x, y, 107) - 0.5) * 4;
      buf.set(x, y, shiftRgb(base, fiber + grain));
    }
  }

  // 2) Soft misty atmospheric wash behind pagoda & valley (right-lower quadrant)
  for (let y = Math.floor(h * 0.48); y < h; y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = Math.floor(w * 0.36); x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      const n = fbm(vx, vy, 34, 3, 223);
      const distX = (vx - 372) / 145;
      const distY = (vy - 246) / 88;
      const radial = clamp(1 - (distX * distX + distY * distY), 0, 1);
      const density = radial * n * 0.95;
      if (density > 0.12 && density > bayerAt(x, y)) {
        buf.set(x, y, SAKURA_MIST, 190);
      }
    }
  }

  // 3) Misty sage-gray foliage framing tree base & distant grove (sumi-e wash)
  const paintPineMound = (
    vcx: number,
    vcy: number,
    vrx: number,
    vry: number,
    misty: boolean,
    seed: number,
  ) => {
    const count = Math.round(vrx * 1.1);
    for (let i = 0; i < count; i++) {
      const ang = hash2(i, seed, 1201) * Math.PI * 2;
      const dist = Math.sqrt(hash2(i, seed, 1213));
      const px = vcx + Math.cos(ang) * vrx * dist;
      const py = vcy + Math.sin(ang) * vry * dist;
      const pr = 2.8 + hash2(i, seed, 1217) * (Math.min(vrx, vry) * 0.32);
      const t = clamp(
        (misty ? 0.52 : 0.2) + ((py - vcy) / Math.max(1, vry)) * -0.35 + (hash2(i, seed, 1223) - 0.5) * 0.25,
        0,
        1,
      );
      const cx = px * buf.sx;
      const cy = py * buf.sy;
      const rx = Math.max(0.8, pr * buf.sx);
      const ry = Math.max(0.8, pr * buf.sy);
      const x0 = Math.max(0, Math.floor(cx - rx - 1));
      const x1 = Math.min(w - 1, Math.ceil(cx + rx + 1));
      const y0 = Math.max(0, Math.floor(cy - ry - 1));
      const y1 = Math.min(h - 1, Math.ceil(cy + ry + 1));
      for (let y = y0; y <= y1; y++) {
        const dy = (y - cy) / ry;
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const fade = d2 > 0.45 ? (1 - d2) / 0.55 : 1;
          if (fade * (misty ? 0.72 : 0.94) > bayerAt(x, y)) {
            const c = ditherPick(
              t,
              x,
              y,
              misty
                ? [SAKURA_PINE_LIGHT, SAKURA_PINE_MIST]
                : [SAKURA_PINE_DARK, SAKURA_PINE_MID, SAKURA_PINE_LIGHT],
            );
            buf.set(x, y, c);
          }
        }
      }
    }
  };

  paintPineMound(212, 248, 36, 26, true, 12);
  paintPineMound(238, 252, 42, 28, false, 18);
  paintPineMound(282, 232, 34, 24, true, 24);
  paintPineMound(322, 256, 36, 22, false, 31);
  paintPineMound(356, 236, 30, 22, true, 37);
  paintPineMound(452, 252, 34, 24, false, 44);

  // Subtle soft distant pine silhouette accents near lower-left of tree
  for (let i = 0; i < 42; i++) {
    const sx = 178 + hash2(i, 1, 1301) * 58;
    const sy = 212 + hash2(i, 2, 1303) * 56;
    buf.discV(sx, sy, 2.2, 1.8, hash2(i, 3, 1307) > 0.45 ? SAKURA_PINE_LIGHT : SAKURA_PINE_MIST, 0.55);
  }

  // 4) Multi-tiered Traditional Japanese Pagoda (nestled behind the bridge)
  const pgX = 412;
  const pgBaseY = 246;
  const drawPagodaRoof = (
    cy: number,
    halfWidth: number,
    height: number,
    upturn: number,
  ) => {
    for (let dy = 0; dy <= height; dy++) {
      const t = dy / height;
      const hw = halfWidth * (0.34 + Math.pow(t, 0.78) * 0.66);
      const xL = pgX - hw;
      const xR = pgX + hw;
      const y = cy + dy;
      const color =
        dy <= 1 ? SAKURA_INK_LIGHT : dy >= height - 1 ? SAKURA_INK_DARK : SAKURA_INK_MID;
      buf.lineV(xL, y, xR, y, color, 1.0);
    }
    // Delicate upturned corner eaves (iconic pagoda silhouette!)
    buf.lineV(pgX - halfWidth, cy + height, pgX - halfWidth - upturn, cy + height - 3.2, SAKURA_INK_DARK, 1.15);
    buf.lineV(pgX + halfWidth, cy + height, pgX + halfWidth + upturn, cy + height - 3.2, SAKURA_INK_DARK, 1.15);
    buf.lineV(pgX - halfWidth - upturn, cy + height - 3.2, pgX - halfWidth - upturn - 1.5, cy + height - 4.4, SAKURA_INK_DARK, 0.8);
    buf.lineV(pgX + halfWidth + upturn, cy + height - 3.2, pgX + halfWidth + upturn + 1.5, cy + height - 4.4, SAKURA_INK_DARK, 0.8);
    // Crisp dark eave shadow brackets underneath
    buf.rect(pgX - halfWidth * 0.68, cy + height + 1, halfWidth * 1.36, 1.6, SAKURA_INK_DARK);
  };

  // Ornate spire (sōrin)
  buf.lineV(pgX, 166, pgX, 189, SAKURA_INK_DARK, 1.0);
  for (let r = 0; r < 6; r++) {
    const ry = 171 + r * 2.6;
    buf.lineV(pgX - 1.8, ry, pgX + 1.8, ry, SAKURA_INK_MID, 0.8);
  }
  buf.discV(pgX, 167, 1.1, 1.1, SAKURA_INK_DARK);

  // Tier 3 (top)
  drawPagodaRoof(188, 13.5, 6.5, 4.5);
  buf.rect(pgX - 8, 196, 16, 7.5, SAKURA_INK_MID);
  buf.rect(pgX - 6.5, 197, 13, 5.5, SAKURA_INK_MIST);
  buf.lineV(pgX - 9.5, 202.5, pgX + 9.5, 202.5, SAKURA_INK_DARK, 1.0);

  // Tier 2 (middle)
  drawPagodaRoof(202, 18.5, 7.5, 5.5);
  buf.rect(pgX - 11.5, 211, 23, 8.5, SAKURA_INK_MID);
  buf.rect(pgX - 9.5, 212, 19, 6.5, SAKURA_INK_MIST);
  // Subtle warm glowing shoji window flecks
  buf.rect(pgX - 5.5, 214, 3, 3.5, SAKURA_LANTERN_GLOW);
  buf.rect(pgX + 2.5, 214, 3, 3.5, SAKURA_LANTERN_GLOW);
  buf.lineV(pgX - 13, 218.5, pgX + 13, 218.5, SAKURA_INK_DARK, 1.0);

  // Tier 1 (lower broad tier)
  drawPagodaRoof(218, 24, 8.5, 6.5);
  buf.rect(pgX - 15, 228, 30, pgBaseY - 228, SAKURA_INK_MID);
  buf.rect(pgX - 12.5, 229, 25, 12, SAKURA_INK_MIST);
  buf.rect(pgX - 1.5, 232, 3, 5, SAKURA_LANTERN_GLOW);
  for (let col = -12; col <= 12; col += 6) {
    buf.lineV(pgX + col, 228, pgX + col, pgBaseY - 2, SAKURA_INK_DARK, 0.9);
  }

  // Soft mist ribbon veiling base of pagoda
  for (let vx = 374; vx <= 448; vx++) {
    const t = 1 - Math.abs((vx - 412) / 38);
    for (let vy = 238; vy <= 252; vy++) {
      const m = t * clamp((vy - 237) / 14, 0, 1);
      if (m * 0.72 > bayerAt(buf.toX(vx), buf.toY(vy))) {
        buf.set(buf.toX(vx), buf.toY(vy), SAKURA_MIST, 195);
      }
    }
  }

  // 5) Graceful Arched Wooden Bridge (bottom-right foreground)
  const brStart = 294;
  const brEnd = 434;
  const bridgeY = (vx: number): number => {
    const t = (vx - brStart) / (brEnd - brStart);
    return 264 - Math.sin(clamp(t, 0, 1) * Math.PI) * 19;
  };
  for (let s = 0; s <= 180; s++) {
    const vx = lerp(brStart, brEnd, s / 180);
    const yTop = bridgeY(vx);
    // Double curved handrails
    buf.set(buf.toX(vx), buf.toY(yTop - 8.5), SAKURA_INK_DARK);
    buf.set(buf.toX(vx), buf.toY(yTop - 7.8), SAKURA_INK_MID);
    buf.set(buf.toX(vx), buf.toY(yTop - 4.0), SAKURA_INK_MID);
    // Solid wooden deck & dark arch shadow underside
    for (let d = 0; d < 6.5; d++) {
      const color = d < 1.2 ? SAKURA_INK_LIGHT : d < 3.5 ? SAKURA_INK_MID : SAKURA_INK_DARK;
      buf.set(buf.toX(vx), buf.toY(yTop + d), color);
    }
  }
  // Vertical balustrade posts + finials
  for (let p = 0; p <= 10; p++) {
    const vx = lerp(brStart + 6, brEnd - 6, p / 10);
    const yTop = bridgeY(vx);
    buf.lineV(vx, yTop - 10.5, vx, yTop + 1, SAKURA_INK_DARK, 1.5);
    buf.discV(vx, yTop - 11.2, 1.3, 1.0, SAKURA_INK_MID);
  }
  // Dark earthy bank tucked under bridge arch corners
  buf.discV(300, 269, 24, 10, SAKURA_INK_DARK, 0.92);
  buf.discV(426, 269, 26, 12, SAKURA_INK_DARK, 0.92);

  // 6) Expressive Sumi-e Sakura Tree Trunk & Twisting Branches
  const trunkPalette = {
    dark: SAKURA_INK_DARK,
    mid: SAKURA_INK_MID,
    light: SAKURA_INK_LIGHT,
  };
  // Main leaning trunk curving gracefully up & right (matches Reference Image 2!)
  buf.taperedSplineV(
    [
      [272, 274, 6.2],
      [264, 250, 4.9],
      [266, 224, 4.2],
      [276, 196, 3.6],
      [292, 168, 3.2],
      [310, 146, 2.8],
      [338, 134, 2.3],
      [372, 130, 1.6],
      [414, 138, 0.9],
    ],
    trunkPalette,
    701,
    36,
  );
  // Secondary dramatic upper-left bough
  buf.taperedSplineV(
    [
      [288, 174, 2.6],
      [272, 152, 2.0],
      [258, 126, 1.4],
      [248, 102, 0.85],
    ],
    trunkPalette,
    719,
    24,
  );
  // Tall reaching central-right branch
  buf.taperedSplineV(
    [
      [304, 152, 2.2],
      [314, 124, 1.6],
      [332, 98, 1.0],
      [352, 86, 0.65],
    ],
    trunkPalette,
    727,
    22,
  );
  // Lower arching left twig over pine mist
  buf.taperedSplineV(
    [
      [266, 212, 2.1],
      [246, 198, 1.4],
      [224, 188, 0.85],
      [204, 182, 0.55],
    ],
    trunkPalette,
    733,
    20,
  );
  // Fine horizontal framing twigs extending toward pagoda
  buf.lineV(342, 133, 396, 118, SAKURA_INK_MID, 0.9);
  buf.lineV(362, 131, 412, 146, SAKURA_INK_DARK, 0.8);
  buf.lineV(384, 124, 424, 122, SAKURA_INK_MID, 0.7);
  buf.lineV(276, 156, 232, 144, SAKURA_INK_DARK, 0.9);
  // Right-edge framing branch peering from border
  buf.taperedSplineV(
    [
      [482, 204, 2.6],
      [464, 192, 1.7],
      [446, 178, 1.0],
    ],
    trunkPalette,
    751,
    18,
  );

  // 7) Background deep rose blossom clouds (layered behind outer canopy sway!)
  const backClusters: readonly (readonly [number, number, number, number, number])[] = [
    [258, 172, 24, 19, 0.25],
    [232, 184, 22, 17, 0.22],
    [296, 122, 28, 22, 0.14],
    [326, 108, 30, 24, 0.08],
    [274, 146, 26, 20, 0.16],
    [354, 118, 26, 19, 0.06],
    [388, 128, 24, 18, -0.05],
    [416, 136, 20, 15, -0.1],
    [468, 176, 26, 28, -0.04],
    [462, 222, 26, 24, 0.04],
  ];
  for (let i = 0; i < backClusters.length; i++) {
    const [cx, cy, rx, ry, bias] = backClusters[i];
    paintSakuraCluster(buf, cx, cy, rx, ry, bias, 200 + i * 7);
  }

  // Re-draw thin dark ink twigs weaving THROUGH the blossom canopy for sumi-e depth!
  buf.taperedSplineV(
    [
      [292, 168, 2.4],
      [310, 146, 2.0],
      [338, 134, 1.5],
      [372, 130, 1.05],
      [412, 136, 0.6],
    ],
    trunkPalette,
    787,
    24,
  );
  buf.lineV(312, 144, 344, 110, SAKURA_INK_DARK, 0.85);
  buf.lineV(328, 136, 368, 102, SAKURA_INK_MID, 0.75);
  buf.lineV(278, 164, 250, 116, SAKURA_INK_DARK, 0.8);

  // 8) Foreground sunlit airy blossom canopy (separate canvas so it sways gently!)
  const swayBuf = new PixelBuffer(w, h);
  const frontClusters: readonly (readonly [number, number, number, number, number])[] = [
    [318, 94, 22, 16, -0.18],
    [282, 116, 20, 14, -0.14],
    [348, 104, 22, 15, -0.16],
    [376, 126, 20, 14, -0.12],
    [254, 154, 21, 15, -0.05],
    [226, 174, 18, 13, 0.04],
    [304, 142, 18, 12, -0.08],
    [404, 134, 16, 12, -0.14],
    [470, 162, 20, 20, -0.16],
    [464, 214, 22, 18, -0.08],
    [438, 240, 16, 12, -0.1],
  ];
  for (let i = 0; i < frontClusters.length; i++) {
    const [cx, cy, rx, ry, bias] = frontClusters[i];
    paintSakuraCluster(swayBuf, cx, cy, rx, ry, bias, 400 + i * 9);
  }

  const baseCanvas = buf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `sakura-pagoda:${w}x${h}`, buf.data);
  }
  return {
    base: baseCanvas,
    swayCanopy: swayBuf.toCanvas(),
    petals: buildSakuraPetals(),
  };
}

function drawSakuraFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: SakuraLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Subtle drifting mist wisp passing softly across the base of the pagoda
  const mistX = 345 + Math.sin(timeSec * 0.25) * 18;
  ctx.fillStyle = "rgba(247, 243, 232, 0.28)";
  ctx.fillRect(Math.round(mistX * sx), Math.round(235 * sy), Math.round(62 * sx), Math.max(1, Math.round(4 * sy)));
  ctx.fillRect(Math.round((mistX + 18) * sx), Math.round(240 * sy), Math.round(44 * sx), Math.max(1, Math.round(3 * sy)));

  // Softly swaying upper sunlit blossom canopy
  if (layers.swayCanopy) {
    const swayX = Math.round(Math.sin(timeSec * 0.95) * 1.15 * sx);
    const swayY = Math.round(Math.cos(timeSec * 0.7) * 0.6 * sy);
    ctx.drawImage(layers.swayCanopy, swayX, swayY);
  }

  // 56 falling sakura petals gliding along sinusoidal wind curves
  const pScale = Math.max(1, Math.round(sx * 0.9));
  for (let i = 0; i < layers.petals.length; i++) {
    const p = layers.petals[i];
    const t = (p.phase + timeSec * p.speed) % 1;
    const vx = p.originX + p.driftX * t + Math.sin(t * Math.PI * p.freq + i * 0.8) * p.amp;
    const vy = p.originY + p.driftY * t + Math.cos(t * Math.PI * (p.freq * 0.7) + i) * 3.5;

    // Fade gently at spawn & right before reaching bottom edge
    if (vx < 105 || vy > VIRTUAL_H + 2) continue;
    const px = Math.round(vx * sx);
    const py = Math.round(vy * sy);
    const rot = Math.floor(timeSec * 3.5 + i * 1.3) & 3;

    ctx.fillStyle = p.color;
    if (p.size === 1) {
      ctx.fillRect(px, py, pScale, pScale);
    } else if (p.size === 2) {
      if (rot === 0 || rot === 2) {
        ctx.fillRect(px, py, pScale * 2, pScale);
      } else {
        ctx.fillRect(px, py, pScale, pScale * 2);
      }
    } else {
      // Crisp tumbling 3px pixel petal
      if (rot === 0) {
        ctx.fillRect(px, py, pScale * 2, pScale);
        ctx.fillRect(px + pScale, py + pScale, pScale, pScale);
      } else if (rot === 1) {
        ctx.fillRect(px + pScale, py, pScale, pScale * 2);
        ctx.fillRect(px, py + pScale, pScale, pScale);
      } else if (rot === 2) {
        ctx.fillRect(px, py + pScale, pScale * 2, pScale);
        ctx.fillRect(px + pScale, py, pScale, pScale);
      } else {
        ctx.fillRect(px, py, pScale, pScale * 2);
        ctx.fillRect(px + pScale, py + pScale, pScale, pScale);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 3: Night Temple (Grand Ancient Chinese Temple, Lanterns & Lotus Pond)*/
/* -------------------------------------------------------------------------- */

const NIGHT_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#060a1c"),
  hexToRgb("#0d1534"),
  hexToRgb("#172450"),
  hexToRgb("#25376a"),
  hexToRgb("#35487b"),
];
const NIGHT_MTN_FAR = hexToRgb("#101936");
const NIGHT_MTN_NEAR = hexToRgb("#14223f");
const NIGHT_HILL_BACK = hexToRgb("#122629");
const NIGHT_MOON = hexToRgb("#fef6d8");
const NIGHT_MOON_CRATER = hexToRgb("#d6cfa8");
const NIGHT_MOON_HALO = hexToRgb("#6e84b8");

// Ancient Chinese temple palette (glazed jade-slate roof, crimson lacquer pillars, warm gold sanctuary)
const TEMPLE_TILE_DEEP = hexToRgb("#0f1f27");
const TEMPLE_TILE_DARK = hexToRgb("#183039");
const TEMPLE_TILE_MID = hexToRgb("#264952");
const TEMPLE_TILE_LIGHT = hexToRgb("#3e6e76");
const TEMPLE_GOLD_DARK = hexToRgb("#b27c24");
const TEMPLE_GOLD_MID = hexToRgb("#dfa93a");
const TEMPLE_GOLD_BRIGHT = hexToRgb("#fde080");
const TEMPLE_CRIMSON_DARK = hexToRgb("#5d161b");
const TEMPLE_CRIMSON_MID = hexToRgb("#8f2428");
const TEMPLE_CRIMSON_LIGHT = hexToRgb("#bd3a36");
const TEMPLE_WOOD_DARK = hexToRgb("#221518");
const TEMPLE_WALL_SHADE = hexToRgb("#3b2824");
const TEMPLE_STONE_DARK = hexToRgb("#2b3240");
const TEMPLE_STONE_MID = hexToRgb("#455066");
const TEMPLE_STONE_LIGHT = hexToRgb("#687692");
const TEMPLE_GLOW_AMBER = hexToRgb("#f59e0b");
const TEMPLE_GLOW_WARM = hexToRgb("#fde68a");
const TEMPLE_GLOW_CORE = hexToRgb("#fff6cc");
const TEMPLE_LANTERN_BRIGHT = hexToRgb("#ff6644");
const TEMPLE_PINE_DARK = hexToRgb("#0b1a1e");
const TEMPLE_PINE_MID = hexToRgb("#152c2d");
const TEMPLE_PINE_LIGHT = hexToRgb("#254643");
const TEMPLE_TRUNK = hexToRgb("#281d1d");
const TEMPLE_WATER_DEEP = hexToRgb("#0a1426");
const TEMPLE_WATER_MID = hexToRgb("#14263f");
const TEMPLE_LOTUS_PAD = hexToRgb("#1a3d34");
const TEMPLE_LOTUS_PINK = hexToRgb("#e892a8");
const TEMPLE_LOTUS_CREAM = hexToRgb("#f7d8dc");

interface NightStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  big: boolean;
}

interface NightLantern {
  x: number;
  y: number;
  size: number;
  phase: number;
}

interface NightLayers {
  base: HTMLCanvasElement | null;
  pondReflectSource: HTMLCanvasElement | null;
  stars: NightStar[];
  lanterns: NightLantern[];
}

function drawSweepingRoof(
  buf: PixelBuffer,
  cx: number,
  topY: number,
  bottomY: number,
  topHalfW: number,
  bottomHalfW: number,
  upturn: number,
  tileCols: number,
): void {
  const height = bottomY - topY;
  const cols = Math.max(8, Math.round(bottomHalfW * 2));

  // Build crisp sweeping roof tile silhouette with concave profile & upturned corner eaves
  for (let i = -Math.ceil(bottomHalfW); i <= Math.ceil(bottomHalfW); i++) {
    const absNorm = Math.abs(i) / Math.max(1, bottomHalfW);
    const vx = cx + i;

    // Dramatic upturned Chinese eave curve near outer tips (đầu đao cong vút)
    const tipCurl = Math.pow(clamp((absNorm - 0.56) / 0.44, 0, 1), 2.15) * upturn;
    const eaveY = bottomY - tipCurl;

    // Concave sagging roofline slope from ridge crest down to sweeping eave
    const slopeNorm = clamp((Math.abs(i) - topHalfW) / Math.max(1, bottomHalfW - topHalfW), 0, 1);
    const ridgeY = Math.abs(i) <= topHalfW ? topY : topY + Math.pow(slopeNorm, 0.72) * (height - tipCurl * 0.55);

    const y0 = Math.round(ridgeY * buf.sy);
    const y1 = Math.round((eaveY + 2.2) * buf.sy);
    const isRib = Math.abs(Math.round((i / Math.max(1, bottomHalfW)) * tileCols * 0.5)) % 2 === 0;
    const x = buf.toX(vx);

    for (let y = y0; y <= y1; y++) {
      const vt = (y - y0) / Math.max(1, y1 - y0);
      let col: RGB;
      if (vt < 0.14) {
        col = absNorm > 0.78 ? TEMPLE_GOLD_MID : TEMPLE_TILE_LIGHT;
      } else if (vt > 0.86) {
        col = isRib ? TEMPLE_GOLD_DARK : TEMPLE_TILE_DEEP;
      } else if (isRib) {
        col = vt < 0.5 ? TEMPLE_TILE_LIGHT : TEMPLE_TILE_MID;
      } else {
        col = vt < 0.45 ? TEMPLE_TILE_MID : TEMPLE_TILE_DARK;
      }
      if (cols > 0) buf.set(x, y, col);
    }

    // Golden glazed fascia trim along underside edge of sweeping eave
    buf.set(x, buf.toY(eaveY + 1.4), absNorm > 0.82 ? TEMPLE_GOLD_BRIGHT : TEMPLE_GOLD_MID);
    buf.set(x, buf.toY(eaveY + 2.4), TEMPLE_TILE_DEEP);
  }

  // Ornate dragon-horn upturned wingtips (xiên cong sắc nét)
  for (const dir of [-1, 1]) {
    const tipX = cx + dir * bottomHalfW;
    const tipY = bottomY - upturn;
    buf.lineV(tipX - dir * 5, tipY + 3, tipX + dir * 4, tipY - 3, TEMPLE_GOLD_MID, 1.5);
    buf.lineV(tipX, tipY, tipX + dir * 6, tipY - 6, TEMPLE_GOLD_BRIGHT, 1.2);
    buf.rect(tipX + dir * 4.5, tipY - 7.5, 2, 2, TEMPLE_GOLD_BRIGHT);
  }

  // Thick imperial golden-glazed top ridge beam
  buf.rect(cx - topHalfW - 2, topY - 2, topHalfW * 2 + 4, 3.2, TEMPLE_TILE_DEEP);
  buf.rect(cx - topHalfW - 1, topY - 1.5, topHalfW * 2 + 2, 1.8, TEMPLE_GOLD_MID);
  buf.rect(cx - topHalfW, topY - 1.5, topHalfW * 2, 0.9, TEMPLE_GOLD_BRIGHT);
}

function drawAncientPine(
  buf: PixelBuffer,
  baseX: number,
  baseY: number,
  height: number,
  leanDir: number,
  seed: number,
): void {
  // Gnarled twisting trunk
  const pts: (readonly [number, number, number])[] = [
    [baseX, baseY + 2, 3.6],
    [baseX + leanDir * 6, baseY - height * 0.28, 2.8],
    [baseX + leanDir * 14, baseY - height * 0.56, 2.1],
    [baseX + leanDir * 7, baseY - height * 0.82, 1.5],
    [baseX + leanDir * 12, baseY - height, 0.9],
  ];
  buf.taperedSplineV(pts, { dark: TEMPLE_WOOD_DARK, mid: TEMPLE_TRUNK, light: hexToRgb("#463230") }, seed, 20);

  // Horizontal sculptural pine-needle pads (classical Chinese ink style)
  const pads: readonly (readonly [number, number, number, number])[] = [
    [baseX - leanDir * 9, baseY - height * 0.44, 13, 5.5],
    [baseX + leanDir * 22, baseY - height * 0.54, 15, 6],
    [baseX - leanDir * 2, baseY - height * 0.72, 16, 6.2],
    [baseX + leanDir * 18, baseY - height * 0.82, 13, 5],
    [baseX + leanDir * 10, baseY - height - 2, 14, 5.5],
  ];
  for (let i = 0; i < pads.length; i++) {
    const [px, py, rx, ry] = pads[i];
    buf.lineV(baseX + leanDir * (i % 2 === 0 ? 8 : 12), py + 3, px, py + 1, TEMPLE_TRUNK, 1.2);
    buf.discV(px, py + 1.5, rx, ry, TEMPLE_PINE_DARK, 0.95);
    buf.discV(px, py, rx * 0.9, ry * 0.78, TEMPLE_PINE_MID, 0.92);
    buf.discV(px - leanDir * 2, py - 1.6, rx * 0.65, ry * 0.48, TEMPLE_PINE_LIGHT, 0.72);
  }
}

function drawLatticeWindow(buf: PixelBuffer, wx: number, wy: number, ww: number, wh: number): void {
  buf.rect(wx - 1.2, wy - 1.2, ww + 2.4, wh + 2.4, TEMPLE_WOOD_DARK);
  buf.rect(wx, wy, ww, wh, TEMPLE_GLOW_AMBER);
  buf.rect(wx + 1, wy + 1, ww - 2, wh - 2, TEMPLE_GLOW_WARM);
  buf.rect(wx + 2.2, wy + 2.2, ww - 4.4, wh * 0.42, TEMPLE_GLOW_CORE);
  // Crisp Chinese fretwork lattice bars
  buf.lineV(wx + ww * 0.5, wy, wx + ww * 0.5, wy + wh, TEMPLE_WOOD_DARK, 0.9);
  buf.lineV(wx, wy + wh * 0.5, wx + ww, wy + wh * 0.5, TEMPLE_WOOD_DARK, 0.9);
  buf.lineV(wx + 1, wy + 1, wx + ww - 1, wy + wh - 1, TEMPLE_WOOD_DARK, 0.65);
  buf.lineV(wx + ww - 1, wy + 1, wx + 1, wy + wh - 1, TEMPLE_WOOD_DARK, 0.65);
}

function buildNightLayers(w: number, h: number): NightLayers {
  const buf = new PixelBuffer(w, h);
  const waterY = 228;

  // 1) Deep Bayer-dithered indigo night sky
  for (let y = 0; y < h; y++) {
    const t = clamp((y / waterY) * 1.12, 0, 1);
    for (let x = 0; x < w; x++) {
      buf.set(x, y, ditherPick(t, x, y, NIGHT_SKY_STOPS));
    }
  }

  // Faint diagonal Milky Way dust stream behind moon and temple roof
  for (let y = 0; y < Math.round(waterY * buf.sy); y++) {
    const vy = (y / h) * VIRTUAL_H;
    const centerVx = 95 + vy * 0.85 + Math.sin(vy * 0.04) * 14;
    for (let x = 0; x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      const dist = Math.abs(vx - centerVx) / 48;
      if (dist < 1) {
        const prob = (1 - dist * dist) * 0.16;
        if (prob > bayerAt(x, y)) {
          buf.set(x, y, hash2(x >> 1, y >> 1, 911) > 0.55 ? hexToRgb("#4f5d96") : hexToRgb("#37447a"), 110);
        }
      }
    }
  }

  // 2) Crescent moon with subtle crater texture & silver Bayer halo (open dark sky between brand & temple!)
  const mx = 228;
  const my = 96;
  for (let y = Math.floor((my - 36) * buf.sy); y <= Math.ceil((my + 36) * buf.sy); y++) {
    for (let x = Math.floor((mx - 36) * buf.sx); x <= Math.ceil((mx + 36) * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const vy = (y / h) * VIRTUAL_H;
      const d = Math.hypot(vx - mx, vy - my);
      if (d > 11.5 && d < 35) {
        const density = Math.pow(1 - (d - 11.5) / 23.5, 2.3) * 0.52;
        buf.ditherSet(x, y, NIGHT_MOON_HALO, density);
      }
    }
  }
  const moonR = 11.5;
  const shadowCx = mx + 5.2;
  const shadowCy = my - 2.3;
  const shadowR = 10.0;
  for (let y = Math.floor((my - moonR - 1) * buf.sy); y <= Math.ceil((my + moonR + 1) * buf.sy); y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = Math.floor((mx - moonR - 1) * buf.sx); x <= Math.ceil((mx + moonR + 1) * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const inOuter = Math.hypot(vx - mx, vy - my) <= moonR;
      const inInner = Math.hypot(vx - shadowCx, vy - shadowCy) <= shadowR;
      if (inOuter && !inInner) {
        const isCrater =
          Math.hypot(vx - (mx - 5), vy - (my + 1.8)) < 1.9 ||
          Math.hypot(vx - (mx - 2.5), vy - (my - 4.2)) < 1.5;
        buf.set(x, y, isCrater ? NIGHT_MOON_CRATER : NIGHT_MOON);
      }
    }
  }

  // 3) Layered misty distant mountains framing the grand temple
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const farY = 186 - Math.sin(vx * 0.015 + 0.6) * 24 - Math.cos(vx * 0.036) * 10;
    const nearY = 206 - Math.sin(vx * 0.02 + 2.2) * 16 - Math.cos(vx * 0.044 + 0.4) * 6;
    for (let y = Math.round(farY * buf.sy); y < Math.round(waterY * buf.sy); y++) {
      buf.set(x, y, NIGHT_MTN_FAR);
    }
    for (let y = Math.round(nearY * buf.sy); y < Math.round(waterY * buf.sy); y++) {
      buf.set(x, y, NIGHT_MTN_NEAR);
    }
  }
  // Low misty valley bank along right shore
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const shoreY = vx > 215 ? 218 - Math.sin((vx - 215) * 0.024) * 7 : 226 - Math.sin(vx * 0.02) * 2.5;
    for (let y = Math.round(shoreY * buf.sy); y < Math.round(waterY * buf.sy); y++) {
      buf.set(x, y, NIGHT_HILL_BACK);
    }
  }

  // 4) Ancient Chinese black pine trees framing courtyard flanks
  drawAncientPine(buf, 232, 224, 62, 1, 701);
  drawAncientPine(buf, 466, 225, 68, -1, 733);

  // --------------------------------------------------------------------------
  // 5) GRAND ANCIENT CHINESE TEMPLE (Cổ Tự Trùng Diêm — 2×–2.5× larger scale!)
  // --------------------------------------------------------------------------
  const tcx = 356;

  // Soft Bayer-dithered warm golden glow radiating gently into the night sky behind the temple
  for (let vy = 112; vy <= 228; vy++) {
    for (let vx = tcx - 102; vx <= tcx + 102; vx++) {
      const dx = (vx - tcx) / 102;
      const dy = (vy - 178) / 62;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        const prob = Math.pow(1 - d2, 1.8) * 0.32;
        const px = buf.toX(vx);
        const py = buf.toY(vy);
        if (prob > bayerAt(px, py)) {
          buf.set(px, py, TEMPLE_GLOW_AMBER, 85);
        }
      }
    }
  }

  // A. Carved Granite Stone Foundation Terrace & Imperial Staircase (y: 204..228)
  buf.rect(tcx - 84, 212, 168, 16, TEMPLE_STONE_DARK);
  buf.rect(tcx - 86, 210, 172, 3, TEMPLE_STONE_LIGHT);
  buf.rect(tcx - 74, 203, 148, 8, TEMPLE_STONE_MID);
  buf.rect(tcx - 76, 201.5, 152, 2.2, TEMPLE_STONE_LIGHT);
  // Ashlar masonry blocks
  for (let bx = tcx - 72; bx <= tcx + 70; bx += 14) {
    buf.lineV(bx, 203, bx, 210, TEMPLE_STONE_DARK, 0.8);
    buf.lineV(bx + 7, 213, bx + 7, 226, TEMPLE_WOOD_DARK, 0.8);
  }
  // Stone balustrade posts & carved railings flanking terrace
  for (const bx of [tcx - 74, tcx - 52, tcx - 28, tcx + 28, tcx + 52, tcx + 74]) {
    buf.rect(bx - 1.6, 195, 3.2, 8, TEMPLE_STONE_MID);
    buf.rect(bx - 2, 193.5, 4, 2, TEMPLE_STONE_LIGHT);
  }
  buf.rect(tcx - 74, 197.5, 46, 1.5, TEMPLE_STONE_LIGHT);
  buf.rect(tcx + 28, 197.5, 46, 1.5, TEMPLE_STONE_LIGHT);

  // Central grand stone staircase descending right to the lotus pond bank
  for (let step = 0; step < 6; step++) {
    const sy = 204 + step * 3.8;
    const sw = 32 + step * 2.4;
    buf.rect(tcx - sw * 0.5, sy, sw, 2.4, step % 2 === 0 ? TEMPLE_STONE_LIGHT : TEMPLE_STONE_MID);
    buf.rect(tcx - sw * 0.5, sy + 2.2, sw, 1.6, TEMPLE_STONE_DARK);
  }
  // Sloped dragon stone balustrade walls flanking staircase
  buf.lineV(tcx - 16, 202, tcx - 22, 226, TEMPLE_STONE_LIGHT, 2.2);
  buf.lineV(tcx + 16, 202, tcx + 22, 226, TEMPLE_STONE_LIGHT, 2.2);

  // Twin glowing stone lanterns (Thạch Đăng) beside bottom terrace steps
  for (const lx of [tcx - 32, tcx + 32]) {
    buf.rect(lx - 2.5, 220, 5, 7, TEMPLE_STONE_MID);
    buf.rect(lx - 3, 214, 6, 6, TEMPLE_STONE_DARK);
    buf.rect(lx - 1.6, 215.2, 3.2, 3.6, TEMPLE_GLOW_WARM);
    buf.rect(lx - 4, 212, 8, 2.5, TEMPLE_STONE_LIGHT);
    buf.rect(lx - 1.2, 210, 2.4, 2, TEMPLE_STONE_LIGHT);
    buf.discV(lx, 217, 9, 7, TEMPLE_GLOW_AMBER, 0.22);
  }

  // Bronze incense burner (Lư hương đồng) perched on terrace left wing
  const incX = tcx - 56;
  buf.rect(incX - 4, 198, 8, 4.5, TEMPLE_STONE_DARK);
  buf.rect(incX - 3, 199, 6, 2.5, hexToRgb("#5d4b37"));
  buf.rect(incX - 4.5, 197, 9, 1.5, TEMPLE_GOLD_DARK);
  buf.rect(incX - 1.5, 196.2, 3, 1, TEMPLE_LANTERN_BRIGHT);

  // B. Lower Main Sanctuary Hall (Đại Điện — width 134px, height 48px!)
  const h1X = tcx - 67;
  const h1Y = 154;
  const h1W = 134;
  const h1H = 48;
  buf.rect(h1X, h1Y, h1W, h1H, TEMPLE_WALL_SHADE);
  // Deep shadow cast beneath lower wide eaves
  buf.rect(h1X, h1Y, h1W, 7, TEMPLE_WOOD_DARK);
  // Ornate painted Dou-gong eaves bracket frieze (đấu củng jade / gold / crimson)
  for (let dx = h1X + 4; dx < h1X + h1W - 4; dx += 8) {
    buf.rect(dx, h1Y + 2, 5, 3, TEMPLE_TILE_LIGHT);
    buf.rect(dx + 1, h1Y + 4.8, 3, 2, TEMPLE_GOLD_MID);
  }
  // Crimson-lacquered grand columns across front facade
  const pillars1 = [h1X + 2, h1X + 28, h1X + 48, h1X + 82, h1X + 102, h1X + h1W - 7];
  for (const px of pillars1) {
    buf.rect(px, h1Y + 6, 5.2, h1H - 6, TEMPLE_CRIMSON_DARK);
    buf.rect(px + 0.8, h1Y + 6, 3.4, h1H - 6, TEMPLE_CRIMSON_MID);
    buf.rect(px + 1.2, h1Y + 6, 1.2, h1H - 6, TEMPLE_CRIMSON_LIGHT);
    // Stone column plinth
    buf.rect(px - 0.8, h1Y + h1H - 3.5, 6.8, 3.5, TEMPLE_STONE_LIGHT);
  }
  // 4 Glowing rice-paper Chinese lattice windows flanking sanctuary
  drawLatticeWindow(buf, h1X + 10, h1Y + 18, 15, 22);
  drawLatticeWindow(buf, h1X + 35, h1Y + 18, 11, 22);
  drawLatticeWindow(buf, h1X + 89, h1Y + 18, 11, 22);
  drawLatticeWindow(buf, h1X + 109, h1Y + 18, 15, 22);
  // Luminous open Grand Sanctuary Portal in center
  buf.rect(tcx - 16, h1Y + 15, 32, h1H - 15, TEMPLE_WOOD_DARK);
  buf.rect(tcx - 13, h1Y + 18, 26, h1H - 18, TEMPLE_GLOW_AMBER);
  buf.rect(tcx - 11, h1Y + 20, 22, h1H - 20, TEMPLE_GLOW_WARM);
  buf.rect(tcx - 7, h1Y + 24, 14, 12, TEMPLE_GLOW_CORE);
  // Sanctuary golden statue / altar silhouette inside glowing doorway
  buf.rect(tcx - 5, h1Y + 38, 10, 10, TEMPLE_CRIMSON_DARK);
  buf.discV(tcx, h1Y + 31, 3.5, 4.5, hexToRgb("#7c4e18"));
  buf.discV(tcx, h1Y + 25.5, 2.1, 2.2, hexToRgb("#7c4e18"));
  // Imperial gold-framed vertical plaque (hoành phi) centered above portal
  buf.rect(tcx - 15, h1Y + 7.5, 30, 7, TEMPLE_GOLD_MID);
  buf.rect(tcx - 13.5, h1Y + 8.8, 27, 4.4, TEMPLE_CRIMSON_DARK);
  // Decorative pixel calligraphy strokes inside plaque (clean minimal dashes)
  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const sx = tcx - 8 + sIdx * 7;
    buf.rect(sx, h1Y + 10, 3, 2, TEMPLE_GOLD_BRIGHT);
  }

  // C. Lower Sweeping Double-Eave Glazed Roof (mái tầng 1 cong vút)
  drawSweepingRoof(buf, tcx, 136, 155, 48, 92, 11, 28);

  // D. Upper Pavilion Hall (Lầu 2 — ornate balcony + glowing circular moon window)
  const h2X = tcx - 42;
  const h2Y = 114;
  const h2W = 84;
  const h2H = 26;
  buf.rect(h2X, h2Y, h2W, h2H, TEMPLE_WALL_SHADE);
  buf.rect(h2X, h2Y, h2W, 5, TEMPLE_WOOD_DARK);
  for (let dx = h2X + 4; dx < h2X + h2W - 4; dx += 7) {
    buf.rect(dx, h2Y + 1.5, 4, 2.5, TEMPLE_TILE_LIGHT);
    buf.rect(dx + 1, h2Y + 3.8, 2.2, 1.5, TEMPLE_GOLD_MID);
  }
  for (const px of [h2X + 2, h2X + 22, h2X + 58, h2X + h2W - 6]) {
    buf.rect(px, h2Y + 4, 4, h2H - 4, TEMPLE_CRIMSON_MID);
    buf.rect(px + 0.8, h2Y + 4, 1.2, h2H - 4, TEMPLE_CRIMSON_LIGHT);
  }
  drawLatticeWindow(buf, h2X + 8, h2Y + 7, 12, 14);
  drawLatticeWindow(buf, h2X + h2W - 20, h2Y + 7, 12, 14);
  // Iconic glowing circular moon-window in upper hall center
  buf.discV(tcx, h2Y + 13.5, 7.6, 7.6, TEMPLE_GOLD_MID);
  buf.discV(tcx, h2Y + 13.5, 6.2, 6.2, TEMPLE_GLOW_AMBER);
  buf.discV(tcx, h2Y + 13.5, 4.8, 4.8, TEMPLE_GLOW_CORE);
  buf.lineV(tcx, h2Y + 7.5, tcx, h2Y + 19.5, TEMPLE_WOOD_DARK, 0.9);
  buf.lineV(tcx - 6, h2Y + 13.5, tcx + 6, h2Y + 13.5, TEMPLE_WOOD_DARK, 0.9);
  // Upper vermilion-and-gold balcony railing
  buf.rect(h2X - 4, h2Y + h2H - 6.5, h2W + 8, 1.8, TEMPLE_GOLD_MID);
  buf.rect(h2X - 4, h2Y + h2H - 2, h2W + 8, 2.2, TEMPLE_CRIMSON_DARK);
  for (let rx = h2X - 2; rx <= h2X + h2W + 2; rx += 6) {
    buf.rect(rx, h2Y + h2H - 5.5, 1.4, 4, TEMPLE_CRIMSON_LIGHT);
  }

  // E. Grand Main Upturned Hip-and-Gable Roof (mái chính uy nghiêm, clear below top nav!)
  drawSweepingRoof(buf, tcx, 95, 117, 23, 66, 12, 22);

  // Twin golden dragon-tail ridge finials (chiwen / si vẫn) & central lotus-pearl spire!
  for (const dir of [-1, 1]) {
    const fx = tcx + dir * 23;
    buf.rect(fx - 2, 89, 4, 6, TEMPLE_GOLD_DARK);
    buf.rect(fx - 1.5, 88, 3, 5, TEMPLE_GOLD_MID);
    buf.rect(fx + dir * 1.5, 86, 2.2, 3.2, TEMPLE_GOLD_BRIGHT);
  }
  // Central golden pagoda lotus pearl finial (bảo đỉnh)
  buf.rect(tcx - 3.5, 91, 7, 3, TEMPLE_GOLD_DARK);
  buf.rect(tcx - 2, 87, 4, 4.5, TEMPLE_GOLD_MID);
  buf.discV(tcx, 85, 2.2, 2.2, TEMPLE_GOLD_BRIGHT);
  buf.lineV(tcx, 80, tcx, 83.5, TEMPLE_GOLD_BRIGHT, 1.0);
  buf.discV(tcx, 80, 1.1, 1.1, TEMPLE_GLOW_CORE);

  // Capture clean temple canvas for real-time animated lotus pond reflections!
  const reflectSrc = buf.toCanvas();

  // Base static lotus pond fill (overpainted dynamically with ripple reflection each frame)
  for (let y = Math.round(waterY * buf.sy); y < h; y++) {
    const depth = (y / h - waterY / VIRTUAL_H) / (1 - waterY / VIRTUAL_H);
    for (let x = 0; x < w; x++) {
      buf.set(x, y, depth > 0.55 ? TEMPLE_WATER_DEEP : TEMPLE_WATER_MID);
    }
  }

  // 6 swaying red palace lanterns hung along both eaves
  const lanterns: NightLantern[] = [
    { x: tcx - 72, y: 158, size: 5.5, phase: 0.2 },
    { x: tcx - 42, y: 162, size: 5.8, phase: 1.4 },
    { x: tcx + 42, y: 162, size: 5.8, phase: 2.6 },
    { x: tcx + 72, y: 158, size: 5.5, phase: 3.8 },
    { x: tcx - 48, y: 117, size: 4.5, phase: 0.9 },
    { x: tcx + 48, y: 117, size: 4.5, phase: 2.1 },
  ];

  // Deterministic twinkling stars (avoiding moon halo and temple roof silhouette)
  const stars: NightStar[] = [];
  for (let i = 0; i < 78; i++) {
    const sx = 8 + hash2(i, 1, 1409) * (VIRTUAL_W - 16);
    const sy = 6 + hash2(i, 2, 1423) * 165;
    if (Math.hypot(sx - mx, sy - my) < 29) continue;
    if (sx > 270 && sx < 442 && sy > 76) continue;
    stars.push({
      x: sx,
      y: sy,
      phase: hash2(i, 3, 1427) * Math.PI * 2,
      speed: 1.4 + hash2(i, 4, 1429) * 3.1,
      big: i % 8 === 0,
    });
  }

  const baseCanvas = buf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `night-cottage:${w}x${h}`, buf.data);
  }
  return { base: baseCanvas, pondReflectSource: reflectSrc, stars, lanterns };
}

function drawNightFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: NightLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const p = Math.max(1, Math.round(sx));
  const waterY = Math.round(228 * sy);

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Twinkling stars & diamond sparkles
  for (let i = 0; i < layers.stars.length; i++) {
    const s = layers.stars[i];
    const pulse = (Math.sin(timeSec * s.speed + s.phase) + 1) * 0.5;
    if (pulse < 0.24) continue;
    const ix = Math.round(s.x * sx);
    const iy = Math.round(s.y * sy);
    ctx.fillStyle = pulse > 0.78 ? "#fef9c3" : "#cbd5f5";
    ctx.fillRect(ix, iy, p, p);
    if (s.big && pulse > 0.65) {
      ctx.fillStyle = "rgba(254, 249, 195, 0.72)";
      ctx.fillRect(ix - p, iy, p, p);
      ctx.fillRect(ix + p, iy, p, p);
      ctx.fillRect(ix, iy - p, p, p);
      ctx.fillRect(ix, iy + p, p, p);
    }
  }

  // Periodic graceful shooting star across left-upper sky
  const meteorCycle = timeSec % 7.8;
  if (meteorCycle < 1.15) {
    const progress = meteorCycle / 1.15;
    const headX = 76 + progress * 140;
    const headY = 18 + progress * 48;
    for (let t = 0; t < 18; t++) {
      const fade = (1 - t / 18) * (1 - Math.abs(progress - 0.45) * 1.4);
      if (fade <= 0.05) continue;
      ctx.fillStyle = `rgba(254, 243, 199, ${clamp(fade, 0, 1).toFixed(2)})`;
      ctx.fillRect(Math.round((headX - t * 2.5) * sx), Math.round((headY - t * 0.9) * sy), p, p);
    }
  }

  // Mirror-rippling tranquil lotus pond reflecting temple, moon & red lanterns!
  if (layers.pondReflectSource) {
    const sliceH = Math.max(1, Math.round(sy));
    for (let y = waterY; y < h; y += sliceH) {
      const depth = (y - waterY) / Math.max(1, h - waterY);
      const srcY = clamp(waterY - 1 - Math.floor((y - waterY) * 2.1), 0, waterY - 1);
      const shift = Math.round(Math.sin(depth * 26 - timeSec * 2.4) * (1.2 + depth * 3.0) * sx);
      ctx.globalAlpha = clamp(0.46 - depth * 0.24, 0.14, 0.46);
      ctx.drawImage(layers.pondReflectSource, 0, srcY, w, sliceH, shift, y, w, sliceH);
    }
    ctx.globalAlpha = 1;
  }
  // Subtle midnight sapphire-jade water tint & bright moonlit shoreline meniscus
  ctx.fillStyle = "rgba(8, 16, 36, 0.28)";
  ctx.fillRect(0, waterY, w, h - waterY);
  ctx.fillStyle = "rgba(134, 178, 224, 0.26)";
  ctx.fillRect(0, waterY, w, Math.max(1, Math.round(sy)));

  // Soft golden shimmer reflection trails beneath moon & temple portal
  const tcx = 356;
  for (let row = 0; row < 10; row++) {
    const ry = waterY + Math.round((3 + row * 4) * sy);
    if (ry >= h) break;
    const wave = Math.sin(timeSec * 2.3 + row * 0.9) * 3.5;
    const mW = (16 - row * 1.0) * sx;
    ctx.fillStyle = `rgba(254, 240, 172, ${(0.28 - row * 0.022).toFixed(3)})`;
    ctx.fillRect(Math.round((228 + wave) * sx - mW * 0.5), ry, Math.max(p, Math.round(mW)), Math.max(1, Math.round(sy)));

    const tW = (28 - row * 1.6) * sx;
    ctx.fillStyle = `rgba(255, 198, 92, ${(0.24 - row * 0.018).toFixed(3)})`;
    ctx.fillRect(Math.round((tcx - wave * 0.8) * sx - tW * 0.5), ry, Math.max(p, Math.round(tW)), Math.max(1, Math.round(sy)));
  }

  // Animated swaying glowing red palace lanterns + warm crimson-amber Bayer-style halos
  for (let i = 0; i < layers.lanterns.length; i++) {
    const l = layers.lanterns[i];
    const sway = Math.sin(timeSec * 1.7 + l.phase) * 2.1;
    const lx = l.x + sway;
    const ly = l.y;
    const rx = l.size * 0.6;
    const ry = l.size * 0.78;
    const pulse = 0.86 + Math.sin(timeSec * 3.4 + l.phase) * 0.14;

    // Hanging cord
    ctx.fillStyle = "#221518";
    ctx.fillRect(Math.round(l.x * sx), Math.round((ly - ry - 4) * sy), p, Math.round(4.5 * sy));

    // Soft circular radial lantern glow on temple facade & eaves (no hard square edges!)
    const gRadOuter = l.size * 2.1 * sx;
    const gRadInner = l.size * 1.2 * sx;
    ctx.fillStyle = `rgba(255, 108, 54, ${(0.1 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lx * sx, ly * sy, gRadOuter, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 192, 96, ${(0.16 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lx * sx, ly * sy, gRadInner, 0, Math.PI * 2);
    ctx.fill();

    // Lantern silk body + bright core + brass caps
    ctx.fillStyle = "#d92b2b";
    ctx.fillRect(Math.round((lx - rx) * sx), Math.round((ly - ry) * sy), Math.round(rx * 2 * sx), Math.round(ry * 2 * sy));
    ctx.fillStyle = "#ff8548";
    ctx.fillRect(Math.round((lx - rx * 0.62) * sx), Math.round((ly - ry * 0.68) * sy), Math.round(rx * 1.24 * sx), Math.round(ry * 1.36 * sy));
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(Math.round((lx - rx * 0.3) * sx), Math.round((ly - ry * 0.45) * sy), Math.max(p, Math.round(rx * 0.6 * sx)), Math.round(ry * 0.9 * sy));
    // Golden top/bottom caps
    ctx.fillStyle = "#dfa93a";
    ctx.fillRect(Math.round((lx - rx * 0.55) * sx), Math.round((ly - ry - 1) * sy), Math.round(rx * 1.1 * sx), Math.max(p, Math.round(1.4 * sy)));
    ctx.fillRect(Math.round((lx - rx * 0.55) * sx), Math.round((ly + ry - 0.5) * sy), Math.round(rx * 1.1 * sx), Math.max(p, Math.round(1.4 * sy)));
    // Fluttering red silk tassel
    const tasselSway = Math.sin(timeSec * 2.4 + l.phase) * 1.5;
    ctx.fillStyle = "#d92b2b";
    ctx.fillRect(Math.round((lx + tasselSway) * sx), Math.round((ly + ry + 1) * sy), p, Math.round(4.5 * sy));

    // Mirror red lantern reflection shivering gently in the lotus pond below!
    const reflY = waterY + Math.round((l.y - 110) * 0.38 * sy);
    if (reflY < h - p) {
      const rw = Math.max(p * 2, Math.round(rx * 2.2 * sx));
      ctx.fillStyle = `rgba(235, 76, 56, ${(0.42 * pulse).toFixed(2)})`;
      ctx.fillRect(Math.round((lx + Math.sin(timeSec * 2.8 + i) * 2.2) * sx - rw * 0.5), reflY, rw, Math.max(p, Math.round(2.4 * sy)));
    }
  }

  // Foreground lotus pads & soft pink blossoms floating near pond corners
  const lotusSpots = [
    { x: 256, y: 244, rx: 8.5, bloom: true },
    { x: 274, y: 250, rx: 7.2, bloom: false },
    { x: 294, y: 242, rx: 6.5, bloom: false },
    { x: 422, y: 248, rx: 8.2, bloom: true },
    { x: 444, y: 242, rx: 7.4, bloom: false },
    { x: 460, y: 253, rx: 6.8, bloom: true },
    { x: 196, y: 256, rx: 6.2, bloom: false },
  ];
  for (let i = 0; i < lotusSpots.length; i++) {
    const ls = lotusSpots[i];
    const bob = Math.sin(timeSec * 1.1 + i * 1.6) * 0.8;
    const bx = Math.round(ls.x * sx);
    const by = Math.round((ls.y + bob) * sy);
    ctx.fillStyle = `rgb(${TEMPLE_LOTUS_PAD[0]},${TEMPLE_LOTUS_PAD[1]},${TEMPLE_LOTUS_PAD[2]})`;
    ctx.fillRect(bx - Math.round(ls.rx * sx), by, Math.round(ls.rx * 2 * sx), Math.max(p, Math.round(2.8 * sy)));
    if (ls.bloom) {
      ctx.fillStyle = `rgb(${TEMPLE_LOTUS_PINK[0]},${TEMPLE_LOTUS_PINK[1]},${TEMPLE_LOTUS_PINK[2]})`;
      ctx.fillRect(bx - Math.round(2.4 * sx), by - Math.round(2.4 * sy), Math.round(4.8 * sx), Math.round(2.8 * sy));
      ctx.fillStyle = `rgb(${TEMPLE_LOTUS_CREAM[0]},${TEMPLE_LOTUS_CREAM[1]},${TEMPLE_LOTUS_CREAM[2]})`;
      ctx.fillRect(bx - p, by - Math.round(3.6 * sy), Math.round(2 * sx), Math.round(2 * sy));
    }
  }

  // Rising slender curling incense smoke from the terrace bronze burner
  for (let i = 0; i < 8; i++) {
    const t = (timeSec * 0.28 + i * 0.125) % 1;
    const smX = 300 + Math.sin(t * Math.PI * 3 + i) * (2.5 + t * 4) + t * 8;
    const smY = 194 - t * 38;
    const r = (1.5 + t * 3.0) * sx;
    const alpha = clamp((1 - t) * 0.44, 0, 0.44);
    ctx.fillStyle = `rgba(226, 232, 248, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(smX * sx - r * 0.5), Math.round(smY * sy - r * 0.4), Math.max(p, Math.round(r)), Math.max(p, Math.round(r * 0.75)));
  }

  // Soft flickering warm golden sanctuary glow over portal
  const flicker = 0.08 + Math.sin(timeSec * 5.2) * 0.03;
  ctx.fillStyle = `rgba(253, 224, 71, ${flicker.toFixed(3)})`;
  ctx.fillRect(Math.round((tcx - 18) * sx), Math.round(168 * sy), Math.round(36 * sx), Math.round(34 * sy));

  // Wandering golden-lime fireflies hovering around pines, steps & lotus pond
  for (let i = 0; i < 24; i++) {
    const fx = 110 + ((i * 34) % 352) + Math.sin(timeSec * (0.65 + (i % 4) * 0.18) + i) * 14;
    const fy = 176 + (i % 6) * 13 + Math.cos(timeSec * (0.85 + (i % 3) * 0.2) + i * 1.4) * 6;
    const glow = (Math.sin(timeSec * 3.2 + i * 2.1) + 1) * 0.5;
    if (glow < 0.22) continue;
    ctx.fillStyle = `rgba(253, 230, 138, ${(glow * 0.94).toFixed(2)})`;
    ctx.fillRect(Math.round(fx * sx), Math.round(fy * sy), p, p);
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 4: Sakura Canal (Overarching Cherry Blossom Arch, Cottages & Mirror) */
/* -------------------------------------------------------------------------- */

const CANAL_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#fffaf0"),
  hexToRgb("#fcecd2"),
  hexToRgb("#e8d3c0"),
  hexToRgb("#a8b4be"),
  hexToRgb("#6e8490"),
];
const CANAL_SAKURA_SHADES: readonly RGB[] = [
  hexToRgb("#fff0f5"),
  hexToRgb("#fac5d6"),
  hexToRgb("#eb91b1"),
  hexToRgb("#d1658e"),
  hexToRgb("#9f3d66"),
  hexToRgb("#64203d"),
];
const CANAL_BARK_DARK = hexToRgb("#1e1514");
const CANAL_BARK_MID = hexToRgb("#352421");
const CANAL_BARK_LIGHT = hexToRgb("#523a31");
const CANAL_WOOD_DARK = hexToRgb("#241915");
const CANAL_WOOD_MID = hexToRgb("#473124");
const CANAL_WOOD_WARM = hexToRgb("#6c4730");
const CANAL_WOOD_SUN = hexToRgb("#8e6240");
const CANAL_MOSS_DARK = hexToRgb("#25371e");
const CANAL_MOSS_MID = hexToRgb("#425f2b");
const CANAL_MOSS_LIGHT = hexToRgb("#6b873b");
const CANAL_MOSS_SUN = hexToRgb("#97ac52");
const CANAL_STONE_DARK = hexToRgb("#3c444c");
const CANAL_STONE_MID = hexToRgb("#636e76");
const CANAL_STONE_LIGHT = hexToRgb("#919aa0");
const CANAL_STONE_WARM = hexToRgb("#a98761");
const CANAL_GLOW_AMBER = hexToRgb("#f59e0b");
const CANAL_GLOW_WARM = hexToRgb("#fde68a");
const CANAL_GLOW_CORE = hexToRgb("#fff9db");
const CANAL_WATER_DARK = hexToRgb("#1c242b");
const CANAL_WATER_MID = hexToRgb("#2d3c46");

interface CanalPetal {
  x: number;
  y: number;
  phase: number;
  speed: number;
  driftX: number;
  amp: number;
  size: number;
  color: string;
  floating: boolean;
}

interface SakuraCanalLayers {
  base: HTMLCanvasElement | null;
  reflectSource: HTMLCanvasElement | null;
  canopySway: HTMLCanvasElement | null;
  petals: CanalPetal[];
}

function paintWeepingSakuraCurtain(
  buf: PixelBuffer,
  vx0: number,
  vyTop: number,
  widthV: number,
  dropLenV: number,
  sunBias: number,
  seed: number,
): void {
  const strands = Math.max(5, Math.round(widthV * 0.78));
  for (let s = 0; s < strands; s++) {
    const u = s / Math.max(1, strands - 1);
    const sxV = vx0 + u * widthV + (hash2(s, seed, 211) - 0.5) * 2.5;
    // Arch/round the crown edge organically so curtains never form flat rectangular boxes!
    const archEdge = Math.sin(u * Math.PI);
    const topLift = vyTop > 2 ? (1 - archEdge) * (6 + hash2(s, seed, 229) * 8) : 0;
    const len = dropLenV * (0.42 + archEdge * 0.48 + hash2(s, seed, 223) * 0.28);
    const puffs = Math.max(3, Math.round(len / 3.4));
    for (let k = 0; k < puffs; k++) {
      const vt = k / Math.max(1, puffs - 1);
      const px = sxV + Math.sin(vt * 4.2 + s * 1.1) * 1.6;
      const py = vyTop + topLift + vt * len;
      const pr = (1 - vt * 0.36) * (2.6 + hash2(s, k, seed + 19) * 2.6);
      // Sunlit cream-pink nearer the central sunbreak, richer rose in outer shadows
      const shadeT = clamp(
        0.42 + vt * 0.24 - sunBias * 0.40 + (hash2(s, k, seed + 53) - 0.5) * 0.36,
        0,
        1,
      );
      const cx = px * buf.sx;
      const cy = py * buf.sy;
      const rx = Math.max(0.75, pr * 1.15 * buf.sx);
      const ry = Math.max(0.75, pr * 1.05 * buf.sy);
      const x0 = Math.max(0, Math.floor(cx - rx - 1));
      const x1 = Math.min(buf.w - 1, Math.ceil(cx + rx + 1));
      const y0 = Math.max(0, Math.floor(cy - ry - 1));
      const y1 = Math.min(buf.h - 1, Math.ceil(cy + ry + 1));
      for (let y = y0; y <= y1; y++) {
        const dy = (y - cy) / ry;
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const density = d2 > 0.4 ? (1 - d2) / 0.6 : 1;
          if (density + (hash2(x, y, seed + 7) - 0.5) * 0.2 > bayerAt(x, y)) {
            const col = ditherPick(shadeT + dy * 0.14, x, y, CANAL_SAKURA_SHADES);
            buf.set(x, y, col);
          }
        }
      }
    }
  }
}

function paintCanalPine(
  buf: PixelBuffer,
  baseX: number,
  baseY: number,
  height: number,
  width: number,
  misty: number,
  seed: number,
): void {
  const mistRgb = hexToRgb("#b6bec0");
  const darkCol = misty > 0 ? lerpRgb(CANAL_MOSS_DARK, mistRgb, misty) : CANAL_MOSS_DARK;
  const midCol = misty > 0 ? lerpRgb(hexToRgb("#2f4a37"), mistRgb, misty) : hexToRgb("#2f4a37");
  const hiCol = misty > 0 ? lerpRgb(hexToRgb("#4c6a4a"), mistRgb, misty) : hexToRgb("#4c6a4a");

  buf.lineV(baseX, baseY, baseX, baseY - height * 0.55, darkCol, 1.4);
  const tiers = Math.max(4, Math.round(height / 8));
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const ty = baseY - 6 - t * (height - 8);
    const hw = width * (1 - t * 0.72) * (0.85 + hash2(i, seed, 311) * 0.3);
    for (let dy = 0; dy < 8; dy++) {
      const span = hw * (0.25 + (dy / 8) * 0.75);
      for (let ox = -span; ox <= span; ox += 1.2) {
        const shade = ox < -span * 0.15 ? hiCol : ox > span * 0.35 ? darkCol : midCol;
        const py = ty - 6 + dy;
        if (hash2(Math.round(baseX + ox), Math.round(py), seed + 5) > 0.12) {
          buf.set(buf.toX(baseX + ox), buf.toY(py), shade);
        }
      }
    }
  }
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  const c = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], c)),
    Math.round(lerp(a[1], b[1], c)),
    Math.round(lerp(a[2], b[2], c)),
  ];
}

function buildSakuraCanalLayers(w: number, h: number): SakuraCanalLayers {
  const buf = new PixelBuffer(w, h);
  const horizonY = 152;
  const sunX = 166;
  const sunY = 54;

  // 1) Radiant golden sunset sky breaking through misty alpine gorge
  for (let y = 0; y < Math.ceil(horizonY * buf.sy) + 4; y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = 0; x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      const distSun = Math.hypot((vx - sunX) * 0.85, vy - sunY);
      const skyT = clamp(distSun / 215 + (vy / horizonY) * 0.25, 0, 1);
      const col = ditherPick(skyT, x, y, CANAL_SKY_STOPS);
      const haze = clamp(1 - Math.hypot((vx - sunX) / 92, (vy - sunY) / 76), 0, 1);
      const warm = lerpRgb(col, hexToRgb("#fffcf2"), haze * haze * 0.92);
      buf.set(x, y, warm);
    }
  }

  // 2) Far misty mountain peaks framing the horizon corridor
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const peakRight =
      106 - Math.exp(-Math.pow((vx - 375) / 68, 2)) * 88 - Math.sin(vx * 0.04) * 8;
    const peakMid =
      128 - Math.exp(-Math.pow((vx - 265) / 55, 2)) * 42 - Math.cos(vx * 0.05) * 6;
    const peakLeft =
      118 - Math.exp(-Math.pow((vx - 82) / 62, 2)) * 66 - Math.sin(vx * 0.03) * 9;
    for (let y = Math.max(0, Math.round(peakLeft * buf.sy)); y < Math.round(horizonY * buf.sy); y++) {
      buf.set(x, y, hexToRgb("#9da8a6"));
    }
    for (let y = Math.max(0, Math.round(peakRight * buf.sy)); y < Math.round(horizonY * buf.sy); y++) {
      buf.set(x, y, hexToRgb("#5d7480"));
    }
    for (let y = Math.max(0, Math.round(peakMid * buf.sy)); y < Math.round(horizonY * buf.sy); y++) {
      buf.set(x, y, hexToRgb("#798e91"));
    }
  }

  // 3) Layered misty pine forest descending down the valley flanks
  for (let i = 0; i < 16; i++) {
    const px = 118 + i * 16 + (hash2(i, 1, 307) - 0.5) * 8;
    if (px > 170 && px < 216) continue;
    const distCenter = Math.abs(px - 193) / 110;
    const ht = 42 + distCenter * 48 + hash2(i, 2, 311) * 26;
    const mist = clamp(0.62 - distCenter * 0.45, 0.14, 0.68);
    paintCanalPine(buf, px, horizonY + 8, ht, 10 + distCenter * 8, mist, 50 + i);
  }
  // Distant tall left conifers behind the chalet
  paintCanalPine(buf, 18, 128, 118, 22, 0.18, 70);
  paintCanalPine(buf, 54, 132, 102, 18, 0.25, 71);
  paintCanalPine(buf, 86, 144, 86, 16, 0.34, 72);

  // Soft golden valley fog ribbon hugging canal vanishing point
  for (let y = Math.round(108 * buf.sy); y < Math.round(166 * buf.sy); y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = Math.round(115 * buf.sx); x < Math.round(285 * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const dx = (vx - 192) / 72;
      const dy = (vy - 144) / 30;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        const alpha = Math.pow(1 - d2, 1.8) * 145;
        buf.set(x, y, hexToRgb("#f7efe4"), Math.round(alpha));
      }
    }
  }

  // 4) Midground sakura trees receding down both canal banks
  const midTrees: readonly (readonly [number, number, number, number, number])[] = [
    [138, 146, 20, 22, 0.65],
    [154, 148, 14, 16, 0.78],
    [168, 150, 10, 11, 0.85],
    [224, 149, 13, 15, 0.7],
    [244, 146, 18, 20, 0.52],
    [268, 144, 24, 24, 0.38],
    [310, 142, 30, 28, 0.16],
  ];
  for (let i = 0; i < midTrees.length; i++) {
    const [tx, ty, cw, cd, sunBias] = midTrees[i];
    buf.lineV(tx, ty + 6, tx, ty - cd * 0.45, CANAL_BARK_MID, Math.max(1.2, cw * 0.13));
    paintWeepingSakuraCurtain(buf, tx - cw * 0.55, ty - cd, cw * 1.1, cd * 0.92, sunBias, 610 + i * 13);
  }

  // 5) Left-bank rustic wooden chalet (Steep gable roof, dormer, glowing windows)
  buf.rect(0, 106, 76, 56, CANAL_WOOD_MID);
  buf.rect(0, 106, 76, 6, CANAL_WOOD_DARK);
  // Horizontal timber siding planks
  for (let py = 112; py < 160; py += 5) {
    buf.lineV(0, py, 74, py, CANAL_WOOD_DARK, 0.7);
  }
  // Steeply pitched weathered gable roof (dense overlapping timber shakes)
  for (let dy = 0; dy <= 44; dy++) {
    const halfW = 8 + dy * 1.18;
    const ry = 66 + dy;
    const col = dy % 5 === 0 ? CANAL_WOOD_DARK : dy % 5 === 1 ? CANAL_WOOD_SUN : CANAL_WOOD_MID;
    buf.rect(Math.max(0, 28 - halfW), ry, Math.min(82, halfW * 2), 1.6, col);
  }
  // Gable trim fascia & mossy roof overhang shadow
  buf.lineV(28, 64, 80, 110, CANAL_WOOD_DARK, 2.8);
  buf.lineV(28, 64, -2, 106, CANAL_WOOD_DARK, 2.8);
  buf.rect(24, 62, 8, 5, CANAL_WOOD_WARM);
  // Recessed glowing chalet porch windows + warm wooden doorway
  buf.rect(8, 128, 18, 22, CANAL_WOOD_DARK);
  buf.rect(11, 131, 12, 14, CANAL_GLOW_AMBER);
  buf.rect(13, 133, 8, 8, CANAL_GLOW_CORE);
  buf.rect(34, 130, 16, 16, CANAL_WOOD_DARK);
  buf.rect(36, 132, 12, 11, CANAL_GLOW_WARM);
  buf.lineV(42, 132, 42, 143, CANAL_WOOD_DARK, 0.9);
  buf.rect(58, 124, 8, 9, CANAL_GLOW_WARM);

  // Small distant rustic moored wooden boat at far bend
  buf.rect(206, 149, 20, 3.5, CANAL_WOOD_DARK);
  buf.rect(208, 148, 16, 1.6, CANAL_WOOD_WARM);

  // 6) Midground right-bank village house behind the lanterns
  buf.rect(326, 104, 64, 46, hexToRgb("#4d535c"));
  for (let py = 108; py < 146; py += 6) {
    buf.lineV(326, py, 390, py, hexToRgb("#343940"), 0.7);
  }
  buf.rect(334, 116, 18, 16, CANAL_WOOD_DARK);
  buf.rect(336, 118, 14, 12, hexToRgb("#707a84"));
  buf.lineV(343, 118, 343, 130, CANAL_WOOD_DARK, 0.9);
  buf.lineV(336, 124, 350, 124, CANAL_WOOD_DARK, 0.9);
  for (let dy = 0; dy <= 28; dy++) {
    const xL = 320 + (28 - dy) * 0.45;
    buf.lineV(xL, 76 + dy, 412, 76 + dy, dy % 5 === 0 ? CANAL_WOOD_DARK : CANAL_WOOD_MID, 1.1);
  }

  // 7) Canal Banks — Terraced mossy grass, stone retaining slabs & pink wildflowers
  const canalLeftEdge = (vy: number): number => {
    const t = clamp((vy - horizonY) / (VIRTUAL_H - horizonY), 0, 1);
    return lerp(180, 12, Math.pow(t, 0.85));
  };
  const canalRightEdge = (vy: number): number => {
    const t = clamp((vy - horizonY) / (VIRTUAL_H - horizonY), 0, 1);
    return lerp(208, 232, Math.pow(t, 0.92));
  };

  // Left bank mossy terraced slope + foreground slate stone ledges
  for (let y = Math.round(horizonY * buf.sy); y < h; y++) {
    const vy = (y / h) * VIRTUAL_H;
    const edge = canalLeftEdge(vy);
    for (let x = 0; x < Math.round(edge * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const nearEdge = vx > edge - 18 && vy > 192;
      const n = fbm(vx, vy, 12, 3, 401);
      if (nearEdge && (vy > 214 && vx < 96)) {
        const slab = (Math.floor(vy / 11) + Math.floor(vx / 18)) % 2;
        buf.set(x, y, slab === 0 ? CANAL_STONE_MID : CANAL_STONE_DARK);
      } else {
        const col = n > 0.65 ? CANAL_MOSS_LIGHT : n > 0.42 ? CANAL_MOSS_MID : CANAL_MOSS_DARK;
        buf.set(x, y, col);
      }
    }
    // Crisp dark damp waterline shadow edge
    buf.rect(edge - 3, vy, 4, 1.5, CANAL_STONE_DARK);
  }
  // Stepped left foreground stone landing blocks (matches reference!)
  for (let s = 0; s < 3; s++) {
    const sy = 200 + s * 14;
    const sw = 48 + s * 18;
    buf.rect(0, sy, sw, 6, CANAL_STONE_LIGHT);
    buf.rect(0, sy + 5.5, sw, 4, CANAL_STONE_MID);
    buf.rect(0, sy + 9, sw, 2.5, CANAL_STONE_DARK);
  }
  // Lush grass tufts & rose-pink wildflower bushes along left bank
  for (let i = 0; i < 42; i++) {
    const vy = 154 + hash2(i, 1, 501) * 98;
    const vx = 4 + hash2(i, 2, 503) * Math.max(8, canalLeftEdge(vy) - 8);
    buf.discV(vx, vy, 5 + hash2(i, 3, 509) * 6, 3.2, i % 3 === 0 ? CANAL_MOSS_SUN : CANAL_MOSS_MID, 0.9);
    if (i % 2 === 0 && vy < 236) {
      buf.discV(vx + 2, vy - 2, 2.1, 1.8, i % 4 === 0 ? hexToRgb("#f28cae") : hexToRgb("#d1527c"), 0.95);
      buf.set(buf.toX(vx + 1), buf.toY(vy - 3), hexToRgb("#ffe3ee"));
    }
  }

  // Right bank terraced grassy hillside + perspective flagstone walkway!
  for (let y = Math.round(horizonY * buf.sy); y < h; y++) {
    const vy = (y / h) * VIRTUAL_H;
    const edge = canalRightEdge(vy);
    for (let x = Math.round(edge * buf.sx); x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      const t = clamp((vy - horizonY) / (VIRTUAL_H - horizonY), 0, 1);
      const pathLeft = lerp(282, 222, t);
      const pathRight = lerp(338, 438, t);
      if (vy > 154 && vx >= pathLeft && vx <= pathRight) {
        // Perspective cobblestone pavers with moss mortar & sunlit sandstone mix
        const row = Math.floor(Math.pow(t, 0.72) * 14);
        const colIdx = Math.floor(((vx - pathLeft) / Math.max(1, pathRight - pathLeft)) * 7 + (row % 2) * 0.45);
        const tileHash = hash2(colIdx, row, 617);
        const rowEdge = Math.abs((Math.pow(t, 0.72) * 14) % 1);
        const colEdge = Math.abs((((vx - pathLeft) / Math.max(1, pathRight - pathLeft)) * 7 + (row % 2) * 0.45) % 1);
        if (rowEdge < 0.1 || colEdge < 0.08) {
          buf.set(x, y, tileHash > 0.45 ? CANAL_MOSS_MID : CANAL_WOOD_DARK);
        } else {
          const tileCol =
            tileHash > 0.76
              ? CANAL_STONE_WARM
              : tileHash > 0.56
                ? CANAL_MOSS_LIGHT
                : tileHash > 0.34
                  ? CANAL_STONE_LIGHT
                  : tileHash > 0.16
                    ? CANAL_STONE_MID
                    : CANAL_STONE_DARK;
          const grain = (hash2(x, y, 631) - 0.5) * 14;
          buf.set(x, y, shiftRgb(tileCol, grain));
        }
      } else {
        const n = fbm(vx, vy, 14, 3, 409);
        const col = n > 0.68 ? CANAL_MOSS_SUN : n > 0.48 ? CANAL_MOSS_LIGHT : n > 0.28 ? CANAL_MOSS_MID : CANAL_MOSS_DARK;
        buf.set(x, y, col);
      }
    }
  }

  // Right-bank lush flowering hedges & grass blades
  for (let i = 0; i < 48; i++) {
    const vy = 152 + hash2(i, 1, 521) * 90;
    const vx = 232 + hash2(i, 2, 523) * 140;
    const t = clamp((vy - horizonY) / (VIRTUAL_H - horizonY), 0, 1);
    const pathLeft = lerp(282, 222, t);
    if (vy > 188 && vx > pathLeft + 4) continue;
    buf.discV(vx, vy, 6 + hash2(i, 3, 529) * 5, 3.6, i % 3 === 0 ? CANAL_MOSS_SUN : CANAL_MOSS_LIGHT, 0.92);
    if (i % 3 === 0) {
      buf.discV(vx, vy - 2.4, 2.0, 1.7, hexToRgb("#e8759c"), 0.95);
    }
  }

  // 8) Right Foreground Timber Porch, Pillar & Iconic Glowing Square Lanterns
  // Thick shaded timber eaves stepping down across right corner
  for (let step = 0; step < 5; step++) {
    const ex = 368 + step * 18;
    const ey = 72 + step * 14;
    buf.rect(ex, ey - 10, 480 - ex, 12, step % 2 === 0 ? CANAL_WOOD_WARM : CANAL_WOOD_MID);
    buf.rect(ex, ey + 1, 480 - ex, 3, CANAL_WOOD_DARK);
  }
  // Dramatic sloped gabled roof capping right edge
  for (let dy = 0; dy <= 76; dy++) {
    const rx = 480 - dy * 1.15;
    buf.lineV(Math.max(362, rx), 8 + dy * 0.92, 480, 8 + dy * 0.92, dy % 6 === 0 ? CANAL_WOOD_DARK : CANAL_WOOD_MID, 1.4);
  }
  // Heavy wooden porch column & planter base box
  buf.rect(406, 98, 26, 128, CANAL_WOOD_DARK);
  buf.rect(410, 98, 18, 128, CANAL_WOOD_MID);
  buf.rect(412, 98, 5, 128, CANAL_WOOD_WARM);
  buf.rect(426, 174, 54, 48, CANAL_MOSS_DARK);
  for (let i = 0; i < 36; i++) {
    const bx = 420 + hash2(i, 1, 701) * 60;
    const by = 160 + hash2(i, 2, 709) * 56;
    buf.discV(bx, by, 5, 4.5, i % 3 === 0 ? CANAL_MOSS_SUN : CANAL_MOSS_LIGHT, 0.92);
  }
  // Detailed wooden porch balustrade, bench & stone step curb
  buf.rect(368, 166, 40, 32, CANAL_WOOD_MID);
  buf.rect(368, 166, 40, 4, CANAL_WOOD_WARM);
  for (let rx = 372; rx < 406; rx += 7) {
    buf.rect(rx, 152, 2.8, 16, CANAL_WOOD_DARK);
    buf.rect(rx + 0.5, 152, 1.2, 15, CANAL_WOOD_WARM);
  }
  buf.rect(366, 151, 44, 3.2, CANAL_WOOD_SUN);
  buf.rect(366, 153.5, 44, 1.6, CANAL_WOOD_DARK);
  buf.rect(364, 196, 46, 5, CANAL_STONE_MID);
  // Iconic square hanging timber lantern 1 & 2 (soft radial glow painted smoothly in frame loop!)
  const lanterns: readonly (readonly [number, number, number])[] = [
    [382, 118, 6.2],
    [397, 115, 7.2],
  ];
  for (const [lx, ly, ls] of lanterns) {
    buf.lineV(lx, ly - ls - 10, lx, ly - ls, CANAL_WOOD_DARK, 1.3);
    buf.rect(lx - ls * 0.65, ly - ls * 0.72, ls * 1.3, ls * 1.44, CANAL_WOOD_DARK);
    buf.rect(lx - ls * 0.5, ly - ls * 0.55, ls, ls * 1.1, CANAL_GLOW_AMBER);
    buf.rect(lx - ls * 0.36, ly - ls * 0.4, ls * 0.72, ls * 0.8, CANAL_GLOW_WARM);
    buf.rect(lx - ls * 0.22, ly - ls * 0.25, ls * 0.44, ls * 0.5, CANAL_GLOW_CORE);
  }

  // 9) Massive Gnarled Sakura Trunk (left bank) & Overarching Voxel Bough (right-to-left!)
  buf.taperedSplineV(
    [
      [118, 178, 8.2],
      [116, 148, 7.0],
      [122, 116, 6.0],
      [134, 82, 5.2],
      [158, 48, 4.4],
      [196, 26, 3.6],
      [246, 16, 2.8],
    ],
    { dark: CANAL_BARK_DARK, mid: CANAL_BARK_MID, light: CANAL_BARK_LIGHT },
    801,
    30,
  );
  // Sweeping foreground stepped dark voxel limb curving across upper-right from porch roof
  buf.taperedSplineV(
    [
      [412, 112, 8.6],
      [372, 84, 7.8],
      [332, 62, 7.2],
      [294, 48, 6.0],
      [252, 34, 4.5],
      [212, 22, 3.0],
    ],
    { dark: CANAL_BARK_DARK, mid: CANAL_BARK_MID, light: CANAL_BARK_LIGHT },
    811,
    32,
  );
  // Secondary dark twigs weaving into blossom curtains
  buf.lineV(316, 56, 290, 98, CANAL_BARK_DARK, 2.1);
  buf.lineV(278, 42, 248, 76, CANAL_BARK_DARK, 1.8);
  buf.lineV(134, 96, 98, 118, CANAL_BARK_DARK, 2.2);

  // 10) Dense Overarching Weeping Cherry Blossom Canopy (back layer)
  const backCurtains: readonly (readonly [number, number, number, number, number])[] = [
    [68, 48, 56, 78, 0.72],
    [116, 12, 74, 82, 0.92],
    [184, 0, 88, 58, 0.85],
    [258, 0, 96, 68, 0.45],
    [326, 0, 90, 84, 0.25],
    [388, 0, 92, 68, 0.16],
    [418, 0, 62, 88, 0.4],
  ];
  for (let i = 0; i < backCurtains.length; i++) {
    const [cx, cy, cw, cd, sb] = backCurtains[i];
    paintWeepingSakuraCurtain(buf, cx, cy, cw, cd, sb, 900 + i * 17);
  }
  // Right top-corner pink blossoms bursting behind the porch gable
  paintWeepingSakuraCurtain(buf, 426, 0, 54, 48, 0.78, 999);

  // Save crisp reflection source canvas (before filling dark canal base)
  const reflectSrc = buf.toCanvas();

  // Fill trapezoidal canal base water
  for (let y = Math.round(horizonY * buf.sy); y < h; y++) {
    const vy = (y / h) * VIRTUAL_H;
    const xL = Math.max(0, Math.floor(canalLeftEdge(vy) * buf.sx));
    const xR = Math.min(w, Math.ceil(canalRightEdge(vy) * buf.sx));
    const depth = clamp((vy - horizonY) / (VIRTUAL_H - horizonY), 0, 1);
    for (let x = xL; x < xR; x++) {
      buf.set(x, y, depth > 0.55 ? CANAL_WATER_DARK : CANAL_WATER_MID);
    }
  }

  // Softly swaying outer blossom tendrils
  const swayBuf = new PixelBuffer(w, h);
  paintWeepingSakuraCurtain(swayBuf, 108, 66, 48, 54, 0.9, 1021);
  paintWeepingSakuraCurtain(swayBuf, 206, 26, 52, 62, 0.65, 1033);
  paintWeepingSakuraCurtain(swayBuf, 268, 44, 58, 58, 0.35, 1047);
  paintWeepingSakuraCurtain(swayBuf, 342, 32, 42, 52, 0.25, 1061);

  // Scattered fallen pink petals resting permanently on stone walkway & mossy left steps
  for (let i = 0; i < 64; i++) {
    const onRight = i % 3 !== 0;
    const vx = onRight ? 236 + hash2(i, 1, 1103) * 185 : 12 + hash2(i, 2, 1109) * 86;
    const vy = onRight ? 188 + hash2(i, 3, 1117) * 78 : 196 + hash2(i, 4, 1123) * 70;
    buf.rect(vx, vy, 2.2, 1.3, i % 2 === 0 ? hexToRgb("#f5b8cd") : hexToRgb("#e47f9f"));
  }

  // 116 animated petals (66 falling from arch + 50 gliding down mirror canal!)
  const paletteHex = ["#fff0f5", "#f8c0d4", "#ec8fb0", "#d4638c"];
  const petals: CanalPetal[] = [];
  for (let i = 0; i < 116; i++) {
    const floating = i >= 66;
    petals.push({
      x: floating ? hash2(i, 1, 1201) : 65 + hash2(i, 2, 1213) * 355,
      y: floating ? hash2(i, 3, 1217) : hash2(i, 4, 1223) * 120,
      phase: hash2(i, 5, 1229),
      speed: floating ? 0.045 + hash2(i, 6, 1231) * 0.04 : 0.07 + hash2(i, 7, 1237) * 0.06,
      driftX: -22 + hash2(i, 8, 1249) * 34,
      amp: 5 + hash2(i, 9, 1259) * 11,
      size: i % 3 === 0 ? 2 : 1,
      color: paletteHex[i % paletteHex.length],
      floating,
    });
  }

  const baseCanvas = buf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `sakura-canal:${w}x${h}`, buf.data);
  }
  return {
    base: baseCanvas,
    reflectSource: reflectSrc,
    canopySway: swayBuf.toCanvas(),
    petals,
  };
}

function drawSakuraCanalFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: SakuraCanalLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const p = Math.max(1, Math.round(sx));
  const horizonY = 152;
  const horizonPx = Math.round(horizonY * sy);

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Mirror-like rippled reflection inside exact canal trapezoid (direct sub-rect blit, zero clip/save/restore)!
  if (layers.reflectSource) {
    const sliceH = Math.max(1, Math.round(sy));
    for (let y = horizonPx; y < h; y += sliceH) {
      const vy = (y / h) * VIRTUAL_H;
      const t = clamp((vy - horizonY) / (VIRTUAL_H - horizonY), 0, 1);
      const xL = Math.round(lerp(180, 12, Math.pow(t, 0.85)) * sx);
      const xR = Math.round(lerp(208, 232, Math.pow(t, 0.92)) * sx);
      const spanW = Math.max(0, xR - xL);
      if (spanW <= 0) continue;

      const srcY = clamp(horizonPx - 1 - Math.floor((y - horizonPx) * 1.32), 0, horizonPx - 1);
      const wave = Math.round(Math.sin(t * 36 - timeSec * 2.5) * (1.2 + t * 3.4) * sx);
      let srcX = xL - wave;
      let dstX = xL;
      let drawW = spanW;
      if (srcX < 0) {
        dstX -= srcX;
        drawW += srcX;
        srcX = 0;
      }
      if (srcX + drawW > w) {
        drawW = w - srcX;
      }
      if (drawW > 0) {
        ctx.globalAlpha = clamp(0.84 - t * 0.14, 0.45, 0.84);
        ctx.drawImage(layers.reflectSource, srcX, srcY, drawW, sliceH, dstX, y, drawW, sliceH);
      }
      ctx.globalAlpha = 1;

      // Subtle crimson-rose reflection richness & crisp central sun glint
      ctx.fillStyle = `rgba(92, 24, 52, ${(0.22 + t * 0.18).toFixed(2)})`;
      ctx.fillRect(xL, y, spanW, sliceH);
      const glintX = lerp(192, 146, t) + Math.sin(timeSec * 2.2 + t * 18) * (2.5 + t * 5);
      const glintW = Math.max(p, Math.round((4 + t * 14) * sx * (0.5 + 0.5 * Math.sin(t * 28 - timeSec * 3))));
      if (t < 0.72 || Math.sin(t * 42 + timeSec * 2.8) > 0.2) {
        ctx.fillStyle = `rgba(255, 248, 230, ${(0.42 - t * 0.24).toFixed(2)})`;
        ctx.fillRect(Math.round(glintX * sx - glintW * 0.5), y, glintW, sliceH);
      }
      // Warm amber lantern reflection glimmer along right bank edge
      if (t > 0.25 && Math.sin(t * 24 - timeSec * 3.2) > 0.1) {
        const lRefW = Math.round((5 + t * 9) * sx);
        ctx.fillStyle = `rgba(245, 162, 66, ${(0.26 + (1 - t) * 0.14).toFixed(2)})`;
        ctx.fillRect(xR - lRefW - Math.round(4 * sx), y, lRefW, sliceH);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Diagonal volumetric sunset light shafts beaming through arch
  ctx.save();
  ctx.fillStyle = "rgba(255, 248, 224, 0.08)";
  const swayShaft = Math.sin(timeSec * 0.35) * 4 * sx;
  for (let i = 0; i < 3; i++) {
    const bx = (158 + i * 18) * sx + swayShaft;
    ctx.beginPath();
    ctx.moveTo(bx, 18 * sy);
    ctx.lineTo(bx + 18 * sx, 18 * sy);
    ctx.lineTo(bx + 68 * sx, 165 * sy);
    ctx.lineTo(bx + 36 * sx, 165 * sy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Gently swaying foreground cherry blossom curtains
  if (layers.canopySway) {
    const swayX = Math.round(Math.sin(timeSec * 1.1) * 1.2 * sx);
    const swayY = Math.round(Math.cos(timeSec * 0.8) * 0.45 * sy);
    ctx.drawImage(layers.canopySway, swayX, swayY);
  }

  // Soft pulsing warm radial glows around porch lanterns and left chalet windows
  const lPulse = 0.16 + Math.sin(timeSec * 3.8) * 0.04;
  for (const [gx, gy, gr] of [
    [390, 117, 30],
    [382, 118, 16],
    [17, 137, 20],
    [42, 137, 18],
  ] as const) {
    ctx.fillStyle = `rgba(251, 191, 36, ${(lPulse * 0.55).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(gx * sx, gy * sy, gr * sx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(254, 240, 172, ${(lPulse * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(gx * sx, gy * sy, gr * 0.45 * sx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated falling & floating cherry blossom petals
  for (let i = 0; i < layers.petals.length; i++) {
    const pt = layers.petals[i];
    const t = (pt.phase + timeSec * pt.speed) % 1;
    ctx.fillStyle = pt.color;
    if (pt.floating) {
      const vy = lerp(horizonY + 2, VIRTUAL_H - 2, Math.pow(t, 1.35));
      const xL = lerp(182, 18, Math.pow(t, 0.85));
      const xR = lerp(206, 224, Math.pow(t, 0.92));
      const vx = lerp(xL, xR, pt.x) + Math.sin(timeSec * 1.8 + i) * 2.5;
      const pw = Math.max(p, Math.round((1 + t * 2.6) * sx));
      ctx.fillRect(Math.round(vx * sx), Math.round(vy * sy), pw, p);
    } else {
      const vx = pt.x + pt.driftX * t + Math.sin(t * Math.PI * 3.2 + i) * pt.amp;
      const vy = pt.y + t * 195;
      if (vy > VIRTUAL_H) continue;
      ctx.fillRect(Math.round(vx * sx), Math.round(vy * sy), p * pt.size, p);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 5: Koi Terrarium (Sunlit Emerald Pond, Lotus, Lantern, Boardwalk)    */
/* -------------------------------------------------------------------------- */

const KOI_WATER_DEEP = hexToRgb("#122f33");
const KOI_WATER_MID = hexToRgb("#1f5354");
const KOI_WATER_TEAL = hexToRgb("#2e8078");
const KOI_WATER_JADE = hexToRgb("#4db89e");
const KOI_WATER_MINT = hexToRgb("#8ce2c6");
const KOI_STONE_DARK = hexToRgb("#2a3a3d");
const KOI_STONE_MID = hexToRgb("#4b6360");
const KOI_STONE_LIGHT = hexToRgb("#799a8e");
const KOI_MOSS_DARK = hexToRgb("#213825");
const KOI_MOSS_MID = hexToRgb("#3c5e34");
const KOI_MOSS_LIGHT = hexToRgb("#6a8c44");
const KOI_MOSS_SUN = hexToRgb("#9fbb56");
const KOI_PLANK_DARK = hexToRgb("#5b5446");
const KOI_PLANK_MID = hexToRgb("#8c8369");
const KOI_PLANK_LIGHT = hexToRgb("#b5aa86");
const KOI_PAD_DARK = hexToRgb("#2d5139");
const KOI_PAD_MID = hexToRgb("#49764e");
const KOI_PAD_LIGHT = hexToRgb("#729c64");
const KOI_LOTUS_PINK = hexToRgb("#f28fae");
const KOI_LOTUS_PALE = hexToRgb("#fce3eb");
const KOI_IRIS = hexToRgb("#7a62d1");
const KOI_IRIS_LIGHT = hexToRgb("#ad98f2");

interface KoiPad {
  x: number;
  y: number;
  r: number;
  notch: number;
  lotus: boolean;
  frog?: "blue" | "green";
}

interface KoiTerrariumLayers {
  base: HTMLCanvasElement | null;
  pads: KoiPad[];
}

function buildKoiTerrariumLayers(w: number, h: number): KoiTerrariumLayers {
  const buf = new PixelBuffer(w, h);

  // 1) Crystal-clear pond water bathymetry with underwater boulders
  for (let y = 0; y < h; y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = 0; x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      // Deeper cool shadow on left, glowing shallow sunlit jade shelf on right
      const shelf = clamp((vx - 190) / 185 + (1 - vy / VIRTUAL_H) * 0.25, 0, 1);
      const rockNoise = fbm(vx, vy, 28, 3, 2003);
      const pebble = fbm(vx, vy, 9, 2, 2017);
      const depthT = clamp(shelf * 0.72 + rockNoise * 0.36 + (pebble - 0.5) * 0.16, 0, 1);
      const col = ditherPick(depthT, x, y, [
        KOI_WATER_DEEP,
        KOI_WATER_MID,
        KOI_WATER_TEAL,
        KOI_WATER_JADE,
        KOI_WATER_MINT,
      ]);
      buf.set(x, y, col);
    }
  }

  // Sculpted submerged river boulders & mossy ledges (right sunlit shelf + bottom left)
  const rocks: readonly (readonly [number, number, number, number, boolean])[] = [
    [328, 128, 36, 28, true],
    [376, 152, 42, 30, true],
    [352, 186, 34, 24, true],
    [418, 118, 38, 28, true],
    [442, 174, 34, 26, true],
    [306, 98, 28, 22, true],
    [118, 222, 30, 18, false],
    [66, 204, 24, 15, false],
    [164, 232, 22, 14, false],
  ];
  for (const [rx, ry, rw, rh, sunlit] of rocks) {
    buf.discV(rx + 2, ry + 3, rw, rh, sunlit ? KOI_WATER_TEAL : KOI_WATER_DEEP, 0.85);
    buf.discV(rx, ry, rw * 0.92, rh * 0.86, sunlit ? hexToRgb("#5dc6a8") : KOI_STONE_DARK, 0.78);
    buf.discV(rx - rw * 0.22, ry - rh * 0.22, rw * 0.52, rh * 0.44, sunlit ? hexToRgb("#98ebd0") : KOI_STONE_MID, 0.55);
  }
  // Clustered pebbles on right sunlit shallow terrace
  for (let i = 0; i < 42; i++) {
    const px = 290 + hash2(i, 1, 2111) * 165;
    const py = 72 + hash2(i, 2, 2113) * 135;
    const pr = 2.8 + hash2(i, 3, 2129) * 5.2;
    buf.discV(px, py, pr * 1.2, pr * 0.9, i % 3 === 0 ? hexToRgb("#a8f0d8") : hexToRgb("#6ad1b5"), 0.72);
  }

  // 2) Angled weathered wooden boardwalk bridge crossing top-right corner
  for (let plank = 0; plank < 7; plank++) {
    const ox = 382 + plank * 15;
    const oy = -10 + plank * 12;
    for (let s = 0; s <= 75; s++) {
      const px = ox + s * 1.0;
      const py = oy - s * 0.56;
      const edge = s < 3 || s > 72;
      const col = edge ? KOI_PLANK_DARK : plank % 2 === 0 ? KOI_PLANK_LIGHT : KOI_PLANK_MID;
      buf.rect(px, py, 12.5, 9.5, col);
      buf.rect(px, py + 9.2, 12.5, 2, KOI_PLANK_DARK);
    }
  }
  // Bridge dark beam shadow cast gently onto shallow water
  for (let s = 0; s < 140; s++) {
    const bx = 374 + s * 0.85;
    const by = 4 + s * 0.68;
    buf.discV(bx, by + 26, 8, 6, KOI_WATER_DEEP, 0.25);
  }

  // 3) Left mossy bank with Japanese stone lantern (Tōrō) & purple irises (curving smoothly down to bottom-left!)
  for (let y = 0; y < h; y++) {
    const vy = (y / h) * VIRTUAL_H;
    const taper = vy < 185 ? 104 - Math.pow(vy / 185, 1.25) * 64 : 40 + ((vy - 185) / 85) * 62;
    const bankW = taper + Math.sin(vy * 0.075) * 14;
    for (let x = 0; x < Math.round(bankW * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const n = fbm(vx, vy, 12, 3, 2203);
      const col = n > 0.65 ? KOI_MOSS_SUN : n > 0.45 ? KOI_MOSS_LIGHT : n > 0.25 ? KOI_MOSS_MID : KOI_MOSS_DARK;
      buf.set(x, y, col);
    }
  }
  // Weathered moss-topped stone lantern (Tōrō) at upper left
  const lx = 46;
  const ly = 56;
  buf.rect(lx - 10, ly + 22, 20, 8, KOI_STONE_DARK);
  buf.rect(lx - 6, ly + 6, 12, 16, KOI_STONE_MID);
  buf.rect(lx - 11, ly - 4, 22, 11, KOI_STONE_DARK);
  buf.rect(lx - 4, ly - 1, 8, 6, hexToRgb("#fde68a"));
  buf.rect(lx - 17, ly - 10, 34, 6, KOI_STONE_MID);
  buf.rect(lx - 13, ly - 16, 26, 6, KOI_MOSS_LIGHT);
  buf.discV(lx, ly - 19, 6, 4.5, KOI_STONE_LIGHT);

  // 4) Bottom wildflower mound & grassy island peninsula (matches terrarium-frame-0.jpg!)
  for (let i = 0; i < 68; i++) {
    const vx = 104 + hash2(i, 1, 2301) * 376;
    const vy = 224 + hash2(i, 2, 2309) * 48;
    const lift = vx > 180 && vx < 330 ? Math.sin(((vx - 180) / 150) * Math.PI) * 18 : 0;
    buf.discV(vx, vy - lift * 0.4, 8 + hash2(i, 3, 2311) * 9, 5 + hash2(i, 4, 2333) * 4, i % 3 === 0 ? KOI_MOSS_SUN : i % 2 === 0 ? KOI_MOSS_LIGHT : KOI_MOSS_MID, 0.94);
  }
  // Wild foreground greenery at bottom-left corner
  for (let i = 0; i < 24; i++) {
    const vx = hash2(i, 1, 2351) * 108;
    const vy = 224 + hash2(i, 2, 2357) * 48;
    buf.discV(vx, vy, 8, 5.5, i % 2 === 0 ? KOI_MOSS_MID : KOI_MOSS_DARK, 0.95);
  }

  // Tall swaying reeds & golden cattails tucked along pond margins
  const drawReed = (rx: number, ry: number, height: number, cattail: boolean) => {
    buf.lineV(rx, ry, rx + (hash2(rx, ry, 2401) - 0.5) * 4, ry - height, KOI_MOSS_LIGHT, 1.1);
    if (cattail) {
      buf.rect(rx - 1.2, ry - height + 1, 2.4, 6.2, hexToRgb("#8a5436"));
    }
  };
  for (let i = 0; i < 16; i++) {
    drawReed(196 + i * 6.5, 224 + (i % 3) * 3, 18 + (i % 4) * 5, i % 3 === 0);
    if (i < 9) drawReed(88 + i * 8, 128 + (i % 3) * 6, 16 + (i % 3) * 4, i % 2 === 0);
  }

  // Delicate purple irises, white daisies & coral poppies
  const paintFlower = (fx: number, fy: number, kind: number) => {
    if (kind === 0) {
      buf.discV(fx, fy, 2.8, 2.5, hexToRgb("#ffffff"));
      buf.set(buf.toX(fx), buf.toY(fy), hexToRgb("#fbbf24"));
    } else if (kind === 1) {
      buf.discV(fx, fy, 2.6, 2.4, hexToRgb("#f26d7d"));
      buf.set(buf.toX(fx), buf.toY(fy), hexToRgb("#fde68a"));
    } else {
      buf.discV(fx, fy, 2.4, 3.0, KOI_IRIS);
      buf.set(buf.toX(fx), buf.toY(fy - 1), KOI_IRIS_LIGHT);
      buf.set(buf.toX(fx), buf.toY(fy + 1), hexToRgb("#fde047"));
    }
  };
  for (let i = 0; i < 56; i++) {
    const onLeft = i < 14;
    const fx = onLeft ? 8 + hash2(i, 1, 2503) * 76 : 126 + hash2(i, 2, 2521) * 336;
    const fy = onLeft ? 74 + hash2(i, 3, 2531) * 74 : 216 + hash2(i, 4, 2539) * 46;
    paintFlower(fx, fy, i % 3);
  }

  const pads: KoiPad[] = [
    { x: 138, y: 122, r: 12.5, notch: 0.4, lotus: true },
    { x: 158, y: 146, r: 10.5, notch: 2.1, lotus: false, frog: "blue" },
    { x: 126, y: 162, r: 13, notch: -0.6, lotus: true },
    { x: 168, y: 184, r: 11.5, notch: 1.4, lotus: false, frog: "green" },
    { x: 196, y: 154, r: 9.2, notch: 3.1, lotus: false },
    { x: 224, y: 126, r: 13.5, notch: 0.9, lotus: false },
    { x: 326, y: 24, r: 11.5, notch: 2.4, lotus: false },
    { x: 348, y: 38, r: 9.2, notch: -0.3, lotus: false },
  ];

  const baseCanvas = buf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `koi-terrarium:${w}x${h}`, buf.data);
  }
  return { base: baseCanvas, pads };
}

function drawKoiTerrariumFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KoiTerrariumLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const p = Math.max(1, Math.round(sx));

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Animated swimming caustic water network across sunlit jade right basin
  ctx.fillStyle = "rgba(182, 255, 232, 0.24)";
  for (let i = 0; i < 18; i++) {
    const cx = 250 + ((i * 29 + timeSec * 12) % 210);
    const cy = 54 + ((i * 37) % 162) + Math.sin(timeSec * 1.4 + i) * 7;
    const rx = (11 + Math.sin(timeSec * 2.1 + i * 1.7) * 4) * sx;
    const ry = (5 + Math.cos(timeSec * 1.9 + i * 1.3) * 2) * sy;
    ctx.strokeStyle = "rgba(196, 255, 236, 0.22)";
    ctx.lineWidth = Math.max(1, p);
    ctx.beginPath();
    ctx.ellipse(cx * sx, cy * sy, Math.max(2, rx), Math.max(1, ry), 0.25, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Deep shadowy carp swimming slowly near upper-left basin
  const carpX = 192 + Math.sin(timeSec * 0.28) * 18;
  const carpY = 44 + Math.cos(timeSec * 0.21) * 10;
  ctx.fillStyle = "rgba(130, 165, 160, 0.34)";
  ctx.fillRect(Math.round((carpX - 10) * sx), Math.round((carpY - 4) * sy), Math.round(20 * sx), Math.round(8 * sy));
  ctx.fillRect(Math.round((carpX - 15) * sx), Math.round((carpY - 6) * sy), Math.round(5 * sx), Math.round(12 * sy));

  // School of nimble tiny silver Medaka minnows darting across right shallows
  for (let i = 0; i < 5; i++) {
    const ang = timeSec * 0.9 + i * 0.55;
    const mx = 382 + Math.sin(ang) * 16 + i * 4;
    const my = 114 + Math.cos(ang * 0.7) * 14 + i * 6;
    ctx.fillStyle = i % 2 === 0 ? "#f0fdfa" : "#ccfbf1";
    ctx.fillRect(Math.round(mx * sx), Math.round(my * sy), Math.round(4 * sx), Math.max(p, Math.round(1.6 * sy)));
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillRect(Math.round((mx - 2) * sx), Math.round(my * sy), p, p);
  }

  // Smooth warm radial stone lantern glow
  ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
  ctx.beginPath();
  ctx.arc(46 * sx, 58 * sy, 22 * sx, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(254, 240, 172, 0.22)";
  ctx.beginPath();
  ctx.arc(46 * sx, 58 * sy, 10 * sx, 0, Math.PI * 2);
  ctx.fill();

  // Articulated Koi helper (rounded sleek orange-gold Kohaku & pearl-white Platinum Koi!)
  const drawKoi = (phase: number, speed: number, rx: number, ry: number, cx: number, cy: number, bodyCol: string, patchCol: string, finCol: string) => {
    const t = timeSec * speed + phase;
    const x = cx + Math.cos(t) * rx;
    const y = cy + Math.sin(t * 2) * ry * 0.55;
    const dx = -Math.sin(t) * rx;
    const dy = Math.cos(t * 2) * ry * 1.1;
    const ang = Math.atan2(dy, dx);
    const wag = Math.sin(timeSec * 8 + phase) * 0.28;

    ctx.save();
    ctx.translate(x * sx, y * sy);
    ctx.rotate(ang);
    // Soft underwater drop shadow
    ctx.fillStyle = "rgba(8, 28, 30, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 4 * sy, 12 * sx, 4.5 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    // Flowing translucent pectoral fins
    ctx.fillStyle = finCol;
    ctx.beginPath();
    ctx.ellipse(2 * sx, -5.5 * sy, 4 * sx, 2.2 * sy, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2 * sx, 5.5 * sy, 4 * sx, 2.2 * sy, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Animated wagging forked tail fin
    ctx.save();
    ctx.translate(-9.5 * sx, 0);
    ctx.rotate(wag);
    ctx.fillStyle = finCol;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-8 * sx, -5 * sy);
    ctx.lineTo(-5 * sx, 0);
    ctx.lineTo(-8 * sx, 5 * sy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Main sleek tapered Koi body
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10.5 * sx, 4.2 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    // Calico dorsal marking spot
    ctx.fillStyle = patchCol;
    ctx.beginPath();
    ctx.ellipse(2 * sx, 0, 4.2 * sx, 2.5 * sy, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-4.5 * sx, -0.5 * sy, 2.5 * sx, 1.8 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bright eyes
    ctx.fillStyle = "#111827";
    ctx.fillRect(7.5 * sx, -2 * sy, p, p);
    ctx.fillRect(7.5 * sx, 1.5 * sy, p, p);
    ctx.restore();
  };
  drawKoi(0.2, 0.42, 46, 26, 294, 158, "#f97316", "#fff7ed", "rgba(255, 224, 188, 0.85)");
  drawKoi(3.4, 0.38, 42, 24, 342, 166, "#f8fafc", "#e11d48", "rgba(226, 244, 240, 0.85)");

  // Periodic expanding frog jump ripple ring!
  const ripT = (timeSec * 0.48) % 1;
  const rRad = (6 + ripT * 32) * sx;
  ctx.strokeStyle = `rgba(218, 255, 246, ${(0.65 * (1 - ripT)).toFixed(2)})`;
  ctx.lineWidth = Math.max(1, p);
  ctx.beginPath();
  ctx.ellipse(212 * sx, 162 * sy, rRad, rRad * 0.72, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Lily pads, lotus blossoms & frogs
  for (let i = 0; i < layers.pads.length; i++) {
    const pad = layers.pads[i];
    const bob = Math.sin(timeSec * 1.3 + i * 1.1) * 0.9;
    const px = pad.x * sx;
    const py = (pad.y + bob) * sy;
    ctx.fillStyle = "rgba(10, 28, 30, 0.36)";
    ctx.beginPath();
    ctx.ellipse(px + 2 * sx, py + 3 * sy, pad.r * sx, pad.r * 0.8 * sy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgb(${KOI_PAD_DARK[0]},${KOI_PAD_DARK[1]},${KOI_PAD_DARK[2]})`;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, pad.r * sx, pad.notch + 0.3, pad.notch + Math.PI * 2 - 0.12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgb(${KOI_PAD_MID[0]},${KOI_PAD_MID[1]},${KOI_PAD_MID[2]})`;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, pad.r * 0.85 * sx, pad.notch + 0.3, pad.notch + Math.PI * 2 - 0.12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgb(${KOI_PAD_LIGHT[0]},${KOI_PAD_LIGHT[1]},${KOI_PAD_LIGHT[2]})`;
    ctx.fillRect(px - 2 * sx, py - 2 * sy, 2 * sx, 2 * sy);

    if (pad.lotus) {
      ctx.fillStyle = `rgb(${KOI_LOTUS_PINK[0]},${KOI_LOTUS_PINK[1]},${KOI_LOTUS_PINK[2]})`;
      ctx.fillRect(px - 5 * sx, py - 3 * sy, 10 * sx, 6 * sy);
      ctx.fillStyle = `rgb(${KOI_LOTUS_PALE[0]},${KOI_LOTUS_PALE[1]},${KOI_LOTUS_PALE[2]})`;
      ctx.fillRect(px - 3 * sx, py - 5 * sy, 6 * sx, 5 * sy);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(px - p, py - 2 * sy, 2 * p, 2 * p);
    }

    if (pad.frog) {
      const fCol = pad.frog === "blue" ? "#3b8ea5" : "#5e9e4a";
      const hop = pad.frog === "green" && ripT < 0.15 ? -Math.sin((ripT / 0.15) * Math.PI) * 5 * sy : 0;
      ctx.fillStyle = fCol;
      ctx.fillRect(px - 3 * sx, py - 3 * sy + hop, 6 * sx, 5 * sy);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(px - 2 * sx, py - 4 * sy + hop, p, p);
      ctx.fillRect(px + p, py - 4 * sy + hop, p, p);
    }
  }

  // Diagonal volumetric sunbeams pouring from top-left across clear pond water
  ctx.save();
  ctx.fillStyle = "rgba(255, 252, 224, 0.085)";
  const drift = Math.sin(timeSec * 0.4) * 5 * sx;
  ctx.beginPath();
  ctx.moveTo(145 * sx + drift, 0);
  ctx.lineTo(205 * sx + drift, 0);
  ctx.lineTo(355 * sx + drift, h);
  ctx.lineTo(265 * sx + drift, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Twinkling `+` diamond water sparkles
  const sparkles: readonly (readonly [number, number])[] = [
    [224, 144],
    [322, 142],
    [258, 128],
    [358, 184],
  ];
  for (let i = 0; i < sparkles.length; i++) {
    const [kx, ky] = sparkles[i];
    const pulse = (Math.sin(timeSec * 4.2 + i * 1.9) + 1) * 0.5;
    if (pulse < 0.48) continue;
    ctx.fillStyle = `rgba(255, 255, 240, ${clamp(pulse, 0, 1).toFixed(2)})`;
    const ix = Math.round(kx * sx);
    const iy = Math.round(ky * sy);
    ctx.fillRect(ix, iy, p, p);
    ctx.fillRect(ix - p, iy, p, p);
    ctx.fillRect(ix + p, iy, p, p);
    ctx.fillRect(ix, iy - p, p, p);
    ctx.fillRect(ix, iy + p, p, p);
  }

  // Fluttering golden-yellow butterfly over left irises
  const bX = 76 + Math.sin(timeSec * 1.4) * 32;
  const bY = 92 + Math.cos(timeSec * 2.1) * 18;
  const flap = Math.sin(timeSec * 14) > 0 ? 1 : 0;
  ctx.fillStyle = "#fde047";
  ctx.fillRect(Math.round(bX * sx), Math.round(bY * sy), p * (flap ? 3 : 2), p * 2);
}

/* -------------------------------------------------------------------------- */
/* Scene 6: Autumn Bridge (Kyoto Vermilion Taiko-bashi & Crimson Maples)      */
/* -------------------------------------------------------------------------- */

const AUTUMN_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#b4645f"),
  hexToRgb("#d9835e"),
  hexToRgb("#f1b370"),
  hexToRgb("#fce0a2"),
  hexToRgb("#fff4d6"),
];
const AUTUMN_MAPLE_SHADES: readonly RGB[] = [
  hexToRgb("#fde06b"),
  hexToRgb("#f4ad36"),
  hexToRgb("#ee7a2d"),
  hexToRgb("#df4b2a"),
  hexToRgb("#b82927"),
  hexToRgb("#751a1f"),
];
const AUTUMN_LACQUER_DARK = hexToRgb("#6e1819");
const AUTUMN_LACQUER_MID = hexToRgb("#b52822");
const AUTUMN_LACQUER_BRIGHT = hexToRgb("#e34634");
const AUTUMN_GOLD = hexToRgb("#f4be4f");

interface AutumnLeaf {
  x: number;
  y: number;
  phase: number;
  speed: number;
  amp: number;
  color: string;
}

interface AutumnBridgeLayers {
  base: HTMLCanvasElement | null;
  reflectSource: HTMLCanvasElement | null;
  leaves: AutumnLeaf[];
}

function paintMapleCrown(
  buf: PixelBuffer,
  vcx: number,
  vcy: number,
  vrx: number,
  vry: number,
  seed: number,
): void {
  const puffs = Math.max(16, Math.round(vrx * 1.4));
  for (let i = 0; i < puffs; i++) {
    const ang = hash2(i, seed, 3109) * Math.PI * 2;
    const dist = Math.sqrt(hash2(i, seed, 3119));
    const px = vcx + Math.cos(ang) * vrx * dist;
    const py = vcy + Math.sin(ang) * vry * dist;
    const pr = 3.2 + hash2(i, seed, 3121) * (Math.min(vrx, vry) * 0.34);
    const shadeT = clamp(0.45 + ((py - vcy) / Math.max(1, vry)) * 0.48 + (hash2(i, seed, 3137) - 0.5) * 0.34, 0, 1);

    const cx = px * buf.sx;
    const cy = py * buf.sy;
    const rx = Math.max(0.8, pr * 1.15 * buf.sx);
    const ry = Math.max(0.8, pr * 0.9 * buf.sy);
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(buf.h - 1, Math.ceil(cy + ry)); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(buf.w - 1, Math.ceil(cx + rx)); x++) {
        const dx = (x - cx) / rx;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const fade = d2 > 0.45 ? (1 - d2) / 0.55 : 1;
        if (fade > bayerAt(x, y)) {
          buf.set(x, y, ditherPick(shadeT + dy * 0.14, x, y, AUTUMN_MAPLE_SHADES));
        }
      }
    }
  }
}

function buildAutumnBridgeLayers(w: number, h: number): AutumnBridgeLayers {
  const buf = new PixelBuffer(w, h);
  const waterY = 198;

  // 1) Golden-hour autumn sky
  for (let y = 0; y < Math.ceil(waterY * buf.sy); y++) {
    const t = clamp(y / Math.max(1, waterY * buf.sy), 0, 1);
    for (let x = 0; x < w; x++) {
      buf.set(x, y, ditherPick(t, x, y, AUTUMN_SKY_STOPS));
    }
  }

  // Soft low autumn sun mist behind bridge arch
  buf.discV(240, 146, 86, 52, hexToRgb("#fff5d8"), 0.35);

  // 2) Distant misty amber-mauve rolling hills
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const hFar = 148 - Math.sin(vx * 0.015 + 0.5) * 24 - Math.cos(vx * 0.032) * 8;
    const hNear = 172 - Math.sin(vx * 0.02 + 2.1) * 18 - Math.cos(vx * 0.04) * 6;
    for (let y = Math.round(hFar * buf.sy); y < Math.round(waterY * buf.sy); y++) {
      buf.set(x, y, hexToRgb("#9c5856"));
    }
    for (let y = Math.round(hNear * buf.sy); y < Math.round(waterY * buf.sy); y++) {
      buf.set(x, y, hexToRgb("#6e3632"));
    }
  }

  // 3) Rocky mossy river banks & autumn foliage slopes
  for (let y = Math.round(176 * buf.sy); y < Math.round(waterY * buf.sy); y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = 0; x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      if (vx < 138 || vx > 342) {
        const slope = vy > 186 ? hexToRgb("#3a2a24") : hexToRgb("#543d2d");
        buf.set(x, y, slope);
      }
    }
  }

  // 4) Iconic Kyoto Vermilion Arched Wooden Bridge (Taiko-bashi)
  const brStart = 114;
  const brEnd = 366;
  const bridgeArchY = (vx: number): number => {
    const t = clamp((vx - brStart) / (brEnd - brStart), 0, 1);
    return 194 - Math.sin(t * Math.PI) * 34;
  };
  for (let s = 0; s <= 280; s++) {
    const vx = lerp(brStart, brEnd, s / 280);
    const yt = bridgeArchY(vx);
    // Double vermilion curved handrails
    buf.rect(vx, yt - 13, 1.5, 2.2, AUTUMN_LACQUER_BRIGHT);
    buf.rect(vx, yt - 7.5, 1.5, 1.8, AUTUMN_LACQUER_MID);
    // Curved arch deck & shadow ribs
    buf.rect(vx, yt, 1.5, 3.2, AUTUMN_LACQUER_MID);
    buf.rect(vx, yt + 3, 1.5, 3.8, AUTUMN_LACQUER_DARK);
    if (s % 14 === 0) {
      buf.rect(vx, yt + 6.5, 2.2, 3.2, AUTUMN_GOLD);
    }
  }
  // Ornate bridge posts capped with golden giboshi finials
  for (let i = 0; i <= 8; i++) {
    const vx = lerp(brStart + 4, brEnd - 4, i / 8);
    const yt = bridgeArchY(vx);
    buf.rect(vx - 1.5, yt - 15.5, 3, 16, AUTUMN_LACQUER_DARK);
    buf.rect(vx - 1, yt - 15.5, 2, 16, AUTUMN_LACQUER_MID);
    buf.discV(vx, yt - 16.5, 1.8, 1.6, AUTUMN_GOLD);
  }

  // 5) Twin gnarled maple trunks & explosive crimson/amber canopies framing left & right
  const trunkPal = { dark: hexToRgb("#241918"), mid: hexToRgb("#3d2a26"), light: hexToRgb("#5b3f36") };
  buf.taperedSplineV(
    [
      [42, 206, 7.2],
      [48, 170, 5.4],
      [62, 134, 4.2],
      [96, 102, 2.8],
      [148, 76, 1.6],
    ],
    trunkPal,
    3201,
    24,
  );
  buf.taperedSplineV(
    [
      [438, 206, 7.2],
      [428, 168, 5.2],
      [408, 128, 4.0],
      [372, 94, 2.6],
      [324, 72, 1.5],
    ],
    trunkPal,
    3209,
    24,
  );
  const crowns: readonly (readonly [number, number, number, number])[] = [
    [34, 122, 46, 36],
    [88, 92, 52, 36],
    [146, 68, 48, 30],
    [62, 46, 56, 32],
    [194, 38, 44, 24],
    [446, 118, 48, 36],
    [392, 86, 52, 34],
    [332, 66, 46, 28],
    [418, 42, 58, 32],
    [296, 36, 40, 22],
  ];
  for (let i = 0; i < crowns.length; i++) {
    const [cx, cy, rx, ry] = crowns[i];
    paintMapleCrown(buf, cx, cy, rx, ry, 3300 + i * 11);
  }

  // 6) Glowing Japanese stone lantern (Tōrō) beside left bridgehead (soft radial glow painted dynamically!)
  const tx = 88;
  const ty = 188;
  buf.rect(tx - 4, ty, 8, 10, hexToRgb("#474240"));
  buf.rect(tx - 5, ty - 8, 10, 8, hexToRgb("#322d2c"));
  buf.rect(tx - 2.4, ty - 6, 4.8, 4.8, hexToRgb("#fef08a"));
  buf.rect(tx - 7, ty - 11, 14, 3.2, hexToRgb("#5d5652"));
  buf.discV(tx, ty - 12.5, 2.5, 2.0, hexToRgb("#6e6660"));

  const reflectSrc = buf.toCanvas();

  // Fill stream water base
  for (let y = Math.round(waterY * buf.sy); y < h; y++) {
    const depth = (y - waterY * buf.sy) / Math.max(1, h - waterY * buf.sy);
    for (let x = 0; x < w; x++) {
      buf.set(x, y, lerpRgb(hexToRgb("#3d2a2e"), hexToRgb("#1e161d"), depth));
    }
  }

  const leafColors = ["#fde06b", "#f4ad36", "#ee7a2d", "#df4b2a", "#b82927"];
  const leaves: AutumnLeaf[] = [];
  for (let i = 0; i < 72; i++) {
    leaves.push({
      x: hash2(i, 1, 3407) * VIRTUAL_W,
      y: hash2(i, 2, 3413) * VIRTUAL_H,
      phase: hash2(i, 3, 3433),
      speed: 0.055 + hash2(i, 4, 3449) * 0.055,
      amp: 6 + hash2(i, 5, 3457) * 14,
      color: leafColors[i % leafColors.length],
    });
  }

  const baseCanvas = buf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `autumn-bridge:${w}x${h}`, buf.data);
  }
  return { base: baseCanvas, reflectSource: reflectSrc, leaves };
}

function drawAutumnBridgeFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: AutumnBridgeLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const p = Math.max(1, Math.round(sx));
  const waterPx = Math.round(198 * sy);

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Rippled mirror reflection of vermilion bridge & crimson maple canopy
  if (layers.reflectSource) {
    const sliceH = Math.max(1, Math.round(sy));
    for (let y = waterPx; y < h; y += sliceH) {
      const t = (y - waterPx) / Math.max(1, h - waterPx);
      const srcY = clamp(waterPx - 1 - Math.floor((y - waterPx) * 1.45), 0, waterPx - 1);
      const shift = Math.round(Math.sin(t * 28 - timeSec * 2.2) * (1.2 + t * 3.2) * sx);
      ctx.globalAlpha = clamp(0.76 - t * 0.28, 0.26, 0.76);
      ctx.drawImage(layers.reflectSource, 0, srcY, w, sliceH, shift, y, w, sliceH);
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(32, 18, 22, ${(0.22 + t * 0.24).toFixed(2)})`;
      ctx.fillRect(0, y, w, sliceH);
    }
    ctx.globalAlpha = 1;
  }

  // Soft warm radial lantern halo & shimmering reflection trail beneath left stone lantern
  const pulseL = 0.2 + Math.sin(timeSec * 3.1) * 0.04;
  ctx.fillStyle = `rgba(251, 191, 36, ${(pulseL * 0.6).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(88 * sx, 184 * sy, 24 * sx, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(254, 240, 172, ${(pulseL * 0.95).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(88 * sx, 184 * sy, 10 * sx, 0, Math.PI * 2);
  ctx.fill();
  for (let row = 0; row < 8; row++) {
    const ry = waterPx + Math.round((3 + row * 4.5) * sy);
    if (ry >= h) break;
    const wave = Math.sin(timeSec * 2.6 + row) * 2.8;
    const rw = Math.max(p, Math.round((12 - row * 1.1) * sx));
    ctx.fillStyle = `rgba(253, 210, 108, ${(0.36 - row * 0.036).toFixed(2)})`;
    ctx.fillRect(Math.round((88 + wave) * sx - rw * 0.5), ry, rw, Math.max(1, Math.round(sy)));
  }

  // Rotating crimson & amber falling maple leaves
  for (let i = 0; i < layers.leaves.length; i++) {
    const lf = layers.leaves[i];
    const t = (lf.phase + timeSec * lf.speed) % 1;
    const vx = (lf.x + t * 48 + Math.sin(t * Math.PI * 3.4 + i) * lf.amp) % VIRTUAL_W;
    const vy = (lf.y + t * 195) % VIRTUAL_H;
    const rot = Math.floor(timeSec * 4 + i) & 1;
    ctx.fillStyle = lf.color;
    ctx.fillRect(Math.round(vx * sx), Math.round(vy * sy), p * (rot ? 2 : 1), p * (rot ? 1 : 2));
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 7: Alpine Aurora (Emerald-Violet Ribbons, Snow Peaks & Fjord Cabins) */
/* -------------------------------------------------------------------------- */

const AURORA_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#040916"),
  hexToRgb("#09162d"),
  hexToRgb("#102544"),
  hexToRgb("#173459"),
];

interface AuroraStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  big: boolean;
}

interface AlpineAuroraLayers {
  base: HTMLCanvasElement | null;
  terrain: HTMLCanvasElement | null;
  stars: AuroraStar[];
  ribbonStrips: readonly (HTMLCanvasElement | null)[];
  fjordStrips: readonly (HTMLCanvasElement | null)[];
}

function bakeVerticalGradientStrip(
  height: number,
  stops: readonly (readonly [number, string])[],
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = height;
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = c.getContext("2d");
  } catch {
    return null;
  }
  if (!ctx || typeof ctx.createLinearGradient !== "function") return null;
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1, height);
  return c;
}

function drawAuroraCabin(buf: PixelBuffer, cx: number, baseY: number, scale: number): void {
  const w = 22 * scale;
  const h = 12 * scale;
  // Dark timber cabin body
  buf.rect(cx - w * 0.5, baseY - h, w, h, hexToRgb("#261d1c"));
  // Steep snow-blanketed Nordic gable roof
  for (let dy = 0; dy <= 9 * scale; dy++) {
    const hw = w * 0.68 * (dy / (9 * scale)) + 2 * scale;
    const col = dy < 3.8 * scale ? hexToRgb("#e8f4fc") : hexToRgb("#b8d4e8");
    buf.lineV(cx - hw, baseY - h - 9 * scale + dy, cx + hw, baseY - h - 9 * scale + dy, col, 1.3);
  }
  // Chimney
  buf.rect(cx + w * 0.22, baseY - h - 11 * scale, 3 * scale, 7 * scale, hexToRgb("#394657"));
  // Warm amber glowing windows (soft radial glow painted dynamically in frame loop)
  buf.rect(cx - w * 0.3, baseY - h * 0.68, 5 * scale, 4.5 * scale, hexToRgb("#fbbf24"));
  buf.rect(cx - w * 0.22, baseY - h * 0.58, 3.2 * scale, 2.8 * scale, hexToRgb("#fff6cc"));
  buf.rect(cx + w * 0.08, baseY - h * 0.68, 5 * scale, 4.5 * scale, hexToRgb("#fbbf24"));
  buf.rect(cx + w * 0.14, baseY - h * 0.58, 3.2 * scale, 2.8 * scale, hexToRgb("#fff6cc"));
}

function drawSnowPine(buf: PixelBuffer, x: number, baseY: number, height: number): void {
  const tiers = Math.max(3, Math.round(height / 7));
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const y = baseY - t * (height - 4);
    const hw = (1 - t * 0.72) * height * 0.24;
    for (let dy = 0; dy < 7; dy++) {
      const span = hw * (0.2 + (dy / 7) * 0.8);
      buf.lineV(x - span, y - 7 + dy, x + span, y - 7 + dy, dy < 2 ? hexToRgb("#c6e4f2") : hexToRgb("#122b32"), 1.1);
    }
  }
}

function buildAlpineAuroraLayers(w: number, h: number): AlpineAuroraLayers {
  const skyBuf = new PixelBuffer(w, h);
  const waterY = 204;

  for (let y = 0; y < h; y++) {
    const t = clamp(y / Math.max(1, waterY * skyBuf.sy), 0, 1);
    for (let x = 0; x < w; x++) {
      skyBuf.set(x, y, ditherPick(t, x, y, AURORA_SKY_STOPS));
    }
  }

  // Terrain canvas with crisp jagged triangular Alpine peaks (faceted lit left / indigo right slopes!)
  const terBuf = new PixelBuffer(w, h);
  const paintJaggedRange = (
    peaks: readonly (readonly [number, number, number])[],
    snowLeft: RGB,
    snowRight: RGB,
    rockLeft: RGB,
    rockRight: RGB,
    snowLineRatio: number,
  ) => {
    for (let x = 0; x < w; x++) {
      const vx = (x / w) * VIRTUAL_W;
      let bestY = waterY;
      let isLitFace = true;
      let bestApex = 0;
      for (const [px, topY, halfW] of peaks) {
        const dx = vx - px;
        if (Math.abs(dx) <= halfW) {
          const jag = (Math.sin(vx * 0.19 + px) * 3.5 + Math.cos(vx * 0.43) * 1.6) * (1 - Math.abs(dx) / halfW);
          const py = topY + Math.abs(dx) * ((waterY - topY) / halfW) + jag;
          if (py < bestY) {
            bestY = py;
            isLitFace = dx < 0;
            bestApex = topY;
          }
        }
      }
      const startY = Math.max(0, Math.round(bestY * terBuf.sy));
      const heightSpan = Math.max(12, waterY - bestApex);
      for (let y = startY; y < Math.round(waterY * terBuf.sy); y++) {
        const vy = (y / h) * VIRTUAL_H;
        const snowDist = (vy - bestY) / heightSpan;
        const gullyNoise = (fbm(vx, vy, 9, 2, 4201) - 0.5) * 0.16;
        const isSnow = snowDist + gullyNoise < snowLineRatio;
        terBuf.set(x, y, isSnow ? (isLitFace ? snowLeft : snowRight) : (isLitFace ? rockLeft : rockRight));
      }
    }
  };
  paintJaggedRange(
    [
      [56, 108, 120],
      [148, 92, 112],
      [256, 116, 102],
      [352, 82, 126],
      [446, 104, 118],
    ],
    hexToRgb("#d6f0fa"),
    hexToRgb("#5d84a6"),
    hexToRgb("#29476b"),
    hexToRgb("#14243d"),
    0.26,
  );
  paintJaggedRange(
    [
      [108, 146, 88],
      [212, 152, 74],
      [304, 148, 84],
      [408, 142, 92],
    ],
    hexToRgb("#9dc9e0"),
    hexToRgb("#3c5d7f"),
    hexToRgb("#1d324f"),
    hexToRgb("#0e1a30"),
    0.22,
  );

  // Snowy fjord shore embankments
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    if (vx < 138 || vx > 332) {
      const bankTop = vx < 138 ? 196 - (138 - vx) * 0.14 : 196 - (vx - 332) * 0.12;
      for (let y = Math.round(bankTop * terBuf.sy); y < Math.round(waterY * terBuf.sy); y++) {
        terBuf.set(x, y, y < Math.round((bankTop + 4) * terBuf.sy) ? hexToRgb("#d6edf8") : hexToRgb("#253a54"));
      }
    }
  }

  // Frosted pine groves & cozy Nordic cabins on both banks
  for (let i = 0; i < 10; i++) {
    drawSnowPine(terBuf, 12 + i * 13, 198, 22 + (i % 3) * 10);
    drawSnowPine(terBuf, 344 + i * 14, 198, 24 + ((i + 1) % 3) * 11);
  }
  drawAuroraCabin(terBuf, 88, 195, 1.0);
  drawAuroraCabin(terBuf, 388, 195, 1.25);

  const stars: AuroraStar[] = [];
  for (let i = 0; i < 92; i++) {
    stars.push({
      x: 6 + hash2(i, 1, 4111) * (VIRTUAL_W - 12),
      y: 6 + hash2(i, 2, 4127) * 124,
      phase: hash2(i, 3, 4133) * Math.PI * 2,
      speed: 1.4 + hash2(i, 4, 4139) * 3.0,
      big: i % 9 === 0,
    });
  }

  const ribbonStrips: readonly (HTMLCanvasElement | null)[] = [
    bakeVerticalGradientStrip(128, [
      [0, "rgba(139, 92, 246, 0)"],
      [0.35, "rgba(167, 139, 250, 0.30)"],
      [0.75, "rgba(34, 211, 238, 0.38)"],
      [1, "rgba(46, 242, 164, 0.08)"],
    ]),
    bakeVerticalGradientStrip(128, [
      [0, "rgba(192, 132, 252, 0)"],
      [0.42, "rgba(46, 242, 164, 0.34)"],
      [0.84, "rgba(167, 243, 208, 0.46)"],
      [1, "rgba(16, 185, 129, 0)"],
    ]),
    bakeVerticalGradientStrip(128, [
      [0, "rgba(125, 211, 252, 0)"],
      [0.5, "rgba(34, 211, 238, 0.25)"],
      [1, "rgba(52, 211, 153, 0)"],
    ]),
  ];
  const fjordStrips: (HTMLCanvasElement | null)[] = [];
  for (let i = 0; i < 16; i++) {
    const hueBoost = i / 15;
    fjordStrips.push(
      bakeVerticalGradientStrip(64, [
        [0, `rgba(${Math.round(34 + hueBoost * 80)}, ${Math.round(211 - hueBoost * 45)}, ${Math.round(188 + hueBoost * 58)}, 0.32)`],
        [0.55, "rgba(22, 110, 130, 0.14)"],
        [1, "rgba(7, 19, 38, 0)"],
      ]),
    );
  }
  const baseCanvas = skyBuf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `alpine-aurora:${w}x${h}`, skyBuf.data);
  }
  return { base: baseCanvas, terrain: terBuf.toCanvas(), stars, ribbonStrips, fjordStrips };
}

function drawAlpineAuroraFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: AlpineAuroraLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const p = Math.max(1, Math.round(sx));
  const waterPx = Math.round(204 * sy);

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Twinkling stars
  for (let i = 0; i < layers.stars.length; i++) {
    const s = layers.stars[i];
    const pulse = (Math.sin(timeSec * s.speed + s.phase) + 1) * 0.5;
    if (pulse < 0.25) continue;
    const ix = Math.round(s.x * sx);
    const iy = Math.round(s.y * sy);
    ctx.fillStyle = pulse > 0.78 ? "#e0f2fe" : "#94a3b8";
    ctx.fillRect(ix, iy, p, p);
    if (s.big && pulse > 0.7) {
      ctx.fillRect(ix - p, iy, p, p);
      ctx.fillRect(ix + p, iy, p, p);
      ctx.fillRect(ix, iy - p, p, p);
      ctx.fillRect(ix, iy + p, p, p);
    }
  }

  // Dancing multi-ribbon Aurora Borealis (pre-baked gradient strips — zero per-frame gradient allocations!)
  const bandStep = Math.max(2, Math.round(3 * sx));
  for (let ribbon = 0; ribbon < 3; ribbon++) {
    const baseY = 58 + ribbon * 20;
    const strip = layers.ribbonStrips[ribbon];
    for (let x = 0; x < w; x += bandStep) {
      const vx = x / sx;
      const wave =
        Math.sin(vx * 0.015 + timeSec * (0.45 + ribbon * 0.14) + ribbon * 2.1) * 18 +
        Math.cos(vx * 0.031 - timeSec * 0.35 + ribbon) * 8;
      const cy = (baseY + wave) * sy;
      const heightPx = (24 + Math.sin(vx * 0.02 + timeSec * 0.8 + ribbon) * 10) * sy;
      if (strip) {
        ctx.drawImage(strip, 0, 0, 1, 128, x, cy - heightPx, bandStep, heightPx * 1.45);
      }
    }
  }

  // Snow-capped Alpine mountains, frosted pines & glowing Nordic cabins
  if (layers.terrain) {
    ctx.drawImage(layers.terrain, 0, 0);
  }

  // Soft radial warm glow around both Nordic cabin windows
  for (const [cx, cy, cr] of [
    [88, 189, 22],
    [388, 188, 28],
  ] as const) {
    ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
    ctx.beginPath();
    ctx.arc(cx * sx, cy * sy, cr * sx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(254, 240, 172, 0.22)";
    ctx.beginPath();
    ctx.arc(cx * sx, cy * sy, cr * 0.48 * sx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Icy fjord mirror bay softly reflecting dancing emerald-violet aurora ribbons & golden cabin trails
  ctx.fillStyle = "#071326";
  ctx.fillRect(0, waterPx, w, h - waterPx);
  const fjordH = h - waterPx;
  for (let x = 0; x < w; x += bandStep) {
    const vx = x / sx;
    const hueBoost = (Math.sin(vx * 0.02 + timeSec * 0.7) + 1) * 0.5;
    const strip = layers.fjordStrips[clamp(Math.round(hueBoost * 15), 0, 15)];
    if (strip) {
      ctx.drawImage(strip, 0, 0, 1, 64, x, waterPx, bandStep + 1, fjordH);
    }
  }
  for (let row = 0; row < 12; row++) {
    const ry = waterPx + Math.round((3 + row * 5.2) * sy);
    if (ry >= h) break;
    const t = row / 12;
    ctx.fillStyle = `rgba(7, 19, 38, ${(0.18 + t * 0.18).toFixed(2)})`;
    ctx.fillRect(0, ry, w, Math.max(1, Math.round(1.5 * sy)));
    // Warm golden cabin window reflections
    for (const cx of [88, 388]) {
      const rw = Math.max(p, Math.round((18 - row * 1.2) * sx));
      const wave = Math.sin(timeSec * 2.4 + row) * 2.5;
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.42 - t * 0.3).toFixed(2)})`;
      ctx.fillRect(Math.round((cx + wave) * sx - rw * 0.5), ry, rw, Math.max(1, Math.round(1.5 * sy)));
    }
  }

  // Gentle Nordic chimney smoke
  for (let i = 0; i < 6; i++) {
    const t = (timeSec * 0.24 + i * 0.16) % 1;
    const smX = 394 + t * 14 + Math.sin(t * 6 + i) * 3;
    const smY = 171 - t * 28;
    ctx.fillStyle = `rgba(203, 213, 225, ${(0.36 * (1 - t)).toFixed(2)})`;
    ctx.fillRect(Math.round(smX * sx), Math.round(smY * sy), Math.round((2 + t * 3) * sx), Math.round((1.5 + t * 2) * sy));
  }

  // 64 drifting winter snowflakes
  ctx.fillStyle = "rgba(240, 249, 255, 0.85)";
  for (let i = 0; i < 64; i++) {
    const fx = (i * 19 + timeSec * (6 + (i % 4) * 2.5) + Math.sin(timeSec * 1.2 + i) * 10) % VIRTUAL_W;
    const fy = (i * 23 + timeSec * (11 + (i % 3) * 4)) % VIRTUAL_H;
    ctx.fillRect(Math.round(fx * sx), Math.round(fy * sy), p, p);
  }
}

/* -------------------------------------------------------------------------- */
/* Scene 8: Lantern Harbor (Dusk Sunset, Lighthouse, Pier, Boats & Lanterns)  */
/* -------------------------------------------------------------------------- */

const HARBOR_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#1d193d"),
  hexToRgb("#472a5e"),
  hexToRgb("#8d3c62"),
  hexToRgb("#d66452"),
  hexToRgb("#f6b960"),
  hexToRgb("#ffefb0"),
];

interface SkyLantern {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
}

interface LanternHarborLayers {
  base: HTMLCanvasElement | null;
  skyLanterns: SkyLantern[];
}

function buildLanternHarborLayers(w: number, h: number): LanternHarborLayers {
  const buf = new PixelBuffer(w, h);
  const horizonY = 178;

  // 1) Fiery dusk plum-to-gold twilight gradient
  for (let y = 0; y < Math.ceil(horizonY * buf.sy); y++) {
    const t = clamp(y / Math.max(1, horizonY * buf.sy), 0, 1);
    for (let x = 0; x < w; x++) {
      buf.set(x, y, ditherPick(t, x, y, HARBOR_SKY_STOPS));
    }
  }
  // Low golden setting sun glowing gently near center-left
  buf.discV(186, 174, 34, 24, hexToRgb("#fff5c0"), 0.55);
  buf.discV(186, 174, 16, 12, hexToRgb("#fffbe8"), 0.96);

  // Soft purple-coral layered sunset clouds
  const clouds: readonly (readonly [number, number, number, number])[] = [
    [62, 118, 42, 7],
    [138, 134, 34, 6],
    [252, 126, 48, 7],
    [354, 108, 46, 8],
    [422, 136, 38, 6],
  ];
  for (const [cx, cy, rx, ry] of clouds) {
    buf.discV(cx, cy + 2, rx, ry, hexToRgb("#6e365e"), 0.72);
    buf.discV(cx, cy, rx * 0.92, ry * 0.75, hexToRgb("#f4a266"), 0.76);
  }

  // 2) Left rocky headland & classic striped lighthouse firmly anchored on the crest!
  const headlandTop = (vx: number) => 152 + Math.pow(vx / 138, 1.55) * 28 - Math.sin(vx * 0.065) * 6;
  for (let x = 0; x < Math.round(138 * buf.sx); x++) {
    const vx = (x / w) * VIRTUAL_W;
    const hTop = headlandTop(vx);
    for (let y = Math.round(hTop * buf.sy); y < Math.round(horizonY * buf.sy); y++) {
      buf.set(x, y, hexToRgb("#1d1c33"));
    }
  }
  // Lighthouse tower seated solidly onto headland
  const lhX = 76;
  const lhBaseY = headlandTop(lhX) + 5;
  for (let dy = 0; dy < 38; dy++) {
    const hw = 5.0 - (dy / 38) * 1.6;
    const isRed = Math.floor(dy / 7.5) % 2 === 1;
    buf.rect(lhX - hw, lhBaseY - dy, hw * 2, 1.5, isRed ? hexToRgb("#c23338") : hexToRgb("#f1ede4"));
  }
  buf.rect(lhX - 4.6, lhBaseY - 42, 9.2, 4.5, hexToRgb("#262238"));
  buf.rect(lhX - 2.6, lhBaseY - 41, 5.2, 2.8, hexToRgb("#fff5b8"));
  buf.rect(lhX - 5, lhBaseY - 45, 10, 3, hexToRgb("#99262c"));

  // 3) Right-side harbor town village silhouettes with proper pitched gabled roofs & glowing windows
  const houses: readonly (readonly [number, number, number, number])[] = [
    [292, 152, 28, 28],
    [322, 142, 34, 38],
    [358, 148, 30, 32],
    [390, 138, 38, 42],
    [430, 144, 52, 36],
  ];
  for (let i = 0; i < houses.length; i++) {
    const [hx, hy, hw, hh] = houses[i];
    buf.rect(hx, hy, hw, hh, i % 2 === 0 ? hexToRgb("#1e1a2e") : hexToRgb("#2a223b"));
    // Proper triangular pitched gable roof (widest at eaves, narrowest at peak!)
    for (let ry = 0; ry < 11; ry++) {
      const inset = ry * (hw * 0.46 / 11);
      buf.rect(hx - 2 + inset, hy - ry, hw + 4 - inset * 2, 1.4, hexToRgb("#161324"));
    }
    // Glowing cozy harbor windows
    for (let wy = hy + 6; wy < hy + hh - 8; wy += 9) {
      for (let wx = hx + 5; wx < hx + hw - 7; wx += 9) {
        if (hash2(wx, wy, 5101) > 0.25) {
          buf.rect(wx, wy, 4.5, 5, hexToRgb("#fbbf24"));
          buf.rect(wx + 1, wy + 1, 2.5, 2.8, hexToRgb("#fff6cc"));
        }
      }
    }
  }

  // 4) Twilight sea water base (proper x-dithered Bayer gradient, zero horizontal striping!)
  for (let y = Math.round(horizonY * buf.sy); y < h; y++) {
    const depth = clamp((y - horizonY * buf.sy) / Math.max(1, h - horizonY * buf.sy), 0, 1);
    for (let x = 0; x < w; x++) {
      buf.set(x, y, ditherPick(depth, x, y, [
        hexToRgb("#5d385d"),
        hexToRgb("#31254a"),
        hexToRgb("#1d1a38"),
        hexToRgb("#121129"),
      ]));
    }
  }

  // 5) Weathered wooden pier / jetty jutting out from right waterfront
  for (let pIdx = 0; pIdx < 4; pIdx++) {
    const px = 282 + pIdx * 48;
    buf.rect(px, 198, 6.5, 28, hexToRgb("#22191c"));
    buf.rect(px + 1, 198, 2.2, 26, hexToRgb("#473530"));
  }
  buf.rect(272, 194, 208, 6.5, hexToRgb("#3b2c2a"));
  buf.rect(272, 192.5, 208, 2.2, hexToRgb("#6e5245"));
  // Pier bollards & warm hanging oil lantern posts (smooth radial glow painted dynamically!)
  for (const lx of [284, 344, 412]) {
    buf.rect(lx, 178, 2.2, 16, hexToRgb("#261c1d"));
    buf.rect(lx - 1.5, 176, 5.2, 3.8, hexToRgb("#fde68a"));
  }

  // 34 warm floating sky lanterns
  const skyLanterns: SkyLantern[] = [];
  for (let i = 0; i < 34; i++) {
    skyLanterns.push({
      x: 22 + hash2(i, 1, 5209) * 436,
      y: hash2(i, 2, 5227),
      phase: hash2(i, 3, 5231),
      speed: 0.025 + hash2(i, 4, 5233) * 0.035,
      size: i % 5 === 0 ? 3.2 : i % 2 === 0 ? 2.4 : 1.7,
    });
  }

  const baseCanvas = buf.toCanvas();
  if (baseCanvas) {
    setBoundedCache(scenicStaticBufferCache, `lantern-harbor:${w}x${h}`, buf.data);
  }
  return { base: baseCanvas, skyLanterns };
}

function drawLanternHarborFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: LanternHarborLayers,
): void {
  const sx = w / VIRTUAL_W;
  const sy = h / VIRTUAL_H;
  const p = Math.max(1, Math.round(sx));
  const horizonPx = Math.round(178 * sy);

  if (layers.base) {
    ctx.drawImage(layers.base, 0, 0);
  }

  // Smooth radial glowing halos on pier oil lanterns & lighthouse sweep
  for (const lx of [285, 345, 413]) {
    ctx.fillStyle = "rgba(251, 191, 36, 0.16)";
    ctx.beginPath();
    ctx.arc(lx * sx, 178 * sy, 16 * sx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(254, 240, 172, 0.26)";
    ctx.beginPath();
    ctx.arc(lx * sx, 178 * sy, 7 * sx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping golden lighthouse beam aligned with seated tower lantern room (kept above horizon!)
  const beamAng = Math.sin(timeSec * 0.55) * 0.14 - 0.14;
  ctx.save();
  ctx.translate(76 * sx, 134 * sy);
  ctx.rotate(beamAng);
  const bGrad = ctx.createLinearGradient(0, 0, 145 * sx, 0);
  bGrad.addColorStop(0, "rgba(255, 246, 180, 0.34)");
  bGrad.addColorStop(1, "rgba(255, 246, 180, 0)");
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.moveTo(0, -2 * sy);
  ctx.lineTo(145 * sx, -18 * sy);
  ctx.lineTo(145 * sx, 18 * sy);
  ctx.lineTo(0, 2 * sy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Golden sunset shimmer trail rippling across harbor swells
  for (let row = 0; row < 16; row++) {
    const ry = horizonPx + Math.round((2 + row * 5.6) * sy);
    if (ry >= h) break;
    const t = row / 16;
    const wave = Math.sin(timeSec * 2.2 + row * 0.9) * (3 + t * 8);
    const rw = Math.round((16 + t * 34) * sx);
    ctx.fillStyle = `rgba(255, 224, 138, ${(0.46 - t * 0.28).toFixed(2)})`;
    ctx.fillRect(Math.round((186 + wave) * sx - rw * 0.5), ry, rw, Math.max(1, Math.round(1.6 * sy)));
  }

  // Shimmering village & pier lantern reflections
  for (const lx of [284, 344, 412, 336, 404]) {
    for (let row = 0; row < 9; row++) {
      const ry = horizonPx + Math.round((24 + row * 5) * sy);
      if (ry >= h) break;
      const rw = Math.max(p, Math.round((7 - row * 0.55) * sx));
      const wave = Math.sin(timeSec * 2.8 + row + lx) * 2.4;
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.3 - row * 0.025).toFixed(2)})`;
      ctx.fillRect(Math.round((lx + wave) * sx - rw * 0.5), ry, rw, Math.max(1, Math.round(sy)));
    }
  }

  // 3 gently bobbing wooden fishing boats carrying warm bow oil lanterns
  const boats: readonly (readonly [number, number, number])[] = [
    [136, 206, 26],
    [224, 228, 34],
    [68, 236, 28],
  ];
  for (let i = 0; i < boats.length; i++) {
    const [bx, by, bw] = boats[i];
    const bob = Math.sin(timeSec * 1.9 + i * 2.1) * 1.6;
    const x = bx * sx;
    const y = (by + bob) * sy;
    const wPx = bw * sx;
    // Hull silhouette (classic gentle fishing boat bow taper + cabin + mast)
    ctx.fillStyle = "#1c1524";
    ctx.fillRect(x - wPx * 0.45, y + 2 * sy, wPx * 0.9, 3.2 * sy);
    ctx.fillRect(x - wPx * 0.62, y - 1.5 * sy, wPx * 1.24, 3.6 * sy);
    ctx.fillStyle = "#3a2835";
    ctx.fillRect(x - wPx * 0.25, y - 7 * sy, wPx * 0.36, 5.5 * sy);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(x - wPx * 0.14, y - 5.2 * sy, wPx * 0.14, 2.2 * sy);
    // Warm bow hanging oil lantern
    const lanX = x + wPx * 0.44;
    const lanY = y - 6 * sy;
    ctx.fillStyle = "#332230";
    ctx.fillRect(lanX - p * 0.5, lanY, p, 6 * sy);
    ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
    ctx.beginPath();
    ctx.arc(lanX, lanY, 8.5 * sx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff6cc";
    ctx.fillRect(lanX - p, lanY - p, p * 2, p * 2);
    // Water streak under boat lantern
    ctx.fillStyle = "rgba(253, 210, 96, 0.44)";
    ctx.fillRect(lanX - 3 * sx, y + 7 * sy, 6 * sx, Math.max(p, 1.8 * sy));
    ctx.fillRect(lanX - 2 * sx, y + 11 * sy, 4 * sx, p);
  }

  // Slow rising glowing sky lanterns across the dusk sky
  for (let i = 0; i < layers.skyLanterns.length; i++) {
    const sl = layers.skyLanterns[i];
    const t = (sl.y + timeSec * sl.speed) % 1;
    const lx = sl.x + Math.sin(timeSec * 0.8 + sl.phase * Math.PI * 2) * 9;
    const ly = lerp(168, -8, t);
    const sz = sl.size * sx;
    const alpha = clamp(Math.sin(t * Math.PI) * 1.25, 0.15, 0.95);
    ctx.fillStyle = `rgba(251, 146, 60, ${(alpha * 0.25).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(lx * sx, ly * sy, sz * 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(253, 186, 116, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(lx * sx - sz * 0.5), Math.round(ly * sy - sz * 0.6), Math.max(p, Math.round(sz)), Math.max(p, Math.round(sz * 1.2)));
    ctx.fillStyle = `rgba(255, 250, 214, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(lx * sx - sz * 0.25), Math.round(ly * sy - sz * 0.25), Math.max(1, Math.round(sz * 0.5)), Math.max(1, Math.round(sz * 0.5)));
  }
}

/* -------------------------------------------------------------------------- */
/* Default Localized Content                                                  */
/* -------------------------------------------------------------------------- */

const VARIANT_META: Record<
  PixelScenicVariant,
  {
    labelEn: string;
    labelVi: string;
    fallbackBg: string;
    altEn: string;
    altVi: string;
  }
> = {
  "meadow-sky": {
    labelEn: "Meadow Sky",
    labelVi: "Đồng cỏ mây",
    fallbackBg: "linear-gradient(180deg, #629ad7 0%, #8ebde9 56%, #fcf6ea 56%, #fcf6ea 86%, #97ad76 86%, #7f975d 100%)",
    altEn: "Animated pixel art blue sky meadow with drifting cream clouds, blue tree, coral bushes, and sunlit olive fields",
    altVi: "Phong cảnh pixel đồng cỏ bầu trời xanh, mây kem trôi, cây xanh cô đơn và bụi cam san hô",
  },
  "sakura-pagoda": {
    labelEn: "Sakura Pagoda",
    labelVi: "Chùa hoa anh đào",
    fallbackBg: "linear-gradient(180deg, #f8f4ea 0%, #f2ecdf 100%)",
    altEn: "Animated sumi-e pixel art cherry blossom tree with falling pink petals, arched wooden bridge, and distant pagoda on warm rice paper",
    altVi: "Phong cảnh pixel mực tàu cây hoa anh đào rơi cánh hồng, cầu gỗ cong và ngôi chùa tháp trên nền giấy dó",
  },
  "night-cottage": {
    labelEn: "Night Temple",
    labelVi: "Cổ tự đêm sao",
    fallbackBg: "linear-gradient(180deg, #060a1c 0%, #172450 68%, #0a1426 100%)",
    altEn: "Animated pixel art starry night sky with crescent moon, grand ancient Chinese temple with curved roofs, glowing red lanterns, rising incense smoke, lotus pond reflections, and fireflies",
    altVi: "Phong cảnh pixel đêm sao trăng lưỡi liềm, ngôi chùa cổ kính Trung Hoa mái cong lưu ly, đèn lồng đỏ đung đưa, khói trầm, hồ sen phản chiếu và đom đóm",
  },
  "sakura-canal": {
    labelEn: "Sakura Canal",
    labelVi: "Kênh Hoa Đào",
    fallbackBg: "linear-gradient(180deg, #3c2632 0%, #d4698d 44%, #1c242b 100%)",
    altEn: "Animated pixel art village canal arched by overarching weeping cherry blossom trees, golden sunset mist, timber cottages with glowing square lanterns, cobblestone mossy paths, mirror water reflections, and drifting pink petals",
    altVi: "Phong cảnh pixel kênh hoa anh đào rũ vòm trên dòng nước phản chiếu, nắng hoàng hôn vàng ấm, nhà gỗ đèn lồng, bậc đá rêu phong và cánh hoa rơi",
  },
  "koi-terrarium": {
    labelEn: "Koi Terrarium",
    labelVi: "Ao Cá Terrarium",
    fallbackBg: "linear-gradient(180deg, #122f33 0%, #2e8078 52%, #4db89e 100%)",
    altEn: "Animated pixel art sunlit emerald pond terrarium with swimming orange and white koi, tiny medaka minnows, stone lantern, plank boardwalk, lotus pads, frogs, ripples, and water caustics",
    altVi: "Phong cảnh pixel hồ thủy sinh xanh ngọc bích với cá Koi bơi lượn, cá Medaka, đèn đá Nhật, cầu gỗ, hoa sen, ếch tạo vòng sóng và mạng nắng caustic",
  },
  "autumn-bridge": {
    labelEn: "Autumn Bridge",
    labelVi: "Cầu Lá Đỏ",
    fallbackBg: "linear-gradient(180deg, #b4645f 0%, #f1b370 58%, #3d2a2e 100%)",
    altEn: "Animated pixel art Kyoto vermilion arched bridge framed by blazing crimson and gold maple trees, glowing stone lantern, rippling stream reflection, and falling autumn leaves",
    altVi: "Phong cảnh pixel cầu gỗ cong son đỏ kiểu Kyoto giữa rừng phong lá đỏ cam vàng, đèn đá tỏa sáng, mặt suối phản chiếu và lá thu xoay rơi",
  },
  "alpine-aurora": {
    labelEn: "Alpine Aurora",
    labelVi: "Cực Quang Bắc Âu",
    fallbackBg: "linear-gradient(180deg, #040916 0%, #102544 65%, #081427 100%)",
    altEn: "Animated pixel art Arctic night sky with emerald and lavender aurora borealis ribbons dancing over snow-capped alpine peaks, frosted pines, glowing Nordic cabins, icy fjord reflection, and falling snow",
    altVi: "Phong cảnh pixel cực quang Bắc Âu xanh ngọc tím uốn lượn trên núi tuyết, rừng thông phủ tuyết, nhà gỗ ánh đèn ấm phản chiếu vịnh băng và tuyết rơi",
  },
  "lantern-harbor": {
    labelEn: "Lantern Harbor",
    labelVi: "Bến Đèn Lồng",
    fallbackBg: "linear-gradient(180deg, #1d193d 0%, #d66452 58%, #121129 100%)",
    altEn: "Animated pixel art twilight harbor with striped lighthouse beam, wooden pier, bobbing fishing boats with oil lanterns, glowing sunset sea reflections, and rising floating sky lanterns",
    altVi: "Phong cảnh pixel bến cảng hoàng hôn tím vàng với hải đăng quét sáng, cầu tàu gỗ, thuyền đèn dầu dập dềnh và đèn trời bay lên chậm rãi",
  },
};

const SCENIC_VARIANT_ORDER: readonly PixelScenicVariant[] = [
  "meadow-sky",
  "sakura-pagoda",
  "night-cottage",
  "sakura-canal",
  "koi-terrarium",
  "autumn-bridge",
  "alpine-aurora",
  "lantern-harbor",
];

function getDefaultColumns(locale: PixelScenicLocale): PixelScenicFooterColumn[] {
  if (locale === "vi") {
    return [
      {
        title: "Sản phẩm",
        links: [
          { label: "Tính năng", href: "#features" },
          { label: "Bảng giá", href: "#pricing" },
          { label: "Tích hợp", href: "#integrations" },
          { label: "Cập nhật", href: "#updates" },
        ],
      },
      {
        title: "Tài nguyên",
        links: [
          { label: "Tài liệu", href: "#docs" },
          { label: "Hướng dẫn", href: "#guides" },
          { label: "Blog", href: "#blog" },
          { label: "Hỗ trợ", href: "#support" },
        ],
      },
      {
        title: "Công ty",
        links: [
          { label: "Giới thiệu", href: "#about" },
          { label: "Tuyển dụng", href: "#careers" },
          { label: "Dự án", href: "#work" },
          { label: "Liên hệ", href: "#contact" },
        ],
      },
    ];
  }
  return [
    {
      title: "Product",
      links: [
        { label: "Features", href: "#features" },
        { label: "Pricing", href: "#pricing" },
        { label: "Integrations", href: "#integrations" },
        { label: "Updates", href: "#updates" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Documentation", href: "#docs" },
        { label: "Case Studies", href: "#cases" },
        { label: "Blog", href: "#blog" },
        { label: "Guides", href: "#guides" },
        { label: "Support", href: "#support" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "#about" },
        { label: "Careers", href: "#careers" },
        { label: "Our Work", href: "#work" },
        { label: "Partners", href: "#partners" },
        { label: "Contact", href: "#contact" },
      ],
    },
  ];
}

function getDefaultNavLinks(locale: PixelScenicLocale): PixelScenicFooterLink[] {
  if (locale === "vi") {
    return [
      { label: "Tổng quan", href: "#overview" },
      { label: "Tài nguyên", href: "#resources" },
      { label: "Tuyển dụng", href: "#careers" },
      { label: "Trợ giúp", href: "#help" },
      { label: "Quyền riêng tư", href: "#privacy" },
    ];
  }
  return [
    { label: "Overview", href: "#overview" },
    { label: "Resources", href: "#resources" },
    { label: "Careers", href: "#careers" },
    { label: "Help", href: "#help" },
    { label: "Privacy", href: "#privacy" },
  ];
}

function getDefaultSocialLinks(): PixelScenicSocialLink[] {
  return [
    { label: "GitHub", href: "#github", icon: "github" },
    { label: "Website", href: "#website", icon: "globe" },
    { label: "Email", href: "mailto:hello@nibble-ui.dev", icon: "mail" },
    { label: "Share", href: "#share", icon: "share" },
  ];
}

function renderSocialIcon(icon: PixelScenicSocialLink["icon"]) {
  switch (icon) {
    case "github":
      return <GithubIcon size={15} />;
    case "globe":
      return <GlobeIcon size={15} />;
    case "mail":
      return <MailIcon size={15} />;
    case "share":
      return <ShareIcon size={15} />;
  }
}

/* -------------------------------------------------------------------------- */
/* Reduced Motion Hook                                                        */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    setReduced(mq.matches);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handleChange);
      return () => mq.removeEventListener("change", handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  return reduced;
}

/* -------------------------------------------------------------------------- */
/* Bounded Static Layer & Pixel Buffer Cache (max 16 entries, LRU)            */
/* -------------------------------------------------------------------------- */

const SCENIC_STATIC_CACHE_MAX = 16;

type ScenicLayerBundle =
  | { kind: "meadow-sky"; layers: MeadowLayers }
  | { kind: "sakura-pagoda"; layers: SakuraLayers }
  | { kind: "night-cottage"; layers: NightLayers }
  | { kind: "sakura-canal"; layers: SakuraCanalLayers }
  | { kind: "koi-terrarium"; layers: KoiTerrariumLayers }
  | { kind: "autumn-bridge"; layers: AutumnBridgeLayers }
  | { kind: "alpine-aurora"; layers: AlpineAuroraLayers }
  | { kind: "lantern-harbor"; layers: LanternHarborLayers };

const scenicLayerCache = new Map<string, ScenicLayerBundle>();
const scenicStaticBufferCache = new Map<string, Uint8ClampedArray>();

function getBoundedCache<T>(map: Map<string, T>, key: string): T | undefined {
  const value = map.get(key);
  if (value === undefined) return undefined;
  map.delete(key);
  map.set(key, value);
  return value;
}

function setBoundedCache<T>(map: Map<string, T>, key: string, value: T): void {
  if (map.has(key)) {
    map.delete(key);
  } else if (map.size >= SCENIC_STATIC_CACHE_MAX) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) {
      map.delete(oldestKey);
    }
  }
  map.set(key, value);
}

function getOrBuildScenicLayers(
  variant: PixelScenicVariant,
  w: number,
  h: number,
): ScenicLayerBundle {
  const key = `${variant}:${w}x${h}`;
  const cached = getBoundedCache(scenicLayerCache, key);
  if (cached) return cached;

  let bundle: ScenicLayerBundle;
  let hasCanvas = false;
  switch (variant) {
    case "meadow-sky": {
      const layers = buildMeadowLayers(w, h);
      hasCanvas = layers.sky !== null;
      bundle = { kind: variant, layers };
      break;
    }
    case "sakura-pagoda": {
      const layers = buildSakuraLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: variant, layers };
      break;
    }
    case "sakura-canal": {
      const layers = buildSakuraCanalLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: variant, layers };
      break;
    }
    case "koi-terrarium": {
      const layers = buildKoiTerrariumLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: variant, layers };
      break;
    }
    case "autumn-bridge": {
      const layers = buildAutumnBridgeLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: variant, layers };
      break;
    }
    case "alpine-aurora": {
      const layers = buildAlpineAuroraLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: variant, layers };
      break;
    }
    case "lantern-harbor": {
      const layers = buildLanternHarborLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: variant, layers };
      break;
    }
    default: {
      const layers = buildNightLayers(w, h);
      hasCanvas = layers.base !== null;
      bundle = { kind: "night-cottage", layers };
      break;
    }
  }

  if (hasCanvas) {
    setBoundedCache(scenicLayerCache, key, bundle);
  }
  return bundle;
}

/* -------------------------------------------------------------------------- */
/* PixelScenicCanvas (Standalone reusable animated pixel backdrop)            */
/* -------------------------------------------------------------------------- */

export function PixelScenicCanvas({
  variant = "sakura-pagoda",
  bitDepth = "32bit",
  animated = true,
  className,
  children,
  ...rest
}: PixelScenicCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const shouldAnimate = animated && !reducedMotion;
  const { w, h } = BIT_DEPTH_SIZES[bitDepth];
  const meta = VARIANT_META[variant];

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

    const bundle = getOrBuildScenicLayers(variant, w, h);

    const renderFrame = (timeSec: number) => {
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      switch (bundle.kind) {
        case "meadow-sky":
          drawMeadowFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "sakura-pagoda":
          drawSakuraFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "sakura-canal":
          drawSakuraCanalFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "koi-terrarium":
          drawKoiTerrariumFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "autumn-bridge":
          drawAutumnBridgeFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "alpine-aurora":
          drawAlpineAuroraFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "lantern-harbor":
          drawLanternHarborFrame(ctx, w, h, timeSec, bundle.layers);
          break;
        case "night-cottage":
          drawNightFrame(ctx, w, h, timeSec, bundle.layers);
          break;
      }
    };

    return startViewportRafLoop({
      element: canvas,
      enabled: shouldAnimate,
      targetFps: 48,
      initialTime: shouldAnimate ? 0 : 2.4,
      onFrame: (elapsed) => {
        renderFrame(elapsed);
      },
    });
  }, [variant, w, h, shouldAnimate]);

  return (
    <div
      role="img"
      aria-label={meta.altEn}
      data-variant={variant}
      data-bit-depth={bitDepth}
      data-animated={shouldAnimate ? "true" : "false"}
      className={cn("relative overflow-hidden select-none", className)}
      style={{ background: meta.fallbackBg }}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        width={w}
        height={h}
        className="nb-pixelated block h-full w-full object-cover object-bottom"
        style={{ imageRendering: "pixelated", objectPosition: "center bottom" }}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PixelScenicFooter (Complete Editorial Signature Footer Block)              */
/* -------------------------------------------------------------------------- */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function PixelScenicFooter({
  variant = "sakura-pagoda",
  bitDepth = "32bit",
  animated = true,
  interactiveSwitcher = false,
  brand,
  tagline,
  columns,
  navLinks,
  socialLinks,
  showNewsletter,
  onSubscribe,
  copyright,
  legalLinks,
  locale = "en",
  className,
  ...rest
}: PixelScenicFooterProps) {
  const { playSound } = usePixelSound();

  const [activeVariant, setActiveVariant] = React.useState<PixelScenicVariant>(variant);
  const [activeBitDepth, setActiveBitDepth] = React.useState<PixelScenicBitDepth>(bitDepth);
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "error" | "subscribed">("idle");
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    setActiveVariant(variant);
  }, [variant]);

  React.useEffect(() => {
    setActiveBitDepth(bitDepth);
  }, [bitDepth]);

  const isVi = locale === "vi";
  const isMeadow = activeVariant === "meadow-sky";
  const isSakura = activeVariant === "sakura-pagoda";
  const isNight = activeVariant === "night-cottage";
  const isScenicDark =
    isNight ||
    activeVariant === "sakura-canal" ||
    activeVariant === "koi-terrarium" ||
    activeVariant === "autumn-bridge" ||
    activeVariant === "alpine-aurora" ||
    activeVariant === "lantern-harbor";
  const useEditorialBands =
    activeVariant === "sakura-canal" ||
    activeVariant === "koi-terrarium" ||
    activeVariant === "autumn-bridge" ||
    activeVariant === "alpine-aurora" ||
    activeVariant === "lantern-harbor";

  const effectiveShowNewsletter = showNewsletter ?? (!isMeadow && !isNight);
  const resolvedColumns = columns ?? getDefaultColumns(locale);
  const resolvedNavLinks = navLinks ?? getDefaultNavLinks(locale);
  const resolvedSocials = socialLinks ?? getDefaultSocialLinks();
  const resolvedLegalLinks =
    legalLinks ??
    (isVi
      ? [
          { label: "Điều khoản dịch vụ", href: "#terms" },
          { label: "Chính sách bảo mật", href: "#privacy" },
        ]
      : [
          { label: "Terms of Service", href: "#terms" },
          { label: "Privacy Policy", href: "#privacy" },
        ]);

  const resolvedTagline =
    tagline ??
    (isMeadow
      ? isVi
        ? "Giúp đội ngũ biến dữ liệu phức tạp thành những câu chuyện rõ ràng, sống động — tất cả trong một nơi."
        : "Helping teams transform complex data into clear, engaging stories — everything you need in one place."
      : activeVariant === "sakura-canal"
        ? isVi
          ? "Ánh nắng chiều xuyên qua vòm anh đào xuống dòng kênh phẳng lặng và những mái nhà gỗ đèn lồng ấm."
          : "Golden twilight filtering through weeping cherry blossoms onto a mirror canal and warm lantern-lit cottages."
        : activeVariant === "koi-terrarium"
          ? isVi
            ? "Hệ sinh thái hồ thủy sinh thanh bình với cá Koi bơi lượn, hoa sen hồng và nắng caustic lung linh."
            : "A tranquil sunlit pond terrarium alive with drifting koi, blooming lotus pads, ripples, and caustics."
          : activeVariant === "autumn-bridge"
            ? isVi
              ? "Cầu gỗ son đỏ Kyoto bắc qua suối thu tĩnh lặng giữa rừng phong lá đỏ cam vàng."
              : "A Kyoto vermilion arch bridge spanning a quiet stream beneath cascading crimson and gold maple leaves."
            : activeVariant === "alpine-aurora"
              ? isVi
                ? "Dải cực quang xanh ngọc tím uốn lượn trên rặng núi tuyết và những ngôi nhà gỗ ấm áp bên vịnh băng."
                : "Emerald and lavender aurora ribbons gliding over snow-capped peaks and glowing Nordic fjord cabins."
              : activeVariant === "lantern-harbor"
                ? isVi
                  ? "Bến cảng hoàng hôn tím vàng yên bình với hải đăng quét sáng, thuyền đèn dầu và đèn trời bay cao."
                  : "A peaceful dusk harbor glowing with lighthouse beams, rocking lantern boats, and rising sky lanterns."
                : isNight
                  ? isVi
                    ? "Không gian giao diện pixel ấm áp cho ứng dụng hiện đại, công cụ dev và sản phẩm sáng tạo."
                    : "Cozy pixel-crafted interfaces for modern web apps, developer tools, and creative products."
                  : isVi
                    ? "Giúp đội ngũ tinh gọn quy trình, giảm phức tạp và đạt kết quả ý nghĩa nhanh hơn."
                    : "Helping teams streamline workflows, reduce complexity and achieve meaningful results faster.");

  const resolvedCopyright =
    copyright ??
    (isVi
      ? "© 2026 NIBBLE UI. Bảo lưu mọi quyền."
      : "© 2026 NIBBLE UI. All rights reserved.");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus("error");
      setErrorMsg(
        isVi
          ? "Vui lòng nhập địa chỉ email hợp lệ."
          : "Please enter a valid email address.",
      );
      playSound("error");
      return;
    }
    setStatus("subscribed");
    setErrorMsg("");
    onSubscribe?.(trimmed);
    playSound("success");
  };

  const handleVariantChange = (next: PixelScenicVariant) => {
    setActiveVariant(next);
    playSound("toggle");
  };

  const handleBitDepthChange = (next: PixelScenicBitDepth) => {
    setActiveBitDepth(next);
    playSound("toggle");
  };

  const scenicVars: React.CSSProperties =
    activeVariant === "sakura-canal"
      ? ({
          "--nb-sf-bg": "#1e141c",
          "--nb-sf-fg": "#fff7f9",
          "--nb-sf-border": "#7a3b58",
          "--nb-sf-heading": "#fff9fb",
          "--nb-sf-body": "#f5dce6",
          "--nb-sf-muted": "#ebd0dc",
          "--nb-sf-link": "#fff0f5",
          "--nb-sf-link-hover": "#fde68a",
          "--nb-sf-legal": "#f8e3eb",
          "--nb-sf-input-border": "#c96d8f",
          "--nb-sf-input-bg": "rgba(32, 18, 28, 0.84)",
          "--nb-sf-input-fg": "#fff7f9",
          "--nb-sf-input-placeholder": "#cfb0be",
          "--nb-sf-input-focus": "#f5b8cd",
          "--nb-sf-btn-border": "#f497b6",
          "--nb-sf-btn-bg": "#e8789e",
          "--nb-sf-btn-fg": "#1e1118",
          "--nb-sf-btn-hover": "#f7a4c0",
          "--nb-sf-social-border": "#a45876",
          "--nb-sf-social-bg": "rgba(34, 18, 28, 0.78)",
          "--nb-sf-social-fg": "#fbcfe8",
          "--nb-sf-social-hover-bg": "#4c2235",
          "--nb-sf-scrim": "rgba(26, 15, 22, 0.62)",
          "--nb-sf-chip-border": "#8d4966",
          "--nb-sf-chip-bg": "rgba(26, 15, 22, 0.86)",
          "--nb-sf-chip-fg": "#fff0f5",
          "--nb-sf-chip-active-bg": "#f497b6",
          "--nb-sf-chip-active-fg": "#1d1016",
          "--nb-sf-chip-idle-fg": "#f0d4df",
          "--nb-sf-chip-idle-hover": "#422031",
        } as React.CSSProperties)
      : activeVariant === "koi-terrarium"
        ? ({
            "--nb-sf-bg": "#0e2629",
            "--nb-sf-fg": "#f0fdfa",
            "--nb-sf-border": "#2f786d",
            "--nb-sf-heading": "#f5fffd",
            "--nb-sf-body": "#cdeee6",
            "--nb-sf-muted": "#b2dfd5",
            "--nb-sf-link": "#e6fcf5",
            "--nb-sf-link-hover": "#fde68a",
            "--nb-sf-legal": "#d6f5ee",
            "--nb-sf-input-border": "#48a993",
            "--nb-sf-input-bg": "rgba(12, 34, 37, 0.82)",
            "--nb-sf-input-fg": "#f0fdfa",
            "--nb-sf-input-placeholder": "#95c8be",
            "--nb-sf-input-focus": "#6ee7c8",
            "--nb-sf-btn-border": "#5edbb9",
            "--nb-sf-btn-bg": "#45c4a2",
            "--nb-sf-btn-fg": "#0b2421",
            "--nb-sf-btn-hover": "#6ee7c8",
            "--nb-sf-social-border": "#3f9484",
            "--nb-sf-social-bg": "rgba(12, 34, 37, 0.78)",
            "--nb-sf-social-fg": "#99f6e4",
            "--nb-sf-social-hover-bg": "#1a4e4a",
            "--nb-sf-scrim": "rgba(10, 29, 32, 0.62)",
            "--nb-sf-chip-border": "#3a887c",
            "--nb-sf-chip-bg": "rgba(11, 30, 33, 0.86)",
            "--nb-sf-chip-fg": "#e6fcf5",
            "--nb-sf-chip-active-bg": "#5edbb9",
            "--nb-sf-chip-active-fg": "#0a2120",
            "--nb-sf-chip-idle-fg": "#bcebe0",
            "--nb-sf-chip-idle-hover": "#1b4a48",
          } as React.CSSProperties)
        : activeVariant === "autumn-bridge"
          ? ({
              "--nb-sf-bg": "#241618",
              "--nb-sf-fg": "#fff7ed",
              "--nb-sf-border": "#963b30",
              "--nb-sf-heading": "#fff9f0",
              "--nb-sf-body": "#f5dcc8",
              "--nb-sf-muted": "#ebcaa8",
              "--nb-sf-link": "#ffedd5",
              "--nb-sf-link-hover": "#fde047",
              "--nb-sf-legal": "#f7dfc9",
              "--nb-sf-input-border": "#d97738",
              "--nb-sf-input-bg": "rgba(38, 20, 20, 0.84)",
              "--nb-sf-input-fg": "#fff7ed",
              "--nb-sf-input-placeholder": "#cfb09a",
              "--nb-sf-input-focus": "#f59e0b",
              "--nb-sf-btn-border": "#f59e0b",
              "--nb-sf-btn-bg": "#ea8a2e",
              "--nb-sf-btn-fg": "#24140e",
              "--nb-sf-btn-hover": "#fbbf24",
              "--nb-sf-social-border": "#b5523c",
              "--nb-sf-social-bg": "rgba(38, 20, 20, 0.78)",
              "--nb-sf-social-fg": "#fed7aa",
              "--nb-sf-social-hover-bg": "#59251e",
              "--nb-sf-scrim": "rgba(30, 16, 17, 0.64)",
              "--nb-sf-chip-border": "#a44634",
              "--nb-sf-chip-bg": "rgba(30, 16, 17, 0.86)",
              "--nb-sf-chip-fg": "#fff3e0",
              "--nb-sf-chip-active-bg": "#f59e0b",
              "--nb-sf-chip-active-fg": "#24130c",
              "--nb-sf-chip-idle-fg": "#f0d0b8",
              "--nb-sf-chip-idle-hover": "#4a221c",
            } as React.CSSProperties)
          : activeVariant === "alpine-aurora"
            ? ({
                "--nb-sf-bg": "#061021",
                "--nb-sf-fg": "#f0f9ff",
                "--nb-sf-border": "#265573",
                "--nb-sf-heading": "#f5fbff",
                "--nb-sf-body": "#cae4f5",
                "--nb-sf-muted": "#b2d4ec",
                "--nb-sf-link": "#e0f2fe",
                "--nb-sf-link-hover": "#5eead4",
                "--nb-sf-legal": "#d4eafa",
                "--nb-sf-input-border": "#38a3b8",
                "--nb-sf-input-bg": "rgba(7, 19, 38, 0.84)",
                "--nb-sf-input-fg": "#f0f9ff",
                "--nb-sf-input-placeholder": "#93b5cc",
                "--nb-sf-input-focus": "#2ef2a4",
                "--nb-sf-btn-border": "#2ef2a4",
                "--nb-sf-btn-bg": "#34d399",
                "--nb-sf-btn-fg": "#052019",
                "--nb-sf-btn-hover": "#6ee7b7",
                "--nb-sf-social-border": "#386f8c",
                "--nb-sf-social-bg": "rgba(7, 19, 38, 0.78)",
                "--nb-sf-social-fg": "#7dd3fc",
                "--nb-sf-social-hover-bg": "#153652",
                "--nb-sf-scrim": "rgba(6, 16, 33, 0.62)",
                "--nb-sf-chip-border": "#2c5f7d",
                "--nb-sf-chip-bg": "rgba(6, 16, 33, 0.88)",
                "--nb-sf-chip-fg": "#e0f2fe",
                "--nb-sf-chip-active-bg": "#34d399",
                "--nb-sf-chip-active-fg": "#041c16",
                "--nb-sf-chip-idle-fg": "#bad9ef",
                "--nb-sf-chip-idle-hover": "#15324e",
              } as React.CSSProperties)
            : activeVariant === "lantern-harbor"
              ? ({
                  "--nb-sf-bg": "#16122c",
                  "--nb-sf-fg": "#fff8ef",
                  "--nb-sf-border": "#6d3b61",
                  "--nb-sf-heading": "#fffaf0",
                  "--nb-sf-body": "#f0d7dc",
                  "--nb-sf-muted": "#e0c2cd",
                  "--nb-sf-link": "#ffedd5",
                  "--nb-sf-link-hover": "#fde047",
                  "--nb-sf-legal": "#f2dce0",
                  "--nb-sf-input-border": "#b85c6b",
                  "--nb-sf-input-bg": "rgba(22, 16, 40, 0.84)",
                  "--nb-sf-input-fg": "#fff8ef",
                  "--nb-sf-input-placeholder": "#c2a5b4",
                  "--nb-sf-input-focus": "#fbbf24",
                  "--nb-sf-btn-border": "#f5b84c",
                  "--nb-sf-btn-bg": "#f59e0b",
                  "--nb-sf-btn-fg": "#1e1218",
                  "--nb-sf-btn-hover": "#fbbf24",
                  "--nb-sf-social-border": "#8d4d70",
                  "--nb-sf-social-bg": "rgba(24, 17, 42, 0.78)",
                  "--nb-sf-social-fg": "#fde68a",
                  "--nb-sf-social-hover-bg": "#3d2248",
                  "--nb-sf-scrim": "rgba(20, 14, 36, 0.62)",
                  "--nb-sf-chip-border": "#7a4468",
                  "--nb-sf-chip-bg": "rgba(20, 14, 36, 0.88)",
                  "--nb-sf-chip-fg": "#fff1e0",
                  "--nb-sf-chip-active-bg": "#fbbf24",
                  "--nb-sf-chip-active-fg": "#1b101e",
                  "--nb-sf-chip-idle-fg": "#e2c8d4",
                  "--nb-sf-chip-idle-hover": "#351e42",
                } as React.CSSProperties)
              : isNight
                ? ({
                    "--nb-sf-bg": "#080c20",
                    "--nb-sf-fg": "#f5f0e1",
                    "--nb-sf-border": "#2f3d66",
                    "--nb-sf-heading": "#fbf6e9",
                    "--nb-sf-body": "#c4cee6",
                    "--nb-sf-muted": "#9cb0d9",
                    "--nb-sf-link": "#e5ecfa",
                    "--nb-sf-link-hover": "#fde68a",
                    "--nb-sf-legal": "#d6e0f5",
                    "--nb-sf-input-border": "#4b5d8f",
                    "--nb-sf-input-bg": "rgba(16, 24, 51, 0.85)",
                    "--nb-sf-input-fg": "#f5f0e1",
                    "--nb-sf-input-placeholder": "#8e9ec4",
                    "--nb-sf-input-focus": "#fbbf24",
                    "--nb-sf-btn-border": "#fbbf24",
                    "--nb-sf-btn-bg": "#fbbf24",
                    "--nb-sf-btn-fg": "#17141f",
                    "--nb-sf-btn-hover": "#fde047",
                    "--nb-sf-social-border": "#3c4d7a",
                    "--nb-sf-social-bg": "rgba(17, 26, 56, 0.75)",
                    "--nb-sf-social-fg": "#fde68a",
                    "--nb-sf-social-hover-bg": "#1a2854",
                    "--nb-sf-scrim": "rgba(8, 12, 32, 0.65)",
                    "--nb-sf-chip-border": "#33436e",
                    "--nb-sf-chip-bg": "rgba(11, 18, 43, 0.85)",
                    "--nb-sf-chip-fg": "#e5ecfa",
                    "--nb-sf-chip-active-bg": "#fbbf24",
                    "--nb-sf-chip-active-fg": "#17141f",
                    "--nb-sf-chip-idle-fg": "#b6c4e4",
                    "--nb-sf-chip-idle-hover": "#1b2952",
                  } as React.CSSProperties)
    : isMeadow
      ? ({
          "--nb-sf-bg": "#629ad7",
          "--nb-sf-fg": "#1c2836",
          "--nb-sf-border": "#3d6ea8",
          "--nb-sf-heading": "#1b2633",
          "--nb-sf-body": "#223244",
          "--nb-sf-muted": "#2b3e52",
          "--nb-sf-link": "#1d2d3e",
          "--nb-sf-link-hover": "#0f172a",
          "--nb-sf-legal": "#2d3430",
          "--nb-sf-input-border": "#28405c",
          "--nb-sf-input-bg": "rgba(252, 246, 234, 0.95)",
          "--nb-sf-input-fg": "#1b2633",
          "--nb-sf-input-placeholder": "#5c6f82",
          "--nb-sf-input-focus": "#1b2633",
          "--nb-sf-btn-border": "#1b2633",
          "--nb-sf-btn-bg": "#1b2633",
          "--nb-sf-btn-fg": "#fcf6ea",
          "--nb-sf-btn-hover": "#2c3c4f",
          "--nb-sf-social-border": "rgba(40, 64, 92, 0.45)",
          "--nb-sf-social-bg": "rgba(252, 246, 234, 0.8)",
          "--nb-sf-social-fg": "#1b2633",
          "--nb-sf-social-hover-bg": "#fcf6ea",
          "--nb-sf-scrim": "rgba(252, 246, 234, 0.45)",
          "--nb-sf-chip-border": "rgba(40, 64, 92, 0.5)",
          "--nb-sf-chip-bg": "rgba(252, 246, 234, 0.9)",
          "--nb-sf-chip-fg": "#1b2633",
          "--nb-sf-chip-active-bg": "#1b2633",
          "--nb-sf-chip-active-fg": "#fcf6ea",
          "--nb-sf-chip-idle-fg": "#2d4054",
          "--nb-sf-chip-idle-hover": "#e8e0cf",
        } as React.CSSProperties)
      : ({
          "--nb-sf-bg": "#f8f4ea",
          "--nb-sf-fg": "#241e1b",
          "--nb-sf-border": "#dfd6c5",
          "--nb-sf-heading": "#241e1b",
          "--nb-sf-body": "#493f3a",
          "--nb-sf-muted": "#63564f",
          "--nb-sf-link": "#3d342f",
          "--nb-sf-link-hover": "#9c3b61",
          "--nb-sf-legal": "#4a3e38",
          "--nb-sf-input-border": "#d89bb0",
          "--nb-sf-input-bg": "rgba(251, 248, 241, 0.95)",
          "--nb-sf-input-fg": "#241e1b",
          "--nb-sf-input-placeholder": "#8c7e76",
          "--nb-sf-input-focus": "#c95d82",
          "--nb-sf-btn-border": "#d97e9b",
          "--nb-sf-btn-bg": "#df8aa5",
          "--nb-sf-btn-fg": "#241e1b",
          "--nb-sf-btn-hover": "#d17492",
          "--nb-sf-social-border": "#e6b6c6",
          "--nb-sf-social-bg": "rgba(251, 248, 241, 0.85)",
          "--nb-sf-social-fg": "#c95d82",
          "--nb-sf-social-hover-bg": "#fbe2ea",
          "--nb-sf-scrim": "rgba(248, 244, 234, 0.88)",
          "--nb-sf-chip-border": "#d9c8bd",
          "--nb-sf-chip-bg": "rgba(251, 248, 241, 0.92)",
          "--nb-sf-chip-fg": "#241e1b",
          "--nb-sf-chip-active-bg": "#c95d82",
          "--nb-sf-chip-active-fg": "#fff8fa",
          "--nb-sf-chip-idle-fg": "#574942",
          "--nb-sf-chip-idle-hover": "#f4e6eb",
        } as React.CSSProperties);

  const themeTone = {
    rootBg: "bg-[var(--nb-sf-bg)] text-[var(--nb-sf-fg)]",
    border: "border-[var(--nb-sf-border)]",
    heading: "text-[var(--nb-sf-heading)]",
    body: "text-[var(--nb-sf-body)]",
    muted: "text-[var(--nb-sf-muted)]",
    link: "text-[var(--nb-sf-link)] hover:text-[var(--nb-sf-link-hover)] hover:underline",
    legal: "text-[var(--nb-sf-legal)] hover:text-[var(--nb-sf-link-hover)] underline underline-offset-4",
    input:
      "border-[var(--nb-sf-input-border)] bg-[var(--nb-sf-input-bg)] text-[var(--nb-sf-input-fg)] placeholder:text-[var(--nb-sf-input-placeholder)] focus:border-[var(--nb-sf-input-focus)]",
    button:
      "border-[var(--nb-sf-btn-border)] bg-[var(--nb-sf-btn-bg)] text-[var(--nb-sf-btn-fg)] hover:bg-[var(--nb-sf-btn-hover)]",
    social:
      "border-[var(--nb-sf-social-border)] bg-[var(--nb-sf-social-bg)] text-[var(--nb-sf-social-fg)] hover:border-[var(--nb-sf-input-focus)] hover:bg-[var(--nb-sf-social-hover-bg)]",
    scrim: "bg-[var(--nb-sf-scrim)] backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none",
    chipBar:
      "border-[var(--nb-sf-chip-border)] bg-[var(--nb-sf-chip-bg)] text-[var(--nb-sf-chip-fg)]",
    chipActive: "bg-[var(--nb-sf-chip-active-bg)] text-[var(--nb-sf-chip-active-fg)]",
    chipIdle:
      "text-[var(--nb-sf-chip-idle-fg)] hover:bg-[var(--nb-sf-chip-idle-hover)]",
  };

  const defaultBrandNode = (
    <span className="inline-flex items-center gap-2.5">
      {isMeadow ? (
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center border-2 border-[var(--nb-sf-input-border)] bg-[var(--nb-sf-input-bg)] text-[var(--nb-sf-heading)]"
        >
          <span className="grid grid-cols-3 gap-0.5">
            <span className="h-1.5 w-1.5 bg-[var(--nb-sf-heading)]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[var(--nb-sf-heading)]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[var(--nb-accent)]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[var(--nb-sf-heading)]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[var(--nb-sf-heading)]" />
          </span>
        </span>
      ) : null}
      <span
        className={cn(
          "nb-font-display tracking-wide",
          isSakura
            ? "text-2xl font-bold uppercase tracking-[0.12em] sm:text-3xl"
            : "text-xl font-bold sm:text-2xl",
          themeTone.heading,
        )}
      >
        NIBBLE
      </span>
    </span>
  );

  const meta = VARIANT_META[activeVariant];

  return (
    <footer
      data-slot="pixel-scenic-footer"
      data-variant={activeVariant}
      data-bit-depth={activeBitDepth}
      data-locale={locale}
      style={scenicVars}
      className={cn(
        "relative w-full overflow-x-clip overflow-y-hidden border-t-2",
        themeTone.rootBg,
        themeTone.border,
        className,
      )}
      {...rest}
    >
      {/* Full-bleed animated pixel art canvas backdrop */}
      <PixelScenicCanvas
        variant={activeVariant}
        bitDepth={activeBitDepth}
        animated={animated}
        aria-label={isVi ? meta.altVi : meta.altEn}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Delicate edge & left-column gradient scrims on richly detailed presets to ensure crisp legibility while preserving open center/right artwork */}
      {useEditorialBands ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-40"
            style={{
              background:
                "linear-gradient(180deg, rgba(10, 10, 18, 0.56) 0%, rgba(10, 10, 18, 0.2) 55%, rgba(10, 10, 18, 0) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-[62%] max-w-[540px]"
            style={{
              background:
                "linear-gradient(90deg, rgba(10, 10, 18, 0.68) 0%, rgba(10, 10, 18, 0.44) 56%, rgba(10, 10, 18, 0) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-44"
            style={{
              background:
                "linear-gradient(0deg, rgba(10, 10, 18, 0.66) 0%, rgba(10, 10, 18, 0.24) 58%, rgba(10, 10, 18, 0) 100%)",
            }}
          />
        </>
      ) : null}

      {/* Responsive editorial content overlay */}
      <div
        className="relative z-10 mx-auto flex min-h-[440px] w-full max-w-6xl flex-col justify-between gap-12 px-5 pt-9 pb-5 sm:min-h-[540px] sm:px-8 sm:pt-12 sm:pb-6 lg:min-h-[600px] lg:px-12 lg:pt-14 lg:pb-7"
        style={useEditorialBands ? { textShadow: "0 1px 3px rgba(0, 0, 0, 0.72)" } : undefined}
      >
        {/* Top section: Brand + Tagline (+ optional Newsletter) | Links */}
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          {/* Left column: Brand + Tagline + Newsletter */}
          <div className={cn("max-w-sm rounded-none p-2 sm:p-0", themeTone.scrim)}>
            <div>{brand ?? defaultBrandNode}</div>
            <p className={cn("mt-3 text-sm leading-relaxed", themeTone.body)}>
              {resolvedTagline}
            </p>

            {effectiveShowNewsletter ? (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-5 flex flex-col gap-2"
                aria-label={isVi ? "Đăng ký bản tin" : "Newsletter subscription"}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                  <label htmlFor="nb-scenic-email" className="sr-only">
                    {isVi ? "Địa chỉ email" : "Email address"}
                  </label>
                  <input
                    id="nb-scenic-email"
                    type="email"
                    value={email}
                    disabled={status === "subscribed"}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (status === "error") {
                        setStatus("idle");
                        setErrorMsg("");
                      }
                    }}
                    placeholder={
                      isVi ? "Nhập email của bạn" : "Enter your email"
                    }
                    aria-invalid={status === "error" ? "true" : undefined}
                    className={cn(
                      "min-w-0 flex-1 border px-3.5 py-2 text-base sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] transition-colors disabled:opacity-65",
                      themeTone.input,
                    )}
                  />
                  <button
                    type="submit"
                    disabled={status === "subscribed"}
                    className={cn(
                      "nb-interactive inline-flex shrink-0 items-center justify-center gap-1.5 border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-default",
                      themeTone.button,
                    )}
                  >
                    {status === "subscribed" ? (
                      <>
                        <CheckIcon size={14} />
                        <span>{isVi ? "Đã đăng ký!" : "Subscribed!"}</span>
                      </>
                    ) : (
                      <>
                        <span>{isVi ? "Đăng ký" : "Subscribe"}</span>
                        <ArrowRightIcon size={14} />
                      </>
                    )}
                  </button>
                </div>

                {status === "error" && errorMsg ? (
                  <p role="alert" className={cn("text-xs font-medium", isScenicDark ? "text-[var(--nb-screen-red)]" : "text-[var(--nb-danger)]")}>
                    {errorMsg}
                  </p>
                ) : null}

                {status === "subscribed" ? (
                  <p role="status" className={cn("text-xs font-medium", isScenicDark ? "text-[var(--nb-screen-gold)]" : "text-[var(--nb-sf-social-fg)]")}>
                    {isVi
                      ? "Cảm ơn bạn đã đăng ký nhận tin mới!"
                      : "Thanks for subscribing to updates!"}
                  </p>
                ) : null}
              </form>
            ) : null}
          </div>

          {/* Right column: multi-column sitemap (meadow-sky) or editorial horizontal nav (sakura/night) */}
          {isMeadow ? (
            <nav
              aria-label={isVi ? "Liên kết chân trang" : "Footer navigation"}
              className={cn(
                "grid grid-cols-2 gap-x-8 gap-y-6 p-2 sm:grid-cols-3 sm:gap-x-10 sm:p-0 lg:gap-x-14",
                themeTone.scrim,
              )}
            >
              {resolvedColumns.map((col) => (
                <div key={col.title}>
                  <h3 className={cn("text-sm font-bold", themeTone.heading)}>
                    {col.title}
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {col.links.map((item) => (
                      <li key={`${col.title}-${item.label}`}>
                        <a
                          href={item.href}
                          className={cn("text-sm transition-colors", themeTone.link)}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ) : (
            <nav
              aria-label={isVi ? "Liên kết chân trang" : "Footer navigation"}
              className={cn(
                "flex flex-wrap items-center gap-x-6 gap-y-2.5 p-2 sm:p-0 md:justify-end",
                themeTone.scrim,
              )}
            >
              {resolvedNavLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={cn("text-sm transition-colors", themeTone.link)}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
        </div>

        {/* Bottom section: matches Reference Image 1 & 2 whitespace rhythm */}
        <div className="flex flex-col gap-6">
          {!isMeadow ? (
            <div className={cn("max-w-xs p-2 sm:p-0", themeTone.scrim)}>
              <h3 className={cn("text-base font-bold", themeTone.heading)}>
                {isVi ? "Kết nối với chúng tôi" : "Stay In Touch"}
              </h3>
              <p className={cn("mt-1.5 text-xs leading-relaxed", themeTone.muted)}>
                {isVi
                  ? "Theo dõi để nhận cập nhật, ý tưởng và phiên bản mới."
                  : "Follow us for updates, insights and new releases."}
              </p>
              <div className="mt-3.5 flex items-center gap-2.5">
                {resolvedSocials.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    className={cn(
                      "nb-interactive inline-flex h-8 w-8 items-center justify-center border transition-colors",
                      themeTone.social,
                    )}
                  >
                    {renderSocialIcon(item.icon)}
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          {isMeadow ? (
            <div
              className={cn(
                "flex flex-col gap-3 p-2 sm:flex-row sm:items-end sm:justify-between sm:p-0",
                themeTone.scrim,
              )}
            >
              <p className="text-xs font-medium text-[var(--nb-sf-legal)]">
                {resolvedCopyright}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:pb-28">
                {resolvedLegalLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className={cn("text-xs font-medium transition-colors", themeTone.legal)}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                "flex max-w-md flex-col gap-2 p-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:p-0",
                themeTone.scrim,
              )}
            >
              <p className={cn("text-xs", themeTone.muted)}>
                {resolvedCopyright}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {resolvedLegalLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className={cn("text-xs font-medium transition-colors", themeTone.legal)}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          )}

          {interactiveSwitcher ? (
            <div
              role="group"
              aria-label={isVi ? "Tùy chọn phong cảnh" : "Scene controls"}
              className={cn(
                "flex max-w-full flex-col gap-1.5 self-start border p-1.5 lg:flex-row lg:items-center lg:gap-1.5",
                themeTone.chipBar,
              )}
              style={{ textShadow: "none" }}
            >
              <div className="flex flex-wrap items-center gap-0.5 lg:flex-nowrap" role="group" aria-label={isVi ? "Chọn phong cảnh" : "Variant"}>
                {SCENIC_VARIANT_ORDER.map((v) => {
                  const selected = activeVariant === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleVariantChange(v)}
                      className={cn(
                        "cursor-pointer whitespace-nowrap px-2 py-1 text-[10.5px] font-medium transition-colors",
                        selected ? themeTone.chipActive : themeTone.chipIdle,
                      )}
                    >
                      {isVi ? VARIANT_META[v].labelVi : VARIANT_META[v].labelEn}
                    </button>
                  );
                })}
              </div>

              <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-current opacity-25 lg:inline-block" />

              <div className="flex flex-wrap items-center gap-0.5 lg:flex-nowrap" role="group" aria-label={isVi ? "Độ sâu pixel" : "Bit depth"}>
                {(["8bit", "16bit", "32bit", "64bit"] as const).map((depth) => {
                  const selected = activeBitDepth === depth;
                  const label =
                    depth === "8bit"
                      ? "8-bit"
                      : depth === "16bit"
                        ? "16-bit"
                        : depth === "32bit"
                          ? "32-bit"
                          : "64-bit";
                  return (
                    <button
                      key={depth}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleBitDepthChange(depth)}
                      className={cn(
                        "cursor-pointer whitespace-nowrap px-1.5 py-1 font-mono text-[10.5px] font-medium transition-colors",
                        selected ? themeTone.chipActive : themeTone.chipIdle,
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
