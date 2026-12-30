/**
 * @registry
 * name="pixel-painting"
 * type="block"
 * title="Pixel Painting"
 * description="Museum-framed animated pixel art paintings (solar cosmos, lunar phase, saturn & rings, world tree, sky island, eclipse citadel, sunlit ruins, hex wave orb, sun & moon sea, long way home, sunlit forest glade, spring sky well, golden blade sanctum, moebius lighthouse isle) rendered with Bayer 4x4 dithering and 3D lighting."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BAYER_4X4 } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelPaintingScene =
  | "solar-cosmos"
  | "lunar-orbit"
  | "saturn-rings"
  | "world-tree-star"
  | "sky-island"
  | "eclipse-citadel"
  | "sunlit-ruins"
  | "hex-wave-orb"
  | "twin-horizon-sea"
  | "monochrome-rain-bridge"
  | "sunlit-elf-glade"
  | "courtyard-sky-well"
  | "golden-blade-sanctum"
  | "moebius-isometric-isle";

export interface PixelPaintingProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  scene?: PixelPaintingScene;
  defaultScene?: PixelPaintingScene;
  onSceneChange?: (scene: PixelPaintingScene) => void;
  bitDepth?: PixelBitDepth;
  defaultBitDepth?: PixelBitDepth;
  framed?: boolean;
  animated?: boolean;
  interactiveSwitcher?: boolean;
  title?: string;
  subtitle?: string;
  locale?: "en" | "vi";
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Constants & Metadata                                                       */
/* -------------------------------------------------------------------------- */

const SCENE_ORDER: readonly PixelPaintingScene[] = [
  "solar-cosmos",
  "lunar-orbit",
  "saturn-rings",
  "world-tree-star",
  "sky-island",
  "eclipse-citadel",
  "sunlit-ruins",
  "hex-wave-orb",
  "twin-horizon-sea",
  "monochrome-rain-bridge",
  "sunlit-elf-glade",
  "courtyard-sky-well",
  "golden-blade-sanctum",
  "moebius-isometric-isle",
];

const BIT_DEPTH_ORDER: readonly PixelBitDepth[] = ["8bit", "16bit", "32bit", "64bit"];

const PAINTING_SIZES: Record<PixelBitDepth, { w: number; h: number }> = {
  "8bit": { w: 144, h: 90 },
  "16bit": { w: 224, h: 140 },
  "32bit": { w: 320, h: 200 },
  "64bit": { w: 480, h: 300 },
};

type RGB = readonly [number, number, number];

interface SceneMeta {
  titleEn: string;
  titleVi: string;
  subtitleEn: string;
  subtitleVi: string;
  plateNo: string;
}

const SCENE_META: Record<PixelPaintingScene, SceneMeta> = {
  "solar-cosmos": {
    titleEn: "Solar Cosmos",
    titleVi: "Vũ Trụ Mặt Trời",
    subtitleEn: "Plasma corona · Bayer 4×4 procedural study",
    subtitleVi: "Nhật hoa plasma · Nghiên cứu Bayer 4×4",
    plateNo: "NO. 01",
  },
  "lunar-orbit": {
    titleEn: "Lunar Phase",
    titleVi: "Mặt Trăng Chuyển Pha",
    subtitleEn: "Rotating 3D sphere · Phase shadow & earthshine",
    subtitleVi: "Mặt cầu 3D xoay đều · Đổ bóng pha & ánh Trái Đất",
    plateNo: "NO. 02",
  },
  "saturn-rings": {
    titleEn: "Saturn & Rings",
    titleVi: "Sao Thổ & Vành Đai",
    subtitleEn: "Ray-cast gas giant · Cassini gap & twin moons",
    subtitleVi: "Hành tinh khí 3D · Khe Cassini & hai vệ tinh",
    plateNo: "NO. 03",
  },
  "world-tree-star": {
    titleEn: "World Tree",
    titleVi: "Cây Thế Giới",
    subtitleEn: "Mythic Yggdrasil · Roots cradling a living star",
    subtitleVi: "Yggdrasil thần thoại · Bộ rễ ôm ngôi sao sống",
    plateNo: "NO. 04",
  },
  "sky-island": {
    titleEn: "Sky Island",
    titleVi: "Đảo Thiên Không",
    subtitleEn: "Floating sanctuary · Twin falls & sea of clouds",
    subtitleVi: "Đảo bay cổ tích · Thác đôi & biển mây nắng",
    plateNo: "NO. 05",
  },
  "eclipse-citadel": {
    titleEn: "Eclipse Citadel",
    titleVi: "Tháp Nhật Thực",
    subtitleEn: "Total eclipse · Diamond-ring flare & rune spire",
    subtitleVi: "Nhật thực toàn phần · Nhẫn kim cương & tháp rune",
    plateNo: "NO. 06",
  },
  "sunlit-ruins": {
    titleEn: "Sunlit Ruins",
    titleVi: "Phế Tích Đón Nắng",
    subtitleEn: "Ancient archway · Volumetric god-rays & reflection",
    subtitleVi: "Cổng vòm cổ đại · Tia nắng xiên & bóng nước",
    plateNo: "NO. 07",
  },
  "hex-wave-orb": {
    titleEn: "Hex Wave Orb",
    titleVi: "Cầu Sóng Lục Giác",
    subtitleEn: "Rotating geodesic lattice · Rim-lit dither study",
    subtitleVi: "Mạng lục giác xoay · Hiệu ứng viền sáng dither",
    plateNo: "NO. 08",
  },
  "twin-horizon-sea": {
    titleEn: "Sun & Moon Sea",
    titleVi: "Biển Nhật Nguyệt",
    subtitleEn: "Twin horizon · Sunset sun, silver moon & ocean waves",
    subtitleVi: "Giao hòa ngày đêm · Mặt trời hoàng hôn, trăng bạc & sóng biển",
    plateNo: "NO. 09",
  },
  "monochrome-rain-bridge": {
    titleEn: "Long Way Home",
    titleVi: "Đường Dài Về Nhà",
    subtitleEn: "Monochrome noir · Arched bridge, umbrella & falling snow",
    subtitleVi: "Đơn sắc khắc gỗ · Cầu vòm Nhật, ô giấy & tuyết rơi",
    plateNo: "NO. 10",
  },
  "sunlit-elf-glade": {
    titleEn: "Sunlit Forest Glade",
    titleVi: "Khu Rừng Nắng Xiên",
    subtitleEn: "Woodland clearing · God-rays, wildflowers & traveler",
    subtitleVi: "Rừng cổ thụ · Tia nắng xiên, hoa tím & lữ khách",
    plateNo: "NO. 11",
  },
  "courtyard-sky-well": {
    titleEn: "Spring Sky Well",
    titleVi: "Giếng Trời Hoa Đào",
    subtitleEn: "Octagonal eaves · Cobalt sky, sakura boughs & drifting petals",
    subtitleVi: "Giếng trời bát giác · Trời xanh, hoa anh đào & cánh rơi",
    plateNo: "NO. 12",
  },
  "golden-blade-sanctum": {
    titleEn: "Golden Blade Sanctum",
    titleVi: "Thánh Kiếm Ánh Kim",
    subtitleEn: "Obsidian chiaroscuro · Radiant blade, flare & rising embers",
    subtitleVi: "Nền đen huyền bí · Đại kiếm ánh kim, tia lóe & tro vàng",
    plateNo: "NO. 13",
  },
  "moebius-isometric-isle": {
    titleEn: "Moebius Lighthouse Isle",
    titleVi: "Đảo Hải Đăng Moebius",
    subtitleEn: "Ligne claire diorama · Striped lighthouse, whale shark & cloud pump",
    subtitleVi: "Đảo cắt lớp Isometric · Hải đăng, cá mập voi & bơm mây",
    plateNo: "NO. 14",
  },
};

/* -------------------------------------------------------------------------- */
/* Shared Math, Noise & Bayer Dither Utilities                                */
/* -------------------------------------------------------------------------- */

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function bayerAt(x: number, y: number): number {
  return (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
}

function hash2(ix: number, iy: number, seed = 0): number {
  let n =
    Math.imul(ix, 374761393) +
    Math.imul(iy, 668265263) +
    Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed = 0): number {
  return (
    valueNoise(x, y, seed) * 0.54 +
    valueNoise(x * 2.02 + 3.7, y * 2.02 - 2.1, seed + 17) * 0.29 +
    valueNoise(x * 4.05 - 5.1, y * 4.05 + 4.3, seed + 37) * 0.17
  );
}

function samplePaletteDither(ramp: readonly RGB[], value: number, x: number, y: number): RGB {
  const scaled = clamp01(value) * (ramp.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= ramp.length - 1) return ramp[ramp.length - 1];
  return frac > bayerAt(x, y) ? ramp[idx + 1] : ramp[idx];
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const c = clamp01(t);
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

function setPixel(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  rgb: RGB,
): void {
  const ix = x | 0;
  const iy = y | 0;
  if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
  const p = (iy * w + ix) * 4;
  data[p] = rgb[0];
  data[p + 1] = rgb[1];
  data[p + 2] = rgb[2];
  data[p + 3] = 255;
}

function blendPixel(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  rgb: RGB,
  alpha: number,
): void {
  const ix = x | 0;
  const iy = y | 0;
  if (ix < 0 || ix >= w || iy < 0 || iy >= h || alpha <= 0) return;
  const a = clamp01(alpha);
  const inv = 1 - a;
  const p = (iy * w + ix) * 4;
  data[p] = Math.min(255, Math.round(data[p] * inv + rgb[0] * a));
  data[p + 1] = Math.min(255, Math.round(data[p + 1] * inv + rgb[1] * a));
  data[p + 2] = Math.min(255, Math.round(data[p + 2] * inv + rgb[2] * a));
  data[p + 3] = 255;
}

function drawSparkleStar(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number,
  core: RGB,
  ray: RGB,
): void {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  setPixel(data, w, h, ix, iy, core);
  for (let k = 1; k <= radius; k++) {
    const a = (1 - k / (radius + 0.6)) * 0.9;
    blendPixel(data, w, h, ix - k, iy, ray, a);
    blendPixel(data, w, h, ix + k, iy, ray, a);
    blendPixel(data, w, h, ix, iy - k, ray, a);
    blendPixel(data, w, h, ix, iy + k, ray, a);
  }
}

function drawQuadraticTube(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  ramp: readonly RGB[],
  lightDirX: number,
  lightDirY: number,
  glowTint?: RGB,
  glowStrength = 0,
  ditherScale = 1,
): void {
  const lenEst = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
  const steps = Math.max(8, Math.ceil(lenEst * 1.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    const rad = r0 + (r1 - r0) * t;
    const rCeil = Math.ceil(rad + 1);
    const ipx = Math.floor(px);
    const ipy = Math.floor(py);

    // Tangent & perpendicular normal for cylindrical shading
    const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
    const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
    const tLen = Math.hypot(tx, ty) || 1;
    const nxBase = -ty / tLen;
    const nyBase = tx / tLen;

    for (let dy = -rCeil; dy <= rCeil; dy++) {
      const y = ipy + dy;
      if (y < 0 || y >= h) continue;
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const x = ipx + dx;
        if (x < 0 || x >= w) continue;
        const ddx = x - px;
        const ddy = y - py;
        const d = Math.hypot(ddx, ddy);
        if (d <= rad) {
          const fracR = rad > 0.2 ? (ddx * nxBase + ddy * nyBase) / rad : 0;
          const zNorm = Math.sqrt(Math.max(0, 1 - fracR * fracR));
          const lit = clamp01(
            0.34 +
              (nxBase * fracR * lightDirX + nyBase * fracR * lightDirY) * 0.45 +
              zNorm * 0.28 +
              (fbm(x * 0.16, y * 0.16, 47) - 0.5) * 0.28 * ditherScale,
          );
          let col = samplePaletteDither(ramp, lit, x, y);
          if (glowTint && glowStrength > 0) {
            const rim = clamp01((Math.abs(fracR) - 0.45) * 1.9);
            const vein = Math.pow(Math.max(0, Math.sin(t * 26 + fracR * 2.2)), 4);
            const gAmt = clamp01((rim * 0.65 + vein * 0.55) * glowStrength);
            if (gAmt > bayerAt(x, y) * 0.85) {
              col = mixRgb(col, glowTint, clamp01(gAmt));
            }
          }
          setPixel(data, w, h, x, y, col);
        }
      }
    }
  }
}

function drawLeafCluster(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  ramp: readonly RGB[],
  lightX: number,
  lightY: number,
  seed: number,
  blossomRgb?: RGB,
  blossomChance = 0,
): void {
  const x0 = Math.max(0, Math.floor(cx - rx - 3));
  const x1 = Math.min(w - 1, Math.ceil(cx + rx + 3));
  const y0 = Math.max(0, Math.floor(cy - ry - 3));
  const y1 = Math.min(h - 1, Math.ceil(cy + ry + 3));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const n = fbm(x * 0.085 + seed * 1.7, y * 0.085 - seed * 1.1, seed);
      const edgeNoise = (n - 0.5) * 0.52;
      const d = Math.hypot(dx, dy) + edgeNoise;
      if (d <= 1.0) {
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const shade = clamp01(
          0.32 +
            (dx * lightX + dy * lightY) * 0.34 +
            nz * 0.34 +
            (fbm(x * 0.22, y * 0.22, seed + 29) - 0.5) * 0.32,
        );
        let col = samplePaletteDither(ramp, shade, x, y);
        if (blossomRgb && blossomChance > 0) {
          const bNoise = hash2(x >> 1, y >> 1, seed + 97);
          const edgeBoost = d > 0.35 ? 1.25 : 0.7;
          if (bNoise > 1 - blossomChance * edgeBoost && shade > 0.38) {
            col = blossomRgb;
          }
        }
        setPixel(data, w, h, x, y, col);
      }
    }
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(() => {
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
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    return undefined;
  }, []);
  return reduced;
}

/* -------------------------------------------------------------------------- */
/* Painting 1: Solar Cosmos                                                   */
/* -------------------------------------------------------------------------- */

const SPACE_RAMP: readonly RGB[] = [
  [5, 4, 14],
  [12, 10, 32],
  [24, 16, 56],
  [44, 22, 82],
  [78, 28, 86],
  [128, 44, 78],
];

const SUN_RAMP: readonly RGB[] = [
  [66, 12, 22],
  [136, 22, 26],
  [198, 52, 22],
  [238, 108, 28],
  [255, 174, 48],
  [255, 226, 108],
  [255, 250, 214],
];

function renderSolarCosmos(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const sunCx = w * 0.48;
  const sunCy = h * 0.52;
  const sunR = Math.min(w, h) * 0.34;
  const driftX = timeSec * 0.16;
  const driftY = Math.sin(timeSec * 0.18) * 0.12;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - sunCx;
      const dy = y - sunCy;
      const r = Math.hypot(dx, dy);
      const nr = r / sunR;
      const angle = Math.atan2(dy, dx);
      const p = (y * w + x) * 4;

      let rgb: RGB;

      if (nr <= 1.0) {
        // 3D sphere shading + swirling plasma convection cells
        const nx = dx / sunR;
        const ny = dy / sunR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const rot = timeSec * 0.22;
        const sx = nx * Math.cos(rot) + nz * Math.sin(rot);
        const sy = ny;
        const warp = fbm(sx * 3.1 + 1.4, sy * 3.1 - driftY * 2, 11);
        const plasma = fbm(sx * 5.2 + warp * 2.1 + driftX, sy * 5.2 - warp * 1.4, 29);
        const spots = fbm(sx * 2.6 - driftX * 0.6, sy * 2.6 + 2.3, 53);
        const sunspot = spots < 0.32 ? (0.32 - spots) * 2.2 : 0;
        const limb = Math.pow(nz, 0.42);
        const value = clamp01(0.28 + plasma * 0.72 * limb + nz * 0.26 - sunspot * 0.75);
        rgb = samplePaletteDither(SUN_RAMP, value, x, y);
      } else {
        // Cosmic nebula background
        const neb1 = fbm(x / (w * 0.28) + driftX * 0.12, y / (h * 0.28) - 1.2, 5);
        const neb2 = fbm(x / (w * 0.14) - 2.1, y / (h * 0.14) + driftX * 0.08, 19);
        const band = Math.exp(-Math.pow((y / h - 0.55 + (x / w - 0.5) * 0.38) * 3.1, 2));
        const spaceVal = clamp01(neb1 * 0.55 + neb2 * 0.3 + band * 0.38 - 0.22);
        rgb = samplePaletteDither(SPACE_RAMP, spaceVal, x, y);

        // Swirling solar corona rays & flare arches
        const flareNoise = fbm(
          Math.cos(angle) * 2.8 + timeSec * 0.28,
          Math.sin(angle) * 2.8 - timeSec * 0.22 + nr * 1.1,
          71,
        );
        const rayStrength = Math.pow(Math.max(0, Math.sin(angle * 7 + flareNoise * 4.5 + timeSec * 0.4)), 2);
        const corona = Math.exp(-(nr - 1.0) * (3.1 - rayStrength * 0.85)) * (0.65 + flareNoise * 0.55);
        if (corona > 0.04) {
          const threshold = bayerAt(x, y);
          if (corona > threshold * 0.92) {
            const cTone = clamp01(corona * 0.92);
            rgb = samplePaletteDither(SUN_RAMP, cTone, x, y);
          }
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Deterministic twinkling stars & cross sparkles
  const starCount = Math.round((w * h) / 680);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 7, 101) * w);
    const sy = Math.floor(hash2(i, 13, 211) * h);
    const dist = Math.hypot(sx - sunCx, sy - sunCy);
    if (dist < sunR * 1.06) continue;
    const tw = Math.sin(timeSec * (1.2 + (i % 5) * 0.4) + i * 3.1);
    const p = (sy * w + sx) * 4;
    const warm = i % 3 === 0;
    const sc: RGB = tw > 0.4 ? (warm ? [255, 240, 198] : [220, 238, 255]) : [148, 158, 212];
    data[p] = sc[0];
    data[p + 1] = sc[1];
    data[p + 2] = sc[2];
    if (i % 13 === 0 && tw > 0.35 && sx > 0 && sx < w - 1 && sy > 0 && sy < h - 1) {
      const dim: RGB = warm ? [216, 174, 118] : [132, 162, 224];
      const offsets = [-1, 1, -w, w];
      for (const off of offsets) {
        const op = p + off * 4;
        data[op] = dim[0];
        data[op + 1] = dim[1];
        data[op + 2] = dim[2];
      }
    }
  }

  // Distant tiny crescent planet silhouette for cosmic scale
  const px = w * 0.84;
  const py = h * 0.24;
  const pr = Math.max(4, Math.min(w, h) * 0.055);
  for (let y = Math.floor(py - pr - 1); y <= Math.ceil(py + pr + 1); y++) {
    if (y < 0 || y >= h) continue;
    for (let x = Math.floor(px - pr - 1); x <= Math.ceil(px + pr + 1); x++) {
      if (x < 0 || x >= w) continue;
      const dx = x - px;
      const dy = y - py;
      const d = Math.hypot(dx, dy);
      if (d <= pr) {
        const nx = dx / pr;
        const ny = dy / pr;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = clamp01(-(nx * 0.85 - ny * 0.28 + nz * 0.15) * 1.4);
        const col: RGB = lit > bayerAt(x, y) ? [255, 198, 112] : [20, 14, 38];
        const p = (y * w + x) * 4;
        data[p] = col[0];
        data[p + 1] = col[1];
        data[p + 2] = col[2];
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 2: Sunlit Ruins                                                   */
/* -------------------------------------------------------------------------- */

const CANOPY_RAMP: readonly RGB[] = [
  [12, 28, 28],
  [20, 48, 42],
  [30, 74, 54],
  [48, 108, 66],
  [78, 144, 78],
  [136, 186, 102],
];

const STONE_RAMP: readonly RGB[] = [
  [28, 30, 36],
  [54, 58, 62],
  [88, 92, 92],
  [128, 130, 120],
  [172, 168, 148],
  [216, 208, 178],
];

const SKY_RUIN_RAMP: readonly RGB[] = [
  [84, 152, 148],
  [146, 204, 176],
  [222, 238, 184],
  [255, 248, 206],
];

function sampleRuinsPixel(
  x: number,
  y: number,
  w: number,
  waterY: number,
  timeSec: number,
): RGB {
  const nx = x / w;
  const ny = y / waterY;

  // Base sunlit golden-teal sky through archway
  const skyGrad = clamp01(1 - ny * 0.82 + (0.5 - Math.abs(nx - 0.5)) * 0.28);
  let rgb = samplePaletteDither(SKY_RUIN_RAMP, skyGrad, x, y);

  // Distant forest silhouettes & dappled foliage
  const treeLine1 = 0.58 + (fbm(nx * 6.5, 1.3, 12) - 0.5) * 0.28;
  const treeLine2 = 0.72 + (fbm(nx * 10.5 + 3.1, 2.7, 24) - 0.5) * 0.22;
  if (ny > treeLine1) {
    const fVal = clamp01(0.28 + (1 - ny) * 0.45 + fbm(nx * 16, ny * 12, 33) * 0.35);
    rgb = samplePaletteDither(CANOPY_RAMP, fVal * 0.75, x, y);
  }
  if (ny > treeLine2) {
    const fVal = clamp01(0.18 + fbm(nx * 22, ny * 16, 41) * 0.42);
    rgb = samplePaletteDither(CANOPY_RAMP, fVal, x, y);
  }

  // Ancient Stone Archway Geometry
  const archCx = 0.5;
  const archOuterW = 0.29;
  const archInnerW = 0.165;
  const archSpringY = 0.58;
  const dx = Math.abs(nx - archCx);
  const dyArch = archSpringY - ny;

  const isPillar = dx >= archInnerW && dx <= archOuterW && ny >= archSpringY && ny <= 1.02;
  const isArchCurve =
    ny < archSpringY &&
    Math.hypot(dx / archInnerW, dyArch / 0.36) >= 1.0 &&
    Math.hypot(dx / archOuterW, dyArch / 0.52) <= 1.0;

  // Crumbling broken side ruin blocks
  const leftRuin = nx > 0.05 && nx < 0.18 && ny > 0.68 + Math.floor(nx * 18) * 0.025 && ny <= 1.02;
  const rightRuin = nx > 0.82 && nx < 0.94 && ny > 0.72 + ((Math.floor(nx * 20) % 2) * 0.05) && ny <= 1.02;
  const terrace = ny >= 0.93 && ny <= 1.02 && nx > 0.12 && nx < 0.88;

  if (isPillar || isArchCurve || leftRuin || rightRuin || terrace) {
    const blockRow = Math.floor(ny * 18);
    const blockCol = Math.floor((nx + (blockRow % 2) * 0.03) * 16);
    const mortar = (ny * 18) % 1 < 0.09 || ((nx + (blockRow % 2) * 0.03) * 16) % 1 < 0.06;
    const grain = fbm(nx * 28, ny * 22, 67);
    const sunSide = clamp01((0.56 - nx) * 1.45) * 0.34 - 0.08;
    const sVal = clamp01(0.42 + grain * 0.36 + sunSide + (blockCol % 3) * 0.04 - (mortar ? 0.32 : 0));
    rgb = samplePaletteDither(STONE_RAMP, sVal, x, y);

    // Lush emerald moss creeping across top & crevices
    const mossNoise = fbm(nx * 19, ny * 17, 91);
    const topMoss = (isArchCurve && Math.hypot(dx / archOuterW, dyArch / 0.52) > 0.84) || (terrace && ny < 0.96);
    if (topMoss || mossNoise > 0.74) {
      const mVal = clamp01(0.38 + mossNoise * 0.5 + (nx < archCx ? 0.18 : 0));
      rgb = samplePaletteDither(CANOPY_RAMP, mVal, x, y);
    }
  }

  // Hanging emerald vines anchored naturally along the inner arch stone rim
  const vineDefs = [0.365, 0.415, 0.465, 0.525, 0.585, 0.63];
  for (let i = 0; i < vineDefs.length; i++) {
    const vx0 = vineDefs[i];
    const relX = Math.abs(vx0 - archCx) / archInnerW;
    const innerArchY = archSpringY - 0.36 * Math.sqrt(Math.max(0.02, 1 - relX * relX));
    const len = 0.14 + ((i * 7) % 3) * 0.095;
    const topY = innerArchY - 0.025;
    if (ny >= topY && ny <= topY + len) {
      const progress = (ny - topY) / len;
      const sway = Math.sin(timeSec * 1.4 + i * 1.8) * 0.011 * progress;
      const vx = vx0 + sway;
      const halfW = 0.0045 + (1 - progress) * 0.003;
      const leafOffset = Math.sin(ny * 105 + i * 2.7) > 0.25 ? 0.0045 : 0;
      if (Math.abs(nx - vx) <= halfW + leafOffset * (1 - progress * 0.5)) {
        const bright = Math.sin(ny * 80 + i) > 0.1;
        rgb = bright ? [96, 168, 86] : [36, 98, 58];
      }
    }
  }

  // Upper overhanging canopy vignette corners
  const cornerDist = Math.min(Math.hypot(nx * 1.1, ny * 1.2), Math.hypot((1 - nx) * 1.1, ny * 1.2));
  if (cornerDist < 0.42 + (fbm(nx * 10, ny * 10, 77) - 0.5) * 0.16) {
    const cVal = clamp01(0.14 + fbm(nx * 24, ny * 20, 88) * 0.35);
    rgb = samplePaletteDither(CANOPY_RAMP, cVal, x, y);
  }

  // Diagonal volumetric sunbeams (Bayer-dithered golden rays!)
  const rayCoord = nx + ny * 0.58;
  const r1 = Math.exp(-Math.pow((rayCoord - 0.54) * 15, 2));
  const r2 = Math.exp(-Math.pow((rayCoord - 0.72) * 18, 2)) * 0.85;
  const r3 = Math.exp(-Math.pow((rayCoord - 0.91) * 14, 2)) * 0.65;
  const beam = (r1 + r2 + r3) * clamp01(1 - ny * 0.38) * (0.9 + Math.sin(timeSec * 0.9) * 0.1);
  if (beam > 0.14 && beam > bayerAt(x, y) * 1.15) {
    const glow: RGB = beam > 0.62 ? [255, 250, 198] : [238, 224, 146];
    rgb = mixRgb(rgb, glow, beam > 0.6 ? 0.58 : 0.34);
  }

  return rgb;
}

function renderSunlitRuins(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const waterY = Math.floor(h * 0.72);

  // Upper sanctuary scene
  for (let y = 0; y < waterY; y++) {
    for (let x = 0; x < w; x++) {
      const rgb = sampleRuinsPixel(x, y, w, waterY, timeSec);
      const p = (y * w + x) * 4;
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Lower reflecting crystal pool with horizontal wave ripple distortion
  for (let y = waterY; y < h; y++) {
    const depth = (y - waterY) / Math.max(1, h - waterY);
    const waveOffset = Math.round(Math.sin(depth * 28 - timeSec * 2.4) * (1.2 + depth * 2.5));
    const mirrorY = Math.max(0, Math.min(waterY - 1, waterY - 1 - Math.floor((y - waterY) * 1.45)));
    for (let x = 0; x < w; x++) {
      const sx = Math.max(0, Math.min(w - 1, x + waveOffset));
      const srcP = (mirrorY * w + sx) * 4;
      const tint: RGB = [16, 48, 62];
      const base: RGB = [data[srcP], data[srcP + 1], data[srcP + 2]];
      let col = mixRgb(base, tint, 0.34 + depth * 0.38);

      // Subtle horizontal water ripple highlight bands
      const rippleBand = Math.sin((y - waterY) * 1.15 - timeSec * 2.1 + Math.sin(x * 0.08) * 1.4);
      const rippleMask = Math.cos(x * 0.12 - timeSec * 0.9 + y * 0.18);
      if (rippleBand > 0.76 && rippleMask > 0.18 && (y - waterY) > 2) {
        col = mixRgb(col, [212, 240, 218], 0.42 + (1 - depth) * 0.22);
      }
      // Shoreline edge highlight
      if (y === waterY) {
        col = mixRgb(col, [186, 226, 202], 0.55);
      }

      const p = (y * w + x) * 4;
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      data[p + 3] = 255;
    }
  }

  // Drifting golden pollen motes sparkling inside sunbeams
  const motes = Math.round((w * h) / 1450);
  for (let i = 0; i < motes; i++) {
    const mx = ((hash2(i, 3, 55) * w + Math.sin(timeSec * 0.6 + i) * 10 + timeSec * 3.5) % w + w) % w;
    const my = ((hash2(i, 9, 89) * waterY + Math.cos(timeSec * 0.5 + i * 2) * 8 - timeSec * 2.2) % waterY + waterY) % waterY;
    const pulse = Math.sin(timeSec * 2.4 + i * 1.9);
    if (pulse > -0.2) {
      const ix = Math.floor(mx);
      const iy = Math.floor(my);
      const p = (iy * w + ix) * 4;
      data[p] = 255;
      data[p + 1] = pulse > 0.45 ? 252 : 226;
      data[p + 2] = pulse > 0.45 ? 204 : 112;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 3: Hex Wave Orb                                                   */
/* -------------------------------------------------------------------------- */

const ORB_BG_RAMP: readonly RGB[] = [
  [8, 10, 22],
  [16, 18, 40],
  [26, 28, 62],
  [44, 34, 88],
];

const HEX_COOL_RAMP: readonly RGB[] = [
  [14, 18, 48],
  [26, 44, 106],
  [36, 98, 168],
  [48, 178, 218],
  [144, 240, 255],
  [244, 254, 255],
];

const HEX_WARM_RAMP: readonly RGB[] = [
  [24, 10, 44],
  [78, 22, 112],
  [154, 36, 168],
  [234, 74, 172],
  [255, 166, 224],
  [255, 242, 252],
];

function hexEdgeDistance(u: number, v: number): { edge: number; cellId: number } {
  // Fast crisp hexagonal tiling distance to nearest cell border
  const s = 1.0;
  const r = 0.8660254;
  const qx = u / s;
  const qy = v / r;

  const gx = Math.floor(qx);
  const gy = Math.floor(qy);
  let best = 10;
  let second = 10;
  let bestId = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = gx + dx;
      const cy = gy + dy;
      const px = cx + ((cy & 1) !== 0 ? 0.5 : 0);
      const py = cy;
      const d = Math.hypot((qx - px) * s, (qy - py) * r);
      if (d < best) {
        second = best;
        best = d;
        bestId = hash2(cx, cy, 313);
      } else if (d < second) {
        second = d;
      }
    }
  }
  return { edge: clamp01(1 - (second - best) * 2.1), cellId: bestId };
}

function renderHexWaveOrb(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const cx = w * 0.5;
  const cy = h * 0.48;
  const orbR = Math.min(w, h) * 0.36;
  const rotY = timeSec * 0.55;
  const rotX = 0.28 + Math.sin(timeSec * 0.35) * 0.14;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const nr = dist / orbR;
      const p = (y * w + x) * 4;
      let rgb: RGB;

      if (nr <= 1.0) {
        // Exact analytical 3D sphere normal
        const sx = dx / orbR;
        const sy = dy / orbR;
        const sz = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));

        // Rotate normal around Y then X
        const rx = sx * cosY + sz * sinY;
        const rz1 = -sx * sinY + sz * cosY;
        const ry = sy * cosX - rz1 * sinX;
        const rz = sy * sinX + rz1 * cosX;

        // Spherical UV for crisp geodesic hex lattice
        const lon = Math.atan2(rx, rz);
        const lat = Math.asin(Math.max(-1, Math.min(1, ry)));
        const u = (lon / Math.PI) * 5.2;
        const v = (lat / (Math.PI * 0.5)) * 2.8;

        const { edge, cellId } = hexEdgeDistance(u, v);
        // Concentric 3D traveling wave pulse across sphere surface
        const wave = Math.sin(lat * 9 + lon * 3 - timeSec * 3.1 + cellId * 2.5) * 0.5 + 0.5;
        const rim = Math.pow(1 - sz, 2.2);
        const keyLight = clamp01(-sx * 0.45 - sy * 0.5 + sz * 0.72);
        const spec = Math.pow(keyLight, 8) * 0.38;

        const energy = clamp01(
          0.12 +
            keyLight * 0.18 +
            Math.pow(edge, 2.8) * (0.58 + wave * 0.52) +
            rim * 0.64 +
            spec,
        );

        // Shift smoothly between cyan-blue and magenta-violet ramps across wave phase
        const blend = clamp01(0.5 + 0.5 * Math.sin(lon * 1.4 - timeSec * 1.2 + ry * 2));
        const cool = samplePaletteDither(HEX_COOL_RAMP, energy, x, y);
        const warm = samplePaletteDither(HEX_WARM_RAMP, energy, x, y);
        rgb = blend > bayerAt(x, y) ? warm : cool;
      } else {
        // Deep studio gallery backdrop with perspective wave floor
        const horizon = h * 0.66;
        let bgVal = clamp01(0.32 - Math.abs(y / h - 0.52) * 0.45);
        if (y > horizon) {
          const floorT = (y - horizon) / Math.max(1, h - horizon);
          const ring = Math.sin((nr - 1) * 18 - timeSec * 3.2) * 0.5 + 0.5;
          bgVal = clamp01(bgVal + ring * (1 - floorT) * 0.36);
        }
        rgb = samplePaletteDither(ORB_BG_RAMP, bgVal, x, y);

        // Smooth Bayer-dithered dual-tone outer halo ring (no center seam)
        const halo = Math.exp(-(nr - 1.0) * 3.4) * 0.85;
        const ringBand = Math.exp(-Math.pow((nr - 1.22) * 18, 2)) * 0.55;
        const glow = Math.max(halo, ringBand);
        if (glow > 0.08 && glow > bayerAt(x, y)) {
          const blend = clamp01(0.5 + 0.5 * (dx / (orbR * 1.15)));
          const cool = samplePaletteDither(HEX_COOL_RAMP, clamp01(glow * 0.82), x, y);
          const warm = samplePaletteDither(HEX_WARM_RAMP, clamp01(glow * 0.82), x, y);
          rgb = blend > bayerAt(x + 2, y + 1) ? warm : cool;
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Orbiting pixel energy shards around the geodesic orb
  for (let i = 0; i < 14; i++) {
    const angle = timeSec * (0.45 + (i % 3) * 0.14) + (i * Math.PI * 2) / 14;
    const radX = orbR * (1.28 + (i % 2) * 0.12);
    const radY = orbR * 0.42;
    const ox = Math.round(cx + Math.cos(angle) * radX);
    const oy = Math.round(cy + Math.sin(angle) * radY + Math.sin(angle * 2) * orbR * 0.18);
    if (ox >= 1 && ox < w - 1 && oy >= 1 && oy < h - 1 && Math.sin(angle) >= -0.35) {
      const col: RGB = i % 2 === 0 ? [134, 242, 255] : [255, 162, 232];
      const p = (oy * w + ox) * 4;
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      const p2 = (oy * w + ox + 1) * 4;
      data[p2] = col[0];
      data[p2 + 1] = col[1];
      data[p2 + 2] = col[2];
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 4: Lunar Orbit (True 3D Spherical Phase Lighting + Rotation)      */
/* -------------------------------------------------------------------------- */

const LUNAR_SPACE_RAMP: readonly RGB[] = [
  [4, 6, 16],
  [9, 12, 28],
  [16, 20, 44],
  [26, 28, 62],
  [42, 38, 78],
];

const LUNAR_LIT_RAMP: readonly RGB[] = [
  [54, 62, 86],
  [92, 102, 126],
  [138, 146, 164],
  [184, 188, 198],
  [222, 224, 226],
  [248, 246, 234],
];

const LUNAR_EARTHSHINE_RAMP: readonly RGB[] = [
  [8, 12, 28],
  [15, 22, 46],
  [24, 34, 66],
  [36, 48, 86],
];

interface LunarCrater {
  x: number;
  y: number;
  z: number;
  r: number;
  depth: number;
  rays: boolean;
}

const LUNAR_CRATERS: readonly LunarCrater[] = (() => {
  const list: LunarCrater[] = [];
  for (let i = 0; i < 42; i++) {
    const u = hash2(i, 1, 701) * 1.88 - 0.94;
    const phi = hash2(i, 2, 709) * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const isHero = i < 4;
    const r = isHero ? 0.12 + hash2(i, 3, 719) * 0.05 : 0.045 + hash2(i, 3, 719) * 0.065;
    const depth = isHero ? 0.42 : 0.18 + hash2(i, 4, 727) * 0.22;
    list.push({
      x: s * Math.cos(phi),
      y: u,
      z: s * Math.sin(phi),
      r,
      depth,
      rays: i < 2,
    });
  }
  return list;
})();

function sampleLunarHeight(ux: number, uy: number, uz: number): {
  albedo: number;
  craterH: number;
} {
  // Seamless 3D triplanar fbm (zero longitude wrap seam as moon rotates!)
  const nXY = fbm(ux * 2.0 + 1.1, uy * 2.0 - 0.6, 17);
  const nYZ = fbm(uy * 2.0 + 3.8, uz * 2.0 + 2.1, 41);
  const nZX = fbm(uz * 2.0 - 2.6, ux * 2.0 + 3.4, 67);
  const macro = (nXY + nYZ + nZX) / 3;

  const dXY = fbm(ux * 7.2 - 0.5, uy * 7.2 + 1.8, 103);
  const dZX = fbm(uz * 7.2 + 2.2, ux * 7.2 - 3.1, 131);
  const micro = (dXY + dZX) * 0.5;

  // Dramatic dark basaltic lunar maria (iconic recognizable Moon silhouette!)
  const mareMask = clamp01((0.54 - macro) * 4.2);
  let albedo = 0.78 - mareMask * 0.54 + (micro - 0.5) * 0.24;
  let craterH = (micro - 0.5) * 0.22;

  // Organically eroded 3D craters & subtle bright ejecta rims
  const rimJitter = (micro - 0.5) * 0.14;
  for (let i = 0; i < LUNAR_CRATERS.length; i++) {
    const c = LUNAR_CRATERS[i];
    const dot = ux * c.x + uy * c.y + uz * c.z;
    if (dot < 0.8) continue;
    const dx = ux - c.x;
    const dy = uy - c.y;
    const dz = uz - c.z;
    const dist = Math.hypot(dx, dy, dz);
    const nr = dist / c.r + rimJitter;
    if (nr < 1.35) {
      if (nr < 0.8) {
        const bowl = Math.cos((nr / 0.8) * Math.PI * 0.5);
        craterH -= bowl * c.depth;
        albedo -= bowl * 0.14 * c.depth;
      } else if (nr < 1.18) {
        const rimT = Math.sin(((nr - 0.8) / 0.38) * Math.PI);
        craterH += rimT * c.depth * 0.42;
        albedo += rimT * 0.12;
      }
      if (c.rays && nr > 0.95 && nr < 1.35) {
        const rayPat = Math.abs(Math.sin((dx - dy) * 32 + dz * 22));
        if (rayPat > 0.84) albedo += (1 - (nr - 0.95) / 0.4) * 0.14;
      }
    }
  }

  return {
    albedo: clamp01(albedo),
    craterH,
  };
}

function renderLunarOrbit(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const cx = w * 0.5;
  const cy = h * 0.49;
  const moonR = Math.min(w, h) * 0.365;

  // Moon rotates steadily around its tilted polar axis
  const spinAngle = timeSec * 0.22;
  const cosSpin = Math.cos(spinAngle);
  const sinSpin = Math.sin(spinAngle);
  const tilt = 0.14;
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);

  // Orbiting directional sunlight produces smooth phases: Full -> Gibbous -> Half -> Crescent -> New
  const lightAngle = -0.3 + timeSec * 0.45;
  const rawLx = Math.sin(lightAngle);
  const rawLy = -0.14;
  const rawLz = Math.cos(lightAngle);
  const lLen = Math.hypot(rawLx, rawLy, rawLz);
  const lx = rawLx / lLen;
  const ly = rawLy / lLen;
  const lz = rawLz / lLen;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const nr = dist / moonR;
      const p = (y * w + x) * 4;
      let rgb: RGB;

      if (nr <= 1.0) {
        const nx = dx / moonR;
        const ny = dy / moonR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

        // Tilt & spin sphere normal into lunar body coordinates
        const ty = ny * cosTilt - nz * sinTilt;
        const tz = ny * sinTilt + nz * cosTilt;
        const ux = nx * cosSpin + tz * sinSpin;
        const uz = -nx * sinSpin + tz * cosSpin;
        const uy = ty;

        // Sample height + finite-difference gradient for sculpted crater shadows along the terminator!
        const surf = sampleLunarHeight(ux, uy, uz);
        const eps = 0.025;
        const hX = sampleLunarHeight(ux + eps, uy, uz).craterH;
        const hY = sampleLunarHeight(ux, uy + eps, uz).craterH;
        const gradX = (hX - surf.craterH) / eps;
        const gradY = (hY - surf.craterH) / eps;

        // Rotate tangent perturbation back toward view space
        const pnx = nx - (gradX * cosSpin) * 0.24;
        const pny = ny - (gradY * cosTilt) * 0.24;
        const pnz = nz;
        const pLen = Math.hypot(pnx, pny, pnz) || 1;
        const ndotlPerturbed = (pnx * lx + pny * ly + pnz * lz) / pLen;
        const geomNdotL = nx * lx + ny * ly + nz * lz;

        if (geomNdotL > 0.01) {
          // Illuminated side: Lommel-Seeliger-style regolith lighting + crisp crater relief
          const diff = clamp01(ndotlPerturbed * 1.15);
          const wrap = Math.pow(clamp01(geomNdotL), 0.56);
          const termContrast = clamp01(geomNdotL / 0.16);
          const relief = surf.albedo * (0.34 + 0.66 * (diff * 0.68 + wrap * 0.32));
          const litVal = clamp01(relief * (0.48 + 0.52 * termContrast) + wrap * 0.12);
          rgb = samplePaletteDither(LUNAR_LIT_RAMP, litVal, x, y);

          // Soft terminator transition into cool indigo earthshine
          if (geomNdotL < 0.14) {
            const esVal = clamp01(0.18 + surf.albedo * 0.68 + (1 - nz) * 0.12);
            const esCol = samplePaletteDither(LUNAR_EARTHSHINE_RAMP, esVal, x, y);
            const blend = clamp01(1 - geomNdotL / 0.14);
            rgb = blend > bayerAt(x, y) ? esCol : rgb;
          }
        } else {
          // Shadowed side: cool blue-indigo Earthshine clearly revealing rotating maria & craters!
          const rimES = Math.pow(1 - nz, 2.0) * 0.22;
          const esVal = clamp01(0.12 + surf.albedo * 0.72 + surf.craterH * 0.28 + rimES);
          rgb = samplePaletteDither(LUNAR_EARTHSHINE_RAMP, esVal, x, y);
        }
      } else {
        // Deep starry space with faint tilted Milky Way ribbon
        const neb = fbm(x / (w * 0.26) - 0.8, y / (h * 0.26) + 1.4, 83);
        const milky = Math.exp(-Math.pow((y / h - 0.48 + (x / w - 0.5) * 0.55) * 3.4, 2));
        const bgVal = clamp01(neb * 0.45 + milky * 0.42 - 0.14);
        rgb = samplePaletteDither(LUNAR_SPACE_RAMP, bgVal, x, y);

        // Soft Bayer-dithered optical halo strongest on the currently sunlit limb
        const dirDot = (dx * lx + dy * ly) / Math.max(1, dist);
        const litBoost = clamp01(0.24 + (dirDot * 0.5 + 0.5) * 0.76 * clamp01(0.55 + lz * 0.65));
        const halo = Math.exp(-(nr - 1.0) * 3.8) * 0.72 * litBoost;
        if (halo > 0.05 && halo > bayerAt(x, y)) {
          rgb = mixRgb(rgb, [196, 214, 248], clamp01(halo * 0.78));
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Deterministic twinkling stars & diamond sparkles
  const starCount = Math.round((w * h) / 620);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 5, 401) * w);
    const sy = Math.floor(hash2(i, 11, 419) * h);
    if (Math.hypot(sx - cx, sy - cy) < moonR * 1.04) continue;
    const tw = Math.sin(timeSec * (1.1 + (i % 5) * 0.35) + i * 2.7);
    const p = (sy * w + sx) * 4;
    const sc: RGB =
      tw > 0.45
        ? i % 4 === 0
          ? [255, 242, 210]
          : [224, 238, 255]
        : [128, 146, 202];
    data[p] = sc[0];
    data[p + 1] = sc[1];
    data[p + 2] = sc[2];
    if (i % 14 === 0 && tw > 0.4 && sx > 0 && sx < w - 1 && sy > 0 && sy < h - 1) {
      const dim: RGB = [138, 168, 224];
      for (const off of [-1, 1, -w, w]) {
        const op = p + off * 4;
        data[op] = dim[0];
        data[op + 1] = dim[1];
        data[op + 2] = dim[2];
      }
    }
  }

  // Occasional shooting star arc across upper sky
  const cycle = timeSec % 8.4;
  if (cycle < 1.1) {
    const prog = cycle / 1.1;
    const hx = w * (0.14 + prog * 0.42);
    const hy = h * (0.1 + prog * 0.16);
    const tail = Math.round(w * 0.08);
    for (let k = 0; k < tail; k++) {
      const ix = Math.round(hx - k);
      const iy = Math.round(hy - k * 0.36);
      if (ix < 0 || ix >= w || iy < 0 || iy >= h) continue;
      if (Math.hypot(ix - cx, iy - cy) < moonR * 1.05) continue;
      const f = 1 - k / tail;
      const p = (iy * w + ix) * 4;
      const col = mixRgb([data[p], data[p + 1], data[p + 2]], [244, 248, 255], f * 0.85);
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 5: Saturn & Rings (Exact 3D Ray-Sphere, Ring Plane & Shadows)     */
/* -------------------------------------------------------------------------- */

const SATURN_SPACE_RAMP: readonly RGB[] = [
  [4, 5, 16],
  [9, 10, 28],
  [18, 16, 46],
  [30, 22, 64],
  [52, 30, 74],
  [78, 42, 76],
];

const SATURN_BODY_RAMP: readonly RGB[] = [
  [28, 22, 34],
  [76, 56, 46],
  [132, 96, 62],
  [184, 142, 86],
  [222, 186, 124],
  [244, 220, 166],
  [255, 244, 212],
];

const SATURN_POLAR_RAMP: readonly RGB[] = [
  [22, 26, 42],
  [48, 60, 76],
  [84, 104, 114],
  [132, 152, 150],
  [182, 196, 184],
];

const SATURN_RING_RAMP: readonly RGB[] = [
  [44, 34, 38],
  [92, 72, 62],
  [148, 122, 92],
  [198, 170, 126],
  [232, 212, 168],
  [254, 244, 216],
];

const TITAN_RAMP: readonly RGB[] = [
  [28, 18, 24],
  [82, 52, 34],
  [148, 96, 48],
  [208, 154, 72],
  [246, 208, 124],
];

const ENCELADUS_RAMP: readonly RGB[] = [
  [18, 26, 46],
  [66, 86, 118],
  [138, 164, 198],
  [204, 224, 244],
  [244, 250, 255],
];

function sampleSaturnRing(rr: number, az: number, timeSec: number): { alpha: number; tone: number } {
  if (rr < 1.19 || rr > 2.38) return { alpha: 0, tone: 0 };

  const micro =
    Math.sin(rr * 115) * 0.1 +
    Math.sin(rr * 245 + 1.2) * 0.055 +
    Math.sin(rr * 48 - 0.7) * 0.07;
  const shimmer = 0.045 * Math.sin(az * 9 - timeSec * 1.4 + rr * 22);

  // Inner translucent dusky C-Ring
  if (rr < 1.46) {
    const edge = smoothstep01((rr - 1.19) / 0.08);
    return {
      alpha: (0.28 + micro * 0.55) * edge,
      tone: clamp01(0.24 + micro + shimmer),
    };
  }
  // Radiant dense B-Ring
  if (rr < 1.92) {
    const core = smoothstep01((rr - 1.46) / 0.06) * (1 - smoothstep01((rr - 1.88) / 0.04) * 0.25);
    const wave = Math.sin((rr - 1.46) * 28) * 0.08;
    return {
      alpha: clamp01((0.86 + micro * 0.4) * Math.max(0.55, core)),
      tone: clamp01(0.76 + wave + micro + shimmer),
    };
  }
  // Iconic dark Cassini Division!
  if (rr < 2.025) {
    const edgeDip = Math.min(Math.abs(rr - 1.92), Math.abs(rr - 2.025));
    return {
      alpha: edgeDip < 0.015 ? 0.16 : 0.03,
      tone: 0.12,
    };
  }
  // Outer A-Ring with razor-sharp Encke Gap
  if (rr > 2.265 && rr < 2.295) {
    return { alpha: 0.05, tone: 0.15 };
  }
  const outerFade = 1 - smoothstep01((rr - 2.31) / 0.07);
  const fRing = rr > 2.345 ? 0.35 : 0;
  return {
    alpha: clamp01((0.68 + micro * 0.45 + fRing) * outerFade),
    tone: clamp01(0.58 + micro * 1.1 + shimmer + fRing * 0.2),
  };
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function renderSaturnRings(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const R = Math.min(w, h) * 0.23;

  // Orthonormal planet frame: rolled -16 deg, pole tilted 22 deg toward camera
  const roll = -0.28 + Math.sin(timeSec * 0.16) * 0.025;
  const elev = 0.385;
  const cR = Math.cos(roll);
  const sR = Math.sin(roll);
  const cE = Math.cos(elev);
  const sE = Math.sin(elev);

  // Local axes in view space (view +Z is toward viewer, +Y is down)
  // ux = (cR, sR, 0)
  // vy0 = (-sR, cR, 0) -> pole tilts toward viewer (+Z) when pole.y is negative (upward)
  const uxX = cR;
  const uxY = sR;
  const uxZ = 0;

  const poleX = -sR * cE;
  const poleY = -cR * cE;
  const poleZ = sE;

  // Third basis vector wz = ux × pole (points into ring plane toward viewer/away)
  const wzX = uxY * poleZ - uxZ * poleY;
  const wzY = uxZ * poleX - uxX * poleZ;
  const wzZ = uxX * poleY - uxY * poleX;

  // Warm sunlight from upper-left-front
  const rawLx = -0.62;
  const rawLy = -0.34;
  const rawLz = 0.71;
  const lLen = Math.hypot(rawLx, rawLy, rawLz);
  const lx = rawLx / lLen;
  const ly = rawLy / lLen;
  const lz = rawLz / lLen;

  const spin = timeSec * 0.24;
  const sDotPole = lx * poleX + ly * poleY + lz * poleZ;

  // Two orbiting 3D moons with exact front/back occlusion!
  // Hero phase places Titan clearly off-center upper-right & Enceladus gleaming lower-left
  const moons = [
    {
      name: "titan",
      angle: -0.92 + timeSec * 0.28,
      orbitR: R * 2.74,
      incl: 0.14,
      r: Math.max(4.0, R * 0.115),
      ramp: TITAN_RAMP,
    },
    {
      name: "enceladus",
      angle: 2.88 + timeSec * 0.3,
      orbitR: R * 2.64,
      incl: -0.06,
      r: Math.max(3.1, R * 0.082),
      ramp: ENCELADUS_RAMP,
    },
  ].map((m) => {
    const mlX = Math.cos(m.angle) * m.orbitR;
    const mlZ = Math.sin(m.angle) * m.orbitR;
    const mlY = Math.sin(m.angle + 0.55) * m.orbitR * m.incl;
    return {
      ...m,
      wx: cx + uxX * mlX + poleX * mlY + wzX * mlZ,
      wy: cy + uxY * mlX + poleY * mlY + wzY * mlZ,
      wz: uxZ * mlX + poleZ * mlY + wzZ * mlZ,
    };
  });

  // Render pixel-by-pixel with exact depth sorting between sphere & ring plane
  const zSphereBuf = new Float32Array(w * h);
  const zRingBuf = new Float32Array(w * h);
  zSphereBuf.fill(-1e9);
  zRingBuf.fill(-1e9);

  for (let y = 0; y < h; y++) {
    const dy = y - cy;
    const nyScreen = y / h;
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const nxScreen = x / w;
      const idx = y * w + x;
      const p = idx * 4;

      // 1. Deep space backdrop with tilted Milky Way dust nebula
      const neb1 = fbm(nxScreen * 4.2 + 0.6, nyScreen * 3.2 - 0.8, 13);
      const neb2 = fbm(nxScreen * 9.0 - 2.1, nyScreen * 7.0 + 1.5, 43);
      const band = Math.exp(-Math.pow((nyScreen - 0.54 + (nxScreen - 0.5) * 0.42) * 3.0, 2));
      let bgRgb = samplePaletteDither(
        SATURN_SPACE_RAMP,
        clamp01(neb1 * 0.46 + neb2 * 0.24 + band * 0.44 - 0.18),
        x,
        y,
      );

      // Subtle atmospheric golden-peach halo directly around Saturn
      const dist = Math.hypot(dx, dy);
      const nr = dist / R;
      if (nr > 1.0 && nr < 2.1) {
        const halo = Math.exp(-(nr - 1.0) * 3.8) * 0.42;
        if (halo > bayerAt(x, y) * 1.15) {
          bgRgb = mixRgb(bgRgb, [212, 168, 112], halo * 0.55);
        }
      }

      // 2. Ray-sphere test for Saturn body
      let hitSphere = false;
      let zSphere = -1e9;
      let sphereRgb: RGB = bgRgb;

      if (dist <= R) {
        hitSphere = true;
        zSphere = Math.sqrt(Math.max(0, R * R - dist * dist));
        zSphereBuf[idx] = zSphere;

        const sx = dx / R;
        const sy = dy / R;
        const sz = zSphere / R;

        // Transform surface point into Saturn local coords
        const lPole = sx * poleX + sy * poleY + sz * poleZ;
        const lUx = sx * uxX + sy * uxY + sz * uxZ;
        const lWz = sx * wzX + sy * wzY + sz * wzZ;

        const lat = Math.asin(Math.max(-1, Math.min(1, lPole)));
        const lon = Math.atan2(lWz, lUx) - spin;
        const warp = fbm(Math.cos(lon) * 2.4 + 1.2, lat * 6.5 + Math.sin(lon) * 1.1, 23);
        const latW = lat + (warp - 0.5) * 0.085;

        // Iconic creamy-amber equatorial zones and rust-ochre temperate belts
        const bands =
          0.56 +
          Math.sin(latW * 12.5) * 0.2 +
          Math.sin(latW * 26.0 + 0.7) * 0.09 +
          Math.cos(latW * 6.2) * 0.14;
        const storm = fbm(lon * 3.8 + 4.1, lat * 12.0, 61);
        const albedo = clamp01(bands + (storm - 0.5) * 0.14);

        const ndotl = sx * lx + sy * ly + sz * lz;

        // Soften ring shadow slightly into warm deep umber so bands remain richly visible
        let shadowMult = 1.0;
        if (ndotl > 0 && Math.abs(sDotPole) > 0.02) {
          const tHit = -lPole / sDotPole;
          if (tHit > 0) {
            const hx = sx + lx * tHit;
            const hy = sy + ly * tHit;
            const hz = sz + lz * tHit;
            const hr = Math.hypot(hx, hy, hz);
            const rSample = sampleSaturnRing(hr, 0, timeSec);
            if (rSample.alpha > 0.02) {
              shadowMult = 1 - rSample.alpha * 0.72;
            }
          }
        }

        const diff = Math.pow(clamp01(ndotl), 0.72) * shadowMult;
        const limb = Math.pow(clamp01(sz), 0.35);
        const rimBounce = Math.pow(1 - sz, 2.5) * 0.24;
        const litVal = clamp01(0.06 + albedo * (0.14 + diff * 0.86) * limb + rimBounce * (ndotl > -0.2 ? 0.8 : 0.3));

        // Subtle sage-blue polar hexagon tint at the north/south poles
        const polarMix = smoothstep01((Math.abs(lat) - 1.08) / 0.42);
        const bodyCol = samplePaletteDither(SATURN_BODY_RAMP, litVal, x, y);
        const polarCol = samplePaletteDither(SATURN_POLAR_RAMP, clamp01(0.14 + diff * 0.76 + rimBounce), x, y);
        sphereRgb = polarMix > bayerAt(x, y) ? polarCol : bodyCol;

        // Crisp faint golden-ivory atmospheric rim along sunlit edge
        if (sz < 0.28 && ndotl > 0.22) {
          const rimGlow = clamp01((0.28 - sz) / 0.28) * clamp01(ndotl) * 0.65;
          if (rimGlow > bayerAt(x + 1, y)) {
            sphereRgb = mixRgb(sphereRgb, [255, 240, 198], rimGlow);
          }
        }
      }

      // 3. Exact ray-ring plane intersection
      let hitRing = false;
      let zRing = -1e9;
      let ringRgb: RGB = bgRgb;
      let ringAlpha = 0;

      if (Math.abs(poleZ) > 0.001) {
        const tPlane = -(dx * poleX + dy * poleY) / poleZ;
        const rx = dx;
        const ry = dy;
        const rz = tPlane;
        const rr = Math.hypot(rx, ry, rz) / R;
        if (rr >= 1.19 && rr <= 2.38) {
          const lUx = rx * uxX + ry * uxY + rz * uxZ;
          const lWz = rx * wzX + ry * wzY + rz * wzZ;
          const az = Math.atan2(lWz, lUx);
          const rs = sampleSaturnRing(rr, az, timeSec);
          if (rs.alpha > 0.02) {
            hitRing = true;
            zRing = tPlane;
            zRingBuf[idx] = zRing;

            // Exact Planet Shadow cast onto the Rings!
            const pxNorm = rx / R;
            const pyNorm = ry / R;
            const pzNorm = rz / R;
            const bProj = pxNorm * lx + pyNorm * ly + pzNorm * lz;
            let ringShadow = 1.0;
            if (bProj < 0) {
              const cx2 = pxNorm - lx * bProj;
              const cy2 = pyNorm - ly * bProj;
              const cz2 = pzNorm - lz * bProj;
              const perpDist = Math.hypot(cx2, cy2, cz2);
              if (perpDist < 1.04) {
                ringShadow = 0.14 + smoothstep01((perpDist - 0.94) / 0.1) * 0.86;
              }
            }

            // Slight phase brightening on front-lit half vs back-lit ring curve
            const phaseLit = 0.84 + 0.18 * (rz / (R * 2.1));
            const sparkle =
              hash2(Math.round(rr * 90), Math.round(((az + Math.PI) / (Math.PI * 2)) * 180 + timeSec * 14), 881) > 0.985
                ? 0.25
                : 0;
            const rTone = clamp01(rs.tone * phaseLit * ringShadow + sparkle);
            ringRgb = samplePaletteDither(SATURN_RING_RAMP, rTone, x, y);
            ringAlpha = rs.alpha;
          }
        }
      }

      // 4. Composite back-to-front with exact z-order!
      let out = bgRgb;
      if (hitRing && hitSphere) {
        if (zRing > zSphere) {
          // Ring passes IN FRONT of Saturn!
          out = ringAlpha > bayerAt(x, y) ? ringRgb : sphereRgb;
        } else {
          // Saturn occludes the back arc of the ring!
          out = sphereRgb;
        }
      } else if (hitSphere) {
        out = sphereRgb;
      } else if (hitRing) {
        out = ringAlpha > bayerAt(x, y) ? ringRgb : bgRgb;
      }

      data[p] = out[0];
      data[p + 1] = out[1];
      data[p + 2] = out[2];
      data[p + 3] = 255;
    }
  }

  // Twinkling stars (only where both sphere & ring are clear!)
  const starCount = Math.round((w * h) / 620);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 3, 503) * w);
    const sy = Math.floor(hash2(i, 17, 509) * h);
    const idx = sy * w + sx;
    if (zSphereBuf[idx] > -1e8 || zRingBuf[idx] > -1e8) continue;
    const tw = Math.sin(timeSec * (1.1 + (i % 5) * 0.35) + i * 2.9);
    const warm = i % 4 === 0;
    const sc: RGB =
      tw > 0.42
        ? warm
          ? [255, 240, 198]
          : [222, 238, 255]
        : [134, 150, 206];
    if (i % 15 === 0 && tw > 0.4) {
      drawSparkleStar(data, w, h, sx, sy, 2, sc, warm ? [216, 174, 118] : [132, 162, 224]);
    } else {
      setPixel(data, w, h, sx, sy, sc);
    }
  }

  // Orbiting ice-crystal dust glints swirling along the rings
  for (let i = 0; i < 42; i++) {
    const rr = 1.32 + hash2(i, 7, 613) * 1.02;
    if (rr > 1.92 && rr < 2.025) continue;
    const az = hash2(i, 11, 617) * Math.PI * 2 + timeSec * (0.28 / Math.sqrt(rr));
    const lxP = Math.cos(az) * rr * R;
    const lzP = Math.sin(az) * rr * R;
    const px = Math.round(cx + uxX * lxP + wzX * lzP);
    const py = Math.round(cy + uxY * lxP + wzY * lzP);
    const pz = uxZ * lxP + wzZ * lzP;
    if (px < 0 || px >= w || py < 0 || py >= h) continue;
    if (zSphereBuf[py * w + px] > pz + 0.5) continue;
    const tw = Math.sin(timeSec * 3.8 + i * 2.1);
    if (tw > 0.2) {
      setPixel(data, w, h, px, py, tw > 0.72 ? [255, 252, 234] : [234, 218, 178]);
    }
  }

  // Render Titan & Enceladus with pixel-exact depth comparison against planet & rings
  for (const m of moons) {
    const x0 = Math.max(0, Math.floor(m.wx - m.r - 2));
    const x1 = Math.min(w - 1, Math.ceil(m.wx + m.r + 2));
    const y0 = Math.max(0, Math.floor(m.wy - m.r - 2));
    const y1 = Math.min(h - 1, Math.ceil(m.wy + m.r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - m.wx;
        const dy = y - m.wy;
        const d = Math.hypot(dx, dy);
        // Soft icy-blue atmospheric shimmer around Enceladus too
        if (d > m.r) {
          if (d < m.r * 1.65) {
            const idx = y * w + x;
            if (m.wz > zSphereBuf[idx] && m.wz > zRingBuf[idx]) {
              const glow = (1 - (d - m.r) / (m.r * 0.65)) * (m.name === "titan" ? 0.5 : 0.42);
              if (glow > bayerAt(x, y)) {
                const gCol: RGB = m.name === "titan" ? [242, 188, 98] : [184, 224, 255];
                blendPixel(data, w, h, x, y, gCol, glow * 0.62);
              }
            }
          }
          continue;
        }
        const zLocal = Math.sqrt(Math.max(0, m.r * m.r - d * d));
        const zWorld = m.wz + zLocal;
        const idx = y * w + x;
        if (zWorld < zSphereBuf[idx] || (zRingBuf[idx] > -1e8 && zWorld < zRingBuf[idx])) {
          continue;
        }
        const nx = dx / m.r;
        const ny = dy / m.r;
        const nz = zLocal / m.r;
        const ndotl = clamp01(nx * lx + ny * ly + nz * lz);
        const lit = clamp01(0.14 + Math.pow(ndotl, 0.72) * 0.84 + Math.pow(1 - nz, 2.2) * 0.14);
        setPixel(data, w, h, x, y, samplePaletteDither(m.ramp, lit, x, y));
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 6: World Tree & Living Star (Yggdrasil Cradling a Cosmic Star)    */
/* -------------------------------------------------------------------------- */

const YGG_SKY_RAMP: readonly RGB[] = [
  [5, 8, 22],
  [10, 16, 38],
  [16, 28, 56],
  [24, 44, 72],
  [44, 34, 76],
  [76, 46, 94],
];

const YGG_BARK_RAMP: readonly RGB[] = [
  [18, 16, 28],
  [42, 32, 36],
  [78, 56, 44],
  [122, 88, 56],
  [168, 128, 72],
  [222, 186, 108],
];

const YGG_CANOPY_RAMP: readonly RGB[] = [
  [8, 26, 36],
  [14, 52, 58],
  [22, 92, 84],
  [42, 146, 112],
  [92, 206, 146],
  [172, 242, 194],
  [242, 255, 228],
];

const LIVING_STAR_RAMP: readonly RGB[] = [
  [14, 34, 78],
  [26, 86, 148],
  [44, 162, 186],
  [118, 222, 166],
  [248, 174, 68],
  [255, 222, 118],
  [255, 250, 212],
];

function renderWorldTreeStar(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const starCx = w * 0.5;
  const starCy = h * 0.725;
  const starR = Math.min(w, h) * 0.16;
  const pulse = 0.92 + Math.sin(timeSec * 1.9) * 0.08;

  // 1. Deep cosmic sky with sweeping emerald-violet aurora curtains + starlight halo
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const neb1 = fbm(nx * 3.8 + timeSec * 0.02, ny * 3.2 - 0.5, 31);
      const neb2 = fbm(nx * 7.2 - 1.4, ny * 5.8 + 0.9, 53);
      const aurora1 =
        Math.exp(-Math.pow((ny - 0.28 + Math.sin(nx * 5.5 + timeSec * 0.22) * 0.11) * 3.8, 2)) *
        (0.45 + neb1 * 0.65);
      const aurora2 =
        Math.exp(-Math.pow((ny - 0.60 - Math.sin(nx * 4.4 - 0.9) * 0.14) * 3.4, 2)) *
        (0.32 + neb2 * 0.52);
      const starDist = Math.hypot(x - starCx, y - starCy) / starR;
      const bgVal = clamp01(neb1 * 0.36 + aurora1 * 0.44 + aurora2 * 0.32 - 0.12);
      let rgb = samplePaletteDither(YGG_SKY_RAMP, bgVal, x, y);

      if (aurora1 > 0.24 && ny < 0.62) {
        const aAmt = clamp01((aurora1 - 0.24) * 0.85);
        if (aAmt > bayerAt(x, y) * 1.18) {
          rgb = mixRgb(rgb, nx < 0.52 ? [58, 194, 168] : [132, 102, 206], aAmt * 0.42);
        }
      }

      // Radiant warm-gold + cyan cosmic bloom pouring off the cradled living star
      if (starDist < 3.6) {
        const halo = Math.exp(-(starDist - 0.82) * 1.38) * 0.82 * pulse;
        if (halo > bayerAt(x, y) * 1.05) {
          const warmCol: RGB = starDist < 1.65 ? [255, 208, 106] : starDist < 2.4 ? [78, 212, 184] : [64, 134, 198];
          rgb = mixRgb(rgb, warmCol, clamp01(halo * 0.58));
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Background twinkling stars & mythic celestial astrolabe rings framing the tree!
  const starCount = Math.round((w * h) / 600);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 7, 907) * w);
    const sy = Math.floor(hash2(i, 19, 911) * h);
    const tw = Math.sin(timeSec * (1.2 + (i % 5) * 0.3) + i * 2.4);
    const sc: RGB = tw > 0.4 ? (i % 3 === 0 ? [255, 240, 192] : [206, 244, 238]) : [126, 154, 198];
    if (i % 15 === 0 && tw > 0.35) {
      drawSparkleStar(data, w, h, sx, sy, 2, sc, [132, 214, 196]);
    } else {
      setPixel(data, w, h, sx, sy, sc);
    }
  }

  // Grand golden astrolabe crescent halo sweeping clearly behind the entire World Tree
  const scale = Math.min(w, h) / 300;
  const arcCy = h * 0.42;
  const arcR = Math.min(w, h) * 0.41;
  for (let a = 0; a < 360; a++) {
    const rad = (a * Math.PI) / 180;
    const ax = starCx + Math.cos(rad) * arcR * 1.18;
    const ay = arcCy + Math.sin(rad) * arcR * 0.92;
    const tw = 0.55 + 0.35 * Math.sin(rad * 16 + timeSec * 1.1);
    if (tw > bayerAt(Math.round(ax), Math.round(ay)) * 0.9) {
      blendPixel(data, w, h, ax, ay, [248, 220, 134], tw * 0.62);
      if (a % 30 === 0) {
        drawSparkleStar(data, w, h, ax, ay, 2, [255, 246, 198], [134, 238, 206]);
      }
    }
  }

  // 2. BACK Roots cradling behind the living star (darker amber-emerald hues)
  const backRootDefs = [
    [starCx - 16 * scale, h * 0.54, starCx - 66 * scale, h * 0.68, starCx - 30 * scale, h * 0.88],
    [starCx + 16 * scale, h * 0.54, starCx + 68 * scale, h * 0.67, starCx + 32 * scale, h * 0.89],
    [starCx - 6 * scale, h * 0.55, starCx - 18 * scale, h * 0.72, starCx - 2 * scale, h * 0.94],
    [starCx + 8 * scale, h * 0.55, starCx + 24 * scale, h * 0.73, starCx + 8 * scale, h * 0.93],
  ];
  for (const r of backRootDefs) {
    drawQuadraticTube(
      data, w, h,
      r[0], r[1], r[2], r[3], r[4], r[5],
      7.5 * scale, 2.2 * scale,
      YGG_BARK_RAMP, 0, -0.8,
      [96, 224, 178], 0.35,
    );
  }

  // 3. Faint tilted energy ring behind the Living Star
  const sRingRx = starR * 1.62;
  const sRingRy = starR * 0.39;
  for (let i = 0; i < 260; i++) {
    const a = Math.PI + (i / 260) * Math.PI;
    const rx = Math.cos(a) * sRingRx;
    const ry = Math.sin(a) * sRingRy;
    const tilt = -0.18;
    const wx = starCx + rx * Math.cos(tilt) - ry * Math.sin(tilt);
    const wy = starCy + rx * Math.sin(tilt) + ry * Math.cos(tilt);
    blendPixel(data, w, h, wx, wy, [132, 242, 206], 0.68);
    blendPixel(data, w, h, wx, wy + 1, [255, 224, 132], 0.42);
  }

  // 4. The Living Star (Rich swirling turquoise-emerald-amber celestial world!)
  for (let y = Math.floor(starCy - starR - 1); y <= Math.ceil(starCy + starR + 1); y++) {
    if (y < 0 || y >= h) continue;
    for (let x = Math.floor(starCx - starR - 1); x <= Math.ceil(starCx + starR + 1); x++) {
      if (x < 0 || x >= w) continue;
      const dx = x - starCx;
      const dy = y - starCy;
      const nr = Math.hypot(dx, dy) / starR;
      if (nr <= 1.0) {
        const nx = dx / starR;
        const ny = dy / starR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const rot = timeSec * 0.28;
        const sx = nx * Math.cos(rot) + nz * Math.sin(rot);
        const warp = fbm(sx * 3.1 + 1.1, ny * 3.1 - timeSec * 0.14, 59);
        const swirl = fbm(sx * 5.2 + warp * 2.5, ny * 5.2 - warp * 1.9, 83);
        const rimBoost = Math.pow(1 - nz, 1.8) * 0.28;
        const coreGlow = Math.pow(nz, 0.72) * pulse;
        const val = clamp01(0.06 + swirl * 0.68 + coreGlow * 0.34 - rimBoost * 0.55);
        let col = samplePaletteDither(LIVING_STAR_RAMP, val, x, y);
        // Subtle incandescent cyan-gold atmospheric rim right along star edge
        if (nr > 0.86) {
          col = mixRgb(col, [186, 252, 232], (nr - 0.86) / 0.14 * 0.55);
        }
        setPixel(data, w, h, x, y, col);
      }
    }
  }

  // Front half of delicate energy ring around the Living Star
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * Math.PI;
    const rx = Math.cos(a) * sRingRx;
    const ry = Math.sin(a) * sRingRy;
    const tilt = -0.18;
    const wx = starCx + rx * Math.cos(tilt) - ry * Math.sin(tilt);
    const wy = starCy + rx * Math.sin(tilt) + ry * Math.cos(tilt);
    blendPixel(data, w, h, wx, wy, [255, 240, 178], 0.9);
    blendPixel(data, w, h, wx, wy + 1, [98, 236, 198], 0.52);
  }

  // 5. Majestic Yggdrasil Trunk & Sculptural Boughs (lit warmly from below by the star!)
  const trunkBaseY = h * 0.56;
  const trunkTopY = h * 0.31;
  drawQuadraticTube(
    data, w, h,
    starCx - 4 * scale, trunkBaseY,
    starCx + 4 * scale, h * 0.43,
    starCx - 1 * scale, trunkTopY,
    18 * scale, 10.5 * scale,
    YGG_BARK_RAMP, 0.2, 0.85,
    [255, 214, 112], 0.52 * pulse,
  );
  // Twin twisted bark buttresses curving organically into the upper branches
  drawQuadraticTube(
    data, w, h,
    starCx - 16 * scale, h * 0.55,
    starCx - 11 * scale, h * 0.44,
    starCx - 10 * scale, h * 0.30,
    10.5 * scale, 5.2 * scale,
    YGG_BARK_RAMP, 0.5, 0.65,
    [138, 242, 196], 0.46,
  );
  drawQuadraticTube(
    data, w, h,
    starCx + 16 * scale, h * 0.55,
    starCx + 13 * scale, h * 0.44,
    starCx + 9 * scale, h * 0.30,
    10.5 * scale, 5.2 * scale,
    YGG_BARK_RAMP, -0.5, 0.65,
    [255, 224, 134], 0.48,
  );

  // Glowing golden heart-rune vein running up the trunk center from the cradled star!
  for (let y = Math.floor(h * 0.33); y <= Math.floor(h * 0.55); y++) {
    const t = (y - h * 0.33) / (h * 0.22);
    const rx = starCx + Math.sin(t * Math.PI * 2.2) * 3.5 * scale;
    const glow = 0.65 + 0.3 * Math.sin(t * 14 - timeSec * 3.2);
    blendPixel(data, w, h, rx, y, [255, 242, 174], glow * 0.82);
    blendPixel(data, w, h, rx + 1, y, [112, 242, 202], glow * 0.48);
  }

  // Sweeping upper branches fanning out naturally into the vaulted canopy
  const branches = [
    [starCx - 6 * scale, h * 0.36, starCx - 58 * scale, h * 0.28, starCx - 116 * scale, h * 0.30, 8.5, 2.2],
    [starCx - 5 * scale, h * 0.32, starCx - 48 * scale, h * 0.19, starCx - 86 * scale, h * 0.15, 7.2, 2.0],
    [starCx + 5 * scale, h * 0.36, starCx + 60 * scale, h * 0.27, starCx + 118 * scale, h * 0.31, 8.5, 2.2],
    [starCx + 4 * scale, h * 0.31, starCx + 50 * scale, h * 0.19, starCx + 88 * scale, h * 0.15, 7.2, 2.0],
    [starCx - 1 * scale, h * 0.31, starCx - 16 * scale, h * 0.18, starCx - 28 * scale, h * 0.10, 6.8, 2.0],
    [starCx + 1 * scale, h * 0.31, starCx + 18 * scale, h * 0.17, starCx + 30 * scale, h * 0.11, 6.8, 2.0],
  ];
  for (const b of branches) {
    drawQuadraticTube(
      data, w, h,
      b[0], b[1], b[2], b[3], b[4], b[5],
      b[6] * scale, b[7] * scale,
      YGG_BARK_RAMP, 0.1, 0.75,
      [152, 246, 208], 0.38,
    );
  }

  // 6. FRONT Glowing Embracing Roots wrapping organically around the Living Star!
  const frontRoots: readonly [number, number, number, number, number, number, number, number, RGB][] = [
    [starCx - 14 * scale, h * 0.54, starCx - 88 * scale, h * 0.67, starCx - 42 * scale, h * 0.87, 10.5, 2.2, [255, 218, 118]],
    [starCx - 11 * scale, h * 0.55, starCx - 54 * scale, h * 0.68, starCx - 16 * scale, h * 0.84, 7.2, 1.8, [122, 244, 198]],
    [starCx - 18 * scale, h * 0.56, starCx - 112 * scale, h * 0.73, starCx - 74 * scale, h * 0.94, 6.4, 1.3, [112, 232, 192]],
    [starCx + 14 * scale, h * 0.54, starCx + 88 * scale, h * 0.68, starCx + 40 * scale, h * 0.88, 10.5, 2.2, [255, 218, 118]],
    [starCx + 11 * scale, h * 0.55, starCx + 56 * scale, h * 0.70, starCx + 18 * scale, h * 0.85, 7.0, 1.8, [122, 244, 198]],
    [starCx + 18 * scale, h * 0.56, starCx + 108 * scale, h * 0.74, starCx + 82 * scale, h * 0.92, 6.0, 1.2, [112, 232, 192]],
    [starCx - 42 * scale, h * 0.87, starCx - 4 * scale, h * 0.93, starCx + 30 * scale, h * 0.89, 3.2, 1.2, [255, 234, 152]],
    [starCx + 40 * scale, h * 0.88, starCx + 8 * scale, h * 0.95, starCx - 28 * scale, h * 0.91, 2.8, 1.0, [152, 248, 212]],
  ];
  for (const r of frontRoots) {
    drawQuadraticTube(
      data, w, h,
      r[0], r[1], r[2], r[3], r[4], r[5],
      r[6] * scale, r[7] * scale,
      YGG_BARK_RAMP, 0.0, 0.85,
      r[8], 0.78 * pulse,
    );
  }

  // 7. Towering Vaulted Yggdrasil Canopy with deep shadow depth & jewel blossom clusters!
  const clusters: readonly [number, number, number, number, number, number][] = [
    // Deep dark teal underside shadow billows behind branches
    [0.50, 0.25, 102, 34, 17, 0.0],
    [0.32, 0.28, 66, 26, 23, 0.0],
    [0.68, 0.28, 68, 26, 29, 0.0],
    // Sweeping graceful outer wings
    [0.23, 0.31, 52, 22, 37, 0.0],
    [0.77, 0.31, 54, 22, 41, 0.0],
    // Mid emerald-jade lush billows
    [0.38, 0.20, 58, 26, 47, 0.0],
    [0.62, 0.20, 58, 26, 53, 0.0],
    // Soaring domed royal crown!
    [0.44, 0.14, 46, 24, 59, 0.0],
    [0.56, 0.14, 46, 24, 61, 0.0],
    [0.50, 0.10, 48, 22, 67, 0.0],
    // Front lower sunlit leaf clusters overlapping trunk top
    [0.33, 0.34, 34, 15, 71, 0.0],
    [0.67, 0.34, 34, 15, 73, 0.0],
    [0.50, 0.24, 48, 20, 79, 0.0],
  ];
  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    const swayX = Math.sin(timeSec * 0.7 + i * 0.9) * 1.4 * scale;
    drawLeafCluster(
      data, w, h,
      w * c[0] + swayX, h * c[1],
      c[2] * scale, c[3] * scale,
      YGG_CANOPY_RAMP,
      0.0, -0.78,
      c[4],
    );
  }

  // Deliberate glowing starlight blossom clusters (jewel-like bouquets instead of noisy dots!)
  const blossoms: readonly [number, number, boolean][] = [
    [0.50, 0.10, true], [0.43, 0.14, false], [0.57, 0.14, false],
    [0.35, 0.20, true], [0.65, 0.20, true], [0.47, 0.21, true], [0.54, 0.23, false],
    [0.24, 0.29, true], [0.76, 0.29, true], [0.31, 0.33, false], [0.69, 0.33, false],
    [0.40, 0.26, true], [0.60, 0.26, true], [0.20, 0.32, false], [0.80, 0.32, false],
  ];
  for (let i = 0; i < blossoms.length; i++) {
    const [bx, by, isGold] = blossoms[i];
    const cxB = w * bx + Math.sin(timeSec * 0.8 + i) * 1.2 * scale;
    const cyB = h * by;
    const core: RGB = isGold ? [255, 250, 198] : [255, 218, 236];
    const rim: RGB = isGold ? [255, 212, 108] : [168, 248, 224];
    drawSparkleStar(data, w, h, cxB, cyB, i % 3 === 0 ? 3 : 2, core, rim);
    drawSparkleStar(data, w, h, cxB + 7 * scale, cyB + 3 * scale, 1, core, rim);
    drawSparkleStar(data, w, h, cxB - 6 * scale, cyB - 2 * scale, 1, core, rim);
  }

  // Hanging luminous star-vines swaying gently from outer canopy tips
  const vineXs = [0.19, 0.26, 0.33, 0.67, 0.74, 0.81];
  for (let i = 0; i < vineXs.length; i++) {
    const vx0 = w * vineXs[i];
    const vy0 = h * (0.31 + (i === 0 || i === 5 ? 0.02 : 0.05));
    const vLen = (28 + (i % 3) * 16) * scale;
    for (let k = 0; k < Math.floor(vLen); k++) {
      const t = k / vLen;
      const sway = Math.sin(timeSec * 1.5 + i * 1.7 + t * 2.2) * 3.2 * scale * t;
      const x = vx0 + sway;
      const y = vy0 + k;
      const col: RGB = k % 5 === 0 ? [255, 242, 164] : [116, 238, 198];
      blendPixel(data, w, h, x, y, col, 0.82 - t * 0.35);
      if (k === Math.floor(vLen) - 1) {
        drawSparkleStar(data, w, h, x, y, 2, [255, 248, 206], [116, 238, 198]);
      }
    }
  }

  // Drifting golden embers & mint star-petals rising around the star & canopy
  const motes = Math.round((w * h) / 1350);
  for (let i = 0; i < motes; i++) {
    const driftY = (hash2(i, 3, 941) * h - timeSec * (7 + (i % 5) * 2.2)) % h;
    const my = (driftY + h) % h;
    const mx =
      hash2(i, 9, 947) * w + Math.sin(timeSec * 0.85 + i * 1.9) * 12 * scale;
    const tw = Math.sin(timeSec * 2.8 + i * 2.3);
    if (tw > -0.25) {
      const gold = i % 2 === 0;
      const col: RGB = gold ? [255, 234, 144] : [168, 255, 224];
      if (i % 9 === 0 && tw > 0.45) {
        drawSparkleStar(data, w, h, mx, my, 2, col, gold ? [255, 198, 92] : [76, 212, 178]);
      } else {
        setPixel(data, w, h, mx, my, col);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 7: Floating Sky Island (Laputa Sanctuary, Twin Falls & Cloud Sea) */
/* -------------------------------------------------------------------------- */

const SKY_ISLAND_SKY_RAMP: readonly RGB[] = [
  [36, 98, 166],
  [68, 146, 196],
  [118, 194, 216],
  [178, 226, 222],
  [236, 240, 206],
  [255, 248, 214],
];

const CLOUD_SEA_RAMP: readonly RGB[] = [
  [118, 142, 184],
  [156, 176, 206],
  [198, 210, 224],
  [234, 234, 226],
  [255, 250, 236],
];

const ISLAND_ROCK_RAMP: readonly RGB[] = [
  [26, 30, 48],
  [54, 52, 68],
  [92, 82, 86],
  [136, 114, 98],
  [176, 148, 116],
  [214, 186, 144],
];

const ISLAND_GRASS_RAMP: readonly RGB[] = [
  [16, 48, 42],
  [28, 86, 56],
  [52, 134, 68],
  [92, 178, 80],
  [154, 214, 98],
  [216, 238, 136],
];

const TEMPLE_STONE_RAMP: readonly RGB[] = [
  [68, 72, 88],
  [118, 116, 120],
  [172, 162, 146],
  [218, 206, 180],
  [248, 240, 214],
];

const TEMPLE_DOME_RAMP: readonly RGB[] = [
  [26, 74, 86],
  [44, 122, 128],
  [84, 168, 158],
  [148, 212, 186],
  [224, 246, 218],
];

function drawCloudPuffBank(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  puffs: readonly [number, number, number, number][],
  baseY: number,
  ramp: readonly RGB[],
  driftPx: number,
  wrapW: number,
): void {
  // Compute seamless merged silhouette heightmap across overlapping fluffy cumulus puffs
  const topY = new Float32Array(w);
  topY.fill(baseY + 24);
  for (let x = 0; x < w; x++) {
    let bestY = baseY + 18;
    const xWrap = (x + driftPx) % wrapW;
    for (const [cxFrac, cyOff, rx, ry] of puffs) {
      const cx = cxFrac * wrapW;
      let dx = xWrap - cx;
      if (dx > wrapW * 0.5) dx -= wrapW;
      if (dx < -wrapW * 0.5) dx += wrapW;
      const nx = dx / rx;
      if (Math.abs(nx) < 1.0) {
        const dome = Math.sqrt(1 - nx * nx) * ry;
        const puffY = baseY + cyOff - dome;
        if (puffY < bestY) bestY = puffY;
      }
    }
    // Add scalloped billowing cumulus micro-bumps so puffs merge organically into clouds!
    const billow =
      (fbm((x + driftPx) * 0.032, baseY * 0.02, 53) - 0.5) * 14 +
      (fbm((x + driftPx) * 0.085, 1.7, 71) - 0.5) * 6;
    topY[x] = bestY + billow;
  }

  for (let x = 0; x < w; x++) {
    const ridgeY = Math.floor(topY[x]);
    for (let y = Math.max(0, ridgeY); y < h; y++) {
      const depth = y - ridgeY;
      const globalDepth = clamp01((y - baseY + 34) / Math.max(1, h - baseY + 34));
      const fuz = (fbm((x + driftPx) * 0.045, y * 0.055, 89) - 0.5) * 0.24;
      // Sunlit warm cream billowing crests melting smoothly into cool lavender valleys!
      const crest = Math.exp(-depth * 0.085) * 0.44;
      const lit = clamp01(0.56 + crest - globalDepth * 0.52 + fuz);
      // Soft Bayer-dithered feathered cloud top edge
      if (depth < 4) {
        const edgeFade = (depth + 1) / 5;
        if (edgeFade > bayerAt(x, y) * 0.95) {
          setPixel(data, w, h, x, y, samplePaletteDither(ramp, clamp01(lit + 0.14), x, y));
        }
      } else {
        setPixel(data, w, h, x, y, samplePaletteDither(ramp, lit, x, y));
      }
    }
  }
}

function drawFloatingIslet(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  topY: number,
  halfW: number,
  depth: number,
  seed: number,
): void {
  const x0 = Math.max(0, Math.floor(cx - halfW - 4));
  const x1 = Math.min(w - 1, Math.ceil(cx + halfW + 4));
  const y0 = Math.max(0, Math.floor(topY - 12));
  const y1 = Math.min(h - 1, Math.ceil(topY + depth + 6));

  for (let y = y0; y <= y1; y++) {
    const dy = y - topY;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const nx = dx / halfW;
      if (Math.abs(nx) > 1.06) continue;

      // Sculpted rounded grassy mound top & jagged inverted craggy cliff cone underneath
      const hillTop =
        -Math.cos(clamp01(Math.abs(nx)) * Math.PI * 0.5) * (depth * 0.16) -
        Math.exp(-Math.pow((nx + 0.18) * 3.0, 2)) * (depth * 0.08);
      const rockTaper = Math.pow(Math.max(0, 1 - Math.abs(nx)), 0.72) * depth;
      const crag =
        Math.sin(nx * 11 + seed) * depth * 0.11 +
        (fbm(x * 0.06 + seed, y * 0.04, seed) - 0.5) * depth * 0.28;
      const bottom = rockTaper + crag;

      if (dy >= hillTop && dy <= bottom) {
        const overhang =
          4 +
          (1 - Math.abs(nx)) * (depth * 0.14) +
          Math.sin(x * 0.18 + seed) * 2.8 +
          Math.cos(x * 0.42 + seed * 2) * 1.4;
        if (dy < hillTop + overhang) {
          const lit = clamp01(0.46 - nx * 0.36 + (hillTop + overhang - dy) / overhang * 0.34);
          setPixel(data, w, h, x, y, samplePaletteDither(ISLAND_GRASS_RAMP, lit, x, y));
        } else {
          // Deep vertical rock facet crags catching golden upper-left sunlight vs cool slate shadow
          const facet = Math.sin(dx * 0.16 + fbm(x * 0.05, y * 0.06, seed + 17) * 4.5);
          const strata = Math.sin(y * 0.28 + facet * 0.8) * 0.12;
          const vFade = clamp01(1 - dy / Math.max(1, bottom));
          const mossDrip =
            dy < hillTop + overhang + 14 * (depth / 84) &&
            fbm(x * 0.12 + seed, y * 0.08, seed + 29) > 0.62;
          if (mossDrip) {
            setPixel(
              data, w, h, x, y,
              samplePaletteDither(ISLAND_GRASS_RAMP, clamp01(0.32 - nx * 0.28 + vFade * 0.2), x, y),
            );
          } else {
            const lit = clamp01(0.24 - nx * 0.34 + facet * 0.18 + vFade * 0.26 + strata);
            setPixel(data, w, h, x, y, samplePaletteDither(ISLAND_ROCK_RAMP, lit, x, y));
          }
        }
      }
    }
  }
}

function drawWaterfallStream(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  xCenter: number,
  yStart: number,
  yEnd: number,
  streamW: number,
  timeSec: number,
  seed: number,
): void {
  const halfW = streamW * 0.5;
  // Rounded mossy lip spilling smoothly over the cliff edge
  for (let dy = -2; dy <= 3; dy++) {
    for (let dx = -Math.ceil(halfW * 1.35); dx <= Math.ceil(halfW * 1.35); dx++) {
      if (Math.hypot(dx / (halfW * 1.35), dy / 3.2) <= 1.0) {
        const col: RGB = dy <= 0 ? [252, 254, 255] : [178, 234, 248];
        blendPixel(data, w, h, xCenter + dx, yStart + dy, col, 0.92);
      }
    }
  }

  for (let y = Math.floor(yStart + 1); y <= Math.floor(yEnd); y++) {
    if (y < 0 || y >= h) continue;
    const prog = (y - yStart) / Math.max(1, yEnd - yStart);
    const curHalf = halfW * (0.94 + prog * 0.42);
    for (let x = Math.floor(xCenter - curHalf - 3); x <= Math.ceil(xCenter + curHalf + 3); x++) {
      if (x < 0 || x >= w) continue;
      const dist = Math.abs(x - xCenter);
      if (dist <= curHalf) {
        const edgeFoam = dist / curHalf;
        const streak =
          Math.sin(x * 0.78 + seed) * 0.34 +
          Math.sin((y - timeSec * 62) * 0.3 + x * 0.38) * 0.46;
        const bright = edgeFoam > 0.62 || prog < 0.08 || prog > 0.78 || streak > 0.2;
        const col: RGB =
          prog < 0.06 || streak > 0.48
            ? [252, 254, 255]
            : bright
              ? [196, 240, 250]
              : [86, 184, 218];
        blendPixel(data, w, h, x, y, col, clamp01(0.92 - prog * 0.16));
      } else if (dist <= curHalf + 2.2) {
        // Fine billowing spray mist along waterfall flanks
        const spray = fbm(x * 0.2, (y - timeSec * 36) * 0.15, seed);
        if (spray > 0.54) {
          blendPixel(data, w, h, x, y, [242, 250, 255], (spray - 0.54) * 1.4);
        }
      }
    }
  }

  // Lush billowing cumulus splash mist clouds where waterfall plunges into the cloud sea
  const puffOffsets: readonly [number, number, number, number][] = [
    [0, 0, streamW * 1.5, streamW * 0.95],
    [-streamW * 0.9, streamW * 0.2, streamW * 1.0, streamW * 0.7],
    [streamW * 0.95, streamW * 0.18, streamW * 1.05, streamW * 0.72],
  ];
  for (const [ox, oy, rx, ry] of puffOffsets) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const px = Math.round(xCenter + ox + dx);
        const py = Math.round(yEnd + oy + dy + Math.sin(timeSec * 2.8 + dx * 0.15) * 1.2);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d < 1.0) {
          const puff = (1 - d) * (0.72 + fbm(px * 0.12, py * 0.12 - timeSec * 1.3, seed) * 0.42);
          if (puff > bayerAt(px, py) * 0.95) {
            blendPixel(data, w, h, px, py, dy < 0 ? [255, 253, 246] : [222, 236, 244], clamp01(puff));
          }
        }
      }
    }
  }
}

function renderSkyIsland(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const scale = Math.min(w, h) / 300;
  const bob = Math.sin(timeSec * 0.85) * 3.0 * scale;
  const islandCx = w * 0.5;
  const topY = h * 0.44 + bob;
  const halfW = w * 0.265;
  const rockDepth = h * 0.295;

  // 1. Vibrant azure-to-golden-peach sunlit sky + volumetric god-rays
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const sunDist = Math.hypot((nx - 0.16) * 1.3, ny - 0.12);
      const skyVal = clamp01(ny * 0.92 + Math.exp(-sunDist * 2.1) * 0.48 - 0.08);
      let rgb = samplePaletteDither(SKY_ISLAND_SKY_RAMP, skyVal, x, y);

      // Soft sunlit golden orb glow upper-left
      if (sunDist < 0.24) {
        const g = Math.pow(1 - sunDist / 0.24, 1.9) * 0.72;
        rgb = mixRgb(rgb, [255, 252, 224], g);
      }

      // Soft high-altitude distant cloud puffs framing the sky horizon
      if (ny < 0.44) {
        const cirrus = fbm(nx * 4.2 + timeSec * 0.02, ny * 11.0, 17);
        if (cirrus > 0.66) {
          const cAmt = clamp01((cirrus - 0.66) * 2.2);
          if (cAmt > bayerAt(x, y) * 1.1) {
            rgb = mixRgb(rgb, [255, 248, 226], cAmt * 0.48);
          }
        }
      }

      // Diagonal Bayer-dithered golden sunbeams streaming across the floating island
      const beamCoord = nx - ny * 0.52;
      const b1 = Math.exp(-Math.pow((beamCoord - 0.06) * 13, 2));
      const b2 = Math.exp(-Math.pow((beamCoord - 0.26) * 15, 2)) * 0.9;
      const b3 = Math.exp(-Math.pow((beamCoord - 0.46) * 12, 2)) * 0.58;
      const beam = (b1 + b2 + b3) * clamp01(1 - ny * 0.52) * 0.58;
      if (beam > 0.1 && beam > bayerAt(x, y) * 1.18) {
        rgb = mixRgb(rgb, [255, 250, 212], beam * 0.42);
      }

      const p = (y * w + x) * 4;
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 2. Lush distant billowing Ghibli cumulus cloud sea behind the islands
  const farPuffs: readonly [number, number, number, number][] = [
    [0.06, 6 * scale, 48 * scale, 26 * scale],
    [0.18, -4 * scale, 56 * scale, 32 * scale],
    [0.33, 8 * scale, 44 * scale, 24 * scale],
    [0.48, -8 * scale, 64 * scale, 34 * scale],
    [0.64, 4 * scale, 50 * scale, 28 * scale],
    [0.79, -10 * scale, 62 * scale, 36 * scale],
    [0.93, 2 * scale, 52 * scale, 30 * scale],
  ];
  drawCloudPuffBank(data, w, h, farPuffs, h * 0.72, CLOUD_SEA_RAMP, timeSec * 4.5, w * 1.12);

  // 3. Satellite floating mossy rock islets with hanging roots & independent bobbing
  const islets = [
    { x: w * 0.15, y: h * 0.45 + Math.sin(timeSec * 1.1 + 1.2) * 4.0 * scale, hw: 26 * scale, d: 34 * scale, s: 101 },
    { x: w * 0.255, y: h * 0.62 + Math.sin(timeSec * 1.4 + 2.8) * 3.0 * scale, hw: 14 * scale, d: 20 * scale, s: 107 },
    { x: w * 0.84, y: h * 0.40 + Math.sin(timeSec * 0.95 + 0.6) * 4.5 * scale, hw: 28 * scale, d: 38 * scale, s: 113 },
  ];
  for (const isl of islets) {
    drawFloatingIslet(data, w, h, isl.x, isl.y, isl.hw, isl.d, isl.s);
    for (let k = 0; k < Math.floor(18 * scale); k++) {
      const sway = Math.sin(timeSec * 1.5 + isl.s + k * 0.18) * 1.6 * scale;
      setPixel(data, w, h, isl.x + sway, isl.y + isl.d * 0.8 + k, [44, 126, 68]);
      if (k < 10 * scale) setPixel(data, w, h, isl.x - 5 * scale + sway * 0.8, isl.y + isl.d * 0.65 + k, [36, 98, 56]);
    }
  }

  // 4. Hero Floating Island Rock Body & Lush Emerald Meadow
  drawFloatingIslet(data, w, h, islandCx, topY, halfW, rockDepth, 211);

  // Thick gnarled roots & swaying emerald vines cascading beneath the cliff edge
  const vineOffsets = [-0.72, -0.52, -0.22, 0.10, 0.38, 0.62, 0.78];
  for (let i = 0; i < vineOffsets.length; i++) {
    const ox = vineOffsets[i];
    const vx0 = islandCx + ox * halfW;
    const vy0 = topY + (1 - Math.abs(ox)) * rockDepth * 0.62;
    const vLen = (20 + (i % 3) * 14) * scale;
    for (let k = 0; k < Math.floor(vLen); k++) {
      const t = k / vLen;
      const sway = Math.sin(timeSec * 1.6 + i * 1.5 + t * 2) * 2.8 * scale * t;
      const col: RGB = k % 3 === 0 ? [98, 178, 82] : [36, 102, 58];
      setPixel(data, w, h, vx0 + sway, vy0 + k, col);
      if (k < vLen * 0.5 && i % 2 === 0) setPixel(data, w, h, vx0 + sway + 1, vy0 + k, [28, 76, 48]);
    }
  }

  // 5. Classical Laputa Sanctuary Temple with Stepped Plinth, Fluted Columns & Ribbed Dome
  const domeCx = islandCx - halfW * 0.18;
  const baseY = topY - 4 * scale;
  const bldgW = 54 * scale;
  const bldgH = 26 * scale;

  // Stepped sandstone foundation plinth
  for (let y = Math.floor(baseY - 4 * scale); y <= Math.floor(baseY + 2 * scale); y++) {
    const pad = y > baseY - 1 * scale ? 6 * scale : 3 * scale;
    for (let x = Math.floor(domeCx - bldgW * 0.5 - pad); x <= Math.ceil(domeCx + bldgW * 0.5 + pad); x++) {
      const nx = (x - domeCx) / (bldgW * 0.5 + pad);
      setPixel(data, w, h, x, y, samplePaletteDither(TEMPLE_STONE_RAMP, clamp01(0.62 - nx * 0.34), x, y));
    }
  }
  // Recessed wall & crisp colonnade pillars with shadow grooves
  for (let y = Math.floor(baseY - bldgH); y <= Math.floor(baseY - 3 * scale); y++) {
    for (let x = Math.floor(domeCx - bldgW * 0.5); x <= Math.ceil(domeCx + bldgW * 0.5); x++) {
      const nx = (x - domeCx) / (bldgW * 0.5);
      const colSlot = ((x - (domeCx - bldgW * 0.5)) / (9 * scale)) % 1;
      const isPillar = colSlot < 0.38;
      const isCornice = y <= baseY - bldgH + 3.5 * scale;
      const baseLit = isCornice ? 0.84 : isPillar ? 0.72 : 0.42;
      setPixel(data, w, h, x, y, samplePaletteDither(TEMPLE_STONE_RAMP, clamp01(baseLit - nx * 0.32), x, y));
    }
  }
  // Warm amber-glowing arched sanctuary portal & twin flanking lancet windows
  for (let i = -1; i <= 1; i++) {
    const wx = domeCx + i * 16 * scale;
    const archW = i === 0 ? 6.0 * scale : 3.2 * scale;
    const archH = i === 0 ? 13 * scale : 8 * scale;
    for (let dy = -Math.floor(archH); dy <= 0; dy++) {
      for (let dx = -Math.floor(archW); dx <= Math.floor(archW); dx++) {
        const inside = dy > -archH * 0.45 || Math.hypot(dx / archW, (dy + archH * 0.45) / (archH * 0.55)) <= 1;
        if (inside) {
          const glow: RGB = dy < -archH * 0.35 ? [255, 240, 164] : [248, 198, 98];
          setPixel(data, w, h, wx + dx, baseY - 3 * scale + dy, glow);
        }
      }
    }
  }
  // Golden rim cornice band & ribbed patina copper-teal dome
  const domeR = 22 * scale;
  const domeCy = baseY - bldgH;
  for (let x = Math.floor(domeCx - domeR - 2); x <= Math.ceil(domeCx + domeR + 2); x++) {
    setPixel(data, w, h, x, domeCy, [238, 206, 118]);
    setPixel(data, w, h, x, domeCy + 1, [168, 134, 68]);
  }
  for (let dy = -Math.ceil(domeR); dy <= -1; dy++) {
    for (let dx = -Math.ceil(domeR); dx <= Math.ceil(domeR); dx++) {
      const d = Math.hypot(dx, dy) / domeR;
      if (d <= 1.0) {
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const rib = Math.abs(Math.sin((dx / domeR) * 7.2)) < 0.14 ? 0.18 : 0;
        const lit = clamp01(0.42 - (dx / domeR) * 0.4 + nz * 0.36 + rib);
        setPixel(data, w, h, domeCx + dx, domeCy + dy, samplePaletteDither(TEMPLE_DOME_RAMP, lit, domeCx + dx, domeCy + dy));
      }
    }
  }
  // Golden spire & fluttering sky pennant
  const spireH = 20 * scale;
  for (let k = 0; k <= Math.floor(spireH); k++) {
    setPixel(data, w, h, domeCx, domeCy - domeR - k, k > spireH - 4 ? [255, 248, 196] : [224, 188, 96]);
    if (k < 4 * scale) {
      setPixel(data, w, h, domeCx - 1, domeCy - domeR - k, [202, 162, 76]);
      setPixel(data, w, h, domeCx + 1, domeCy - domeR - k, [246, 214, 126]);
    }
  }
  const flagLen = Math.floor(16 * scale);
  for (let k = 1; k <= flagLen; k++) {
    const wave = Math.sin(timeSec * 4.5 - k * 0.42) * 1.8 * scale * (k / flagLen);
    const fy = domeCy - domeR - spireH + 2 * scale + wave;
    setPixel(data, w, h, domeCx + k, fy, [252, 232, 152]);
    if (k < flagLen * 0.85) setPixel(data, w, h, domeCx + k, fy + 1, [82, 194, 192]);
  }

  // 6. Colossal Guardian Tree framing the sanctuary on the right terrace
  const treeCx = islandCx + halfW * 0.30;
  const treeBaseY = topY - 4 * scale;
  drawQuadraticTube(
    data, w, h,
    treeCx, treeBaseY + 2 * scale,
    treeCx + 4 * scale, treeBaseY - 18 * scale,
    treeCx - 2 * scale, treeBaseY - 40 * scale,
    8.5 * scale, 4.2 * scale,
    ISLAND_ROCK_RAMP, -0.7, -0.4,
  );
  const treeBlobs: readonly [number, number, number, number, number][] = [
    [-24, -40, 28, 18, 17],
    [18, -38, 30, 20, 23],
    [-4, -58, 34, 24, 29],
    [22, -52, 24, 16, 31],
  ];
  for (let i = 0; i < treeBlobs.length; i++) {
    const b = treeBlobs[i];
    const sway = Math.sin(timeSec * 0.9 + i * 1.2) * 0.8 * scale;
    drawLeafCluster(
      data, w, h,
      treeCx + b[0] * scale + sway, treeBaseY + b[1] * scale,
      b[2] * scale, b[3] * scale,
      ISLAND_GRASS_RAMP, -0.65, -0.65, b[4],
      [255, 244, 176], 0.04,
    );
  }
  // Small lush foreground bushes along meadow rim
  drawLeafCluster(data, w, h, islandCx - halfW * 0.65, topY - 4 * scale, 14 * scale, 8 * scale, ISLAND_GRASS_RAMP, -0.6, -0.7, 91);
  drawLeafCluster(data, w, h, islandCx + halfW * 0.72, topY - 3 * scale, 12 * scale, 7 * scale, ISLAND_GRASS_RAMP, -0.6, -0.7, 97);

  // 7. Twin Animated Waterfalls spilling smoothly over mossy cliffs into splash mist plumes!
  const wf1X = islandCx - halfW * 0.36;
  const wf2X = islandCx + halfW * 0.50;
  drawWaterfallStream(data, w, h, wf1X, topY + 2 * scale, h * 0.83, 14 * scale, timeSec, 41);
  drawWaterfallStream(data, w, h, wf2X, topY + 3 * scale, h * 0.81, 8.5 * scale, timeSec + 1.3, 67);

  // 8. Foreground lush rolling cumulus cloud sea hugging bottom frame
  const nearPuffs: readonly [number, number, number, number][] = [
    [0.05, 8 * scale, 52 * scale, 26 * scale],
    [0.21, -2 * scale, 60 * scale, 30 * scale],
    [0.37, 10 * scale, 50 * scale, 24 * scale],
    [0.54, 4 * scale, 58 * scale, 28 * scale],
    [0.71, -4 * scale, 62 * scale, 32 * scale],
    [0.88, 6 * scale, 54 * scale, 28 * scale],
  ];
  drawCloudPuffBank(data, w, h, nearPuffs, h * 0.88, CLOUD_SEA_RAMP, timeSec * 10.0, w * 1.14);

  // 9. Crisp soaring white gulls gliding smoothly across the cerulean sky
  for (let i = 0; i < 6; i++) {
    const bx = ((w * 0.12 + i * 74 * scale + timeSec * (11 + (i % 3) * 3)) % (w + 28)) - 14;
    const by = h * (0.14 + (i % 3) * 0.085) + Math.sin(timeSec * 1.8 + i * 1.7) * 5 * scale;
    const flap = Math.sin(timeSec * 5.2 + i * 2.1) * 3.0 * scale;
    const span = Math.round((5 + (i % 2) * 2) * scale);
    setPixel(data, w, h, bx, by, [255, 253, 246]);
    setPixel(data, w, h, bx, by + 1, [168, 198, 224]);
    for (let k = 1; k <= span; k++) {
      const arch = Math.sin((k / span) * Math.PI * 0.78) * flap;
      setPixel(data, w, h, bx - k, by - arch, [255, 253, 246]);
      setPixel(data, w, h, bx + k, by - arch, [255, 253, 246]);
      if (k <= span * 0.65) {
        setPixel(data, w, h, bx - k, by - arch + 1, [178, 206, 232]);
        setPixel(data, w, h, bx + k, by - arch + 1, [178, 206, 232]);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 8: Eclipse Citadel (Total Solar Eclipse, Diamond Ring & Spire)    */
/* -------------------------------------------------------------------------- */

const ECLIPSE_SKY_RAMP: readonly RGB[] = [
  [5, 4, 16],
  [14, 9, 34],
  [30, 14, 56],
  [58, 20, 74],
  [104, 34, 78],
  [162, 62, 72],
];

const CORONA_RAMP: readonly RGB[] = [
  [48, 16, 62],
  [118, 28, 86],
  [196, 62, 58],
  [242, 134, 48],
  [255, 208, 102],
  [255, 244, 188],
  [255, 254, 244],
];

function renderEclipseCitadel(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const scale = Math.min(w, h) / 300;
  const sunCx = w * 0.5;
  const sunCy = h * 0.34;
  const sunR = Math.min(w, h) * 0.165;

  // Slowly shimmering diamond-ring glint near upper-left limb of totality
  const ringAngle = -2.28 + Math.sin(timeSec * 0.42) * 0.24;
  const drX = sunCx + Math.cos(ringAngle) * (sunR * 1.01);
  const drY = sunCy + Math.sin(ringAngle) * (sunR * 1.01);
  const drPulse = 0.88 + Math.sin(timeSec * 3.4) * 0.12;

  // 1. Totality sky + dramatic swirling solar corona + diamond ring starburst
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const dx = x - sunCx;
      const dy = y - sunCy;
      const r = Math.hypot(dx, dy);
      const nr = r / sunR;
      const angle = Math.atan2(dy, dx);
      const p = (y * w + x) * 4;

      // Rich twilight totality gradient intensifying along the lower horizon
      const neb = fbm(nx * 4.0 + 1.2, ny * 3.5 - 0.6, 23);
      const horizonGlow = Math.pow(clamp01((ny - 0.38) / 0.58), 1.6) * 0.65;
      const skyVal = clamp01(neb * 0.28 + horizonGlow - 0.08);
      let rgb = samplePaletteDither(ECLIPSE_SKY_RAMP, skyVal, x, y);

      if (nr < 0.99) {
        // Pitch-black velvet lunar disc occluding the sun!
        const innerFade = clamp01((nr - 0.86) / 0.13);
        rgb = mixRgb([4, 4, 12], [28, 16, 48], innerFade * 0.38);
      } else {
        // Smooth sweeping equatorial solar corona streamers + polar plumes (zero box seams!)
        const streamerNoise = fbm(
          Math.cos(angle) * 2.4 + timeSec * 0.16,
          Math.sin(angle) * 2.4 - timeSec * 0.12 + nr * 0.72,
          67,
        );
        const eqWings = Math.pow(Math.abs(Math.cos(angle + 0.16)), 1.45);
        const eqStretch = 0.36 + 0.64 * eqWings;
        const raySpikes =
          0.42 +
          0.58 * Math.pow(Math.max(0, Math.sin(angle * 7 + streamerNoise * 3.2 + timeSec * 0.25)), 2);
        const falloff = 1.65 + (1 - eqStretch) * 0.95 - raySpikes * 0.42;
        const corona = Math.exp(-(nr - 0.98) * falloff) * (0.82 + streamerNoise * 0.46) * clamp01(1.3 - (nr - 1.0) * 0.32);

        // Tight blazing chromosphere rim hugging the lunar silhouette
        const rimGlow = Math.exp(-(nr - 0.99) * 26) * 1.18;
        const totCorona = clamp01(Math.max(corona, rimGlow) * Math.exp(-Math.max(0, nr - 2.35) * 1.8));
        if (totCorona > 0.03 && totCorona > bayerAt(x, y) * 0.94) {
          rgb = samplePaletteDither(CORONA_RAMP, clamp01(totCorona * 0.96), x, y);
        }

        // Dramatic diamond-ring radial diffraction glow
        const dDx = x - drX;
        const dDy = y - drY;
        const dDist = Math.hypot(dDx, dDy) / sunR;
        if (dDist < 1.35) {
          const flare = Math.exp(-dDist * 4.4) * 1.25 * drPulse;
          if (flare > 0.08 && flare > bayerAt(x, y) * 0.85) {
            const flareCol: RGB = flare > 0.72 ? [255, 254, 240] : [255, 214, 134];
            rgb = mixRgb(rgb, flareCol, clamp01(flare));
          }
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Sharp starburst cross-spikes on the Diamond Ring point!
  const spikeLen = Math.round(sunR * 1.15 * drPulse);
  for (let k = -spikeLen; k <= spikeLen; k++) {
    const f = 1 - Math.abs(k) / (spikeLen + 1);
    const a = Math.pow(f, 1.8) * 0.95;
    blendPixel(data, w, h, drX + k, drY, [255, 252, 232], a);
    blendPixel(data, w, h, drX, drY + k, [255, 246, 206], a * 0.88);
    if (Math.abs(k) < spikeLen * 0.58) {
      const df = 1 - Math.abs(k) / (spikeLen * 0.58);
      blendPixel(data, w, h, drX + k * 0.72, drY + k * 0.72, [255, 224, 148], df * 0.62);
      blendPixel(data, w, h, drX + k * 0.72, drY - k * 0.72, [255, 224, 148], df * 0.62);
    }
  }

  // Totality sky stars appearing beyond the inner corona
  const starCount = Math.round((w * h) / 700);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 5, 811) * w);
    const sy = Math.floor(hash2(i, 13, 821) * h * 0.74);
    if (Math.hypot(sx - sunCx, sy - sunCy) < sunR * 1.55) continue;
    const tw = Math.sin(timeSec * (1.3 + (i % 5) * 0.3) + i * 2.5);
    const sc: RGB = tw > 0.4 ? [255, 244, 212] : [176, 174, 224];
    if (i % 15 === 0 && tw > 0.38) {
      drawSparkleStar(data, w, h, sx, sy, 2, sc, [186, 152, 228]);
    } else {
      setPixel(data, w, h, sx, sy, sc);
    }
  }

  // 2. Layered dramatic Alpine/Gothic mountain crags with atmospheric violet haze
  for (let x = 0; x < w; x++) {
    const nx = x / w;
    const peakFar =
      h * 0.72 -
      Math.max(0, 0.22 - Math.abs(nx - 0.12) * 0.85) * h -
      Math.max(0, 0.20 - Math.abs(nx - 0.88) * 0.82) * h -
      Math.max(0, 0.14 - Math.abs(nx - 0.34) * 0.9) * h -
      Math.max(0, 0.12 - Math.abs(nx - 0.68) * 0.85) * h +
      (fbm(nx * 13.0, 2.3, 41) - 0.5) * h * 0.06;
    for (let y = Math.floor(peakFar); y < h; y++) {
      const dT = clamp01((y - peakFar) / (h * 0.22));
      const slopeShade = Math.sin(nx * 36 + y * 0.04) > 0.15 ? 0.08 : -0.05;
      const col = mixRgb([68, 28, 78], [18, 10, 32], clamp01(dT + slopeShade));
      setPixel(data, w, h, x, y, col);
    }
  }

  // 3. Tilted floating golden-cyan Astral Rune Rings (BACK half behind spire)
  const spireX = w * 0.5;
  const ringCy = h * 0.63;
  const runeRings = [
    { rx: 74 * scale, ry: 18 * scale, tilt: -0.14, speed: 0.55, col: [255, 222, 128] as RGB },
    { rx: 52 * scale, ry: 13 * scale, tilt: 0.22, speed: -0.78, col: [152, 236, 255] as RGB },
  ];
  const drawRuneHalf = (front: boolean) => {
    for (const rr of runeRings) {
      const cT = Math.cos(rr.tilt);
      const sT = Math.sin(rr.tilt);
      for (let i = 0; i < 280; i++) {
        const a = (i / 280) * Math.PI * 2;
        const isFront = Math.sin(a) >= 0;
        if (isFront !== front) continue;
        const lx = Math.cos(a) * rr.rx;
        const ly = Math.sin(a) * rr.ry;
        const px = spireX + lx * cT - ly * sT;
        const py = ringCy + lx * sT + ly * cT;
        const tick = Math.sin((a + timeSec * rr.speed) * 16) > 0.68;
        blendPixel(data, w, h, px, py, tick ? [255, 252, 226] : rr.col, front ? 0.94 : 0.45);
        if (tick && front) {
          drawSparkleStar(data, w, h, px, py, 1, [255, 254, 234], rr.col);
        }
      }
    }
  };
  drawRuneHalf(false);

  // 4. Foreground jagged craggy cliffs supporting BOTH citadel & viaduct turret!
  for (let x = 0; x < w; x++) {
    const nx = x / w;
    const cliffY =
      h * 0.87 -
      Math.max(0, 0.21 - Math.abs(nx - 0.50) * 1.1) * h -
      Math.max(0, 0.20 - Math.abs(nx - 0.04) * 0.95) * h -
      Math.max(0, 0.17 - Math.abs(nx - 0.96) * 0.92) * h -
      Math.max(0, 0.11 - Math.abs(nx - 0.28) * 1.35) * h +
      (fbm(nx * 16.0, 4.1, 77) - 0.5) * h * 0.055;
    for (let y = Math.floor(cliffY); y < h; y++) {
      if (y === Math.floor(cliffY) || y === Math.floor(cliffY) + 1) {
        const rimBoost = Math.exp(-Math.pow((nx - 0.5) * 2.2, 2));
        setPixel(data, w, h, x, y, mixRgb([68, 28, 62], [255, 178, 92], rimBoost * 0.82));
      } else {
        const ridgeFacet = fbm(nx * 24, y * 0.09, 93) > 0.58 && (y - cliffY) < 28 * scale;
        setPixel(data, w, h, x, y, ridgeFacet ? [28, 16, 40] : [10, 7, 20]);
      }
    }
  }

  // 5. Grand Gothic/Astral Observatory Cathedral Silhouette with Flying Buttresses & Twin Pinnacles!
  const towerTopY = h * 0.50;
  const towerBaseY = h * 0.94;
  // Wide stepped base & flying buttress arches with crisp 1px rim highlight
  for (let y = Math.floor(h * 0.67); y <= Math.floor(towerBaseY); y++) {
    const t = (y - h * 0.67) / (towerBaseY - h * 0.67);
    const hw = (15 + t * 26) * scale;
    for (let x = Math.floor(spireX - hw); x <= Math.ceil(spireX + hw); x++) {
      const dx = Math.abs(x - spireX);
      const edge = dx > hw - 1.1;
      const buttress = dx > hw - 7 * scale && dx < hw - 5 * scale && t > 0.15;
      setPixel(
        data, w, h, x, y,
        edge
          ? mixRgb([58, 28, 60], [244, 178, 96], clamp01(1 - t * 0.65) * 0.78)
          : buttress
            ? [24, 16, 36]
            : [12, 8, 22],
      );
    }
  }
  // Twin flanking gothic side pinnacles
  for (const side of [-1, 1]) {
    const px = spireX + side * 24 * scale;
    const pTop = h * 0.64;
    for (let y = Math.floor(pTop); y <= Math.floor(h * 0.84); y++) {
      const t = (y - pTop) / (h * 0.20);
      const hw = Math.min(5.5, 0.8 + t * 7.5) * scale;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const edge = Math.abs(x - px) > hw - 0.9;
        setPixel(data, w, h, x, y, edge ? mixRgb([72, 34, 62], [238, 176, 98], clamp01(1 - t * 0.65)) : [14, 10, 24]);
      }
    }
    drawSparkleStar(data, w, h, px, pTop, 1, [255, 236, 172], [238, 152, 84]);
  }
  // Upper observatory cylinder & brass-rimmed dome
  const obsY = h * 0.60;
  const obsR = 13.5 * scale;
  for (let y = Math.floor(obsY); y <= Math.floor(h * 0.68); y++) {
    for (let x = Math.floor(spireX - obsR); x <= Math.ceil(spireX + obsR); x++) {
      const edge = Math.abs(x - spireX) > obsR - 1.4;
      setPixel(data, w, h, x, y, edge ? [246, 184, 98] : [14, 10, 26]);
    }
  }
  for (let dy = -Math.ceil(obsR); dy <= 0; dy++) {
    for (let dx = -Math.ceil(obsR); dx <= Math.ceil(obsR); dx++) {
      const d = Math.hypot(dx, dy) / obsR;
      if (d <= 1.0) {
        const edge = d > 0.86;
        const rib = Math.abs(Math.sin((dx / obsR) * 6.0)) < 0.14;
        setPixel(
          data, w, h,
          spireX + dx, obsY + dy,
          edge
            ? mixRgb([88, 38, 68], [255, 214, 126], clamp01(-dy / obsR))
            : rib
              ? [34, 22, 46]
              : [15, 10, 26],
        );
      }
    }
  }
  // Tall razor-sharp astral spire tip reaching toward the eclipsing sun!
  for (let y = Math.floor(towerTopY); y <= Math.floor(obsY - obsR); y++) {
    const t = (y - towerTopY) / Math.max(1, obsY - obsR - towerTopY);
    const hw = t * 3.8 * scale;
    for (let x = Math.floor(spireX - hw); x <= Math.ceil(spireX + hw); x++) {
      setPixel(data, w, h, x, y, Math.abs(x - spireX) >= hw - 0.8 ? [255, 220, 134] : [24, 14, 34]);
    }
  }
  drawSparkleStar(data, w, h, spireX, towerTopY, 3, [255, 250, 214], [255, 198, 98]);

  // Glowing narrow Gothic lancet windows with warm amber spill halos!
  const winFlicker = 0.88 + Math.sin(timeSec * 2.8) * 0.12;
  const winPositions: readonly [number, number, number, number][] = [
    [0, 0.628, 2.2, 6.2],
    [-6.5, 0.638, 1.5, 4.6],
    [6.5, 0.638, 1.5, 4.6],
    [0, 0.728, 2.8, 8.2],
    [-10, 0.752, 1.8, 6.0],
    [10, 0.752, 1.8, 6.0],
    [-16, 0.812, 1.6, 5.2],
    [16, 0.812, 1.6, 5.2],
    [0, 0.835, 3.0, 7.6],
  ];
  for (const wp of winPositions) {
    const wx = spireX + wp[0] * scale;
    const wy = h * wp[1];
    const ww = Math.max(1, Math.round(wp[2] * scale));
    const wh = Math.max(2, Math.round(wp[3] * scale));
    for (let dy = -wh; dy <= 0; dy++) {
      for (let dx = -ww; dx <= ww; dx++) {
        if (Math.abs(dx) === ww && dy < -wh * 0.65) continue;
        const winCol: RGB = dy < -wh * 0.5 ? [255, 244, 174] : [246, 172, 68];
        setPixel(data, w, h, wx + dx, wy + dy, mixRgb([62, 28, 36], winCol, winFlicker));
      }
    }
    blendPixel(data, w, h, wx - ww - 1, wy - wh * 0.4, [242, 148, 58], 0.38 * winFlicker);
    blendPixel(data, w, h, wx + ww + 1, wy - wh * 0.4, [242, 148, 58], 0.38 * winFlicker);
  }

  // Grounded stone viaduct bridge with curved arches linking main citadel to cliffside turret!
  const turretX = spireX - 68 * scale;
  const bridgeEnd = spireX - 24 * scale;
  for (let x = Math.floor(turretX); x <= Math.floor(bridgeEnd); x++) {
    const u = ((x - turretX) / (18 * scale)) % 1;
    const deckY = h * 0.775;
    const archH = Math.sin(u * Math.PI) * 9 * scale;
    setPixel(data, w, h, x, deckY - 1, [224, 162, 98]);
    setPixel(data, w, h, x, deckY, [18, 12, 30]);
    for (let y = Math.floor(deckY + 1); y < Math.floor(h * 0.90); y++) {
      if (y - deckY < 10 * scale - archH || u < 0.14 || u > 0.86) {
        setPixel(data, w, h, x, y, [12, 9, 24]);
      }
    }
  }
  // Conical-roofed lookout turret grounded solidly into the left peak
  for (let y = Math.floor(h * 0.70); y <= Math.floor(h * 0.89); y++) {
    for (let x = Math.floor(turretX - 6 * scale); x <= Math.ceil(turretX + 6 * scale); x++) {
      setPixel(data, w, h, x, y, Math.abs(x - turretX) > 4.6 * scale ? [222, 158, 96] : [12, 9, 24]);
    }
  }
  for (let y = Math.floor(h * 0.65); y <= Math.floor(h * 0.70); y++) {
    const t = (y - h * 0.65) / (h * 0.05);
    const hw = t * 7.5 * scale;
    for (let x = Math.floor(turretX - hw); x <= Math.ceil(turretX + hw); x++) {
      setPixel(data, w, h, x, y, Math.abs(x - turretX) >= hw - 1.1 ? [246, 188, 108] : [20, 12, 32]);
    }
  }
  // Glowing amber turret window & beacon lantern
  setPixel(data, w, h, turretX, h * 0.735, [255, 232, 146]);
  setPixel(data, w, h, turretX, h * 0.735 + 1, [246, 178, 74]);
  drawSparkleStar(data, w, h, turretX, h * 0.648, 2, [255, 246, 194], [248, 168, 72]);

  // 6. FRONT half of tilted floating golden-cyan Astral Rune Rings passing cleanly IN FRONT of spire!
  drawRuneHalf(true);

  // Ascending golden & violet astral embers rising from the citadel toward the eclipse
  for (let i = 0; i < 24; i++) {
    const prog = ((hash2(i, 3, 887) + timeSec * (0.08 + (i % 4) * 0.02)) % 1);
    const ey = h * (0.78 - prog * 0.44);
    const ex = spireX + Math.sin(timeSec * 1.4 + i * 2.1 + prog * 6) * (14 + prog * 28) * scale;
    const col: RGB = i % 2 === 0 ? [255, 224, 126] : [208, 158, 255];
    blendPixel(data, w, h, ex, ey, col, (1 - prog) * 0.88);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 9: Sun & Moon Sea (Twin Horizon Sunset, Cratered Moon & Ocean)    */
/* -------------------------------------------------------------------------- */

const TWIN_SUNSET_SKY_RAMP: readonly RGB[] = [
  [54, 24, 72],
  [98, 34, 86],
  [158, 56, 86],
  [214, 92, 74],
  [244, 146, 76],
  [255, 198, 104],
  [255, 242, 178],
];

const TWIN_SUN_RAMP: readonly RGB[] = [
  [255, 138, 62],
  [255, 184, 78],
  [255, 224, 124],
  [255, 246, 188],
  [255, 254, 232],
];

const TWIN_MOON_LIT_RAMP: readonly RGB[] = [
  [104, 124, 162],
  [144, 164, 196],
  [184, 202, 226],
  [218, 230, 244],
  [244, 249, 255],
];

const TWIN_MOON_SHADOW_RAMP: readonly RGB[] = [
  [26, 36, 74],
  [42, 56, 102],
  [62, 78, 128],
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function drawSoftPixelCloud(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  maxY: number,
  cx: number,
  cy: number,
  scale: number,
  lobes: readonly [number, number, number, number][],
  litCol: RGB,
  midCol: RGB,
  shadowCol: RGB,
  rimCol: RGB,
  alpha: number,
  seed: number,
  rimFromBelow: boolean,
): void {
  // Compute bounding box
  let minX = w;
  let maxX = 0;
  let minCY = h;
  let maxCY = 0;
  for (const [ox, oy, rx, ry] of lobes) {
    minX = Math.min(minX, Math.floor(cx + (ox - rx) * scale - 2));
    maxX = Math.max(maxX, Math.ceil(cx + (ox + rx) * scale + 2));
    minCY = Math.min(minCY, Math.floor(cy + (oy - ry) * scale - 2));
    maxCY = Math.max(maxCY, Math.ceil(cy + (oy + ry) * scale + 2));
  }
  minX = Math.max(0, minX);
  maxX = Math.min(w - 1, maxX);
  minCY = Math.max(0, minCY);
  maxCY = Math.min(maxY - 1, maxCY);

  for (let y = minCY; y <= maxCY; y++) {
    const rowT = clamp01((y - minCY) / Math.max(1, maxCY - minCY));
    for (let x = minX; x <= maxX; x++) {
      // Smooth metaball sum fuses overlapping lobes into cohesive painted cumulus clouds!
      let sum = 0;
      for (const [ox, oy, rx, ry] of lobes) {
        const dx = (x - (cx + ox * scale)) / (rx * scale);
        const dy = (y - (cy + oy * scale)) / (ry * scale);
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.25) {
          const k = 1 - d2 / 1.25;
          sum += k * k * 1.15;
        }
      }
      if (sum <= 0.16) continue;
      const n = fbm(x * 0.06 + seed, y * 0.08 - seed * 0.4, seed);
      const density = sum + (n - 0.5) * 0.24;
      if (density < 0.28) continue;
      const bayer = bayerAt(x, y);
      const edgeFade = clamp01((density - 0.28) / 0.36);
      if (edgeFade < bayer * 0.85) continue;

      // Cohesive smooth lighting across the whole cloud mass (no per-lobe bubble seams!)
      const litBase = rimFromBelow ? rowT : 1 - rowT;
      const shadeT = clamp01(litBase * 0.92 + (n - 0.5) * 0.26);
      let col: RGB;
      if (shadeT > 0.72) {
        col = shadeT > 0.86 ? rimCol : litCol;
      } else if (shadeT > 0.38) {
        col = (shadeT - 0.38) / 0.34 > bayer ? litCol : midCol;
      } else {
        col = shadeT / 0.38 > bayer ? midCol : shadowCol;
      }
      blendPixel(data, w, h, x, y, col, alpha * clamp01(edgeFade * 1.12));
    }
  }
}

function quantizeRgbBayer(rgb: RGB, x: number, y: number, levels = 14): RGB {
  const b = bayerAt(x, y) - 0.5;
  const q = (v: number) => {
    const scaled = clamp01(v / 255) * (levels - 1) + b * 0.78;
    return Math.round((Math.max(0, Math.min(levels - 1, Math.round(scaled))) / (levels - 1)) * 255);
  };
  return [q(rgb[0]), q(rgb[1]), q(rgb[2])];
}

function renderTwinHorizonSea(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const scale = Math.min(w, h) / 300;
  const horizonY = Math.round(h * 0.585);
  const seaH = Math.max(1, h - horizonY);

  // Give both giant celestial bodies generous breathing room above horizon & below top frame!
  const sunCx = w * 0.235;
  const sunCy = h * 0.34;
  const sunR = Math.min(w, h) * 0.132;
  const sunPulse = 1 + Math.sin(timeSec * 0.9) * 0.012;

  const moonCx = w * 0.765;
  const moonCy = h * 0.295;
  const moonR = Math.min(w, h) * 0.122;

  // Sun illuminates the Moon softly from the left (poetic astronomical harmony!)
  const moonLx = -0.36;
  const moonLy = 0.08;
  const moonLz = 0.929;

  // 1. Silky Velvet Day -> Twilight Violet -> Starry Night Sky (Bayer 4x4 quantized, zero harsh seam!)
  for (let y = 0; y < horizonY; y++) {
    const ny = y / horizonY; // 0 zenith, 1 horizon
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const bayer = bayerAt(x, y);

      const warp = (fbm(nx * 2.6 + timeSec * 0.01, ny * 2.2 - 0.5, 31) - 0.5) * 0.1;
      const bandT = smoothstep(0.12, 0.88, nx + warp);

      // Subtle atmospheric grain / twilight nebula & Milky Way dust right side
      const neb = fbm(nx * 4.4 - timeSec * 0.012, ny * 3.2 + 1.1, 73);
      const milky =
        Math.exp(-Math.pow((ny - 0.34 + (nx - 0.78) * 0.78) * 3.8, 2)) *
        smoothstep(0.48, 0.82, nx) *
        0.18;

      const sunDist = Math.hypot(x - sunCx, y - sunCy) / sunR;
      const moonDist = Math.hypot(x - moonCx, y - moonCy) / moonR;

      // Smooth continuous sky color bases for sunset, twilight bridge, and midnight indigo
      const sunHorizon = Math.pow(ny, 1.32);
      const sunBase = mixRgb(
        samplePaletteDither(TWIN_SUNSET_SKY_RAMP, clamp01(0.08 + sunHorizon * 0.74 + (neb - 0.5) * 0.08), x, y),
        mixRgb([62, 26, 78], [255, 212, 128], Math.pow(ny, 1.15)),
        0.55,
      );
      const twiBase = mixRgb([34, 18, 66], [218, 124, 128], Math.pow(ny, 1.38));
      const nightBase = mixRgb(
        [5, 8, 28],
        [72, 102, 158],
        clamp01(Math.pow(ny, 1.5) * 0.78 + milky + (neb - 0.5) * 0.08),
      );

      let smoothSky: RGB;
      if (bandT < 0.5) {
        smoothSky = mixRgb(sunBase, twiBase, smoothstep(0.0, 1.0, bandT * 2));
      } else {
        smoothSky = mixRgb(twiBase, nightBase, smoothstep(0.0, 1.0, (bandT - 0.5) * 2));
      }

      // Luminous warm horizon haze left & misty twilight glow right
      const horizonHaze = Math.exp(-Math.pow((1 - ny) * 4.6, 2));
      if (horizonHaze > 0.02) {
        const hazeCol = mixRgb([255, 224, 142], [116, 148, 202], bandT);
        smoothSky = mixRgb(smoothSky, hazeCol, horizonHaze * (0.48 - bandT * 0.22));
      }

      // Broad radiant solar glow pouring smoothly across left twilight sky (zero ring steps!)
      if (sunDist < 3.8 && sunDist > 0.94) {
        const angle = Math.atan2(y - sunCy, x - sunCx);
        const rays = 0.88 + 0.12 * Math.sin(angle * 10 + timeSec * 0.22);
        const sGlow = Math.exp(-(sunDist - 0.95) * 1.5) * 0.74 * rays * sunPulse;
        const tOuter = smoothstep(1.0, 2.35, sunDist);
        const gCol = mixRgb(
          mixRgb([255, 244, 178], [255, 178, 92], smoothstep(1.0, 1.6, sunDist)),
          [232, 108, 86],
          tOuter,
        );
        smoothSky = mixRgb(smoothSky, gCol, clamp01(sGlow));
      }

      // Smooth silver-blue atmospheric halo encircling the Moon (zero ring steps!)
      if (moonDist < 3.4 && moonDist > 0.96) {
        const mGlow = Math.exp(-(moonDist - 0.97) * 1.75) * 0.62;
        const mCol = mixRgb([214, 234, 255], [96, 138, 208], smoothstep(1.0, 2.0, moonDist));
        smoothSky = mixRgb(smoothSky, mCol, clamp01(mGlow));
      }

      // Subtle diagonal sunlit crepuscular rays gently brushing lower left sky
      if (nx < 0.52 && ny > 0.28) {
        const rayCoord = nx - ny * 0.36;
        const r1 = Math.exp(-Math.pow((rayCoord - 0.01) * 15, 2));
        const r2 = Math.exp(-Math.pow((rayCoord - 0.13) * 18, 2)) * 0.65;
        const beam = (r1 + r2) * (1 - smoothstep(0.28, 0.52, nx)) * ny * 0.22;
        if (beam > 0.02) {
          smoothSky = mixRgb(smoothSky, [255, 232, 152], beam);
        }
      }

      // Authentic cohesive Bayer 4x4 pixel-art quantization (silky, zero harsh checkerboard!)
      const rgb = quantizeRgbBayer(smoothSky, x, y, 20);
      // Tiny deliberate Bayer shimmer right around the mid-zone horizon transition
      if (bandT > 0.38 && bandT < 0.62 && bayer > 0.72) {
        const shimmerHint = mixRgb(rgb, [242, 168, 134], (1 - Math.abs(bandT - 0.5) * 8) * 0.12 * ny);
        data[p] = shimmerHint[0];
        data[p + 1] = shimmerHint[1];
        data[p + 2] = shimmerHint[2];
      } else {
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
      }
      data[p + 3] = 255;
    }
  }

  // 2. Twinkling night stars & cross sparkles emerging smoothly from twilight -> midnight
  const starCount = Math.round((w * h) / 480);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(hash2(i, 5, 1103) * w);
    const sy = Math.floor(hash2(i, 11, 1109) * (horizonY * 0.86));
    const nx = sx / w;
    const ny = sy / horizonY;
    const visibility = smoothstep(0.36, 0.68, nx) * (1 - smoothstep(0.68, 0.96, ny));
    if (visibility < 0.14) continue;
    if (Math.hypot(sx - moonCx, sy - moonCy) < moonR * 1.24) continue;
    if (hash2(i, 19, 1117) > visibility * 1.15) continue;

    const tw = Math.sin(timeSec * (1.1 + (i % 5) * 0.35) + i * 2.9);
    const bright = tw > 0.32;
    const warm = i % 5 === 0;
    const sc: RGB = bright
      ? warm
        ? [255, 244, 212]
        : [232, 244, 255]
      : [148, 168, 224];
    if (i % 12 === 0 && bright && visibility > 0.48) {
      drawSparkleStar(data, w, h, sx, sy, 2, sc, warm ? [232, 194, 138] : [132, 178, 242]);
    } else {
      blendPixel(data, w, h, sx, sy, sc, visibility * (bright ? 0.96 : 0.72));
    }
  }

  // Periodic delicate shooting star arcing cleanly in the upper twilight-to-night sky
  const shootCycle = timeSec % 9.0;
  if (shootCycle < 1.35) {
    const prog = shootCycle / 1.35;
    const fade = Math.sin(prog * Math.PI);
    const hx = w * (0.48 + prog * 0.2);
    const hy = h * (0.06 + prog * 0.12);
    const tailLen = Math.round(36 * scale);
    for (let k = 0; k < tailLen; k++) {
      const ix = Math.round(hx - k);
      const iy = Math.round(hy - k * 0.42);
      if (ix < 0 || ix >= w || iy < 0 || iy >= horizonY) continue;
      if (Math.hypot(ix - moonCx, iy - moonCy) < moonR * 1.12) continue;
      const tf = (1 - k / tailLen) * fade;
      blendPixel(data, w, h, ix, iy, k < 3 ? [255, 255, 248] : [198, 228, 255], tf * 0.92);
    }
  }

  // 3. Giant Glowing Pixel Sun (left sky) with crisp stylized atmospheric radiance
  for (let y = Math.floor(sunCy - sunR - 1); y <= Math.ceil(sunCy + sunR + 1); y++) {
    if (y < 0 || y >= horizonY) continue;
    for (let x = Math.floor(sunCx - sunR - 1); x <= Math.ceil(sunCx + sunR + 1); x++) {
      if (x < 0 || x >= w) continue;
      const dx = x - sunCx;
      const dy = y - sunCy;
      const nr = Math.hypot(dx, dy) / sunR;
      if (nr <= 1.0) {
        const nyDisc = dy / sunR;
        const nz = Math.sqrt(Math.max(0, 1 - nr * nr));
        const shimmer = (fbm(x * 0.08 + timeSec * 0.22, y * 0.14 - timeSec * 0.06, 43) - 0.5) * 0.1;
        const discVal = clamp01(0.32 + nz * 0.68 - nyDisc * 0.26 + shimmer);
        setPixel(data, w, h, x, y, samplePaletteDither(TWIN_SUN_RAMP, discVal, x, y));
      }
    }
  }

  // 4. Giant Silver Cratered Moon (right sky) with crisp lunar maria & craters!
  const spinAngle = 0.62 + timeSec * 0.025;
  const cosSpin = Math.cos(spinAngle);
  const sinSpin = Math.sin(spinAngle);
  for (let y = Math.floor(moonCy - moonR - 1); y <= Math.ceil(moonCy + moonR + 1); y++) {
    if (y < 0 || y >= horizonY) continue;
    for (let x = Math.floor(moonCx - moonR - 1); x <= Math.ceil(moonCx + moonR + 1); x++) {
      if (x < 0 || x >= w) continue;
      const dx = x - moonCx;
      const dy = y - moonCy;
      const nr = Math.hypot(dx, dy) / moonR;
      if (nr <= 1.0) {
        const nx = dx / moonR;
        const ny = dy / moonR;
        const nz = Math.sqrt(Math.max(0, 1 - nr * nr));

        const ux = nx * cosSpin + nz * sinSpin;
        const uz = -nx * sinSpin + nz * cosSpin;
        const surf = sampleLunarHeight(ux, ny, uz);
        const eps = 0.028;
        const hX = sampleLunarHeight(ux + eps, ny, uz).craterH;
        const hY = sampleLunarHeight(ux, ny + eps, uz).craterH;
        const gradX = (hX - surf.craterH) / eps;
        const gradY = (hY - surf.craterH) / eps;

        const pnx = nx - gradX * cosSpin * 0.22;
        const pny = ny - gradY * 0.22;
        const pLen = Math.hypot(pnx, pny, nz) || 1;
        const ndotl = (pnx * moonLx + pny * moonLy + nz * moonLz) / pLen;
        const geomNdotL = nx * moonLx + ny * moonLy + nz * moonLz;

        let col: RGB;
        if (geomNdotL > 0.08) {
          const wrap = Math.pow(clamp01(geomNdotL), 0.5);
          const lit = clamp01(surf.albedo * (0.42 + 0.58 * clamp01(ndotl * 1.1)) + wrap * 0.14);
          col = samplePaletteDither(TWIN_MOON_LIT_RAMP, lit, x, y);
          if (nx < -0.58) {
            col = mixRgb(col, [255, 238, 220], clamp01((-nx - 0.58) / 0.42) * 0.16);
          }
        } else {
          const es = clamp01(0.22 + surf.albedo * 0.62 + (1 - nz) * 0.15);
          const shCol = samplePaletteDither(TWIN_MOON_SHADOW_RAMP, es, x, y);
          if (geomNdotL > -0.02) {
            const termMix = clamp01((geomNdotL + 0.02) / 0.1);
            const litCol = samplePaletteDither(TWIN_MOON_LIT_RAMP, clamp01(surf.albedo * 0.5), x, y);
            col = termMix > bayerAt(x, y) ? litCol : shCol;
          } else {
            col = shCol;
          }
        }
        setPixel(data, w, h, x, y, col);
      }
    }
  }

  // 5. Soft Fluffy Billowing Horizon Clouds framing (NEVER covering!) Sun & Moon!
  const driftA = Math.sin(timeSec * 0.12) * 8 * scale;
  const driftB = Math.cos(timeSec * 0.1) * 7 * scale;
  // Far left warm sunlit sunset bank hugging the horizon
  drawSoftPixelCloud(
    data, w, h, horizonY, w * 0.07 + driftA * 0.7, horizonY * 0.87, scale,
    [[-34, 4, 24, 14], [-14, -4, 20, 15], [6, -1, 22, 13], [26, 5, 20, 12], [44, 9, 16, 9]],
    [252, 168, 102], [202, 92, 88], [108, 42, 82], [255, 232, 162], 0.9, 23, true,
  );
  // Mid-left coral-gold trailing cloud wisps well below the Sun
  drawSoftPixelCloud(
    data, w, h, horizonY, w * 0.36 + driftB * 0.5, horizonY * 0.91, scale,
    [[-26, 3, 18, 8], [-8, -2, 16, 9], [10, 0, 17, 8], [26, 4, 14, 7]],
    [248, 178, 118], [194, 98, 106], [116, 52, 98], [255, 230, 168], 0.76, 41, true,
  );
  // Delicate distant magenta-violet wisp near the center horizon
  drawSoftPixelCloud(
    data, w, h, horizonY, w * 0.52 + driftA * 0.4, horizonY * 0.89, scale,
    [[-22, 2, 16, 7], [-4, -2, 14, 8], [14, 2, 15, 7]],
    [186, 112, 132], [114, 64, 114], [58, 36, 86], [232, 168, 156], 0.62, 59, true,
  );
  // Right silver-rimmed night cumulus bank framing the horizon below & right of the Moon
  drawSoftPixelCloud(
    data, w, h, horizonY, w * 0.90 - driftA * 0.6, horizonY * 0.84, scale,
    [[-38, 6, 22, 11], [-18, -2, 24, 14], [4, -6, 24, 16], [24, 0, 22, 13], [44, 6, 18, 11]],
    [82, 112, 158], [44, 64, 108], [20, 30, 66], [164, 198, 234], 0.92, 79, false,
  );
  // Subtle wispy mid-right silver cloud just flanking the horizon
  drawSoftPixelCloud(
    data, w, h, horizonY, w * 0.66 + driftB * 0.5, horizonY * 0.92, scale,
    [[-22, 3, 16, 7], [-2, -1, 15, 8], [16, 2, 15, 7]],
    [92, 122, 168], [52, 72, 116], [24, 34, 72], [176, 206, 238], 0.7, 97, false,
  );

  // 6. Animated Ocean Waves (~41.5% lower frame) with Crisp Horizontal Glitter Reflections!
  for (let y = horizonY; y < h; y++) {
    const dySea = y - horizonY;
    const depth = dySea / seaH; // 0 horizon, 1 foreground
    const persp = Math.pow(depth, 1.38);
    // Perspective z compresses waves tightly at horizon and expands smoothly toward foreground
    const rowScale = 0.25 + depth * 1.15;
    const rowPhase = Math.sin(dySea / (1.35 + depth * 2.8) - timeSec * (2.6 - depth * 0.8));
    const rowJitter = (hash2(dySea, 3, 701) - 0.5) * 0.012 * (0.4 + depth);
    const waveBand =
      Math.sin((dySea * 0.65) / rowScale - timeSec * 1.85) * 0.55 +
      rowPhase * 0.45;

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const bayer = bayerAt(x, y);

      const seaSplit = smoothstep(0.14, 0.86, nx + (fbm(nx * 3.0, depth * 2.6, 53) - 0.5) * 0.06);
      const chop =
        Math.sin(nx * (44 - depth * 18) + waveBand * 2.2 + timeSec * 1.4) * 0.45 +
        (fbm(nx * 14 + Math.sin(timeSec * 0.2) * 0.2, depth * 9 - timeSec * 0.35, 61) - 0.5) * 0.7;
      const crest = clamp01(0.45 + waveBand * 0.28 + chop * 0.28);

      // Rich sunset plum-amber ocean melting smoothly into deep sapphire-indigo ocean
      const sunSeaSmooth = mixRgb(
        mixRgb([184, 78, 72], [248, 166, 92], (1 - depth) * 0.82),
        [36, 18, 52],
        Math.pow(depth, 0.82) * 0.82,
      );
      const nightSeaSmooth = mixRgb(
        mixRgb([38, 68, 118], [86, 126, 178], (1 - depth) * 0.72),
        [6, 12, 34],
        Math.pow(depth, 0.82) * 0.85,
      );
      let seaCol = mixRgb(sunSeaSmooth, nightSeaSmooth, seaSplit);

      // Subtle layered dark troughs & pastel horizon-bounced crests
      if (crest > 0.62) {
        const bounceCol = mixRgb([255, 198, 118], [132, 178, 228], seaSplit);
        seaCol = mixRgb(seaCol, bounceCol, (crest - 0.62) * (0.48 - depth * 0.18));
      } else if (crest < 0.38) {
        const troughCol = mixRgb([24, 10, 34], [3, 6, 20], seaSplit);
        seaCol = mixRgb(seaCol, troughCol, (0.38 - crest) * 0.62);
      }

      let rgb = quantizeRgbBayer(seaCol, x, y, 20);

      // Iconic horizontal pixel-art SUN glitter path (left cone, crisp broken horizontal sparkles!)
      const sunConeW = (0.036 + persp * 0.155) * (0.9 + Math.sin(dySea * 0.38 - timeSec * 2.1) * 0.14);
      const sunCenterDrift = 0.235 + rowJitter + Math.sin(dySea * 0.22 - timeSec * 1.4) * (0.004 + persp * 0.01);
      const sunDx = Math.abs(nx - sunCenterDrift) / sunConeW;
      if (sunDx < 1.25) {
        const rowDash = Math.sin(dySea * 1.05 / (0.45 + depth * 0.85) - timeSec * 2.4 + Math.cos(nx * 22) * 0.6);
        const horizBreak = Math.sin(nx * (135 - depth * 65) + hash2(dySea, 9, 419) * 6.28 + timeSec * 1.2);
        const falloff = Math.exp(-sunDx * sunDx * 2.5);
        const glitter = falloff * clamp01((rowDash * 0.65 + horizBreak * 0.55 + 0.55)) * (1.12 - depth * 0.18);
        if (glitter > 0.28) {
          const core = sunDx < 0.42 && glitter > 0.64;
          const glintCol: RGB = core
            ? [255, 253, 224]
            : glitter > 0.5
              ? [255, 204, 92]
              : [242, 128, 68];
          if (glitter > bayer * 0.52) {
            rgb = glintCol;
          }
        }
      }

      // Iconic horizontal pixel-art MOON glitter path (right cone, crisp shimmering silver ribbons!)
      const moonConeW = (0.032 + persp * 0.138) * (0.92 + Math.cos(dySea * 0.4 - timeSec * 1.9) * 0.13);
      const moonCenterDrift = 0.765 - rowJitter + Math.cos(dySea * 0.24 - timeSec * 1.3) * (0.004 + persp * 0.009);
      const moonDx = Math.abs(nx - moonCenterDrift) / moonConeW;
      if (moonDx < 1.25) {
        const rowDash = Math.sin(dySea * 1.08 / (0.45 + depth * 0.85) - timeSec * 2.1 + Math.sin(nx * 24) * 0.6);
        const horizBreak = Math.sin(nx * (142 - depth * 68) + hash2(dySea, 13, 433) * 6.28 - timeSec * 1.1);
        const falloff = Math.exp(-moonDx * moonDx * 2.65);
        const glitter = falloff * clamp01((rowDash * 0.65 + horizBreak * 0.55 + 0.52)) * (1.08 - depth * 0.18);
        if (glitter > 0.29) {
          const core = moonDx < 0.4 && glitter > 0.62;
          const glintCol: RGB = core
            ? [246, 251, 255]
            : glitter > 0.5
              ? [182, 218, 250]
              : [98, 152, 214];
          if (glitter > bayer * 0.55) {
            rgb = glintCol;
          }
        }
      }

      // Delicate glowing horizon seam joining sky & water
      if (dySea === 0 || dySea === 1) {
        const seamCol = mixRgb([255, 232, 162], [156, 190, 236], seaSplit);
        rgb = mixRgb(rgb, seamCol, dySea === 0 ? 0.58 : 0.3);
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 7. Bioluminescent Cyan-Emerald Sparks (right foreground) & Warm Amber Glints (left)
  const sparkleCount = Math.round((w * seaH) / 480);
  for (let i = 0; i < sparkleCount; i++) {
    const sx = Math.floor(hash2(i, 7, 1301) * w);
    const sy = Math.floor(horizonY + seaH * (0.28 + hash2(i, 13, 1307) * 0.68));
    const nx = sx / w;
    const tw = Math.sin(timeSec * (1.8 + (i % 4) * 0.45) + i * 2.1);
    if (tw < 0.12) continue;
    if (nx > 0.54) {
      const a = clamp01((tw - 0.08) * 1.15);
      const bio: RGB = tw > 0.62 ? [204, 255, 250] : [64, 244, 220];
      blendPixel(data, w, h, sx, sy, bio, a);
      if (i % 3 === 0 && sx + 1 < w) {
        blendPixel(data, w, h, sx + 1, sy, [72, 242, 218], a * 0.85);
      }
      if (i % 7 === 0 && tw > 0.55) {
        blendPixel(data, w, h, sx - 1, sy, [54, 214, 204], a * 0.6);
        blendPixel(data, w, h, sx + 2, sy, [54, 214, 204], a * 0.55);
      }
    } else if (nx < 0.44 && tw > 0.42) {
      blendPixel(data, w, h, sx, sy, [255, 236, 162], clamp01((tw - 0.38) * 1.35));
    }
  }

  // 8. Centerpiece Sailboat gliding gracefully along the Day/Night Twilight Boundary!
  const boatX = w * (0.50 + Math.sin(timeSec * 0.24) * 0.02);
  const boatBob = Math.sin(timeSec * 2.1) * 1.1 * scale;
  const boatY = horizonY + seaH * 0.15 + boatBob;

  // Soft shimmering wake trailing gently behind the sailboat
  const wakeLen = Math.round(32 * scale);
  for (let k = 1; k <= wakeLen; k++) {
    const f = 1 - k / wakeLen;
    const wy = Math.round(boatY + 2 * scale + Math.sin(timeSec * 3.0 + k * 0.35) * 0.65);
    const spread = Math.round(k * 0.13);
    blendPixel(data, w, h, boatX - k - 6 * scale, wy + spread * 0.4, [255, 224, 152], f * 0.48);
    blendPixel(data, w, h, boatX - k - 6 * scale, wy - spread * 0.2, [178, 218, 250], f * 0.4);
  }

  // Broken vertical water reflection of the dual-lit sails & lantern beneath hull
  const reflH = Math.round(24 * scale);
  for (let dy = 2; dy <= reflH; dy++) {
    const f = 1 - dy / reflH;
    const sway = Math.round(Math.sin(dy * 0.9 - timeSec * 3.2) * (1.1 + dy * 0.08));
    const hw = Math.round((8 - (dy / reflH) * 5) * scale);
    if (dy % 2 === 1 && dy > 6) continue; // Crisp broken ripple reflection!
    for (let dx = -hw; dx <= hw; dx++) {
      const col: RGB = dx < 0 ? [255, 198, 122] : [148, 192, 238];
      blendPixel(data, w, h, boatX + dx + sway, boatY + dy, col, f * 0.46);
    }
  }

  // Boat Hull (crisp dark indigo silhouette with dual-lit rim highlights!)
  const hullHalfW = 14.5 * scale;
  const hullH = 5.5 * scale;
  for (let dy = -Math.floor(hullH); dy <= Math.floor(1.5 * scale); dy++) {
    const t = (dy + hullH) / (hullH + 1.5 * scale);
    const hw = hullHalfW * (0.7 + 0.34 * (1 - t * 0.55));
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const px = boatX + dx;
      const py = boatY + dy;
      let col: RGB = [16, 14, 34];
      if (dy <= -Math.floor(hullH) + 1) {
        col = dx < 0 ? [255, 208, 122] : [178, 214, 248];
      } else if (dx <= -hw + 1.2) {
        col = [238, 146, 86];
      } else if (dx >= hw - 1.2) {
        col = [116, 162, 218];
      }
      setPixel(data, w, h, px, py, col);
    }
  }

  // Wooden Mast & Dual-Lit Mainsail + Forward Jib Sail
  const mastH = 26.5 * scale;
  for (let k = 0; k <= Math.ceil(mastH); k++) {
    setPixel(data, w, h, boatX - 1 * scale, boatY - hullH - k, [36, 24, 46]);
    setPixel(data, w, h, boatX, boatY - hullH - k, [176, 142, 134]);
  }
  for (let dy = 0; dy <= Math.ceil(mastH * 0.86); dy++) {
    const t = dy / (mastH * 0.86);
    const sailW = Math.max(1, (t * 11.2 + Math.sin(t * Math.PI) * 2.5) * scale);
    const py = boatY - hullH - mastH + 2 * scale + dy;
    for (let dx = 1; dx <= Math.ceil(sailW); dx++) {
      const frac = dx / Math.max(1, sailW);
      const col: RGB =
        frac < 0.28
          ? [255, 226, 154]
          : frac > 0.78
            ? [198, 226, 252]
            : mixRgb([242, 188, 148], [174, 194, 232], frac);
      setPixel(data, w, h, boatX - dx - 0.5, py, col);
    }
  }
  for (let dy = 0; dy <= Math.ceil(mastH * 0.68); dy++) {
    const t = dy / (mastH * 0.68);
    const jibW = Math.max(1, t * 9.5 * scale);
    const py = boatY - hullH - mastH + 7 * scale + dy;
    for (let dx = 1; dx <= Math.ceil(jibW); dx++) {
      const frac = dx / Math.max(1, jibW);
      const col: RGB = frac > 0.68 ? [232, 242, 255] : mixRgb([246, 206, 176], [198, 222, 248], frac);
      setPixel(data, w, h, boatX + dx, py, col);
    }
  }
  // Tiny fluttering pennant at mast tip
  const penLen = Math.max(3, Math.round(7.5 * scale));
  for (let k = 1; k <= penLen; k++) {
    const wy = Math.sin(timeSec * 5.4 - k * 0.55) * 1.1 * scale;
    setPixel(data, w, h, boatX + k, boatY - hullH - mastH + wy, k < 3 ? [255, 212, 122] : [238, 134, 148]);
  }
  // Warm glowing stern lantern dot
  drawSparkleStar(
    data, w, h,
    boatX - 9.5 * scale, boatY - hullH - 1 * scale,
    1, [255, 250, 206], [255, 186, 86],
  );

  // 9. Graceful Seagulls gliding cleanly across the twilight sky between Sun & Moon
  const gullDefs: readonly [number, number, number, number][] = [
    [0.44, 0.36, 1.05, 0.2],
    [0.51, 0.29, 0.88, 1.7],
    [0.57, 0.40, 0.94, 3.1],
    [0.39, 0.45, 0.78, 4.4],
    [0.62, 0.33, 0.76, 2.3],
  ];
  for (let i = 0; i < gullDefs.length; i++) {
    const [gx0, gy0, sizeMul, phase] = gullDefs[i];
    const gx = gx0 * w + Math.sin(timeSec * 0.28 + phase) * 16 * scale;
    const gy = gy0 * horizonY + Math.sin(timeSec * 1.4 + phase) * 4.5 * scale;
    const span = Math.round(5.8 * sizeMul * scale);
    const flap = Math.sin(timeSec * 4.6 + phase) * 2.8 * sizeMul * scale;
    const gullCol: RGB = gx < w * 0.49 ? [74, 36, 62] : [218, 232, 250];
    const rimCol: RGB = gx < w * 0.49 ? [255, 210, 142] : [132, 170, 224];
    setPixel(data, w, h, gx, gy, gullCol);
    for (let k = 1; k <= span; k++) {
      const arch = Math.sin((k / span) * Math.PI * 0.85) * flap;
      setPixel(data, w, h, gx - k, gy - arch, gullCol);
      setPixel(data, w, h, gx + k, gy - arch, gullCol);
      if (k <= span * 0.55) {
        blendPixel(data, w, h, gx - k, gy - arch - 1, rimCol, 0.5);
        blendPixel(data, w, h, gx + k, gy - arch - 1, rimCol, 0.5);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Phase 17 Art Helpers (Line, Polygon, Ellipse, Blending)                    */
/* -------------------------------------------------------------------------- */

type Pt2 = readonly [number, number];

function drawLineRgb(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rgb: RGB,
  alpha = 1,
  thickness = 1,
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
  const r = Math.max(0, Math.floor(thickness * 0.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x0 + dx * t);
    const py = Math.round(y0 + dy * t);
    if (r === 0) {
      if (alpha >= 1) setPixel(data, w, h, px, py, rgb);
      else blendPixel(data, w, h, px, py, rgb, alpha);
    } else {
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= thickness * thickness * 0.34 + 0.3) {
            if (alpha >= 1) setPixel(data, w, h, px + ox, py + oy, rgb);
            else blendPixel(data, w, h, px + ox, py + oy, rgb, alpha);
          }
        }
      }
    }
  }
}

function pointInPoly(px: number, py: number, pts: readonly Pt2[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPolyRgb(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  pts: readonly Pt2[],
  colorFn: (x: number, y: number) => RGB,
  alpha = 1,
): void {
  if (pts.length < 3) return;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][0] < minX) minX = pts[i][0];
    if (pts[i][0] > maxX) maxX = pts[i][0];
    if (pts[i][1] < minY) minY = pts[i][1];
    if (pts[i][1] > maxY) maxY = pts[i][1];
  }
  const x0 = Math.max(0, Math.floor(minX));
  const x1 = Math.min(w - 1, Math.ceil(maxX));
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(h - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (pointInPoly(x + 0.5, y + 0.5, pts)) {
        const col = colorFn(x, y);
        if (alpha >= 1) setPixel(data, w, h, x, y, col);
        else blendPixel(data, w, h, x, y, col, alpha);
      }
    }
  }
}

function strokePolyRgb(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  pts: readonly Pt2[],
  rgb: RGB,
  alpha = 1,
  thickness = 1,
): void {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    drawLineRgb(data, w, h, a[0], a[1], b[0], b[1], rgb, alpha, thickness);
  }
}

function fillEllipseRgb(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rgb: RGB,
  alpha = 1,
): void {
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(w - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(h - 1, Math.ceil(cy + ry + 1));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / Math.max(0.5, rx);
      const dy = (y - cy) / Math.max(0.5, ry);
      if (dx * dx + dy * dy <= 1.0) {
        if (alpha >= 1) setPixel(data, w, h, x, y, rgb);
        else blendPixel(data, w, h, x, y, rgb, alpha);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 10: Monochrome Rain Bridge ("Long Way Home")                      */
/* -------------------------------------------------------------------------- */

function drawSoftGlow(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number,
  rgb: RGB,
  peakAlpha: number,
): void {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const x1 = Math.min(w - 1, Math.ceil(cx + radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const y1 = Math.min(h - 1, Math.ceil(cy + radius));
  const invR = 1 / Math.max(1, radius);
  for (let y = y0; y <= y1; y++) {
    const dy = (y - cy) * invR;
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) * invR;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const falloff = (1 - d2) * (1 - d2);
      blendPixel(data, w, h, x, y, rgb, falloff * peakAlpha);
    }
  }
}

const NOIR_RAMP: readonly RGB[] = [
  [8, 9, 11],
  [26, 28, 32],
  [54, 57, 62],
  [96, 100, 106],
  [148, 151, 156],
  [202, 203, 200],
  [242, 241, 236],
];

function bridgeDeckY(nx: number): number {
  if (nx <= 0.555) {
    const t = (nx - 0.28) / 0.275;
    return 0.494 + t * t * 0.068;
  }
  return 0.562;
}

function renderMonochromeRainBridge(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const scale = w / 320;

  // 1. Sky, misty distant mountain ridge, crisp snow-dusted pine/broadleaf forest & river gorge
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;

      // Soft misty sky gradient glowing bright behind bridge left-center
      const mistGlow = Math.exp(-Math.pow((nx - 0.33) * 2.6, 2) - Math.pow((ny - 0.34) * 3.0, 2));
      const skyVal = clamp01(0.60 - ny * 0.24 + mistGlow * 0.36 + (fbm(nx * 5.0, ny * 3.6, 13) - 0.5) * 0.07);
      let rgb = samplePaletteDither(NOIR_RAMP, skyVal, x, y);

      // Far misty mountain slope sweeping down from upper-left to center
      const mtnLine = 0.07 + nx * 0.92 + (fbm(nx * 10.5, 1.4, 29) - 0.5) * 0.14;
      if (nx < 0.43 && ny > mtnLine - 0.03) {
        const edgeFade = smoothstep(mtnLine - 0.03, mtnLine + 0.06, ny);
        const foliageTex = fbm(nx * 30, ny * 26, 41);
        const mVal = clamp01(0.44 + (1 - ny) * 0.20 + (foliageTex - 0.5) * 0.30 - edgeFade * 0.10);
        const mCol = samplePaletteDither(NOIR_RAMP, mVal, x, y);
        if (edgeFade > 0.45 || bayerAt(x, y) < edgeFade) rgb = mCol;
      }

      // Tall misty pine/cypress bank behind center-left bridge
      const centerTreeH = 0.10 + Math.abs(nx - 0.45) * 1.18 + (fbm(nx * 24, ny * 18, 57) - 0.5) * 0.16;
      if (nx > 0.36 && nx < 0.55 && ny > centerTreeH && ny < 0.58) {
        const tex = fbm(nx * 38, ny * 30, 63);
        const leafGrain = hash2(x >> 1, y >> 1, 67);
        const edgeSoft = smoothstep(centerTreeH, centerTreeH + 0.05, ny);
        if (edgeSoft * 0.7 + tex * 0.6 > 0.56) {
          const light = clamp01(0.56 + (0.48 - nx) * 2.1 + (tex - 0.5) * 0.54 + (leafGrain - 0.5) * 0.28);
          rgb = samplePaletteDither(NOIR_RAMP, light, x, y);
        }
      }

      // Dense looming dark forest mass on right half & far left edge (organic high-freq woodcut canopy!)
      const rightEdge = 0.50 - ny * 0.07 + (fbm(nx * 14, ny * 16, 71) - 0.5) * 0.14;
      const isRightForest = nx > rightEdge && ny < 0.61;
      const isLeftEdgeForest = nx < 0.095 + (fbm(nx * 14, ny * 18, 79) - 0.5) * 0.08 && ny < 0.54;
      if (isRightForest || isLeftEdgeForest) {
        const nFine = fbm(nx * 54, ny * 46, 83);
        const nClump = fbm(nx * 18, ny * 16, 97);
        const stipple = hash2(x, y, 103);
        const edgeSoft = isRightForest ? clamp01((nx - rightEdge) * 10) : clamp01((0.095 - nx) * 12);
        if (edgeSoft + (nFine - 0.5) * 0.75 > 0.34) {
          const crownZone = smoothstep(0.46, 0.06, ny) * smoothstep(0.96, 0.62, nx);
          const snowCluster = (nClump - 0.36) * 1.45 + (nFine - 0.44) * 1.15;
          let tVal = 0.09 + crownZone * 0.34 + snowCluster * 0.36 + (stipple - 0.5) * 0.16;
          // Crisp snow-lit bough crests without hard threshold seams
          if (ny < 0.40 && nClump > 0.54 && nFine > 0.50) {
            tVal = clamp01(tVal + (nClump - 0.54) * 1.6);
          }
          // Subtle soft misty depth near lower-right behind the railing
          if (isRightForest && ny > 0.42) {
            tVal = clamp01(tVal * 0.72 + 0.04);
          }
          rgb = samplePaletteDither(NOIR_RAMP, clamp01(tVal), x, y);
        }
      }

      // River gorge & organic snow-blanketed rocky banks below bridge deck
      const deck = bridgeDeckY(nx);
      if (ny > deck + 0.025) {
        const depth = clamp01((ny - 0.56) / 0.44);
        const bankWobbleL = (fbm(nx * 16, ny * 14, 113) - 0.5) * 0.075;
        const bankWobbleR = (fbm(nx * 14, ny * 12, 127) - 0.5) * 0.095;
        // Winding stream narrows near bridge piers and opens left-bottom
        const streamLeft = 0.15 - depth * 0.18 + Math.sin(depth * 4.8) * 0.022 + bankWobbleL;
        const streamRight = 0.42 + depth * 0.16 + Math.cos(depth * 3.8) * 0.028 + bankWobbleR;

        if (nx >= streamLeft && nx <= streamRight) {
          // Dark reflective rushing mountain stream with sleek crisp horizontal foam ripples
          const ripple = Math.sin(ny * (115 - depth * 42) - timeSec * 2.6 + fbm(nx * 24, ny * 18, 131) * 5.0);
          const foamMask = fbm(nx * 38, ny * 30, 137);
          const nearEdge = Math.min(nx - streamLeft, streamRight - nx);
          const edgeFoam = nearEdge < 0.014 && foamMask > 0.56;
          const refl = Math.exp(-Math.pow((nx - 0.28) * 6.2, 2)) * 0.16 * (1 - depth * 0.42);
          let wVal = 0.11 + refl + (fbm(nx * 22, ny * 36 - timeSec * 0.25, 149) - 0.5) * 0.14;
          if (ripple > 0.86 && foamMask > 0.52) wVal = clamp01(wVal + 0.48);
          if (edgeFoam) wVal = clamp01(wVal + 0.28);
          rgb = samplePaletteDither(NOIR_RAMP, clamp01(wVal), x, y);
        } else if (nx < streamLeft) {
          // Left snow-dusted boulder bank sloping organically into water
          const nRock = fbm(nx * 26, ny * 22, 173);
          const nFine = fbm(nx * 52, ny * 44, 179);
          const ridge = Math.sin(ny * 24 + nRock * 4.2) * 0.10;
          const bVal = clamp01(0.46 + (1 - depth) * 0.18 + (nRock - 0.5) * 0.52 + (nFine - 0.5) * 0.28 + ridge);
          rgb = samplePaletteDither(NOIR_RAMP, bVal, x, y);
        } else {
          // Right retaining cliff wall organically transitioning into snow-draped river boulders
          const wallEdgeY = 0.715 + (nx - 0.55) * 0.08 + (fbm(nx * 16, ny * 8, 181) - 0.5) * 0.065;
          const nRock = fbm(nx * 28, ny * 24, 193);
          const nFine = fbm(nx * 56, ny * 48, 199);
          const bankShade = smoothstep(streamRight, streamRight + 0.11, nx);
          if (ny < wallEdgeY && nx > 0.54) {
            // Vertical dark craggy retaining wall under boardwalk with bright snow lip
            const lip = ny < 0.605 ? 0.28 : 0;
            const crag = (nRock - 0.5) * 0.46 + (nFine - 0.5) * 0.24;
            const cVal = clamp01(0.14 + lip + crag);
            rgb = samplePaletteDither(NOIR_RAMP, cVal, x, y);
          } else {
            // Lush organic snow-draped riverside bank fading softly into rocky shadows
            const snowDrift = clamp01(0.32 + bankShade * 0.40 + (nRock - 0.48) * 0.56 + (nFine - 0.5) * 0.24);
            let rVal = snowDrift;
            if (ny > 0.85 && nRock < 0.46) rVal *= 0.45;
            // Foreground dark gnarled crag corner bottom-right
            const cragDiag = nx + (ny - 0.70) * 0.42 + (nRock - 0.5) * 0.12;
            if (cragDiag > 0.99 && ny > 0.66) {
              rVal = clamp01(0.14 + (nFine - 0.45) * 0.42);
            }
            rgb = samplePaletteDither(NOIR_RAMP, clamp01(rVal), x, y);
          }
        }
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 2. Subtle misty tree trunks receding organically into the right forest shadow
  const treeTrunks: readonly [number, number, number, number][] = [
    [0.64, 0.56, 2.8, -0.08],
    [0.72, 0.56, 4.4, 0.05],
    [0.79, 0.56, 3.2, -0.06],
    [0.86, 0.56, 5.2, 0.04],
    [0.93, 0.56, 3.8, -0.07],
  ];
  for (let i = 0; i < treeTrunks.length; i++) {
    const [txNorm, baseNy, baseW, lean] = treeTrunks[i];
    const tx0 = txNorm * w;
    const by = baseNy * h + 2 * scale;
    const ty = h * (0.34 + (i % 3) * 0.04);
    const trunkH = by - ty;
    for (let y = Math.floor(ty); y <= Math.ceil(by); y++) {
      const t = (by - y) / Math.max(1, trunkH);
      const fade = smoothstep(1.0, 0.25, t);
      const curX = tx0 + lean * (by - y) + Math.sin(y * 0.09 + i) * 0.9 * scale;
      const hw = Math.max(1, baseW * (1 - t * 0.42) * scale);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const edgeRim = dx < -hw + 1.0;
        const alpha = fade * (edgeRim ? 0.52 : 0.78);
        blendPixel(data, w, h, curX + dx, y, edgeRim ? [68, 70, 74] : [12, 13, 16], alpha);
      }
    }
  }

  // 3. Irregular organic snow-capped river boulders (fbm-sculpted, NOT flat ovals!)
  const rockDefs: readonly [number, number, number, number, number][] = [
    [0.24, 0.73, 13, 6, 301],
    [0.34, 0.80, 10, 5, 311],
    [0.14, 0.86, 17, 8, 317],
    [0.39, 0.89, 13, 6, 331],
    [0.19, 0.95, 22, 9, 347],
  ];
  for (const [bx, by, rx, ry, seed] of rockDefs) {
    const cx = bx * w;
    const cy = by * h;
    const rxs = rx * scale;
    const rys = ry * scale;
    for (let y = Math.floor(cy - rys - 3); y <= Math.ceil(cy + rys + 3); y++) {
      for (let x = Math.floor(cx - rxs - 3); x <= Math.ceil(cx + rxs + 3); x++) {
        const dx = (x - cx) / rxs;
        const dy = (y - cy) / rys;
        const crag = (fbm(x * 0.16, y * 0.18, seed) - 0.5) * 0.68;
        const d = Math.hypot(dx, dy) + crag;
        if (d <= 0.94) {
          const cap = dy < -0.1 + crag * 0.35;
          const val = cap ? 0.72 + (fbm(x * 0.25, y * 0.25, seed + 5) - 0.5) * 0.28 : 0.16 + (1 - d) * 0.18;
          setPixel(data, w, h, x, y, samplePaletteDither(NOIR_RAMP, clamp01(val), x, y));
        }
      }
    }
    // Delicate animated water foam riffle hugging rock base
    const foamW = rxs * 1.15;
    for (let dx = -Math.floor(foamW); dx <= Math.floor(foamW); dx++) {
      if (Math.sin(dx * 0.5 + timeSec * 3.0 + seed) > 0.15) {
        blendPixel(data, w, h, cx + dx, cy + rys * 0.72, [234, 234, 230], 0.58);
      }
    }
  }

  // 4. Support Piers underneath the arched bridge with subtle water reflections
  const pierXs = [0.125, 0.428];
  for (const pxNorm of pierXs) {
    const px = Math.round(pxNorm * w);
    const pw = Math.max(4, Math.round(8 * scale));
    const topY = Math.round((bridgeDeckY(pxNorm) + 0.03) * h);
    const botY = Math.round(h * 0.80);
    for (let y = topY; y <= botY; y++) {
      for (let dx = -pw; dx <= pw; dx++) {
        const edge = Math.abs(dx) >= pw - 1;
        setPixel(data, w, h, px + dx, y, edge ? [38, 40, 44] : [11, 12, 14]);
      }
      if (Math.abs(y - (topY + (botY - topY) * 0.52)) < 1.8 * scale) {
        for (let dx = -pw - 2; dx <= pw + 2; dx++) {
          setPixel(data, w, h, px + dx, y, [22, 23, 27]);
        }
      }
    }
    for (let y = botY; y < Math.min(h, botY + Math.round(20 * scale)); y++) {
      const sway = Math.round(Math.sin(y * 0.55 + timeSec * 2.1) * 1.5);
      for (let dx = -pw + 1; dx <= pw - 1; dx++) {
        blendPixel(data, w, h, px + dx + sway, y, [8, 9, 11], 0.36);
      }
    }
  }

  // 5. Hero Japanese Arched Wooden Bridge (left to center) + Right Boardwalk
  for (let x = 0; x < w; x++) {
    const nx = x / w;
    const dy = bridgeDeckY(nx) * h;
    const yDeck = Math.round(dy);

    if (nx <= 0.555) {
      const archH = Math.round((17 + Math.abs(nx - 0.28) * 10) * scale);
      for (let k = 0; k < archH; k++) {
        const py = yDeck + k;
        if (k === 0) setPixel(data, w, h, x, py, [242, 241, 236]);
        else if (k === 1 || k === 2) setPixel(data, w, h, x, py, [188, 190, 194]);
        else if (k === 4) setPixel(data, w, h, x, py, [96, 100, 106]);
        else if (k === archH - 2 && bayerAt(x, py) > 0.45) setPixel(data, w, h, x, py, [38, 40, 44]);
        else if (k === archH - 1) setPixel(data, w, h, x, py, [22, 23, 26]);
        else setPixel(data, w, h, x, py, [10, 11, 13]);
      }
      const railH = Math.round(10 * scale);
      for (let k = 1; k <= railH; k++) {
        const py = yDeck - k;
        if (k === railH) setPixel(data, w, h, x, py, [238, 238, 234]);
        else if (k === railH - 1) setPixel(data, w, h, x, py, [38, 40, 44]);
        else if (k === Math.round(railH * 0.55)) setPixel(data, w, h, x, py, [164, 166, 170]);
        else if (k === Math.round(railH * 0.55) - 1) setPixel(data, w, h, x, py, [22, 23, 26]);
      }
    } else {
      const railH = Math.round(10 * scale);
      for (let k = -Math.round(5 * scale); k <= railH; k++) {
        const py = yDeck - k;
        if (k === railH) setPixel(data, w, h, x, py, [238, 238, 234]);
        else if (k === railH - 1) setPixel(data, w, h, x, py, [44, 46, 50]);
        else if (k === Math.round(railH * 0.52)) setPixel(data, w, h, x, py, [176, 178, 182]);
        else if (k === 0) setPixel(data, w, h, x, py, [218, 218, 214]);
        else if (k === -1) setPixel(data, w, h, x, py, [20, 21, 24]);
        else if (k < -1) setPixel(data, w, h, x, py, [48, 50, 56]);
      }
    }
  }

  // Vertical balusters and glowing giboshi finials on bridge posts
  const railH = Math.round(10 * scale);
  const postStep = Math.max(5, Math.round(8 * scale));
  for (let x = 2; x < w; x += postStep) {
    const nx = x / w;
    const yDeck = Math.round(bridgeDeckY(nx) * h);
    const isMajorPost = nx < 0.56 && (Math.abs(nx - 0.04) < 0.015 || Math.abs(nx - 0.16) < 0.015 || Math.abs(nx - 0.34) < 0.015 || Math.abs(nx - 0.54) < 0.015);
    const postTop = yDeck - railH - (isMajorPost ? Math.round(4 * scale) : 0);
    for (let y = postTop; y <= yDeck; y++) {
      setPixel(data, w, h, x, y, [16, 17, 20]);
      if (isMajorPost) setPixel(data, w, h, x + 1, y, [42, 44, 48]);
    }
    if (isMajorPost) {
      fillEllipseRgb(data, w, h, x + 0.5, postTop - 1, 2.2 * scale, 2.4 * scale, [14, 15, 18]);
      setPixel(data, w, h, x, postTop - 2, [242, 242, 238]);
    }
  }

  // 6. Lone Traveler holding a paper umbrella on the crest of the bridge
  const figX = Math.round(w * 0.282);
  const figBaseY = Math.round(bridgeDeckY(0.282) * h) - 1;
  const figH = Math.max(12, Math.round(24 * scale));

  for (let dy = 0; dy <= figH; dy++) {
    const t = dy / figH;
    const halfW = t < 0.28 ? 2.5 * scale : t < 0.72 ? (2.8 + (t - 0.28) * 5.2) * scale : (4.2 - (t - 0.72) * 3.8) * scale;
    const py = figBaseY - figH + dy;
    const lean = Math.round((1 - t) * 1.4 * scale);
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
      const col: RGB = dx <= -halfW + 1.2 && t > 0.20 && t < 0.82 ? [116, 118, 124] : [10, 11, 13];
      setPixel(data, w, h, figX + dx + lean, py, col);
    }
  }
  const headY = figBaseY - figH - Math.round(2.5 * scale);
  fillEllipseRgb(data, w, h, figX + 1.2 * scale, headY, 3.2 * scale, 3.3 * scale, [12, 13, 15]);
  // Subtle pale rim on hood/hairline
  blendPixel(data, w, h, figX - 1 * scale, headY - 2 * scale, [186, 188, 190], 0.8);
  const scarfLen = Math.round(7.5 * scale);
  for (let k = 1; k <= scarfLen; k++) {
    const wy = Math.round(Math.sin(timeSec * 3.8 - k * 0.5) * 0.9 * scale);
    setPixel(data, w, h, figX - k - 1, figBaseY - Math.round(figH * 0.78) + wy, k < 4 ? [228, 228, 224] : [156, 158, 162]);
  }
  const umbCx = figX + 1.5 * scale;
  const umbY = headY - Math.round(6.5 * scale);
  drawLineRgb(data, w, h, figX + 3 * scale, figBaseY - Math.round(figH * 0.55), umbCx, umbY, [28, 28, 32], 1, 1);
  const umbRx = 15.5 * scale;
  const umbRy = 6.8 * scale;
  for (let dx = -Math.ceil(umbRx); dx <= Math.ceil(umbRx); dx++) {
    const norm = dx / umbRx;
    const curveTop = umbY - Math.sqrt(Math.max(0, 1 - norm * norm)) * umbRy;
    const botY = umbY + Math.abs(norm) * 1.6 * scale - (Math.sin(norm * Math.PI * 5) * 0.45);
    for (let y = Math.floor(curveTop); y <= Math.ceil(botY); y++) {
      const col: RGB = y <= Math.floor(curveTop) ? [238, 238, 234] : [10, 10, 13];
      setPixel(data, w, h, umbCx + dx, y, col);
    }
  }
  drawLineRgb(data, w, h, umbCx, umbY - umbRy - 2.5 * scale, umbCx, umbY - umbRy, [226, 226, 222], 1, 1);

  // 7. Animated Falling Snow & Rain (two parallax layers!)
  const flakeCount = Math.round((w * h) / 600);
  for (let i = 0; i < flakeCount; i++) {
    const fast = i % 3 === 0;
    const speedY = fast ? 34 * scale : 18 * scale;
    const speedX = fast ? -10 * scale : -5 * scale;
    const x0 = hash2(i, 7, 307) * w;
    const y0 = hash2(i, 13, 311) * h;
    const fx = ((x0 + timeSec * speedX + Math.sin(timeSec * 1.4 + i) * 3.5) % w + w) % w;
    const fy = ((y0 + timeSec * speedY) % h + h) % h;
    const alpha = fast ? 0.92 : 0.62;
    const col: RGB = fast ? [248, 248, 244] : [214, 214, 210];
    blendPixel(data, w, h, fx, fy, col, alpha);
    if (fast && i % 6 === 0) {
      blendPixel(data, w, h, fx + 1, fy, col, alpha * 0.55);
      blendPixel(data, w, h, fx, fy + 1, col, alpha * 0.55);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 11: Sunlit Forest Glade ("Sunlit Forest Glade")                   */
/* -------------------------------------------------------------------------- */

const GLADE_CANOPY_RAMP: readonly RGB[] = [
  [10, 20, 14],
  [20, 42, 24],
  [36, 68, 32],
  [66, 102, 42],
  [118, 152, 62],
  [186, 206, 108],
  [242, 244, 178],
];

const GLADE_BARK_RAMP: readonly RGB[] = [
  [10, 10, 8],
  [22, 20, 16],
  [38, 36, 28],
  [64, 62, 44],
  [98, 92, 62],
];

const GLADE_MEADOW_RAMP: readonly RGB[] = [
  [14, 24, 14],
  [28, 48, 24],
  [54, 82, 34],
  [92, 124, 48],
  [148, 172, 74],
  [218, 224, 134],
  [250, 248, 212],
];

function renderSunlitElfGlade(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const scale = w / 320;
  const horizonBaseY = h * 0.59;

  // 1. Backlit misty forest depth + softly undulating mossy meadow floor (no ruler horizon!)
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const groundWave = horizonBaseY + (fbm(nx * 5.2, 1.3, 17) - 0.5) * h * 0.065 + Math.sin(nx * Math.PI * 1.4) * h * 0.025;

      if (y < groundWave) {
        const sunOpening = Math.exp(-Math.pow((nx - 0.72) * 2.1, 2) - Math.pow((ny - 0.16) * 2.4, 2));
        const haze = Math.exp(-Math.pow((nx - 0.54) * 1.9, 2) - Math.pow((ny - 0.44) * 2.8, 2));
        const tex = fbm(nx * 14, ny * 12, 23);
        const bgVal = clamp01(0.16 + haze * 0.28 + sunOpening * 0.58 + (tex - 0.5) * 0.22);
        const rgb = samplePaletteDither(GLADE_CANOPY_RAMP, bgVal, x, y);
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      } else {
        const depth = (y - groundWave) / Math.max(1, h - groundWave);
        const spotMain = Math.exp(-Math.pow((nx - 0.52) * 2.9, 2) - Math.pow((depth - 0.42) * 2.6, 2));
        const spotFore = Math.exp(-Math.pow((nx - 0.55) * 3.0, 2) - Math.pow((depth - 0.88) * 3.2, 2));
        const grassTex = fbm(nx * 26, depth * 20, 43);
        // Subtle gentle blend at horizon edge instead of harsh dark cut
        const rimMist = Math.exp(-depth * 7.5) * 0.18;
        const mVal = clamp01(0.14 + rimMist + spotMain * 0.66 + spotFore * 0.42 + (grassTex - 0.5) * 0.26 - Math.abs(nx - 0.5) * 0.34);
        const rgb = samplePaletteDither(GLADE_MEADOW_RAMP, mVal, x, y);
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      }
    }
  }

  // 2. Distant hazy sage tree trunks receding naturally into undulating ground
  const farTrunks: readonly [number, number, number, number][] = [
    [0.24, 0.020, 0.36, 0.62],
    [0.33, 0.014, 0.32, 0.60],
    [0.41, 0.032, 0.28, 0.63],
    [0.64, 0.018, 0.42, 0.61],
    [0.77, 0.024, 0.38, 0.63],
  ];
  for (const [txNorm, twNorm, shade, footNorm] of farTrunks) {
    const cx = txNorm * w;
    const hw = Math.max(2, twNorm * w);
    const baseY = h * footNorm;
    for (let y = 0; y < baseY; y++) {
      const flare = y > baseY - 22 * scale ? Math.pow((y - (baseY - 22 * scale)) / (22 * scale), 2) * hw * 1.6 : 0;
      const curW = hw + flare;
      for (let x = Math.floor(cx - curW); x <= Math.ceil(cx + curW); x++) {
        const edge = (x - cx) / curW;
        const bark = (fbm(x * 0.16, y * 0.08, 31) - 0.5) * 0.14;
        const rim = edge > 0.52 ? 0.26 : 0;
        const col = samplePaletteDither(GLADE_CANOPY_RAMP, clamp01(shade + bark + rim - Math.abs(edge) * 0.16), x, y);
        setPixel(data, w, h, x, y, col);
      }
    }
    // Subtle wide mossy base shadow blending trunk roots into forest floor
    fillEllipseRgb(data, w, h, cx, baseY + 1, hw * 3.2, 4.5 * scale, [18, 34, 20], 0.52);
  }

  // 3. Organic overhanging upper canopy leaf arches (balanced so god-rays steal the show!)
  drawLeafCluster(data, w, h, w * 0.18, h * 0.10, w * 0.24, h * 0.16, GLADE_CANOPY_RAMP, 0.45, 0.35, 11);
  drawLeafCluster(data, w, h, w * 0.44, h * 0.05, w * 0.25, h * 0.12, GLADE_CANOPY_RAMP, 0.55, 0.45, 19);
  drawLeafCluster(data, w, h, w * 0.88, h * 0.12, w * 0.20, h * 0.18, GLADE_CANOPY_RAMP, -0.55, 0.4, 27);
  drawLeafCluster(data, w, h, w * 0.32, h * 0.17, w * 0.13, h * 0.08, GLADE_CANOPY_RAMP, 0.50, 0.45, 37);
  drawLeafCluster(data, w, h, w * 0.72, h * 0.20, w * 0.13, h * 0.09, GLADE_CANOPY_RAMP, -0.35, 0.40, 43);

  // 4. Massive dramatic dark ancient oak framing trunks (far left & right)
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    const leftW = w * (0.082 + Math.pow(Math.max(0, ny - 0.58) / 0.42, 1.8) * 0.082 + Math.sin(ny * 5.2) * 0.012);
    for (let x = 0; x <= Math.ceil(leftW); x++) {
      const f = x / Math.max(1, leftW);
      const bark = fbm(x * 0.18, y * 0.06, 71);
      const rim = f > 0.78 ? (f - 0.78) * 2.2 : 0;
      const bVal = clamp01(0.08 + bark * 0.36 + rim * 0.58);
      setPixel(data, w, h, x, y, samplePaletteDither(GLADE_BARK_RAMP, bVal, x, y));
    }
    const rightW = w * (0.052 + Math.pow(Math.max(0, ny - 0.62) / 0.38, 1.9) * 0.048);
    for (let x = Math.floor(w - rightW); x < w; x++) {
      const f = (w - x) / Math.max(1, rightW);
      const bark = fbm(x * 0.18, y * 0.06, 83);
      const rim = f > 0.74 ? (f - 0.74) * 1.9 : 0;
      setPixel(data, w, h, x, y, samplePaletteDither(GLADE_BARK_RAMP, clamp01(0.10 + bark * 0.34 + rim * 0.5), x, y));
    }
  }

  // 5. Diagonal Volumetric God-Rays slicing gracefully across the clearing & traveler
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const rayCoord = nx + ny * 0.46;
      const r1 = Math.exp(-Math.pow((rayCoord - 0.80) * 15, 2));
      const r2 = Math.exp(-Math.pow((rayCoord - 0.91) * 18, 2)) * 0.80;
      const r3 = Math.exp(-Math.pow((rayCoord - 1.03) * 15, 2)) * 0.52;
      const pulse = 0.90 + Math.sin(timeSec * 0.85) * 0.10;
      const fadeY = ny < 0.88 ? 1 - Math.max(0, (ny - 0.66) * 2.4) : 0;
      const beam = (r1 + r2 + r3) * fadeY * pulse;
      if (beam > 0.08 && beam > bayerAt(x, y) * 0.72) {
        const glow: RGB = beam > 0.58 ? [255, 250, 198] : [214, 232, 134];
        blendPixel(data, w, h, x, y, glow, clamp01(beam * 0.40));
      }
    }
  }

  // 6. Lush lavender / periwinkle / white wildflower clusters with stems
  const flowerCount = Math.round((w * (h - horizonBaseY)) / 36);
  for (let i = 0; i < flowerCount; i++) {
    const fx = Math.floor(hash2(i, 5, 401) * w);
    const depth = Math.pow(hash2(i, 11, 409), 0.76);
    const fy = Math.floor(horizonBaseY + 6 + depth * (h - horizonBaseY - 8));
    const nx = fx / w;
    if (nx < 0.08 || nx > 0.94) continue;
    const sunlit = Math.exp(-Math.pow((nx - 0.52) * 2.9, 2) - Math.pow((depth - 0.44) * 2.5, 2)) > 0.25 ||
      Math.exp(-Math.pow((nx - 0.55) * 2.9, 2) - Math.pow((depth - 0.86) * 3.0, 2)) > 0.25;
    const pick = i % 7;
    let col: RGB;
    if (pick === 0 || pick === 1) col = sunlit ? [222, 218, 255] : [132, 122, 212];
    else if (pick === 2 || pick === 3) col = sunlit ? [190, 170, 255] : [102, 86, 186];
    else if (pick === 4) col = sunlit ? [255, 252, 238] : [168, 172, 228];
    else if (pick === 5) col = sunlit ? [255, 230, 122] : [188, 158, 70];
    else col = sunlit ? [154, 152, 255] : [84, 92, 198];
    if (depth > 0.58) {
      setPixel(data, w, h, fx, fy + 1, [38, 66, 32]);
    }
    setPixel(data, w, h, fx, fy, col);
    if (depth > 0.68 && i % 3 === 0) {
      setPixel(data, w, h, fx + 1, fy, col);
      blendPixel(data, w, h, fx, fy - 1, [246, 242, 255], sunlit ? 0.85 : 0.45);
    }
  }

  // 7. Sculpted Traveler Silhouette in flowing cream capelet, pleated skirt & crimson ruby staff
  const tx = Math.round(w * 0.50);
  const footY = Math.round(h * 0.785);
  const figH = Math.max(28, Math.round(54 * scale));
  const hipY = footY - Math.round(figH * 0.43);
  const waistY = footY - Math.round(figH * 0.58);
  const shldrY = footY - Math.round(figH * 0.77);
  const headY = footY - Math.round(figH * 0.89);
  const wind = Math.sin(timeSec * 2.2) * 2.2 * scale;

  // Soft elliptical contact shadow
  fillEllipseRgb(data, w, h, tx + 2 * scale, footY + 1, 11 * scale, 2.4 * scale, [36, 52, 26], 0.50);

  // Dark tights & leather calf-high traveler boots (slight graceful contrapposto stance)
  drawLineRgb(data, w, h, tx - 2.2 * scale, hipY, tx - 1.5 * scale, footY - 1, [48, 46, 48], 1, Math.max(2, 2.6 * scale));
  drawLineRgb(data, w, h, tx + 1.8 * scale, hipY, tx + 3.2 * scale, footY - 1, [40, 38, 42], 1, Math.max(2, 2.6 * scale));
  drawLineRgb(data, w, h, tx - 2.2 * scale, footY - 7 * scale, tx - 1.2 * scale, footY, [118, 86, 52], 1, Math.max(2, 2.8 * scale));
  drawLineRgb(data, w, h, tx + 2.2 * scale, footY - 7 * scale, tx + 3.4 * scale, footY, [96, 68, 42], 1, Math.max(2, 2.8 * scale));

  // Softly flared pleated coat skirt (sweeping slightly right in breeze!)
  const skirtPts: readonly Pt2[] = [
    [tx - 3.6 * scale, waistY],
    [tx + 3.8 * scale, waistY],
    [tx + 10.5 * scale + wind * 0.35, hipY + 8 * scale],
    [tx + 2.0 * scale, hipY + 10 * scale],
    [tx - 6.8 * scale, hipY + 8 * scale],
  ];
  fillPolyRgb(data, w, h, skirtPts, (x, y) => {
    const fold = Math.sin((x - tx) * 0.85) * 0.5 + 0.5;
    if (y > hipY + 6 * scale) return [218, 178, 72];
    return x > tx + 1 ? mixRgb([238, 230, 206], [255, 250, 234], fold) : mixRgb([196, 188, 168], [224, 216, 194], fold);
  });

  // Fitted upper ivory bodice + sash
  const torsoPts: readonly Pt2[] = [
    [tx - 4.2 * scale, shldrY],
    [tx + 4.4 * scale, shldrY],
    [tx + 3.6 * scale, waistY + 1],
    [tx - 3.6 * scale, waistY + 1],
  ];
  fillPolyRgb(data, w, h, torsoPts, (x) => (x > tx ? [252, 246, 226] : [214, 206, 184]));
  drawLineRgb(data, w, h, tx - 3.6 * scale, waistY, tx + 3.6 * scale, waistY, [206, 168, 66], 1, 1);

  // Flowing shoulder capelet curling gently with golden trim
  const capePts: readonly Pt2[] = [
    [tx - 5.2 * scale, shldrY],
    [tx + 5.0 * scale, shldrY],
    [tx + 9.2 * scale + wind * 0.25, shldrY + 11 * scale],
    [tx + 1.0 * scale, shldrY + 12.5 * scale],
    [tx - 8.2 * scale, shldrY + 10.5 * scale],
  ];
  fillPolyRgb(data, w, h, capePts, (x, y) => {
    if (y > shldrY + 10 * scale) return [222, 184, 76];
    return x > tx ? [255, 250, 234] : [214, 206, 186];
  });

  // Diagonal crimson-lacquered staff + gold crescent head & luminous ruby gem
  const staffX0 = tx - 18 * scale;
  const staffY0 = hipY + 7 * scale;
  const staffX1 = tx + 21 * scale;
  const staffY1 = hipY - 9 * scale;
  drawLineRgb(data, w, h, staffX0, staffY0, staffX1, staffY1, [164, 42, 36], 1, Math.max(1, 1.8 * scale));
  drawLineRgb(data, w, h, staffX0, staffY0 - 0.5, staffX1, staffY1 - 0.5, [218, 92, 74], 0.6, 1);
  // Soft golden aura at staff gem
  drawSoftGlow(data, w, h, staffX1 + 1 * scale, staffY1 - 1 * scale, 9 * scale, [255, 214, 108], 0.34);
  fillEllipseRgb(data, w, h, staffX1 + 1 * scale, staffY1 - 1 * scale, 4.2 * scale, 4.2 * scale, [238, 194, 78]);
  fillEllipseRgb(data, w, h, staffX1 + 1 * scale, staffY1 - 1 * scale, 2.3 * scale, 2.3 * scale, [230, 40, 48]);
  setPixel(data, w, h, staffX1 + 1 * scale, staffY1 - 2 * scale, [255, 212, 210]);
  drawSparkleStar(data, w, h, staffX1 + 2 * scale, staffY1 - 4 * scale, Math.max(1, Math.round(2.6 * scale)), [255, 255, 234], [255, 212, 118]);

  // Head + graceful windswept silver-white curved hair locks (quadratic tubes!)
  fillEllipseRgb(data, w, h, tx + 0.8 * scale, headY + 0.5 * scale, 3.8 * scale, 4.2 * scale, [238, 224, 212]);
  fillEllipseRgb(data, w, h, tx - 0.6 * scale, headY - 1.2 * scale, 4.4 * scale, 3.8 * scale, [236, 240, 246]);
  // Sweeping flowing silver hair locks curving softly outward
  const hairRamp: readonly RGB[] = [[164, 170, 184], [216, 222, 232], [248, 250, 255]];
  drawQuadraticTube(data, w, h, tx - 2.5 * scale, headY - 2 * scale, tx - 9 * scale, headY + 1 * scale, tx - 14 * scale, headY + 6 * scale + wind * 0.4, 2.2 * scale, 0.5 * scale, hairRamp, 0.4, -0.7);
  drawQuadraticTube(data, w, h, tx - 1.5 * scale, headY + 1 * scale, tx - 7 * scale, headY + 8 * scale, tx - 12 * scale, headY + 12 * scale + wind * 0.5, 1.4 * scale, 0.4 * scale, hairRamp, 0.4, -0.7);
  drawQuadraticTube(data, w, h, tx + 1.5 * scale, headY + 0.5 * scale, tx + 9 * scale, headY + 4 * scale, tx + 14 * scale, headY + 0.5 * scale - wind * 0.4, 1.6 * scale, 0.4 * scale, hairRamp, 0.4, -0.7);

  // 8. Dark foreground bush corners framing depth (softer sunlit golden-green highlights)
  drawLeafCluster(data, w, h, w * 0.13, h * 0.90, w * 0.17, h * 0.13, GLADE_CANOPY_RAMP, 0.45, -0.5, 61);
  drawLeafCluster(data, w, h, w * 0.90, h * 0.89, w * 0.18, h * 0.17, GLADE_CANOPY_RAMP, -0.55, -0.5, 73, [238, 240, 152], 0.08);

  // 9. Graceful Luminous White Butterfly with SILKY radial glow (no hard circle!)
  const bfX = w * (0.31 + Math.sin(timeSec * 0.9) * 0.025);
  const bfY = h * (0.89 + Math.cos(timeSec * 1.4) * 0.015);
  const flap = 0.58 + 0.42 * Math.abs(Math.sin(timeSec * 6.0));
  drawSoftGlow(data, w, h, bfX, bfY - 3 * scale, 18 * scale, [236, 246, 255], 0.32);

  // Sculpted forewings & hindwings curving outward like real white swallowtail butterfly
  const fWingL: readonly Pt2[] = [
    [bfX - 0.5 * scale, bfY],
    [bfX - 8 * scale * flap, bfY - 4 * scale],
    [bfX - 11.5 * scale * flap, bfY - 12.5 * scale],
    [bfX - 5 * scale * flap, bfY - 11 * scale],
    [bfX - 1 * scale, bfY - 3 * scale],
  ];
  const fWingR: readonly Pt2[] = [
    [bfX + 0.5 * scale, bfY],
    [bfX + 7.5 * scale * flap, bfY - 3 * scale],
    [bfX + 10.5 * scale * flap, bfY - 11 * scale],
    [bfX + 4.5 * scale * flap, bfY - 9.5 * scale],
    [bfX + 1 * scale, bfY - 3 * scale],
  ];
  const hWingL: readonly Pt2[] = [
    [bfX - 0.5 * scale, bfY],
    [bfX - 6.5 * scale * flap, bfY + 1 * scale],
    [bfX - 5 * scale * flap, bfY + 5 * scale],
    [bfX - 1 * scale, bfY + 3 * scale],
  ];
  const hWingR: readonly Pt2[] = [
    [bfX + 0.5 * scale, bfY],
    [bfX + 6 * scale * flap, bfY + 1.5 * scale],
    [bfX + 4.5 * scale * flap, bfY + 5 * scale],
    [bfX + 1 * scale, bfY + 3 * scale],
  ];
  fillPolyRgb(data, w, h, hWingL, () => [218, 232, 250]);
  fillPolyRgb(data, w, h, hWingR, () => [206, 224, 246]);
  fillPolyRgb(data, w, h, fWingL, () => [252, 254, 255]);
  fillPolyRgb(data, w, h, fWingR, () => [238, 246, 255]);
  drawLineRgb(data, w, h, bfX, bfY + 4 * scale, bfX, bfY - 4 * scale, [142, 160, 192], 1, 1);

  // 10. Drifting golden & periwinkle pollen motes
  const moteCount = Math.round((w * h) / 1400);
  for (let i = 0; i < moteCount; i++) {
    const mx = ((hash2(i, 3, 503) * w + Math.sin(timeSec * 0.7 + i) * 10) % w + w) % w;
    const my = ((hash2(i, 11, 509) * h - timeSec * (4 + (i % 4)) * scale) % h + h) % h;
    const tw = Math.sin(timeSec * 2.5 + i * 1.9);
    if (tw > 0.1) {
      const col: RGB = i % 4 === 0 ? [188, 206, 255] : [255, 246, 178];
      blendPixel(data, w, h, mx, my, col, clamp01(tw * 0.9));
      if (tw > 0.74) {
        drawSparkleStar(data, w, h, mx, my, Math.max(1, Math.round(1.6 * scale)), [255, 255, 240], col);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 12: Spring Sky Well ("Spring Sky Well")                           */
/* -------------------------------------------------------------------------- */

const SKY_WELL_BLUE_RAMP: readonly RGB[] = [
  [14, 96, 206],
  [28, 128, 228],
  [58, 162, 244],
  [108, 196, 250],
  [184, 230, 255],
];

const SAKURA_WELL_RAMP: readonly RGB[] = [
  [138, 46, 86],
  [198, 86, 134],
  [240, 142, 182],
  [255, 190, 216],
  [255, 228, 240],
  [255, 250, 253],
];

const WOOD_WELL_RAMP: readonly RGB[] = [
  [12, 10, 12],
  [28, 22, 22],
  [50, 38, 34],
  [82, 60, 48],
  [122, 86, 64],
];

const TILE_WELL_RAMP: readonly RGB[] = [
  [18, 22, 30],
  [38, 44, 58],
  [66, 76, 96],
  [108, 122, 146],
  [162, 178, 202],
];

function drawAirySakuraCluster(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  clipFn: (x: number, y: number) => boolean,
): void {
  const x0 = Math.max(0, Math.floor(cx - rx - 4));
  const x1 = Math.min(w - 1, Math.ceil(cx + rx + 4));
  const y0 = Math.max(0, Math.floor(cy - ry - 4));
  const y1 = Math.min(h - 1, Math.ceil(cy + ry + 4));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!clipFn(x, y)) continue;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const n1 = fbm(x * 0.14 + seed, y * 0.14 - seed * 0.7, seed);
      const n2 = fbm(x * 0.34 - seed, y * 0.34 + seed * 0.4, seed + 31);
      const d = Math.hypot(dx, dy) + (n1 - 0.5) * 0.72;
      // Leave crisp airy cobalt-sky peepholes inside the outer blossom edges!
      if (d <= 0.92 && (d < 0.58 || n2 > 0.42)) {
        const val = clamp01(0.42 - dy * 0.32 + dx * 0.14 + (n1 - 0.5) * 0.54 + (n2 - 0.5) * 0.38);
        setPixel(data, w, h, x, y, samplePaletteDither(SAKURA_WELL_RAMP, val, x, y));
      }
    }
  }
}

function renderCourtyardSkyWell(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const scale = w / 320;
  const cx = w * 0.50;
  const cy = h * 0.43;

  const octInner: readonly Pt2[] = [
    [cx - w * 0.135, cy - h * 0.34],
    [cx + w * 0.135, cy - h * 0.34],
    [cx + w * 0.305, cy - h * 0.14],
    [cx + w * 0.305, cy + h * 0.14],
    [cx + w * 0.135, cy + h * 0.31],
    [cx - w * 0.135, cy + h * 0.31],
    [cx - w * 0.305, cy + h * 0.14],
    [cx - w * 0.305, cy - h * 0.14],
  ];

  const octEave: readonly Pt2[] = octInner.map(([px, py]) => [
    cx + (px - cx) * 1.15,
    cy + (py - cy) * 1.17,
  ]);

  const doorPoly: readonly Pt2[] = [
    [w * 0.37, h * 0.77],
    [w * 0.63, h * 0.77],
    [w * 0.66, h],
    [w * 0.34, h],
  ];

  // 1. Dark carved timber interior walls, scalloped kawara roof tiles & vivid cobalt spring sky
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const inSkyOct = pointInPoly(x + 0.5, y + 0.5, octInner);
      const inDoor = pointInPoly(x + 0.5, y + 0.5, doorPoly);

      if (inSkyOct || inDoor) {
        const skyBase = clamp01(0.18 + (inDoor ? 0.34 : 0) + (nx - 0.35) * 0.32 + ny * 0.36);
        let rgb = samplePaletteDither(SKY_WELL_BLUE_RAMP, skyBase, x, y);
        const cloudDrift = timeSec * 0.035;
        const c1 = fbm(nx * 5.2 + cloudDrift, ny * 8.5 + nx * 2.1, 61);
        const c2 = fbm(nx * 11 - cloudDrift * 0.6, ny * 12, 79);
        const wisp = c1 * 0.65 + c2 * 0.35;
        if (wisp > 0.58 && (inDoor || nx > 0.48 || ny > 0.46)) {
          const amt = clamp01((wisp - 0.58) * 3.8);
          rgb = mixRgb(rgb, [248, 252, 255], amt > bayerAt(x, y) ? amt * 0.85 : amt * 0.35);
        }
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      } else {
        const ang = Math.atan2(y - cy, x - cx);
        const dist = Math.hypot((x - cx) / (w * 0.35), (y - cy) / (h * 0.35));
        const inEave = pointInPoly(x + 0.5, y + 0.5, octEave);
        if (inEave) {
          const tileRib = Math.abs(Math.sin(ang * 28));
          const tVal = clamp01(0.16 + tileRib * 0.46 + (dist < 1.07 ? 0.16 : -0.04));
          const rgb = samplePaletteDither(TILE_WELL_RAMP, tVal, x, y);
          data[p] = rgb[0];
          data[p + 1] = rgb[1];
          data[p + 2] = rgb[2];
          data[p + 3] = 255;
        } else {
          const woodNoise = fbm(nx * 28, ny * 24, 91);
          const rafter = Math.abs(Math.sin(ang * 16)) < 0.22;
          const beamRing = Math.abs(dist - 1.24) < 0.08 || Math.abs(dist - 1.48) < 0.05;
          let wVal = 0.18 + woodNoise * 0.32;
          if (rafter || beamRing) wVal += 0.14;
          const onLeftWall = nx > 0.05 && nx < 0.27 && ny > 0.62 && ny < 0.95;
          const onRightWall = nx > 0.73 && nx < 0.95 && ny > 0.62 && ny < 0.95;
          const onTopCorner = (nx < 0.20 || nx > 0.80) && ny < 0.26;
          let rgb = samplePaletteDither(WOOD_WELL_RAMP, clamp01(wVal), x, y);
          if (onLeftWall || onRightWall || onTopCorner) {
            const gx = Math.abs(((x * 1.1) % (9 * scale)) - 4.5 * scale) < 1.0 * scale;
            const gy = Math.abs(((y * 1.1) % (9 * scale)) - 4.5 * scale) < 1.0 * scale;
            if (gx || gy) {
              rgb = onTopCorner ? [52, 44, 44] : [76, 56, 46];
            } else {
              const glassCol: RGB = onTopCorner
                ? [30, 44, 64]
                : nx < 0.27 && ny > 0.72
                  ? [116, 134, 156]
                  : [68, 86, 114];
              rgb = mixRgb(rgb, glassCol, 0.72);
            }
          }
          // Warm sunlight streak grazing the left doorway pillar
          if (nx > 0.22 && nx < 0.28 && ny > 0.70 && ny < 0.96) {
            rgb = mixRgb(rgb, [196, 138, 86], 0.42);
          }
          data[p] = rgb[0];
          data[p + 1] = rgb[1];
          data[p + 2] = rgb[2];
          data[p + 3] = 255;
        }
      }
    }
  }

  // Crisp scalloped kawara semicircular end-cap tiles along every octagon inner lip!
  for (let i = 0; i < octInner.length; i++) {
    const a = octInner[i];
    const b = octInner[(i + 1) % octInner.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(4, Math.floor(len / (6.5 * scale)));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      fillEllipseRgb(data, w, h, px, py, 3.0 * scale, 3.0 * scale, [118, 134, 158]);
      fillEllipseRgb(data, w, h, px, py, 1.8 * scale, 1.8 * scale, [38, 46, 62]);
    }
  }
  strokePolyRgb(data, w, h, octEave, [16, 14, 18], 0.95, Math.max(2, 2.5 * scale));

  // Architectural support posts flanking lower doorway
  for (let y = Math.floor(h * 0.72); y < h; y++) {
    for (let dx = -Math.round(5 * scale); dx <= Math.round(5 * scale); dx++) {
      setPixel(data, w, h, w * 0.365 + dx, y, dx > 1 ? [86, 62, 48] : [26, 20, 20]);
      setPixel(data, w, h, w * 0.635 + dx, y, dx < -1 ? [78, 56, 44] : [26, 20, 20]);
    }
  }
  drawLineRgb(data, w, h, w * 0.33, h * 0.77, w * 0.67, h * 0.77, [22, 16, 18], 1, Math.max(3, 5 * scale));

  // 2. Gnarled Dark Sakura Branches sweeping gracefully across the open sky (leaving cobalt gaps!)
  const inSkyOrDoor = (x: number, y: number): boolean =>
    pointInPoly(x + 0.5, y + 0.5, octInner) || pointInPoly(x + 0.5, y + 0.5, doorPoly);

  drawQuadraticTube(data, w, h, w * 0.16, h * 0.25, w * 0.34, h * 0.30, w * 0.49, h * 0.20, 3.8 * scale, 0.9 * scale, WOOD_WELL_RAMP, -0.5, -0.7);
  drawQuadraticTube(data, w, h, w * 0.26, h * 0.28, w * 0.37, h * 0.43, w * 0.46, h * 0.48, 2.4 * scale, 0.8 * scale, WOOD_WELL_RAMP, -0.5, -0.7);
  drawQuadraticTube(data, w, h, w * 0.79, h * 0.57, w * 0.65, h * 0.47, w * 0.55, h * 0.53, 2.8 * scale, 0.8 * scale, WOOD_WELL_RAMP, 0.4, -0.6);

  // Airy asymmetric blossom clusters letting vivid cobalt sky shine through!
  const upperBlossoms: readonly [number, number, number, number, number][] = [
    [0.29, 0.26, 0.085, 0.075, 11],
    [0.41, 0.18, 0.095, 0.072, 17],
    [0.50, 0.28, 0.078, 0.062, 23],
    [0.32, 0.42, 0.090, 0.078, 31],
    [0.42, 0.46, 0.072, 0.058, 37],
    [0.64, 0.46, 0.092, 0.072, 43],
    [0.73, 0.52, 0.095, 0.075, 47],
    [0.59, 0.63, 0.090, 0.070, 53],
    [0.49, 0.68, 0.068, 0.052, 59],
  ];
  for (const [bx, by, rx, ry, seed] of upperBlossoms) {
    drawAirySakuraCluster(data, w, h, bx * w, by * h, rx * w, ry * h, seed, inSkyOrDoor);
  }
  // Delicate twig accents peeking over foreground blossoms for crisp Japanese illustration feel
  drawQuadraticTube(data, w, h, w * 0.22, h * 0.27, w * 0.34, h * 0.33, w * 0.44, h * 0.27, 1.8 * scale, 0.6 * scale, WOOD_WELL_RAMP, -0.5, -0.7);
  drawQuadraticTube(data, w, h, w * 0.78, h * 0.54, w * 0.68, h * 0.50, w * 0.59, h * 0.56, 1.6 * scale, 0.6 * scale, WOOD_WELL_RAMP, 0.4, -0.6);

  // Sakura peeking vividly through the lower doorway
  drawAirySakuraCluster(data, w, h, w * 0.45, h * 0.87, w * 0.095, h * 0.09, 71, inSkyOrDoor);
  drawAirySakuraCluster(data, w, h, w * 0.56, h * 0.94, w * 0.088, h * 0.07, 79, inSkyOrDoor);

  // 3. Warm glowing hanging lantern at lower-left octagon corner (SILKY exponential halo!)
  const lanX = w * 0.22;
  const lanY = h * 0.58 + Math.sin(timeSec * 1.4) * 1.2 * scale;
  drawLineRgb(data, w, h, lanX, h * 0.49, lanX, lanY - 8 * scale, [26, 20, 20], 1, 1);
  drawSoftGlow(data, w, h, lanX, lanY, 26 * scale, [255, 184, 78], 0.34);
  fillEllipseRgb(data, w, h, lanX, lanY, 7.5 * scale, 9.5 * scale, [255, 224, 138], 0.94);
  fillEllipseRgb(data, w, h, lanX, lanY, 4.2 * scale, 6.2 * scale, [255, 250, 214], 0.96);
  drawLineRgb(data, w, h, lanX - 8 * scale, lanY - 9 * scale, lanX + 8 * scale, lanY - 9 * scale, [26, 18, 16], 1, 2);
  drawLineRgb(data, w, h, lanX - 7 * scale, lanY + 9 * scale, lanX + 7 * scale, lanY + 9 * scale, [26, 18, 16], 1, 2);
  drawLineRgb(data, w, h, lanX - 6 * scale, lanY - 8 * scale, lanX - 6 * scale, lanY + 8 * scale, [38, 26, 22], 1, 1);
  drawLineRgb(data, w, h, lanX + 6 * scale, lanY - 8 * scale, lanX + 6 * scale, lanY + 8 * scale, [38, 26, 22], 1, 1);
  drawLineRgb(data, w, h, lanX, lanY + 10 * scale, lanX + Math.sin(timeSec * 2.1) * 1.5, lanY + 16 * scale, [196, 48, 42], 1, 1);

  // 4. Lush asymmetric leafy shrubs framing bottom corners (subtle blossom accents!)
  const bushRamp: readonly RGB[] = [
    [14, 28, 16],
    [26, 54, 26],
    [52, 92, 38],
    [92, 138, 58],
  ];
  drawLeafCluster(data, w, h, w * 0.13, h * 0.93, w * 0.14, h * 0.11, bushRamp, 0.4, -0.5, 89, [255, 184, 210], 0.08);
  drawLeafCluster(data, w, h, w * 0.89, h * 0.93, w * 0.14, h * 0.11, bushRamp, -0.5, -0.5, 97, [255, 184, 210], 0.07);

  // 5. Animated Drifting Rotating Sakura Petals floating across sky AND dark timber!
  const petalCount = 46;
  for (let i = 0; i < petalCount; i++) {
    const big = i % 8 === 0;
    const speedY = (big ? 28 : 16 + (i % 5) * 3) * scale;
    const speedX = (Math.sin(i * 2.3) * 10 + 4) * scale;
    const x0 = hash2(i, 7, 601) * w;
    const y0 = hash2(i, 13, 607) * h;
    const px = ((x0 + timeSec * speedX + Math.sin(timeSec * 1.6 + i) * 9 * scale) % w + w) % w;
    const py = ((y0 + timeSec * speedY) % h + h) % h;
    const ang = timeSec * (1.8 + (i % 4) * 0.6) + i;
    const pr = (big ? 4.2 : 1.9) * scale;
    const dx = Math.cos(ang) * pr;
    const dy = Math.sin(ang) * pr * 0.65;
    const pCol: RGB = i % 3 === 0 ? [255, 232, 242] : [255, 174, 206];
    if (big) {
      const pPts: readonly Pt2[] = [
        [px - dx, py - dy],
        [px - dy * 0.65, py + dx * 0.55],
        [px + dx, py + dy],
        [px + dy * 0.65, py - dx * 0.55],
      ];
      fillPolyRgb(data, w, h, pPts, () => pCol, 0.96);
    } else {
      blendPixel(data, w, h, px, py, pCol, 0.92);
      blendPixel(data, w, h, px + dx * 0.5, py + dy * 0.5, [255, 206, 224], 0.8);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 13: Golden Blade Sanctum ("Golden Blade Sanctum")                 */
/* -------------------------------------------------------------------------- */

const GOLD_BLADE_RAMP: readonly RGB[] = [
  [3, 2, 4],
  [20, 12, 6],
  [54, 32, 12],
  [108, 68, 22],
  [178, 122, 42],
  [234, 186, 88],
  [255, 234, 168],
  [255, 253, 242],
];

function renderGoldenBladeSanctum(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const scale = w / 320;
  const cx = w * 0.50;
  const guardY = h * 0.48;
  const pommelY = h * 0.30;
  const tipY = h * 0.93;
  const pulse = 0.94 + Math.sin(timeSec * 1.9) * 0.06;

  // 1. Obsidian void with dramatic chiaroscuro golden atmospheric bloom & razor horizontal flare
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const dx = nx - 0.50;
      const adx = Math.abs(dx);

      // Pure obsidian radial atmospheric aura centered around lower blade (fades smoothly to #030204!)
      const bDist = Math.hypot(dx * 2.2, (ny - 0.72) * 1.65);
      const bladeBloom = Math.exp(-bDist * bDist * 5.8) * 0.42 * pulse;
      const hiltBloom = Math.exp(-(dx * dx * 16 + (ny - 0.48) * (ny - 0.48) * 28)) * 0.32 * pulse;
      let val = bladeBloom + hiltBloom;

      // Sweeping dark sculptural silk cloak drapery folds catching blazing gold edge light!
      if (ny > 0.42 && ny < 0.92) {
        const yFrac = (ny - 0.42) / 0.50;
        const maxSpan = 0.08 + Math.pow(yFrac, 0.85) * 0.34;
        if (adx < maxSpan) {
          // Dramatic sweeping diagonal silk pleats curving down & outward
          const pleatPhase = adx * 26 - Math.pow(yFrac, 0.7) * 9.5 + Math.sin(ny * 8 + timeSec * 0.6) * 0.4;
          const pleat = Math.pow(Math.max(0, Math.cos(pleatPhase)), 4);
          const litFromBelow = Math.exp(-adx * 7.5) * Math.pow(yFrac, 0.8) * 0.55;
          const fadeBottom = smoothstep(0.92, 0.72, ny);
          const edgeMask = smoothstep(maxSpan, maxSpan * 0.68, adx);
          const silkVal = (0.04 + pleat * 0.28 + litFromBelow * pulse) * fadeBottom * edgeMask;
          // Dark billowing rim-lit folds NEVER flood flat yellow!
          val = Math.max(val, clamp01(silkVal));
        }
      }

      // Continuous razor-sharp horizontal Anamorphic Lens Flare right through the crossguard!
      const flareDy = Math.abs(ny - 0.48);
      if (flareDy < 0.028) {
        const hFalloff = Math.exp(-adx * 2.8);
        const vSharp = Math.exp(-Math.pow(flareDy * 185, 2));
        const vSoft = Math.exp(-Math.pow(flareDy * 56, 2)) * 0.34;
        val = clamp01(val + (vSharp + vSoft) * hFalloff * 0.98 * pulse);
      }

      const rgb = samplePaletteDither(GOLD_BLADE_RAMP, clamp01(val), x, y);
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 2. Iconic Minimalist Armored Knight Silhouette (Dark Souls / Elden Ring chiaroscuro!)
  // Delicate backlit sacred golden halo ring behind knight's bowed head
  const headCy = h * 0.23;
  const haloR = 30 * scale;
  drawSoftGlow(data, w, h, cx, headCy + 2 * scale, 46 * scale, [216, 152, 56], 0.18);
  for (let a = 0; a < Math.PI * 2; a += 0.015) {
    const hx = cx + Math.cos(a) * haloR;
    const hy = headCy + Math.sin(a) * haloR;
    blendPixel(data, w, h, hx, hy, [246, 206, 118], 0.48);
  }

  // Sweeping left & right hooded shoulder mantle & sleek curved pauldrons
  const mantlePts: readonly Pt2[] = [
    [cx - 12 * scale, h * 0.24],
    [cx, h * 0.14],
    [cx + 12 * scale, h * 0.24],
    [cx + 38 * scale, h * 0.36],
    [cx + 28 * scale, h * 0.48],
    [cx - 28 * scale, h * 0.48],
    [cx - 38 * scale, h * 0.36],
  ];
  fillPolyRgb(data, w, h, mantlePts, (x, y) => {
    const dCenter = Math.abs(x - cx) / (38 * scale);
    const topLit = clamp01(1 - (y - h * 0.14) / (h * 0.14));
    const edgeGlow = Math.pow(dCenter, 2.2) * 0.55;
    return mixRgb([10, 7, 6], [136, 92, 34], clamp01(edgeGlow * 0.5 + topLit * 0.35));
  });
  // Razor-thin gold rim light tracing upper hood & outer shoulder armor edges ONLY!
  drawLineRgb(data, w, h, cx, h * 0.14, cx - 12 * scale, h * 0.24, [252, 222, 146], 0.90, 1);
  drawLineRgb(data, w, h, cx, h * 0.14, cx + 12 * scale, h * 0.24, [252, 222, 146], 0.90, 1);
  drawLineRgb(data, w, h, cx - 12 * scale, h * 0.24, cx - 38 * scale, h * 0.36, [238, 192, 102], 0.78, 1);
  drawLineRgb(data, w, h, cx + 12 * scale, h * 0.24, cx + 38 * scale, h * 0.36, [238, 192, 102], 0.78, 1);

  // Subtle recessed dark pointed helm / crown visor inside hood shadow
  const helmPts: readonly Pt2[] = [
    [cx, h * 0.165],
    [cx + 8 * scale, h * 0.22],
    [cx + 6.5 * scale, h * 0.30],
    [cx, h * 0.325],
    [cx - 6.5 * scale, h * 0.30],
    [cx - 8 * scale, h * 0.22],
  ];
  fillPolyRgb(data, w, h, helmPts, (x, y) => {
    const bounce = clamp01((y - h * 0.25) / (h * 0.08));
    const rim = Math.abs(x - cx) > 5.5 * scale ? 0.45 : 0;
    return mixRgb([8, 6, 6], [176, 128, 52], clamp01(bounce * 0.28 + rim * 0.45));
  });
  // Delicate glowing visor crest glint
  drawLineRgb(data, w, h, cx, h * 0.20, cx, h * 0.29, [255, 228, 158], 0.55, 1);
  drawLineRgb(data, w, h, cx - 4.5 * scale, h * 0.245, cx + 4.5 * scale, h * 0.245, [255, 232, 168], 0.65, 1);

  // Sleek dark steel armored forearms angling gracefully in to clasp the sword hilt
  drawLineRgb(data, w, h, cx - 32 * scale, h * 0.38, cx - 6 * scale, h * 0.39, [28, 20, 14], 0.98, Math.max(4, 6.5 * scale));
  drawLineRgb(data, w, h, cx + 32 * scale, h * 0.38, cx + 6 * scale, h * 0.40, [28, 20, 14], 0.98, Math.max(4, 6.5 * scale));
  drawLineRgb(data, w, h, cx - 32 * scale, h * 0.37, cx - 6 * scale, h * 0.38, [238, 192, 102], 0.72, 1);
  drawLineRgb(data, w, h, cx + 32 * scale, h * 0.37, cx + 6 * scale, h * 0.39, [238, 192, 102], 0.72, 1);

  // 3. The Hero Vertical Golden Broadsword (razor-clean beveled geometry!)
  // Pommel orb
  fillEllipseRgb(data, w, h, cx, pommelY, 4.0 * scale, 3.6 * scale, [232, 182, 78]);
  setPixel(data, w, h, cx - 1, pommelY - 1, [255, 250, 224]);

  // Leather-wrapped sword grip
  for (let y = Math.round(pommelY + 3 * scale); y < Math.round(guardY - 3 * scale); y++) {
    const wrap: RGB = Math.sin(y * 1.45) > 0.48 ? [76, 54, 30] : [16, 12, 10];
    for (let dx = -Math.round(2.3 * scale); dx <= Math.round(2.3 * scale); dx++) {
      const col: RGB = Math.abs(dx) >= 2 * scale ? [196, 152, 76] : wrap;
      setPixel(data, w, h, cx + dx, y, col);
    }
  }
  // Clasped gauntlet fingers overlapping front of grip subtly
  fillEllipseRgb(data, w, h, cx, h * 0.39, 5.2 * scale, 3.6 * scale, [42, 30, 18]);
  drawLineRgb(data, w, h, cx - 4 * scale, h * 0.38, cx + 4 * scale, h * 0.38, [186, 138, 62], 0.72, 1);
  drawLineRgb(data, w, h, cx - 4 * scale, h * 0.405, cx + 4 * scale, h * 0.405, [156, 112, 46], 0.68, 1);

  // Sculpted winged golden crossguard
  const guardPts: readonly Pt2[] = [
    [cx - 26 * scale, guardY - 0.5 * scale],
    [cx - 9 * scale, guardY - 5 * scale],
    [cx + 9 * scale, guardY - 5 * scale],
    [cx + 26 * scale, guardY - 0.5 * scale],
    [cx + 23 * scale, guardY + 3.5 * scale],
    [cx + 9 * scale, guardY + 1.5 * scale],
    [cx, guardY + 8 * scale],
    [cx - 9 * scale, guardY + 1.5 * scale],
    [cx - 23 * scale, guardY + 3.5 * scale],
  ];
  fillPolyRgb(data, w, h, guardPts, (x, y) => {
    const dist = Math.hypot(x - cx, y - guardY);
    return dist < 9 * scale ? [255, 250, 224] : y < guardY ? [246, 206, 108] : [188, 132, 48];
  });
  strokePolyRgb(data, w, h, guardPts, [72, 42, 14], 0.75, 1);

  // Silky incandescent vertical bloom surrounding blade
  for (let y = Math.round(guardY); y <= Math.round(tipY); y += 6) {
    const t = (y - guardY) / Math.max(1, tipY - guardY);
    drawSoftGlow(data, w, h, cx, y, (14 + t * 10) * scale, [255, 198, 92], 0.14 * pulse);
  }

  // Razor-clean double-edged tapering beveled broadsword blade
  const bladeLen = tipY - guardY;
  for (let y = Math.round(guardY + 3 * scale); y <= Math.round(tipY); y++) {
    const t = (y - guardY) / Math.max(1, bladeLen);
    const halfW = t < 0.84 ? 7.8 * (1 - t * 0.38) : 7.8 * (1 - 0.84 * 0.38) * (1 - (t - 0.84) / 0.16);
    const iw = Math.max(0.5, halfW * scale);
    for (let dx = -Math.ceil(iw); dx <= Math.ceil(iw); dx++) {
      const adx = Math.abs(dx) / Math.max(0.5, iw);
      if (adx > 1.0) continue;
      // Subtle dark inlaid Gothic fuller diamond right beneath guard (smooth, no choppy stripes!)
      const fullerW = t > 0.04 && t < 0.17 ? (1 - Math.abs((t - 0.105) / 0.065)) * 0.38 : 0;
      let col: RGB;
      if (fullerW > 0 && adx < fullerW) {
        col = [42, 26, 12];
      } else {
        // Crisp beveled metallic center ridge catching blinding incandescent glow toward tip!
        const heat = clamp01(0.24 + Math.pow(t, 1.35) * 0.72 + (1 - adx) * 0.48 - (dx > 0 ? 0.12 : 0));
        col = samplePaletteDither(GOLD_BLADE_RAMP, clamp01(0.54 + heat * 0.46), Math.round(cx + dx), y);
      }
      setPixel(data, w, h, cx + dx, y, col);
    }
  }

  // Crisp radiant star flares at crossguard core & glowing blade tip
  drawSoftGlow(data, w, h, cx, guardY, 22 * scale, [255, 228, 152], 0.44 * pulse);
  drawSparkleStar(data, w, h, cx, guardY, Math.round(8 * scale), [255, 255, 252], [255, 218, 126]);
  drawSoftGlow(data, w, h, cx, tipY - 5 * scale, 18 * scale, [255, 206, 102], 0.38 * pulse);

  // 4. Rising Golden Embers & Ash Sparks floating heavenward
  const emberCount = 82;
  for (let i = 0; i < emberCount; i++) {
    const xSpread = (hash2(i, 7, 701) - 0.5) * 0.58 * w;
    const speedY = (14 + (i % 6) * 5) * scale;
    const y0 = hash2(i, 13, 709) * h;
    const ex = cx + xSpread + Math.sin(timeSec * 1.1 + i * 1.7) * 8 * scale;
    const ey = ((y0 - timeSec * speedY) % h + h) % h;
    const tw = Math.sin(timeSec * 3.1 + i * 2.3);
    if (tw > -0.22) {
      const a = clamp01((tw + 0.22) * 0.85);
      const col: RGB = tw > 0.52 ? [255, 248, 200] : [234, 166, 62];
      blendPixel(data, w, h, ex, ey, col, a);
      if (i % 9 === 0 && tw > 0.42) {
        blendPixel(data, w, h, ex, ey - 1, col, a * 0.55);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 14: Moebius Lighthouse Isle ("Moebius Lighthouse Isle")           */
/* -------------------------------------------------------------------------- */

const MOEBIUS_INK: RGB = [42, 26, 28];
const MOEBIUS_CREAM: RGB = [245, 239, 228];
const MOEBIUS_STONE_TOP: RGB = [242, 222, 196];
const MOEBIUS_STONE_LEFT: RGB = [226, 166, 146];
const MOEBIUS_STONE_RIGHT: RGB = [194, 152, 150];
const MOEBIUS_STUCCO_TOP: RGB = [248, 242, 228];
const MOEBIUS_STUCCO_LEFT: RGB = [232, 222, 212];
const MOEBIUS_STUCCO_RIGHT: RGB = [184, 178, 196];
const MOEBIUS_RED: RGB = [218, 72, 54];
const MOEBIUS_RED_DARK: RGB = [164, 46, 38];
const MOEBIUS_TEAL_TOP: RGB = [118, 206, 212];
const MOEBIUS_TEAL_FRONT: RGB = [74, 166, 182];
const MOEBIUS_TEAL_DEEP: RGB = [44, 128, 148];
const MOEBIUS_SAND_TOP: RGB = [226, 234, 194];
const MOEBIUS_LEAF: RGB = [108, 168, 86];
const MOEBIUS_LEAF_DARK: RGB = [68, 118, 60];

function drawIsoBox(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  isoFn: (u: number, v: number, z: number) => Pt2,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  z0: number,
  z1: number,
  topCol: RGB,
  leftCol: RGB,
  rightCol: RGB,
  ink = MOEBIUS_INK,
): void {
  const top: readonly Pt2[] = [isoFn(u0, v0, z1), isoFn(u1, v0, z1), isoFn(u1, v1, z1), isoFn(u0, v1, z1)];
  const left: readonly Pt2[] = [isoFn(u0, v1, z1), isoFn(u1, v1, z1), isoFn(u1, v1, z0), isoFn(u0, v1, z0)];
  const right: readonly Pt2[] = [isoFn(u1, v0, z1), isoFn(u1, v1, z1), isoFn(u1, v1, z0), isoFn(u1, v0, z0)];
  fillPolyRgb(data, w, h, left, () => leftCol);
  fillPolyRgb(data, w, h, right, () => rightCol);
  fillPolyRgb(data, w, h, top, () => topCol);
  strokePolyRgb(data, w, h, left, ink, 0.9, 1);
  strokePolyRgb(data, w, h, right, ink, 0.9, 1);
  strokePolyRgb(data, w, h, top, ink, 0.95, 1);
}

function drawMoebiusPalm(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  bx: number,
  by: number,
  height: number,
  lean: number,
  scale: number,
  timeSec: number,
  phase: number,
): void {
  const sway = Math.sin(timeSec * 1.4 + phase) * 1.8 * scale;
  const tx = bx + lean * height + sway;
  const ty = by - height;
  drawQuadraticTube(data, w, h, bx, by, bx + lean * height * 0.4, by - height * 0.55, tx, ty, 2.0 * scale, 0.9 * scale, [
    [68, 46, 36],
    [138, 98, 68],
    [186, 146, 102],
  ], 0.5, -0.5);
  // Lush curved drooping palm fronds (6 symmetric arched fronds with crisp ink spines!)
  const fronds: readonly [number, number][] = [
    [-1.05, -0.10],
    [-0.82, -0.62],
    [-0.25, -0.95],
    [0.35, -0.90],
    [0.85, -0.55],
    [1.08, -0.05],
  ];
  for (let i = 0; i < fronds.length; i++) {
    const [fx, fy] = fronds[i];
    const ex = tx + fx * 15 * scale + sway * 0.35;
    const ey = ty + fy * 9 * scale + 6.5 * scale;
    const mx = tx + fx * 8 * scale;
    const my = ty + fy * 11 * scale - 2.5 * scale;
    const pts: readonly Pt2[] = [
      [tx, ty],
      [mx - fy * 1.8 * scale, my + fx * 1.8 * scale],
      [ex, ey],
      [mx + fy * 1.6 * scale, my - fx * 1.6 * scale],
    ];
    fillPolyRgb(data, w, h, pts, () => (i % 2 === 0 ? MOEBIUS_LEAF : MOEBIUS_LEAF_DARK));
    strokePolyRgb(data, w, h, pts, MOEBIUS_INK, 0.72, 1);
  }
}

function renderMoebiusIsometricIsle(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const scale = (w / 320) * 0.86;
  const cx = w * 0.50;
  const cy = h * 0.715;
  const isoW = w * 0.215;
  const isoH = h * 0.16;
  const isoZ = h * 0.15;

  const iso = (u: number, v: number, z = 0): Pt2 => [
    cx + (u - v) * isoW,
    cy + (u + v) * isoH - z * isoZ,
  ];

  // 1. Warm vintage archival cream paper backdrop with subtle vignette & paper grain
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const vig = Math.hypot((nx - 0.5) * 1.25, (ny - 0.5) * 1.25);
      const grain = (hash2(x, y, 809) - 0.5) * 0.032;
      const col = mixRgb(MOEBIUS_CREAM, [230, 219, 200], clamp01(vig * 0.62 + grain));
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      data[p + 3] = 255;
    }
  }

  // 2. Cutaway Earth Slab & Sandy Seabed (base of the isometric diorama)
  drawIsoBox(data, w, h, iso, -1, 1, -1, 1, -0.34, -0.22, MOEBIUS_SAND_TOP, [186, 134, 102], [142, 98, 78]);
  const earthL: readonly Pt2[] = [iso(-1, 1, -0.28), iso(1, 1, -0.28), iso(1, 1, -0.34), iso(-1, 1, -0.34)];
  const earthR: readonly Pt2[] = [iso(1, -1, -0.28), iso(1, 1, -0.28), iso(1, 1, -0.34), iso(1, -1, -0.34)];
  fillPolyRgb(data, w, h, earthL, () => [124, 82, 62]);
  fillPolyRgb(data, w, h, earthR, () => [96, 62, 50]);
  strokePolyRgb(data, w, h, earthL, MOEBIUS_INK, 0.85, 1);
  strokePolyRgb(data, w, h, earthR, MOEBIUS_INK, 0.85, 1);

  // Sunlit caustic bands across sandy seabed
  for (let i = -3; i <= 3; i++) {
    const a = iso(i * 0.25, -0.6, -0.21);
    const b = iso(i * 0.25 + 0.14, 0.85, -0.21);
    drawLineRgb(data, w, h, a[0], a[1], b[0], b[1], [244, 248, 224], 0.50, 1);
  }

  // 3. Submerged rocky seabed details & swaying dark green kelp
  const kelpSpots: readonly [number, number][] = [
    [-0.82, 0.58],
    [-0.52, 0.78],
    [0.02, 0.72],
    [0.56, 0.58],
    [-0.64, 0.22],
  ];
  for (let i = 0; i < kelpSpots.length; i++) {
    const [ku, kv] = kelpSpots[i];
    const [kx, ky] = iso(ku, kv, -0.20);
    const sway = Math.sin(timeSec * 2.0 + i) * 2.0 * scale;
    drawLineRgb(data, w, h, kx, ky, kx + sway, ky - 14 * scale, [54, 114, 78], 0.9, Math.max(1, 2 * scale));
    drawLineRgb(data, w, h, kx + 3 * scale, ky, kx + 3 * scale + sway * 0.7, ky - 10 * scale, [76, 138, 86], 0.85, 1);
    fillEllipseRgb(data, w, h, kx + 2 * scale, ky, 4 * scale, 2 * scale, [122, 128, 126]);
  }

  // 4. Underwater Hero: Spotted Whale Shark centered cleanly inside front-left bay!
  const sharkU = -0.32 + Math.sin(timeSec * 0.65) * 0.12;
  const sharkV = 0.66 + Math.cos(timeSec * 0.5) * 0.03;
  const [sx, sy] = iso(sharkU, sharkV, -0.02);
  const shS = scale * 1.05;
  const sharkBody: readonly Pt2[] = [
    [sx - 18 * shS, sy + 1 * shS],
    [sx - 9 * shS, sy - 5 * shS],
    [sx + 8 * shS, sy - 3 * shS],
    [sx + 18 * shS, sy - 1 * shS],
    [sx + 25 * shS, sy - 7 * shS],
    [sx + 21 * shS, sy + 2 * shS],
    [sx + 24 * shS, sy + 7 * shS],
    [sx + 16 * shS, sy + 3 * shS],
    [sx + 6 * shS, sy + 5 * shS],
    [sx - 12 * shS, sy + 5 * shS],
  ];
  fillPolyRgb(data, w, h, sharkBody, (_, y) => (y > sy + 1.5 * shS ? [188, 224, 228] : [54, 108, 146]));
  strokePolyRgb(data, w, h, sharkBody, MOEBIUS_INK, 0.85, 1);
  const dorsal: readonly Pt2[] = [
    [sx - 2 * shS, sy - 4 * shS],
    [sx + 3 * shS, sy - 10 * shS],
    [sx + 6 * shS, sy - 3 * shS],
  ];
  fillPolyRgb(data, w, h, dorsal, () => [48, 98, 134]);
  strokePolyRgb(data, w, h, dorsal, MOEBIUS_INK, 0.82, 1);
  const dotOffsets: readonly [number, number][] = [
    [-11, -1], [-7, -2], [-3, -1], [2, -2], [6, -1], [11, 0],
    [-8, 1], [-2, 1], [4, 1], [13, 2],
  ];
  for (const [dx, dy] of dotOffsets) {
    setPixel(data, w, h, sx + dx * shS, sy + dy * shS, [242, 250, 252]);
  }
  for (let i = 0; i < 4; i++) {
    const [fx, fy] = iso(-0.74 + i * 0.08, 0.58 + (i % 2) * 0.08, -0.02);
    fillEllipseRgb(data, w, h, fx + Math.sin(timeSec * 2.2 + i) * 2 * scale, fy, 2.4 * scale, 1.3 * scale, [38, 66, 98]);
  }

  // 5. Elevated Coastal Cliff Island Terraces (Back-left village + Right cloud-pump plateau)
  drawIsoBox(data, w, h, iso, -0.92, -0.06, -0.92, 0.14, -0.22, 0.42, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT);
  drawIsoBox(data, w, h, iso, -0.92, -0.22, -0.92, -0.20, 0.42, 0.72, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT);
  drawIsoBox(data, w, h, iso, 0.12, 0.90, -0.84, 0.18, -0.22, 0.44, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT);
  drawIsoBox(data, w, h, iso, 0.48, 0.88, -0.80, -0.24, 0.44, 0.62, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT);

  // Connecting Stone Arch Bridge spanning the central canal (proper recessed canal arch!)
  drawIsoBox(data, w, h, iso, -0.08, 0.14, -0.18, 0.12, 0.24, 0.42, MOEBIUS_STONE_TOP, [206, 190, 180], MOEBIUS_STONE_RIGHT);
  // Crisp recessed arch polygon on front face of bridge (v = 0.12)
  const archPts: readonly Pt2[] = [
    iso(-0.04, 0.12, 0.12),
    iso(-0.04, 0.12, 0.24),
    iso(0.03, 0.12, 0.30),
    iso(0.10, 0.12, 0.24),
    iso(0.10, 0.12, 0.12),
  ];
  fillPolyRgb(data, w, h, archPts, () => [62, 134, 152]);
  strokePolyRgb(data, w, h, archPts, MOEBIUS_INK, 0.85, 1);

  // 6. Terraced White Stucco Coastal Houses with flush doors & sloping striped awnings
  drawIsoBox(data, w, h, iso, -0.80, -0.34, -0.36, 0.06, 0.42, 0.78, MOEBIUS_STUCCO_TOP, MOEBIUS_STUCCO_LEFT, MOEBIUS_STUCCO_RIGHT);
  drawIsoBox(data, w, h, iso, -0.76, -0.38, -0.78, -0.36, 0.72, 1.08, MOEBIUS_STUCCO_TOP, MOEBIUS_STUCCO_LEFT, MOEBIUS_STUCCO_RIGHT);

  // Flush blue door painted cleanly onto the front-left stucco wall (v = 0.06)
  const doorPts: readonly Pt2[] = [
    iso(-0.56, 0.06, 0.42),
    iso(-0.44, 0.06, 0.42),
    iso(-0.44, 0.06, 0.62),
    iso(-0.56, 0.06, 0.62),
  ];
  fillPolyRgb(data, w, h, doorPts, () => [54, 108, 146]);
  strokePolyRgb(data, w, h, doorPts, MOEBIUS_INK, 0.85, 1);

  // Red-white striped café awning sloping outward from lower house wall
  const awnPts: readonly Pt2[] = [iso(-0.78, 0.06, 0.70), iso(-0.36, 0.06, 0.70), iso(-0.36, 0.22, 0.60), iso(-0.78, 0.22, 0.60)];
  fillPolyRgb(data, w, h, awnPts, (x) => ((Math.floor(x / (4 * scale)) & 1) === 0 ? MOEBIUS_RED : [248, 244, 232]));
  strokePolyRgb(data, w, h, awnPts, MOEBIUS_INK, 0.9, 1);

  // Blue-white awning on upper terrace
  const awn2: readonly Pt2[] = [iso(-0.72, -0.36, 1.02), iso(-0.40, -0.36, 1.02), iso(-0.40, -0.22, 0.92), iso(-0.72, -0.22, 0.92)];
  fillPolyRgb(data, w, h, awn2, (x) => ((Math.floor(x / (4 * scale)) & 1) === 0 ? [58, 128, 168] : [248, 244, 232]));
  strokePolyRgb(data, w, h, awn2, MOEBIUS_INK, 0.9, 1);

  // 7. HERO RED & WHITE STRIPED LIGHTHOUSE (FULL height + lantern + red dome + flag inside frame!)
  const [lhX, lhY] = iso(-0.56, -0.60, 1.08);
  const lhH = 44 * scale;
  const lhBotR = 13 * scale;
  const lhTopR = 8.8 * scale;
  for (let dy = 0; dy <= Math.ceil(lhH); dy++) {
    const t = dy / Math.max(1, lhH);
    const rw = lhBotR + (lhTopR - lhBotR) * t;
    const band = Math.floor(t * 5) % 2 === 1;
    const py = lhY - dy;
    for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
      const f = dx / rw;
      let col: RGB;
      if (band) col = f > 0.35 ? MOEBIUS_RED_DARK : MOEBIUS_RED;
      else col = f > 0.35 ? [214, 208, 208] : [250, 245, 234];
      setPixel(data, w, h, lhX + dx, py, Math.abs(dx) >= rw - 1.1 ? MOEBIUS_INK : col);
    }
  }
  fillEllipseRgb(data, w, h, lhX, lhY - lhH * 0.32, 2.0 * scale, 3.0 * scale, [46, 36, 38]);
  fillEllipseRgb(data, w, h, lhX, lhY - lhH * 0.72, 1.8 * scale, 2.6 * scale, [46, 36, 38]);
  // Lantern balcony & glowing amber glass room
  const galY = lhY - lhH;
  fillEllipseRgb(data, w, h, lhX, galY, lhTopR * 1.25, 3.8 * scale, [74, 48, 46]);
  for (let dy = 0; dy < Math.round(10 * scale); dy++) {
    for (let dx = -Math.round(6.8 * scale); dx <= Math.round(6.8 * scale); dx++) {
      const isBar = Math.abs(dx) % Math.max(2, Math.round(3.2 * scale)) === 0;
      setPixel(data, w, h, lhX + dx, galY - 1 - dy, isBar ? MOEBIUS_INK : [255, 234, 152]);
    }
  }
  // Conical crimson dome roof & waving swallowtail red pennant flag!
  const roofPts: readonly Pt2[] = [
    [lhX - 10 * scale, galY - 10 * scale],
    [lhX, galY - 20 * scale],
    [lhX + 10 * scale, galY - 10 * scale],
  ];
  fillPolyRgb(data, w, h, roofPts, (x) => (x > lhX ? MOEBIUS_RED_DARK : MOEBIUS_RED));
  strokePolyRgb(data, w, h, roofPts, MOEBIUS_INK, 0.92, 1);
  const poleTop = galY - 31 * scale;
  drawLineRgb(data, w, h, lhX, galY - 20 * scale, lhX, poleTop, MOEBIUS_INK, 1, 1);
  const fWave = Math.sin(timeSec * 5.2) * 1.8 * scale;
  const flagPts: readonly Pt2[] = [
    [lhX, poleTop],
    [lhX + 15 * scale, poleTop + 1.8 * scale + fWave],
    [lhX + 11 * scale, poleTop + 4 * scale + fWave * 0.5],
    [lhX + 15 * scale, poleTop + 6.5 * scale + fWave],
    [lhX, poleTop + 5.5 * scale],
  ];
  fillPolyRgb(data, w, h, flagPts, () => MOEBIUS_RED);
  strokePolyRgb(data, w, h, flagPts, MOEBIUS_INK, 0.9, 1);

  // 8. Whimsical Moebius Cloud-Pump Machine + Red Hose (behind cloud!) + Fluffy Cartoon Cloud
  drawIsoBox(data, w, h, iso, 0.36, 0.52, -0.22, -0.02, 0.44, 0.90, [246, 240, 224], [226, 214, 198], [186, 174, 168]);
  const [dialX, dialY] = iso(0.44, -0.02, 0.84);
  fillEllipseRgb(data, w, h, dialX, dialY, 4.8 * scale, 4.8 * scale, [252, 248, 240]);
  drawLineRgb(data, w, h, dialX, dialY, dialX + 2.8 * scale, dialY - 2.2 * scale, MOEBIUS_RED, 1, 1);
  fillEllipseRgb(data, w, h, dialX, dialY + 11 * scale, 3.8 * scale, 3.8 * scale, MOEBIUS_RED);
  fillEllipseRgb(data, w, h, dialX, dialY + 11 * scale, 1.6 * scale, 1.6 * scale, [238, 232, 224]);
  // Tiny coastal villager
  const [vx, vy] = iso(0.24, -0.08, 0.44);
  drawLineRgb(data, w, h, vx, vy, vx, vy - 7 * scale, [58, 108, 152], 1, Math.max(2, 2.8 * scale));
  fillEllipseRgb(data, w, h, vx, vy - 9 * scale, 2.8 * scale, 2.0 * scale, [246, 208, 86]);

  const cloudBob = Math.sin(timeSec * 1.1) * 2.2 * scale;
  const cloudCx = w * 0.65;
  const cloudCy = h * 0.35 + cloudBob;
  // Red hose drawn BEFORE cloud so it tucks cleanly behind the underside contour!
  drawQuadraticTube(data, w, h, dialX + 4 * scale, dialY + 10 * scale, cloudCx + 22 * scale, h * 0.59, cloudCx - 4 * scale, cloudCy + 10 * scale, 2.4 * scale, 2.0 * scale, [
    [138, 36, 28],
    MOEBIUS_RED,
    [248, 118, 92],
  ], -0.4, -0.7);

  const cloudPuffs: readonly [number, number, number, number][] = [
    [-26, 4, 17, 10],
    [-11, -5, 20, 14],
    [7, -7, 22, 16],
    [26, 0, 18, 12],
    [38, 7, 13, 8],
  ];
  for (const [ox, oy, rx, ry] of cloudPuffs) {
    fillEllipseRgb(data, w, h, cloudCx + ox * scale, cloudCy + oy * scale, rx * scale + 1.4, ry * scale + 1.4, MOEBIUS_INK);
  }
  for (const [ox, oy, rx, ry] of cloudPuffs) {
    fillEllipseRgb(data, w, h, cloudCx + ox * scale, cloudCy + oy * scale, rx * scale, ry * scale, [252, 248, 240]);
  }
  // Subtle Moebius curved puff arcs inside cloud silhouette
  for (let a = 0.2; a < Math.PI * 0.85; a += 0.08) {
    blendPixel(data, w, h, cloudCx - 12 * scale + Math.cos(a) * 6 * scale, cloudCy + 1 * scale + Math.sin(a) * 4 * scale, [196, 190, 200], 0.68);
    blendPixel(data, w, h, cloudCx + 10 * scale + Math.cos(a) * 8 * scale, cloudCy + 1 * scale + Math.sin(a) * 4.5 * scale, [196, 190, 200], 0.68);
  }

  // 9. Four Stylized Swaying Palm Trees around the village & right cliff
  drawMoebiusPalm(data, w, h, iso(-0.84, -0.58, 0.72)[0], iso(-0.84, -0.58, 0.72)[1], 29 * scale, -0.25, scale, timeSec, 0.4);
  drawMoebiusPalm(data, w, h, iso(-0.86, 0.02, 0.42)[0], iso(-0.86, 0.02, 0.42)[1], 22 * scale, -0.18, scale, timeSec, 1.5);
  drawMoebiusPalm(data, w, h, iso(0.76, -0.60, 0.62)[0], iso(0.76, -0.60, 0.62)[1], 31 * scale, 0.22, scale, timeSec, 2.7);
  drawMoebiusPalm(data, w, h, iso(0.82, 0.06, 0.44)[0], iso(0.82, 0.06, 0.44)[1], 20 * scale, 0.14, scale, timeSec, 3.6);

  // 10. Translucent Turquoise Isometric Water Cutaway Glass Faces (revealing whale shark!)
  const waterTop: readonly Pt2[] = [iso(-1, 0.14, 0.12), iso(1, 0.14, 0.12), iso(1, 1, 0.12), iso(-1, 1, 0.12)];
  const waterL: readonly Pt2[] = [iso(-1, 1, 0.12), iso(1, 1, 0.12), iso(1, 1, -0.22), iso(-1, 1, -0.22)];
  const waterR: readonly Pt2[] = [iso(1, 0.14, 0.12), iso(1, 1, 0.12), iso(1, 1, -0.22), iso(1, 0.14, -0.22)];
  fillPolyRgb(data, w, h, waterTop, () => MOEBIUS_TEAL_TOP, 0.52);
  fillPolyRgb(data, w, h, waterL, () => MOEBIUS_TEAL_FRONT, 0.34);
  fillPolyRgb(data, w, h, waterR, () => MOEBIUS_TEAL_DEEP, 0.42);
  strokePolyRgb(data, w, h, waterTop, [242, 250, 252], 0.85, 1);
  strokePolyRgb(data, w, h, waterL, [224, 246, 250], 0.72, 1);
  strokePolyRgb(data, w, h, waterR, MOEBIUS_INK, 0.65, 1);

  // 11. Wooden Pier extending out over the water with pilings reaching seabed!
  const pierPilings: readonly [number, number][] = [
    [0.08, 0.78], [0.28, 0.78], [0.08, 0.48], [0.28, 0.48],
  ];
  for (const [pu, pv] of pierPilings) {
    const [ptx, pty] = iso(pu, pv, 0.18);
    const [, pby] = iso(pu, pv, -0.22);
    drawLineRgb(data, w, h, ptx, pty, ptx, pby, [82, 54, 42], 0.92, Math.max(2, 2.4 * scale));
    fillEllipseRgb(data, w, h, ptx, iso(pu, pv, 0.12)[1], 4 * scale, 1.5 * scale, [248, 252, 252], 0.72);
  }
  const pierDeck: readonly Pt2[] = [iso(0.06, 0.18, 0.24), iso(0.30, 0.18, 0.24), iso(0.30, 0.80, 0.18), iso(0.06, 0.80, 0.18)];
  fillPolyRgb(data, w, h, pierDeck, (x, y) => ((Math.floor((x + y) / (3.2 * scale)) & 1) === 0 ? [158, 108, 72] : [132, 86, 56]));
  strokePolyRgb(data, w, h, pierDeck, MOEBIUS_INK, 0.92, 1);

  // 12. Charming Red-White Sailboat bobbing gracefully in the front-left bay!
  const boatBob = Math.sin(timeSec * 2.2) * 1.4 * scale;
  const [bx, by0] = iso(-0.34, 0.34, 0.15);
  const by = by0 + boatBob;
  fillEllipseRgb(data, w, h, bx, by + 4 * scale, 16 * scale, 4.5 * scale, [244, 252, 254], 0.65);
  const hull: readonly Pt2[] = [
    [bx - 13 * scale, by - 1 * scale],
    [bx + 12 * scale, by - 2 * scale],
    [bx + 9 * scale, by + 4 * scale],
    [bx - 8 * scale, by + 4 * scale],
  ];
  fillPolyRgb(data, w, h, hull, () => [146, 86, 62]);
  strokePolyRgb(data, w, h, hull, MOEBIUS_INK, 0.92, 1);
  const mastTopY = by - 28 * scale;
  drawLineRgb(data, w, h, bx - 1 * scale, by - 1 * scale, bx - 1 * scale, mastTopY, MOEBIUS_INK, 1, 1);
  const sailL: readonly Pt2[] = [[bx - 1 * scale, mastTopY], [bx - 12 * scale, by - 4 * scale], [bx - 1 * scale, by - 3 * scale]];
  const sailR: readonly Pt2[] = [[bx - 1 * scale, mastTopY + 3 * scale], [bx + 9 * scale, by - 4 * scale], [bx - 1 * scale, by - 3 * scale]];
  fillPolyRgb(data, w, h, sailL, () => MOEBIUS_RED);
  fillPolyRgb(data, w, h, sailR, () => [252, 248, 238]);
  strokePolyRgb(data, w, h, sailL, MOEBIUS_INK, 0.9, 1);
  strokePolyRgb(data, w, h, sailR, MOEBIUS_INK, 0.9, 1);

  // 13. Delicate Ink Seagulls circling off the right side against the warm cream sky
  const gullPositions: readonly [number, number, number][] = [
    [0.84, 0.30, 0.2],
    [0.88, 0.36, 1.5],
    [0.82, 0.42, 2.8],
    [0.90, 0.44, 4.1],
    [0.86, 0.48, 0.9],
  ];
  for (let i = 0; i < gullPositions.length; i++) {
    const [gx0, gy0, ph] = gullPositions[i];
    const gx = gx0 * w + Math.sin(timeSec * 0.7 + ph) * 6 * scale;
    const gy = gy0 * h + Math.cos(timeSec * 1.1 + ph) * 3 * scale;
    const flap = Math.sin(timeSec * 4.5 + ph) * 1.8 * scale;
    drawLineRgb(data, w, h, gx - 4 * scale, gy - flap, gx, gy, MOEBIUS_INK, 0.85, 1);
    drawLineRgb(data, w, h, gx, gy, gx + 4 * scale, gy - flap, MOEBIUS_INK, 0.85, 1);
  }
}

/* -------------------------------------------------------------------------- */
/* Tiny Inline Icons                                                          */
/* -------------------------------------------------------------------------- */

function PlayPauseGlyph({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="1" width="2" height="8" fill="currentColor" />
        <rect x="6" y="1" width="2" height="8" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M2 1h2v1h2v1h2v1h1v2H8v1H6v1H4v1H2z" fill="currentColor" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelPainting({
  scene: controlledScene,
  defaultScene = "solar-cosmos",
  onSceneChange,
  bitDepth: controlledBitDepth,
  defaultBitDepth = "32bit",
  framed = true,
  animated = true,
  interactiveSwitcher = true,
  title,
  subtitle,
  locale = "en",
  className,
  ...props
}: PixelPaintingProps) {
  const { playSound } = usePixelSound();
  const [internalScene, setInternalScene] = React.useState<PixelPaintingScene>(defaultScene);
  const [internalBitDepth, setInternalBitDepth] = React.useState<PixelBitDepth>(defaultBitDepth);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [playing, setPlaying] = React.useState<boolean>(animated && !prefersReducedMotion);

  React.useEffect(() => {
    setPlaying(animated && !prefersReducedMotion);
  }, [animated, prefersReducedMotion]);

  const scene = controlledScene ?? internalScene;
  const bitDepth = controlledBitDepth ?? internalBitDepth;
  const dims = PAINTING_SIZES[bitDepth];
  const meta = SCENE_META[scene];
  const isVi = locale === "vi";
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const resolvedTitle = title ?? (isVi ? meta.titleVi : meta.titleEn);
  const resolvedSubtitle = subtitle ?? (isVi ? meta.subtitleVi : meta.subtitleEn);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const render = (timeSec: number) => {
      if (typeof ctx.createImageData !== "function" || typeof ctx.putImageData !== "function") {
        return;
      }
      const img = ctx.createImageData(dims.w, dims.h);
      switch (scene) {
        case "solar-cosmos":
          renderSolarCosmos(dims.w, dims.h, timeSec, img.data);
          break;
        case "lunar-orbit":
          renderLunarOrbit(dims.w, dims.h, timeSec, img.data);
          break;
        case "saturn-rings":
          renderSaturnRings(dims.w, dims.h, timeSec, img.data);
          break;
        case "world-tree-star":
          renderWorldTreeStar(dims.w, dims.h, timeSec, img.data);
          break;
        case "sky-island":
          renderSkyIsland(dims.w, dims.h, timeSec, img.data);
          break;
        case "eclipse-citadel":
          renderEclipseCitadel(dims.w, dims.h, timeSec, img.data);
          break;
        case "sunlit-ruins":
          renderSunlitRuins(dims.w, dims.h, timeSec, img.data);
          break;
        case "hex-wave-orb":
          renderHexWaveOrb(dims.w, dims.h, timeSec, img.data);
          break;
        case "twin-horizon-sea":
          renderTwinHorizonSea(dims.w, dims.h, timeSec, img.data);
          break;
        case "monochrome-rain-bridge":
          renderMonochromeRainBridge(dims.w, dims.h, timeSec, img.data);
          break;
        case "sunlit-elf-glade":
          renderSunlitElfGlade(dims.w, dims.h, timeSec, img.data);
          break;
        case "courtyard-sky-well":
          renderCourtyardSkyWell(dims.w, dims.h, timeSec, img.data);
          break;
        case "golden-blade-sanctum":
          renderGoldenBladeSanctum(dims.w, dims.h, timeSec, img.data);
          break;
        case "moebius-isometric-isle":
          renderMoebiusIsometricIsle(dims.w, dims.h, timeSec, img.data);
          break;
      }
      ctx.putImageData(img, 0, 0);
    };

    return startViewportRafLoop({
      element: canvas,
      enabled: playing,
      targetFps: 24,
      initialTime: 2.4,
      timeOffset: 2.4,
      onFrame: (timeSec) => {
        render(timeSec);
      },
    });
  }, [scene, dims.w, dims.h, playing]);

  const handleSceneSelect = (next: PixelPaintingScene) => {
    playSound("toggle");
    if (controlledScene === undefined) {
      setInternalScene(next);
    }
    onSceneChange?.(next);
  };

  return (
    <figure
      data-slot="pixel-painting"
      data-scene={scene}
      data-bit-depth={bitDepth}
      data-framed={framed ? "true" : "false"}
      className={cn("flex flex-col gap-2.5 w-full max-w-[520px]", className)}
      {...props}
    >
      {/* Museum Frame Wrapper */}
      <div
        className={cn(
          "relative w-full",
          framed
            ? "p-2.5 sm:p-3.5 bg-[var(--nb-accent)] border-[3px] border-[var(--nb-screen-border)] shadow-[inset_0_2px_0_#7c5c3e,inset_0_-2px_0_#24180f,4px_4px_0_var(--nb-shadow-color)]"
            : "",
        )}
      >
        {/* Corner Brass Pixel Rivets when framed */}
        {framed && (
          <>
            <span aria-hidden="true" className="absolute top-1 left-1 w-1.5 h-1.5 bg-[var(--nb-screen-amber)]" />
            <span aria-hidden="true" className="absolute top-1 right-1 w-1.5 h-1.5 bg-[var(--nb-screen-amber)]" />
            <span aria-hidden="true" className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-[var(--nb-screen-amber)]" />
            <span aria-hidden="true" className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-[var(--nb-screen-amber)]" />
          </>
        )}

        {/* Inner Archival Mat Border */}
        <div
          className={cn(
            "w-full",
            framed
              ? "p-1.5 bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-screen-amber)] shadow-[inset_0_0_0_1px_#261b12]"
              : "border-[var(--nb-border-width)] border-[var(--nb-border)]",
          )}
        >
          <div className="relative w-full aspect-[16/10] bg-[var(--nb-screen-bg)] overflow-hidden">
            <canvas
              ref={canvasRef}
              width={dims.w}
              height={dims.h}
              className="block w-full h-full"
              style={{ imageRendering: "pixelated" }}
              aria-label={resolvedTitle}
            />
          </div>
        </div>
      </div>

      {/* Museum Nameplate & Controls */}
      <figcaption className="flex flex-col gap-2 px-3 py-2 bg-[var(--nb-surface)] border-[var(--nb-border-width)] border-[var(--nb-border)] text-[var(--nb-fg)]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="nb-font-mono text-[9px] uppercase px-1 py-0.5 bg-[var(--nb-surface-alt)] border border-[var(--nb-border)]/50 text-[var(--nb-muted)]">
                {meta.plateNo}
              </span>
              <span className="nb-font-display text-sm font-bold tracking-wide truncate">
                {resolvedTitle}
              </span>
            </div>
            <div className="text-[11px] text-[var(--nb-muted)] truncate mt-0.5">
              {resolvedSubtitle}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound("blip");
              setPlaying((p) => !p);
            }}
            aria-label={playing ? (isVi ? "Tạm dừng" : "Pause") : isVi ? "Chạy" : "Play"}
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-bg)] cursor-pointer"
          >
            <PlayPauseGlyph playing={playing} />
            <span>{playing ? (isVi ? "Dừng" : "Pause") : isVi ? "Chạy" : "Play"}</span>
          </button>
        </div>

        {interactiveSwitcher && (
          <div className="flex flex-col gap-1.5 pt-1.5 border-t border-[var(--nb-border)]/30">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
              {SCENE_ORDER.map((item) => {
                const active = scene === item;
                const sMeta = SCENE_META[item];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleSceneSelect(item)}
                    aria-pressed={active}
                    className={cn(
                      "px-1.5 py-1 text-[10px] leading-tight font-bold uppercase border cursor-pointer truncate text-center",
                      active
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-border)]"
                        : "bg-[var(--nb-bg)] border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                    )}
                  >
                    {isVi ? sMeta.titleVi : sMeta.titleEn}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="nb-font-mono text-[9px] uppercase text-[var(--nb-muted)]">
                {isVi
                  ? `${SCENE_ORDER.indexOf(scene) + 1}/${SCENE_ORDER.length} · Độ phân giải`
                  : `${SCENE_ORDER.indexOf(scene) + 1}/${SCENE_ORDER.length} · Resolution`}
              </span>
              <div className="flex gap-1">
                {BIT_DEPTH_ORDER.map((bd) => {
                  const active = bitDepth === bd;
                  return (
                    <button
                      key={bd}
                      type="button"
                      onClick={() => {
                        playSound("blip");
                        if (controlledBitDepth === undefined) {
                          setInternalBitDepth(bd);
                        }
                      }}
                      aria-pressed={active}
                      className={cn(
                        "px-1.5 py-0.5 nb-font-mono text-[10px] font-bold border cursor-pointer",
                        active
                          ? "bg-[var(--nb-fg)] text-[var(--nb-surface)] border-[var(--nb-fg)]"
                          : "bg-[var(--nb-bg)] border-[var(--nb-border)]/40 hover:border-[var(--nb-border)]",
                      )}
                    >
                      {bd}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
