/**
 * @registry
 * name="pixel-scenic-footer"
 * type="block"
 * title="Pixel Scenic Footer"
 * description="Reusable animated 8-bit/16-bit/32-bit/64-bit pixel-art scenic footer and canvas block with Bayer 4x4 dithering and 60fps Canvas 2D motion across three curated presets (meadow-sky, sakura-pagoda, night-cottage grand ancient Chinese temple), working newsletter form, bilingual EN/VI labels, and SSR/jsdom-safe fallback."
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

  return { base: buf.toCanvas(), pondReflectSource: reflectSrc, stars, lanterns };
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
      ctx.save();
      ctx.globalAlpha = clamp(0.46 - depth * 0.24, 0.14, 0.46);
      ctx.drawImage(layers.pondReflectSource, 0, srcY, w, sliceH, shift, y, w, sliceH);
      ctx.restore();
    }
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

    return startViewportRafLoop({
      element: canvas,
      enabled: shouldAnimate,
      targetFps: 24,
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

  const scenicVars: React.CSSProperties = isNight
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
                  <p role="alert" className={cn("text-xs font-medium", isNight ? "text-[var(--nb-screen-red)]" : "text-[var(--nb-danger)]")}>
                    {errorMsg}
                  </p>
                ) : null}

                {status === "subscribed" ? (
                  <p role="status" className={cn("text-xs font-medium", isNight ? "text-[var(--nb-screen-gold)]" : "text-[var(--nb-sf-social-fg)]")}>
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
