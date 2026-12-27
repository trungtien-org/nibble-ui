/**
 * @registry
 * name="pixel-scenic-footer"
 * type="block"
 * title="Pixel Scenic Footer"
 * description="Reusable animated 8-bit/16-bit/32-bit pixel-art scenic footer and canvas block with Bayer 4x4 dithering and 60fps Canvas 2D motion across three curated presets (meadow-sky, sakura-pagoda, night-cottage), working newsletter form, bilingual EN/VI labels, and SSR/jsdom-safe fallback."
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
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelScenicVariant = "meadow-sky" | "sakura-pagoda" | "night-cottage";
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

  return {
    sky: skyBuf.toCanvas(),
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

  return {
    base: buf.toCanvas(),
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
/* Scene 3: Night Cottage (Dithered Starry Sky, Glowing Cabin, Fireflies)     */
/* -------------------------------------------------------------------------- */

const NIGHT_SKY_STOPS: readonly RGB[] = [
  hexToRgb("#080c20"),
  hexToRgb("#11193b"),
  hexToRgb("#1c2b59"),
  hexToRgb("#2b3f74"),
  hexToRgb("#3c5286"),
];
const NIGHT_MTN_FAR = hexToRgb("#121a38");
const NIGHT_MTN_NEAR = hexToRgb("#172442");
const NIGHT_HILL_BACK = hexToRgb("#14282b");
const NIGHT_HILL_FRONT = hexToRgb("#1c3633");
const NIGHT_GRASS_TIP = hexToRgb("#2a4a3f");
const NIGHT_MOON = hexToRgb("#fef6d8");
const NIGHT_MOON_HALO = hexToRgb("#6e7fa8");
const NIGHT_ROOF_DARK = hexToRgb("#1e2130");
const NIGHT_ROOF_LIGHT = hexToRgb("#31364f");
const NIGHT_WALL_SHADE = hexToRgb("#2a2630");
const NIGHT_WALL_LIT = hexToRgb("#4f3e34");
const NIGHT_TIMBER = hexToRgb("#1c171b");
const NIGHT_WINDOW = hexToRgb("#fde68a");
const NIGHT_WINDOW_WARM = hexToRgb("#f59e0b");
const NIGHT_PINE_DARK = hexToRgb("#0e1c20");
const NIGHT_PINE_LIGHT = hexToRgb("#1c3334");
const NIGHT_PATH = hexToRgb("#3b3a36");

interface NightStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  big: boolean;
}

interface NightLayers {
  base: HTMLCanvasElement | null;
  stars: NightStar[];
}

function buildNightLayers(w: number, h: number): NightLayers {
  const buf = new PixelBuffer(w, h);

  // 1) Deep Bayer-dithered indigo sky
  for (let y = 0; y < h; y++) {
    const t = clamp((y / h) * 1.18, 0, 1);
    for (let x = 0; x < w; x++) {
      const base = ditherPick(t, x, y, NIGHT_SKY_STOPS);
      buf.set(x, y, base);
    }
  }

  // 2) Crescent moon + dithered soft silver halo (placed cleanly in clear sky between brand & nav)
  const mx = 228;
  const my = 68;
  for (let y = Math.floor((my - 44) * buf.sy); y <= Math.ceil((my + 44) * buf.sy); y++) {
    for (let x = Math.floor((mx - 44) * buf.sx); x <= Math.ceil((mx + 44) * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const vy = (y / h) * VIRTUAL_H;
      const d = Math.hypot(vx - mx, vy - my);
      if (d > 13.5 && d < 42) {
        const density = Math.pow(1 - (d - 13.5) / 28.5, 2.3) * 0.55;
        buf.ditherSet(x, y, NIGHT_MOON_HALO, density);
      }
    }
  }
  // Draw true crescent by skipping pixels inside the shadow cutout so dithered sky shows seamlessly!
  const moonR = 13;
  const shadowCx = mx + 6.2;
  const shadowCy = my - 3.0;
  const shadowR = 11.2;
  for (let y = Math.floor((my - moonR - 1) * buf.sy); y <= Math.ceil((my + moonR + 1) * buf.sy); y++) {
    const vy = (y / h) * VIRTUAL_H;
    for (let x = Math.floor((mx - moonR - 1) * buf.sx); x <= Math.ceil((mx + moonR + 1) * buf.sx); x++) {
      const vx = (x / w) * VIRTUAL_W;
      const inOuter = Math.hypot(vx - mx, vy - my) <= moonR;
      const inInner = Math.hypot(vx - shadowCx, vy - shadowCy) <= shadowR;
      if (inOuter && !inInner) {
        buf.set(x, y, NIGHT_MOON);
      }
    }
  }

  // 3) Layered mountain silhouettes
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const farY = 188 - Math.sin(vx * 0.017) * 18 - Math.cos(vx * 0.043 + 1.2) * 8;
    const nearY = 204 - Math.sin(vx * 0.023 + 2.4) * 14 - Math.cos(vx * 0.051) * 6;
    for (let y = Math.round(farY * buf.sy); y < h; y++) {
      buf.set(x, y, NIGHT_MTN_FAR);
    }
    for (let y = Math.round(nearY * buf.sy); y < h; y++) {
      buf.set(x, y, NIGHT_MTN_NEAR);
    }
  }

  // 4) Rolling night meadow hills
  for (let x = 0; x < w; x++) {
    const vx = (x / w) * VIRTUAL_W;
    const backY = 222 - Math.sin(vx * 0.014 + 0.5) * 9;
    const frontY = 236 - Math.cos(vx * 0.019 - 0.6) * 7;
    for (let y = Math.round(backY * buf.sy); y < h; y++) {
      buf.set(x, y, NIGHT_HILL_BACK);
    }
    const fy = Math.round(frontY * buf.sy);
    for (let y = fy; y < h; y++) {
      const n = hash2(x, y, 811);
      buf.set(x, y, n > 0.92 ? NIGHT_GRASS_TIP : NIGHT_HILL_FRONT);
    }
    buf.set(x, fy, NIGHT_GRASS_TIP);
  }

  // Curving stepping-stone path leading from cottage door
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const px = 368 - t * 34 + Math.sin(t * Math.PI) * 10;
    const py = 239 + t * 29;
    buf.discV(px, py, 3.8 + t * 2.2, 1.5 + t * 0.6, NIGHT_PATH);
  }

  // Bayer-dithered warm golden light pool cast on the meadow in front of the cottage
  for (let vy = 228; vy <= 264; vy++) {
    for (let vx = 328; vx <= 416; vx++) {
      const dx = (vx - 368) / 42;
      const dy = (vy - 242) / 18;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        const glow = Math.pow(1 - d2, 1.7) * 0.58;
        const x = buf.toX(vx);
        const y = buf.toY(vy);
        if (glow > bayerAt(x, y)) {
          buf.set(x, y, NIGHT_WINDOW_WARM, 140);
        }
      }
    }
  }

  // 5) Dark spruce trees framing the cottage
  const drawPine = (vx: number, baseY: number, height: number, width: number) => {
    buf.rect(vx - 1.4, baseY - 6, 2.8, 7, NIGHT_TIMBER);
    const tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const topY = baseY - height + t * (height * 0.2);
      const tierH = height * 0.34;
      const tierW = width * (0.45 + t * 0.22);
      for (let dy = 0; dy <= tierH; dy++) {
        const hw = (dy / tierH) * tierW;
        buf.lineV(vx - hw, topY + dy, vx + hw, topY + dy, NIGHT_PINE_DARK, 1.0);
        buf.lineV(vx, topY + dy, vx + hw * 0.65, topY + dy, NIGHT_PINE_LIGHT, 0.8);
      }
    }
  };
  drawPine(288, 238, 42, 13);
  drawPine(306, 240, 32, 10);
  drawPine(432, 239, 46, 15);
  drawPine(454, 242, 36, 12);
  drawPine(38, 238, 28, 9);

  // 6) Cozy wooden cottage
  const cx = 338;
  const cy = 205;
  const cw = 64;
  const ch = 34;
  // Stone chimney
  buf.rect(cx + 46, cy - 19, 8, 20, hexToRgb("#3a3c4a"));
  buf.rect(cx + 45, cy - 20, 10, 3, hexToRgb("#4f5266"));
  // Walls (warm lit right side, cool moonlit left)
  buf.rect(cx + 4, cy, cw - 8, ch, NIGHT_WALL_SHADE);
  buf.rect(cx + 28, cy, 32, ch, NIGHT_WALL_LIT);
  // Timber beams
  buf.rect(cx + 4, cy, 3, ch, NIGHT_TIMBER);
  buf.rect(cx + cw - 7, cy, 3, ch, NIGHT_TIMBER);
  buf.rect(cx + 4, cy + 16, cw - 8, 2.2, NIGHT_TIMBER);
  // Pitched gabled roof
  for (let dy = 0; dy <= 16; dy++) {
    const t = dy / 16;
    const hw = 10 + t * (cw * 0.5 + 4);
    const y = cy - 15 + dy;
    buf.lineV(cx + cw * 0.5 - hw, y, cx + cw * 0.5 + hw, y, dy % 3 === 0 ? NIGHT_ROOF_LIGHT : NIGHT_ROOF_DARK, 1.0);
  }
  buf.lineV(cx - 4, cy + 1, cx + cw + 4, cy + 1, NIGHT_TIMBER, 1.6);
  // Arched wooden door + porch awning
  buf.rect(cx + 26, cy + 18, 12, 16, NIGHT_TIMBER);
  buf.rect(cx + 28, cy + 20, 8, 14, hexToRgb("#543929"));
  buf.rect(cx + 34, cy + 26, 1.5, 1.5, NIGHT_WINDOW);
  // Glowing multi-pane windows
  const drawWindow = (wx: number, wy: number) => {
    buf.rect(wx - 1, wy - 1, 13, 12, NIGHT_TIMBER);
    buf.rect(wx, wy, 11, 10, NIGHT_WINDOW_WARM);
    buf.rect(wx + 1, wy + 1, 9, 8, NIGHT_WINDOW);
    buf.lineV(wx + 5.5, wy, wx + 5.5, wy + 10, NIGHT_TIMBER, 1.0);
    buf.lineV(wx, wy + 5, wx + 11, wy + 5, NIGHT_TIMBER, 1.0);
  };
  drawWindow(cx + 11, cy + 11);
  drawWindow(cx + 42, cy + 11);
  // Hanging porch lantern
  buf.lineV(cx + 23, cy + 18, cx + 23, cy + 21, NIGHT_TIMBER, 0.8);
  buf.rect(cx + 22, cy + 21, 2.5, 3, NIGHT_WINDOW);

  // Deterministic twinkling stars
  const stars: NightStar[] = [];
  for (let i = 0; i < 66; i++) {
    const sx = 8 + hash2(i, 1, 1409) * (VIRTUAL_W - 16);
    const sy = 8 + hash2(i, 2, 1423) * 165;
    if (Math.hypot(sx - mx, sy - my) < 28) continue;
    stars.push({
      x: sx,
      y: sy,
      phase: hash2(i, 3, 1427) * Math.PI * 2,
      speed: 1.5 + hash2(i, 4, 1429) * 3.0,
      big: i % 9 === 0,
    });
  }

  return { base: buf.toCanvas(), stars };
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
    ctx.fillStyle = pulse > 0.78 ? "#fef9c3" : "#cbd5f5";
    ctx.fillRect(ix, iy, p, p);
    if (s.big && pulse > 0.65) {
      ctx.fillStyle = "rgba(254, 249, 195, 0.7)";
      ctx.fillRect(ix - p, iy, p, p);
      ctx.fillRect(ix + p, iy, p, p);
      ctx.fillRect(ix, iy - p, p, p);
      ctx.fillRect(ix, iy + p, p, p);
    }
  }

  // Periodic graceful shooting star streaking across upper sky
  const meteorCycle = timeSec % 7.5;
  if (meteorCycle < 1.15) {
    const progress = meteorCycle / 1.15;
    const headX = 115 + progress * 145;
    const headY = 22 + progress * 58;
    for (let t = 0; t < 16; t++) {
      const fade = (1 - t / 16) * (1 - Math.abs(progress - 0.45) * 1.4);
      if (fade <= 0.05) continue;
      ctx.fillStyle = `rgba(254, 243, 199, ${clamp(fade, 0, 1).toFixed(2)})`;
      ctx.fillRect(Math.round((headX - t * 2.6) * sx), Math.round((headY - t * 1.05) * sy), p, p);
    }
  }

  // Rising chimney smoke puffs
  for (let i = 0; i < 6; i++) {
    const t = (timeSec * 0.22 + i * 0.17) % 1;
    const smX = 388 + Math.sin(t * Math.PI * 2 + i) * 6 + t * 16;
    const smY = 183 - t * 44;
    const r = (2 + t * 4.5) * sx;
    const alpha = clamp((1 - t) * 0.55, 0, 0.55);
    ctx.fillStyle = `rgba(203, 213, 235, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(smX * sx - r * 0.5), Math.round(smY * sy - r * 0.4), Math.max(p, Math.round(r)), Math.max(p, Math.round(r * 0.8)));
  }

  // Soft flickering warm window aura
  const flicker = 0.08 + Math.sin(timeSec * 5.2) * 0.03;
  ctx.fillStyle = `rgba(253, 224, 71, ${flicker.toFixed(3)})`;
  ctx.fillRect(Math.round(344 * sx), Math.round(212 * sy), Math.round(22 * sx), Math.round(18 * sy));
  ctx.fillRect(Math.round(375 * sx), Math.round(212 * sy), Math.round(22 * sx), Math.round(18 * sy));

  // Wandering golden-lime fireflies over the night meadow
  for (let i = 0; i < 22; i++) {
    const fx = 64 + ((i * 37) % 390) + Math.sin(timeSec * (0.7 + (i % 4) * 0.18) + i) * 14;
    const fy = 226 + (i % 5) * 8 + Math.cos(timeSec * (0.9 + (i % 3) * 0.2) + i * 1.4) * 6;
    const glow = (Math.sin(timeSec * 3.1 + i * 2.2) + 1) * 0.5;
    if (glow < 0.22) continue;
    const ix = Math.round(fx * sx);
    const iy = Math.round(fy * sy);
    ctx.fillStyle = `rgba(253, 230, 138, ${(glow * 0.92).toFixed(2)})`;
    ctx.fillRect(ix, iy, p, p);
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
    labelEn: "Night Cottage",
    labelVi: "Nhà gỗ đêm sao",
    fallbackBg: "linear-gradient(180deg, #080c20 0%, #1c2b59 68%, #1c3633 100%)",
    altEn: "Animated pixel art starry night sky with crescent moon, glowing wooden cottage, rising chimney smoke, and wandering fireflies",
    altVi: "Phong cảnh pixel đêm sao trăng lưỡi liềm, ngôi nhà gỗ sáng đèn, khói bay và đom đóm",
  },
};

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

    const meadow = variant === "meadow-sky" ? buildMeadowLayers(w, h) : null;
    const sakura = variant === "sakura-pagoda" ? buildSakuraLayers(w, h) : null;
    const night = variant === "night-cottage" ? buildNightLayers(w, h) : null;

    const renderFrame = (timeSec: number) => {
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      if (variant === "meadow-sky" && meadow) {
        drawMeadowFrame(ctx, w, h, timeSec, meadow);
      } else if (variant === "sakura-pagoda" && sakura) {
        drawSakuraFrame(ctx, w, h, timeSec, sakura);
      } else if (night) {
        drawNightFrame(ctx, w, h, timeSec, night);
      }
    };

    if (!shouldAnimate) {
      renderFrame(2.4);
      return;
    }

    let rafId = 0;
    const startAt = typeof performance !== "undefined" ? performance.now() : Date.now();

    const tick = (now: number) => {
      const elapsed = Math.max(0, (now - startAt) / 1000);
      renderFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    renderFrame(0);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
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

  const effectiveShowNewsletter = showNewsletter ?? isSakura;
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

  const themeTone = isNight
    ? {
        rootBg: "bg-[#080c20] text-[#f5f0e1]",
        border: "border-[#2f3d66]",
        heading: "text-[#fbf6e9]",
        body: "text-[#c4cee6]",
        muted: "text-[#9cb0d9]",
        link: "text-[#e5ecfa] hover:text-[#fde68a]",
        legal: "text-[#d6e0f5] hover:text-[#fde68a]",
        input: "border-[#4b5d8f] bg-[#101833]/85 text-[#f5f0e1] placeholder:text-[#8e9ec4] focus:border-[#fbbf24]",
        button: "border-[#fbbf24] bg-[#fbbf24] text-[#17141f] hover:bg-[#fde047]",
        social: "border-[#3c4d7a] bg-[#111a38]/75 text-[#fde68a] hover:border-[#fbbf24] hover:bg-[#1a2854]",
        scrim: "bg-[#080c20]/65 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none",
        chipBar: "border-[#33436e] bg-[#0b122b]/85 text-[#e5ecfa]",
        chipActive: "bg-[#fbbf24] text-[#17141f]",
        chipIdle: "text-[#b6c4e4] hover:bg-[#1b2952]",
      }
    : isMeadow
      ? {
          rootBg: "bg-[#629ad7] text-[#1c2836]",
          border: "border-[#3d6ea8]",
          heading: "text-[#1b2633]",
          body: "text-[#223244]",
          muted: "text-[#2b3e52]",
          link: "text-[#1d2d3e] hover:text-[#0f172a] hover:underline",
          legal: "text-[#2d3430] hover:text-[#111613] underline underline-offset-4",
          input: "border-[#28405c] bg-[#fcf6ea]/95 text-[#1b2633] placeholder:text-[#5c6f82] focus:border-[#1b2633]",
          button: "border-[#1b2633] bg-[#1b2633] text-[#fcf6ea] hover:bg-[#2c3c4f]",
          social: "border-[#28405c]/45 bg-[#fcf6ea]/80 text-[#1b2633] hover:bg-[#fcf6ea]",
          scrim: "bg-[#fcf6ea]/45 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none",
          chipBar: "border-[#28405c]/50 bg-[#fcf6ea]/90 text-[#1b2633]",
          chipActive: "bg-[#1b2633] text-[#fcf6ea]",
          chipIdle: "text-[#2d4054] hover:bg-[#e8e0cf]",
        }
      : {
          rootBg: "bg-[#f8f4ea] text-[#241e1b]",
          border: "border-[#dfd6c5]",
          heading: "text-[#241e1b]",
          body: "text-[#493f3a]",
          muted: "text-[#63564f]",
          link: "text-[#3d342f] hover:text-[#9c3b61]",
          legal: "text-[#4a3e38] hover:text-[#9c3b61] underline underline-offset-4",
          input: "border-[#d89bb0] bg-[#fbf8f1]/95 text-[#241e1b] placeholder:text-[#8c7e76] focus:border-[#c95d82]",
          button: "border-[#d97e9b] bg-[#df8aa5] text-[#241e1b] hover:bg-[#d17492]",
          social: "border-[#e6b6c6] bg-[#fbf8f1]/85 text-[#c95d82] hover:border-[#c95d82] hover:bg-[#fbe2ea]",
          scrim: "bg-[#f8f4ea]/88 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none",
          chipBar: "border-[#d9c8bd] bg-[#fbf8f1]/92 text-[#241e1b]",
          chipActive: "bg-[#c95d82] text-[#fff8fa]",
          chipIdle: "text-[#574942] hover:bg-[#f4e6eb]",
        };

  const defaultBrandNode = (
    <span className="inline-flex items-center gap-2.5">
      {isMeadow ? (
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center border-2 border-[#2a425e] bg-[#fcf6ea] text-[#1b2633]"
        >
          <span className="grid grid-cols-3 gap-0.5">
            <span className="h-1.5 w-1.5 bg-[#1b2633]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[#1b2633]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[#e87752]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[#1b2633]" />
            <span className="h-1.5 w-1.5 bg-transparent" />
            <span className="h-1.5 w-1.5 bg-[#1b2633]" />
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
      className={cn(
        "relative w-full overflow-x-hidden overflow-y-hidden border-t-2",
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

      {/* Responsive editorial content overlay */}
      <div className="relative z-10 mx-auto flex min-h-[440px] w-full max-w-6xl flex-col justify-between gap-12 px-5 pt-9 pb-5 sm:min-h-[540px] sm:px-8 sm:pt-12 sm:pb-6 lg:min-h-[600px] lg:px-12 lg:pt-14 lg:pb-7">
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
                      "min-w-0 flex-1 border px-3.5 py-2 text-sm outline-none transition-colors disabled:opacity-65",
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
                  <p role="alert" className={cn("text-xs font-medium", isNight ? "text-[#fca5a5]" : "text-[#a62b4d]")}>
                    {errorMsg}
                  </p>
                ) : null}

                {status === "subscribed" ? (
                  <p role="status" className={cn("text-xs font-medium", isNight ? "text-[#fde68a]" : "text-[#9c3b61]")}>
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
              <p className="text-xs font-medium text-[#1e291a]">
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
                "flex flex-wrap items-center gap-2 self-start border p-1.5",
                themeTone.chipBar,
              )}
            >
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label={isVi ? "Chọn phong cảnh" : "Variant"}>
                {(["meadow-sky", "sakura-pagoda", "night-cottage"] as const).map((v) => {
                  const selected = activeVariant === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleVariantChange(v)}
                      className={cn(
                        "cursor-pointer px-2 py-1 text-[11px] font-medium transition-colors",
                        selected ? themeTone.chipActive : themeTone.chipIdle,
                      )}
                    >
                      {isVi ? VARIANT_META[v].labelVi : VARIANT_META[v].labelEn}
                    </button>
                  );
                })}
              </div>

              <span aria-hidden="true" className="hidden h-4 w-px bg-current opacity-25 sm:inline-block" />

              <div className="flex items-center gap-1" role="group" aria-label={isVi ? "Độ sâu pixel" : "Bit depth"}>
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
                        "cursor-pointer px-2 py-1 font-mono text-[11px] font-medium transition-colors",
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
