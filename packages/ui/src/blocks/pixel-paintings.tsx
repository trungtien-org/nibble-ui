/**
 * @registry
 * name="pixel-painting"
 * type="block"
 * title="Pixel Painting"
 * description="Museum-framed animated pixel art paintings (solar cosmos, lunar phase, saturn & rings, world tree, sky island, eclipse citadel, sunlit ruins, hex wave orb, sun & moon sea, long way home, sunlit forest glade, spring sky well, golden blade sanctum, moebius lighthouse isle, wisteria courtyard, crimson maple eaves, sunlit sky ruins, crescent starlit sky, moebius canyon orrery, midnight ramen alley, moonlit oak cottage, moonlit bench, saturn over cumulus, emerald pond cat, celestial tarot, prism rose cathedral) rendered with Bayer 4x4 dithering, 2-layer static cache, and 3D lighting."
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
  | "moebius-isometric-isle"
  | "wisteria-courtyard"
  | "crimson-eaves-sunset"
  | "ancient-sky-ruins"
  | "crescent-cloud-sea"
  | "moebius-canyon-orrery"
  | "rainy-neon-ramen"
  | "hilltop-oak-cottage"
  | "lunar-bench-astronaut"
  | "saturn-over-cumulus"
  | "emerald-pond-cat"
  | "tarot-sun-moon"
  | "cathedral-stained-glass";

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
  "wisteria-courtyard",
  "crimson-eaves-sunset",
  "ancient-sky-ruins",
  "crescent-cloud-sea",
  "moebius-canyon-orrery",
  "rainy-neon-ramen",
  "hilltop-oak-cottage",
  "lunar-bench-astronaut",
  "saturn-over-cumulus",
  "emerald-pond-cat",
  "tarot-sun-moon",
  "cathedral-stained-glass",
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
  "wisteria-courtyard": {
    titleEn: "Wisteria Courtyard",
    titleVi: "Hành Lang Tử Đằng",
    subtitleEn: "Upward eaves · Cobalt sky, swaying wisteria & sunlit lattice",
    subtitleVi: "Mái ngói cổ · Trời xanh coban, hoa tử đằng rũ & nắng sớm",
    plateNo: "NO. 15",
  },
  "crimson-eaves-sunset": {
    titleEn: "Crimson Maple Eaves",
    titleVi: "Mái Cổ Lá Đỏ Hoàng Hôn",
    subtitleEn: "Golden sunset · Backlit maple canopy, temple eaves & falling leaves",
    subtitleVi: "Hoàng hôn vàng rực · Lá phong đỏ ngược sáng & đèn đá cổ",
    plateNo: "NO. 16",
  },
  "ancient-sky-ruins": {
    titleEn: "Sunlit Sky Ruins",
    titleVi: "Cột Đá Cổ Đón Nắng",
    subtitleEn: "Morning ruins · Vine-draped columns, blue wildflowers & travelers",
    subtitleVi: "Cột đá cổ phủ dây leo · Đồi hoa xanh biếc & ánh bình minh",
    plateNo: "NO. 17",
  },
  "crescent-cloud-sea": {
    titleEn: "Crescent Starlit Sky",
    titleVi: "Trăng Khuyết Biển Mây",
    subtitleEn: "Abyssal night · Swirling silver clouds, crescent moon & meteors",
    subtitleVi: "Trời đêm đầy sao · Mây bạc xoáy, trăng khuyết & sao băng",
    plateNo: "NO. 18",
  },
  "moebius-canyon-orrery": {
    titleEn: "Moebius Canyon Orrery",
    titleVi: "Đài Thiên Văn Hẻm Núi",
    subtitleEn: "Ligne claire canyon · Turquoise chasm, stone bridge & rotating brass orrery",
    subtitleVi: "Hẻm núi đá đỏ · Cầu vòm, trạm gác & vòng thiên cầu đồng xoay",
    plateNo: "NO. 19",
  },
  "rainy-neon-ramen": {
    titleEn: "Midnight Ramen Alley",
    titleVi: "Hẻm Mì Đêm Mưa",
    subtitleEn: "Cozy rain alley · Swaying lanterns, steam, neon ripples & splash rain",
    subtitleVi: "Hẻm Tokyo đêm mưa · Đèn lồng đỏ, khói mì & bóng neon gợn sóng",
    plateNo: "NO. 20",
  },
  "hilltop-oak-cottage": {
    titleEn: "Moonlit Oak Cottage",
    titleVi: "Nhà Nhỏ Dưới Cây Sồi",
    subtitleEn: "Fairytale hilltop · Golden oak canopy, warm cottage, boat & rippling pond",
    subtitleVi: "Đồi cổ tích đêm trăng · Cây sồi ánh vàng, nhà đá ấm & hồ phản chiếu",
    plateNo: "NO. 21",
  },
  "lunar-bench-astronaut": {
    titleEn: "Moonlit Bench",
    titleVi: "Ghế Đá Mặt Trăng",
    subtitleEn: "Lunar solitude · Ice-blue limb glow, hazy streetlamp & drifting dust",
    subtitleVi: "Đêm tĩnh trên mặt trăng · Cột đèn cô độc, phi hành gia & bụi sáng",
    plateNo: "NO. 22",
  },
  "saturn-over-cumulus": {
    titleEn: "Saturn Over Cumulus",
    titleVi: "Sao Thổ Trên Biển Mây",
    subtitleEn: "Deep cosmos · Ice-blue ringed Saturn above moon-rimmed thunderheads",
    subtitleVi: "Trời đêm sâu thẳm · Sao Thổ xanh băng trên biển mây viền ánh trăng",
    plateNo: "NO. 23",
  },
  "emerald-pond-cat": {
    titleEn: "Emerald Pond Cat",
    titleVi: "Mèo Đen Trên Mặt Nước Ngọc",
    subtitleEn: "Painterly night pond · Glowing emerald eyes, arched tail & golden ripples",
    subtitleVi: "Hồ đêm xanh ngọc · Mèo đen mắt lục bước chạm mặt nước gợn sóng",
    plateNo: "NO. 24",
  },
  "tarot-sun-moon": {
    titleEn: "Celestial Tarot",
    titleVi: "Nhật Nguyệt Tarot",
    subtitleEn: "Woodcut engraving · 16 wavy solar rays, crescent profile & swirling clouds",
    subtitleVi: "Khắc gỗ Tarot cổ điển · Mặt trời 16 tia lửa, trăng khuyết & mây xoắn",
    plateNo: "NO. 25",
  },
  "cathedral-stained-glass": {
    titleEn: "Prism Rose Cathedral",
    titleVi: "Kính Màu Thánh Đường",
    subtitleEn: "Gothic stained glass · Golden rose window, glass lilies & prism light beams",
    subtitleVi: "Vòm kính màu Gothic · Hoa hồng vàng kim, hoa thủy tinh & tia cầu vồng",
    plateNo: "NO. 26",
  },
};

/* -------------------------------------------------------------------------- */
/* Bounded 2-Layer Static Base Cache (60fps smooth animated playback)         */
/* -------------------------------------------------------------------------- */

const MAX_BASE_CACHE = 32;
const STATIC_BASE_CACHE = new Map<string, Uint8ClampedArray>();

function getStaticBase(
  scene: PixelPaintingScene,
  w: number,
  h: number,
  bakeFn: (base: Uint8ClampedArray) => void,
): Uint8ClampedArray {
  const key = `${scene}:${w}x${h}`;
  const cached = STATIC_BASE_CACHE.get(key);
  if (cached) {
    // Refresh insertion order for lightweight LRU eviction
    STATIC_BASE_CACHE.delete(key);
    STATIC_BASE_CACHE.set(key, cached);
    return cached;
  }
  const base = new Uint8ClampedArray(w * h * 4);
  bakeFn(base);
  if (STATIC_BASE_CACHE.size >= MAX_BASE_CACHE) {
    const oldestKey = STATIC_BASE_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      STATIC_BASE_CACHE.delete(oldestKey);
    }
  }
  STATIC_BASE_CACHE.set(key, base);
  return base;
}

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
  const n = pts.length;
  if (n < 3) return;
  let minY = h;
  let maxY = -1;
  for (let i = 0; i < n; i++) {
    const py = pts[i][1];
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(h - 1, Math.ceil(maxY));
  const xs: number[] = [];
  for (let y = y0; y <= y1; y++) {
    const sy = y + 0.5;
    xs.length = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const yi = pts[i][1];
      const yj = pts[j][1];
      if (yi > sy !== yj > sy) {
        const xi = pts[i][0];
        const xj = pts[j][0];
        xs.push(xi + ((sy - yi) * (xj - xi)) / (yj - yi));
      }
    }
    const len = xs.length;
    if (len < 2) continue;
    if (len === 2) {
      if (xs[0] > xs[1]) {
        const tmp = xs[0];
        xs[0] = xs[1];
        xs[1] = tmp;
      }
    } else {
      xs.sort((a, b) => a - b);
    }
    for (let k = 0; k + 1 < len; k += 2) {
      const xStart = Math.max(0, Math.ceil(xs[k] - 0.5));
      const xEnd = Math.min(w - 1, Math.floor(xs[k + 1] - 0.5));
      for (let x = xStart; x <= xEnd; x++) {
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
/* Masterwork Organic Art Helpers (Terrarium-grade craft)                     */
/* -------------------------------------------------------------------------- */

function drawWildflowerBlossom(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  size: number,
  petalCol: RGB,
  petalHi: RGB,
  centerCol: RGB,
  shadowCol: RGB,
  withStem = false,
): void {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const s = Math.max(1, size);
  // Subtle contact shadow + dark green leaf base
  blendPixel(data, w, h, ix + 1, iy + Math.round(s * 0.9), shadowCol, 0.55);
  blendPixel(data, w, h, ix - 1, iy + Math.round(s * 0.9), shadowCol, 0.48);
  if (withStem && s >= 1.5) {
    drawLineRgb(data, w, h, ix, iy + 1, ix, iy + Math.round(s * 2.6), shadowCol, 0.72, 1);
    setPixel(data, w, h, ix - 1, iy + Math.round(s * 1.9), shadowCol);
    setPixel(data, w, h, ix + 1, iy + Math.round(s * 2.2), shadowCol);
  }
  if (s < 1.6) {
    setPixel(data, w, h, ix, iy, petalCol);
    setPixel(data, w, h, ix, iy - 1, petalHi);
    if (s >= 1.2) setPixel(data, w, h, ix + 1, iy, centerCol);
    return;
  }
  const r = Math.max(1, Math.round(s));
  // 4-5 petal cross + diagonal crown
  setPixel(data, w, h, ix - r, iy, petalCol);
  setPixel(data, w, h, ix + r, iy, petalCol);
  setPixel(data, w, h, ix, iy - r, petalHi);
  setPixel(data, w, h, ix, iy + r, petalCol);
  if (s >= 2.0) {
    blendPixel(data, w, h, ix - r + 1, iy - r + 1, petalHi, 0.9);
    blendPixel(data, w, h, ix + r - 1, iy - r + 1, petalHi, 0.85);
    blendPixel(data, w, h, ix - r + 1, iy + r - 1, petalCol, 0.88);
    blendPixel(data, w, h, ix + r - 1, iy + r - 1, petalCol, 0.82);
  }
  setPixel(data, w, h, ix, iy, centerCol);
}

function drawPainterlyFoliage(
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
  lobeCount = 14,
  rimColor?: RGB,
): void {
  // Overlapping feathered leafy sub-clumps (NO smooth oval stickers!)
  const maxIdx = ramp.length - 1;
  // Pass 1: dark recessed AO crown body
  for (let i = 0; i < lobeCount; i++) {
    const a = hash2(i, 3, seed) * Math.PI * 2;
    const dist = Math.sqrt(hash2(i, 7, seed + 13)) * 0.78;
    const lx = cx + Math.cos(a) * rx * dist;
    const ly = cy + Math.sin(a) * ry * dist;
    const lr = (0.34 + hash2(i, 11, seed + 29) * 0.36) * Math.min(rx, ry);
    const lry = lr * (0.68 + hash2(i, 17, seed + 37) * 0.34);
    const dirBias = ((lx - cx) / Math.max(1, rx)) * lightX + ((ly - cy) / Math.max(1, ry)) * lightY;
    const x0 = Math.max(0, Math.floor(lx - lr - 2));
    const x1 = Math.min(w - 1, Math.ceil(lx + lr + 2));
    const y0 = Math.max(0, Math.floor(ly - lry - 2));
    const y1 = Math.min(h - 1, Math.ceil(ly + lry + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - lx) / Math.max(1, lr);
        const dy = (y - ly) / Math.max(1, lry);
        const d2 = dx * dx + dy * dy;
        const leafBreak = (fbm(x * 0.24, y * 0.24, seed + i * 7) - 0.5) * 0.65;
        if (d2 + leafBreak > 0.92) continue;
        // Stipple tiny individual leaf flecks along perimeter
        const edge = d2 + leafBreak > 0.58;
        if (edge && hash2(x, y, seed + 53) > 0.68) continue;
        const localLit = clamp01(0.28 + dirBias * 0.36 + (dx * lightX + dy * lightY) * 0.30 + (1 - Math.min(1, d2)) * 0.26 + (hash2(x >> 1, y >> 1, seed + 71) - 0.5) * 0.16);
        let col = samplePaletteDither(ramp, localLit, x, y);
        if (rimColor && edge && (dx * lightX + dy * lightY) > 0.25 && localLit > 0.52) {
          col = mixRgb(col, rimColor, 0.55);
        }
        setPixel(data, w, h, x, y, col);
      }
    }
  }
  // Pass 2: crisp sunlit leaf tip specks crowning lit side
  const tipCount = Math.max(12, Math.round((rx + ry) * 0.85));
  for (let i = 0; i < tipCount; i++) {
    const u = (hash2(i, 19, seed + 101) - 0.5) * 1.85;
    const v = (hash2(i, 23, seed + 107) - 0.5) * 1.65;
    if (u * u + v * v > 1.0) continue;
    const bias = u * lightX + v * lightY;
    if (bias < -0.1) continue;
    const px = Math.round(cx + u * rx);
    const py = Math.round(cy + v * ry);
    const tipCol = rimColor && bias > 0.38 ? rimColor : ramp[Math.min(maxIdx, maxIdx - (bias > 0.22 ? 0 : 1))];
    setPixel(data, w, h, px, py, tipCol);
    if (bias > 0.25) blendPixel(data, w, h, px + 1, py, tipCol, 0.65);
  }
}

function drawFernFrond(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  bx: number,
  by: number,
  length: number,
  angle: number,
  curve: number,
  darkCol: RGB,
  midCol: RGB,
  hiCol: RGB,
  scale: number,
): void {
  const steps = Math.max(8, Math.ceil(length / (2.0 * scale)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = angle + t * t * curve;
    const px = bx + Math.cos(a) * t * length;
    const py = by + Math.sin(a) * t * length;
    const col = t > 0.6 ? hiCol : t > 0.25 ? midCol : darkCol;
    setPixel(data, w, h, px, py, darkCol);
    if (i > 1 && i < steps) {
      const span = Math.sin(t * Math.PI) * length * 0.22;
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      drawLineRgb(data, w, h, px, py, px + nx * span - Math.cos(a) * 1.2 * scale, py + ny * span - Math.sin(a) * 1.2 * scale, col, 0.92, 1);
      drawLineRgb(data, w, h, px, py, px - nx * span - Math.cos(a) * 1.2 * scale, py - ny * span - Math.sin(a) * 1.2 * scale, i > steps * 0.45 ? hiCol : col, 0.88, 1);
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

function bakeMonochromeRainBridge(w: number, h: number, data: Uint8ClampedArray): void {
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
          if (ny < 0.40 && nClump > 0.54 && nFine > 0.50) {
            tVal = clamp01(tVal + (nClump - 0.54) * 1.6);
          }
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
        const streamLeft = 0.15 - depth * 0.18 + Math.sin(depth * 4.8) * 0.022 + bankWobbleL;
        const streamRight = 0.42 + depth * 0.16 + Math.cos(depth * 3.8) * 0.028 + bankWobbleR;

        if (nx >= streamLeft && nx <= streamRight) {
          // Baked base dark reflective stream (animated foam ripples overlay dynamically)
          const refl = Math.exp(-Math.pow((nx - 0.28) * 6.2, 2)) * 0.16 * (1 - depth * 0.42);
          const wVal = 0.11 + refl + (fbm(nx * 22, ny * 36, 149) - 0.5) * 0.12;
          rgb = samplePaletteDither(NOIR_RAMP, clamp01(wVal), x, y);
        } else if (nx < streamLeft) {
          const nRock = fbm(nx * 26, ny * 22, 173);
          const nFine = fbm(nx * 52, ny * 44, 179);
          const ridge = Math.sin(ny * 24 + nRock * 4.2) * 0.10;
          const bVal = clamp01(0.46 + (1 - depth) * 0.18 + (nRock - 0.5) * 0.52 + (nFine - 0.5) * 0.28 + ridge);
          rgb = samplePaletteDither(NOIR_RAMP, bVal, x, y);
        } else {
          const wallEdgeY = 0.715 + (nx - 0.55) * 0.08 + (fbm(nx * 16, ny * 8, 181) - 0.5) * 0.065;
          const nRock = fbm(nx * 28, ny * 24, 193);
          const nFine = fbm(nx * 56, ny * 48, 199);
          const bankShade = smoothstep(streamRight, streamRight + 0.11, nx);
          if (ny < wallEdgeY && nx > 0.54) {
            const lip = ny < 0.605 ? 0.28 : 0;
            const crag = (nRock - 0.5) * 0.46 + (nFine - 0.5) * 0.24;
            const cVal = clamp01(0.14 + lip + crag);
            rgb = samplePaletteDither(NOIR_RAMP, cVal, x, y);
          } else {
            const snowDrift = clamp01(0.32 + bankShade * 0.40 + (nRock - 0.48) * 0.56 + (nFine - 0.5) * 0.24);
            let rVal = snowDrift;
            if (ny > 0.85 && nRock < 0.46) rVal *= 0.45;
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

  // 3. Irregular organic snow-capped river boulders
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
  }

  // 4. Support Piers underneath the arched bridge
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
  }

  // 5. Hero Japanese Arched Wooden Bridge + Right Boardwalk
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

  // 6. Lone Traveler silhouette & umbrella (static core; scarf animates dynamically)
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
  blendPixel(data, w, h, figX - 1 * scale, headY - 2 * scale, [186, 188, 190], 0.8);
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
}

function renderMonochromeRainBridge(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("monochrome-rain-bridge", w, h, (buf) => bakeMonochromeRainBridge(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 1: Animated crisp horizontal stream foam streaks (no fbm!)
  const streakCount = Math.round(38 * scale);
  for (let i = 0; i < streakCount; i++) {
    const depth = (hash2(i, 5, 911) + timeSec * (0.14 + (i % 4) * 0.03)) % 1;
    const y = Math.floor(h * (0.58 + depth * 0.41));
    const streamLeft = 0.16 - depth * 0.12 + Math.sin(depth * 4.8) * 0.022;
    const streamRight = 0.40 + depth * 0.12 + Math.cos(depth * 3.8) * 0.028;
    const nx = streamLeft + hash2(i, 11, 919) * Math.max(0.06, streamRight - streamLeft);
    const sx = Math.floor(nx * w);
    const len = Math.max(2, Math.round((4 + depth * 12) * scale * (0.6 + hash2(i, 3, 929) * 0.7)));
    const alpha = Math.sin(depth * Math.PI) * 0.56;
    drawLineRgb(data, w, h, sx, y, sx + len, y, [228, 228, 224], alpha, 1);
  }

  // Dynamic 2: Water foam riffles hugging boulder bases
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
    const foamW = rxs * 1.15;
    for (let dx = -Math.floor(foamW); dx <= Math.floor(foamW); dx++) {
      if (Math.sin(dx * 0.5 + timeSec * 3.0 + seed) > 0.15) {
        blendPixel(data, w, h, cx + dx, cy + rys * 0.72, [234, 234, 230], 0.58);
      }
    }
  }

  // Dynamic 3: Shimmering wave-distorted bridge arch, pier & umbrella reflections in stream
  const pierXs = [0.125, 0.428];
  const botY = Math.round(h * 0.80);
  for (const pxNorm of pierXs) {
    const px = Math.round(pxNorm * w);
    const pw = Math.max(4, Math.round(8 * scale));
    for (let y = botY; y < Math.min(h, botY + Math.round(24 * scale)); y++) {
      const sway = Math.round(Math.sin(y * 0.55 + timeSec * 2.2) * 1.8 * scale);
      for (let dx = -pw + 1; dx <= pw - 1; dx++) {
        blendPixel(data, w, h, px + dx + sway, y, [8, 9, 11], 0.34);
      }
    }
  }
  // Subtle monochrome umbrella & arch reflection shimmering beneath bridge center
  const refCx = w * 0.282;
  for (let y = Math.round(h * 0.62); y < Math.round(h * 0.84); y += 2) {
    const depth = (y - h * 0.62) / (h * 0.22);
    const sway = Math.sin(y * 0.42 + timeSec * 2.6) * (2.2 + depth * 2.5) * scale;
    const hw = (5 + Math.sin(depth * Math.PI) * 9) * scale;
    drawLineRgb(data, w, h, refCx + sway - hw, y, refCx + sway + hw, y, [14, 15, 18], (1 - depth * 0.6) * 0.24, 1);
  }
  // Subtle sky reflection glints rippling in stream center
  for (let i = 0; i < 10; i++) {
    const ry = Math.round(h * (0.64 + (i * 0.033)));
    const sway = Math.sin(timeSec * 2.0 + i * 1.4) * 5 * scale;
    const rLen = (4 + (i % 3) * 3) * scale;
    drawLineRgb(data, w, h, refCx - rLen + sway, ry, refCx + rLen + sway, ry, [216, 218, 214], 0.22, 1);
  }

  // Dynamic 4: Smoothly fluttering traveler scarf with multi-segment ripple
  const figX = Math.round(w * 0.282);
  const figBaseY = Math.round(bridgeDeckY(0.282) * h) - 1;
  const figH = Math.max(12, Math.round(24 * scale));
  const scarfLen = Math.round(9.5 * scale);
  for (let k = 1; k <= scarfLen; k++) {
    const t = k / scarfLen;
    const wy = Math.round(Math.sin(timeSec * 4.2 - k * 0.48) * (0.6 + t * 1.4) * scale);
    const sx = figX - k - 1;
    const sy = figBaseY - Math.round(figH * 0.78) + wy;
    setPixel(data, w, h, sx, sy, k < 4 ? [232, 232, 228] : k < 7 ? [184, 186, 190] : [132, 134, 140]);
    if (k < 6) blendPixel(data, w, h, sx, sy + 1, [168, 170, 174], 0.55);
  }

  // Dynamic 5: Animated Falling Snow & Rain (two parallax layers)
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
  [8, 18, 14],
  [16, 36, 24],
  [30, 62, 32],
  [54, 96, 40],
  [96, 138, 52],
  [152, 184, 78],
  [208, 224, 126],
  [248, 250, 198],
];

const GLADE_BARK_RAMP: readonly RGB[] = [
  [10, 10, 10],
  [22, 19, 17],
  [38, 33, 28],
  [60, 52, 40],
  [86, 76, 56],
  [118, 108, 76],
];

const GLADE_MEADOW_RAMP: readonly RGB[] = [
  [12, 24, 16],
  [24, 46, 26],
  [44, 74, 34],
  [76, 112, 44],
  [122, 156, 62],
  [178, 200, 96],
  [230, 236, 156],
  [252, 252, 220],
];

function drawGnarledTrunk(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  topY: number,
  botY: number,
  halfW: number,
  lean: number,
  lightRight: number,
  seed: number,
  hazeMix = 0,
  mossy = true,
): void {
  const y0 = Math.max(0, Math.floor(topY));
  const y1 = Math.min(h - 1, Math.ceil(botY));
  const span = Math.max(1, botY - topY);
  const hazeCol: RGB = [132, 162, 118];
  for (let y = y0; y <= y1; y++) {
    const t = (y - topY) / span;
    const centerX = cx + Math.sin(t * 2.8 + seed) * halfW * 0.16 + t * lean;
    // Flared organic buttress roots sweeping outward at ground contact
    const rootT = Math.max(0, (t - 0.72) / 0.28);
    const curW = halfW * (0.94 + rootT * rootT * 1.15);
    const x0 = Math.max(0, Math.floor(centerX - curW - 2));
    const x1 = Math.min(w - 1, Math.ceil(centerX + curW + 2));
    for (let x = x0; x <= x1; x++) {
      const f = (x - centerX) / Math.max(1, curW);
      if (Math.abs(f) > 1.0) continue;
      // Subtle buttress root splits near base
      if (rootT > 0.35 && Math.abs(Math.sin(f * Math.PI * 2.5 + seed)) < 0.12 && rootT > 0.65) continue;
      const groove = Math.sin(f * Math.PI * 4.5 + fbm(x * 0.09, y * 0.04, seed) * 3.2) * 0.09;
      const bark = (fbm(x * 0.18, y * 0.06, seed + 13) - 0.5) * 0.34;
      const rim = Math.max(0, f * lightRight - 0.56) * 1.45;
      const shade = clamp01(0.24 + f * lightRight * 0.26 + groove + bark + rim);
      let col = samplePaletteDither(GLADE_BARK_RAMP, shade, x, y);
      // Organic clinging velvet moss patches along lower trunk & sunlit edge
      if (mossy && (t > 0.62 || f * lightRight > 0.45)) {
        const mn = fbm(x * 0.22, y * 0.18, seed + 41);
        if (mn > (t > 0.78 ? 0.46 : 0.60)) {
          col = samplePaletteDither(GLADE_MEADOW_RAMP, clamp01(0.28 + rim * 0.55 + (mn - 0.5) * 0.4), x, y);
        }
      }
      if (hazeMix > 0) col = mixRgb(col, hazeCol, hazeMix);
      setPixel(data, w, h, x, y, col);
    }
  }
}

function bakeSunlitElfGlade(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const horizonBaseY = h * 0.58;

  // 1. Atmospheric misty woodland clearing + dappled mossy forest floor
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const groundWave =
        horizonBaseY +
        (fbm(nx * 4.5, 1.3, 17) - 0.5) * h * 0.055 +
        Math.sin(nx * Math.PI * 1.5 - 0.3) * h * 0.022;

      if (y < groundWave) {
        const sunOpening = Math.exp(-Math.pow((nx - 0.76) * 2.2, 2) - Math.pow((ny - 0.12) * 2.5, 2));
        const haze = Math.exp(-Math.pow((nx - 0.54) * 1.8, 2) - Math.pow((ny - 0.46) * 2.8, 2));
        const tex = fbm(nx * 16, ny * 14, 23);
        const bgVal = clamp01(0.14 + haze * 0.34 + sunOpening * 0.64 + (tex - 0.5) * 0.22);
        const rgb = samplePaletteDither(GLADE_CANOPY_RAMP, bgVal, x, y);
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      } else {
        const depth = (y - groundWave) / Math.max(1, h - groundWave);
        const dapple = fbm(nx * 14, depth * 12, 59);
        const spotMain = Math.exp(-Math.pow((nx - 0.50) * 2.8, 2) - Math.pow((depth - 0.46) * 2.6, 2));
        const spotFore = Math.exp(-Math.pow((nx - 0.54) * 2.8, 2) - Math.pow((depth - 0.88) * 3.0, 2));
        const spotLeft = Math.exp(-Math.pow((nx - 0.26) * 4.2, 2) - Math.pow((depth - 0.78) * 3.6, 2)) * 0.45;
        const grassTex = fbm(nx * 30, depth * 24, 43);
        const rimMist = Math.exp(-depth * 7.0) * 0.22;
        const dappleMask = smoothstep(0.46, 0.72, dapple) * 0.24;
        const mVal = clamp01(
          0.12 + rimMist + spotMain * 0.66 + spotFore * 0.44 + spotLeft + dappleMask +
          (grassTex - 0.5) * 0.26 - Math.abs(nx - 0.50) * 0.30,
        );
        const rgb = samplePaletteDither(GLADE_MEADOW_RAMP, mVal, x, y);
        data[p] = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
      }
    }
  }

  // 2. Distant hazy ancient woodland trunks with organically connected limbs
  drawGnarledTrunk(data, w, h, w * 0.23, 0, h * 0.61, 6.5 * scale, -3 * scale, 1.0, 101, 0.42, false);
  drawGnarledTrunk(data, w, h, w * 0.31, 0, h * 0.59, 4.5 * scale, 2 * scale, 1.0, 113, 0.52, false);
  drawGnarledTrunk(data, w, h, w * 0.40, 0, h * 0.62, 10 * scale, -4 * scale, 1.0, 127, 0.28, true);
  drawGnarledTrunk(data, w, h, w * 0.66, 0, h * 0.60, 5.5 * scale, 3 * scale, -0.7, 137, 0.48, false);
  drawGnarledTrunk(data, w, h, w * 0.78, 0, h * 0.62, 8.5 * scale, -2 * scale, -0.9, 149, 0.30, true);
  // Subtle spreading limbs anchored firmly inside distant trunks & hidden into canopy
  drawQuadraticTube(data, w, h, w * 0.40, h * 0.22, w * 0.44, h * 0.14, w * 0.49, h * 0.08, 2.8 * scale, 1.0 * scale, GLADE_BARK_RAMP, 0.6, -0.6);
  drawQuadraticTube(data, w, h, w * 0.78, h * 0.24, w * 0.73, h * 0.17, w * 0.68, h * 0.12, 2.4 * scale, 0.9 * scale, GLADE_BARK_RAMP, -0.6, -0.6);

  // Soft misty moss shadows at trunk bases
  for (const [tx, ty, rw] of [[0.23, 0.61, 22], [0.40, 0.62, 34], [0.78, 0.62, 28]]) {
    fillEllipseRgb(data, w, h, tx * w, ty * h + 1, rw * scale, 5.0 * scale, [18, 36, 22], 0.48);
  }

  // 3. Painterly overhanging multi-layered canopy with sunlit backlit leaf rims
  drawPainterlyFoliage(data, w, h, w * 0.16, h * 0.10, w * 0.22, h * 0.16, GLADE_CANOPY_RAMP, 0.65, 0.45, 11, 20, [238, 246, 168]);
  drawPainterlyFoliage(data, w, h, w * 0.42, h * 0.06, w * 0.24, h * 0.12, GLADE_CANOPY_RAMP, 0.70, 0.50, 19, 18, [246, 250, 192]);
  drawPainterlyFoliage(data, w, h, w * 0.31, h * 0.18, w * 0.14, h * 0.09, GLADE_CANOPY_RAMP, 0.68, 0.52, 37, 15, [244, 248, 182]);
  drawPainterlyFoliage(data, w, h, w * 0.89, h * 0.14, w * 0.19, h * 0.18, GLADE_CANOPY_RAMP, -0.70, 0.45, 27, 20, [246, 250, 196]);
  drawPainterlyFoliage(data, w, h, w * 0.71, h * 0.22, w * 0.12, h * 0.09, GLADE_CANOPY_RAMP, -0.55, 0.50, 43, 14, [244, 248, 186]);

  // 4. Massive gnarled framing foreground ancient oaks with mossy roots
  drawGnarledTrunk(data, w, h, w * 0.025, 0, h * 0.92, 24 * scale, 5 * scale, 1.35, 173, 0, true);
  drawGnarledTrunk(data, w, h, w * 0.985, 0, h * 0.90, 18 * scale, -4 * scale, -1.25, 181, 0, true);
  // Foreground gnarled oak branch firmly emerging from left trunk and tucked under canopy
  drawQuadraticTube(data, w, h, w * 0.03, h * 0.13, w * 0.14, h * 0.11, w * 0.25, h * 0.08, 4.8 * scale, 1.6 * scale, GLADE_BARK_RAMP, 0.4, -0.7);
  drawPainterlyFoliage(data, w, h, w * 0.22, h * 0.08, w * 0.14, h * 0.08, GLADE_CANOPY_RAMP, 0.72, 0.55, 67, 15, [252, 252, 206]);

  // 5. Baked base volumetric golden God-Rays streaming from top-right
  for (let y = 0; y < Math.floor(h * 0.90); y++) {
    const ny = y / h;
    const fadeY = 1 - Math.max(0, (ny - 0.66) * 2.4);
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const rayCoord = nx + ny * 0.46;
      const r1 = Math.exp(-Math.pow((rayCoord - 0.80) * 16, 2));
      const r2 = Math.exp(-Math.pow((rayCoord - 0.91) * 19, 2)) * 0.82;
      const r3 = Math.exp(-Math.pow((rayCoord - 1.03) * 16, 2)) * 0.54;
      const r4 = Math.exp(-Math.pow((rayCoord - 0.71) * 22, 2)) * 0.38;
      const beam = (r1 + r2 + r3 + r4) * fadeY * 0.90;
      if (beam > 0.06 && beam > bayerAt(x, y) * 0.65) {
        const glow: RGB = beam > 0.55 ? [255, 252, 204] : [218, 236, 138];
        blendPixel(data, w, h, x, y, glow, clamp01(beam * 0.36));
      }
    }
  }

  // 6. Terrarium-grade wildflower meadow carpet (multi-petal blossoms + stems!)
  const flowerCount = Math.round((w * (h - horizonBaseY)) / 42);
  for (let i = 0; i < flowerCount; i++) {
    const fx = Math.floor(hash2(i, 5, 401) * w);
    const depth = Math.pow(hash2(i, 11, 409), 0.74);
    const fy = Math.floor(horizonBaseY + 5 + depth * (h - horizonBaseY - 7));
    const nx = fx / w;
    if (nx < 0.06 || nx > 0.95) continue;
    const sunlit =
      Math.exp(-Math.pow((nx - 0.50) * 2.7, 2) - Math.pow((depth - 0.46) * 2.4, 2)) > 0.24 ||
      Math.exp(-Math.pow((nx - 0.54) * 2.7, 2) - Math.pow((depth - 0.88) * 2.8, 2)) > 0.24;
    const pick = i % 8;
    let pCol: RGB;
    let pHi: RGB;
    let cCol: RGB = [255, 232, 128];
    const shCol: RGB = [28, 52, 28];
    if (pick === 0 || pick === 1) {
      pCol = sunlit ? [196, 186, 255] : [116, 108, 198];
      pHi = sunlit ? [242, 238, 255] : [156, 150, 228];
    } else if (pick === 2 || pick === 3) {
      pCol = sunlit ? [174, 146, 252] : [92, 74, 174];
      pHi = sunlit ? [228, 212, 255] : [138, 122, 214];
    } else if (pick === 4 || pick === 5) {
      pCol = sunlit ? [252, 250, 236] : [176, 186, 216];
      pHi = [255, 255, 248];
    } else if (pick === 6) {
      pCol = sunlit ? [255, 222, 104] : [184, 154, 62];
      pHi = [255, 248, 178];
      cCol = [224, 148, 42];
    } else {
      pCol = sunlit ? [144, 168, 255] : [76, 98, 192];
      pHi = sunlit ? [214, 228, 255] : [126, 148, 228];
    }
    const sz = depth > 0.72 && i % 2 === 0 ? 2.1 * scale * 0.78 : depth > 0.44 ? 1.45 : 1.0;
    drawWildflowerBlossom(data, w, h, fx, fy, sz, pCol, pHi, cCol, shCol, depth > 0.56 && i % 3 === 0);
  }

  // Tiny lush grass tufts scattered in sunlit meadow
  for (let i = 0; i < 95; i++) {
    const gx = (0.09 + hash2(i, 3, 457) * 0.82) * w;
    const depth = Math.pow(hash2(i, 7, 463), 0.75);
    const gy = horizonBaseY + 6 + depth * (h - horizonBaseY - 9);
    const gh = (3 + depth * 6) * scale;
    const tilt = (hash2(i, 13, 479) - 0.5) * 4 * scale;
    const gCol: RGB = depth > 0.55 && Math.abs(gx / w - 0.52) < 0.24 ? [156, 190, 74] : [58, 92, 42];
    drawLineRgb(data, w, h, gx, gy, gx + tilt, gy - gh, gCol, 0.78, 1);
    drawLineRgb(data, w, h, gx + 1.5 * scale, gy, gx + 1.5 * scale - tilt * 0.6, gy - gh * 0.8, [96, 134, 52], 0.7, 1);
  }

  // 7. Refined silver-haired elf mage (Frieren-inspired silhouette matching lunar17-1.jpg)
  const tx = Math.round(w * 0.50);
  const footY = Math.round(h * 0.79);
  const figH = Math.max(30, Math.round(58 * scale));
  const hipY = footY - Math.round(figH * 0.44);
  const waistY = footY - Math.round(figH * 0.59);
  const shldrY = footY - Math.round(figH * 0.77);
  const headY = footY - Math.round(figH * 0.89);

  // Soft diagonal grounded AO shadow stretching lower-left away from sunbeam
  fillEllipseRgb(data, w, h, tx - 3 * scale, footY + 1, 12 * scale, 2.6 * scale, [26, 46, 24], 0.52);
  fillEllipseRgb(data, w, h, tx, footY + 0.5, 6 * scale, 1.5 * scale, [18, 34, 18], 0.58);

  // Natural dark stockings + cuffed warm leather boots (slight contrapposto walk pose)
  drawLineRgb(data, w, h, tx - 2.0 * scale, hipY, tx - 1.6 * scale, footY - 4 * scale, [54, 52, 56], 1, Math.max(2, 2.5 * scale));
  drawLineRgb(data, w, h, tx + 1.6 * scale, hipY, tx + 3.0 * scale, footY - 4 * scale, [44, 42, 48], 1, Math.max(2, 2.5 * scale));
  // Boots with sunlit edge & folded cuff
  fillPolyRgb(data, w, h, [
    [tx - 3.4 * scale, footY - 7.5 * scale], [tx + 0.2 * scale, footY - 7.5 * scale],
    [tx + 0.4 * scale, footY], [tx - 3.0 * scale, footY],
  ], (x) => (x > tx - 1.2 * scale ? [142, 102, 62] : [98, 68, 42]));
  fillPolyRgb(data, w, h, [
    [tx + 0.8 * scale, footY - 7.5 * scale], [tx + 4.4 * scale, footY - 7.5 * scale],
    [tx + 5.2 * scale, footY], [tx + 1.6 * scale, footY],
  ], (x) => (x > tx + 2.8 * scale ? [132, 92, 54] : [88, 60, 38]));

  // Crimson wooden mage staff held gracefully behind waist (gold crescent + glowing ruby!)
  const staffX0 = tx - 22 * scale;
  const staffY0 = hipY + 8 * scale;
  const staffX1 = tx + 22 * scale;
  const staffY1 = hipY - 11 * scale;
  drawLineRgb(data, w, h, staffX0, staffY0, staffX1, staffY1, [142, 34, 30], 1, Math.max(1.5, 2.2 * scale));
  drawLineRgb(data, w, h, staffX0, staffY0 - 0.6, staffX1, staffY1 - 0.6, [218, 86, 68], 0.72, 1);
  // Small golden pommel cap at lower-left end
  fillEllipseRgb(data, w, h, staffX0, staffY0, 2.0 * scale, 2.0 * scale, [238, 198, 86]);

  // Flowing pleated white-and-gold travel skirt (catching golden light on right edge!)
  const skirtPts: readonly Pt2[] = [
    [tx - 4.0 * scale, waistY],
    [tx + 4.0 * scale, waistY],
    [tx + 11.4 * scale, hipY + 9 * scale],
    [tx + 4.5 * scale, hipY + 11 * scale],
    [tx - 2.5 * scale, hipY + 10.5 * scale],
    [tx - 8.2 * scale, hipY + 8.5 * scale],
  ];
  fillPolyRgb(data, w, h, skirtPts, (x, y) => {
    const fold = Math.sin((x - tx) * 0.78) * 0.5 + 0.5;
    if (y > hipY + 7.2 * scale) return x > tx ? [242, 206, 98] : [196, 158, 66];
    const baseCol = x > tx + 0.5 ? mixRgb([238, 234, 214], [255, 252, 240], fold) : mixRgb([186, 184, 174], [218, 214, 198], fold);
    return baseCol;
  });

  // Fitted torso bodice & gold belt sash
  const torsoPts: readonly Pt2[] = [
    [tx - 4.2 * scale, shldrY],
    [tx + 4.4 * scale, shldrY],
    [tx + 3.8 * scale, waistY + 1.5],
    [tx - 3.8 * scale, waistY + 1.5],
  ];
  fillPolyRgb(data, w, h, torsoPts, (x) => (x > tx ? [252, 248, 232] : [208, 202, 186]));
  drawLineRgb(data, w, h, tx - 3.8 * scale, waistY + 0.5, tx + 3.8 * scale, waistY + 0.5, [212, 172, 68], 1, Math.max(1, 1.4 * scale));

  // Double-layered flared shoulder capelet with gold trim & sunlit rim
  const capePts: readonly Pt2[] = [
    [tx - 5.2 * scale, shldrY - 0.5 * scale],
    [tx + 5.0 * scale, shldrY - 0.5 * scale],
    [tx + 10.6 * scale, shldrY + 10.5 * scale],
    [tx + 2.5 * scale, shldrY + 12.2 * scale],
    [tx - 5.5 * scale, shldrY + 11.4 * scale],
    [tx - 8.6 * scale, shldrY + 9.2 * scale],
  ];
  fillPolyRgb(data, w, h, capePts, (x, y) => {
    const fold = Math.sin((x - tx) * 0.65) * 0.5 + 0.5;
    if (y > shldrY + 9.2 * scale) return x > tx ? [246, 208, 98] : [202, 162, 66];
    return x > tx ? mixRgb([244, 240, 224], [255, 253, 242], fold) : mixRgb([196, 192, 182], [224, 220, 204], fold);
  });
  // Soft right arm cuff holding staff
  drawLineRgb(data, w, h, tx + 3.5 * scale, shldrY + 3 * scale, tx + 6.5 * scale, hipY - 3 * scale, [242, 236, 220], 1, Math.max(2, 2.8 * scale));
  fillEllipseRgb(data, w, h, tx + 6.6 * scale, hipY - 3 * scale, 1.5 * scale, 1.5 * scale, [244, 222, 208]);

  // Gold crescent finial & glowing faceted ruby gem atop staff!
  drawSoftGlow(data, w, h, staffX1 + 1.5 * scale, staffY1 - 1 * scale, 14 * scale, [255, 212, 102], 0.38);
  fillEllipseRgb(data, w, h, staffX1 + 1.5 * scale, staffY1 - 1 * scale, 4.8 * scale, 4.8 * scale, [238, 192, 74]);
  fillEllipseRgb(data, w, h, staffX1 + 0.5 * scale, staffY1 - 1.5 * scale, 3.2 * scale, 3.2 * scale, [64, 42, 24], 0.72);
  fillEllipseRgb(data, w, h, staffX1 + 1.5 * scale, staffY1 - 1 * scale, 2.5 * scale, 2.5 * scale, [234, 42, 48]);
  setPixel(data, w, h, staffX1 + 0.8 * scale, staffY1 - 2.0 * scale, [255, 224, 220]);

  // Graceful head silhouette in slight profile looking toward sunlit clearing
  fillEllipseRgb(data, w, h, tx + 1.2 * scale, headY + 0.5 * scale, 3.6 * scale, 4.0 * scale, [244, 228, 216]);
  // Delicate pointed elf ear catching light
  drawLineRgb(data, w, h, tx - 1.5 * scale, headY + 0.5 * scale, tx - 5.0 * scale, headY - 0.6 * scale, [242, 224, 212], 1, 1.2 * scale);
  // Sculpted silver hair cap with golden rim light on right side
  fillEllipseRgb(data, w, h, tx - 0.4 * scale, headY - 1.6 * scale, 4.5 * scale, 3.8 * scale, [226, 232, 242]);
  blendPixel(data, w, h, tx + 2.8 * scale, headY - 3.6 * scale, [255, 252, 234], 0.92);
  blendPixel(data, w, h, tx + 3.4 * scale, headY - 2.2 * scale, [255, 250, 226], 0.82);

  // 8. Soft lush foreground mossy bushes framing bottom corners (painterly!)
  drawPainterlyFoliage(data, w, h, w * 0.12, h * 0.91, w * 0.16, h * 0.13, GLADE_CANOPY_RAMP, 0.65, -0.55, 61, 16, [232, 242, 148]);
  drawPainterlyFoliage(data, w, h, w * 0.90, h * 0.90, w * 0.18, h * 0.16, GLADE_CANOPY_RAMP, -0.68, -0.55, 73, 18, [246, 248, 178]);
}

function drawButterflyShape(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  bfX: number,
  bfY: number,
  scale: number,
  flap: number,
  glowAlpha: number,
): void {
  drawSoftGlow(data, w, h, bfX, bfY - 2.5 * scale, 18 * scale, [232, 244, 255], glowAlpha);
  const fWingL: readonly Pt2[] = [
    [bfX - 0.5 * scale, bfY],
    [bfX - 8.5 * scale * flap, bfY - 4.2 * scale],
    [bfX - 11.8 * scale * flap, bfY - 12.8 * scale],
    [bfX - 5.2 * scale * flap, bfY - 11.2 * scale],
    [bfX - 1 * scale, bfY - 3 * scale],
  ];
  const fWingR: readonly Pt2[] = [
    [bfX + 0.5 * scale, bfY],
    [bfX + 7.8 * scale * flap, bfY - 3.2 * scale],
    [bfX + 10.6 * scale * flap, bfY - 11.2 * scale],
    [bfX + 4.8 * scale * flap, bfY - 9.6 * scale],
    [bfX + 1 * scale, bfY - 3 * scale],
  ];
  const hWingL: readonly Pt2[] = [
    [bfX - 0.5 * scale, bfY],
    [bfX - 6.6 * scale * flap, bfY + 1.2 * scale],
    [bfX - 5.0 * scale * flap, bfY + 5.2 * scale],
    [bfX - 1 * scale, bfY + 3 * scale],
  ];
  const hWingR: readonly Pt2[] = [
    [bfX + 0.5 * scale, bfY],
    [bfX + 6.2 * scale * flap, bfY + 1.6 * scale],
    [bfX + 4.6 * scale * flap, bfY + 5.0 * scale],
    [bfX + 1 * scale, bfY + 3 * scale],
  ];
  fillPolyRgb(data, w, h, hWingL, () => [214, 230, 250]);
  fillPolyRgb(data, w, h, hWingR, () => [202, 222, 246]);
  fillPolyRgb(data, w, h, fWingL, () => [252, 254, 255]);
  fillPolyRgb(data, w, h, fWingR, () => [236, 246, 255]);
  drawLineRgb(data, w, h, bfX, bfY + 4 * scale, bfX, bfY - 4 * scale, [136, 156, 188], 1, 1);
}

function renderSunlitElfGlade(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("sunlit-elf-glade", w, h, (buf) => bakeSunlitElfGlade(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 1: Gently breathing volumetric sunlit beams
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 0.92);
  const maxY = Math.floor(h * 0.80);
  const beamAlpha = pulse * 0.13;
  if (beamAlpha > 0.015) {
    for (let y = 0; y < maxY; y += 2) {
      const ny = y / h;
      const cxBeam = Math.floor((0.80 - ny * 0.46) * w);
      const halfW = Math.floor(w * 0.048);
      for (let x = Math.max(0, cxBeam - halfW); x <= Math.min(w - 1, cxBeam + halfW); x += 2) {
        const dist = Math.abs(x - cxBeam) / halfW;
        blendPixel(data, w, h, x, y, [255, 250, 206], (1 - dist * dist) * beamAlpha);
      }
    }
  }

  // Dynamic 2: Swaying silver hair twintails & fluttering crimson staff ribbon
  const tx = Math.round(w * 0.50);
  const footY = Math.round(h * 0.79);
  const figH = Math.max(30, Math.round(58 * scale));
  const hipY = footY - Math.round(figH * 0.44);
  const headY = footY - Math.round(figH * 0.89);
  const hairSway = Math.sin(timeSec * 1.9) * 2.2 * scale;
  const hairRamp: readonly RGB[] = [[162, 168, 184], [218, 224, 236], [250, 252, 255]];
  drawQuadraticTube(data, w, h, tx - 2.4 * scale, headY - 2 * scale, tx - 9.5 * scale, headY + 1 * scale + hairSway * 0.4, tx - 15.5 * scale, headY + 6.5 * scale + hairSway, 2.2 * scale, 0.5 * scale, hairRamp, 0.4, -0.7);
  drawQuadraticTube(data, w, h, tx - 1.4 * scale, headY + 1 * scale, tx - 7.5 * scale, headY + 8 * scale + hairSway * 0.3, tx - 13 * scale, headY + 13 * scale + hairSway * 0.8, 1.5 * scale, 0.4 * scale, hairRamp, 0.4, -0.7);
  drawQuadraticTube(data, w, h, tx + 1.8 * scale, headY + 0.5 * scale, tx + 9 * scale, headY + 3.5 * scale - hairSway * 0.3, tx + 14.5 * scale, headY + 0.5 * scale - hairSway * 0.6, 1.5 * scale, 0.4 * scale, hairRamp, 0.4, -0.7);

  const staffX1 = tx + 22 * scale;
  const staffY1 = hipY - 11 * scale;
  const ribSway = Math.sin(timeSec * 3.1) * 2.2 * scale;
  drawLineRgb(data, w, h, staffX1 + 1 * scale, staffY1 + 3.5 * scale, staffX1 - 2.5 * scale + ribSway, staffY1 + 9 * scale, [218, 48, 48], 0.92, 1);
  drawLineRgb(data, w, h, staffX1 - 2.5 * scale + ribSway, staffY1 + 9 * scale, staffX1 - 5.5 * scale + ribSway * 1.4, staffY1 + 12.5 * scale, [242, 92, 78], 0.85, 1);

  // Dynamic 3: Breathing staff ruby sparkle
  const gemPulse = 0.72 + 0.28 * Math.sin(timeSec * 2.8);
  drawSoftGlow(data, w, h, staffX1 + 1.5 * scale, staffY1 - 1 * scale, 10 * scale, [255, 214, 108], 0.20 * gemPulse);
  drawSparkleStar(data, w, h, staffX1 + 2.5 * scale, staffY1 - 4.5 * scale, Math.max(1, Math.round(2.8 * scale * gemPulse)), [255, 255, 234], [255, 212, 118]);

  // Dynamic 4: Swaying foreground woodland ferns framing left & right corners
  const fernSway = Math.sin(timeSec * 1.35) * 0.08;
  drawFernFrond(data, w, h, w * 0.04, h * 0.99, 32 * scale, -0.82 + fernSway, 0.28, [16, 36, 20], [44, 82, 34], [116, 156, 56], scale);
  drawFernFrond(data, w, h, w * 0.14, h * 1.00, 26 * scale, -1.08 + fernSway * 0.7, 0.22, [20, 42, 22], [58, 98, 40], [142, 178, 66], scale);
  drawFernFrond(data, w, h, w * 0.94, h * 0.99, 30 * scale, -2.25 - fernSway, -0.26, [18, 38, 22], [52, 88, 36], [164, 194, 82], scale);
  drawFernFrond(data, w, h, w * 0.84, h * 1.00, 24 * scale, -1.96 - fernSway * 0.7, -0.20, [22, 46, 24], [66, 106, 44], [186, 212, 98], scale);

  // Dynamic 5: Two graceful luminous white butterflies (hero foreground + smaller companion)
  const bfX1 = w * (0.31 + Math.sin(timeSec * 0.9) * 0.028);
  const bfY1 = h * (0.89 + Math.cos(timeSec * 1.4) * 0.016);
  const flap1 = 0.56 + 0.44 * Math.abs(Math.sin(timeSec * 5.8));
  drawButterflyShape(data, w, h, bfX1, bfY1, scale, flap1, 0.34);

  const bfX2 = w * (0.69 + Math.cos(timeSec * 0.75 + 1.2) * 0.036);
  const bfY2 = h * (0.64 + Math.sin(timeSec * 1.25 + 0.8) * 0.022);
  const flap2 = 0.50 + 0.50 * Math.abs(Math.sin(timeSec * 6.8 + 1.1));
  drawButterflyShape(data, w, h, bfX2, bfY2, scale * 0.54, flap2, 0.24);

  // Dynamic 6: 2-layer drifting golden & periwinkle pollen motes
  const moteCount = Math.round((w * h) / 1350);
  for (let i = 0; i < moteCount; i++) {
    const fast = i % 3 === 0;
    const mx = ((hash2(i, 3, 503) * w + Math.sin(timeSec * (fast ? 0.85 : 0.55) + i) * 11) % w + w) % w;
    const my = ((hash2(i, 11, 509) * h - timeSec * (fast ? 7.5 : 3.8 + (i % 3)) * scale) % h + h) % h;
    const tw = Math.sin(timeSec * 2.5 + i * 1.9);
    if (tw > 0.08) {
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

function bakeCourtyardSkyWell(w: number, h: number, data: Uint8ClampedArray): void {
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
        const c1 = fbm(nx * 5.2 + 0.08, ny * 8.5 + nx * 2.1, 61);
        const c2 = fbm(nx * 11 - 0.05, ny * 12, 79);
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

  // Scalloped kawara end-cap tiles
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

  for (let y = Math.floor(h * 0.72); y < h; y++) {
    for (let dx = -Math.round(5 * scale); dx <= Math.round(5 * scale); dx++) {
      setPixel(data, w, h, w * 0.365 + dx, y, dx > 1 ? [86, 62, 48] : [26, 20, 20]);
      setPixel(data, w, h, w * 0.635 + dx, y, dx < -1 ? [78, 56, 44] : [26, 20, 20]);
    }
  }
  drawLineRgb(data, w, h, w * 0.33, h * 0.77, w * 0.67, h * 0.77, [22, 16, 18], 1, Math.max(3, 5 * scale));

  const inSkyOrDoor = (x: number, y: number): boolean =>
    pointInPoly(x + 0.5, y + 0.5, octInner) || pointInPoly(x + 0.5, y + 0.5, doorPoly);

  drawQuadraticTube(data, w, h, w * 0.16, h * 0.25, w * 0.34, h * 0.30, w * 0.49, h * 0.20, 3.8 * scale, 0.9 * scale, WOOD_WELL_RAMP, -0.5, -0.7);
  drawQuadraticTube(data, w, h, w * 0.26, h * 0.28, w * 0.37, h * 0.43, w * 0.46, h * 0.48, 2.4 * scale, 0.8 * scale, WOOD_WELL_RAMP, -0.5, -0.7);
  drawQuadraticTube(data, w, h, w * 0.79, h * 0.57, w * 0.65, h * 0.47, w * 0.55, h * 0.53, 2.8 * scale, 0.8 * scale, WOOD_WELL_RAMP, 0.4, -0.6);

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
  drawQuadraticTube(data, w, h, w * 0.22, h * 0.27, w * 0.34, h * 0.33, w * 0.44, h * 0.27, 1.8 * scale, 0.6 * scale, WOOD_WELL_RAMP, -0.5, -0.7);
  drawQuadraticTube(data, w, h, w * 0.78, h * 0.54, w * 0.68, h * 0.50, w * 0.59, h * 0.56, 1.6 * scale, 0.6 * scale, WOOD_WELL_RAMP, 0.4, -0.6);

  drawAirySakuraCluster(data, w, h, w * 0.45, h * 0.87, w * 0.095, h * 0.09, 71, inSkyOrDoor);
  drawAirySakuraCluster(data, w, h, w * 0.56, h * 0.94, w * 0.088, h * 0.07, 79, inSkyOrDoor);

  const bushRamp: readonly RGB[] = [
    [14, 28, 16],
    [26, 54, 26],
    [52, 92, 38],
    [92, 138, 58],
  ];
  drawLeafCluster(data, w, h, w * 0.13, h * 0.93, w * 0.14, h * 0.11, bushRamp, 0.4, -0.5, 89, [255, 184, 210], 0.08);
  drawLeafCluster(data, w, h, w * 0.89, h * 0.93, w * 0.14, h * 0.11, bushRamp, -0.5, -0.5, 97, [255, 184, 210], 0.07);
}

function renderCourtyardSkyWell(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("courtyard-sky-well", w, h, (buf) => bakeCourtyardSkyWell(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 0: Gently drifting wispy white clouds across the cobalt sky well
  for (let i = 0; i < 4; i++) {
    const cx = ((w * (0.28 + i * 0.14) + timeSec * (4.5 + i * 1.2) * scale) % (w * 0.52)) + w * 0.24;
    const cy = h * (0.22 + i * 0.14);
    const halfW = (18 + (i % 2) * 12) * scale;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx++) {
      const f = 1 - Math.abs(dx) / halfW;
      const ipx = Math.round(cx + dx);
      const ipy = Math.round(cy + dx * -0.1);
      if (ipx >= 0 && ipx < w && ipy >= 0 && ipy < h) {
        const bp = (ipy * w + ipx) * 4;
        if (base[bp + 2] > base[bp] + 60 && base[bp + 2] > base[bp + 1] + 20) {
          blendPixel(data, w, h, ipx, ipy, [238, 248, 255], f * f * 0.28);
          blendPixel(data, w, h, ipx, ipy + 1, [224, 240, 255], f * f * 0.16);
        }
      }
    }
  }

  // Dynamic 1: Warm glowing swinging hanging lantern at lower-left octagon corner
  const lanPulse = 0.86 + Math.sin(timeSec * 2.4) * 0.14;
  const lanX = w * 0.22;
  const lanY = h * 0.58 + Math.sin(timeSec * 1.4) * 1.2 * scale;
  drawLineRgb(data, w, h, lanX, h * 0.49, lanX, lanY - 8 * scale, [26, 20, 20], 1, 1);
  drawSoftGlow(data, w, h, lanX, lanY, 28 * scale, [255, 184, 78], 0.36 * lanPulse);
  fillEllipseRgb(data, w, h, lanX, lanY, 7.5 * scale, 9.5 * scale, [255, 224, 138], 0.94);
  fillEllipseRgb(data, w, h, lanX, lanY, 4.2 * scale, 6.2 * scale, [255, 250, 214], 0.96);
  drawLineRgb(data, w, h, lanX - 8 * scale, lanY - 9 * scale, lanX + 8 * scale, lanY - 9 * scale, [26, 18, 16], 1, 2);
  drawLineRgb(data, w, h, lanX - 7 * scale, lanY + 9 * scale, lanX + 7 * scale, lanY + 9 * scale, [26, 18, 16], 1, 2);
  drawLineRgb(data, w, h, lanX - 6 * scale, lanY - 8 * scale, lanX - 6 * scale, lanY + 8 * scale, [38, 26, 22], 1, 1);
  drawLineRgb(data, w, h, lanX + 6 * scale, lanY - 8 * scale, lanX + 6 * scale, lanY + 8 * scale, [38, 26, 22], 1, 1);
  drawLineRgb(data, w, h, lanX, lanY + 10 * scale, lanX + Math.sin(timeSec * 2.1) * 1.5, lanY + 16 * scale, [196, 48, 42], 1, 1);

  // Dynamic 2: Drifting Rotating Sakura Petals floating across sky & dark timber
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

function bakeGoldenBladeSanctum(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const cx = w * 0.50;
  const guardY = h * 0.48;
  const pommelY = h * 0.30;
  const tipY = h * 0.93;

  // 1. Obsidian void with dramatic chiaroscuro golden atmospheric bloom & razor horizontal flare
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const dx = nx - 0.50;
      const adx = Math.abs(dx);

      const bDist = Math.hypot(dx * 2.2, (ny - 0.72) * 1.65);
      const bladeBloom = Math.exp(-bDist * bDist * 5.8) * 0.42;
      const hiltBloom = Math.exp(-(dx * dx * 16 + (ny - 0.48) * (ny - 0.48) * 28)) * 0.32;
      let val = bladeBloom + hiltBloom;

      if (ny > 0.42 && ny < 0.92) {
        const yFrac = (ny - 0.42) / 0.50;
        const maxSpan = 0.08 + Math.pow(yFrac, 0.85) * 0.34;
        if (adx < maxSpan) {
          const pleatPhase = adx * 26 - Math.pow(yFrac, 0.7) * 9.5 + Math.sin(ny * 8) * 0.4;
          const pleat = Math.pow(Math.max(0, Math.cos(pleatPhase)), 4);
          const litFromBelow = Math.exp(-adx * 7.5) * Math.pow(yFrac, 0.8) * 0.55;
          const fadeBottom = smoothstep(0.92, 0.72, ny);
          const edgeMask = smoothstep(maxSpan, maxSpan * 0.68, adx);
          const silkVal = (0.04 + pleat * 0.28 + litFromBelow) * fadeBottom * edgeMask;
          val = Math.max(val, clamp01(silkVal));
        }
      }

      const flareDy = Math.abs(ny - 0.48);
      if (flareDy < 0.028) {
        const hFalloff = Math.exp(-adx * 2.8);
        const vSharp = Math.exp(-Math.pow(flareDy * 185, 2));
        const vSoft = Math.exp(-Math.pow(flareDy * 56, 2)) * 0.34;
        val = clamp01(val + (vSharp + vSoft) * hFalloff * 0.92);
      }

      const rgb = samplePaletteDither(GOLD_BLADE_RAMP, clamp01(val), x, y);
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 2. Iconic Minimalist Armored Knight Silhouette
  const headCy = h * 0.23;
  const haloR = 30 * scale;
  drawSoftGlow(data, w, h, cx, headCy + 2 * scale, 46 * scale, [216, 152, 56], 0.18);
  for (let a = 0; a < Math.PI * 2; a += 0.015) {
    blendPixel(data, w, h, cx + Math.cos(a) * haloR, headCy + Math.sin(a) * haloR, [246, 206, 118], 0.48);
  }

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
  drawLineRgb(data, w, h, cx, h * 0.14, cx - 12 * scale, h * 0.24, [252, 222, 146], 0.90, 1);
  drawLineRgb(data, w, h, cx, h * 0.14, cx + 12 * scale, h * 0.24, [252, 222, 146], 0.90, 1);
  drawLineRgb(data, w, h, cx - 12 * scale, h * 0.24, cx - 38 * scale, h * 0.36, [238, 192, 102], 0.78, 1);
  drawLineRgb(data, w, h, cx + 12 * scale, h * 0.24, cx + 38 * scale, h * 0.36, [238, 192, 102], 0.78, 1);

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
  drawLineRgb(data, w, h, cx, h * 0.20, cx, h * 0.29, [255, 228, 158], 0.55, 1);
  drawLineRgb(data, w, h, cx - 4.5 * scale, h * 0.245, cx + 4.5 * scale, h * 0.245, [255, 232, 168], 0.65, 1);

  drawLineRgb(data, w, h, cx - 32 * scale, h * 0.38, cx - 6 * scale, h * 0.39, [28, 20, 14], 0.98, Math.max(4, 6.5 * scale));
  drawLineRgb(data, w, h, cx + 32 * scale, h * 0.38, cx + 6 * scale, h * 0.40, [28, 20, 14], 0.98, Math.max(4, 6.5 * scale));
  drawLineRgb(data, w, h, cx - 32 * scale, h * 0.37, cx - 6 * scale, h * 0.38, [238, 192, 102], 0.72, 1);
  drawLineRgb(data, w, h, cx + 32 * scale, h * 0.37, cx + 6 * scale, h * 0.39, [238, 192, 102], 0.72, 1);

  // 3. The Hero Vertical Golden Broadsword
  fillEllipseRgb(data, w, h, cx, pommelY, 4.0 * scale, 3.6 * scale, [232, 182, 78]);
  setPixel(data, w, h, cx - 1, pommelY - 1, [255, 250, 224]);

  for (let y = Math.round(pommelY + 3 * scale); y < Math.round(guardY - 3 * scale); y++) {
    const wrap: RGB = Math.sin(y * 1.45) > 0.48 ? [76, 54, 30] : [16, 12, 10];
    for (let dx = -Math.round(2.3 * scale); dx <= Math.round(2.3 * scale); dx++) {
      const col: RGB = Math.abs(dx) >= 2 * scale ? [196, 152, 76] : wrap;
      setPixel(data, w, h, cx + dx, y, col);
    }
  }
  fillEllipseRgb(data, w, h, cx, h * 0.39, 5.2 * scale, 3.6 * scale, [42, 30, 18]);
  drawLineRgb(data, w, h, cx - 4 * scale, h * 0.38, cx + 4 * scale, h * 0.38, [186, 138, 62], 0.72, 1);
  drawLineRgb(data, w, h, cx - 4 * scale, h * 0.405, cx + 4 * scale, h * 0.405, [156, 112, 46], 0.68, 1);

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

  for (let y = Math.round(guardY); y <= Math.round(tipY); y += 6) {
    const t = (y - guardY) / Math.max(1, tipY - guardY);
    drawSoftGlow(data, w, h, cx, y, (14 + t * 10) * scale, [255, 198, 92], 0.14);
  }

  const bladeLen = tipY - guardY;
  for (let y = Math.round(guardY + 3 * scale); y <= Math.round(tipY); y++) {
    const t = (y - guardY) / Math.max(1, bladeLen);
    const halfW = t < 0.84 ? 7.8 * (1 - t * 0.38) : 7.8 * (1 - 0.84 * 0.38) * (1 - (t - 0.84) / 0.16);
    const iw = Math.max(0.5, halfW * scale);
    for (let dx = -Math.ceil(iw); dx <= Math.ceil(iw); dx++) {
      const adx = Math.abs(dx) / Math.max(0.5, iw);
      if (adx > 1.0) continue;
      const fullerW = t > 0.04 && t < 0.17 ? (1 - Math.abs((t - 0.105) / 0.065)) * 0.38 : 0;
      let col: RGB;
      if (fullerW > 0 && adx < fullerW) {
        col = [42, 26, 12];
      } else {
        const heat = clamp01(0.24 + Math.pow(t, 1.35) * 0.72 + (1 - adx) * 0.48 - (dx > 0 ? 0.12 : 0));
        col = samplePaletteDither(GOLD_BLADE_RAMP, clamp01(0.54 + heat * 0.46), Math.round(cx + dx), y);
      }
      setPixel(data, w, h, cx + dx, y, col);
    }
  }
}

function renderGoldenBladeSanctum(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("golden-blade-sanctum", w, h, (buf) => bakeGoldenBladeSanctum(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const cx = w * 0.50;
  const guardY = h * 0.48;
  const tipY = h * 0.93;
  const pulse = 0.72 + Math.sin(timeSec * 2.1) * 0.28;

  // Dynamic 1: Pulsing radiant star flares at crossguard core & blade tip
  drawSoftGlow(data, w, h, cx, guardY, 24 * scale, [255, 228, 152], 0.44 * pulse);
  drawSparkleStar(data, w, h, cx, guardY, Math.round(8.5 * scale * (0.9 + 0.1 * pulse)), [255, 255, 252], [255, 218, 126]);
  drawSoftGlow(data, w, h, cx, tipY - 5 * scale, 20 * scale, [255, 206, 102], 0.38 * pulse);

  // Dynamic 1b: Smooth vertical metallic light sweep gliding along blade edge
  const shimmerProg = (timeSec * 0.32) % 1;
  const shimmerY = guardY + shimmerProg * (tipY - guardY - 8 * scale);
  const shHalf = Math.round(5.5 * scale);
  for (let dy = -6; dy <= 6; dy++) {
    const sy = Math.round(shimmerY + dy * scale);
    if (sy <= guardY + 4 * scale || sy >= tipY) continue;
    const fall = (1 - Math.abs(dy) / 6) * Math.sin(shimmerProg * Math.PI) * 0.42;
    drawLineRgb(data, w, h, cx - shHalf, sy, cx + shHalf, sy, [255, 252, 232], fall, 1);
  }

  // Subtle breathing horizontal flare beam shimmer
  const gy = Math.round(guardY);
  const halfSpan = Math.round(w * 0.44);
  for (let x = Math.max(0, Math.round(cx - halfSpan)); x <= Math.min(w - 1, Math.round(cx + halfSpan)); x++) {
    const adx = Math.abs(x - cx) / halfSpan;
    const falloff = Math.exp(-adx * 2.8) * 0.42 * pulse;
    blendPixel(data, w, h, x, gy, [255, 246, 206], falloff);
  }

  // Dynamic 2: Rising Golden Embers & swirling warm updraft sparks
  const emberCount = 86;
  for (let i = 0; i < emberCount; i++) {
    const swirl = Math.sin(timeSec * 1.4 + i * 0.9) * (6 + (i % 4) * 3) * scale;
    const xSpread = (hash2(i, 7, 701) - 0.5) * 0.58 * w;
    const speedY = (14 + (i % 6) * 5) * scale;
    const y0 = hash2(i, 13, 709) * h;
    const ex = cx + xSpread + swirl;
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
  texSeed = 0,
): void {
  const top: readonly Pt2[] = [isoFn(u0, v0, z1), isoFn(u1, v0, z1), isoFn(u1, v1, z1), isoFn(u0, v1, z1)];
  const left: readonly Pt2[] = [isoFn(u0, v1, z1), isoFn(u1, v1, z1), isoFn(u1, v1, z0), isoFn(u0, v1, z0)];
  const right: readonly Pt2[] = [isoFn(u1, v0, z1), isoFn(u1, v1, z1), isoFn(u1, v1, z0), isoFn(u1, v0, z0)];

  if (texSeed > 0) {
    // Rich Ligne Claire watercolor wash + fine archival stipple + stone seam hints
    const wash = (base: RGB, x: number, y: number, bias: number): RGB => {
      const n = (fbm(x * 0.08, y * 0.08, texSeed) - 0.5) * 0.14;
      const stip = (hash2(x >> 1, y >> 1, texSeed + 17) - 0.5) * 0.06;
      const joint = Math.abs(((y + (x >> 3) * 3) % 13)) < 0.7 ? -0.05 : 0;
      const k = clamp01(0.5 + bias + n + stip + joint);
      return mixRgb(
        [Math.max(0, base[0] - 24), Math.max(0, base[1] - 22), Math.max(0, base[2] - 18)],
        [Math.min(255, base[0] + 18), Math.min(255, base[1] + 16), Math.min(255, base[2] + 12)],
        k,
      );
    };
    fillPolyRgb(data, w, h, left, (x, y) => wash(leftCol, x, y, 0.02));
    fillPolyRgb(data, w, h, right, (x, y) => wash(rightCol, x, y, -0.05));
    fillPolyRgb(data, w, h, top, (x, y) => wash(topCol, x, y, 0.08));
  } else {
    fillPolyRgb(data, w, h, left, () => leftCol);
    fillPolyRgb(data, w, h, right, () => rightCol);
    fillPolyRgb(data, w, h, top, () => topCol);
  }
  // Crisp warm sunlit rim along top front edges
  drawLineRgb(data, w, h, top[0][0], top[0][1] + 1, top[1][0], top[1][1] + 1, [255, 250, 238], 0.55, 1);
  drawLineRgb(data, w, h, top[0][0], top[0][1] + 1, top[3][0], top[3][1] + 1, [255, 250, 238], 0.55, 1);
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
  // Soft cast shadow on stone terrace
  fillEllipseRgb(data, w, h, bx + 5 * scale, by + 1, 7.5 * scale, 2.2 * scale, [118, 92, 92], 0.30);
  drawQuadraticTube(data, w, h, bx, by, bx + lean * height * 0.4, by - height * 0.55, tx, ty, 2.2 * scale, 0.9 * scale, [
    [68, 46, 36],
    [142, 98, 68],
    [196, 154, 108],
  ], 0.5, -0.5);
  // Subtle coconut cluster under crown
  fillEllipseRgb(data, w, h, tx - 1.2 * scale, ty + 1.5 * scale, 1.4 * scale, 1.2 * scale, [98, 64, 42]);
  fillEllipseRgb(data, w, h, tx + 1.3 * scale, ty + 1.7 * scale, 1.3 * scale, 1.1 * scale, [84, 54, 36]);
  // Lush arched feathery palm fronds (7 curved drooping plumes with sunlit leaflet serrations!)
  const fronds: readonly [number, number][] = [
    [-1.12, -0.05],
    [-0.92, -0.54],
    [-0.48, -0.94],
    [0.02, -1.02],
    [0.48, -0.92],
    [0.92, -0.52],
    [1.14, 0.02],
  ];
  for (let i = 0; i < fronds.length; i++) {
    const [fx, fy] = fronds[i];
    const ex = tx + fx * 17 * scale + sway * 0.4;
    const ey = ty + fy * 8.5 * scale + 8.5 * scale;
    const mx = tx + fx * 9.5 * scale;
    const my = ty + fy * 11 * scale - 2.2 * scale;
    const spineCol = i % 2 === 0 ? MOEBIUS_LEAF : MOEBIUS_LEAF_DARK;
    // Draw feathery drooping leaflets along quadratic arch (NO sharp diamond triangles!)
    for (let s = 1; s <= 10; s++) {
      const t = s / 10;
      const mt = 1 - t;
      const sx = mt * mt * tx + 2 * mt * t * mx + t * t * ex;
      const sy = mt * mt * ty + 2 * mt * t * my + t * t * ey;
      const len = Math.sin(t * Math.PI) * 5.8 * scale + 1.4 * scale;
      const lCol: RGB = s < 6 ? [136, 198, 96] : spineCol;
      drawLineRgb(data, w, h, sx, sy, sx + fx * 1.4 * scale, sy + len, lCol, 0.96, Math.max(1, 1.4 * scale));
      if (s > 2 && s < 9) {
        drawLineRgb(data, w, h, sx, sy, sx - fy * 1.6 * scale, sy - 1.8 * scale, [154, 212, 108], 0.85, 1);
      }
    }
    drawLineRgb(data, w, h, tx, ty, mx, my, MOEBIUS_INK, 0.72, 1);
    drawLineRgb(data, w, h, mx, my, ex, ey, MOEBIUS_INK, 0.72, 1);
  }
}

function drawGeraniumBox(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  scale: number,
  seed: number,
): void {
  drawPainterlyFoliage(data, w, h, x, y, 5.2 * scale, 3.2 * scale, [
    [42, 86, 48], [68, 128, 66], [108, 174, 88],
  ], -0.4, -0.7, seed, 5);
  for (let i = 0; i < 4; i++) {
    const ox = (hash2(i, 3, seed) - 0.5) * 7.5 * scale;
    const oy = (hash2(i, 7, seed) - 0.5) * 3.5 * scale;
    fillEllipseRgb(data, w, h, x + ox, y + oy, 1.3 * scale, 1.2 * scale, i % 2 === 0 ? [228, 88, 92] : [248, 138, 142]);
  }
}

function bakeMoebiusIsometricIsle(w: number, h: number, data: Uint8ClampedArray): void {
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

  // 1. Warm vintage archival cream paper backdrop with subtle vignette & watercolor tooth
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const vig = Math.hypot((nx - 0.5) * 1.25, (ny - 0.5) * 1.25);
      const grain = (hash2(x, y, 809) - 0.5) * 0.036 + (fbm(nx * 8, ny * 8, 811) - 0.5) * 0.025;
      const col = mixRgb(MOEBIUS_CREAM, [226, 214, 194], clamp01(vig * 0.62 + grain));
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      data[p + 3] = 255;
    }
  }

  // Soft diorama drop shadow grounding the whole floating slab on archival paper
  const dropPts: readonly Pt2[] = [iso(-1.02, -0.96, -0.36), iso(1.06, -0.96, -0.36), iso(1.08, 1.06, -0.36), iso(-1.00, 1.06, -0.36)];
  fillPolyRgb(data, w, h, dropPts, () => [186, 174, 158], 0.24);

  // 2. Cutaway Earth Slab & Sandy Seabed with watercolor sand ripples & coral rocks
  drawIsoBox(data, w, h, iso, -1, 1, -1, 1, -0.34, -0.22, MOEBIUS_SAND_TOP, [186, 134, 102], [142, 98, 78], MOEBIUS_INK, 821);
  const earthL: readonly Pt2[] = [iso(-1, 1, -0.28), iso(1, 1, -0.28), iso(1, 1, -0.34), iso(-1, 1, -0.34)];
  const earthR: readonly Pt2[] = [iso(1, -1, -0.28), iso(1, 1, -0.28), iso(1, 1, -0.34), iso(1, -1, -0.34)];
  fillPolyRgb(data, w, h, earthL, (x, y) => mixRgb([124, 82, 62], [96, 62, 48], clamp01((hash2(x >> 1, y >> 1, 823)))));
  fillPolyRgb(data, w, h, earthR, (x, y) => mixRgb([96, 62, 50], [72, 46, 38], clamp01((hash2(x >> 1, y >> 1, 827)))));
  strokePolyRgb(data, w, h, earthL, MOEBIUS_INK, 0.85, 1);
  strokePolyRgb(data, w, h, earthR, MOEBIUS_INK, 0.85, 1);

  // Textured submerged reef boulders & sandy shell flecks
  for (const [ru, rv, sz, col] of [
    [-0.76, 0.42, 4.5, [138, 152, 146]],
    [-0.36, 0.84, 5.2, [122, 138, 136]],
    [0.42, 0.72, 4.0, [146, 158, 152]],
    [-0.12, 0.56, 3.6, [196, 148, 128]],
  ] as readonly [number, number, number, RGB][]) {
    const [rx, ry] = iso(ru, rv, -0.20);
    fillEllipseRgb(data, w, h, rx, ry, sz * scale, sz * 0.55 * scale, col);
    strokePolyRgb(data, w, h, [
      [rx - sz * scale, ry], [rx, ry - sz * 0.5 * scale], [rx + sz * scale, ry],
    ], MOEBIUS_INK, 0.45, 1);
  }

  // 3. Richly textured cliff terraces with cast architectural shadows & stone steps
  drawIsoBox(data, w, h, iso, -0.92, -0.06, -0.92, 0.14, -0.22, 0.42, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT, MOEBIUS_INK, 829);
  drawIsoBox(data, w, h, iso, -0.92, -0.22, -0.92, -0.20, 0.42, 0.72, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT, MOEBIUS_INK, 839);
  drawIsoBox(data, w, h, iso, 0.12, 0.90, -0.84, 0.18, -0.22, 0.44, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT, MOEBIUS_INK, 853);
  drawIsoBox(data, w, h, iso, 0.48, 0.88, -0.80, -0.24, 0.44, 0.62, MOEBIUS_STONE_TOP, MOEBIUS_STONE_LEFT, MOEBIUS_STONE_RIGHT, MOEBIUS_INK, 857);

  // Subtle carved stone steps leading from left terrace down toward water & pier
  for (let s = 0; s < 5; s++) {
    const zS = 0.42 - s * 0.055;
    const vS = 0.14 + s * 0.04;
    const stPts: readonly Pt2[] = [iso(-0.46, vS, zS), iso(-0.24, vS, zS), iso(-0.24, vS + 0.045, zS - 0.04), iso(-0.46, vS + 0.045, zS - 0.04)];
    fillPolyRgb(data, w, h, stPts, () => (s % 2 === 0 ? [224, 198, 178] : [202, 174, 158]));
    strokePolyRgb(data, w, h, stPts, MOEBIUS_INK, 0.68, 1);
  }

  // Soft cast shadows from upper terraces onto lower stone plateau
  const sh1: readonly Pt2[] = [iso(-0.22, -0.20, 0.42), iso(-0.08, -0.20, 0.42), iso(-0.08, -0.84, 0.42), iso(-0.22, -0.84, 0.42)];
  fillPolyRgb(data, w, h, sh1, () => [146, 118, 116], 0.28);

  // Curved arched coastal bridge connecting left cliff & right pump plateau
  drawIsoBox(data, w, h, iso, -0.08, 0.14, -0.18, 0.12, 0.24, 0.42, MOEBIUS_STONE_TOP, [206, 186, 176], MOEBIUS_STONE_RIGHT, MOEBIUS_INK, 859);
  // Cute wooden bridge railing posts
  for (let r = 0; r <= 4; r++) {
    const ru = -0.06 + r * 0.045;
    const [rx, ry] = iso(ru, 0.11, 0.42);
    drawLineRgb(data, w, h, rx, ry, rx, ry - 4.5 * scale, [118, 82, 58], 0.9, 1);
  }
  const railA = iso(-0.06, 0.11, 0.47);
  const railB = iso(0.12, 0.11, 0.47);
  drawLineRgb(data, w, h, railA[0], railA[1], railB[0], railB[1], [118, 82, 58], 0.92, 1);

  const archPts: readonly Pt2[] = [
    iso(-0.04, 0.12, 0.12),
    iso(-0.04, 0.12, 0.24),
    iso(0.03, 0.12, 0.31),
    iso(0.10, 0.12, 0.24),
    iso(0.10, 0.12, 0.12),
  ];
  fillPolyRgb(data, w, h, archPts, (_, py) => mixRgb([42, 102, 124], [82, 166, 182], clamp01((py - archPts[2][1]) / 18)));
  strokePolyRgb(data, w, h, archPts, MOEBIUS_INK, 0.85, 1);

  // Mediterranean stucco coastal houses with textured walls, recessed windows & striped awnings
  drawIsoBox(data, w, h, iso, -0.80, -0.34, -0.36, 0.06, 0.42, 0.78, MOEBIUS_STUCCO_TOP, MOEBIUS_STUCCO_LEFT, MOEBIUS_STUCCO_RIGHT, MOEBIUS_INK, 863);
  drawIsoBox(data, w, h, iso, -0.76, -0.38, -0.78, -0.36, 0.72, 1.08, MOEBIUS_STUCCO_TOP, MOEBIUS_STUCCO_LEFT, MOEBIUS_STUCCO_RIGHT, MOEBIUS_INK, 877);

  // Arched blue wooden door + cozy window shutters
  const doorPts: readonly Pt2[] = [
    iso(-0.56, 0.06, 0.42), iso(-0.44, 0.06, 0.42), iso(-0.44, 0.06, 0.62), iso(-0.56, 0.06, 0.62),
  ];
  fillPolyRgb(data, w, h, doorPts, () => [54, 108, 146]);
  strokePolyRgb(data, w, h, doorPts, MOEBIUS_INK, 0.85, 1);
  // Warm yellow lit cottage window beside door
  const winPts: readonly Pt2[] = [
    iso(-0.74, 0.06, 0.52), iso(-0.63, 0.06, 0.52), iso(-0.63, 0.06, 0.63), iso(-0.74, 0.06, 0.63),
  ];
  fillPolyRgb(data, w, h, winPts, () => [252, 226, 152]);
  strokePolyRgb(data, w, h, winPts, MOEBIUS_INK, 0.82, 1);

  // Red & cream striped scalloped café awnings + soft cast shadow underneath
  const awnPts: readonly Pt2[] = [iso(-0.78, 0.06, 0.70), iso(-0.36, 0.06, 0.70), iso(-0.36, 0.22, 0.60), iso(-0.78, 0.22, 0.60)];
  fillPolyRgb(data, w, h, awnPts, (x) => ((Math.floor(x / (4 * scale)) & 1) === 0 ? MOEBIUS_RED : [248, 244, 232]));
  strokePolyRgb(data, w, h, awnPts, MOEBIUS_INK, 0.9, 1);

  const awn2: readonly Pt2[] = [iso(-0.72, -0.36, 1.02), iso(-0.40, -0.36, 1.02), iso(-0.40, -0.22, 0.92), iso(-0.72, -0.22, 0.92)];
  fillPolyRgb(data, w, h, awn2, (x) => ((Math.floor(x / (4 * scale)) & 1) === 0 ? [58, 128, 168] : [248, 244, 232]));
  strokePolyRgb(data, w, h, awn2, MOEBIUS_INK, 0.9, 1);

  // Tiny lush red geranium flower boxes along stone ledges
  const [g1x, g1y] = iso(-0.28, 0.06, 0.44);
  const [g2x, g2y] = iso(-0.34, -0.44, 0.74);
  const [g3x, g3y] = iso(0.32, 0.14, 0.45);
  drawGeraniumBox(data, w, h, g1x, g1y, scale, 881);
  drawGeraniumBox(data, w, h, g2x, g2y, scale, 883);
  drawGeraniumBox(data, w, h, g3x, g3y, scale, 887);

  // Hero Red & White Striped Lighthouse with cast shadow onto upper roof
  const [lhX, lhY] = iso(-0.56, -0.60, 1.08);
  fillEllipseRgb(data, w, h, lhX + 8 * scale, lhY + 1, 14 * scale, 5 * scale, [152, 138, 144], 0.28);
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
      const grain = (hash2(Math.round(lhX + dx) >> 1, Math.round(py) >> 1, 899) - 0.5) * 8;
      let col: RGB;
      if (band) col = f > 0.32 ? MOEBIUS_RED_DARK : f < -0.45 ? [238, 96, 72] : MOEBIUS_RED;
      else col = f > 0.32 ? [210, 204, 204] : f < -0.45 ? [255, 252, 244] : [248, 242, 232];
      col = [clamp01((col[0] + grain) / 255) * 255, clamp01((col[1] + grain) / 255) * 255, clamp01((col[2] + grain) / 255) * 255];
      setPixel(data, w, h, lhX + dx, py, Math.abs(dx) >= rw - 1.1 ? MOEBIUS_INK : col);
    }
  }
  fillEllipseRgb(data, w, h, lhX, lhY - lhH * 0.32, 2.0 * scale, 3.0 * scale, [46, 36, 38]);
  fillEllipseRgb(data, w, h, lhX, lhY - lhH * 0.72, 1.8 * scale, 2.6 * scale, [46, 36, 38]);
  const galY = lhY - lhH;
  fillEllipseRgb(data, w, h, lhX, galY, lhTopR * 1.28, 3.8 * scale, [74, 48, 46]);
  for (let dy = 0; dy < Math.round(10 * scale); dy++) {
    for (let dx = -Math.round(6.8 * scale); dx <= Math.round(6.8 * scale); dx++) {
      const isBar = Math.abs(dx) % Math.max(2, Math.round(3.2 * scale)) === 0;
      setPixel(data, w, h, lhX + dx, galY - 1 - dy, isBar ? MOEBIUS_INK : [255, 238, 158]);
    }
  }
  const roofPts: readonly Pt2[] = [
    [lhX - 10 * scale, galY - 10 * scale],
    [lhX, galY - 20 * scale],
    [lhX + 10 * scale, galY - 10 * scale],
  ];
  fillPolyRgb(data, w, h, roofPts, (x) => (x > lhX ? MOEBIUS_RED_DARK : MOEBIUS_RED));
  strokePolyRgb(data, w, h, roofPts, MOEBIUS_INK, 0.92, 1);
  const poleTop = galY - 31 * scale;
  drawLineRgb(data, w, h, lhX, galY - 20 * scale, lhX, poleTop, MOEBIUS_INK, 1, 1);

  // Cloud-pump machine with shadow, glass dial & tiny coastal villager
  const [pShX, pShY] = iso(0.49, -0.02, 0.44);
  fillEllipseRgb(data, w, h, pShX, pShY, 10 * scale, 4.5 * scale, [152, 128, 118], 0.30);
  drawIsoBox(data, w, h, iso, 0.36, 0.52, -0.22, -0.02, 0.44, 0.90, [246, 240, 224], [226, 214, 198], [186, 174, 168], MOEBIUS_INK, 907);
  const [dialX, dialY] = iso(0.44, -0.02, 0.84);
  fillEllipseRgb(data, w, h, dialX, dialY, 5.2 * scale, 5.2 * scale, MOEBIUS_INK);
  fillEllipseRgb(data, w, h, dialX, dialY, 4.4 * scale, 4.4 * scale, [252, 248, 240]);
  drawLineRgb(data, w, h, dialX, dialY, dialX + 2.8 * scale, dialY - 2.2 * scale, MOEBIUS_RED, 1, 1);
  fillEllipseRgb(data, w, h, dialX, dialY + 11 * scale, 4.2 * scale, 4.2 * scale, MOEBIUS_INK);
  fillEllipseRgb(data, w, h, dialX, dialY + 11 * scale, 3.3 * scale, 3.3 * scale, MOEBIUS_RED);
  fillEllipseRgb(data, w, h, dialX, dialY + 11 * scale, 1.5 * scale, 1.5 * scale, [238, 232, 224]);
  const [vx, vy] = iso(0.24, -0.08, 0.44);
  fillEllipseRgb(data, w, h, vx + 2 * scale, vy + 1, 3.5 * scale, 1.3 * scale, [132, 110, 104], 0.36);
  drawLineRgb(data, w, h, vx, vy, vx, vy - 7 * scale, [58, 108, 152], 1, Math.max(2, 2.8 * scale));
  fillEllipseRgb(data, w, h, vx, vy - 9 * scale, 2.8 * scale, 2.0 * scale, [246, 208, 86]);
}

function renderMoebiusIsometricIsle(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("moebius-isometric-isle", w, h, (buf) => bakeMoebiusIsometricIsle(w, h, buf));
  data.set(base);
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

  // Dynamic 0: Swaying lush palm trees (alive in the sea breeze!)
  drawMoebiusPalm(data, w, h, iso(-0.84, -0.58, 0.72)[0], iso(-0.84, -0.58, 0.72)[1], 29 * scale, -0.25, scale, timeSec, 0.4);
  drawMoebiusPalm(data, w, h, iso(-0.86, 0.02, 0.42)[0], iso(-0.86, 0.02, 0.42)[1], 22 * scale, -0.18, scale, timeSec, 1.5);
  drawMoebiusPalm(data, w, h, iso(0.76, -0.60, 0.62)[0], iso(0.76, -0.60, 0.62)[1], 31 * scale, 0.22, scale, timeSec, 2.7);
  drawMoebiusPalm(data, w, h, iso(0.82, 0.06, 0.44)[0], iso(0.82, 0.06, 0.44)[1], 20 * scale, 0.14, scale, timeSec, 3.6);

  // Dynamic 1: Animated sunlit caustic ripples dancing across the sandy seabed!
  for (let i = 0; i < 14; i++) {
    const u0 = -0.85 + (i % 7) * 0.28 + Math.sin(timeSec * 1.1 + i) * 0.06;
    const v0 = 0.24 + Math.floor(i / 7) * 0.42 + Math.cos(timeSec * 0.9 + i * 1.3) * 0.05;
    const [a0x, a0y] = iso(u0, v0, -0.21);
    const [a1x, a1y] = iso(u0 + 0.16, v0 + 0.10, -0.21);
    drawLineRgb(data, w, h, a0x, a0y, a1x, a1y, [248, 255, 232], 0.44, 1);
  }

  // Dynamic 2: Swaying dark green kelp fronds
  const kelpSpots: readonly [number, number][] = [
    [-0.82, 0.58], [-0.52, 0.78], [0.02, 0.72], [0.56, 0.58], [-0.64, 0.22],
  ];
  for (let i = 0; i < kelpSpots.length; i++) {
    const [ku, kv] = kelpSpots[i];
    const [kx, ky] = iso(ku, kv, -0.20);
    const sway = Math.sin(timeSec * 2.0 + i) * 2.4 * scale;
    drawLineRgb(data, w, h, kx, ky, kx + sway, ky - 14 * scale, [54, 114, 78], 0.9, Math.max(1, 2 * scale));
    drawLineRgb(data, w, h, kx + 3 * scale, ky, kx + 3 * scale + sway * 0.7, ky - 10 * scale, [76, 138, 86], 0.85, 1);
    fillEllipseRgb(data, w, h, kx + 2 * scale, ky, 4 * scale, 2 * scale, [122, 128, 126]);
  }

  // Dynamic 3: Spotted Whale Shark undulating its tail smoothly + schooling reef fish
  const sharkU = -0.32 + Math.sin(timeSec * 0.62) * 0.13;
  const sharkV = 0.66 + Math.cos(timeSec * 0.52) * 0.035;
  const tailWag = Math.sin(timeSec * 4.2) * 3.0 * scale;
  const [sx, sy] = iso(sharkU, sharkV, -0.02);
  const shS = scale * 1.05;
  const sharkBody: readonly Pt2[] = [
    [sx - 18 * shS, sy + 1 * shS],
    [sx - 9 * shS, sy - 5 * shS],
    [sx + 8 * shS, sy - 3 * shS],
    [sx + 18 * shS, sy - 1 * shS + tailWag * 0.4],
    [sx + 25 * shS, sy - 7 * shS + tailWag],
    [sx + 21 * shS, sy + 2 * shS + tailWag * 0.7],
    [sx + 24 * shS, sy + 7 * shS + tailWag],
    [sx + 16 * shS, sy + 3 * shS + tailWag * 0.4],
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
  // Schooling tiny reef fish darting smoothly together
  for (let i = 0; i < 6; i++) {
    const [fx, fy] = iso(-0.74 + i * 0.065 + Math.sin(timeSec * 1.4 + i * 0.4) * 0.04, 0.56 + (i % 3) * 0.06, -0.02);
    fillEllipseRgb(data, w, h, fx, fy + Math.sin(timeSec * 2.4 + i) * 1.5 * scale, 2.3 * scale, 1.2 * scale, i % 2 === 0 ? [38, 66, 98] : [68, 128, 162]);
  }
  // Rising shimmering air bubbles in cutaway aquarium
  for (let i = 0; i < 8; i++) {
    const prog = (hash2(i, 11, 919) + timeSec * 0.36) % 1;
    const [bx0, by0] = iso(-0.70 + i * 0.21, 0.82 - (i % 2) * 0.3, -0.18 + prog * 0.28);
    blendPixel(data, w, h, bx0 + Math.sin(timeSec * 3 + i) * 1.6, by0, [244, 254, 255], (1 - prog * 0.6) * 0.82);
  }

  // Dynamic 4: Rotating warm lighthouse lantern beam glow + waving red swallowtail flag
  const [lhX, lhY] = iso(-0.56, -0.60, 1.08);
  const galY = lhY - 44 * scale;
  const beamPulse = 0.65 + 0.35 * Math.sin(timeSec * 2.2);
  drawSoftGlow(data, w, h, lhX, galY - 5 * scale, 20 * scale, [255, 232, 138], 0.28 * beamPulse);
  const poleTop = galY - 31 * scale;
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

  // Dynamic 5: Bobbing fluffy cartoon cloud & flexing red hose
  const [dialX, dialY] = iso(0.44, -0.02, 0.84);
  const cloudBob = Math.sin(timeSec * 1.1) * 2.2 * scale;
  const cloudCx = w * 0.65;
  const cloudCy = h * 0.35 + cloudBob;
  drawQuadraticTube(data, w, h, dialX + 4 * scale, dialY + 10 * scale, cloudCx + 22 * scale, h * 0.59, cloudCx - 4 * scale, cloudCy + 10 * scale, 2.4 * scale, 2.0 * scale, [
    [138, 36, 28],
    MOEBIUS_RED,
    [248, 118, 92],
  ], -0.4, -0.7);
  const cloudPuffs: readonly [number, number, number, number][] = [
    [-26, 4, 17, 10], [-11, -5, 20, 14], [7, -7, 22, 16], [26, 0, 18, 12], [38, 7, 13, 8],
  ];
  for (const [ox, oy, rx, ry] of cloudPuffs) {
    fillEllipseRgb(data, w, h, cloudCx + ox * scale, cloudCy + oy * scale, rx * scale + 1.4, ry * scale + 1.4, MOEBIUS_INK);
  }
  for (const [ox, oy, rx, ry] of cloudPuffs) {
    fillEllipseRgb(data, w, h, cloudCx + ox * scale, cloudCy + oy * scale, rx * scale, ry * scale, [252, 248, 240]);
  }
  for (let a = 0.2; a < Math.PI * 0.85; a += 0.08) {
    blendPixel(data, w, h, cloudCx - 12 * scale + Math.cos(a) * 6 * scale, cloudCy + 1 * scale + Math.sin(a) * 4 * scale, [196, 190, 200], 0.68);
    blendPixel(data, w, h, cloudCx + 10 * scale + Math.cos(a) * 8 * scale, cloudCy + 1 * scale + Math.sin(a) * 4.5 * scale, [196, 190, 200], 0.68);
  }

  // Dynamic 6: Translucent Turquoise Isometric Water Cutaway Glass Faces
  const waterTop: readonly Pt2[] = [iso(-1, 0.14, 0.12), iso(1, 0.14, 0.12), iso(1, 1, 0.12), iso(-1, 1, 0.12)];
  const waterL: readonly Pt2[] = [iso(-1, 1, 0.12), iso(1, 1, 0.12), iso(1, 1, -0.22), iso(-1, 1, -0.22)];
  const waterR: readonly Pt2[] = [iso(1, 0.14, 0.12), iso(1, 1, 0.12), iso(1, 1, -0.22), iso(1, 0.14, -0.22)];
  fillPolyRgb(data, w, h, waterTop, () => MOEBIUS_TEAL_TOP, 0.48);
  fillPolyRgb(data, w, h, waterL, () => MOEBIUS_TEAL_FRONT, 0.32);
  fillPolyRgb(data, w, h, waterR, () => MOEBIUS_TEAL_DEEP, 0.40);
  strokePolyRgb(data, w, h, waterTop, [242, 250, 252], 0.85, 1);
  strokePolyRgb(data, w, h, waterL, [224, 246, 250], 0.72, 1);
  strokePolyRgb(data, w, h, waterR, MOEBIUS_INK, 0.65, 1);

  // Subtle surface lapping foam lines gliding gently along water top
  for (let i = 0; i < 6; i++) {
    const fu = -0.82 + ((i * 0.28 + timeSec * 0.06) % 1.45);
    const fv = 0.22 + (i % 3) * 0.24;
    const [fx, fy] = iso(fu, fv, 0.12);
    drawLineRgb(data, w, h, fx - 5 * scale, fy, fx + 5 * scale, fy, [248, 255, 255], 0.58, 1);
  }

  // Wooden Pier extending out over the water with animated piling foam rings
  const pierPilings: readonly [number, number][] = [
    [0.08, 0.78], [0.28, 0.78], [0.08, 0.48], [0.28, 0.48],
  ];
  for (const [pu, pv] of pierPilings) {
    const [ptx, pty] = iso(pu, pv, 0.18);
    const [, pby] = iso(pu, pv, -0.22);
    drawLineRgb(data, w, h, ptx, pty, ptx, pby, [82, 54, 42], 0.92, Math.max(2, 2.4 * scale));
    const rf = 3.8 + Math.sin(timeSec * 3.0 + pu * 12) * 0.8;
    fillEllipseRgb(data, w, h, ptx, iso(pu, pv, 0.12)[1], rf * scale, 1.5 * scale, [248, 252, 252], 0.72);
  }
  const pierDeck: readonly Pt2[] = [iso(0.06, 0.18, 0.24), iso(0.30, 0.18, 0.24), iso(0.30, 0.80, 0.18), iso(0.06, 0.80, 0.18)];
  fillPolyRgb(data, w, h, pierDeck, (x, y) => ((Math.floor((x + y) / (3.2 * scale)) & 1) === 0 ? [158, 108, 72] : [132, 86, 56]));
  strokePolyRgb(data, w, h, pierDeck, MOEBIUS_INK, 0.92, 1);

  // Dynamic 7: Bobbing Red-White Sailboat with gentle wake ripple
  const boatBob = Math.sin(timeSec * 2.2) * 1.4 * scale;
  const [bx, by0] = iso(-0.34, 0.34, 0.15);
  const by = by0 + boatBob;
  const wakeR = 16 + Math.sin(timeSec * 2.8) * 1.8;
  fillEllipseRgb(data, w, h, bx, by + 4 * scale, wakeR * scale, 4.5 * scale, [244, 252, 254], 0.65);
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

  // Dynamic 8: Circling Ink Seagulls
  const gullPositions: readonly [number, number, number][] = [
    [0.84, 0.30, 0.2], [0.88, 0.36, 1.5], [0.82, 0.42, 2.8], [0.90, 0.44, 4.1], [0.86, 0.48, 0.9],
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
/* Painting 15: Wisteria Courtyard ("Hành Lang Tử Đằng")                      */
/* -------------------------------------------------------------------------- */

const WISTERIA_SKY_RAMP: readonly RGB[] = [
  [10, 62, 174],
  [20, 98, 214],
  [44, 138, 238],
  [92, 180, 248],
  [164, 218, 254],
];

const WISTERIA_FLOWER_RAMP: readonly RGB[] = [
  [46, 18, 96],
  [78, 36, 146],
  [118, 68, 196],
  [162, 114, 232],
  [208, 170, 250],
  [244, 226, 255],
];

const WISTERIA_LEAF_RAMP: readonly RGB[] = [
  [14, 42, 22],
  [28, 72, 32],
  [54, 112, 44],
  [96, 154, 58],
  [154, 196, 86],
  [216, 232, 130],
];

const WISTERIA_WOOD_RAMP: readonly RGB[] = [
  [12, 10, 14],
  [28, 20, 22],
  [50, 34, 30],
  [82, 54, 40],
  [128, 86, 58],
];

const WISTERIA_TILE_RAMP: readonly RGB[] = [
  [16, 20, 30],
  [34, 42, 58],
  [62, 74, 96],
  [104, 120, 146],
  [156, 176, 202],
];

function drawKumikoLattice(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  pts: readonly Pt2[],
  scale: number,
  litGlow: boolean,
): void {
  const minY = Math.min(...pts.map((p) => p[1]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  const minX = Math.min(...pts.map((p) => p[0]));
  const maxX = Math.max(...pts.map((p) => p[0]));
  const spanY = Math.max(1, maxY - minY);
  const spanX = Math.max(1, maxX - minX);

  fillPolyRgb(data, w, h, pts, (x, y) => {
    const ny = (y - minY) / spanY;
    const nx = (x - minX) / spanX;
    // Ornate traditional kumiko wood muntins (subtle bevelled warm cedar)
    const gx = Math.abs(((x * 1.05) % (12 * scale)) - 6 * scale) < 0.9 * scale;
    const gy = Math.abs(((y * 1.05) % (12 * scale)) - 6 * scale) < 0.9 * scale;
    const diag1 = Math.abs((((x + y) * 0.72) % (16 * scale)) - 8 * scale) < 0.55 * scale;
    const diag2 = Math.abs((((x - y + 512) * 0.72) % (16 * scale)) - 8 * scale) < 0.50 * scale;
    if (gx || gy || diag1 || diag2) {
      return litGlow && ny > 0.35 ? [58, 38, 28] : [32, 24, 24];
    }
    if (litGlow) {
      // Soft realistic interior depth gradient (NO flat harsh yellow block!)
      const core = Math.exp(-Math.pow((nx - 0.58) * 1.9, 2) - Math.pow((ny - 0.54) * 1.7, 2));
      const grain = (hash2(x >> 1, y >> 1, 211) - 0.5) * 0.08;
      const topShadow = smoothstep(0.0, 0.28, ny);
      const tCol = clamp01(0.18 + core * 0.68 * topShadow + grain);
      return samplePaletteDither([
        [98, 72, 54],
        [148, 108, 74],
        [196, 154, 106],
        [232, 198, 146],
        [248, 228, 186],
      ], tCol, x, y);
    }
    // Cool shaded blue-slate shoji reflecting sky outside
    const skyRef = clamp01(0.2 + (1 - ny) * 0.55 + (hash2(x >> 1, y >> 1, 223) - 0.5) * 0.08);
    return mixRgb([36, 46, 68], [88, 114, 148], skyRef);
  });
  strokePolyRgb(data, w, h, pts, [16, 12, 16], 0.96, Math.max(1.5, 2 * scale));
}

function drawWisteriaRaceme(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  topX: number,
  topY: number,
  len: number,
  spread: number,
  swayOffset: number,
  seed: number,
  brightBoost: number,
  scale: number,
): void {
  // Delicate peeking green rachis stem
  drawLineRgb(data, w, h, topX, topY - 2 * scale, topX + swayOffset * 0.52, topY + len * 0.72, [44, 88, 42], 0.68, 1);

  // Scalloped cascading blossoms: deep royal violet at base -> orchid -> luminous lilac-pink tips!
  const florets = Math.max(15, Math.floor(len / (1.85 * scale)));
  for (let i = 0; i < florets; i++) {
    const t = i / florets;
    const cx = topX + t * t * swayOffset;
    const cy = topY + t * len;
    // Gracefully tapered pendant silhouette
    const env = Math.pow(1 - t, 0.76) * (0.85 + Math.min(1, t * 5) * 0.25);
    const widthHere = spread * (0.30 + env * 0.98);
    const subCount = t > 0.80 ? 2 : t > 0.42 ? 3 : 4;
    for (let k = 0; k < subCount; k++) {
      const h1 = hash2(i, k * 3 + 1, seed);
      const h2 = hash2(i, k * 7 + 5, seed + 19);
      const ox = (h1 - 0.5) * widthHere * 2.0;
      const oy = (h2 - 0.5) * 3.4 * scale;
      const r = (1.05 + env * 1.4 + h1 * 0.35) * scale;
      const sideLit = clamp01(0.54 - ox / (widthHere + 1));
      const tipGlow = Math.pow(t, 0.9) * 0.34;
      const shade = clamp01(0.14 + sideLit * 0.38 + tipGlow + brightBoost + (h2 - 0.5) * 0.20);
      const col = samplePaletteDither(WISTERIA_FLOWER_RAMP, shade, Math.round(cx + ox), Math.round(cy + oy));
      fillEllipseRgb(data, w, h, cx + ox, cy + oy, r, r * 0.88, col);
      // Tiny sunlit petal glint on upper-left facing florets
      if (sideLit > 0.56 && h2 > 0.46) {
        setPixel(data, w, h, cx + ox - r * 0.28, cy + oy - r * 0.28, t > 0.62 ? [255, 238, 255] : [238, 214, 255]);
      }
    }
  }
  // Delicate tapering bud droplets at tip
  const tipX = topX + swayOffset;
  const tipY = topY + len;
  setPixel(data, w, h, tipX, tipY + 1, [242, 214, 255]);
  setPixel(data, w, h, tipX + (hash2(1, 2, seed) - 0.5) * 2, tipY + 3 * scale, [196, 152, 244]);
}

function bakeWisteriaCourtyard(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;

  // 1. Rich cobalt-indigo spring sky with painterly wispy sunlit diagonal clouds
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const skyVal = clamp01(0.06 + ny * 0.60 + (0.48 - nx) * 0.14);
      let rgb = samplePaletteDither(WISTERIA_SKY_RAMP, skyVal, x, y);
      const c1 = fbm(nx * 4.0 + ny * 1.8, ny * 6.4 - nx * 1.7, 151);
      const c2 = fbm(nx * 10.5 - 1.2, ny * 11.5, 163);
      const wisp = c1 * 0.65 + c2 * 0.35;
      if (wisp > 0.55 && ny < 0.72) {
        const amt = clamp01((wisp - 0.55) * 3.0);
        const col: RGB = ny > 0.44 ? [248, 226, 238] : [228, 244, 255];
        rgb = mixRgb(rgb, col, amt > bayerAt(x, y) ? amt * 0.72 : amt * 0.28);
      }
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 2. Distant sunlit white temple gables & warm courtyard garden foliage
  const farRoof: readonly Pt2[] = [
    [w * 0.19, h * 0.65],
    [w * 0.29, h * 0.55],
    [w * 0.43, h * 0.57],
    [w * 0.50, h * 0.66],
    [w * 0.42, h * 0.72],
    [w * 0.24, h * 0.72],
  ];
  fillPolyRgb(data, w, h, farRoof, (x, y) => {
    const rib = Math.sin(x * 0.55 + y * 0.22);
    return samplePaletteDither(WISTERIA_TILE_RAMP, clamp01(0.32 + rib * 0.24 + (1 - y / h) * 0.22), x, y);
  });
  strokePolyRgb(data, w, h, farRoof, [24, 28, 42], 0.9, 1);
  // Crisp white ridge cap catching bright sunlight
  drawLineRgb(data, w, h, w * 0.19, h * 0.65, w * 0.29, h * 0.55, [244, 248, 255], 0.92, 1.8 * scale);
  drawLineRgb(data, w, h, w * 0.29, h * 0.55, w * 0.43, h * 0.57, [244, 248, 255], 0.92, 1.8 * scale);
  const farWall: readonly Pt2[] = [
    [w * 0.25, h * 0.69],
    [w * 0.44, h * 0.69],
    [w * 0.48, h * 0.85],
    [w * 0.24, h * 0.85],
  ];
  fillPolyRgb(data, w, h, farWall, (x, y) => mixRgb([214, 208, 198], [242, 238, 228], clamp01(1 - (y - h * 0.69) / (h * 0.18) + (x / w - 0.3) * 0.2)));
  // Painterly sunlit courtyard trees & soft blossoms peeking below
  drawPainterlyFoliage(data, w, h, w * 0.48, h * 0.72, w * 0.16, h * 0.12, WISTERIA_LEAF_RAMP, -0.55, -0.65, 211, 14, [238, 246, 174]);
  drawPainterlyFoliage(data, w, h, w * 0.40, h * 0.92, w * 0.20, h * 0.14, WISTERIA_LEAF_RAMP, 0.35, -0.55, 223, 16, [246, 238, 255]);
  // Tiny subtle stone lantern silhouette nestled in courtyard opening
  const lx = w * 0.36;
  const ly = h * 0.86;
  fillPolyRgb(data, w, h, [[lx - 6 * scale, ly], [lx, ly - 5 * scale], [lx + 6 * scale, ly]], () => [72, 78, 88]);
  fillEllipseRgb(data, w, h, lx, ly + 2.5 * scale, 2.2 * scale, 2.2 * scale, [252, 218, 148], 0.9);
  drawLineRgb(data, w, h, lx, ly + 4 * scale, lx, ly + 12 * scale, [62, 68, 76], 1, 2.5 * scale);

  // 3. Dramatic sweeping upturned tiled roof eave (UPPER-LEFT with exposed cedar rafters!)
  const leftEavePoly: readonly Pt2[] = [
    [0, h * 0.13],
    [w * 0.20, h * 0.175],
    [w * 0.34, h * 0.14],
    [w * 0.28, h * 0.25],
    [w * 0.15, h * 0.40],
    [0, h * 0.54],
  ];
  fillPolyRgb(data, w, h, leftEavePoly, (x, y) => {
    // Rich alternating dark cedar rafters + lighter sky-bounced eaves panels (NO flat black triangle!)
    const coord = x * 0.72 + y * 0.62;
    const rafter = Math.sin(coord * 0.44);
    const purlin = Math.abs(((y + x * 0.45) % (22 * scale)) - 11 * scale) < 1.5 * scale;
    const grain = (fbm(x * 0.14, y * 0.14, 181) - 0.5) * 0.12;
    const shade = clamp01(0.20 + (x / (w * 0.34)) * 0.24 + (rafter > 0.25 ? 0.26 : -0.06) + (purlin ? 0.12 : 0) + grain);
    return samplePaletteDither(WISTERIA_WOOD_RAMP, shade, x, y);
  });
  strokePolyRgb(data, w, h, leftEavePoly, [12, 10, 16], 0.95, 1.5 * scale);
  // Crisp individual tubular kawara roof-edge cap tiles catching sky blue highlights
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const tx = t * w * 0.34;
    const ty = h * (0.138 + Math.sin(t * Math.PI * 0.85) * 0.036 - t * t * 0.028);
    fillEllipseRgb(data, w, h, tx, ty, 3.1 * scale, 2.2 * scale, [138, 158, 188]);
    setPixel(data, w, h, tx - 0.5, ty - 1, [214, 232, 252]);
    fillEllipseRgb(data, w, h, tx, ty + 0.5, 1.4 * scale, 1.1 * scale, [38, 46, 66]);
  }
  drawLineRgb(data, w, h, 0, h * 0.535, w * 0.16, h * 0.365, [118, 82, 58], 0.92, 2.2 * scale);

  // 4. Lower-left courtyard veranda roof with warm timber rafters & shaded blue kumiko lattice
  const botLeftRoof: readonly Pt2[] = [
    [0, h * 0.52],
    [w * 0.28, h * 0.68],
    [w * 0.44, h * 0.79],
    [w * 0.33, h],
    [0, h],
  ];
  fillPolyRgb(data, w, h, botLeftRoof, (x, y) => {
    const coord = x * 0.68 - y * 0.48;
    const rafter = Math.sin(coord * 0.42);
    const purlin = Math.abs(((x * 0.3 + y * 0.85) % (24 * scale)) - 12 * scale) < 1.6 * scale;
    const grain = (fbm(x * 0.14, y * 0.14, 199) - 0.5) * 0.10;
    const shade = clamp01(0.18 + (rafter > 0.2 ? 0.26 : -0.05) + (purlin ? 0.14 : 0) + (y / h) * 0.10 + grain);
    return samplePaletteDither(WISTERIA_WOOD_RAMP, shade, x, y);
  });
  strokePolyRgb(data, w, h, botLeftRoof, [12, 10, 14], 0.96, 1.5 * scale);
  // Warm carved crossbeam highlight along lower-left eave
  drawLineRgb(data, w, h, 0, h * 0.52, w * 0.44, h * 0.79, [132, 92, 64], 0.78, 1.6 * scale);
  drawKumikoLattice(data, w, h, [
    [0, h * 0.72],
    [w * 0.16, h * 0.79],
    [w * 0.16, h],
    [0, h],
  ], scale, false);

  // 5. Lower-right sweeping upturned kawara roof with sculpted tubular tile ribs
  const rightTileSlope: readonly Pt2[] = [
    [w * 0.42, h * 0.77],
    [w * 0.70, h * 0.62],
    [w, h * 0.41],
    [w, h * 0.62],
    [w * 0.58, h * 0.90],
    [w * 0.42, h * 0.84],
  ];
  fillPolyRgb(data, w, h, rightTileSlope, (x, y) => {
    const rib = Math.cos((x + y * 0.86) * 0.46) * 0.5 + 0.5;
    const course = Math.abs(((y - x * 0.48 + 512) % (10 * scale))) < 1.1 * scale ? -0.18 : 0;
    const skyLit = (1 - y / h) * 0.22;
    const tVal = clamp01(0.14 + rib * 0.62 + skyLit + course);
    return samplePaletteDither(WISTERIA_TILE_RAMP, tVal, x, y);
  });
  strokePolyRgb(data, w, h, rightTileSlope, [12, 14, 22], 0.96, 1.5 * scale);

  const rightWoodUnder: readonly Pt2[] = [
    [w * 0.52, h * 0.84],
    [w, h * 0.54],
    [w, h],
    [w * 0.56, h],
  ];
  fillPolyRgb(data, w, h, rightWoodUnder, (x, y) => {
    const beam = Math.sin(x * 0.30 + y * 0.20) > 0.35;
    const grain = (fbm(x * 0.14, y * 0.14, 241) - 0.5) * 0.10;
    return samplePaletteDither(WISTERIA_WOOD_RAMP, clamp01(0.18 + (beam ? 0.24 : 0) + grain), x, y);
  });
  drawKumikoLattice(data, w, h, [
    [w * 0.66, h * 0.80],
    [w * 0.97, h * 0.61],
    [w * 0.99, h * 0.96],
    [w * 0.71, h],
  ], scale, true);

  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const tx = w * (0.43 + t * 0.57);
    const ty = h * (0.77 - t * 0.36 + Math.sin(t * Math.PI) * 0.042);
    fillEllipseRgb(data, w, h, tx, ty, 3.0 * scale, 2.2 * scale, [146, 168, 196]);
    setPixel(data, w, h, tx - 0.5, ty - 1, [224, 238, 255]);
    fillEllipseRgb(data, w, h, tx, ty + 0.5, 1.4 * scale, 1.1 * scale, [36, 44, 62]);
  }

  // Diagonal dark timber pergola beam across top-right supporting wisteria canopy
  const pergolaBeam: readonly Pt2[] = [
    [w * 0.44, 0],
    [w * 0.58, 0],
    [w, h * 0.28],
    [w, h * 0.39],
  ];
  fillPolyRgb(data, w, h, pergolaBeam, (x, y) => {
    const grain = (fbm(x * 0.18, y * 0.18, 251) - 0.5) * 0.20;
    return samplePaletteDither(WISTERIA_WOOD_RAMP, clamp01(0.24 + grain + (x > w * 0.70 ? 0.08 : 0)), x, y);
  });
  strokePolyRgb(data, w, h, pergolaBeam, [10, 8, 14], 0.95, 1.5 * scale);

  // Gnarled woody wisteria vine twisting gracefully across the pergola
  drawQuadraticTube(data, w, h, w * 0.96, h * 0.43, w * 0.74, h * 0.24, w * 0.54, h * 0.04, 5.2 * scale, 2.2 * scale, WISTERIA_WOOD_RAMP, -0.5, -0.6);
  drawQuadraticTube(data, w, h, w * 0.78, h * 0.27, w * 0.58, h * 0.26, w * 0.40, h * 0.16, 2.8 * scale, 0.9 * scale, WISTERIA_WOOD_RAMP, -0.4, -0.7);

  // 6. Airy painterly sunlit emerald-to-chartreuse wisteria foliage canopy
  const leafZones: readonly [number, number, number, number, number][] = [
    [0.48, 0.06, 0.15, 0.09, 11],
    [0.64, 0.09, 0.16, 0.10, 19],
    [0.82, 0.15, 0.16, 0.13, 29],
    [0.37, 0.15, 0.11, 0.07, 37],
    [0.58, 0.23, 0.13, 0.08, 47],
    [0.76, 0.29, 0.15, 0.10, 59],
    [0.92, 0.34, 0.12, 0.11, 83],
    [0.66, 0.44, 0.10, 0.07, 67],
    [0.80, 0.48, 0.10, 0.07, 73],
    [0.56, 0.68, 0.09, 0.07, 97],
  ];
  for (const [lx, ly, rx, ry, seed] of leafZones) {
    drawPainterlyFoliage(data, w, h, lx * w, ly * h, rx * w, ry * h, WISTERIA_LEAF_RAMP, -0.55, -0.60, seed, 14, [238, 246, 174]);
  }
}

function renderWisteriaCourtyard(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("wisteria-courtyard", w, h, (buf) => bakeWisteriaCourtyard(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 1: Gently drifting sunlit wispy cirrus clouds across cobalt sky gap
  for (let i = 0; i < 4; i++) {
    const cx = ((w * (0.28 + i * 0.12) + timeSec * (5 + i * 1.5) * scale) % (w * 0.60)) + w * 0.08;
    const cy = h * (0.28 + i * 0.08);
    const halfW = (18 + (i % 2) * 14) * scale;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx++) {
      const f = 1 - Math.abs(dx) / halfW;
      const py = cy + dx * -0.22;
      const px = cx + dx;
      const ipx = Math.round(px);
      const ipy = Math.round(py);
      if (ipx >= 0 && ipx < w && ipy >= 0 && ipy < h) {
        const bp = (ipy * w + ipx) * 4;
        // Only brighten pure sky blues so clouds drift naturally behind roofs/foliage!
        if (base[bp + 2] > base[bp] + 55 && base[bp + 2] > base[bp + 1] + 20) {
          blendPixel(data, w, h, ipx, ipy, [238, 246, 255], f * f * 0.24);
          blendPixel(data, w, h, ipx, ipy + 1, [224, 240, 255], f * f * 0.14);
        }
      }
    }
  }

  // Dynamic 2: Lush cascading tapered wisteria racemes swaying in a gentle wave breeze
  const racemes: readonly [number, number, number, number, number, number][] = [
    [0.34, 0.09, 0.25, 5.2, 0.3, 0.08],
    [0.38, 0.11, 0.18, 4.2, 1.4, 0.14],
    [0.44, 0.04, 0.32, 6.2, 2.1, 0.06],
    [0.49, 0.06, 0.28, 5.6, 0.7, 0.12],
    [0.54, 0.02, 0.35, 6.4, 1.9, 0.16],
    [0.59, 0.05, 0.29, 5.8, 3.0, 0.04],
    [0.64, 0.02, 0.31, 6.5, 1.1, 0.14],
    [0.69, 0.06, 0.34, 6.2, 2.4, 0.08],
    [0.75, 0.08, 0.30, 6.6, 0.5, 0.16],
    [0.82, 0.04, 0.29, 6.4, 1.7, 0.10],
    [0.89, 0.08, 0.27, 6.0, 2.8, 0.05],
    [0.52, 0.24, 0.26, 5.0, 1.2, 0.18],
    [0.58, 0.25, 0.30, 5.4, 2.5, 0.14],
    [0.64, 0.28, 0.25, 4.8, 0.8, 0.20],
    [0.71, 0.31, 0.27, 5.2, 1.6, 0.16],
    [0.78, 0.34, 0.23, 4.8, 2.9, 0.12],
    [0.86, 0.36, 0.21, 4.6, 0.4, 0.08],
    [0.60, 0.68, 0.15, 4.4, 1.5, 0.04],
    [0.67, 0.62, 0.18, 4.6, 2.3, 0.08],
    [0.76, 0.56, 0.19, 4.8, 0.9, 0.06],
    [0.86, 0.50, 0.20, 4.8, 1.8, 0.04],
    [0.93, 0.44, 0.22, 4.8, 2.6, 0.08],
  ];
  for (let i = 0; i < racemes.length; i++) {
    const [nx, ny, lenNorm, spread, phase, boost] = racemes[i];
    // Wave propagation across the pergola + subtle secondary flutter
    const sway = (Math.sin(timeSec * 1.4 + phase + nx * 2.4) * 4.8 + Math.sin(timeSec * 2.7 + i) * 1.1) * scale;
    drawWisteriaRaceme(
      data, w, h,
      nx * w, ny * h,
      lenNorm * h, spread * scale,
      sway, 400 + i * 29, boost, scale,
    );
  }

  // Dynamic 3: Drifting multi-size lavender & pale lilac petals
  const petalCount = 46;
  for (let i = 0; i < petalCount; i++) {
    const big = i % 7 === 0;
    const speedY = (big ? 24 : 13 + (i % 5) * 2.5) * scale;
    const speedX = (-8 + Math.sin(i * 1.9) * 5) * scale;
    const x0 = hash2(i, 5, 1501) * w;
    const y0 = hash2(i, 13, 1511) * h;
    const px = ((x0 + timeSec * speedX + Math.sin(timeSec * 1.5 + i) * 7 * scale) % w + w) % w;
    const py = ((y0 + timeSec * speedY) % h + h) % h;
    const col: RGB = i % 3 === 0 ? [246, 230, 255] : i % 2 === 0 ? [198, 154, 246] : [148, 96, 220];
    if (big) {
      const ang = timeSec * 2.2 + i;
      const dx = Math.cos(ang) * 2.8 * scale;
      const dy = Math.sin(ang) * 1.9 * scale;
      drawLineRgb(data, w, h, px - dx, py - dy, px + dx, py + dy, col, 0.94, Math.max(1.5, 2.0 * scale));
    } else {
      blendPixel(data, w, h, px, py, col, 0.92);
      blendPixel(data, w, h, px + 1, py, [236, 212, 255], 0.62);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 16: Crimson Maple Eaves ("Mái Cổ Lá Đỏ Hoàng Hôn")                */
/* -------------------------------------------------------------------------- */

const SUNSET_MAPLE_SKY_RAMP: readonly RGB[] = [
  [54, 62, 108],
  [104, 78, 126],
  [178, 86, 102],
  [228, 118, 76],
  [248, 168, 76],
  [255, 218, 112],
  [255, 248, 198],
];

const MAPLE_LEAF_RAMP: readonly RGB[] = [
  [48, 8, 12],
  [108, 16, 18],
  [174, 28, 22],
  [224, 52, 24],
  [248, 98, 32],
  [255, 166, 56],
];

const MAPLE_WOOD_RAMP: readonly RGB[] = [
  [12, 8, 12],
  [28, 18, 18],
  [54, 30, 24],
  [92, 48, 32],
  [152, 78, 42],
];

function drawAiryMapleCluster(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  backlitCenterX: number,
  backlitCenterY: number,
): void {
  const x0 = Math.max(0, Math.floor(cx - rx - 3));
  const x1 = Math.min(w - 1, Math.ceil(cx + rx + 3));
  const y0 = Math.max(0, Math.floor(cy - ry - 3));
  const y1 = Math.min(h - 1, Math.ceil(cy + ry + 3));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const n1 = fbm(x * 0.14 + seed, y * 0.14 - seed * 0.6, seed);
      const n2 = fbm(x * 0.36 - seed, y * 0.36 + seed * 0.4, seed + 41);
      const d = Math.hypot(dx, dy) + (n1 - 0.5) * 0.72;
      if (d <= 0.96 && (d < 0.52 || n2 > 0.40)) {
        const toSun = Math.hypot(x - backlitCenterX, y - backlitCenterY) / (w * 0.55);
        const rimGlow = clamp01(1 - toSun) * 0.55;
        const val = clamp01(0.24 + rimGlow + (d > 0.52 ? 0.24 : 0) + (n1 - 0.5) * 0.44 + (n2 - 0.5) * 0.32);
        setPixel(data, w, h, x, y, samplePaletteDither(MAPLE_LEAF_RAMP, val, x, y));
      }
    }
  }
}

function bakeCrimsonEavesSunset(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const sunCx = w * 0.45;
  const sunCy = h * 0.77;
  const sunR = Math.min(w, h) * 0.088;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const distSun = Math.hypot((x - sunCx) / (w * 0.56), (y - sunCy) / (h * 0.66));
      const skyBase = clamp01(0.06 + Math.pow(ny, 0.95) * 0.72 + Math.exp(-distSun * distSun * 2.4) * 0.42);
      let rgb = samplePaletteDither(SUNSET_MAPLE_SKY_RAMP, skyBase, x, y);

      const c1 = fbm(nx * 5.2 + 0.4, ny * 8.0 - 0.6, 1601);
      const c2 = fbm(nx * 11.5 - 1.1, ny * 14.0, 1613);
      const cloud = c1 * 0.64 + c2 * 0.36;
      if (cloud > 0.54 && ny < 0.76) {
        const amt = clamp01((cloud - 0.54) * 3.0);
        const litCloud = mixRgb([196, 86, 102], [255, 224, 134], clamp01(ny * 1.15 - distSun * 0.45));
        rgb = mixRgb(rgb, litCloud, amt > bayerAt(x, y) ? amt * 0.72 : amt * 0.32);
      }

      const sd = Math.hypot(x - sunCx, y - sunCy);
      if (sd < sunR * 2.2) {
        const g = Math.exp(-Math.pow(sd / (sunR * 1.35), 2));
        rgb = mixRgb(rgb, [255, 248, 206], g * 0.88);
      }
      if (sd <= sunR) {
        rgb = sd < sunR * 0.78 ? [255, 253, 232] : [255, 232, 146];
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  const farTemple: readonly Pt2[] = [
    [w * 0.14, h * 0.74],
    [w * 0.28, h * 0.68],
    [w * 0.40, h * 0.75],
    [w * 0.35, h * 0.88],
    [w * 0.16, h * 0.88],
  ];
  fillPolyRgb(data, w, h, farTemple, (_, y) => (y < h * 0.76 ? [54, 42, 54] : [36, 28, 34]));
  drawLineRgb(data, w, h, w * 0.14, h * 0.74, w * 0.28, h * 0.68, [238, 168, 92], 0.65, 1.5 * scale);
  drawLineRgb(data, w, h, w * 0.28, h * 0.68, w * 0.40, h * 0.75, [246, 188, 108], 0.72, 1.5 * scale);

  const farRightHall: readonly Pt2[] = [
    [w * 0.50, h * 0.72],
    [w * 0.69, h * 0.63],
    [w * 0.82, h * 0.66],
    [w * 0.80, h * 0.86],
    [w * 0.50, h * 0.86],
  ];
  fillPolyRgb(data, w, h, farRightHall, (_, y) => (y < h * 0.73 ? [46, 36, 46] : [64, 46, 48]));
  drawLineRgb(data, w, h, w * 0.50, h * 0.72, w * 0.69, h * 0.63, [252, 194, 108], 0.75, 1.5 * scale);

  drawAiryMapleCluster(data, w, h, w * 0.56, h * 0.86, w * 0.15, h * 0.11, 1637, sunCx, sunCy);
  drawAiryMapleCluster(data, w, h, w * 0.34, h * 0.88, w * 0.16, h * 0.10, 1657, sunCx, sunCy);
  drawAiryMapleCluster(data, w, h, w * 0.48, h * 0.94, w * 0.18, h * 0.08, 1667, sunCx, sunCy);

  drawQuadraticTube(data, w, h, w * 1.0, h * 0.32, w * 0.78, h * 0.25, w * 0.56, h * 0.14, 4.6 * scale, 1.0 * scale, MAPLE_WOOD_RAMP, -0.5, 0.6);
  drawQuadraticTube(data, w, h, w * 0.84, h * 0.27, w * 0.70, h * 0.36, w * 0.50, h * 0.42, 3.0 * scale, 0.8 * scale, MAPLE_WOOD_RAMP, -0.5, 0.6);
  drawQuadraticTube(data, w, h, w * 0.74, h * 0.24, w * 0.62, h * 0.16, w * 0.46, h * 0.12, 2.2 * scale, 0.6 * scale, MAPLE_WOOD_RAMP, -0.5, 0.6);

  const canopyDefs: readonly [number, number, number, number, number][] = [
    [0.64, 0.20, 0.16, 0.13, 1701],
    [0.82, 0.22, 0.18, 0.16, 1721],
    [0.74, 0.36, 0.17, 0.14, 1741],
    [0.58, 0.39, 0.14, 0.12, 1759],
    [0.89, 0.44, 0.16, 0.14, 1777],
    [0.49, 0.14, 0.13, 0.10, 1789],
    [0.68, 0.53, 0.14, 0.11, 1801],
    [0.53, 0.56, 0.11, 0.09, 1811],
  ];
  for (const [mx, my, rx, ry, seed] of canopyDefs) {
    drawAiryMapleCluster(data, w, h, mx * w, my * h, rx * w, ry * h, seed, sunCx, sunCy);
  }

  const topBeam: readonly Pt2[] = [
    [0, 0],
    [w, 0],
    [w, h * 0.15],
    [w * 0.72, h * 0.08],
    [w * 0.25, h * 0.09],
    [0, h * 0.14],
  ];
  fillPolyRgb(data, w, h, topBeam, (x, y) => {
    const groove = Math.abs(Math.sin(y * 0.42)) > 0.65;
    return samplePaletteDither(MAPLE_WOOD_RAMP, clamp01(0.14 + (groove ? 0.12 : 0) + (y > h * 0.07 ? 0.14 : 0)), x, y);
  });

  const leftWall: readonly Pt2[] = [
    [0, h * 0.12],
    [w * 0.18, h * 0.16],
    [w * 0.15, h],
    [0, h],
  ];
  fillPolyRgb(data, w, h, leftWall, (x, y) => {
    const nearEdge = x > w * 0.13;
    return samplePaletteDither(MAPLE_WOOD_RAMP, clamp01(0.12 + (nearEdge ? 0.28 : 0) + (y / h) * 0.08), x, y);
  });
  drawKumikoLattice(data, w, h, [
    [0, h * 0.42],
    [w * 0.13, h * 0.46],
    [w * 0.13, h * 0.96],
    [0, h * 0.96],
  ], scale, true);

  const leftCurvedEave: readonly Pt2[] = [
    [0, h * 0.12],
    [w * 0.24, h * 0.28],
    [w * 0.46, h * 0.34],
    [w * 0.38, h * 0.40],
    [w * 0.15, h * 0.44],
    [0, h * 0.38],
  ];
  fillPolyRgb(data, w, h, leftCurvedEave, (x, y) => {
    const rafter = Math.abs(Math.sin((x + y * 0.7) * 0.36)) > 0.62;
    const warmRim = y > h * 0.34 ? 0.26 : 0;
    return samplePaletteDither(MAPLE_WOOD_RAMP, clamp01(0.14 + (rafter ? 0.16 : 0) + warmRim), x, y);
  });
  strokePolyRgb(data, w, h, leftCurvedEave, [12, 8, 12], 0.96, 1.5 * scale);
  drawLineRgb(data, w, h, w * 0.15, h * 0.44, w * 0.46, h * 0.34, [248, 152, 68], 0.85, 1.5 * scale);

  const rightFrame: readonly Pt2[] = [
    [w * 0.76, h * 0.65],
    [w, h * 0.56],
    [w, h],
    [w * 0.76, h],
  ];
  fillPolyRgb(data, w, h, rightFrame, () => [20, 14, 16]);
  drawKumikoLattice(data, w, h, [
    [w * 0.84, h * 0.70],
    [w * 0.99, h * 0.64],
    [w * 0.99, h * 0.96],
    [w * 0.84, h],
  ], scale, true);

  const lx = w * 0.74;
  const ly = h * 0.83;
  fillPolyRgb(data, w, h, [
    [lx - 11 * scale, ly + 15 * scale],
    [lx + 11 * scale, ly + 15 * scale],
    [lx + 7 * scale, ly + 4 * scale],
    [lx - 7 * scale, ly + 4 * scale],
  ], () => [52, 46, 44]);
  fillPolyRgb(data, w, h, [
    [lx - 18 * scale, ly - 3 * scale],
    [lx, ly - 15 * scale],
    [lx + 18 * scale, ly - 3 * scale],
    [lx + 12 * scale, ly],
    [lx - 12 * scale, ly],
  ], (x) => (x < lx ? [116, 86, 62] : [48, 42, 42]));
  fillPolyRgb(data, w, h, [
    [lx - 8 * scale, ly],
    [lx + 8 * scale, ly],
    [lx + 8 * scale, ly + 9 * scale],
    [lx - 8 * scale, ly + 9 * scale],
  ], (x, y) => (Math.abs(x - lx) > 6 * scale || Math.abs(y - (ly + 4.5 * scale)) < 0.8 ? [34, 28, 28] : [255, 214, 118]));
  fillEllipseRgb(data, w, h, lx, ly - 16 * scale, 2.5 * scale, 2.8 * scale, [104, 80, 62]);

  drawLeafCluster(data, w, h, w * 0.16, h * 0.96, w * 0.18, h * 0.08, MAPLE_LEAF_RAMP, -0.4, -0.7, 1847, [255, 134, 48], 0.25);
  drawLeafCluster(data, w, h, w * 0.62, h * 0.96, w * 0.12, h * 0.07, [
    [16, 26, 18], [32, 48, 26], [62, 82, 36], [108, 128, 52],
  ], -0.4, -0.6, 1861);
}

function renderCrimsonEavesSunset(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("crimson-eaves-sunset", w, h, (buf) => bakeCrimsonEavesSunset(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 0: Drifting warm sunset cloud wisps across golden horizon gap
  for (let i = 0; i < 4; i++) {
    const cx = ((w * (0.14 + i * 0.14) + timeSec * (4.0 + i * 1.1) * scale) % (w * 0.56)) + w * 0.08;
    const cy = h * (0.28 + i * 0.085);
    const halfW = (20 + (i % 2) * 14) * scale;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx++) {
      const f = 1 - Math.abs(dx) / halfW;
      const ipx = Math.round(cx + dx);
      const ipy = Math.round(cy);
      if (ipx >= 0 && ipx < w && ipy >= 0 && ipy < h) {
        const bp = (ipy * w + ipx) * 4;
        // Brighten only open sky gradient (violet-gold sky, never dark wood eaves)
        if (base[bp] > 80 && base[bp + 2] > 60 && base[bp] < 248) {
          blendPixel(data, w, h, ipx, ipy, [255, 224, 152], f * f * 0.24);
          blendPixel(data, w, h, ipx, ipy + 1, [246, 174, 114], f * f * 0.14);
        }
      }
    }
  }

  const sunPulse = 0.72 + Math.sin(timeSec * 1.1) * 0.28;
  drawSoftGlow(data, w, h, w * 0.45, h * 0.77, 48 * scale, [255, 224, 128], 0.22 * sunPulse);

  const flicker = 0.8 + Math.sin(timeSec * 4.3) * 0.14 + Math.cos(timeSec * 7.1) * 0.06;
  const lx = w * 0.74;
  const ly = h * 0.83 + 4.5 * scale;
  drawSoftGlow(data, w, h, lx, ly, 28 * scale, [255, 186, 78], 0.36 * flicker);
  fillEllipseRgb(data, w, h, lx, ly, 4.2 * scale, 3.2 * scale, [255, 246, 198], 0.88 * flicker);

  const leafCount = 44;
  for (let i = 0; i < leafCount; i++) {
    const big = i % 7 === 0;
    const speedY = (big ? 26 : 14 + (i % 5) * 3) * scale;
    const speedX = (-12 + Math.sin(i * 2.1) * 8) * scale;
    const x0 = hash2(i, 7, 1901) * w;
    const y0 = hash2(i, 11, 1907) * h;
    const px = ((x0 + timeSec * speedX + Math.sin(timeSec * 1.7 + i) * 9 * scale) % w + w) % w;
    const py = ((y0 + timeSec * speedY) % h + h) % h;
    const ang = timeSec * (2.0 + (i % 4) * 0.5) + i;
    const col: RGB = i % 4 === 0 ? [255, 146, 42] : i % 2 === 0 ? [232, 46, 26] : [188, 22, 22];
    if (big) {
      const r = 4.5 * scale;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const pts: readonly Pt2[] = [
        [px + c * r, py + s * r],
        [px - s * r * 0.55, py + c * r * 0.55],
        [px - c * r * 0.8, py - s * r * 0.8],
        [px + s * r * 0.6, py - c * r * 0.6],
      ];
      fillPolyRgb(data, w, h, pts, () => col, 0.96);
      drawLineRgb(data, w, h, px, py, px - c * r * 1.1, py - s * r * 1.1, [255, 206, 108], 0.55, 1);
    } else {
      blendPixel(data, w, h, px, py, col, 0.92);
      blendPixel(data, w, h, px + Math.cos(ang) * 1.5, py + Math.sin(ang) * 1.5, [255, 134, 52], 0.72);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 17: Sunlit Sky Ruins ("Cột Đá Cổ Đón Nắng")                       */
/* -------------------------------------------------------------------------- */

const RUIN_SKY_RAMP: readonly RGB[] = [
  [124, 184, 232],
  [164, 212, 244],
  [208, 232, 246],
  [244, 242, 224],
  [255, 248, 212],
];

// Rich travertine: cool violet-slate shadows -> warm sandstone -> sunlit amber gold
const RUIN_TRAVERTINE_RAMP: readonly RGB[] = [
  [66, 62, 74],
  [104, 96, 102],
  [148, 128, 112],
  [192, 160, 124],
  [226, 194, 144],
  [248, 224, 176],
  [255, 246, 212],
];

const RUIN_GRASS_RAMP: readonly RGB[] = [
  [20, 44, 42],
  [44, 78, 52],
  [84, 124, 58],
  [138, 170, 74],
  [198, 208, 106],
  [244, 238, 156],
];

const RUIN_VINE_RAMP: readonly RGB[] = [
  [20, 42, 32],
  [44, 78, 44],
  [82, 126, 56],
  [138, 176, 78],
  [206, 224, 118],
  [242, 246, 164],
];

function drawStoneColumn(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  topY: number,
  botY: number,
  halfW: number,
  lightFromLeft: number,
  seed: number,
  hazeMix = 0,
): void {
  const y0 = Math.max(0, Math.floor(topY));
  const y1 = Math.min(h - 1, Math.ceil(botY));
  const span = Math.max(1, botY - topY);
  const flutes = halfW >= 18 ? 11 : halfW >= 10 ? 9 : 7;
  for (let y = y0; y <= y1; y++) {
    const t = (y - topY) / span;
    // Classical Doric entasis: gentle outward swell, slight taper near top
    const hw = halfW * (0.91 + 0.11 * t + Math.sin(t * Math.PI) * 0.035);
    const drumPeriod = Math.max(14, Math.round(halfW * 1.45));
    const drumPhase = (y + seed * 7) % drumPeriod;
    const drumSeam = drumPhase < 1.2 || drumPhase > drumPeriod - 0.8;
    const x0 = Math.max(0, Math.floor(cx - hw - 2));
    const x1 = Math.min(w - 1, Math.ceil(cx + hw + 2));
    for (let x = x0; x <= x1; x++) {
      const f = (x - cx) / Math.max(1, hw);
      if (Math.abs(f) > 1.0) continue;
      // Subtle weathered notch chips along edges
      const edgeChip = fbm(x * 0.25, y * 0.22, seed + 17);
      if (Math.abs(f) > 0.88 && edgeChip > 0.72) continue;

      const nz = Math.sqrt(Math.max(0, 1 - f * f));
      // Distinct vertical fluted grooves catching sunlight on one side & cool shadow on the other
      const fluteWave = Math.cos(f * Math.PI * flutes);
      const fluteShade = fluteWave * (0.09 + 0.04 * (1 - Math.abs(f))) + Math.sin(f * Math.PI * flutes) * 0.04 * -lightFromLeft;
      const grain = (fbm(x * 0.16, y * 0.11, seed) - 0.5) * 0.26;
      const crack = Math.abs(fbm(x * 0.09 + y * 0.06, y * 0.14, seed + 53) - 0.5) < 0.018 ? -0.18 : 0;
      // Backlit golden morning rim highlight on sun-facing edge!
      const rim = (f * -lightFromLeft > 0.66) ? (f * -lightFromLeft - 0.66) * 0.95 : 0;
      // Subtle soft moss staining near column base & upper cornice shadow
      const topAO = t < 0.08 ? -(0.08 - t) * 2.1 : 0;
      const lit = clamp01(
        0.42 + f * -0.44 * lightFromLeft + nz * 0.20 + fluteShade + grain + crack + rim + topAO - (drumSeam ? 0.18 : 0),
      );
      let col = samplePaletteDither(RUIN_TRAVERTINE_RAMP, lit, x, y);
      // Warm orange-ochre morning bounce on sunlit face vs cool blue-violet shadow wash
      if (hazeMix < 0.25) {
        const sunSide = clamp01(-f * lightFromLeft * 0.5 + 0.2);
        col = mixRgb(col, [255, 226, 166], sunSide * 0.16);
        const shadSide = clamp01(f * lightFromLeft * 0.5);
        col = mixRgb(col, [96, 102, 134], shadSide * 0.18);
      }
      // Clinging weathered moss flecks creeping near bottom drums or top under cornice
      if ((t < 0.22 || t > 0.80) && hazeMix < 0.25) {
        const mNoise = fbm(x * 0.20, y * 0.20, seed + 89);
        if (mNoise > 0.64) {
          col = mixRgb(col, samplePaletteDither(RUIN_VINE_RAMP, clamp01(0.32 + sunRimBias(f, lightFromLeft)), x, y), 0.72);
        }
      }
      if (hazeMix > 0) {
        col = mixRgb(col, [254, 245, 218], hazeMix);
      }
      setPixel(data, w, h, x, y, col);
    }
  }
}

function sunRimBias(f: number, lightFromLeft: number): number {
  return clamp01(0.3 - f * lightFromLeft * 0.4);
}

function drawBrokenLintel(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  pts: readonly Pt2[],
  lightBiasTop: number,
  seed: number,
  hazeMix = 0,
): void {
  fillPolyRgb(data, w, h, pts, (x, y) => {
    const tex = (fbm(x * 0.14, y * 0.12, seed) - 0.5) * 0.30;
    const blockX = Math.floor(x / 18) % 2 === 0 ? 0.05 : -0.04;
    const crack = Math.abs(fbm(x * 0.10, y * 0.15, seed + 31) - 0.5) < 0.019 ? -0.18 : 0;
    const ySpan = Math.max(1, pts[3][1] - pts[0][1]);
    const ny = clamp01((y - pts[0][1]) / ySpan);
    const val = clamp01(lightBiasTop + (0.45 - ny) * 0.46 + tex + blockX + crack);
    let col = samplePaletteDither(RUIN_TRAVERTINE_RAMP, val, x, y);
    if (ny > 0.72) col = mixRgb(col, [86, 92, 122], 0.24);
    else if (ny < 0.22) col = mixRgb(col, [255, 232, 174], 0.20);
    if (hazeMix > 0) col = mixRgb(col, [254, 245, 218], hazeMix);
    return col;
  });
}

function drawTravelerSilhouette(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  bx: number,
  by: number,
  height: number,
  cloakCol: RGB,
  hairCol: RGB,
  accentCol: RGB,
  kind: "mage" | "elf" | "ranger",
): void {
  const s = height / 46;
  // Soft morning contact shadow stretching lower-right away from the sunrise
  fillEllipseRgb(data, w, h, bx + 6.5 * s, by + 1, 9.5 * s, 2.2 * s, [26, 48, 40], 0.46);
  fillEllipseRgb(data, w, h, bx + 1 * s, by + 0.5, 4.5 * s, 1.2 * s, [18, 34, 28], 0.52);

  // Tapered legs & boots
  drawLineRgb(data, w, h, bx - 2.0 * s, by - 14 * s, bx - 1.5 * s, by - 3 * s, [44, 38, 48], 1, Math.max(1.6, 2.1 * s));
  drawLineRgb(data, w, h, bx + 1.8 * s, by - 14 * s, bx + 2.8 * s, by - 3 * s, [36, 32, 44], 1, Math.max(1.6, 2.1 * s));
  drawLineRgb(data, w, h, bx - 1.8 * s, by - 5.5 * s, bx - 1.5 * s, by, [96, 66, 44], 1, Math.max(1.8, 2.4 * s));
  drawLineRgb(data, w, h, bx + 2.2 * s, by - 5.5 * s, bx + 2.9 * s, by, [72, 48, 34], 1, Math.max(1.8, 2.4 * s));

  if (kind === "mage") {
    // Graceful billowing dark plum-charcoal cloak with warm rim highlight
    const robePts: readonly Pt2[] = [
      [bx - 4.0 * s, by - 31 * s],
      [bx + 4.2 * s, by - 31 * s],
      [bx + 7.8 * s, by - 5 * s],
      [bx + 1.2 * s, by - 3 * s],
      [bx - 9.8 * s, by - 6.5 * s],
    ];
    fillPolyRgb(data, w, h, robePts, (x) => {
      const fold = Math.sin((x - bx) * 0.9) * 0.5 + 0.5;
      if (x < bx - 1.6 * s) return mixRgb(cloakCol, [242, 224, 206], 0.28 + fold * 0.14);
      return mixRgb(cloakCol, [24, 18, 34], fold * 0.35);
    });
    // Soft violet hair billowing naturally in morning breeze
    drawQuadraticTube(data, w, h, bx - 1 * s, by - 35 * s, bx - 9.5 * s, by - 29 * s, bx - 16.5 * s, by - 22 * s, 2.8 * s, 0.7 * s, [
      [68, 42, 98], hairCol, accentCol,
    ], -0.5, -0.6);
    drawQuadraticTube(data, w, h, bx + 1 * s, by - 34 * s, bx - 4.5 * s, by - 26 * s, bx - 10.5 * s, by - 19 * s, 2.2 * s, 0.6 * s, [
      [68, 42, 98], hairCol, accentCol,
    ], -0.5, -0.6);
  } else if (kind === "elf") {
    // Pleated ivory-and-gold travel coat catching sky-blue shadow & sunrise rim
    const skirtPts: readonly Pt2[] = [
      [bx - 4.0 * s, by - 23 * s],
      [bx + 4.0 * s, by - 23 * s],
      [bx + 8.6 * s, by - 10.5 * s],
      [bx - 7.8 * s, by - 10.5 * s],
    ];
    fillPolyRgb(data, w, h, skirtPts, (x, y) => {
      const fold = Math.sin((x - bx) * 0.95) * 0.5 + 0.5;
      if (y > by - 12.6 * s) return x < bx ? [242, 208, 108] : [196, 166, 86];
      return x < bx ? mixRgb([238, 242, 250], [255, 252, 240], fold) : mixRgb([172, 196, 224], [202, 220, 240], fold);
    });
    const capePts: readonly Pt2[] = [
      [bx - 5.4 * s, by - 31 * s],
      [bx + 5.4 * s, by - 31 * s],
      [bx + 8.4 * s, by - 21.8 * s],
      [bx - 7.6 * s, by - 21.8 * s],
    ];
    fillPolyRgb(data, w, h, capePts, (x, y) => {
      if (y > by - 23.8 * s) return x < bx ? [246, 212, 108] : [206, 174, 88];
      return x < bx ? [255, 253, 246] : [192, 214, 236];
    });
    // Small leather satchel with brass buckle
    fillPolyRgb(data, w, h, [
      [bx - 9.0 * s, by - 18.5 * s],
      [bx - 4.5 * s, by - 18.5 * s],
      [bx - 4.5 * s, by - 11.2 * s],
      [bx - 9.0 * s, by - 11.2 * s],
    ], (x, y) => (y < by - 17 * s ? [152, 92, 52] : x < bx - 6.8 * s ? [128, 74, 42] : [96, 54, 32]));
    setPixel(data, w, h, bx - 6.8 * s, by - 15 * s, [238, 206, 118]);
    // Delicate silver twintails
    drawQuadraticTube(data, w, h, bx + 2 * s, by - 34 * s, bx + 8.2 * s, by - 28 * s, bx + 11.2 * s, by - 17 * s, 1.8 * s, 0.5 * s, [
      [164, 184, 216], hairCol, [252, 254, 255],
    ], -0.4, -0.5);
    drawQuadraticTube(data, w, h, bx - 2 * s, by - 34 * s, bx - 6 * s, by - 29 * s, bx - 8 * s, by - 21 * s, 1.5 * s, 0.5 * s, [
      [164, 184, 216], hairCol, [252, 254, 255],
    ], -0.4, -0.5);
  } else {
    // Rugged rust-crimson ranger coat with shoulder mantle & battle-axe
    const tunicPts: readonly Pt2[] = [
      [bx - 5.0 * s, by - 31 * s],
      [bx + 5.0 * s, by - 31 * s],
      [bx + 6.4 * s, by - 13.8 * s],
      [bx - 5.8 * s, by - 13.8 * s],
    ];
    fillPolyRgb(data, w, h, tunicPts, (x, y) => {
      if (y > by - 19 * s && y < by - 17.5 * s) return [64, 44, 36];
      return x < bx ? [214, 108, 62] : cloakCol;
    });
    // Slung iron battle-axe
    drawLineRgb(data, w, h, bx - 5.8 * s, by - 14.5 * s, bx + 7.2 * s, by - 32.5 * s, [58, 56, 66], 1, Math.max(1.5, 1.9 * s));
    fillPolyRgb(data, w, h, [
      [bx + 4.4 * s, by - 33.5 * s],
      [bx + 10.6 * s, by - 28.5 * s],
      [bx + 6.0 * s, by - 24.0 * s],
      [bx + 3.8 * s, by - 27.5 * s],
    ], (x) => (x > bx + 8 * s ? [174, 184, 198] : [86, 92, 108]));
  }
  // Head & sunlit hair cap
  fillEllipseRgb(data, w, h, bx, by - 35.5 * s, 3.4 * s, 3.6 * s, [242, 224, 210]);
  fillEllipseRgb(data, w, h, bx, by - 37.0 * s, 4.2 * s, 3.2 * s, hairCol);
  blendPixel(data, w, h, bx - 3.0 * s, by - 37.8 * s, [255, 248, 216], 0.92);
}

function bakeAncientSkyRuins(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const sunX = w * 0.34;
  const sunY = h * 0.48;

  // 1. Radiant morning sunrise sky pouring warmly through the stone arch
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const sunGlow = Math.exp(-Math.pow((x - sunX) / (w * 0.46), 2) - Math.pow((y - sunY) / (h * 0.44), 2));
      const softCloud = (fbm(nx * 5.2, ny * 8.5, 1693) - 0.5) * 0.08 * (1 - ny);
      const skyVal = clamp01(ny * 0.64 + sunGlow * 0.56 + (0.5 - nx) * 0.08 + softCloud);
      const rgb = samplePaletteDither(RUIN_SKY_RAMP, skyVal, x, y);
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // 2. Distant sunlit hazy colonnade temple row
  drawStoneColumn(data, w, h, w * 0.42, h * 0.49, h * 0.78, 8.5 * scale, 1.0, 1711, 0.52);
  drawStoneColumn(data, w, h, w * 0.56, h * 0.46, h * 0.78, 9.5 * scale, 1.0, 1723, 0.46);
  drawStoneColumn(data, w, h, w * 0.69, h * 0.47, h * 0.78, 9.5 * scale, 1.0, 1733, 0.44);
  drawBrokenLintel(data, w, h, [
    [w * 0.37, h * 0.46], [w * 0.74, h * 0.43], [w * 0.74, h * 0.50], [w * 0.37, h * 0.52],
  ], 0.68, 1741, 0.48);

  // 3. Midground grand broken Doric arch & weathered entablature
  drawStoneColumn(data, w, h, w * 0.31, h * 0.30, h * 0.79, 12.5 * scale, 1.12, 1747, 0.14);
  drawStoneColumn(data, w, h, w * 0.53, h * 0.24, h * 0.79, 13.5 * scale, 1.06, 1759, 0.12);
  // Classical stepped Doric capitals (echinus + abacus)
  for (const [cxN, yN, hwN, seed] of [[0.31, 0.30, 0.048, 1761], [0.53, 0.24, 0.052, 1769]]) {
    drawBrokenLintel(data, w, h, [
      [w * (cxN - hwN), h * (yN - 0.030)], [w * (cxN + hwN), h * (yN - 0.030)],
      [w * (cxN + hwN * 0.90), h * (yN + 0.008)], [w * (cxN - hwN * 0.90), h * (yN + 0.008)],
    ], 0.64, seed, 0.12);
  }
  // Broken irregular stone architrave spanning midground arch
  drawBrokenLintel(data, w, h, [
    [w * 0.255, h * 0.225],
    [w * 0.34, h * 0.185],
    [w * 0.44, h * 0.175],
    [w * 0.565, h * 0.155],
    [w * 0.595, h * 0.245],
    [w * 0.585, h * 0.275],
    [w * 0.268, h * 0.315],
  ], 0.56, 1777, 0.10);

  // 4. Hero towering right fluted Doric column + monumental crumbling architrave
  drawStoneColumn(data, w, h, w * 0.79, h * 0.20, h * 0.85, 24.5 * scale, 1.18, 1789, 0);
  // Stepped classical capital
  drawBrokenLintel(data, w, h, [
    [w * 0.688, h * 0.168], [w * 0.892, h * 0.168],
    [w * 0.874, h * 0.205], [w * 0.706, h * 0.205],
  ], 0.62, 1795, 0);
  // Monumental chipped architrave beam with recessed triglyph detail
  drawBrokenLintel(data, w, h, [
    [w * 0.56, h * 0.082],
    [w * 0.67, h * 0.042],
    [w * 0.77, h * 0.024],
    [w * 0.99, h * 0.046],
    [w * 0.99, h * 0.184],
    [w * 0.585, h * 0.194],
    [w * 0.555, h * 0.140],
  ], 0.52, 1801, 0);
  // Classical recessed triglyph grooves along hero architrave face
  for (let i = 0; i < 6; i++) {
    const gx = w * (0.65 + i * 0.056);
    const gyTop = h * (0.095 + (i * 0.002));
    drawLineRgb(data, w, h, gx, gyTop, gx, gyTop + 14 * scale, [74, 70, 78], 0.42, 1.4 * scale);
    drawLineRgb(data, w, h, gx + 3 * scale, gyTop, gx + 3 * scale, gyTop + 14 * scale, [255, 236, 182], 0.34, 1);
  }

  // Organic clinging moss cushions along broken stone ledges (continuous, NOT dotted balls!)
  const mossDrifts: readonly [number, number, number, number, number][] = [
    [0.62, 0.075, 0.085, 0.026, 1823],
    [0.69, 0.056, 0.075, 0.024, 1827],
    [0.78, 0.036, 0.082, 0.025, 1829],
    [0.32, 0.212, 0.072, 0.024, 1831],
    [0.39, 0.194, 0.078, 0.024, 1837],
    [0.71, 0.192, 0.052, 0.028, 1847],
    [0.12, 0.032, 0.110, 0.044, 1871],
  ];
  for (const [mx, my, rx, ry, seed] of mossDrifts) {
    drawLeafCluster(data, w, h, w * mx, h * my, w * rx, h * ry, RUIN_VINE_RAMP, -0.5, -0.75, seed, [246, 248, 178], 0.14);
  }

  // 5. Massive framing foreground-left Doric column with cascading sunlit ivy crest
  drawStoneColumn(data, w, h, w * 0.055, 0, h * 0.89, 34 * scale, -0.35, 1861, 0);
  drawLeafCluster(data, w, h, w * 0.12, h * 0.038, w * 0.11, h * 0.046, RUIN_VINE_RAMP, 0.55, -0.35, 1871, [246, 248, 172], 0.14);

  // 6. Smooth undulating sunlit hillside meadow with diagonal shadow & grass grain
  for (let y = Math.floor(h * 0.67); y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const hillY = h * (0.715 + Math.sin(nx * Math.PI * 1.15 - 0.5) * 0.045 + (nx - 0.45) * 0.065);
      if (y < hillY) continue;
      const depth = (y - hillY) / Math.max(1, h - hillY);
      const tex = fbm(nx * 30, depth * 24, 1889);
      const shadowCoord = nx - depth * 0.34;
      const sunMask = smoothstep(0.12, 0.46, shadowCoord);
      const shade = clamp01(0.22 + sunMask * 0.48 + (1 - depth) * 0.14 + (tex - 0.5) * 0.28);
      setPixel(data, w, h, x, y, samplePaletteDither(RUIN_GRASS_RAMP, shade, x, y));
    }
  }

  // Lush short grass blades sweeping gently along the sunlit slope
  for (let i = 0; i < 110; i++) {
    const gx = hash2(i, 3, 1901) * w;
    const nx = gx / w;
    const hillY = h * (0.715 + Math.sin(nx * Math.PI * 1.15 - 0.5) * 0.045 + (nx - 0.45) * 0.065);
    const depth = Math.pow(hash2(i, 9, 1907), 0.72);
    const gy = hillY + 2 + depth * (h - hillY - 4);
    const gh = (2.5 + depth * 5.2) * scale;
    const sunlit = nx - depth * 0.34 > 0.32;
    drawLineRgb(data, w, h, gx, gy, gx + 1.5 * scale, gy - gh, sunlit ? [196, 212, 102] : [56, 98, 56], 0.78, 1);
  }

  // 7. Terrarium-grade wildflower carpet: lush cobalt-blue foreground spilling into sunlit meadow!
  const flowerCount = Math.round((w * h) / 68);
  for (let i = 0; i < flowerCount; i++) {
    const fx = Math.floor(hash2(i, 7, 1913) * w);
    const nx = fx / w;
    const hillY = h * (0.715 + Math.sin(nx * Math.PI * 1.15 - 0.5) * 0.045 + (nx - 0.45) * 0.065);
    const depth = Math.pow(hash2(i, 13, 1931), 0.72);
    const fy = Math.floor(hillY + 2 + depth * (h - hillY - 3));
    const density = nx < 0.46 ? 1.0 : smoothstep(0.88, 0.32, nx) * 0.48;
    if (hash2(i, 19, 1949) > density) continue;
    const pick = i % 9;
    let pCol: RGB;
    let pHi: RGB;
    let cCol: RGB = [255, 240, 152];
    if (pick === 0 || pick === 1 || pick === 2) {
      pCol = [34, 92, 206];
      pHi = [118, 182, 255];
    } else if (pick === 3 || pick === 4) {
      pCol = [68, 132, 236];
      pHi = [164, 212, 255];
    } else if (pick === 5 || pick === 6) {
      pCol = [126, 128, 224];
      pHi = [208, 210, 255];
    } else if (pick === 7) {
      pCol = [255, 226, 108];
      pHi = [255, 248, 182];
      cCol = [224, 152, 48];
    } else {
      pCol = [242, 246, 255];
      pHi = [255, 255, 255];
    }
    const sz = depth > 0.68 && i % 2 === 0 ? 1.95 * scale * 0.80 : depth > 0.38 ? 1.35 : 1.0;
    drawWildflowerBlossom(data, w, h, fx, fy, sz, pCol, pHi, cCol, [24, 52, 58], depth > 0.56 && i % 3 === 0);
  }

  // 8. Three harmoniously proportioned cloaked travelers facing the sunlit ancient archway
  drawTravelerSilhouette(data, w, h, w * 0.35, h * 0.785, 46 * scale, [46, 36, 56], [156, 98, 198], [228, 178, 252], "mage");
  drawTravelerSilhouette(data, w, h, w * 0.50, h * 0.865, 50 * scale, [186, 212, 236], [234, 242, 252], [255, 244, 212], "elf");
  drawTravelerSilhouette(data, w, h, w * 0.63, h * 0.775, 44 * scale, [168, 76, 44], [198, 72, 42], [238, 148, 86], "ranger");
}

function renderAncientSkyRuins(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("ancient-sky-ruins", w, h, (buf) => bakeAncientSkyRuins(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 1: Pulsing golden sunrise bloom & soft diagonal morning sunbeams through archway
  const pulse = 0.72 + Math.sin(timeSec * 0.9) * 0.28;
  drawSoftGlow(data, w, h, w * 0.34, h * 0.48, 62 * scale, [255, 246, 206], 0.16 * pulse);
  const rayAlpha = 0.08 * pulse;
  for (let y = Math.floor(h * 0.16); y < Math.floor(h * 0.84); y += 2) {
    const ny = y / h;
    const cxBeam = Math.floor((0.28 + ny * 0.38) * w);
    const halfW = Math.floor(w * 0.055);
    for (let x = Math.max(0, cxBeam - halfW); x <= Math.min(w - 1, cxBeam + halfW); x += 2) {
      const dist = Math.abs(x - cxBeam) / halfW;
      blendPixel(data, w, h, x, y, [255, 246, 198], (1 - dist * dist) * rayAlpha);
    }
  }

  // Dynamic 2: Swaying hanging leafy ivy vines cascading from broken architraves & left column
  const vines: readonly [number, number, number, number][] = [
    [0.61, 0.11, 0.22, 0.4],
    [0.64, 0.11, 0.29, 1.2],
    [0.67, 0.12, 0.19, 2.0],
    [0.72, 0.19, 0.16, 2.8],
    [0.13, 0.06, 0.24, 0.8],
    [0.16, 0.05, 0.18, 1.7],
    [0.19, 0.04, 0.13, 2.5],
    [0.34, 0.23, 0.16, 2.9],
    [0.38, 0.22, 0.12, 3.6],
  ];
  for (let i = 0; i < vines.length; i++) {
    const [vx, vy, lenNorm, ph] = vines[i];
    const len = lenNorm * h;
    for (let s = 0; s <= Math.ceil(len); s += 2) {
      const t = s / len;
      const px = vx * w + Math.sin(timeSec * 1.55 + ph + t * 2.2) * t * t * 6.5 * scale;
      const py = vy * h + s;
      setPixel(data, w, h, px, py, [56, 98, 48]);
      if (s % 6 === 0) {
        const lCol: RGB = s % 12 === 0 ? [206, 224, 118] : [126, 168, 74];
        setPixel(data, w, h, px - 1.5 * scale, py, lCol);
        setPixel(data, w, h, px + 1.5 * scale, py + 1, [82, 126, 56]);
      }
    }
  }

  // Dynamic 3: Subtle breeze sway on mage's flowing violet ribbon & elf's silver twintail tips
  const wave = Math.sin(timeSec * 2.6) * 2.2 * scale;
  const mageBx = w * 0.35;
  const mageBy = h * 0.785;
  const ms = (46 * scale) / 46;
  drawLineRgb(data, w, h, mageBx - 12 * ms, mageBy - 26 * ms, mageBx - 19 * ms, mageBy - 21 * ms + wave, [214, 162, 246], 0.85, Math.max(1, 1.5 * ms));

  // Dynamic 4: Soaring distant birds gliding smoothly across sky
  for (let i = 0; i < 6; i++) {
    const gx = ((hash2(i, 3, 1951) * w + timeSec * (11 + i * 1.8) * scale) % (w + 24)) - 12;
    const gy = h * (0.10 + hash2(i, 7, 1973) * 0.17) + Math.sin(timeSec * 1.8 + i) * 3.2 * scale;
    const flap = Math.sin(timeSec * 5.2 + i * 1.4) * 1.8 * scale;
    drawLineRgb(data, w, h, gx - 3.6 * scale, gy - flap, gx, gy, [84, 112, 148], 0.78, 1);
    drawLineRgb(data, w, h, gx, gy, gx + 3.6 * scale, gy - flap, [84, 112, 148], 0.78, 1);
  }

  // Dynamic 5: Drifting cobalt petals & warm sunrise pollen motes
  for (let i = 0; i < 38; i++) {
    const mx = ((hash2(i, 5, 1987) * w + timeSec * (8 + (i % 4) * 2.2) * scale) % w + w) % w;
    const my = ((hash2(i, 11, 1993) * h + Math.sin(timeSec * 1.2 + i) * 8 * scale - timeSec * 4.5 * scale) % h + h) % h;
    const isBlue = i % 3 !== 0;
    const col: RGB = isBlue ? [78, 154, 248] : [255, 248, 196];
    blendPixel(data, w, h, mx, my, col, 0.90);
    if (isBlue && i % 5 === 0) blendPixel(data, w, h, mx + 1, my, [164, 212, 255], 0.72);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 18: Crescent Starlit Sky ("Trăng Khuyết Biển Mây")                */
/* -------------------------------------------------------------------------- */

const STARLIT_CLOUD_RAMP: readonly RGB[] = [
  [3, 5, 11],
  [8, 14, 24],
  [18, 28, 44],
  [36, 52, 72],
  [66, 86, 108],
  [104, 128, 150],
  [154, 178, 198],
  [214, 230, 244],
];

function bakeCrescentCloudSea(w: number, h: number, data: Uint8ClampedArray): void {
  const moonCx = w * 0.56;
  const moonCy = h * 0.21;
  const moonR = Math.min(w, h) * 0.095;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;

      const vaultOpen = Math.exp(-Math.pow((nx - 0.55) / 0.34, 2) - Math.pow((ny - 0.28) / 0.44, 2));
      const n1 = fbm(nx * 5.2 + Math.sin(ny * 3.0) * 0.45, ny * 4.4 - 0.3, 2111);
      const n2 = fbm(nx * 11.5 - 1.2, ny * 9.5 + 0.8, 2129);
      const n3 = fbm(nx * 24.0 + 2.1, ny * 20.0 - 1.1, 2137);
      const cloudMass = n1 * 0.55 + n2 * 0.30 + n3 * 0.15;

      const flankBias = Math.pow(Math.abs(nx - 0.54) * 1.48, 1.35) * 0.46 + ny * 0.24 - vaultOpen * 0.32;
      const d = cloudMass + flankBias;

      let rgb: RGB;
      if (d > 0.62) {
        const distMoon = Math.hypot(x - moonCx, y - moonCy) / (w * 0.6);
        const rimHighlight = clamp01(1 - distMoon) * 0.46 + (d < 0.72 ? 0.22 : 0);
        const shade = clamp01(0.18 + (d - 0.62) * 1.15 + rimHighlight + (n3 - 0.5) * 0.32);
        rgb = samplePaletteDither(STARLIT_CLOUD_RAMP, shade, x, y);
      } else {
        const swirl = fbm(nx * 7.5 + ny * 5.2, ny * 14.0 - nx * 4.0, 2153);
        const streak = swirl > 0.68 ? (swirl - 0.68) * 1.45 : 0;
        const val = clamp01(0.02 + ny * 0.08 + streak * 0.42);
        rgb = samplePaletteDither(STARLIT_CLOUD_RAMP, val, x, y);
      }

      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  drawSoftGlow(data, w, h, moonCx, moonCy, moonR * 3.4, [154, 192, 232], 0.28);
  drawSoftGlow(data, w, h, moonCx, moonCy, moonR * 1.8, [224, 240, 255], 0.38);

  const dustCount = Math.round((w * h) / 240);
  for (let i = 0; i < dustCount; i++) {
    const sx = Math.floor(hash2(i, 7, 2203) * w);
    const sy = Math.floor(hash2(i, 13, 2207) * h);
    const p = (sy * w + sx) * 4;
    if (data[p] > 42) continue;
    if (Math.hypot(sx - moonCx, sy - moonCy) < moonR * 1.15) continue;
    const bright = hash2(i, 19, 2213);
    if (bright > 0.68) {
      setPixel(data, w, h, sx, sy, i % 4 === 0 ? [196, 224, 255] : [234, 240, 250]);
    } else {
      blendPixel(data, w, h, sx, sy, [144, 168, 206], 0.62);
    }
  }

  // Razor-sharp Crescent Moon
  const cutCx = moonCx + moonR * 0.42;
  const cutCy = moonCy - moonR * 0.32;
  const cutR = moonR * 0.88;
  for (let y = Math.floor(moonCy - moonR - 2); y <= Math.ceil(moonCy + moonR + 2); y++) {
    for (let x = Math.floor(moonCx - moonR - 2); x <= Math.ceil(moonCx + moonR + 2); x++) {
      const dOuter = Math.hypot(x - moonCx, y - moonCy);
      if (dOuter > moonR + 0.6) continue;
      const dInner = Math.hypot(x - cutCx, y - cutCy);
      const maskOuter = clamp01(moonR + 0.5 - dOuter);
      const maskInner = clamp01(dInner - (cutR - 0.5));
      const a = maskOuter * maskInner;
      if (a > 0.05) {
        const col: RGB = a > 0.72 ? [250, 253, 255] : [198, 222, 246];
        blendPixel(data, w, h, x, y, col, a);
      }
    }
  }
}

function renderCrescentCloudSea(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("crescent-cloud-sea", w, h, (buf) => bakeCrescentCloudSea(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const moonCx = w * 0.56;
  const moonCy = h * 0.21;
  const moonR = Math.min(w, h) * 0.095;

  const haloPulse = 0.7 + Math.sin(timeSec * 1.2) * 0.3;
  drawSoftGlow(data, w, h, moonCx, moonCy, moonR * 2.5, [202, 226, 255], 0.10 * haloPulse);

  for (let i = 0; i < 52; i++) {
    const sx = Math.floor(hash2(i, 11, 2269) * w);
    const sy = Math.floor(hash2(i, 17, 2281) * (h * 0.88));
    const p = (sy * w + sx) * 4;
    if (base[p] > 48) continue;
    if (Math.hypot(sx - moonCx, sy - moonCy) < moonR * 1.3) continue;
    const tw = Math.sin(timeSec * (1.8 + (i % 5) * 0.45) + i * 2.7);
    if (tw > 0.25) {
      const col: RGB = i % 3 === 0 ? [204, 232, 255] : [255, 250, 232];
      if (i % 5 === 0 && tw > 0.6) {
        drawSparkleStar(data, w, h, sx, sy, Math.max(1, Math.round(2.4 * scale)), col, [146, 186, 236]);
      } else {
        blendPixel(data, w, h, sx, sy, col, clamp01(tw * 0.95));
      }
    }
  }

  // Periodic shooting stars (timed so initial t=2.4s showcases a crisp meteor!)
  const drawMeteor = (cycleLen: number, offset: number, xStart: number, yStart: number, dx: number, dy: number, tailPx: number) => {
    const tMod = (timeSec + offset) % cycleLen;
    const dur = 1.8;
    if (tMod > dur) return;
    const prog = tMod / dur;
    const fade = Math.sin(prog * Math.PI);
    const hx = xStart + dx * prog;
    const hy = yStart + dy * prog;
    const len = Math.round(tailPx * scale);
    const mag = Math.hypot(dx, dy) || 1;
    const ux = dx / mag;
    const uy = dy / mag;
    for (let k = 0; k < len; k++) {
      const px = hx - ux * k;
      const py = hy - uy * k;
      const tf = (1 - k / len) * fade;
      blendPixel(data, w, h, px, py, k < 4 ? [255, 255, 252] : [178, 218, 255], tf * 0.96);
    }
    drawSparkleStar(data, w, h, hx, hy, Math.max(1, Math.round(2.4 * scale * fade)), [255, 255, 255], [168, 216, 255]);
  };
  drawMeteor(6.5, 4.9, w * 0.19, h * 0.20, w * 0.28, h * 0.21, 56);
  drawMeteor(9.5, 2.2, w * 0.78, h * 0.08, -w * 0.24, h * 0.19, 36);

  // Parallax silver cloud-sea mist bands drifting smoothly across lower night horizon
  for (let i = 0; i < 10; i++) {
    const far = i % 2 === 0;
    const speed = (far ? 4.5 : 10.5) * scale + (i % 3) * 1.8 * scale;
    const wx = ((hash2(i, 3, 2297) * w + timeSec * speed) % (w + 80)) - 40;
    const wy = h * (0.44 + i * 0.052);
    const halfW = (far ? 28 : 20) * scale + (i % 3) * 12 * scale;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx++) {
      const f = 1 - Math.abs(dx) / halfW;
      const a = f * f * (far ? 0.12 : 0.18);
      blendPixel(data, w, h, wx + dx, wy, [186, 214, 240], a);
      blendPixel(data, w, h, wx + dx, wy + 1, [146, 178, 210], a * 0.55);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 19: Moebius Canyon Orrery ("Đài Thiên Văn Hẻm Núi")               */
/* -------------------------------------------------------------------------- */

const CANYON_CREAM: RGB = [248, 241, 226];
const CANYON_INK: RGB = [46, 26, 30];
const CANYON_TOP: RGB = [244, 212, 166];
const CANYON_STRATA_L: readonly RGB[] = [
  [226, 134, 108],
  [208, 122, 114],
  [184, 108, 122],
  [148, 104, 132],
];
const CANYON_STRATA_R: readonly RGB[] = [
  [192, 116, 106],
  [172, 102, 114],
  [144, 92, 118],
  [116, 82, 116],
];
const CANYON_RIVER_TOP: RGB = [98, 206, 214];
const CANYON_BRASS_LIGHT: RGB = [252, 224, 136];
const CANYON_BRASS_MID: RGB = [224, 166, 62];
const CANYON_BRASS_DARK: RGB = [158, 104, 34];

function drawCanyonStrataBox(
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
  seed = 2411,
): void {
  const top: readonly Pt2[] = [isoFn(u0, v0, z1), isoFn(u1, v0, z1), isoFn(u1, v1, z1), isoFn(u0, v1, z1)];
  const left: readonly Pt2[] = [isoFn(u0, v1, z1), isoFn(u1, v1, z1), isoFn(u1, v1, z0), isoFn(u0, v1, z0)];
  const right: readonly Pt2[] = [isoFn(u1, v0, z1), isoFn(u1, v1, z1), isoFn(u1, v1, z0), isoFn(u1, v0, z0)];

  const yTopRef = Math.min(left[0][1], left[1][1]);
  const yBotRef = Math.max(left[2][1], left[3][1]);
  const bandH = Math.max(4, (yBotRef - yTopRef) / 4);

  const rockShade = (ramp: readonly RGB[], x: number, y: number, phase: number): RGB => {
    const wob = (fbm(x * 0.06 + phase, y * 0.04, seed) - 0.5) * 6.5;
    const raw = (y + wob - yTopRef) / bandH;
    const idx = Math.max(0, Math.min(3, Math.floor(raw)));
    const grain = (hash2(x >> 1, y >> 1, seed + 17) - 0.5) * 0.14;
    const fissure = Math.abs(fbm(x * 0.14, y * 0.05, seed + 41) - 0.5) < 0.022;
    const seam = Math.abs(raw - Math.round(raw)) < 0.06;
    if (fissure) return mixRgb(ramp[idx], CANYON_INK, 0.52);
    if (seam) return mixRgb(ramp[idx], CANYON_INK, 0.36);
    const base = ramp[idx];
    return mixRgb(
      [Math.max(0, base[0] - 20), Math.max(0, base[1] - 18), Math.max(0, base[2] - 16)],
      [Math.min(255, base[0] + 18), Math.min(255, base[1] + 14), Math.min(255, base[2] + 10)],
      clamp01(0.5 + grain),
    );
  };

  fillPolyRgb(data, w, h, left, (x, y) => rockShade(CANYON_STRATA_L, x, y, 0.0));
  fillPolyRgb(data, w, h, right, (x, y) => rockShade(CANYON_STRATA_R, x, y, 2.1));
  fillPolyRgb(data, w, h, top, (x, y) => {
    const wash = (fbm(x * 0.07, y * 0.07, seed + 61) - 0.5) * 0.22;
    const stip = (hash2(x >> 1, y >> 1, seed + 73) - 0.5) * 0.09;
    return mixRgb(CANYON_TOP, [218, 162, 122], clamp01(0.28 + wash + stip));
  });
  // Crisp warm sunlit rim along top cliff edge
  drawLineRgb(data, w, h, top[0][0], top[0][1] + 1, top[1][0], top[1][1] + 1, [255, 240, 212], 0.58, 1);
  drawLineRgb(data, w, h, top[0][0], top[0][1] + 1, top[3][0], top[3][1] + 1, [255, 240, 212], 0.58, 1);
  strokePolyRgb(data, w, h, left, CANYON_INK, 0.92, 1);
  strokePolyRgb(data, w, h, right, CANYON_INK, 0.92, 1);
  strokePolyRgb(data, w, h, top, CANYON_INK, 0.95, 1);
}

// Sculpted desert agave & sagebrush boulders (replaces crude cross-stick cacti!)
function drawCactus(data: Uint8ClampedArray, w: number, h: number, bx: number, by: number, scale: number, sz = 1): void {
  const s = scale * sz;
  // Soft sandy desert contact shadow
  fillEllipseRgb(data, w, h, bx + 2.5 * s, by + 0.8 * s, 5.5 * s, 1.8 * s, [172, 128, 96], 0.42);
  // Small terracotta sandstone boulder beside desert shrub
  fillEllipseRgb(data, w, h, bx - 3.6 * s, by - 0.8 * s, 2.8 * s, 2.0 * s, [196, 126, 98]);
  fillEllipseRgb(data, w, h, bx - 4.2 * s, by - 1.4 * s, 1.6 * s, 1.0 * s, [234, 174, 134]);
  // Painterly desert sagebrush & fanned agave blades
  const blades: readonly [number, number, RGB][] = [
    [-0.85, -0.45, [76, 128, 86]],
    [-0.45, -0.88, [104, 158, 96]],
    [0.02, -1.05, [128, 182, 106]],
    [0.48, -0.84, [88, 142, 88]],
    [0.86, -0.40, [62, 110, 76]],
  ];
  for (const [fx, fy, col] of blades) {
    const ex = bx + fx * 6.8 * s;
    const ey = by + fy * 7.2 * s;
    const pts: readonly Pt2[] = [
      [bx - fy * 1.1 * s, by + fx * 0.4 * s],
      [ex, ey],
      [bx + fy * 1.1 * s, by - fx * 0.4 * s],
    ];
    fillPolyRgb(data, w, h, pts, () => col);
    strokePolyRgb(data, w, h, pts, CANYON_INK, 0.72, 1);
  }
}

function bakeMoebiusCanyonOrrery(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = (w / 320) * 0.88;
  const cx = w * 0.50;
  const cy = h * 0.785;
  const isoW = w * 0.215;
  const isoH = h * 0.145;
  const isoZ = h * 0.145;

  const iso = (u: number, v: number, z = 0): Pt2 => [
    cx + (u - v) * isoW,
    cy + (u + v) * isoH - z * isoZ,
  ];

  // 1. Warm archival cream paper backdrop with subtle watercolor grain
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const vig = Math.hypot((nx - 0.5) * 1.25, (ny - 0.5) * 1.25);
      const grain = (hash2(x, y, 2437) - 0.5) * 0.035 + (fbm(nx * 7, ny * 7, 2441) - 0.5) * 0.025;
      const col = mixRgb(CANYON_CREAM, [228, 216, 194], clamp01(vig * 0.58 + grain));
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      data[p + 3] = 255;
    }
  }

  // Soft diorama drop shadow grounding canyon slab on archival paper
  const dropPts: readonly Pt2[] = [iso(-0.98, -0.92, -0.46), iso(1.02, -0.92, -0.46), iso(1.04, 0.98, -0.46), iso(-0.96, 0.98, -0.46)];
  fillPolyRgb(data, w, h, dropPts, () => [186, 174, 158], 0.24);

  // 2. Deep turquoise riverbed slab + bridge shadow INSIDE canyon chasm (drawn BEFORE cliffs!)
  drawIsoBox(data, w, h, iso, -0.96, 0.96, -0.92, 0.92, -0.44, -0.22, CANYON_RIVER_TOP, [72, 134, 152], [48, 102, 124], CANYON_INK, 2447);
  const brSh: readonly Pt2[] = [iso(-0.22, 0.22, -0.21), iso(0.22, 0.22, -0.21), iso(0.22, 0.44, -0.21), iso(-0.22, 0.44, -0.21)];
  fillPolyRgb(data, w, h, brSh, () => [36, 98, 118], 0.38);

  // 3. Richly stratified left & right red-rock mesa cliffs framing the turquoise chasm
  drawCanyonStrataBox(data, w, h, iso, -0.96, -0.22, -0.92, 0.92, -0.22, 0.44, 2459);
  drawCanyonStrataBox(data, w, h, iso, 0.22, 0.96, -0.92, 0.92, -0.22, 0.46, 2467);
  // Recessed back canyon ridge & cascading turquoise waterfall base
  drawCanyonStrataBox(data, w, h, iso, -0.22, 0.22, -0.92, -0.62, -0.22, 0.34, 2473);

  // Towering red-rock watch spire left-rear with soft cast shadow onto plateau
  const spireSh: readonly Pt2[] = [iso(-0.44, -0.84, 0.44), iso(-0.26, -0.84, 0.44), iso(-0.26, -0.44, 0.44), iso(-0.44, -0.48, 0.44)];
  fillPolyRgb(data, w, h, spireSh, () => [164, 118, 106], 0.30);
  drawCanyonStrataBox(data, w, h, iso, -0.82, -0.44, -0.84, -0.48, 0.44, 0.98, 2477);
  drawCanyonStrataBox(data, w, h, iso, -0.74, -0.50, -0.78, -0.54, 0.98, 1.52, 2483);
  const [poleX, poleBaseY] = iso(-0.62, -0.66, 1.52);
  drawLineRgb(data, w, h, poleX, poleBaseY, poleX, poleBaseY - 26 * scale, CANYON_INK, 1, 1.2 * scale);

  // Red-and-white striped desert outpost hut with soft shadow & communication dish
  const hutSh: readonly Pt2[] = [iso(-0.54, -0.14, 0.44), iso(-0.40, -0.14, 0.44), iso(-0.40, 0.26, 0.44), iso(-0.54, 0.20, 0.44)];
  fillPolyRgb(data, w, h, hutSh, () => [168, 128, 112], 0.28);
  drawIsoBox(data, w, h, iso, -0.86, -0.54, -0.14, 0.20, 0.44, 0.78, [246, 240, 228], [234, 224, 212], [190, 178, 184], CANYON_INK, 2491);
  const hutAwn: readonly Pt2[] = [
    iso(-0.88, 0.20, 0.70), iso(-0.52, 0.20, 0.70), iso(-0.52, 0.34, 0.60), iso(-0.88, 0.34, 0.60),
  ];
  fillPolyRgb(data, w, h, hutAwn, (x) => ((Math.floor(x / (3.8 * scale)) & 1) === 0 ? [218, 72, 54] : [250, 246, 238]));
  strokePolyRgb(data, w, h, hutAwn, CANYON_INK, 0.92, 1);
  const [dishX, dishY] = iso(-0.70, 0.02, 0.80);
  fillEllipseRgb(data, w, h, dishX, dishY - 4 * scale, 6.2 * scale, 5.2 * scale, [252, 248, 238]);
  fillEllipseRgb(data, w, h, dishX + 1.5 * scale, dishY - 4 * scale, 3.6 * scale, 3.4 * scale, [212, 206, 208]);
  drawLineRgb(data, w, h, dishX + 4 * scale, dishY - 2 * scale, dishX + 7 * scale, dishY - 12 * scale, CANYON_INK, 1, 1);

  // Arched stone bridge with carved parapet posts spanning turquoise chasm
  const bridgeTop: readonly Pt2[] = [
    iso(-0.26, -0.02, 0.48), iso(0.26, -0.02, 0.48), iso(0.26, 0.22, 0.48), iso(-0.26, 0.22, 0.48),
  ];
  fillPolyRgb(data, w, h, bridgeTop, (x, y) => mixRgb(CANYON_TOP, [224, 178, 138], clamp01((hash2(x >> 1, y >> 1, 2497)))));
  strokePolyRgb(data, w, h, bridgeTop, CANYON_INK, 0.95, 1);
  const bridgeFront: readonly Pt2[] = [
    iso(-0.26, 0.22, 0.48), iso(0.26, 0.22, 0.48), iso(0.26, 0.22, 0.28),
    iso(0.12, 0.22, 0.36), iso(0.0, 0.22, 0.40), iso(-0.12, 0.22, 0.36), iso(-0.26, 0.22, 0.28),
  ];
  fillPolyRgb(data, w, h, bridgeFront, () => [206, 176, 156]);
  strokePolyRgb(data, w, h, bridgeFront, CANYON_INK, 0.92, 1);
  for (let p = 0; p <= 4; p++) {
    const [px, py] = iso(-0.22 + p * 0.11, 0.21, 0.48);
    drawLineRgb(data, w, h, px, py, px, py - 4.0 * scale, CANYON_INK, 0.78, 1);
  }

  // Two tiny red-robed travelers crossing the bridge with shadows
  for (const [tu, tv] of [[-0.08, 0.10], [0.06, 0.08]]) {
    const [tx, ty] = iso(tu, tv, 0.48);
    fillEllipseRgb(data, w, h, tx + 2 * scale, ty + 0.5, 3 * scale, 1.2 * scale, [152, 118, 98], 0.38);
    drawLineRgb(data, w, h, tx, ty, tx, ty - 7 * scale, [212, 68, 52], 1, Math.max(2, 2.6 * scale));
    fillEllipseRgb(data, w, h, tx, ty - 9 * scale, 2.4 * scale, 2.0 * scale, [252, 246, 232]);
  }

  // White Circular Stone Observatory Building on right plateau with cast shadow
  const [obsX, obsY] = iso(0.56, -0.18, 0.46);
  fillEllipseRgb(data, w, h, obsX + 12 * scale, obsY + 2 * scale, 30 * scale, 12 * scale, [152, 116, 108], 0.28);
  const obsRx = 28 * scale;
  const obsRy = 13 * scale;
  const obsH = 26 * scale;
  for (let dy = 0; dy <= Math.ceil(obsH); dy++) {
    const py = obsY - dy;
    const isCornice = dy > obsH - 4 * scale;
    const isBase = dy < 3 * scale;
    const rx = isCornice ? obsRx * 1.08 : isBase ? obsRx * 1.03 : obsRx;
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const f = dx / rx;
      const isCol = !isCornice && !isBase && (Math.abs(dx) % Math.max(6, Math.round(9 * scale)) === 0);
      const grain = (hash2(Math.round(obsX + dx) >> 1, Math.round(py) >> 1, 2501) - 0.5) * 10;
      let col: RGB = f > 0.32 ? [196, 192, 206] : f < -0.35 ? [252, 248, 238] : [234, 228, 218];
      if (isCol) col = [174, 168, 184];
      if (isCornice) col = [118, 126, 152];
      if (isBase) col = [184, 174, 168];
      const finalCol: RGB = [Math.max(0, Math.min(255, col[0] + grain)), Math.max(0, Math.min(255, col[1] + grain)), Math.max(0, Math.min(255, col[2] + grain))];
      setPixel(data, w, h, obsX + dx, py, Math.abs(dx) >= rx - 1.1 ? CANYON_INK : finalCol);
    }
  }
  fillEllipseRgb(data, w, h, obsX - 2 * scale, obsY - 2 * scale, 5.2 * scale, 8.5 * scale, [48, 56, 76]);
  for (const wx of [-15, 13]) {
    fillEllipseRgb(data, w, h, obsX + wx * scale, obsY - 12 * scale, 2.4 * scale, 4.4 * scale, [64, 78, 108]);
    setPixel(data, w, h, obsX + (wx - 0.8) * scale, obsY - 13 * scale, [218, 236, 252]);
  }
  fillEllipseRgb(data, w, h, obsX, obsY - obsH, obsRx * 1.08, obsRy * 0.85, [238, 234, 226]);
  fillEllipseRgb(data, w, h, obsX, obsY - obsH - 4 * scale, obsRx * 0.72, obsRy * 0.56, [118, 134, 162]);
  drawLineRgb(data, w, h, obsX - 8 * scale, obsY - obsH - 6 * scale, obsX + 8 * scale, obsY - obsH - 6 * scale, CANYON_BRASS_DARK, 1, 3 * scale);
  drawLineRgb(data, w, h, obsX, obsY - obsH - 6 * scale, obsX, obsY - obsH - 18 * scale, CANYON_BRASS_MID, 1, 2.6 * scale);

  // Organic desert agave shrubs & red-rock boulders (NO crude stick crosses!)
  drawCactus(data, w, h, iso(-0.84, 0.56, 0.44)[0], iso(-0.84, 0.56, 0.44)[1], scale, 0.95);
  drawCactus(data, w, h, iso(-0.34, 0.68, 0.44)[0], iso(-0.34, 0.68, 0.44)[1], scale, 0.82);
  drawCactus(data, w, h, iso(0.36, 0.58, 0.46)[0], iso(0.36, 0.58, 0.46)[1], scale, 0.96);
  drawCactus(data, w, h, iso(0.84, 0.22, 0.46)[0], iso(0.84, 0.22, 0.46)[1], scale, 0.86);
}

// Clean 2-pass smooth brass Ligne Claire ring with subtle metallic sheen
function drawOrreryRing3D(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number,
  rotY: number,
  tiltX: number,
  thickness: number,
  frontHalf: boolean,
): void {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const steps = 112;
  const pts: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x0 = Math.cos(a) * radius;
    const y0 = Math.sin(a) * radius;
    const x1 = x0 * cosY;
    const z1 = x0 * sinY;
    const y2 = y0 * cosX - z1 * sinX;
    const z2 = y0 * sinX + z1 * cosX;
    if (frontHalf ? z2 >= 0 : z2 < 0) {
      pts.push({ x: cx + x1, y: cy + y2, z: z2 });
    }
  }
  for (let i = 0; i < pts.length; i++) {
    fillEllipseRgb(data, w, h, pts[i].x, pts[i].y, thickness + 0.95, thickness + 0.95, CANYON_INK);
  }
  for (let i = 0; i < pts.length; i++) {
    const z2 = pts[i].z;
    const col: RGB = z2 > radius * 0.24 ? CANYON_BRASS_LIGHT : z2 < -radius * 0.22 ? CANYON_BRASS_DARK : CANYON_BRASS_MID;
    fillEllipseRgb(data, w, h, pts[i].x, pts[i].y, thickness, thickness, col);
    if (z2 > radius * 0.45 && i % 4 === 0) {
      setPixel(data, w, h, pts[i].x, pts[i].y, [255, 250, 214]);
    }
  }
}

function renderMoebiusCanyonOrrery(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("moebius-canyon-orrery", w, h, (buf) => bakeMoebiusCanyonOrrery(w, h, buf));
  data.set(base);
  const scale = (w / 320) * 0.88;
  const cx = w * 0.50;
  const cy = h * 0.785;
  const isoW = w * 0.215;
  const isoH = h * 0.145;
  const isoZ = h * 0.145;
  const iso = (u: number, v: number, z = 0): Pt2 => [
    cx + (u - v) * isoW,
    cy + (u + v) * isoH - z * isoZ,
  ];

  // Dynamic 1: Flowing turquoise canyon river shimmer ripples (strictly inside chasm!)
  for (let i = 0; i < 6; i++) {
    const v = 0.56 + ((hash2(i, 5, 2503) + timeSec * 0.08) % 0.30);
    const u = -0.10 + (i % 3) * 0.09;
    const [rx, ry] = iso(u, v, -0.21);
    drawLineRgb(data, w, h, rx - 3.2 * scale, ry, rx + 3.2 * scale, ry, [224, 252, 255], 0.72, 1);
  }

  // Dynamic 2: Fluttering red swallowtail flag atop the LEFT red-rock spire
  const [poleX, poleBaseY] = iso(-0.62, -0.66, 1.52);
  const poleTop = poleBaseY - 26 * scale;
  const fw = Math.sin(timeSec * 5.0) * 2.0 * scale;
  const flagPts: readonly Pt2[] = [
    [poleX, poleTop],
    [poleX + 18 * scale, poleTop + 1.5 * scale + fw],
    [poleX + 13 * scale, poleTop + 4.5 * scale + fw * 0.5],
    [poleX + 18 * scale, poleTop + 7.5 * scale + fw],
    [poleX, poleTop + 6.5 * scale],
  ];
  fillPolyRgb(data, w, h, flagPts, () => [218, 66, 52]);
  strokePolyRgb(data, w, h, flagPts, CANYON_INK, 0.92, 1);

  // Dynamic 3: Colossal Smooth 3D Rotating Brass Armillary Sphere (Orrery) with soft halo!
  const [obsX, obsY] = iso(0.56, -0.18, 0.46);
  const orreryCx = obsX;
  const orreryCy = obsY - 26 * scale - 46 * scale;
  const outerR = 39 * scale;
  drawSoftGlow(data, w, h, orreryCx, orreryCy, outerR * 1.15, [252, 224, 146], 0.10 + Math.sin(timeSec * 1.5) * 0.04);

  drawOrreryRing3D(data, w, h, orreryCx, orreryCy, outerR * 0.78, timeSec * 0.55, 0.52, 2.0 * scale, false);
  drawOrreryRing3D(data, w, h, orreryCx, orreryCy, outerR * 0.58, -timeSec * 0.85, -0.64, 1.6 * scale, false);

  drawLineRgb(data, w, h, orreryCx - 20 * scale, orreryCy - 25 * scale, orreryCx + 20 * scale, orreryCy + 25 * scale, CANYON_BRASS_DARK, 1, 1.4 * scale);

  const moonAng = timeSec * 1.35;
  const mx = orreryCx + Math.cos(moonAng) * 23 * scale;
  const my = orreryCy + Math.sin(moonAng) * 9 * scale;
  const moonFront = Math.sin(moonAng) >= 0;
  const drawMoon = () => {
    fillEllipseRgb(data, w, h, mx, my, 5.4 * scale, 5.4 * scale, CANYON_INK);
    fillEllipseRgb(data, w, h, mx, my, 4.4 * scale, 4.4 * scale, [76, 192, 202]);
    fillEllipseRgb(data, w, h, mx - 1.2 * scale, my - 1.2 * scale, 2.0 * scale, 2.0 * scale, [186, 238, 242]);
  };
  if (!moonFront) drawMoon();

  const pR = 11.5 * scale;
  fillEllipseRgb(data, w, h, orreryCx, orreryCy, pR + 1.0, pR + 1.0, CANYON_INK);
  fillEllipseRgb(data, w, h, orreryCx, orreryCy, pR, pR, [218, 82, 54]);
  fillEllipseRgb(data, w, h, orreryCx + 2.5 * scale, orreryCy + 2.8 * scale, pR * 0.72, pR * 0.72, [168, 56, 48], 0.45);
  fillEllipseRgb(data, w, h, orreryCx - 2.6 * scale, orreryCy - 2.6 * scale, pR * 0.62, pR * 0.62, [242, 134, 88]);
  fillEllipseRgb(data, w, h, orreryCx - 4.2 * scale, orreryCy - 4.2 * scale, 2.2 * scale, 2.2 * scale, [255, 224, 178]);
  for (let i = -24; i <= 24; i++) {
    const t = i / 24;
    const rx = orreryCx + t * 17 * scale;
    const ry = orreryCy + Math.sin(Math.acos(Math.max(-1, Math.min(1, t)))) * 4.5 * scale - t * 3.5 * scale;
    setPixel(data, w, h, rx, ry, CANYON_BRASS_LIGHT);
    setPixel(data, w, h, rx, ry + 1, CANYON_INK);
  }
  if (moonFront) drawMoon();

  drawOrreryRing3D(data, w, h, orreryCx, orreryCy, outerR * 0.58, -timeSec * 0.85, -0.64, 1.6 * scale, true);
  drawOrreryRing3D(data, w, h, orreryCx, orreryCy, outerR * 0.78, timeSec * 0.55, 0.52, 2.0 * scale, true);

  const outerSteps = 128;
  for (let i = 0; i < outerSteps; i++) {
    const a = (i / outerSteps) * Math.PI * 2;
    fillEllipseRgb(data, w, h, orreryCx + Math.cos(a) * outerR, orreryCy + Math.sin(a) * outerR, 3.2 * scale, 3.2 * scale, CANYON_INK);
  }
  for (let i = 0; i < outerSteps; i++) {
    const a = (i / outerSteps) * Math.PI * 2;
    const col = Math.sin(a) < 0 ? CANYON_BRASS_LIGHT : CANYON_BRASS_MID;
    fillEllipseRgb(data, w, h, orreryCx + Math.cos(a) * outerR, orreryCy + Math.sin(a) * outerR, 2.1 * scale, 2.1 * scale, col);
  }

  const satA = timeSec * 0.9;
  const sx = orreryCx + Math.cos(satA) * (outerR * 0.86);
  const sy = orreryCy + Math.sin(satA) * (outerR * 0.86) * 0.35;
  fillEllipseRgb(data, w, h, sx, sy, 2.8 * scale, 2.8 * scale, CANYON_INK);
  fillEllipseRgb(data, w, h, sx, sy, 1.9 * scale, 1.9 * scale, [252, 232, 152]);

  // Dynamic 4: Drifting sunlit warm desert dust motes
  for (let i = 0; i < 16; i++) {
    const dx = ((hash2(i, 7, 2521) * w + timeSec * (6 + (i % 4) * 2) * scale) % w + w) % w;
    const dy = h * (0.28 + hash2(i, 13, 2531) * 0.56) + Math.sin(timeSec * 1.3 + i) * 4 * scale;
    blendPixel(data, w, h, dx, dy, [242, 206, 146], 0.45);
  }

  // Dynamic 5: Soaring canyon birds
  const birds: readonly [number, number, number][] = [
    [0.84, 0.16, 0.2], [0.89, 0.21, 1.4], [0.81, 0.25, 2.5], [0.92, 0.29, 3.7], [0.86, 0.33, 0.9], [0.94, 0.14, 2.0],
  ];
  for (let i = 0; i < birds.length; i++) {
    const [bx0, by0, ph] = birds[i];
    const bx = bx0 * w + Math.sin(timeSec * 0.8 + ph) * 5.5 * scale;
    const by = by0 * h + Math.cos(timeSec * 1.1 + ph) * 2.5 * scale;
    const flap = Math.sin(timeSec * 4.8 + ph) * 1.6 * scale;
    drawLineRgb(data, w, h, bx - 3.6 * scale, by - flap, bx, by, CANYON_INK, 0.88, 1);
    drawLineRgb(data, w, h, bx, by, bx + 3.6 * scale, by - flap, CANYON_INK, 0.88, 1);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 20: Midnight Ramen Alley ("Hẻm Mì Đêm Mưa")                       */
/* -------------------------------------------------------------------------- */

const ALLEY_SKY_RAMP: readonly RGB[] = [
  [5, 8, 20],
  [9, 15, 34],
  [17, 25, 50],
  [30, 38, 66],
];

const NEON_CYAN: RGB = [64, 232, 232];
const NEON_CORAL: RGB = [248, 102, 118];
const NEON_AMBER: RGB = [255, 198, 92];

// Ultra-crisp hand-tuned 5x5 pixel katakana & kanji glyphs for authentic Tokyo neon signage
const NEON_BITMAPS: Record<string, readonly string[]> = {
  "ラ": ["11110", "00000", "11111", "00010", "01100"],
  "ー": ["00000", "00100", "00100", "00100", "00000"],
  "メ": ["00010", "10100", "01000", "00110", "10001"],
  "ン": ["10000", "01001", "00001", "00010", "01100"],
  "酒": ["10111", "00010", "10111", "00101", "10111"],
  "夜": ["00100", "11111", "01010", "10100", "01011"],
  "茶": ["01010", "11111", "00100", "01110", "10101"],
  "湯": ["10111", "00111", "10010", "01111", "10101"],
};

function drawNeonSignText(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  bw: number,
  bh: number,
  chars: readonly string[],
  color: RGB,
  scale: number,
): void {
  // Subtle atmospheric neon halo integrated into the rainy mist (NO giant loud box!)
  drawSoftGlow(data, w, h, x + bw * 0.5, y + bh * 0.5, Math.max(bw, bh) * 1.15, color, 0.24);
  // Dark lacquered iron hanging brackets connecting sign to wooden facade
  drawLineRgb(data, w, h, x - 3 * scale, y + 5 * scale, x, y + 5 * scale, [18, 16, 24], 0.95, 1.4 * scale);
  drawLineRgb(data, w, h, x + bw, y + 5 * scale, x + bw + 3 * scale, y + 5 * scale, [18, 16, 24], 0.95, 1.4 * scale);
  drawLineRgb(data, w, h, x - 3 * scale, y + bh - 6 * scale, x, y + bh - 6 * scale, [18, 16, 24], 0.95, 1.4 * scale);
  drawLineRgb(data, w, h, x + bw, y + bh - 6 * scale, x + bw + 3 * scale, y + bh - 6 * scale, [18, 16, 24], 0.95, 1.4 * scale);

  // Sleek smoky acrylic sign body with delicate glowing neon rim
  fillPolyRgb(data, w, h, [
    [x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh],
  ], (_, py) => mixRgb([12, 14, 24], color, 0.08 + Math.abs((py - y) / Math.max(1, bh) - 0.5) * 0.08));
  strokePolyRgb(data, w, h, [
    [x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh],
  ], color, 0.68, 1);

  const cellH = (bh - 6 * scale) / chars.length;
  for (let i = 0; i < chars.length; i++) {
    const bmp = NEON_BITMAPS[chars[i]];
    if (!bmp) continue;
    const cols = bmp[0].length;
    const rows = bmp.length;
    const pxW = Math.max(1, Math.floor((bw - 5 * scale) / cols));
    const pxH = Math.max(1, Math.min(pxW, Math.floor((cellH - 3 * scale) / rows)));
    const ox = Math.floor(x + (bw - cols * pxW) * 0.5);
    const oy = Math.floor(y + 3 * scale + i * cellH + (cellH - rows * pxH) * 0.5);
    for (let ry = 0; ry < rows; ry++) {
      for (let rx = 0; rx < cols; rx++) {
        if (bmp[ry][rx] !== "1") continue;
        for (let dy = 0; dy < pxH; dy++) {
          for (let dx = 0; dx < pxW; dx++) {
            setPixel(data, w, h, ox + rx * pxW + dx, oy + ry * pxH + dy, color);
          }
        }
        blendPixel(data, w, h, ox + rx * pxW, oy + ry * pxH, [255, 252, 248], 0.85);
      }
    }
  }
}

function drawSeatedDiner(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  seatY: number,
  scale: number,
  coatCol: RGB,
  hairCol: RGB,
  rimCol: RGB,
): void {
  // Natural shoulders & winter coat torso with warm counter rim-light
  fillPolyRgb(data, w, h, [
    [cx - 7.5 * scale, seatY + 12 * scale],
    [cx - 6.8 * scale, seatY - 1 * scale],
    [cx - 3.5 * scale, seatY - 4.2 * scale],
    [cx + 3.5 * scale, seatY - 4.2 * scale],
    [cx + 7.2 * scale, seatY - 0.5 * scale],
    [cx + 8.0 * scale, seatY + 12 * scale],
  ], (x, y) => {
    const fold = (x - cx) / (8 * scale);
    if (y < seatY - 2.6 * scale) return mixRgb(coatCol, rimCol, 0.45);
    if (Math.abs(fold) > 0.65) return mixRgb(coatCol, rimCol, 0.25);
    return coatCol;
  });
  // Soft cozy scarf around collar
  fillPolyRgb(data, w, h, [
    [cx - 4.0 * scale, seatY - 4.6 * scale],
    [cx + 4.0 * scale, seatY - 4.6 * scale],
    [cx + 3.6 * scale, seatY - 1.6 * scale],
    [cx - 3.6 * scale, seatY - 1.6 * scale],
  ], () => mixRgb(coatCol, [186, 138, 108], 0.35));
  // Subtle ear & warm cheek rim
  fillEllipseRgb(data, w, h, cx + 2.6 * scale, seatY - 9.0 * scale, 1.5 * scale, 1.5 * scale, [198, 148, 118], 0.72);
  // Natural sculpted head & layered hair silhouette (NO crude black dot!)
  fillEllipseRgb(data, w, h, cx, seatY - 9.8 * scale, 4.4 * scale, 4.8 * scale, hairCol);
  fillEllipseRgb(data, w, h, cx - 0.5 * scale, seatY - 11.4 * scale, 4.8 * scale, 3.6 * scale, mixRgb(hairCol, rimCol, 0.14));
  // Warm golden top-edge hair rim from hanging pendant bulb
  drawLineRgb(data, w, h, cx - 2.6 * scale, seatY - 13.8 * scale, cx + 2.8 * scale, seatY - 13.4 * scale, rimCol, 0.65, 1);
}

function bakeRainyNeonRamen(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const roadTopY = Math.floor(h * 0.72);
  const vpX = w * 0.43;

  // 1. Deep indigo rainy night sky fading smoothly into misty distant alley glow
  for (let y = 0; y < roadTopY; y++) {
    const ny = y / roadTopY;
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const val = clamp01(ny * 0.85 + (fbm(x * 0.025, y * 0.03, 2601) - 0.5) * 0.18);
      const rgb = samplePaletteDither(ALLEY_SKY_RAMP, val, x, y);
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
  }

  // Distant rain-softened alley silhouettes & warm vanishing-point streetlamp haze
  fillPolyRgb(data, w, h, [
    [w * 0.30, h * 0.24], [w * 0.55, h * 0.22], [w * 0.54, roadTopY], [w * 0.31, roadTopY],
  ], (_, y) => mixRgb([12, 16, 30], [34, 28, 38], clamp01((y - h * 0.24) / (h * 0.48))));
  drawSoftGlow(data, w, h, vpX, roadTopY - 6 * scale, 64 * scale, [238, 152, 86], 0.26);
  drawSoftGlow(data, w, h, vpX, roadTopY - 16 * scale, 32 * scale, [255, 224, 152], 0.34);
  // Distant tiny golden streetlamp orb + faint hazy storefronts
  fillEllipseRgb(data, w, h, vpX - 2 * scale, roadTopY - 18 * scale, 2.2 * scale, 1.8 * scale, [255, 242, 198]);
  fillPolyRgb(data, w, h, [
    [vpX - 10 * scale, roadTopY - 11 * scale], [vpX + 8 * scale, roadTopY - 11 * scale],
    [vpX + 10 * scale, roadTopY], [vpX - 12 * scale, roadTopY],
  ], (_, y) => mixRgb([186, 118, 62], [68, 42, 34], clamp01((y - (roadTopY - 11 * scale)) / (11 * scale))), 0.48);

  // Sagging rain-darkened utility wires & crossbars overhead
  for (let c = 0; c < 5; c++) {
    const yL = h * (0.06 + c * 0.055);
    const yR = h * (0.04 + c * 0.052);
    for (let i = 0; i <= 42; i++) {
      const t = i / 42;
      const cx = w * (0.18 + t * 0.62);
      const cy = yL + (yR - yL) * t + Math.sin(t * Math.PI) * (9 + c * 3.5) * scale;
      setPixel(data, w, h, cx, cy, [8, 10, 18]);
      if (c === 1 && i % 8 === 0) blendPixel(data, w, h, cx, cy + 1, [146, 178, 222], 0.32);
    }
  }

  // 2. Left multi-story weathered wooden izakaya facade (1-point perspective!)
  const leftWall: readonly Pt2[] = [
    [0, 0],
    [w * 0.28, h * 0.06],
    [w * 0.36, roadTopY],
    [0, h * 0.80],
  ];
  fillPolyRgb(data, w, h, leftWall, (x, y) => {
    const ny = y / h;
    const grain = (fbm(x * 0.22, y * 0.08, 2617) - 0.5) * 0.14;
    const clapboard = Math.abs(((y * 1.1) % (7 * scale))) < 0.9 ? -0.10 : 0.04;
    const vertSeam = Math.abs(((x * 0.9) % (18 * scale))) < 0.8 ? -0.06 : 0;
    const wetSheen = (x / (w * 0.36)) * 0.08;
    const tCol = clamp01(0.24 + wetSheen + grain + clapboard + vertSeam - ny * 0.08);
    return samplePaletteDither([
      [14, 14, 24],
      [24, 22, 34],
      [38, 32, 42],
      [56, 44, 50],
    ], tCol, x, y);
  });
  strokePolyRgb(data, w, h, leftWall, [8, 8, 16], 0.96, 1.5 * scale);

  // Wall-mounted AC condenser unit & rain conduit pipe left
  drawLineRgb(data, w, h, w * 0.26, h * 0.08, w * 0.30, roadTopY - 6 * scale, [46, 48, 62], 0.88, 1.6 * scale);
  fillPolyRgb(data, w, h, [
    [w * 0.16, h * 0.38], [w * 0.26, h * 0.40], [w * 0.26, h * 0.47], [w * 0.16, h * 0.46],
  ], (x, y) => (Math.hypot(x - w * 0.20, y - h * 0.43) < 4.5 * scale ? [22, 24, 34] : [68, 72, 86]));

  // Upstairs warm shoji window left with soft interior shadow depth
  drawSoftGlow(data, w, h, w * 0.13, h * 0.27, 30 * scale, [255, 182, 92], 0.26);
  fillPolyRgb(data, w, h, [
    [w * 0.05, h * 0.18],
    [w * 0.21, h * 0.21],
    [w * 0.22, h * 0.34],
    [w * 0.05, h * 0.33],
  ], (x, y) => {
    const gx = Math.abs((x % (9 * scale)) - 4.5 * scale) < 0.85;
    const gy = Math.abs((y % (9 * scale)) - 4.5 * scale) < 0.85;
    if (gx || gy) return [36, 26, 24];
    const d = clamp01(1 - Math.hypot((x - w * 0.13) / (w * 0.11), (y - h * 0.27) / (h * 0.10)) * 0.7);
    return mixRgb([168, 114, 62], [252, 218, 146], d);
  });

  // Sloped corrugated wet awning left with glistening cyan sky edge
  fillPolyRgb(data, w, h, [
    [0, h * 0.45],
    [w * 0.33, h * 0.50],
    [w * 0.35, h * 0.555],
    [0, h * 0.53],
  ], (x) => ((x >> 2) % 2 === 0 ? [54, 42, 54] : [28, 24, 36]));
  drawLineRgb(data, w, h, 0, h * 0.53, w * 0.35, h * 0.555, [118, 198, 218], 0.48, 1);

  // Clean dark-framed Japanese beverage vending machine with glowing drink rows
  drawSoftGlow(data, w, h, w * 0.07, h * 0.66, 28 * scale, [132, 212, 238], 0.24);
  fillPolyRgb(data, w, h, [
    [w * 0.02, h * 0.57], [w * 0.115, h * 0.575], [w * 0.115, h * 0.77], [w * 0.02, h * 0.78],
  ], (_, y) => (y < h * 0.68 ? [18, 26, 40] : mixRgb([58, 72, 96], [34, 44, 62], clamp01((y - h * 0.68) / (h * 0.10)))));
  // Crisp glass display window with tiny backlit cans & red/blue hot-cold strips
  for (let row = 0; row < 3; row++) {
    const ry = h * (0.59 + row * 0.028);
    drawLineRgb(data, w, h, w * 0.028, ry + 5.5 * scale, w * 0.107, ry + 5.5 * scale, row === 2 ? [232, 86, 72] : [78, 178, 236], 0.85, 1.5);
    for (let col = 0; col < 5; col++) {
      const cx = w * (0.032 + col * 0.0155);
      const canCol: RGB = (col + row) % 3 === 0 ? [228, 246, 255] : (col + row) % 3 === 1 ? [242, 132, 112] : [132, 224, 178];
      fillPolyRgb(data, w, h, [[cx, ry], [cx + 2.5 * scale, ry], [cx + 2.5 * scale, ry + 4 * scale], [cx, ry + 4 * scale]], () => canCol);
    }
  }
  // Recessed dark dispensing flap
  fillPolyRgb(data, w, h, [[w * 0.032, h * 0.725], [w * 0.102, h * 0.725], [w * 0.102, h * 0.758], [w * 0.032, h * 0.758]], () => [16, 22, 34]);
  strokePolyRgb(data, w, h, [
    [w * 0.02, h * 0.57], [w * 0.115, h * 0.575], [w * 0.115, h * 0.77], [w * 0.02, h * 0.78],
  ], [26, 32, 48], 0.92, 1);

  // Warm wooden slatted izakaya doorway + tiny potted fern beside entrance
  drawSoftGlow(data, w, h, w * 0.22, h * 0.66, 24 * scale, [255, 166, 84], 0.24);
  fillPolyRgb(data, w, h, [
    [w * 0.15, h * 0.57], [w * 0.28, h * 0.59], [w * 0.28, h * 0.74], [w * 0.15, h * 0.76],
  ], (x, y) => (y < h * 0.62 ? [36, 24, 28] : Math.abs(Math.sin(x * 0.9)) > 0.52 ? [46, 28, 24] : mixRgb([238, 166, 84], [148, 86, 44], (y - h * 0.62) / (h * 0.14))));
  // Potted leafy plant sitting on wet stone curb
  fillPolyRgb(data, w, h, [[w * 0.295, h * 0.705], [w * 0.32, h * 0.705], [w * 0.316, h * 0.74], [w * 0.299, h * 0.74]], () => [88, 56, 42]);
  drawPainterlyFoliage(data, w, h, w * 0.308, h * 0.688, 6 * scale, 5.5 * scale, [
    [16, 36, 28], [32, 68, 42], [62, 114, 62], [114, 174, 88],
  ], -0.4, -0.7, 2633, 6);

  // 3. Hero Right Ramen Shopfront & multi-story weathered cedar facade
  const rightWall: readonly Pt2[] = [
    [w * 0.53, h * 0.05],
    [w, 0],
    [w, h * 0.80],
    [w * 0.49, roadTopY],
  ];
  fillPolyRgb(data, w, h, rightWall, (x, y) => {
    const ny = y / h;
    const grain = (fbm(x * 0.22, y * 0.08, 2647) - 0.5) * 0.14;
    const clapboard = Math.abs(((y * 1.1) % (7 * scale))) < 0.9 ? -0.10 : 0.04;
    const vertSeam = Math.abs(((x * 0.9) % (18 * scale))) < 0.8 ? -0.06 : 0;
    const tCol = clamp01(0.24 + grain + clapboard + vertSeam - ny * 0.06 + (1 - x / w) * 0.10);
    return samplePaletteDither([
      [14, 14, 24],
      [26, 22, 34],
      [42, 34, 42],
      [62, 46, 52],
    ], tCol, x, y);
  });
  strokePolyRgb(data, w, h, rightWall, [8, 8, 16], 0.96, 1.5 * scale);

  // Upstairs warm shoji window right with subtle depth & dark muntin lattice
  drawSoftGlow(data, w, h, w * 0.77, h * 0.23, 34 * scale, [255, 190, 96], 0.24);
  fillPolyRgb(data, w, h, [
    [w * 0.67, h * 0.17],
    [w * 0.86, h * 0.15],
    [w * 0.86, h * 0.29],
    [w * 0.67, h * 0.30],
  ], (x, y) => {
    const gx = Math.abs((x % (10 * scale)) - 5 * scale) < 0.9;
    const gy = Math.abs((y % (10 * scale)) - 5 * scale) < 0.9;
    if (gx || gy) return [32, 24, 26];
    const d = clamp01(1 - Math.hypot((x - w * 0.77) / (w * 0.11), (y - h * 0.23) / (h * 0.09)) * 0.68);
    return mixRgb([164, 108, 60], [254, 222, 148], d);
  });
  // Small wooden balcony railing beneath upstairs window
  drawLineRgb(data, w, h, w * 0.66, h * 0.31, w * 0.88, h * 0.295, [28, 22, 26], 0.95, 2 * scale);

  // Cozy warmly lit Ramen Stall interior (layered depth, pendant lamp, sake bottles, menu plaques!)
  drawSoftGlow(data, w, h, w * 0.74, h * 0.59, 64 * scale, [255, 184, 86], 0.40);
  fillPolyRgb(data, w, h, [
    [w * 0.54, h * 0.46],
    [w * 0.95, h * 0.43],
    [w * 0.95, h * 0.75],
    [w * 0.54, h * 0.72],
  ], (x, y) => {
    const ty = clamp01((y - h * 0.45) / (h * 0.30));
    const tx = clamp01(1 - Math.abs((x - w * 0.74) / (w * 0.24)));
    return mixRgb([108, 56, 30], [248, 204, 126], clamp01(tx * 0.75 * (1 - ty * 0.55) + 0.12));
  });

  // Hanging golden pendant bulb illuminating diners
  drawLineRgb(data, w, h, w * 0.74, h * 0.44, w * 0.74, h * 0.52, [28, 20, 18], 1, 1);
  drawSoftGlow(data, w, h, w * 0.74, h * 0.535, 36 * scale, [255, 232, 152], 0.48);
  fillEllipseRgb(data, w, h, w * 0.74, h * 0.53, 3.6 * scale, 1.8 * scale, [48, 34, 28]);
  fillEllipseRgb(data, w, h, w * 0.74, h * 0.542, 2.4 * scale, 1.8 * scale, [255, 252, 224]);

  // Wooden hanging menu plaques (fuda) along back wall
  for (let m = 0; m < 6; m++) {
    const mx = w * (0.58 + m * 0.052);
    const my = h * 0.51;
    fillPolyRgb(data, w, h, [[mx, my], [mx + 3.2 * scale, my], [mx + 3.2 * scale, my + 8.5 * scale], [mx, my + 8.5 * scale]], () => [228, 198, 146]);
    drawLineRgb(data, w, h, mx + 1.6 * scale, my + 1.5 * scale, mx + 1.6 * scale, my + 7 * scale, [58, 36, 26], 0.72, 1);
  }

  // Dark wooden sake bottle shelf behind counter
  drawLineRgb(data, w, h, w * 0.55, h * 0.60, w * 0.94, h * 0.59, [52, 30, 22], 1, 2 * scale);
  for (let b = 0; b < 9; b++) {
    const bx = w * (0.57 + b * 0.039);
    const bCol: RGB = b % 3 === 0 ? [216, 234, 218] : b % 3 === 1 ? [184, 68, 52] : [96, 134, 84];
    drawLineRgb(data, w, h, bx, h * 0.59, bx, h * 0.565, bCol, 0.92, 1.8 * scale);
  }

  // Detailed seated diners (natural shoulders, scarves, hair silhouettes & warm rim light!)
  drawSeatedDiner(data, w, h, w * 0.67, h * 0.625, scale, [46, 36, 48], [26, 22, 30], [252, 206, 128]);
  drawSeatedDiner(data, w, h, w * 0.82, h * 0.630, scale, [38, 48, 56], [42, 30, 26], [248, 196, 118]);

  // Polished warm hinoki wood counter bar & steaming white ramen bowls with chopsticks
  fillPolyRgb(data, w, h, [
    [w * 0.535, h * 0.65], [w * 0.955, h * 0.648], [w * 0.955, h * 0.682], [w * 0.535, h * 0.684],
  ], (_, y) => mixRgb([164, 102, 58], [94, 52, 30], (y - h * 0.648) / (h * 0.036)));
  drawLineRgb(data, w, h, w * 0.535, h * 0.65, w * 0.955, h * 0.648, [252, 212, 146], 0.62, 1);
  for (const rbx of [0.64, 0.75, 0.86]) {
    fillEllipseRgb(data, w, h, w * rbx, h * 0.644, 3.6 * scale, 2.0 * scale, [248, 242, 228]);
    fillEllipseRgb(data, w, h, w * rbx, h * 0.641, 2.6 * scale, 1.1 * scale, [218, 162, 82]);
    drawLineRgb(data, w, h, w * rbx - 2 * scale, h * 0.641, w * rbx + 3 * scale, h * 0.636, [138, 86, 48], 0.88, 1);
  }

  // Wet tiled overhang awning above noren with glistening warm/blue rain rim
  fillPolyRgb(data, w, h, [
    [w * 0.50, h * 0.39], [w, h * 0.33], [w, h * 0.435], [w * 0.52, h * 0.455],
  ], (x, y) => {
    const rib = Math.cos(x * 0.42) * 0.5 + 0.5;
    return samplePaletteDither([
      [20, 18, 28], [36, 30, 42], [58, 48, 62], [88, 76, 92],
    ], clamp01(rib * 0.78 + (1 - y / h) * 0.2), x, y);
  });
  strokePolyRgb(data, w, h, [
    [w * 0.50, h * 0.39], [w, h * 0.33], [w, h * 0.435], [w * 0.52, h * 0.455],
  ], [12, 10, 18], 0.96, 1.5 * scale);
  drawLineRgb(data, w, h, w * 0.52, h * 0.455, w, h * 0.435, [255, 198, 118], 0.42, 1);

  // Stacked dark blue plastic sake crates along far right sidewalk
  fillPolyRgb(data, w, h, [[w * 0.92, h * 0.66], [w * 0.98, h * 0.66], [w * 0.98, h * 0.77], [w * 0.92, h * 0.77]], (_, y) => (y % 4 < 1 ? [36, 54, 86] : [52, 76, 118]));

  // 4. Refined compact Japanese vertical neon signage (atmospheric, NOT blocky!)
  drawNeonSignText(data, w, h, w * 0.275, h * 0.12, 13 * scale, 52 * scale, ["ラ", "ー", "メ", "ン"], NEON_CYAN, scale);
  drawNeonSignText(data, w, h, w * 0.525, h * 0.14, 13 * scale, 34 * scale, ["酒", "夜"], NEON_CORAL, scale);
  drawNeonSignText(data, w, h, w * 0.355, h * 0.31, 13 * scale, 32 * scale, ["茶", "湯"], NEON_AMBER, scale);

  // 5. Wet rain-slicked cobblestone/asphalt street base (mirrored reflections animate dynamically!)
  for (let y = roadTopY; y < h; y++) {
    const depth = (y - roadTopY) / Math.max(1, h - roadTopY);
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const p = (y * w + x) * 4;
      const wetNoise = (fbm(nx * 24, depth * 12, 2683) - 0.5) * 0.14;
      const cobble = Math.abs(Math.sin(nx * 96 + Math.floor(depth * 24) * 1.4)) < 0.08 || Math.abs(Math.sin(depth * 76)) < 0.08 ? -0.05 : 0;
      let col: RGB = mixRgb([26, 26, 42], [9, 11, 22], clamp01(depth * 0.78 + wetNoise - cobble));
      // Warm golden shopfront reflection pool
      const goldSpill = Math.exp(-Math.pow((nx - 0.73) / 0.23, 2)) * (0.46 - depth * 0.16);
      col = mixRgb(col, [242, 166, 72], clamp01(goldSpill + wetNoise * 0.35));
      // Subtle distant amber vanishing point path
      const vpSpill = Math.exp(-Math.pow((nx - 0.43) / 0.09, 2)) * (0.30 * (1 - depth * 0.72));
      col = mixRgb(col, [238, 162, 88], clamp01(vpSpill));
      // Cool cyan neon & vending machine puddle pool
      const cyanSpill = Math.exp(-Math.pow((nx - 0.26) / 0.11, 2)) * (0.34 + depth * 0.08);
      col = mixRgb(col, NEON_CYAN, clamp01(cyanSpill + wetNoise * 0.28));
      // Soft coral-red lantern & neon reflection pool
      const coralSpill = Math.exp(-Math.pow((nx - 0.54) / 0.10, 2)) * (0.30 + depth * 0.06);
      col = mixRgb(col, NEON_CORAL, clamp01(coralSpill + wetNoise * 0.28));
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
      data[p + 3] = 255;
    }
  }
}

function renderRainyNeonRamen(
  w: number,
  h: number,
  timeSec: number,
  data: Uint8ClampedArray,
): void {
  const base = getStaticBase("rainy-neon-ramen", w, h, (buf) => bakeRainyNeonRamen(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const roadTopY = Math.floor(h * 0.72);

  // Dynamic 1: Organic broken wet puddle mirror reflections (NO comb-bar zebra stripes!)
  const refBands: readonly [number, number, RGB, number][] = [
    [0.275, 0.075, NEON_CYAN, 0.36],
    [0.355, 0.055, NEON_AMBER, 0.30],
    [0.525, 0.070, NEON_CORAL, 0.36],
    [0.72, 0.16, [255, 206, 114], 0.32],
    [0.88, 0.05, [242, 82, 64], 0.34],
  ];
  for (let i = 0; i < refBands.length; i++) {
    const [cxN, hwN, col, baseA] = refBands[i];
    const cx = cxN * w;
    const hw = hwN * w;
    for (let k = 0; k < 22; k++) {
      const depth = hash2(k, i * 5 + 3, 2707);
      const y = Math.floor(roadTopY + 2 + depth * (h - roadTopY - 4));
      const shimmer = 0.4 + 0.6 * Math.max(0, Math.sin(timeSec * 2.8 + k * 1.9 + i));
      const waveX = Math.sin(y * 0.28 + timeSec * 3.2 + i) * (2.5 + depth * 5) * scale;
      const offsetX = (hash2(k, i * 7 + 11, 2713) - 0.5) * hw * 1.3;
      const segHalf = (2.5 + hash2(k, i * 11 + 17, 2719) * 10) * scale;
      const alpha = (1 - depth * 0.55) * baseA * shimmer;
      drawLineRgb(data, w, h, cx + waveX + offsetX - segHalf, y, cx + waveX + offsetX + segHalf, y, col, alpha, 1);
    }
  }

  // Dynamic 2: Swaying divided fabric noren curtains above ramen counter!
  for (let n = 0; n < 5; n++) {
    const nx0 = w * (0.56 + n * 0.075);
    const nx1 = nx0 + w * 0.068;
    const isRed = n === 2;
    const sway = Math.sin(timeSec * 2.1 + n * 0.85) * 1.8 * scale;
    const botY = h * 0.548;
    const topY = h * 0.448;
    fillPolyRgb(data, w, h, [
      [nx0, topY], [nx1, topY - 0.004 * h],
      [nx1 + sway, botY - 0.004 * h], [nx0 + sway, botY],
    ], (_, y) => {
      const shade = 0.82 + 0.18 * (1 - (y - topY) / (botY - topY));
      return isRed
        ? [Math.round(186 * shade), Math.round(44 * shade), Math.round(44 * shade)]
        : [Math.round(28 * shade), Math.round(42 * shade), Math.round(86 * shade)];
    });
    const crestCx = (nx0 + nx1) * 0.5 + sway * 0.5;
    fillEllipseRgb(data, w, h, crestCx, (topY + botY) * 0.5, 3.0 * scale, 3.0 * scale, [246, 236, 214], 0.78);
    drawLineRgb(data, w, h, nx0 + sway, botY, nx1 + sway, botY - 0.004 * h, [248, 232, 206], 0.58, 1);
  }

  // Dynamic 3: Swaying glowing crimson chōchin paper lanterns with bamboo ribs!
  const lanterns: readonly [number, number, number, number][] = [
    [0.54, 0.465, 1.0, 0.2],
    [0.63, 0.455, 0.90, 1.4],
    [0.885, 0.435, 1.08, 2.6],
    [0.29, 0.525, 0.82, 3.2],
  ];
  for (let i = 0; i < lanterns.length; i++) {
    const [lx0, ly0, sz, ph] = lanterns[i];
    const sway = Math.sin(timeSec * 1.85 + ph) * 2.2 * scale;
    const lx = lx0 * w + sway;
    const ly = ly0 * h + 7.2 * scale;
    const pulse = 0.86 + Math.sin(timeSec * 2.9 + ph) * 0.14;
    drawLineRgb(data, w, h, lx0 * w, ly0 * h - 2 * scale, lx, ly - 5.2 * scale * sz, [18, 14, 18], 1, 1);
    drawSoftGlow(data, w, h, lx, ly, 22 * scale * sz, [255, 108, 56], 0.30 * pulse);
    fillEllipseRgb(data, w, h, lx, ly, 5.2 * scale * sz, 7.2 * scale * sz, [224, 52, 42]);
    fillEllipseRgb(data, w, h, lx, ly, 2.9 * scale * sz, 4.6 * scale * sz, [255, 204, 114], 0.94 * pulse);
    // Bamboo lantern horizontal ribs & dark lacquer caps
    for (const rOff of [-3.2, 0, 3.2]) {
      drawLineRgb(data, w, h, lx - 4.8 * scale * sz, ly + rOff * scale * sz, lx + 4.8 * scale * sz, ly + rOff * scale * sz, [118, 26, 22], 0.42, 1);
    }
    drawLineRgb(data, w, h, lx - 4 * scale * sz, ly - 6.8 * scale * sz, lx + 4 * scale * sz, ly - 6.8 * scale * sz, [24, 16, 18], 1, 1.5);
    drawLineRgb(data, w, h, lx - 4 * scale * sz, ly + 6.8 * scale * sz, lx + 4 * scale * sz, ly + 6.8 * scale * sz, [24, 16, 18], 1, 1.5);
  }

  // Dynamic 4: Delicate curling wisps of ramen steam rising gently
  for (let s = 0; s < 5; s++) {
    const baseBx = w * (0.64 + s * 0.056);
    for (let k = 0; k < 16; k++) {
      const prog = ((k / 16) + timeSec * 0.26 + s * 0.17) % 1;
      const sx = baseBx + Math.sin(prog * 8.4 + timeSec * 2.2 + s * 1.9) * (3.2 + prog * 4.8) * scale;
      const sy = h * (0.64 - prog * 0.20);
      const fade = Math.sin(prog * Math.PI) * 0.40;
      blendPixel(data, w, h, sx, sy, [255, 250, 240], fade);
      blendPixel(data, w, h, sx + 1, sy, [248, 242, 232], fade * 0.65);
      if (prog > 0.3) blendPixel(data, w, h, sx - 1, sy - 1, [248, 244, 236], fade * 0.38);
    }
  }

  // Dynamic 5: Expanding elliptical raindrop splash rings on wet asphalt
  for (let i = 0; i < 18; i++) {
    const prog = (hash2(i, 7, 2749) + timeSec * 1.7) % 1;
    const rx = w * (0.10 + hash2(i, 13, 2753) * 0.80);
    const ry = roadTopY + hash2(i, 19, 2767) * (h - roadTopY - 4);
    const rad = (1.6 + prog * 5.6) * scale;
    const alpha = (1 - prog) * 0.66;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      blendPixel(data, w, h, rx + Math.cos(a) * rad, ry + Math.sin(a) * rad * 0.34, [216, 244, 255], alpha);
    }
  }

  // Dynamic 6: Crisp atmospheric 2-layer slanted pixel rain
  const rainCount = Math.round((w * h) / 1050);
  for (let i = 0; i < rainCount; i++) {
    const fast = i % 3 === 0;
    const speedY = (fast ? 195 : 118) * scale;
    const speedX = (fast ? -35 : -20) * scale;
    const x0 = hash2(i, 5, 2791) * w;
    const y0 = hash2(i, 11, 2797) * h;
    const px = ((x0 + timeSec * speedX) % w + w) % w;
    const py = ((y0 + timeSec * speedY) % h + h) % h;
    const len = (fast ? 12 : 6.5) * scale;
    const col: RGB = fast ? [216, 236, 255] : [132, 162, 206];
    drawLineRgb(data, w, h, px, py, px - len * 0.18, py + len, col, fast ? 0.56 : 0.32, 1);
  }
}

/* -------------------------------------------------------------------------- */
/* Shared Phase 20 Glow Helper                                                */
/* -------------------------------------------------------------------------- */

function addGlow(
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
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) * invR;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const falloff = (1 - d2) * (1 - d2) * peakAlpha;
      const p = (row + x) * 4;
      const nr = data[p] + rgb[0] * falloff;
      const ng = data[p + 1] + rgb[1] * falloff;
      const nb = data[p + 2] + rgb[2] * falloff;
      data[p] = nr > 255 ? 255 : nr | 0;
      data[p + 1] = ng > 255 ? 255 : ng | 0;
      data[p + 2] = nb > 255 ? 255 : nb | 0;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 21: Moonlit Oak Cottage ("hilltop-oak-cottage")                   */
/* -------------------------------------------------------------------------- */

const OAK_SKY_RAMP: readonly RGB[] = [
  [18, 38, 64],
  [28, 56, 86],
  [44, 78, 112],
  [68, 104, 136],
  [98, 132, 160],
  [136, 162, 182],
];

const OAK_HILL_RAMP: readonly RGB[] = [
  [10, 22, 30],
  [18, 38, 48],
  [28, 56, 66],
  [42, 78, 86],
  [60, 100, 104],
  [88, 122, 114],
];

const OAK_STONE_RAMP: readonly RGB[] = [
  [98, 88, 76],
  [138, 126, 110],
  [182, 168, 146],
  [218, 204, 178],
  [244, 232, 202],
];

function oakRidgeY(nx: number): number {
  const center = Math.exp(-Math.pow((nx - 0.51) / 0.25, 2));
  const bump = Math.sin(nx * 14.0) * 0.008;
  return 0.72 - center * 0.15 + bump;
}

function drawOakBranch(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  angle: number,
  len: number,
  thick: number,
  depth: number,
  seed: number,
  scale: number,
  goldTips: { x: number; y: number; s: number }[],
): void {
  const segs = depth <= 2 ? 4 : 3;
  let cx = x;
  let cy = y;
  let a = angle;
  for (let i = 0; i < segs; i++) {
    const bend = (hash2(depth * 13 + i, seed, 3109) - 0.5) * 0.46;
    a += bend;
    const stepLen = (len / segs) * (0.9 + hash2(i, depth + seed, 3119) * 0.22);
    const nx = cx + Math.cos(a) * stepLen;
    const ny = cy + Math.sin(a) * stepLen;
    const t = thick * (1 - (i * 0.16) / segs);
    const col: RGB = depth >= 4 ? [36, 40, 48] : depth >= 2 ? [26, 28, 34] : [18, 18, 22];
    drawLineRgb(data, w, h, cx, cy, nx, ny, col, depth >= 4 ? 0.85 : 0.96, Math.max(1, Math.round(t)));
    // Subtle moonlight / gold rim on top side of main gnarled branches
    if (thick >= 1.8 && i % 2 === 0) {
      drawLineRgb(data, w, h, cx, cy - 0.8 * scale, nx, ny - 0.8 * scale, [94, 102, 108], 0.35, 1);
    }
    cx = nx;
    cy = ny;
  }

  if (depth <= 0 || len < 5.5 * scale) {
    goldTips.push({ x: cx, y: cy, s: hash2(Math.round(cx), Math.round(cy), 3121) });
    return;
  }

  const children = depth >= 3 ? 2 + (hash2(depth, seed, 3137) > 0.42 ? 1 : 0) : 2;
  for (let c = 0; c < children; c++) {
    const spread = (c - (children - 1) * 0.5) * (0.62 + hash2(c, seed, 3163) * 0.36);
    const jitter = (hash2(c + 11, depth + seed, 3167) - 0.5) * 0.28;
    drawOakBranch(
      data,
      w,
      h,
      cx,
      cy,
      a + spread + jitter,
      len * (0.68 + hash2(c, depth * 7 + seed, 3169) * 0.16),
      thick * 0.68,
      depth - 1,
      seed + c * 17 + depth * 29,
      scale,
      goldTips,
    );
  }
}

function drawCottageWindow(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  ww: number,
  wh: number,
  cols: number,
  rows: number,
  glowRadius: number,
): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iw = Math.max(3, Math.round(ww));
  const ih = Math.max(4, Math.round(wh));
  // Soft warm ambient halo onto surrounding plaster wall
  addGlow(data, w, h, ix + iw * 0.5, iy + ih * 0.5, glowRadius, [255, 192, 84], 0.26);
  // Dark recessed frame
  for (let py = iy - 1; py <= iy + ih; py++) {
    for (let px = ix - 1; px <= ix + iw; px++) {
      setPixel(data, w, h, px, py, [34, 24, 20]);
    }
  }
  // Glowing amber glass pane gradient
  for (let py = iy; py < iy + ih; py++) {
    const vt = (py - iy) / Math.max(1, ih - 1);
    for (let px = ix; px < ix + iw; px++) {
      const ht = (px - ix) / Math.max(1, iw - 1);
      const hot = 1 - Math.hypot(ht - 0.5, vt - 0.45) * 0.85;
      const paneCol = mixRgb([214, 126, 44], [255, 244, 184], clamp01(hot));
      setPixel(data, w, h, px, py, paneCol);
    }
  }
  // Crisp mullions
  for (let c = 1; c < cols; c++) {
    const mx = Math.round(ix + (iw * c) / cols);
    for (let py = iy; py < iy + ih; py++) setPixel(data, w, h, mx, py, [42, 28, 20]);
  }
  for (let r = 1; r < rows; r++) {
    const my = Math.round(iy + (ih * r) / rows);
    for (let px = ix; px < ix + iw; px++) setPixel(data, w, h, px, my, [42, 28, 20]);
  }
  // Tiny lit windowsill
  for (let px = ix - 1; px <= ix + iw; px++) {
    setPixel(data, w, h, px, iy + ih + 1, [202, 184, 152]);
  }
}

function bakeHilltopOakCottage(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const pondTopY = Math.floor(h * 0.845);
  const moonX = w * 0.745;
  const moonY = h * 0.125;
  const moonR = Math.min(w, h) * 0.042;

  // 1. Deep twilight cerulean sky with billowing moonlit clouds & right dawn blush
  for (let y = 0; y < pondTopY; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const cloudN = fbm(nx * 4.2 + 1.1, ny * 5.6 - 0.4, 3001);
      const wispy = fbm(nx * 8.4 - 0.8, ny * 9.2 + cloudN * 0.7, 3011);
      const grad = clamp01(ny * 0.92 + (nx - 0.35) * 0.14);
      let col = samplePaletteDither(OAK_SKY_RAMP, grad, x, y);

      // Soft nocturnal cloud veils brighter on right side
      const cloudMask = smoothstep(0.42, 0.76, cloudN * 0.7 + wispy * 0.3) * smoothstep(0.10, 0.70, ny);
      if (cloudMask > 0.02) {
        const cloudCol = mixRgb([62, 92, 122], [174, 194, 208], clamp01(0.25 + nx * 0.65 + (1 - ny) * 0.15));
        col = mixRgb(col, cloudCol, cloudMask * 0.56);
      }

      // Soft warm dawn blush peeking behind far right trees
      const blush = Math.exp(-Math.pow((nx - 0.86) / 0.18, 2) - Math.pow((ny - 0.46) / 0.15, 2));
      if (blush > 0.01) {
        col = mixRgb(col, [238, 204, 178], clamp01(blush * 0.72));
      }

      // Pinpoint deep sky star dusting (dense near top)
      const st = hash2(x, y, 3019);
      if (st > 0.9965 && ny < 0.52) {
        const br = 0.4 + hash2(x, y, 3023) * 0.6;
        col = mixRgb(col, [236, 244, 255], br * (1 - ny * 1.4));
      }
      setPixel(data, w, h, x, y, col);
    }
  }

  // 2. Soft luminous full moon halo & cratered pearl disk
  addGlow(data, w, h, moonX, moonY, moonR * 5.2, [104, 152, 198], 0.32);
  addGlow(data, w, h, moonX, moonY, moonR * 2.4, [188, 218, 242], 0.35);
  for (let y = Math.floor(moonY - moonR - 1); y <= Math.ceil(moonY + moonR + 1); y++) {
    for (let x = Math.floor(moonX - moonR - 1); x <= Math.ceil(moonX + moonR + 1); x++) {
      const dx = (x - moonX) / moonR;
      const dy = (y - moonY) / moonR;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) {
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const maria = fbm(dx * 2.4 + 0.5, dy * 2.4 - 0.2, 3037);
        const shade = clamp01(0.62 + nz * 0.34 - (maria > 0.56 ? 0.16 : 0));
        setPixel(data, w, h, x, y, mixRgb([184, 198, 210], [248, 250, 244], shade));
      }
    }
  }

  // 3. Distant misty background trees anchored strictly into hillside contour & shrubs
  const bgTipBuf: { x: number; y: number; s: number }[] = [];
  const lTreeBase1 = oakRidgeY(0.05) * h + 8 * scale;
  const lTreeBase2 = oakRidgeY(0.18) * h + 8 * scale;
  drawOakBranch(data, w, h, w * 0.05, lTreeBase1, -Math.PI * 0.44, h * 0.34, 2.8 * scale, 3, 17, scale, bgTipBuf);
  drawOakBranch(data, w, h, w * 0.18, lTreeBase2, -Math.PI * 0.48, h * 0.28, 2.2 * scale, 3, 29, scale, bgTipBuf);
  // Warm hazy birch grove behind right wing of cottage — rooted deeply inside hillside
  const rightTreeCols: RGB[] = [[164, 152, 134], [192, 176, 152], [126, 130, 132]];
  for (let t = 0; t < 4; t++) {
    const nxT = 0.72 + t * 0.072;
    const bx = w * nxT;
    const by = oakRidgeY(nxT) * h + 10 * scale;
    const dummy: { x: number; y: number; s: number }[] = [];
    drawOakBranch(data, w, h, bx, by, -Math.PI * 0.5 + (t - 1.5) * 0.07, h * (0.28 + (t % 2) * 0.06), 1.7 * scale, 3, 61 + t * 19, scale, dummy);
    for (const tip of dummy) {
      blendPixel(data, w, h, tip.x, tip.y, rightTreeCols[t % 3], 0.55);
      blendPixel(data, w, h, tip.x + 1, tip.y - 1, [234, 212, 172], 0.48);
    }
  }
  for (const tip of bgTipBuf) {
    if (tip.s > 0.40) {
      blendPixel(data, w, h, tip.x, tip.y, [72, 92, 108], 0.58);
      blendPixel(data, w, h, tip.x + 1, tip.y - 1, [156, 168, 162], 0.44);
    }
  }

  // 4. Majestic gnarled oak trunk arching right over the cottage roof!
  const oakTips: { x: number; y: number; s: number }[] = [];
  const oakBarkRamp: readonly RGB[] = [
    [14, 16, 20],
    [24, 28, 32],
    [40, 46, 50],
    [64, 68, 66],
    [108, 102, 80],
  ];
  // Sweeping S-curved primary trunk terminating at (0.415w, 0.27h)
  drawQuadraticTube(data, w, h, w * 0.282, h * 0.65, w * 0.295, h * 0.42, w * 0.415, h * 0.27, 11.2 * scale, 4.6 * scale, oakBarkRamp, 0.72, -0.68, [224, 194, 124], 0.16);
  // Wide gnarled root flare anchoring trunk deeply into hillside
  drawQuadraticTube(data, w, h, w * 0.278, h * 0.56, w * 0.23, h * 0.62, w * 0.18, h * 0.68, 5.6 * scale, 1.8 * scale, oakBarkRamp, 0.5, -0.7);
  // Connected organic primary boughs ALL anchored directly inside trunk spine!
  drawOakBranch(data, w, h, w * 0.412, h * 0.272, -Math.PI * 0.74, h * 0.195, 3.8 * scale, 4, 101, scale, oakTips);
  drawOakBranch(data, w, h, w * 0.414, h * 0.270, -Math.PI * 0.52, h * 0.185, 3.4 * scale, 4, 137, scale, oakTips);
  drawOakBranch(data, w, h, w * 0.416, h * 0.272, -Math.PI * 0.24, h * 0.215, 3.1 * scale, 4, 179, scale, oakTips);
  drawOakBranch(data, w, h, w * 0.410, h * 0.280, -Math.PI * 0.06, h * 0.195, 2.5 * scale, 3, 251, scale, oakTips);
  // Lower side boughs anchored directly along left trunk bend (t ≈ 0.62 & 0.42)
  drawOakBranch(data, w, h, w * 0.352, h * 0.352, -Math.PI * 0.88, h * 0.165, 2.6 * scale, 4, 211, scale, oakTips);
  drawOakBranch(data, w, h, w * 0.312, h * 0.440, -Math.PI * 0.96, h * 0.145, 2.2 * scale, 3, 281, scale, oakTips);

  // Airy golden-lit oak canopy leaf flecks scattered richly around outer branch tips
  for (const tip of oakTips) {
    const isGold = tip.y < h * 0.36 && (tip.s > 0.18 || tip.x < w * 0.60);
    const rad = (2.2 + tip.s * 3.4) * scale;
    const count = isGold ? 11 : 5;
    for (let k = 0; k < count; k++) {
      const ox = (hash2(k, Math.round(tip.x), 3203) - 0.5) * rad * 4.2;
      const oy = (hash2(k, Math.round(tip.y), 3209) - 0.5) * rad * 2.8;
      if (isGold && hash2(k, Math.round(tip.x + tip.y), 3217) > 0.22) {
        const gPick = hash2(k, 7, Math.round(tip.x));
        const gCol: RGB = gPick > 0.64 ? [255, 240, 162] : gPick > 0.32 ? [238, 198, 102] : [176, 138, 64];
        blendPixel(data, w, h, tip.x + ox, tip.y + oy, gCol, 0.88);
        if (gPick > 0.52) blendPixel(data, w, h, tip.x + ox + 1, tip.y + oy, [255, 248, 212], 0.52);
      } else {
        blendPixel(data, w, h, tip.x + ox, tip.y + oy, [34, 48, 52], 0.66);
      }
    }
  }
  // Delicate warm ambient halo tucked inside upper golden oak crown
  addGlow(data, w, h, w * 0.33, h * 0.13, h * 0.18, [242, 198, 96], 0.16);
  addGlow(data, w, h, w * 0.19, h * 0.26, h * 0.12, [238, 196, 102], 0.18);

  // 5. Steep enchanted wildflower hillside + subtle terrace stone retaining wall
  for (let x = 0; x < w; x++) {
    const nx = x / w;
    const topY = Math.round(oakRidgeY(nx) * h);
    for (let y = topY; y < pondTopY; y++) {
      const ny = y / h;
      const slopeT = (y - topY) / Math.max(1, pondTopY - topY);
      const moss = fbm(nx * 10.5, ny * 11.2, 3301);
      const tuft = fbm(nx * 24.0, ny * 22.0, 3313);
      // Soft lighter stepping path descending center-left from cottage door
      const pathCenter = 0.51 - Math.sin(slopeT * 2.2) * 0.04;
      const pathMask = Math.exp(-Math.pow((nx - pathCenter) / (0.08 + slopeT * 0.04), 2)) * (1 - slopeT * 0.2);
      let shade = clamp01(0.28 + moss * 0.38 + (tuft - 0.5) * 0.26 + pathMask * 0.24 + (1 - slopeT) * 0.10);
      let col = samplePaletteDither(OAK_HILL_RAMP, shade, x, y);
      // Warm amber grass patches below far left & right shrubs
      if (moss > 0.64 && slopeT > 0.38 && nx < 0.24) {
        col = mixRgb(col, [122, 102, 62], 0.42);
      }
      setPixel(data, w, h, x, y, col);
    }
  }

  // One terrace floor. The stone wall always reaches the hill, so the wings cannot float.
  const floorY = h * 0.566;
  const terraceL = w * 0.332;
  const terraceR = w * 0.724;
  for (let x = Math.round(terraceL); x <= Math.round(terraceR); x++) {
    const hillY = Math.round(oakRidgeY(x / w) * h);
    const y1 = Math.max(Math.round(floorY) + 3, hillY + 1);
    for (let y = Math.round(floorY); y <= y1; y++) {
      const mortar =
        y % Math.max(2, Math.round(3.2 * scale)) === 0 ||
        (x + Math.floor(y / 3) * 5) % Math.max(4, Math.round(7 * scale)) === 0;
      const stN = fbm(x * 0.12, y * 0.12, 3323);
      const col: RGB = mortar
        ? [48, 46, 44]
        : samplePaletteDither(OAK_STONE_RAMP, clamp01(0.28 + stN * 0.22), x, y);
      setPixel(data, w, h, x, y, col);
    }
  }

  // 6. Cottage cluster. Every wall shares floorY. Every roof covers its wall top.
  const plasterFn = (x: number, y: number, litSide: number): RGB => {
    const tex = (fbm(x * 0.08, y * 0.08, 3331) - 0.5) * 0.08;
    return samplePaletteDither(OAK_STONE_RAMP, clamp01(litSide + tex), x, y);
  };
  const roofFn = (x: number, y: number, lit: number): RGB => {
    const slate = Math.floor(y / Math.max(2, scale)) % 2 === 0 ? -0.06 : 0.04;
    const n = (fbm(x * 0.08, y * 0.08, 3343) - 0.5) * 0.06;
    return mixRgb([32, 26, 24], [92, 72, 58], clamp01(lit + slate + n));
  };
  const X = (nx: number) => w * nx;
  const Y = (ny: number) => h * ny;
  const wing = (l: number, r: number, top: number, peak: number, lit: number) => {
    fillPolyRgb(
      data,
      w,
      h,
      [[X(l), floorY], [X(l), Y(top)], [X(r), Y(top)], [X(r), floorY]],
      (x, y) => plasterFn(x, y, lit),
    );
    const overhang = 0.01;
    const mid = (l + r) * 0.5;
    fillPolyRgb(
      data,
      w,
      h,
      [[X(l - overhang), Y(top - 0.004)], [X(mid), Y(peak)], [X(r + overhang), Y(top - 0.004)]],
      (x, y) => roofFn(x, y, 0.34 + (x - X(l)) / Math.max(1, X(r - l)) * 0.28),
    );
  };

  wing(0.346, 0.422, 0.5, 0.446, 0.56);
  drawCottageWindow(data, w, h, X(0.368), Y(0.516), 7 * scale, 8 * scale, 2, 2, 10 * scale);

  wing(0.598, 0.694, 0.456, 0.402, 0.5);
  const rwPeakX = 0.646;
  const rwPeakY = 0.402;
  const rwEaveX = 0.704;
  const rwEaveY = 0.452;
  const chimT = 0.42;
  const chimX = rwPeakX + (rwEaveX - rwPeakX) * chimT;
  const chimRoofY = rwPeakY + (rwEaveY - rwPeakY) * chimT;
  fillPolyRgb(
    data,
    w,
    h,
    [
      [X(chimX - 0.008), Y(chimRoofY + 0.006)],
      [X(chimX - 0.008), Y(chimRoofY - 0.03)],
      [X(chimX + 0.012), Y(chimRoofY - 0.03)],
      [X(chimX + 0.012), Y(chimRoofY + 0.006)],
    ],
    (x, y) => plasterFn(x, y, 0.34),
  );
  drawLineRgb(data, w, h, X(chimX - 0.012), Y(chimRoofY - 0.032), X(chimX + 0.016), Y(chimRoofY - 0.032), [52, 42, 36], 1, Math.max(1, Math.round(1.3 * scale)));
  drawCottageWindow(data, w, h, X(0.622), Y(0.468), 6 * scale, 5 * scale, 2, 1, 8 * scale);
  drawCottageWindow(data, w, h, X(0.62), Y(0.498), 12 * scale, 9 * scale, 3, 2, 12 * scale);

  // Side wall, then the front face. The gable is wall; the roof is a plane that meets that gable.
  fillPolyRgb(
    data,
    w,
    h,
    [[X(0.414), floorY], [X(0.414), Y(0.454)], [X(0.512), Y(0.454)], [X(0.512), floorY]],
    (x, y) => plasterFn(x, y, 0.6),
  );
  const fL = 0.51;
  const fR = 0.61;
  const fEave = 0.436;
  const fPeakX = 0.56;
  const fPeakY = 0.346;
  fillPolyRgb(
    data,
    w,
    h,
    [[X(fL), floorY], [X(fL), Y(fEave)], [X(fR), Y(fEave)], [X(fR), floorY]],
    (x, y) => plasterFn(x, y, 0.8),
  );
  fillPolyRgb(
    data,
    w,
    h,
    [[X(fL), Y(fEave)], [X(fPeakX), Y(fPeakY)], [X(fR), Y(fEave)]],
    (x, y) => plasterFn(x, y, 0.84),
  );
  fillPolyRgb(
    data,
    w,
    h,
    [
      [X(0.398), Y(0.458)],
      [X(0.498), Y(0.356)],
      [X(fPeakX), Y(fPeakY)],
      [X(fL), Y(fEave)],
    ],
    (x, y) => roofFn(x, y, 0.4),
  );
  drawLineRgb(data, w, h, X(fL), Y(fEave), X(fPeakX), Y(fPeakY), [42, 32, 28], 1, Math.max(1, Math.round(1.5 * scale)));
  drawLineRgb(data, w, h, X(fPeakX), Y(fPeakY), X(fR), Y(fEave), [42, 32, 28], 1, Math.max(1, Math.round(1.5 * scale)));
  fillPolyRgb(
    data,
    w,
    h,
    [
      [X(0.532), Y(fPeakY + 0.008)],
      [X(0.532), Y(fPeakY - 0.034)],
      [X(0.552), Y(fPeakY - 0.034)],
      [X(0.552), Y(fPeakY + 0.008)],
    ],
    (x, y) => plasterFn(x, y, 0.4),
  );
  drawLineRgb(data, w, h, X(0.528), Y(fPeakY - 0.036), X(0.556), Y(fPeakY - 0.036), [52, 42, 36], 1, Math.max(1, Math.round(1.4 * scale)));

  // Windows stay inside the wall, below the eave and above the floor.
  drawCottageWindow(data, w, h, X(0.542), Y(0.388), 6 * scale, 7 * scale, 2, 2, 10 * scale);
  drawCottageWindow(data, w, h, X(0.524), Y(0.458), 8 * scale, 9 * scale, 2, 2, 12 * scale);
  drawCottageWindow(data, w, h, X(0.572), Y(0.456), 6 * scale, 8 * scale, 2, 2, 10 * scale);
  drawCottageWindow(data, w, h, X(0.436), Y(0.49), 5 * scale, 7 * scale, 1, 2, 8 * scale);
  const doorL = 0.534;
  const doorR = 0.554;
  fillPolyRgb(
    data,
    w,
    h,
    [[X(doorL), floorY], [X(doorL), Y(0.512)], [X(doorR), Y(0.512)], [X(doorR), floorY]],
    () => [36, 24, 20],
  );
  addGlow(data, w, h, X(0.544), Y(0.508), 12 * scale, [255, 204, 104], 0.4);
  setPixel(data, w, h, Math.round(X(0.544)), Math.round(Y(0.506)), [255, 248, 214]);

  const fenceY0 = Math.round(floorY - 7 * scale);
  const fenceY1 = Math.round(floorY + 1);
  drawLineRgb(data, w, h, terraceL + 2, fenceY0 + 1, terraceR - 2, fenceY0 + 1, [24, 26, 30], 0.9, 1);
  for (let fx = Math.round(terraceL + 2); fx <= Math.round(terraceR - 2); fx += Math.max(3, Math.round(4 * scale))) {
    if (fx > X(doorL) - 2 && fx < X(doorR) + 2) continue;
    drawLineRgb(data, w, h, fx, fenceY0, fx, fenceY1, [18, 20, 24], 0.92, 1);
  }

  // 7. Lush enchanted slope foliage, dandelion globes, wildflowers & moored rowboat
  const bushRamp: readonly RGB[] = [[10, 20, 26], [18, 38, 44], [34, 62, 64], [58, 92, 82], [96, 128, 104]];
  const warmBushRamp: readonly RGB[] = [[24, 24, 20], [54, 48, 30], [98, 82, 42], [156, 124, 58], [218, 178, 92]];
  drawPainterlyFoliage(data, w, h, w * 0.14, h * 0.68, 34 * scale, 22 * scale, bushRamp, 0.4, -0.7, 3401, 16);
  drawPainterlyFoliage(data, w, h, w * 0.04, h * 0.72, 26 * scale, 18 * scale, bushRamp, 0.3, -0.7, 3403, 12);
  drawPainterlyFoliage(data, w, h, w * 0.26, h * 0.74, 22 * scale, 14 * scale, bushRamp, 0.5, -0.7, 3405, 12);
  drawPainterlyFoliage(data, w, h, w * 0.08, h * 0.80, 30 * scale, 15 * scale, warmBushRamp, 0.5, -0.7, 3407, 14, [242, 212, 134]);
  drawPainterlyFoliage(data, w, h, w * 0.78, h * 0.74, 34 * scale, 18 * scale, bushRamp, -0.3, -0.7, 3413, 16);
  drawPainterlyFoliage(data, w, h, w * 0.92, h * 0.78, 32 * scale, 18 * scale, bushRamp, -0.4, -0.7, 3433, 14);
  drawPainterlyFoliage(data, w, h, w * 0.65, h * 0.69, 22 * scale, 12 * scale, warmBushRamp, -0.3, -0.7, 3449, 12);
  drawPainterlyFoliage(data, w, h, w * 0.40, h * 0.78, 22 * scale, 12 * scale, bushRamp, 0.2, -0.8, 3451, 10);
  drawPainterlyFoliage(data, w, h, w * 0.57, h * 0.80, 20 * scale, 10 * scale, bushRamp, -0.2, -0.8, 3453, 10);

  // Delicate white dandelion puffball globes across hillside
  for (let i = 0; i < 11; i++) {
    const dx = w * (0.20 + hash2(i, 3, 3457) * 0.62);
    const dy = h * (0.64 + hash2(i, 7, 3461) * 0.17);
    const dr = (2.6 + hash2(i, 11, 3463) * 2.8) * scale;
    drawLineRgb(data, w, h, dx, dy + dr * 0.4, dx + (i % 2 === 0 ? 1 : -1) * 1.5 * scale, dy + dr * 2.8, [68, 96, 86], 0.7, 1);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      drawLineRgb(data, w, h, dx, dy, dx + Math.cos(a) * dr, dy + Math.sin(a) * dr, [196, 216, 218], 0.48, 1);
      setPixel(data, w, h, dx + Math.cos(a) * dr, dy + Math.sin(a) * dr, [238, 246, 244]);
    }
    setPixel(data, w, h, dx, dy, [246, 250, 244]);
  }

  // Abundant fairytale blue, white, lavender & golden wildflowers
  const wfCols: [RGB, RGB, RGB][] = [
    [[142, 184, 224], [218, 238, 255], [250, 224, 148]],
    [[218, 212, 198], [252, 250, 242], [238, 192, 108]],
    [[158, 142, 204], [214, 204, 248], [250, 228, 162]],
    [[224, 178, 86], [255, 226, 136], [136, 92, 34]],
  ];
  for (let i = 0; i < 210; i++) {
    const nx = 0.02 + hash2(i, 1, 3467) * 0.96;
    const minY = oakRidgeY(nx) + 0.025;
    const ny = minY + hash2(i, 5, 3469) * (0.835 - minY);
    if (ny > 0.84) continue;
    const pal = wfCols[i % wfCols.length];
    const sz = ny > 0.72 ? (0.9 + hash2(i, 9, 3491) * 1.1) * scale : (0.6 + hash2(i, 9, 3491) * 0.7) * scale;
    drawWildflowerBlossom(data, w, h, nx * w, ny * h, sz, pal[0], pal[1], pal[2], [18, 34, 40], ny > 0.73);
  }

  // Small white moored wooden rowboat resting on bottom-left shoreline
  const bx = w * 0.305;
  const by = pondTopY + 1.5 * scale;
  fillPolyRgb(data, w, h, [
    [bx - 21 * scale, by - 4.5 * scale],
    [bx - 16 * scale, by + 1.5 * scale],
    [bx + 17 * scale, by + 1.5 * scale],
    [bx + 22 * scale, by - 5.5 * scale],
    [bx + 10 * scale, by - 3.6 * scale],
    [bx - 10 * scale, by - 3.6 * scale],
  ], (x, y) => {
    const shade = clamp01(0.42 + (by - y) / (6 * scale) * 0.42 + (x - bx) / (40 * scale) * 0.16);
    return mixRgb([86, 98, 102], [228, 224, 206], shade);
  });
  drawLineRgb(data, w, h, bx - 20 * scale, by - 4.4 * scale, bx + 21 * scale, by - 5.4 * scale, [242, 236, 218], 0.9, 1);

  // 8. Base mirrored tranquil moonlit pond (animated ripples applied per frame!)
  for (let y = pondTopY; y < h; y++) {
    const depth = (y - pondTopY) / Math.max(1, h - pondTopY);
    const srcY = Math.max(0, Math.min(pondTopY - 1, Math.round(pondTopY - (y - pondTopY) * 1.45)));
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const srcP = (srcY * w + x) * 4;
      const refl: RGB = [data[srcP], data[srcP + 1], data[srcP + 2]];
      const pondTint: RGB = mixRgb([34, 72, 86], [16, 40, 52], clamp01(depth * 0.85));
      let col = mixRgb(pondTint, refl, 0.48 - depth * 0.12);
      // Reflected golden window columns dropping cleanly down into water
      const g1 = Math.exp(-Math.pow((nx - 0.545) / 0.022, 2));
      const g2 = Math.exp(-Math.pow((nx - 0.648) / 0.020, 2));
      const g3 = Math.exp(-Math.pow((nx - 0.454) / 0.016, 2));
      const goldRef = clamp01((g1 * 0.68 + g2 * 0.54 + g3 * 0.46) * (0.65 + (1 - depth) * 0.35));
      if (goldRef > 0.02) col = mixRgb(col, [242, 186, 86], goldRef * 0.62);
      // Moonlight silver-teal path across right-center pond
      const moonRef = Math.exp(-Math.pow((nx - 0.74) / 0.09, 2)) * (0.36 + (1 - depth) * 0.2);
      col = mixRgb(col, [164, 206, 218], clamp01(moonRef));
      setPixel(data, w, h, x, y, col);
    }
  }
}

function renderHilltopOakCottage(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const base = getStaticBase("hilltop-oak-cottage", w, h, (buf) => bakeHilltopOakCottage(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const pondTopY = Math.floor(h * 0.845);

  // Dynamic 1: Smooth animated pond water ripple shimmer (scanline horizontal wobble!)
  for (let y = pondTopY + 1; y < h; y++) {
    const depth = (y - pondTopY) / Math.max(1, h - pondTopY);
    const wave = Math.sin(y * 0.55 - timeSec * 2.4) * (1.2 + depth * 2.6) * scale;
    const shift = Math.round(wave);
    const rowOff = y * w * 4;
    for (let x = 0; x < w; x++) {
      const sx = x + shift;
      if (sx < 0 || sx >= w) continue;
      const sp = rowOff + sx * 4;
      const dp = rowOff + x * 4;
      data[dp] = base[sp];
      data[dp + 1] = base[sp + 1];
      data[dp + 2] = base[sp + 2];
    }
    // Crisp specular moonlight / golden ripple glints on wave crests
    const shimmerBand = Math.sin(y * 0.72 + timeSec * 1.9);
    if (shimmerBand > 0.78) {
      const alpha = (shimmerBand - 0.78) * 1.6 * (1 - depth * 0.45);
      for (let gx = Math.round(w * 0.42); gx <= Math.round(w * 0.68); gx += Math.max(2, Math.round(4 * scale))) {
        const jx = gx + Math.sin(y * 0.4 + timeSec * 2.1) * 4 * scale;
        const lit = Math.exp(-Math.pow((gx / w - 0.55) / 0.09, 2));
        if (lit > 0.25) blendPixel(data, w, h, jx, y, [255, 224, 134], alpha * lit);
      }
      for (let gx = Math.round(w * 0.66); gx <= Math.round(w * 0.84); gx += Math.max(2, Math.round(5 * scale))) {
        const jx = gx + Math.cos(y * 0.35 - timeSec * 1.7) * 5 * scale;
        blendPixel(data, w, h, jx, y, [202, 232, 240], alpha * 0.55);
      }
    }
  }

  // Dynamic 2: Subtle breathing cottage amber glow & lantern pulse
  const lampPulse = 0.86 + Math.sin(timeSec * 3.1) * 0.14;
  addGlow(data, w, h, w * 0.454, h * 0.532, 20 * scale, [255, 198, 86], 0.18 * lampPulse);
  addGlow(data, w, h, w * 0.548, h * 0.415, 24 * scale, [255, 208, 102], 0.10 * (0.9 + Math.sin(timeSec * 1.7 + 1.2) * 0.1));

  // Dynamic 3: Twinkling night sky stars
  for (let i = 0; i < 28; i++) {
    const sx = w * (0.04 + hash2(i, 2, 3511) * 0.92);
    const sy = h * (0.03 + hash2(i, 8, 3517) * 0.38);
    const tw = Math.pow(0.5 + 0.5 * Math.sin(timeSec * (1.8 + (i % 4) * 0.65) + i * 2.1), 3);
    if (tw > 0.2) {
      drawSparkleStar(data, w, h, sx, sy, tw > 0.72 ? Math.round(2 * scale) : 1, [250, 252, 255], [164, 204, 244]);
    }
  }

  // Dynamic 4: Enchanted golden fireflies & oak canopy pollen drifting softly
  for (let i = 0; i < 20; i++) {
    const inCrown = i < 7;
    const fx = inCrown
      ? w * (0.14 + hash2(i, 13, 3527) * 0.42) + Math.sin(timeSec * 0.8 + i * 1.7) * 6 * scale
      : w * (0.08 + hash2(i, 17, 3529) * 0.84) + Math.sin(timeSec * 0.9 + i * 2.3) * 9 * scale;
    const fy = inCrown
      ? h * (0.09 + hash2(i, 19, 3533) * 0.22) + Math.cos(timeSec * 0.7 + i) * 4 * scale
      : h * (0.60 + hash2(i, 23, 3539) * 0.24) + Math.cos(timeSec * 1.1 + i * 1.9) * 5 * scale;
    const pulse = Math.pow(0.5 + 0.5 * Math.sin(timeSec * (2.2 + (i % 5) * 0.45) + i * 3.1), 2);
    if (pulse > 0.14) {
      addGlow(data, w, h, fx, fy, (inCrown ? 4.5 : 5.5) * scale, [255, 224, 112], 0.34 * pulse);
      setPixel(data, w, h, fx, fy, [255, 250, 206]);
    }
  }

  // Dynamic 5: Tiny expanding mooring ripples near wooden boat
  const rProg = (timeSec * 0.45) % 1;
  const brx = w * 0.305;
  const bry = pondTopY + 3.5 * scale;
  const rRad = (14 + rProg * 20) * scale;
  const rAlpha = (1 - rProg) * 0.36;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    blendPixel(data, w, h, brx + Math.cos(a) * rRad, bry + Math.sin(a) * rRad * 0.2, [196, 228, 232], rAlpha);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 22: Moonlit Bench ("lunar-bench-astronaut")                       */
/* -------------------------------------------------------------------------- */

const LUNAR_REGOLITH_RAMP: readonly RGB[] = [
  [12, 16, 22],
  [28, 34, 42],
  [58, 66, 76],
  [98, 108, 118],
  [146, 154, 164],
  [192, 198, 204],
  [228, 232, 236],
];

function lunarHorizonY(nx: number): number {
  const dx = nx - 0.5;
  return 0.455 + dx * dx * 0.28;
}

function bakeLunarBenchAstronaut(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;

  // 1. Deep obsidian space cosmos + electric ice-blue lunar horizon rim glow
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const horY = lunarHorizonY(nx);
      if (ny < horY) {
        let col: RGB = [2, 3, 7];
        const distPx = (horY - ny) * h;
        // Razor-thin electric ice-blue atmospheric limb glow!
        if (distPx < 22 * scale) {
          const glow1 = Math.exp(-distPx / (2.3 * scale));
          const glow2 = Math.exp(-distPx / (7.5 * scale));
          col = mixRgb(col, [42, 128, 212], clamp01(glow2 * 0.72));
          col = mixRgb(col, [164, 226, 255], clamp01(glow1 * 0.92));
        }
        // Subtle crisp star dusting
        const st = hash2(x, y, 3607);
        if (st > 0.9984 && distPx > 12 * scale) {
          const br = 0.42 + hash2(x, y, 3613) * 0.58;
          col = [Math.round(br * 224), Math.round(br * 234), Math.round(br * 255)];
        }
        setPixel(data, w, h, x, y, col);
      } else {
        // Foreshortened lunar regolith surface with stark shadowed maria bands
        const t = (ny - horY) / Math.max(0.01, 1 - horY);
        const perspY = Math.pow(t, 0.52);
        const regN = fbm(nx * 9.0, perspY * 18.0, 3617);
        const fineN = fbm(nx * 28.0, perspY * 44.0, 3623);
        const band = fbm(nx * 3.8 + 0.4, perspY * 9.5 - 0.8, 3631);
        // Dramatic mid-horizon dark crater shadow ridge (like reference!)
        const darkRidge = smoothstep(0.20, 0.30, t) * (1 - smoothstep(0.46, 0.58, t)) * smoothstep(0.42, 0.62, band);
        let shade = clamp01(0.76 - t * 0.34 + (regN - 0.5) * 0.24 + (fineN - 0.5) * 0.14 - darkRidge * 0.62);
        // Bright ground spotlight pool directly around streetlamp & park bench!
        const poolDist = Math.hypot((nx - 0.51) / 0.21, (ny - 0.785) / 0.095);
        const lampPool = Math.exp(-poolDist * poolDist * 1.35);
        shade = clamp01(shade + lampPool * 0.44 - (t > 0.78 && poolDist > 1.25 ? 0.26 : 0));
        // Sharp atmospheric cyan glaze right along curved horizon crest
        let col = samplePaletteDither(LUNAR_REGOLITH_RAMP, shade, x, y);
        if (t < 0.028) {
          col = mixRgb(col, [186, 224, 248], (1 - t / 0.028) * 0.52);
        }
        // Subtle blue-white cast inside spotlight pool
        if (lampPool > 0.08) {
          col = mixRgb(col, [224, 236, 246], clamp01(lampPool * 0.34));
        }
        setPixel(data, w, h, x, y, col);
      }
    }
  }

  // 2. Scattered stark foreshortened moon rocks & sharp foreground shadows
  for (let i = 0; i < 68; i++) {
    const rx = w * (0.02 + hash2(i, 3, 3637) * 0.96);
    const ry = h * (0.58 + Math.pow(hash2(i, 7, 3643), 0.7) * 0.40);
    const isNear = ry > h * 0.80;
    const radX = (isNear ? 2.4 + hash2(i, 11, 3659) * 5.6 : 1.2 + hash2(i, 11, 3659) * 2.4) * scale;
    const radY = radX * (0.38 + hash2(i, 13, 3671) * 0.22);
    // Harsh diagonal cast shadow away from lamp
    const shDir = rx < w * 0.48 ? -1 : 1;
    fillEllipseRgb(data, w, h, rx + shDir * radX * 1.15, ry + radY * 0.45, radX * 1.4, radY * 0.55, [8, 11, 16], 0.76);
    // Lit top edge rock face + black underside
    fillEllipseRgb(data, w, h, rx, ry, radX, radY, [18, 22, 28], 0.96);
    fillEllipseRgb(data, w, h, rx - shDir * radX * 0.22, ry - radY * 0.25, radX * 0.68, radY * 0.52, isNear ? [146, 154, 164] : [116, 124, 134], 0.9);
  }

  // 3. Long cast shadows behind streetlamp pole & astronaut bench
  fillPolyRgb(data, w, h, [
    [w * 0.295, h * 0.79],
    [w * 0.14, h * 0.835],
    [w * 0.16, h * 0.848],
    [w * 0.31, h * 0.796],
  ], () => [10, 14, 20], 0.68);
  fillPolyRgb(data, w, h, [
    [w * 0.46, h * 0.80],
    [w * 0.69, h * 0.835],
    [w * 0.72, h * 0.818],
    [w * 0.59, h * 0.785],
  ], () => [12, 16, 22], 0.66);

  // 4. Tall lonely metal utility streetlamp on left
  const poleX = w * 0.295;
  const poleTop = h * 0.14;
  const poleBot = h * 0.795;
  // Support guy wires & sagging service line
  drawLineRgb(data, w, h, poleX, h * 0.56, poleX - 24 * scale, poleBot + 1 * scale, [38, 44, 52], 0.85, 1);
  drawLineRgb(data, w, h, poleX, h * 0.58, poleX + 18 * scale, poleBot - 1 * scale, [38, 44, 52], 0.78, 1);
  drawQuadraticTube(data, w, h, poleX - 2.5 * scale, h * 0.38, poleX - 6 * scale, h * 0.59, poleX + 1.5 * scale, h * 0.78, 0.5 * scale, 0.5 * scale, [[34, 40, 48], [62, 68, 76]], 1, 0);
  // Top truss cross-arm
  drawLineRgb(data, w, h, poleX - 20 * scale, poleTop + 4 * scale, poleX + 20 * scale, poleTop + 4 * scale, [58, 64, 74], 0.96, Math.max(1, Math.round(1.8 * scale)));
  drawLineRgb(data, w, h, poleX - 13 * scale, poleTop + 14 * scale, poleX, poleTop + 4 * scale, [46, 52, 62], 0.9, 1);
  drawLineRgb(data, w, h, poleX + 13 * scale, poleTop + 14 * scale, poleX, poleTop + 4 * scale, [46, 52, 62], 0.9, 1);
  // Main weathered steel column
  drawQuadraticTube(data, w, h, poleX, poleTop, poleX, (poleTop + poleBot) * 0.5, poleX, poleBot, 2.2 * scale, 3.6 * scale, [[24, 28, 36], [56, 62, 72], [94, 102, 112], [134, 144, 154]], 0.92, -0.35);
  // Lamp arm reaching gracefully toward astronaut bench
  const lampX = w * 0.495;
  const lampY = h * 0.285;
  drawLineRgb(data, w, h, poleX + 2 * scale, h * 0.36, lampX - 10 * scale, lampY + 1 * scale, [64, 72, 84], 0.96, Math.max(1, Math.round(1.8 * scale)));
  // Lamp hood & brilliant emitter lens
  fillPolyRgb(data, w, h, [
    [lampX - 14 * scale, lampY + 3 * scale],
    [lampX - 7 * scale, lampY - 4 * scale],
    [lampX + 9 * scale, lampY - 1 * scale],
    [lampX + 11 * scale, lampY + 5 * scale],
  ], (_x, y) => mixRgb([36, 42, 50], [118, 128, 140], clamp01((lampY + 3 - y) / (7 * scale))));
  fillEllipseRgb(data, w, h, lampX + 1 * scale, lampY + 5 * scale, 9.5 * scale, 2.4 * scale, [242, 250, 255], 0.98);

  // 5. Wooden slatted park bench anchored on lunar regolith
  const bx0 = w * 0.435;
  const bx1 = w * 0.655;
  const bSeatY = h * 0.745;
  const woodRamp: readonly RGB[] = [[44, 28, 22], [86, 56, 38], [134, 92, 62], [176, 128, 88]];
  // Rear dark iron leg frame
  drawLineRgb(data, w, h, bx0 + 8 * scale, h * 0.675, bx0 + 6 * scale, h * 0.805, [22, 24, 30], 0.98, Math.max(1, Math.round(1.8 * scale)));
  drawLineRgb(data, w, h, bx1 - 8 * scale, h * 0.675, bx1 - 6 * scale, h * 0.805, [22, 24, 30], 0.98, Math.max(1, Math.round(1.8 * scale)));
  // Backrest slats
  for (let s = 0; s < 3; s++) {
    const sy = Math.round(h * (0.684 + s * 0.020));
    const lit = 0.42 + (2 - s) * 0.22;
    fillPolyRgb(data, w, h, [[bx0, sy], [bx1, sy], [bx1, sy + 4.2 * scale], [bx0, sy + 4.2 * scale]], (x) => {
      const dSpot = 1 - Math.abs(x / w - 0.52) * 2.2;
      return samplePaletteDither(woodRamp, clamp01(lit + dSpot * 0.26), x, sy);
    });
  }
  // Bench seat slats
  fillPolyRgb(data, w, h, [[bx0 - 3 * scale, bSeatY], [bx1 + 3 * scale, bSeatY], [bx1 + 1 * scale, bSeatY + 5 * scale], [bx0 - 1 * scale, bSeatY + 5 * scale]], (x) => samplePaletteDither(woodRamp, clamp01(0.68 - Math.abs(x / w - 0.52) * 1.4), x, bSeatY));
  // Front iron legs
  drawLineRgb(data, w, h, bx0 + 4 * scale, bSeatY + 4 * scale, bx0 + 2 * scale, h * 0.818, [18, 22, 28], 1, Math.max(1, Math.round(2 * scale)));
  drawLineRgb(data, w, h, bx1 - 4 * scale, bSeatY + 4 * scale, bx1 - 2 * scale, h * 0.818, [18, 22, 28], 1, Math.max(1, Math.round(2 * scale)));

  // 6. Detailed lone white-suited astronaut sitting contemplatively on the bench
  const ax = w * 0.545;
  const ay = h * 0.725;
  const suitRamp: readonly RGB[] = [[64, 72, 84], [122, 130, 142], [186, 194, 204], [228, 234, 240], [250, 252, 255]];
  // PLSS backpack behind torso
  fillPolyRgb(data, w, h, [
    [ax + 5 * scale, ay - 24 * scale],
    [ax + 20 * scale, ay - 23 * scale],
    [ax + 21 * scale, ay + 2 * scale],
    [ax + 6 * scale, ay + 4 * scale],
  ], (x, y) => samplePaletteDither(suitRamp, clamp01(0.55 - (y - (ay - 24 * scale)) / (28 * scale) * 0.28 + (x - ax) / (40 * scale) * 0.14), x, y));
  // Seated thighs extending slightly left-forward
  drawQuadraticTube(data, w, h, ax - 3 * scale, ay + 4 * scale, ax - 11 * scale, ay + 6 * scale, ax - 15 * scale, ay + 10 * scale, 5.2 * scale, 4.4 * scale, suitRamp, -0.3, -0.9);
  drawQuadraticTube(data, w, h, ax + 5 * scale, ay + 5 * scale, ax - 1 * scale, ay + 7 * scale, ax - 4 * scale, ay + 12 * scale, 5.0 * scale, 4.2 * scale, suitRamp, -0.3, -0.9);
  // Calves descending to boots on ground
  drawQuadraticTube(data, w, h, ax - 14 * scale, ay + 10 * scale, ax - 16 * scale, ay + 19 * scale, ax - 18 * scale, ay + 27 * scale, 4.4 * scale, 3.8 * scale, suitRamp, -0.4, -0.8);
  drawQuadraticTube(data, w, h, ax - 4 * scale, ay + 12 * scale, ax - 6 * scale, ay + 20 * scale, ax - 7 * scale, ay + 28 * scale, 4.2 * scale, 3.6 * scale, suitRamp, -0.4, -0.8);
  // Sturdy lunar boots
  fillEllipseRgb(data, w, h, ax - 20 * scale, ay + 28.5 * scale, 5.6 * scale, 2.5 * scale, [38, 44, 52]);
  fillEllipseRgb(data, w, h, ax - 9 * scale, ay + 29.5 * scale, 5.6 * scale, 2.5 * scale, [38, 44, 52]);
  // Torso slightly leaning forward in quiet contemplation
  drawQuadraticTube(data, w, h, ax + 1 * scale, ay + 3 * scale, ax + 1 * scale, ay - 8 * scale, ax - 1 * scale, ay - 19 * scale, 8.8 * scale, 9.6 * scale, suitRamp, -0.4, -0.82);
  // Chest control module + tiny red/orange stripes
  fillPolyRgb(data, w, h, [
    [ax - 7 * scale, ay - 14 * scale],
    [ax + 1 * scale, ay - 14 * scale],
    [ax + 0 * scale, ay - 4 * scale],
    [ax - 8 * scale, ay - 4 * scale],
  ], () => [146, 152, 160]);
  drawLineRgb(data, w, h, ax - 6 * scale, ay - 11 * scale, ax - 2 * scale, ay - 11 * scale, [212, 74, 58], 0.9, 1);
  // Arms resting on knees
  drawQuadraticTube(data, w, h, ax - 7 * scale, ay - 17 * scale, ax - 13 * scale, ay - 7 * scale, ax - 11 * scale, ay + 5 * scale, 3.9 * scale, 3.1 * scale, suitRamp, -0.5, -0.75);
  drawQuadraticTube(data, w, h, ax + 6 * scale, ay - 16 * scale, ax + 5 * scale, ay - 6 * scale, ax - 3 * scale, ay + 6 * scale, 3.8 * scale, 3.0 * scale, suitRamp, -0.4, -0.8);
  // Subtle red/orange shoulder patch
  fillEllipseRgb(data, w, h, ax + 6 * scale, ay - 14 * scale, 2.0 * scale, 1.5 * scale, [196, 78, 52]);
  // Ribbed dark gloves
  fillEllipseRgb(data, w, h, ax - 11 * scale, ay + 6.5 * scale, 2.6 * scale, 2.0 * scale, [58, 66, 76]);
  fillEllipseRgb(data, w, h, ax - 3 * scale, ay + 7.5 * scale, 2.6 * scale, 2.0 * scale, [58, 66, 76]);
  // Sculpted white spacesuit helmet + dark reflective visor
  const hx = ax - 1.5 * scale;
  const hy = ay - 26.5 * scale;
  const hr = 9.2 * scale;
  fillEllipseRgb(data, w, h, hx, hy, hr, hr * 0.96, [238, 242, 246]);
  // Top bright highlight from streetlamp directly above
  addGlow(data, w, h, hx - 2 * scale, hy - 5 * scale, hr * 0.95, [255, 255, 255], 0.32);
  // Glossy dark curved visor
  fillEllipseRgb(data, w, h, hx - 2.6 * scale, hy + 0.5 * scale, hr * 0.66, hr * 0.56, [12, 18, 26]);
  // Subtle pale cyan arc reflection on upper visor
  drawLineRgb(data, w, h, hx - 6.5 * scale, hy - 2.2 * scale, hx - 1.5 * scale, hy - 3.6 * scale, [164, 218, 252], 0.72, 1);
  // Subtle helmet neck ring
  drawLineRgb(data, w, h, hx - 6.5 * scale, hy + 8 * scale, hx + 5 * scale, hy + 8 * scale, [76, 84, 96], 0.95, Math.max(1, Math.round(1.5 * scale)));
}

function renderLunarBenchAstronaut(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const base = getStaticBase("lunar-bench-astronaut", w, h, (buf) => bakeLunarBenchAstronaut(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const lampX = w * 0.495;
  const lampY = h * 0.285;
  const beamPulse = 0.92 + Math.sin(timeSec * 2.3) * 0.08;

  // Dynamic 1: Volumetric hazy streetlamp light cone (additive smooth falloff!)
  const coneTopY = Math.round(lampY + 4 * scale);
  const coneBotY = Math.round(h * 0.80);
  const coneH = Math.max(1, coneBotY - coneTopY);
  for (let y = coneTopY; y <= coneBotY; y++) {
    const t = (y - coneTopY) / coneH;
    const cx = lampX + t * 14 * scale;
    const halfSpan = (8.5 + t * 68) * scale;
    const vFade = Math.pow(1 - t * 0.72, 1.35) * 0.24 * beamPulse;
    const x0 = Math.max(0, Math.floor(cx - halfSpan));
    const x1 = Math.min(w - 1, Math.ceil(cx + halfSpan));
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      const fx = Math.abs(x - cx) / Math.max(1, halfSpan);
      if (fx >= 1) continue;
      const edge = (1 - fx * fx) * (1 - fx * fx);
      const a = edge * vFade;
      const p = (row + x) * 4;
      const r = data[p] + 196 * a;
      const g = data[p + 1] + 220 * a;
      const b = data[p + 2] + 245 * a;
      data[p] = r > 255 ? 255 : r | 0;
      data[p + 1] = g > 255 ? 255 : g | 0;
      data[p + 2] = b > 255 ? 255 : b | 0;
    }
  }
  addGlow(data, w, h, lampX + 1 * scale, lampY + 5 * scale, 26 * scale, [196, 228, 255], 0.34 * beamPulse);

  // Dynamic 2: Drifting illuminated lunar dust motes floating inside light cone
  for (let i = 0; i < 24; i++) {
    const prog = (hash2(i, 3, 3701) + timeSec * (0.045 + (i % 4) * 0.014)) % 1;
    const t = 0.08 + prog * 0.88;
    const cy = coneTopY + t * coneH;
    const cxCenter = lampX + t * 14 * scale;
    const halfSpan = (7 + t * 58) * scale;
    const sway = (hash2(i, 9, 3709) - 0.5) * 1.65 + Math.sin(timeSec * 1.1 + i * 2.3) * 0.14;
    const px = cxCenter + sway * halfSpan;
    const vis = Math.sin(prog * Math.PI) * (1 - Math.min(1, Math.abs(sway)));
    if (vis > 0.12) {
      blendPixel(data, w, h, px, cy, [238, 246, 255], vis * 0.82);
    }
  }

  // Dynamic 3: Subtle telemetry LED blink on astronaut chest & backpack + twinkling stars
  const redBlink = Math.sin(timeSec * 3.2) > 0.55;
  const cyanBlink = Math.sin(timeSec * 1.9 + 1.4) > 0.25;
  if (redBlink) {
    addGlow(data, w, h, w * 0.545 - 6 * scale, h * 0.725 - 8 * scale, 4 * scale, [255, 86, 68], 0.45);
    setPixel(data, w, h, w * 0.545 - 6 * scale, h * 0.725 - 8 * scale, [255, 198, 178]);
  }
  if (cyanBlink) {
    setPixel(data, w, h, w * 0.545 + 18 * scale, h * 0.725 - 19 * scale, [118, 232, 255]);
  }
  for (let i = 0; i < 16; i++) {
    const sx = w * (0.04 + hash2(i, 5, 3719) * 0.92);
    const sy = h * (0.03 + hash2(i, 11, 3727) * 0.32);
    const tw = Math.pow(0.5 + 0.5 * Math.sin(timeSec * (1.7 + (i % 3) * 0.5) + i * 2.7), 3);
    if (tw > 0.35) blendPixel(data, w, h, sx, sy, [230, 242, 255], tw * 0.9);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 23: Saturn Over Cumulus ("saturn-over-cumulus")                   */
/* -------------------------------------------------------------------------- */

const CUMULUS_SKY_RAMP: readonly RGB[] = [
  [2, 6, 18],
  [7, 15, 36],
  [14, 28, 58],
  [26, 46, 84],
  [44, 68, 112],
];

const CUMULUS_CLOUD_RAMP: readonly RGB[] = [
  [10, 14, 24],
  [24, 32, 46],
  [48, 58, 76],
  [84, 94, 110],
  [136, 142, 154],
  [212, 206, 190],
  [254, 246, 224],
];

function bakeSaturnOverCumulus(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;

  // 1. Deep sapphire cosmos with diagonal painterly cirrus streaks & stars
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      let col = samplePaletteDither(CUMULUS_SKY_RAMP, clamp01(ny * 0.92 + 0.08), x, y);
      // Stretched diagonal cirrus cloud ribbons sweeping bottom-left to top-right
      const u = nx * 0.80 - ny * 0.60;
      const v = nx * 0.60 + ny * 0.80;
      const cirrus = fbm(u * 13.0 + 0.8, v * 2.8 - 1.1, 3803);
      const streak = smoothstep(0.46, 0.72, cirrus) * (0.25 + 0.75 * smoothstep(0.08, 0.62, ny));
      if (streak > 0.01) {
        const cTint = mixRgb([34, 58, 96], [108, 134, 166], clamp01(fbm(nx * 6, ny * 6, 3821)));
        col = mixRgb(col, cTint, streak * 0.44);
      }
      // Subtle distant blue nebula haze around Saturn band
      const neb = Math.exp(-Math.pow((nx - 0.48) / 0.34, 2) - Math.pow((ny - 0.34) / 0.20, 2));
      col = mixRgb(col, [48, 86, 146], clamp01(neb * 0.22));
      // Multi-tier starfield
      const st = hash2(x, y, 3823);
      if (st > 0.9968 && ny < 0.72) {
        const br = 0.42 + hash2(x, y, 3833) * 0.58;
        col = mixRgb(col, [216, 234, 255], br);
      }
      setPixel(data, w, h, x, y, col);
    }
  }

  // 2. Radiant ice-blue Saturn with mathematically sorted 3D tilted rings!
  const scx = w * 0.50;
  const scy = h * 0.335;
  const satR = Math.min(w, h) * 0.122;
  const tilt = -0.30;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const squash = 0.27;
  // Light from lower-right matching crescent highlight in reference
  const lx = 0.58;
  const ly = 0.48;
  const lz = Math.sqrt(1 - lx * lx - ly * ly);

  // Soft icy blue planetary glow halo behind Saturn
  addGlow(data, w, h, scx, scy, satR * 3.1, [82, 152, 232], 0.34);
  addGlow(data, w, h, scx, scy, satR * 1.75, [156, 212, 255], 0.38);

  const ringColor = (rNorm: number, shadowFactor: number): [RGB, number] | null => {
    if (rNorm < 1.28 || rNorm > 2.52) return null;
    if (rNorm > 2.00 && rNorm < 2.13) return null; // Crisp Cassini Division!
    let alpha = 0.85;
    let base: RGB = [176, 214, 244];
    if (rNorm < 1.56) {
      // Translucent C-ring
      alpha = 0.42 + (rNorm - 1.28) * 1.1;
      base = [122, 162, 206];
    } else if (rNorm <= 2.00) {
      // Dense bright B-ring with subtle fine bands
      const band = Math.sin(rNorm * 82.0) * 0.12;
      alpha = 0.90 + band * 0.5;
      base = mixRgb([178, 214, 246], [244, 250, 255], clamp01(0.55 + band));
    } else {
      // Delicate outer A-ring with crisp rim
      const band = Math.sin(rNorm * 95.0) * 0.10;
      alpha = 0.68 + (rNorm > 2.42 ? 0.18 : 0);
      base = mixRgb([138, 178, 224], [228, 242, 255], clamp01(0.5 + band + (rNorm > 2.44 ? 0.3 : 0)));
    }
    if (shadowFactor > 0.01) base = mixRgb(base, [18, 28, 48], clamp01(shadowFactor));
    return [base, clamp01(alpha)];
  };

  const bx0 = Math.max(0, Math.floor(scx - satR * 2.65));
  const bx1 = Math.min(w - 1, Math.ceil(scx + satR * 2.65));
  const by0 = Math.max(0, Math.floor(scy - satR * 1.25));
  const by1 = Math.min(h - 1, Math.ceil(scy + satR * 1.25));

  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const dx = x - scx;
      const dy = y - scy;
      // Rotate into ring frame
      const rx = dx * cosT + dy * sinT;
      const ry = -dx * sinT + dy * cosT;
      const ryScaled = ry / squash;
      const rNorm = Math.hypot(rx, ryScaled) / satR;
      const pDist = Math.hypot(dx, dy) / satR;

      const isFrontRing = ry > 0;
      const isBackRing = ry <= 0;

      // Back half of ring behind Saturn
      if (isBackRing) {
        const ringHit = ringColor(rNorm, rx < -satR * 0.25 ? Math.min(0.82, Math.abs(rx + satR * 0.25) / (satR * 1.1) * 0.9) : 0);
        if (ringHit && pDist >= 0.98) {
          blendPixel(data, w, h, x, y, ringHit[0], ringHit[1]);
        }
      }

      // Saturn 3D icy gas sphere
      if (pDist <= 1.0) {
        const nx = dx / satR;
        const ny = dy / satR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dot = nx * lx + ny * ly + nz * lz;
        const lat = -nx * sinT + ny * cosT;
        const band = fbm(nx * 2.2, lat * 11.5, 3847);
        const surf: RGB = mixRgb([124, 174, 224], [238, 248, 255], clamp01(0.32 + Math.sin(lat * 18.0 + band * 1.8) * 0.16 + band * 0.42));
        // Subtle crisp shadow of rings across northern hemisphere
        const ringShadow = lat > -0.18 && lat < -0.02 ? 0.22 : 0;
        const lit = clamp01(0.08 + Math.max(0, dot) * 1.05 - ringShadow);
        const col = mixRgb([26, 40, 68], surf, Math.pow(lit, 0.78));
        // Soft luminous rim glow on bright lower-right edge
        const rim = Math.pow(1 - nz, 2.2) * clamp01(dot * 1.4);
        setPixel(data, w, h, x, y, mixRgb(col, [242, 250, 255], clamp01(rim * 0.65)));
      }

      // Front half of ring sweeping smoothly across planet equator
      if (isFrontRing) {
        const ringHit = ringColor(rNorm, 0);
        if (ringHit) {
          blendPixel(data, w, h, x, y, ringHit[0], ringHit[1]);
        }
      }
    }
  }

  // Tiny glowing moons hovering around Saturn ring plane
  drawSparkleStar(data, w, h, scx + satR * 1.72, scy - satR * 0.62, Math.max(1, Math.round(2 * scale)), [250, 252, 255], [142, 198, 255]);
  drawSparkleStar(data, w, h, scx - satR * 0.92, scy - satR * 1.06, 1, [242, 248, 255], [134, 188, 248]);

  // 3. Towering cumulonimbus cloudbank with moon-rimmed silver-gold light marching!
  const puffs: readonly [number, number, number][] = [
    // Tall central thunderhead tower
    [0.43, 0.64, 0.105], [0.51, 0.66, 0.095], [0.37, 0.70, 0.095],
    [0.48, 0.74, 0.125], [0.59, 0.74, 0.115], [0.32, 0.77, 0.110],
    [0.40, 0.80, 0.130], [0.54, 0.83, 0.135], [0.66, 0.80, 0.115],
    [0.74, 0.85, 0.105], [0.24, 0.85, 0.115], [0.16, 0.92, 0.120],
    // Broad billowing lower storm base
    [0.06, 0.94, 0.115], [0.28, 0.94, 0.145], [0.46, 0.95, 0.160],
    [0.64, 0.94, 0.150], [0.82, 0.94, 0.135], [0.94, 0.95, 0.125],
    // Dramatic right moonlit shoulder puffs
    [0.68, 0.86, 0.105], [0.78, 0.88, 0.095], [0.86, 0.91, 0.090],
    // Upper crisp crown cauliflower bumps
    [0.39, 0.62, 0.062], [0.47, 0.62, 0.068], [0.56, 0.68, 0.072],
    [0.63, 0.73, 0.068], [0.70, 0.79, 0.062], [0.28, 0.73, 0.062],
  ];

  const cloudDensity = (nx: number, ny: number): number => {
    let d = -1.0;
    const wNoise = (fbm(nx * 14.0, ny * 14.0, 3863) - 0.5) * 0.055 + (fbm(nx * 28.0, ny * 28.0, 3877) - 0.5) * 0.025;
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const dist = Math.hypot((nx - pf[0]) * 1.15, ny - pf[1]);
      const val = pf[2] - dist + wNoise;
      if (val > d) d = val;
    }
    return d;
  };

  const cStartY = Math.floor(h * 0.52);
  for (let y = cStartY; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const d = cloudDensity(nx, ny);
      if (d <= 0) continue;
      // Light-march toward moonlit top-right sky!
      const dSun = cloudDensity(nx + 0.022, ny - 0.028);
      const dSun2 = cloudDensity(nx + 0.052, ny - 0.060);
      const edgeRim = clamp01(1 - d / 0.026);
      const topRightBias = smoothstep(-0.01, 0.08, d - dSun) * 0.7 + smoothstep(-0.01, 0.11, d - dSun2) * 0.3;
      const litHeight = clamp01((1 - (ny - 0.56) / 0.44) * 0.55 + (nx - 0.25) * 0.45);
      // Warm cream-gold blazing silver lining along sunlit cloud crests!
      const crest = clamp01(topRightBias * (0.48 + edgeRim * 0.65) * (0.45 + litHeight * 0.75));
      const baseDeep = clamp01(0.12 + (1 - Math.min(1, d / 0.08)) * 0.24 + topRightBias * 0.32 + crest * 0.62);
      // Crisp bright moonlit gold rim right where cloud breaks open to right sky
      let col = samplePaletteDither(CUMULUS_CLOUD_RAMP, baseDeep, x, y);
      if (edgeRim > 0.35 && dSun < 0.008 && nx > 0.36) {
        col = mixRgb(col, [255, 248, 224], clamp01((edgeRim - 0.35) * 1.4));
      }
      setPixel(data, w, h, x, y, col);
    }
  }
}

function renderSaturnOverCumulus(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const base = getStaticBase("saturn-over-cumulus", w, h, (buf) => bakeSaturnOverCumulus(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 1: Soft breathing icy-blue corona glow behind Saturn
  const pulse = 0.88 + Math.sin(timeSec * 1.5) * 0.12;
  addGlow(data, w, h, w * 0.50, h * 0.335, Math.min(w, h) * 0.28, [104, 178, 255], 0.12 * pulse);

  // Dynamic 2: Multi-tier twinkling starfield with occasional bright sapphire cross flares
  for (let i = 0; i < 42; i++) {
    const sx = w * (0.03 + hash2(i, 3, 3907) * 0.94);
    const sy = h * (0.03 + hash2(i, 7, 3911) * 0.60);
    if (Math.hypot(sx - w * 0.5, sy - h * 0.335) < Math.min(w, h) * 0.20) continue;
    const tw = Math.pow(0.5 + 0.5 * Math.sin(timeSec * (1.8 + (i % 5) * 0.55) + i * 1.9), 3);
    if (tw > 0.22) {
      drawSparkleStar(data, w, h, sx, sy, tw > 0.78 && i % 4 === 0 ? Math.round(3 * scale) : 1, [246, 252, 255], [134, 198, 255]);
    }
  }

  // Dynamic 3: Soft feathered high-altitude drifting cloud veils (NO rigid straight sticks!)
  for (let i = 0; i < 5; i++) {
    const wispX = ((hash2(i, 11, 3917) * w + timeSec * (4.0 + i * 1.4) * scale) % (w + 140 * scale)) - 70 * scale;
    const wispY = h * (0.12 + i * 0.11);
    const len = (28 + (i % 3) * 14) * scale;
    for (let k = 0; k < 10; k++) {
      const t = k / 9;
      const env = Math.sin(t * Math.PI);
      const px = wispX + t * len;
      const py = wispY - t * len * 0.36;
      addGlow(data, w, h, px, py, (5 + env * 5) * scale, [112, 148, 194], env * 0.045);
    }
  }

  // Dynamic 4: Occasional delicate diagonal shooting star across upper sky
  const cycle = timeSec % 6.2;
  if (cycle < 0.75) {
    const p = cycle / 0.75;
    const hx = w * (0.12 + p * 0.34);
    const hy = h * (0.05 + p * 0.18);
    const tx = hx - 28 * scale;
    const ty = hy - 14 * scale;
    const alpha = Math.sin(p * Math.PI);
    drawLineRgb(data, w, h, tx, ty, hx, hy, [196, 228, 255], alpha * 0.85, 1);
    setPixel(data, w, h, hx, hy, [255, 255, 255]);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 24: Emerald Pond Cat ("emerald-pond-cat")                         */
/* -------------------------------------------------------------------------- */

const EMERALD_WATER_RAMP: readonly RGB[] = [
  [3, 12, 10],
  [8, 28, 22],
  [16, 62, 46],
  [32, 116, 82],
  [66, 178, 118],
  [138, 224, 128],
  [234, 246, 146],
];

function drawCatSilhouetteShape(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  scale: number,
  col: RGB,
  rimCol: RGB | null,
  mirrorCenterY?: number,
): void {
  const mapY = (y: number) => (mirrorCenterY === undefined ? y : mirrorCenterY + (mirrorCenterY - y) * 0.86);
  const cx = w * 0.455;
  const solidRamp: readonly RGB[] = [col, col];

  // Tail sweeping dramatically up-right in a graceful S-curve (pure sleek obsidian!)
  drawQuadraticTube(data, w, h, cx - 6 * scale, mapY(h * 0.255), cx + 44 * scale, mapY(h * 0.305), cx + 70 * scale, mapY(h * 0.14), 6.2 * scale, 4.0 * scale, solidRamp, 0, 0);
  // Rounded haunches & arched feline spine curving gracefully downward
  drawQuadraticTube(data, w, h, cx - 10 * scale, mapY(h * 0.255), cx - 22 * scale, mapY(h * 0.385), cx - 2 * scale, mapY(h * 0.51), 17.5 * scale, 12.2 * scale, solidRamp, 0, 0);
  // Smooth connecting back & shoulder fill
  fillEllipseRgb(data, w, h, cx - 10 * scale, mapY(h * 0.30), 16.5 * scale, 15 * scale, col);
  fillEllipseRgb(data, w, h, cx - 3 * scale, mapY(h * 0.455), 13.5 * scale, 11.5 * scale, col);
  // Outstretched slender front paw touching water at (0.442w, 0.665h)
  drawQuadraticTube(data, w, h, cx - 8 * scale, mapY(h * 0.50), cx - 9 * scale, mapY(h * 0.59), cx - 4 * scale, mapY(h * 0.665), 4.6 * scale, 2.8 * scale, solidRamp, 0, 0);
  // Delicate paw toes touching water surface
  fillEllipseRgb(data, w, h, cx - 3.5 * scale, mapY(h * 0.664), 3.6 * scale, 2.2 * scale, col);
  // Slightly tucked opposite shoulder paw
  drawQuadraticTube(data, w, h, cx - 14 * scale, mapY(h * 0.43), cx - 20 * scale, mapY(h * 0.47), cx - 18 * scale, mapY(h * 0.52), 3.6 * scale, 2.4 * scale, solidRamp, 0, 0);
  // Sculpted cat head angled downward-right
  const hx = cx + 6 * scale;
  const hy = mapY(h * 0.548);
  fillEllipseRgb(data, w, h, hx, hy, 13.8 * scale, 11.4 * scale, col);
  fillEllipseRgb(data, w, h, hx + 4 * scale, mapY(h * 0.578), 8.2 * scale, 5.2 * scale, col);
  // Sharp pointed ears!
  fillPolyRgb(data, w, h, [[hx - 9 * scale, mapY(h * 0.52)], [hx - 14 * scale, mapY(h * 0.455)], [hx - 1.5 * scale, mapY(h * 0.495)]], () => col);
  fillPolyRgb(data, w, h, [[hx + 5 * scale, mapY(h * 0.505)], [hx + 16.5 * scale, mapY(h * 0.468)], [hx + 13.5 * scale, mapY(h * 0.54)]], () => col);

  if (rimCol) {
    // Whisper-thin luminous emerald-gold rim light strictly along right contour & tail underside
    const tailPts = 28;
    for (let i = 0; i < tailPts; i++) {
      const t = i / (tailPts - 1);
      const mt = 1 - t;
      const tx = mt * mt * (cx - 6 * scale) + 2 * mt * t * (cx + 44 * scale) + t * t * (cx + 70 * scale);
      const ty = mt * mt * (h * 0.255) + 2 * mt * t * (h * 0.305) + t * t * (h * 0.14);
      const rad = (6.2 + (4.0 - 6.2) * t) * scale;
      blendPixel(data, w, h, tx, ty + rad + 0.5, [212, 246, 132], 0.52 * (1 - t * 0.45));
    }
    // Delicate connected spine rim & subtle velvet ear fur edge
    for (let i = 0; i < 20; i++) {
      const t = i / 19;
      const mt = 1 - t;
      const rx = mt * mt * (cx - 10 * scale) + 2 * mt * t * (cx - 22 * scale) + t * t * (cx - 2 * scale);
      const ry = mt * mt * (h * 0.255) + 2 * mt * t * (h * 0.385) + t * t * (h * 0.51);
      const rad = (17.5 + (12.2 - 17.5) * t) * scale;
      blendPixel(data, w, h, rx + rad, ry, rimCol, 0.48);
      blendPixel(data, w, h, rx + rad - 1, ry, [86, 164, 96], 0.28);
      // Soft tiny connected fur tuft ticks right ON the left haunch outline
      if (i > 1 && i < 16 && i % 2 === 0) {
        drawLineRgb(data, w, h, rx - rad + 2 * scale, ry, rx - rad - 1.5 * scale, ry - 1 * scale, col, 0.96, 1);
      }
    }
    // Fine curved delicate cat whiskers
    for (let k = -1; k <= 1; k++) {
      const wy = hy + (3.2 + k * 1.4) * scale;
      drawLineRgb(data, w, h, hx + 9 * scale, wy, hx + 25 * scale, wy + (k * 2.5 + 1.5) * scale, [212, 236, 206], 0.62, 1);
      drawLineRgb(data, w, h, hx - 5 * scale, wy + 2 * scale, hx - 18 * scale, wy + (k * 2 + 3) * scale, [154, 206, 174], 0.50, 1);
    }
    // Subtle inner ear tufts
    drawLineRgb(data, w, h, hx - 10 * scale, h * 0.488, hx - 6.5 * scale, h * 0.51, [88, 152, 108], 0.65, 1);
  }
}

function bakeEmeraldPondCat(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const pawX = w * 0.442;
  const pawY = h * 0.665;

  // 1. Expressive painterly emerald-gold nocturnal pond canvas (smooth organic bursts — zero box edges!)
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const warp = fbm(nx * 4.2 + 1.2, ny * 4.2 - 0.8, 4013);
      const stroke = fbm(nx * 10.5 + warp * 1.8, ny * 6.5 - warp * 1.3, 4021);
      // Blazing luminous chartreuse-gold corridor curving vertically behind cat spine!
      const spineX = 0.505 - Math.sin((ny - 0.20) * 3.1) * 0.04;
      const coreGlow = Math.exp(-Math.pow((nx - spineX) / 0.135, 2) - Math.pow((ny - 0.46) / 0.30, 2));
      const poolGlow = Math.exp(-Math.pow((nx - 0.48) / 0.25, 2) - Math.pow((ny - 0.72) / 0.27, 2));
      const val = clamp01(0.05 + coreGlow * 0.86 + poolGlow * 0.45 + (stroke - 0.5) * 0.38);
      let col = samplePaletteDither(EMERALD_WATER_RAMP, val, x, y);

      // Smooth painterly deep violet haze & warm amber oil-burst (NO hard if-box!)
      const violetMask = Math.exp(-Math.pow((nx - 0.84) / 0.16, 2) - Math.pow((ny - 0.74) / 0.20, 2)) * smoothstep(0.35, 0.75, stroke);
      if (violetMask > 0.01) col = mixRgb(col, [72, 54, 114], clamp01(violetMask * 0.78));
      const amberBurst = Math.exp(-Math.pow((nx - 0.57) / 0.15, 2) - Math.pow((ny - 0.19) / 0.12, 2)) * (0.45 + 0.55 * smoothstep(0.28, 0.76, stroke));
      if (amberBurst > 0.01) col = mixRgb(col, [248, 162, 62], clamp01(amberBurst * 0.88));
      setPixel(data, w, h, x, y, col);
    }
  }

  // Soft radiant chartreuse-gold bloom behind cat arch & paw contact point
  addGlow(data, w, h, w * 0.515, h * 0.35, h * 0.24, [248, 224, 96], 0.42);
  addGlow(data, w, h, pawX + 8 * scale, pawY - 12 * scale, h * 0.20, [106, 242, 164], 0.36);

  // Expressive sweeping painterly curved brush strokes & delicate micro jewel flecks (NO confetti dots!)
  const splashCols: RGB[] = [[248, 224, 112], [96, 244, 198], [248, 148, 92], [164, 242, 138]];
  // Expressive sweeping painterly curved ripple arcs & delicate water jewel flecks
  for (let i = 0; i < 42; i++) {
    const sx = w * (0.04 + hash2(i, 3, 4049) * 0.92);
    const sy = h * (0.04 + hash2(i, 7, 4051) * 0.92);
    const r = (0.6 + hash2(i, 11, 4057) * 1.1) * scale;
    fillEllipseRgb(data, w, h, sx, sy, r * 1.3, r * 0.65, splashCols[i % splashCols.length], 0.36 + hash2(i, 13, 4073) * 0.32);
  }
  for (let i = 0; i < 14; i++) {
    const cx = w * (0.14 + hash2(i, 17, 4079) * 0.72);
    const cy = h * (0.18 + hash2(i, 19, 4091) * 0.66);
    const rx = (18 + hash2(i, 23, 4093) * 28) * scale;
    const ry = rx * 0.28;
    const a0 = hash2(i, 29, 4099) * Math.PI * 2;
    const col: RGB = i % 2 === 0 ? [126, 238, 174] : [250, 232, 132];
    for (let k = 0; k < 18; k++) {
      const a = a0 + (k / 18) * 1.35;
      blendPixel(data, w, h, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, col, Math.sin((k / 17) * Math.PI) * 0.28);
    }
  }

  // 2. Inverted dark emerald reflection silhouette of the cat beneath paw touch point!
  const reflBuf = new Uint8ClampedArray(data.length);
  drawCatSilhouetteShape(reflBuf, w, h, scale, [10, 32, 26], null, pawY);
  for (let y = Math.floor(pawY); y < h; y++) {
    const depth = (y - pawY) / Math.max(1, h - pawY);
    const wobble = Math.round(Math.sin(y * 0.38) * (1.2 + depth * 2.8) * scale);
    for (let x = 0; x < w; x++) {
      const sx = x + wobble;
      if (sx < 0 || sx >= w) continue;
      const sp = (y * w + sx) * 4;
      if (reflBuf[sp + 3] > 0) {
        const dp = (y * w + x) * 4;
        const a = 0.62 - depth * 0.16;
        data[dp] = Math.round(data[dp] * (1 - a) + reflBuf[sp] * a);
        data[dp + 1] = Math.round(data[dp + 1] * (1 - a) + reflBuf[sp + 1] * a);
        data[dp + 2] = Math.round(data[dp + 2] * (1 - a) + reflBuf[sp + 2] * a);
      }
    }
  }

  // 3. Hero sleek black cat silhouette with luminous emerald-gold rim light!
  drawCatSilhouetteShape(data, w, h, scale, [4, 7, 9], [164, 232, 128]);
}

function renderEmeraldPondCat(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const base = getStaticBase("emerald-pond-cat", w, h, (buf) => bakeEmeraldPondCat(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const pawX = w * 0.442;
  const pawY = h * 0.665;

  // Dynamic 1: Soft breathing luminous gold-jade bloom behind cat spine
  const pulse = 0.85 + Math.sin(timeSec * 1.9) * 0.15;
  addGlow(data, w, h, w * 0.515, h * 0.37, h * 0.19, [242, 246, 122], 0.12 * pulse);

  // Dynamic 2: Expanding concentric golden-emerald water ripples from paw contact!
  for (let i = 0; i < 4; i++) {
    const prog = (timeSec * 0.42 + i * 0.25) % 1;
    const radX = (4 + prog * 62) * scale;
    const radY = radX * 0.34;
    const alpha = Math.pow(1 - prog, 1.3) * 0.78;
    const col: RGB = i % 2 === 0 ? [252, 246, 164] : [118, 250, 206];
    const segs = 36;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      // Leave tiny natural painterly breaks in outer ripples
      if (prog > 0.35 && Math.sin(a * 5 + i * 1.7) < -0.55) continue;
      const px = pawX + Math.cos(a) * radX;
      const py = pawY + Math.sin(a) * radY;
      blendPixel(data, w, h, px, py, col, alpha);
      if (prog < 0.5) blendPixel(data, w, h, px, py + 1, [255, 255, 224], alpha * 0.45);
    }
  }
  addGlow(data, w, h, pawX, pawY, 12 * scale, [198, 255, 206], 0.36 * pulse);

  // Dynamic 3: Piercing glowing emerald cat eyes with occasional slow graceful blink!
  const blinkCycle = timeSec % 5.4;
  const eyeOpen = blinkCycle > 5.05 ? Math.abs(Math.sin((blinkCycle - 5.05) * 9.0)) : 1;
  const hx = w * 0.455 + 6 * scale;
  const hy = h * 0.548;
  const ex1 = hx - 2.6 * scale;
  const ex2 = hx + 6.4 * scale;
  const ey = hy + 2.5 * scale;
  if (eyeOpen > 0.25) {
    addGlow(data, w, h, ex1, ey, 6.2 * scale, [64, 255, 134], 0.42 * eyeOpen);
    addGlow(data, w, h, ex2, ey, 6.2 * scale, [64, 255, 134], 0.42 * eyeOpen);
    fillEllipseRgb(data, w, h, ex1, ey, 2.3 * scale, 1.45 * scale * eyeOpen, [118, 255, 152]);
    fillEllipseRgb(data, w, h, ex2, ey, 2.2 * scale, 1.35 * scale * eyeOpen, [118, 255, 152]);
    setPixel(data, w, h, ex1, ey, [224, 255, 212]);
    setPixel(data, w, h, ex2, ey, [224, 255, 212]);
  }

  // Dynamic 4: Floating sunlit pollen / water jewel sparkles drifting gently
  for (let i = 0; i < 18; i++) {
    const sx = w * (0.12 + hash2(i, 5, 4111) * 0.76) + Math.sin(timeSec * 0.8 + i * 2.1) * 5 * scale;
    const sy = h * (0.12 + hash2(i, 9, 4127) * 0.78) + Math.cos(timeSec * 0.65 + i * 1.7) * 4 * scale;
    const tw = Math.pow(0.5 + 0.5 * Math.sin(timeSec * (2.4 + (i % 4) * 0.5) + i * 2.9), 2);
    if (tw > 0.28) {
      blendPixel(data, w, h, sx, sy, i % 2 === 0 ? [255, 244, 156] : [132, 252, 208], tw * 0.88);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 25: Celestial Tarot ("tarot-sun-moon")                            */
/* -------------------------------------------------------------------------- */

function drawTarotFourPointStar(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: RGB,
  coreCol: RGB,
): void {
  const pts: Pt2[] = [
    [cx, cy - ry],
    [cx + rx * 0.16, cy - ry * 0.16],
    [cx + rx, cy],
    [cx + rx * 0.16, cy + ry * 0.16],
    [cx, cy + ry],
    [cx - rx * 0.16, cy + ry * 0.16],
    [cx - rx, cy],
    [cx - rx * 0.16, cy - ry * 0.16],
  ];
  fillPolyRgb(data, w, h, pts, (x, y) => {
    const d = Math.hypot((x - cx) / Math.max(1, rx), (y - cy) / Math.max(1, ry));
    return d < 0.28 ? coreCol : col;
  });
  strokePolyRgb(data, w, h, pts, [10, 8, 8], 0.88, 1);
}

function drawTarotCloudBank(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  lobes: readonly [number, number, number][],
  goldFromTop: boolean,
  scale: number,
): void {
  const ink: RGB = [8, 9, 12];
  const fillDark: RGB = [28, 52, 58];
  const fillMid: RGB = [56, 90, 88];
  const fillHi: RGB = [96, 128, 116];
  const goldCol: RGB = [234, 182, 90];
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  for (const l of lobes) {
    minX = Math.min(minX, Math.floor((l[0] - l[2] * 1.45) * w));
    maxX = Math.max(maxX, Math.ceil((l[0] + l[2] * 1.45) * w));
    minY = Math.min(minY, Math.floor((l[1] - l[2] * 1.2) * h));
    maxY = Math.max(maxY, Math.ceil((l[1] + l[2] * 1.2) * h));
  }
  minX = Math.max(0, minX);
  maxX = Math.min(w - 1, maxX);
  minY = Math.max(0, minY);
  maxY = Math.min(h - 1, maxY);

  const field = (nx: number, ny: number): number => {
    let best = -1;
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      const v = l[2] - Math.hypot((nx - l[0]) * 0.82, ny - l[1]);
      if (v > best) best = v;
    }
    return best;
  };

  for (let y = minY; y <= maxY; y++) {
    const ny = y / h;
    for (let x = minX; x <= maxX; x++) {
      const nx = x / w;
      const d = field(nx, ny);
      if (d <= 0) continue;
      if (d < 0.0085) {
        setPixel(data, w, h, x, y, ink);
        continue;
      }
      // Check direction facing Sun/Moon crest for luminous woodcut ochre rim!
      const dyOff = goldFromTop ? -0.020 : 0.020;
      const dEdge = field(nx + 0.012, ny + dyOff);
      const isLitRim = d - dEdge > 0.005;
      const swirl = fbm(nx * 24.0, ny * 24.0, 4261);
      const foldLine = Math.abs(Math.sin(d * 135.0 + swirl * 3.8)) > 0.90 && d < 0.055;
      if (foldLine) {
        setPixel(data, w, h, x, y, ink);
        continue;
      }
      let col = d > 0.042 ? fillMid : mixRgb(fillDark, fillMid, clamp01(d / 0.042));
      if (isLitRim && d < 0.030) {
        col = d < 0.018 ? goldCol : mixRgb(fillHi, goldCol, 0.52);
      } else if (!isLitRim && ((x + y) % Math.max(3, Math.round(4 * scale)) === 0) && d < 0.038) {
        col = mixRgb(col, ink, 0.32);
      }
      setPixel(data, w, h, x, y, col);
    }
  }
}

function bakeTarotSunMoon(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const ink: RGB = [8, 9, 12];

  // 1. Deep ink-black starfield with vintage woodcut stippled stars
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const bgGlow = Math.exp(-Math.pow((nx - 0.5) / 0.36, 2) - Math.pow((ny - 0.48) / 0.44, 2));
      let col: RGB = mixRgb([4, 6, 10], [12, 30, 38], clamp01(bgGlow * 0.94));
      const st = hash2(x, y, 4201);
      if (st > 0.9938) {
        const br = hash2(x, y, 4211);
        col = br > 0.72 ? [246, 224, 158] : br > 0.4 ? [228, 226, 212] : [206, 114, 72];
      }
      setPixel(data, w, h, x, y, col);
    }
  }

  // Thin vintage celestial orbital arc linking Sun & Moon
  const orbCx = w * 0.50;
  const orbCy = h * 0.52;
  const orbR = h * 0.25;
  for (let k = 0; k < 180; k++) {
    const a = (k / 180) * Math.PI * 2;
    blendPixel(data, w, h, orbCx + Math.cos(a) * orbR * 0.9, orbCy + Math.sin(a) * orbR, [76, 134, 136], 0.55);
  }

  // 2. Radiant Engraved Sun (16 bold undulating wavy flame rays + marbled woodcut disc!)
  const sunX = w * 0.50;
  const sunY = h * 0.305;
  const sunR = Math.min(w, h) * 0.130;
  addGlow(data, w, h, sunX, sunY, sunR * 3.1, [238, 124, 42], 0.25);
  addGlow(data, w, h, sunX, sunY, sunR * 1.9, [255, 198, 72], 0.32);

  const rayCount = 16;
  for (let r = 0; r < rayCount; r++) {
    const baseAng = (r / rayCount) * Math.PI * 2;
    const isGoldRay = r % 2 === 0;
    const rayLen = sunR * (isGoldRay ? 1.24 : 1.06);
    const waveDir = isGoldRay ? 1 : -1;
    const steps = 28;
    const leftPts: Pt2[] = [];
    const rightPts: Pt2[] = [];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const dist = sunR * 0.86 + t * rayLen;
      const wave = Math.sin(t * Math.PI * 2.1) * waveDir * (0.08 + t * 0.085);
      const a = baseAng + wave;
      const halfW = (1 - t) * sunR * 0.195 * Math.pow(1 - t * 0.35, 0.65);
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      const px = sunX + Math.cos(a) * dist;
      const py = sunY + Math.sin(a) * dist;
      leftPts.push([px + nx * halfW, py + ny * halfW]);
      rightPts.push([px - nx * halfW, py - ny * halfW]);
    }
    const poly: Pt2[] = [...leftPts, ...rightPts.reverse()];
    fillPolyRgb(data, w, h, poly, (x, y) => {
      const d = Math.hypot(x - sunX, y - sunY);
      const t = clamp01((d - sunR * 0.86) / rayLen);
      return isGoldRay
        ? mixRgb([255, 228, 114], [222, 130, 44], t * 0.78)
        : mixRgb([242, 122, 58], [176, 56, 36], t * 0.76);
    });
    strokePolyRgb(data, w, h, poly, ink, 0.94, 1);
    for (let s = 2; s < steps - 4; s++) {
      const t = s / steps;
      const dist = sunR * 0.9 + t * rayLen;
      const a = baseAng + Math.sin(t * Math.PI * 2.1) * waveDir * (0.08 + t * 0.085);
      setPixel(data, w, h, sunX + Math.cos(a) * dist, sunY + Math.sin(a) * dist, [112, 46, 26]);
    }
  }

  // Sun disk: vintage marbled burnt-terracotta left & radiant golden-ivory right
  for (let y = Math.floor(sunY - sunR - 2); y <= Math.ceil(sunY + sunR + 2); y++) {
    for (let x = Math.floor(sunX - sunR - 2); x <= Math.ceil(sunX + sunR + 2); x++) {
      const dx = (x - sunX) / sunR;
      const dy = (y - sunY) / sunR;
      const d = Math.hypot(dx, dy);
      if (d > 1.04) continue;
      if (d > 0.93) {
        setPixel(data, w, h, x, y, ink);
        continue;
      }
      const marble = fbm(dx * 3.8 + 0.5, dy * 3.8 - 0.3, 4219);
      const crater = fbm(dx * 6.8 - 1.1, dy * 6.8 + 0.9, 4229);
      const split = dx + (marble - 0.5) * 0.48;
      let col: RGB;
      if (split < -0.02) {
        col = crater > 0.58 ? [126, 48, 28] : marble > 0.48 ? [204, 92, 40] : [238, 146, 66];
        if (Math.abs(Math.sin(dx * 16 - dy * 14)) > 0.92 && crater < 0.48) col = [76, 30, 18];
      } else {
        col = crater > 0.68 ? [228, 156, 56] : [255, 228, 118];
        if (Math.abs(split) < 0.032) col = ink;
      }
      if (Math.abs(d - 0.86) < 0.022) col = [108, 48, 26];
      setPixel(data, w, h, x, y, col);
    }
  }

  // 3. Serene Engraved Crescent Moon (curved ivory outer crescent + steel-blue sculpted profile!)
  const moonX = w * 0.50;
  const moonY = h * 0.725;
  const moonR = Math.min(w, h) * 0.168;
  addGlow(data, w, h, moonX + moonR * 0.25, moonY, moonR * 2.3, [104, 166, 206], 0.24);

  const innerCx = moonX - moonR * 0.36;
  const innerCy = moonY - moonR * 0.08;
  const innerR = moonR * 0.82;
  // Curved terminator arc separating shaded steel-blue face & glowing ivory crescent!
  const termCx = moonX - moonR * 0.34;
  const termCy = moonY - moonR * 0.05;
  const termR = moonR * 1.04;
  for (let y = Math.floor(moonY - moonR - 2); y <= Math.ceil(moonY + moonR + 2); y++) {
    for (let x = Math.floor(moonX - moonR - 2); x <= Math.ceil(moonX + moonR + 2); x++) {
      const dx = (x - moonX) / moonR;
      const dy = (y - moonY) / moonR;
      const dOuter = Math.hypot(dx, dy);
      if (dOuter > 1.03) continue;
      const prof = Math.sin(clamp01((dy + 0.65) / 1.3) * Math.PI);
      const noseBump = Math.exp(-Math.pow((dy - 0.06) / 0.11, 2)) * 0.18;
      const lipBump = Math.exp(-Math.pow((dy - 0.30) / 0.06, 2)) * 0.09;
      const chinBump = Math.exp(-Math.pow((dy - 0.48) / 0.08, 2)) * 0.10;
      const dInner = Math.hypot((x - innerCx) / innerR, (y - innerCy) / innerR);
      if (dInner < 0.90 && dx < -0.18 + prof * 0.16 - noseBump - lipBump - chinBump) continue;

      if (dOuter > 0.95 || (dInner < 0.94 && dx < -0.10 + prof * 0.16 - noseBump - lipBump - chinBump)) {
        setPixel(data, w, h, x, y, ink);
        continue;
      }

      const dTerm = Math.hypot(x - termCx, y - termCy) / termR;
      const crater = fbm(dx * 5.8 + 1.2, dy * 5.8 - 0.5, 4241);
      let col: RGB;
      if (dTerm < 0.95) {
        // Steel-blue serene profile cheek & subtle woodcut contour hatching
        const hatch = (Math.abs(Math.sin(dx * 28 + dy * 10)) > 0.92 && dTerm < 0.66);
        col = hatch ? [34, 48, 62] : mixRgb([66, 96, 122], [116, 148, 168], clamp01((dTerm - 0.3) * 1.15 + crater * 0.22));
        // Closed sleeping eyelash curve & serene mouth
        if (Math.abs(dy + 0.10 + (dx + 0.03) * (dx + 0.03) * 1.2) < 0.024 && dx > -0.14 && dx < 0.14) col = ink;
        if (Math.abs(dy - 0.24) < 0.022 && dx > -0.12 && dx < 0.04) col = ink;
      } else {
        // Curved antique ivory-cream outer lit crescent!
        col = crater > 0.68 ? [184, 178, 152] : mixRgb([224, 214, 182], [252, 246, 222], clamp01((dTerm - 0.95) * 4.5));
      }
      setPixel(data, w, h, x, y, col);
    }
  }

  // 4. Merged scalloped baroque Tarot cloud banks (single crisp outer ink contour!)
  drawTarotCloudBank(data, w, h, [
    [0.03, 0.22, 0.095], [0.11, 0.20, 0.085], [0.19, 0.15, 0.080], [0.27, 0.12, 0.068], [0.06, 0.15, 0.072],
  ], false, scale);
  drawTarotCloudBank(data, w, h, [
    [0.03, 0.50, 0.095], [0.12, 0.52, 0.082], [0.21, 0.55, 0.070], [0.29, 0.57, 0.052], [0.08, 0.44, 0.064],
  ], true, scale);
  drawTarotCloudBank(data, w, h, [
    [0.04, 0.92, 0.105], [0.14, 0.91, 0.092], [0.24, 0.95, 0.082], [0.09, 0.85, 0.070],
  ], true, scale);
  drawTarotCloudBank(data, w, h, [
    [0.78, 0.94, 0.085], [0.87, 0.90, 0.095], [0.96, 0.92, 0.105], [0.91, 0.84, 0.068],
  ], true, scale);
  drawTarotCloudBank(data, w, h, [
    [0.86, 0.17, 0.065], [0.94, 0.14, 0.078],
  ], false, scale);

  // 5. Sharp 4-pointed vermilion compass stars flanking Sun & Moon
  drawTarotFourPointStar(data, w, h, w * 0.25, h * 0.70, 14 * scale, 18 * scale, [218, 86, 54], [254, 214, 134]);
  drawTarotFourPointStar(data, w, h, w * 0.78, h * 0.56, 16 * scale, 22 * scale, [226, 98, 56], [255, 224, 138]);
  drawTarotFourPointStar(data, w, h, w * 0.86, h * 0.22, 12 * scale, 16 * scale, [212, 82, 52], [252, 206, 118]);
  drawTarotFourPointStar(data, w, h, w * 0.18, h * 0.61, 7 * scale, 10 * scale, [206, 76, 48], [248, 198, 118]);

  // 6. Delicate double-line antique gold Tarot frame border
  const pad = Math.round(7 * scale);
  const goldLine: RGB = [196, 152, 84];
  strokePolyRgb(data, w, h, [[pad, pad], [w - 1 - pad, pad], [w - 1 - pad, h - 1 - pad], [pad, h - 1 - pad]], goldLine, 0.78, 1);
  strokePolyRgb(data, w, h, [[pad + 3, pad + 3], [w - 4 - pad, pad + 3], [w - 4 - pad, h - 4 - pad], [pad + 3, h - 4 - pad]], [104, 84, 52], 0.65, 1);
}

function renderTarotSunMoon(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const base = getStaticBase("tarot-sun-moon", w, h, (buf) => bakeTarotSunMoon(w, h, buf));
  data.set(base);
  const scale = w / 320;

  // Dynamic 1: Warm pulsing solar aura & cool moonshine halo
  const sunPulse = 0.82 + Math.sin(timeSec * 1.8) * 0.18;
  const moonPulse = 0.86 + Math.cos(timeSec * 1.3) * 0.14;
  addGlow(data, w, h, w * 0.50, h * 0.305, Math.min(w, h) * 0.31, [252, 168, 52], 0.14 * sunPulse);
  addGlow(data, w, h, w * 0.53, h * 0.725, Math.min(w, h) * 0.25, [118, 194, 224], 0.12 * moonPulse);

  // Dynamic 2: Twinkling vermilion 4-point star gleams
  const stars: readonly [number, number, number][] = [
    [0.25, 0.70, 0], [0.78, 0.56, 1.4], [0.86, 0.22, 2.8], [0.18, 0.61, 4.1],
  ];
  for (const s of stars) {
    const p = Math.pow(0.5 + 0.5 * Math.sin(timeSec * 2.4 + s[2]), 2);
    if (p > 0.22) {
      addGlow(data, w, h, s[0] * w, s[1] * h, 9 * scale, [255, 146, 78], 0.32 * p);
      setPixel(data, w, h, s[0] * w, s[1] * h, [255, 248, 212]);
    }
  }

  // Dynamic 3: Antique gold celestial motes drifting slowly along orbital ring
  const orbCx = w * 0.50;
  const orbCy = h * 0.52;
  const orbR = h * 0.25;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + timeSec * (0.20 + (i % 3) * 0.06);
    const rad = orbR * (0.86 + (i % 3) * 0.12);
    const mx = orbCx + Math.cos(a) * rad * 0.9;
    const my = orbCy + Math.sin(a) * rad;
    const tw = 0.45 + 0.55 * Math.sin(timeSec * 3.1 + i * 1.9);
    blendPixel(data, w, h, mx, my, [255, 226, 134], tw * 0.85);
  }
}

/* -------------------------------------------------------------------------- */
/* Painting 26: Prism Rose Cathedral ("cathedral-stained-glass")              */
/* -------------------------------------------------------------------------- */

function glassInsideArch(nx: number, ny: number): boolean {
  if (nx < 0.145 || nx > 0.855 || ny > 0.96 || ny < 0.04) return false;
  if (ny >= 0.44) return true;
  // Smooth Gothic pointed lancet curve meeting at apex (0.50, 0.04)
  const sideDist = Math.abs(nx - 0.5) / 0.355;
  const archH = Math.pow(Math.max(0, 1 - Math.pow(sideDist, 1.38)), 0.68);
  return ny >= 0.44 - archH * 0.40;
}

function drawGlassLily(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  size: number,
  tilt: number,
  petalBase: RGB,
  petalEdge: RGB,
): void {
  const lead: RGB = [16, 18, 28];
  // 5 translucent cupped glass petals radiating upward
  for (let i = -2; i <= 2; i++) {
    const a = tilt - Math.PI * 0.5 + i * 0.38;
    const len = size * (i === 0 ? 1.15 : Math.abs(i) === 1 ? 1.0 : 0.78);
    const wid = size * 0.36;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const poly: Pt2[] = [
      [cx, cy],
      [cx + Math.cos(a) * len * 0.55 + nx * wid, cy + Math.sin(a) * len * 0.55 + ny * wid],
      [cx + Math.cos(a) * len, cy + Math.sin(a) * len],
      [cx + Math.cos(a) * len * 0.55 - nx * wid, cy + Math.sin(a) * len * 0.55 - ny * wid],
    ];
    fillPolyRgb(data, w, h, poly, (x, y) => {
      const t = clamp01(Math.hypot(x - cx, y - cy) / Math.max(1, len));
      return mixRgb(petalBase, petalEdge, t);
    });
    strokePolyRgb(data, w, h, poly, lead, 0.85, 1);
  }
  // Glowing golden stamen crown
  addGlow(data, w, h, cx, cy - size * 0.35, size * 0.65, [255, 224, 118], 0.38);
  setPixel(data, w, h, cx, cy - size * 0.3, [255, 246, 186]);
  setPixel(data, w, h, cx - 1, cy - size * 0.25, [255, 224, 112]);
  setPixel(data, w, h, cx + 1, cy - size * 0.25, [255, 224, 112]);
}

function bakeCathedralStainedGlass(w: number, h: number, data: Uint8ClampedArray): void {
  const scale = w / 320;
  const lead: RGB = [10, 12, 20];
  const roseX = w * 0.50;
  const roseY = h * 0.39;
  const roseR = Math.min(w, h) * 0.195;

  // Symmetric Voronoi seeds (computed in mirrored half-arch coordinates 0..0.36!)
  const cellSeeds: readonly [number, number, RGB, RGB][] = [
    [0.03, 0.09, [252, 212, 92], [176, 98, 22]],
    [0.10, 0.14, [72, 178, 252], [22, 68, 164]],
    [0.19, 0.20, [132, 86, 232], [58, 28, 128]],
    [0.27, 0.26, [38, 188, 186], [12, 84, 102]],
    [0.05, 0.19, [248, 172, 82], [164, 72, 26]],
    [0.14, 0.25, [244, 134, 184], [148, 48, 108]],
    [0.29, 0.38, [44, 148, 246], [18, 56, 148]],
    [0.24, 0.44, [66, 214, 198], [18, 96, 104]],
    [0.17, 0.52, [142, 88, 236], [56, 32, 136]],
    [0.31, 0.54, [38, 138, 232], [16, 48, 134]],
    [0.06, 0.58, [246, 188, 86], [162, 88, 24]],
    [0.22, 0.61, [54, 196, 194], [16, 86, 104]],
    [0.33, 0.66, [118, 72, 212], [44, 24, 112]],
    [0.11, 0.69, [78, 168, 252], [22, 62, 154]],
    [0.26, 0.74, [42, 176, 182], [14, 74, 96]],
    [0.05, 0.76, [238, 126, 166], [134, 44, 94]],
    [0.16, 0.80, [52, 128, 238], [18, 46, 134]],
    [0.30, 0.84, [38, 156, 196], [12, 62, 102]],
    [0.09, 0.89, [48, 194, 198], [16, 78, 96]],
    [0.22, 0.91, [96, 62, 196], [34, 20, 96]],
    [0.33, 0.93, [26, 98, 198], [12, 34, 96]],
  ];

  // 1. Stone Gothic masonry surround + bilaterally symmetric backlit Voronoi glass mosaic!
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      if (!glassInsideArch(nx, ny)) {
        // Carved cool moonlit Gothic masonry stones framing the stained glass window
        const blockH = Math.max(6, Math.round(11 * scale));
        const row = Math.floor(y / blockH);
        const mortar = y % blockH === 0 || (x + (row % 2) * 9) % Math.max(12, Math.round(18 * scale)) === 0;
        const stN = fbm(nx * 14.0, ny * 14.0, 4409);
        const archGlow = Math.exp(-Math.pow((Math.abs(nx - 0.5) - 0.36) / 0.12, 2));
        const col: RGB = mortar
          ? [8, 12, 20]
          : mixRgb([18, 26, 44], [52, 72, 108], clamp01(0.18 + stN * 0.42 + archGlow * 0.25));
        setPixel(data, w, h, x, y, col);
        continue;
      }

      // Inside Gothic stained glass arch: Voronoi mosaic mirrored symmetrically!
      const sx = Math.abs(nx - 0.5);
      let d1 = 999;
      let d2 = 999;
      let best = cellSeeds[0];
      for (let i = 0; i < cellSeeds.length; i++) {
        const s = cellSeeds[i];
        const dd = Math.hypot((sx - s[0]) * 1.15, ny - s[1]);
        if (dd < d1) {
          d2 = d1;
          d1 = dd;
          best = s;
        } else if (dd < d2) {
          d2 = dd;
        }
      }
      const border = d2 - d1;
      if (border < 0.0085) {
        setPixel(data, w, h, x, y, lead);
        continue;
      }
      // Translucent backlit glass shading: bright core + deep jewel edge + antique ripple
      const ripple = (fbm(nx * 18.0, ny * 18.0, 4421) - 0.5) * 0.24;
      const core = clamp01(1 - d1 / 0.105);
      const col = mixRgb(best[3], best[2], clamp01(0.32 + core * 0.62 + ripple));
      setPixel(data, w, h, x, y, col);
    }
  }

  // Heavy outer Gothic pointed arch stone bevel + dark lead rim
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      if (glassInsideArch(nx, ny)) {
        const edge =
          !glassInsideArch(nx - 0.007, ny) ||
          !glassInsideArch(nx + 0.007, ny) ||
          !glassInsideArch(nx, ny - 0.011);
        if (edge) setPixel(data, w, h, x, y, lead);
      } else {
        const near =
          glassInsideArch(nx - 0.010, ny) ||
          glassInsideArch(nx + 0.010, ny) ||
          glassInsideArch(nx, ny - 0.015);
        if (near) setPixel(data, w, h, x, y, [124, 152, 188]);
      }
    }
  }

  // Twin slender white-gold Gothic pillars with carved bases & capitals flanking the central rose!
  for (const pxNorm of [0.225, 0.775]) {
    const px = pxNorm * w;
    fillPolyRgb(data, w, h, [
      [px - 4.5 * scale, h * 0.44],
      [px + 4.5 * scale, h * 0.44],
      [px + 4.5 * scale, h * 0.92],
      [px - 4.5 * scale, h * 0.92],
    ], (x) => {
      const f = (x - px) / (4.5 * scale);
      return mixRgb([124, 102, 68], [248, 224, 152], clamp01(0.65 - Math.abs(f) * 0.65));
    });
    // Flared gilded capital & base plinth
    fillPolyRgb(data, w, h, [[px - 7.5 * scale, h * 0.42], [px + 7.5 * scale, h * 0.42], [px + 5 * scale, h * 0.455], [px - 5 * scale, h * 0.455]], () => [246, 214, 128]);
    fillPolyRgb(data, w, h, [[px - 7 * scale, h * 0.91], [px + 7 * scale, h * 0.91], [px + 7.5 * scale, h * 0.95], [px - 7.5 * scale, h * 0.95]], () => [216, 182, 106]);
    drawLineRgb(data, w, h, px - 4.5 * scale, h * 0.45, px - 4.5 * scale, h * 0.91, lead, 0.95, 1);
    drawLineRgb(data, w, h, px + 4.5 * scale, h * 0.45, px + 4.5 * scale, h * 0.91, lead, 0.95, 1);
  }

  // Twin delicate moonlit waterfalls cascading into a shimmering foaming glass basin!
  for (const wfXNorm of [0.185, 0.815]) {
    const wx = wfXNorm * w;
    fillPolyRgb(data, w, h, [
      [wx - 6.5 * scale, h * 0.43],
      [wx + 6.5 * scale, h * 0.43],
      [wx + 8.5 * scale, h * 0.89],
      [wx - 8.5 * scale, h * 0.89],
    ], (x, y) => {
      const f = Math.abs(x - wx) / (8 * scale);
      const streak = fbm(x * 0.6, y * 0.08, 4441);
      return mixRgb([28, 128, 198], [218, 248, 255], clamp01(0.42 + (1 - f) * 0.46 + (streak - 0.5) * 0.28));
    }, 0.80);
    // Soft glowing foam splash cushion at waterfall base
    addGlow(data, w, h, wx, h * 0.885, 14 * scale, [196, 248, 255], 0.48);
    fillEllipseRgb(data, w, h, wx, h * 0.89, 12 * scale, 4.5 * scale, [218, 248, 255], 0.72);
    drawLineRgb(data, w, h, wx - 6.5 * scale, h * 0.43, wx - 8.5 * scale, h * 0.88, lead, 0.85, 1);
    drawLineRgb(data, w, h, wx + 6.5 * scale, h * 0.43, wx + 8.5 * scale, h * 0.88, lead, 0.85, 1);
  }
  // Shimmering translucent moonlit water basin across arch bottom
  fillPolyRgb(data, w, h, [
    [w * 0.145, h * 0.88],
    [w * 0.855, h * 0.88],
    [w * 0.855, h * 0.96],
    [w * 0.145, h * 0.96],
  ], (x, y) => {
    const ripple = Math.sin(x * 0.14 + y * 0.55) * 0.12;
    return mixRgb([22, 92, 168], [134, 232, 248], clamp01(0.38 + (h * 0.96 - y) / (h * 0.08) * 0.35 + ripple));
  }, 0.52);

  // 2. Monumental Golden Rose Window (12 symmetrical jewel-toned trefoil petals!)
  addGlow(data, w, h, roseX, roseY, roseR * 1.9, [255, 206, 92], 0.34);
  const petalPals: readonly [RGB, RGB][] = [
    [[255, 224, 112], [186, 114, 24]],
    [[64, 184, 255], [22, 68, 174]],
    [[248, 128, 172], [148, 46, 102]],
    [[58, 232, 204], [14, 96, 108]],
    [[176, 112, 252], [68, 34, 148]],
    [[255, 176, 78], [166, 72, 22]],
  ];

  const rx0 = Math.max(0, Math.floor(roseX - roseR - 4));
  const rx1 = Math.min(w - 1, Math.ceil(roseX + roseR + 4));
  const ry0 = Math.max(0, Math.floor(roseY - roseR - 4));
  const ry1 = Math.min(h - 1, Math.ceil(roseY + roseR + 4));
  for (let y = ry0; y <= ry1; y++) {
    for (let x = rx0; x <= rx1; x++) {
      const dx = x - roseX;
      const dy = y - roseY;
      const d = Math.hypot(dx, dy) / roseR;
      if (d > 1.07) continue;
      // Outer ornate golden stone tracery frame ring
      if (d > 0.90) {
        if (d > 1.03 || d < 0.93) setPixel(data, w, h, x, y, lead);
        else setPixel(data, w, h, x, y, mixRgb([184, 134, 48], [255, 228, 128], Math.abs(Math.sin(Math.atan2(dy, dx) * 12))));
        continue;
      }
      const ang = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2);
      const segF = ang * 12;
      const segIdx = Math.floor(segF) % 12;
      const localA = segF - Math.floor(segF);
      // Sharp radial leadwork spokes + inner compass ring
      if (localA < 0.065 || localA > 0.935 || Math.abs(d - 0.52) < 0.035 || Math.abs(d - 0.25) < 0.038) {
        setPixel(data, w, h, x, y, lead);
        continue;
      }
      if (d < 0.25) {
        // Radiant blazing golden sunburst medallion core
        const glow = clamp01(1 - d / 0.25);
        setPixel(data, w, h, x, y, mixRgb([238, 148, 34], [255, 250, 206], glow));
        continue;
      }
      const pal = petalPals[segIdx % petalPals.length];
      const paneLit = clamp01(1 - Math.abs(localA - 0.5) * 1.65) * (d > 0.52 ? 0.95 : 0.82);
      setPixel(data, w, h, x, y, mixRgb(pal[1], pal[0], paneLit));
    }
  }

  // 3. Top corner rosette medallions framing spandrels
  for (const cxN of [0.075, 0.925]) {
    const cx = cxN * w;
    const cy = h * 0.095;
    const r = 10 * scale;
    fillEllipseRgb(data, w, h, cx, cy, r + 1.5, r + 1.5, lead);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      fillEllipseRgb(data, w, h, cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52, r * 0.28, r * 0.28, k % 2 === 0 ? [252, 222, 118] : [76, 198, 252]);
    }
    fillEllipseRgb(data, w, h, cx, cy, r * 0.26, r * 0.26, [255, 248, 204]);
  }

  // 4. Symmetrical translucent glass lilies/blossoms at foot of the arch (senemsad-2 inspired!)
  // Slender dark emerald stems
  drawLineRgb(data, w, h, w * 0.34, h * 0.95, w * 0.32, h * 0.72, [24, 98, 86], 0.95, Math.max(1, Math.round(1.5 * scale)));
  drawLineRgb(data, w, h, w * 0.66, h * 0.95, w * 0.68, h * 0.72, [24, 98, 86], 0.95, Math.max(1, Math.round(1.5 * scale)));
  drawLineRgb(data, w, h, w * 0.50, h * 0.96, w * 0.50, h * 0.67, [24, 112, 92], 0.95, Math.max(1, Math.round(1.6 * scale)));
  drawGlassLily(data, w, h, w * 0.50, h * 0.68, 17 * scale, 0, [255, 246, 236], [244, 166, 186]);
  drawGlassLily(data, w, h, w * 0.32, h * 0.74, 13 * scale, -0.25, [252, 226, 232], [238, 128, 158]);
  drawGlassLily(data, w, h, w * 0.68, h * 0.74, 13 * scale, 0.25, [252, 226, 232], [238, 128, 158]);
  drawGlassLily(data, w, h, w * 0.22, h * 0.87, 10 * scale, -0.35, [224, 244, 255], [116, 198, 252]);
  drawGlassLily(data, w, h, w * 0.78, h * 0.87, 10 * scale, 0.35, [224, 244, 255], [116, 198, 252]);
}

function renderCathedralStainedGlass(w: number, h: number, timeSec: number, data: Uint8ClampedArray): void {
  const base = getStaticBase("cathedral-stained-glass", w, h, (buf) => bakeCathedralStainedGlass(w, h, buf));
  data.set(base);
  const scale = w / 320;
  const roseX = w * 0.50;
  const roseY = h * 0.39;

  // Dynamic 1: Sweeping smooth diagonal prism rainbow light shafts (optimized fast loop!)
  const beamShift = Math.sin(timeSec * 0.65) * 0.14;
  const invW = 1 / w;
  const invH = 1 / h;
  const yStart = Math.floor(h * 0.06);
  const yEnd = Math.floor(h * 0.94);
  const xMin = Math.floor(w * 0.15);
  const xMax = Math.ceil(w * 0.85);
  for (let y = yStart; y < yEnd; y++) {
    const ny = y * invH;
    // Compute exact Gothic arch span ONCE per scanline (zero per-pixel Math.pow!)
    let archHalf = 0.355;
    if (ny < 0.44) {
      const f = clamp01((0.44 - ny) / 0.40);
      archHalf = 0.355 * Math.pow(Math.max(0, 1 - Math.pow(f, 1.47)), 0.725);
    }
    const rowXMin = Math.max(xMin, Math.ceil((0.5 - archHalf) * w));
    const rowXMax = Math.min(xMax, Math.floor((0.5 + archHalf) * w));
    const uBase = ny * 0.52 + beamShift;
    // Clamp horizontal scan strictly to the 2 narrow diagonal light bands inside the arch
    const bands = [0.68 - uBase, 0.98 - uBase];
    const row = y * w;
    for (let bi = 0; bi < 2; bi++) {
      const cxN = bands[bi];
      const hwN = bi === 0 ? 0.13 : 0.10;
      const bx0 = Math.max(rowXMin, Math.floor((cxN - hwN) * w));
      const bx1 = Math.min(rowXMax, Math.ceil((cxN + hwN) * w));
      const strength = bi === 0 ? 0.24 : 0.17;
      for (let x = bx0; x < bx1; x++) {
        const d = (x * invW - cxN) / hwN;
        const env = (1 - d * d);
        const ray = env * env * strength;
        const p = (row + x) * 4;
        // Smooth continuous rainbow prism phase (gold -> rose -> cyan -> violet!)
        const t = (d + 1) * 0.5;
        const r = t < 0.5 ? 255 : 255 - (t - 0.5) * 280;
        const g = t < 0.33 ? 210 - t * 260 : t < 0.66 ? 124 + (t - 0.33) * 320 : 230 - (t - 0.66) * 320;
        const b = t < 0.35 ? 105 + t * 220 : 255;
        const nr = data[p] + r * ray;
        const ng = data[p + 1] + g * ray;
        const nb = data[p + 2] + b * ray;
        data[p] = nr > 255 ? 255 : nr | 0;
        data[p + 1] = ng > 255 ? 255 : ng | 0;
        data[p + 2] = nb > 255 ? 255 : nb | 0;
      }
    }
  }

  // Dynamic 2: Warm pulsing backlit radiance in golden Rose Window core
  const rosePulse = 0.84 + Math.sin(timeSec * 1.9) * 0.16;
  addGlow(data, w, h, roseX, roseY, Math.min(w, h) * 0.24, [255, 218, 114], 0.16 * rosePulse);

  // Dynamic 3: Animated shimmering streaks gliding down twin side glass waterfalls
  for (const wfXNorm of [0.185, 0.815]) {
    const wx = wfXNorm * w;
    for (let i = 0; i < 8; i++) {
      const prog = (hash2(i, 7, 4507) + timeSec * (0.45 + (i % 3) * 0.12)) % 1;
      const sy = h * (0.44 + prog * 0.39);
      const ox = (hash2(i, 13, 4513) - 0.5) * 11 * scale;
      drawLineRgb(data, w, h, wx + ox, sy, wx + ox, sy + 7 * scale, [232, 252, 255], Math.sin(prog * Math.PI) * 0.72, 1);
    }
  }

  // Dynamic 4: Drifting sunlit cathedral dust motes sparkling slowly upward
  for (let i = 0; i < 24; i++) {
    const prog = (hash2(i, 3, 4519) + timeSec * (0.04 + (i % 4) * 0.012)) % 1;
    const mx = w * (0.18 + hash2(i, 11, 4523) * 0.64) + Math.sin(timeSec * 0.9 + i * 2.1) * 6 * scale;
    const my = h * (0.90 - prog * 0.80);
    const vis = Math.sin(prog * Math.PI);
    if (vis > 0.16) {
      drawSparkleStar(data, w, h, mx, my, vis > 0.82 ? 1 : 0, [255, 252, 224], [255, 218, 138]);
    }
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

    let cachedImg: { data: Uint8ClampedArray } | null = null;

    const render = (timeSec: number) => {
      if (typeof ctx.createImageData !== "function" || typeof ctx.putImageData !== "function") {
        return;
      }
      if (!cachedImg || cachedImg.data.length !== dims.w * dims.h * 4) {
        cachedImg = ctx.createImageData(dims.w, dims.h);
      }
      const img = cachedImg as ImageData;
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
        case "wisteria-courtyard":
          renderWisteriaCourtyard(dims.w, dims.h, timeSec, img.data);
          break;
        case "crimson-eaves-sunset":
          renderCrimsonEavesSunset(dims.w, dims.h, timeSec, img.data);
          break;
        case "ancient-sky-ruins":
          renderAncientSkyRuins(dims.w, dims.h, timeSec, img.data);
          break;
        case "crescent-cloud-sea":
          renderCrescentCloudSea(dims.w, dims.h, timeSec, img.data);
          break;
        case "moebius-canyon-orrery":
          renderMoebiusCanyonOrrery(dims.w, dims.h, timeSec, img.data);
          break;
        case "rainy-neon-ramen":
          renderRainyNeonRamen(dims.w, dims.h, timeSec, img.data);
          break;
        case "hilltop-oak-cottage":
          renderHilltopOakCottage(dims.w, dims.h, timeSec, img.data);
          break;
        case "lunar-bench-astronaut":
          renderLunarBenchAstronaut(dims.w, dims.h, timeSec, img.data);
          break;
        case "saturn-over-cumulus":
          renderSaturnOverCumulus(dims.w, dims.h, timeSec, img.data);
          break;
        case "emerald-pond-cat":
          renderEmeraldPondCat(dims.w, dims.h, timeSec, img.data);
          break;
        case "tarot-sun-moon":
          renderTarotSunMoon(dims.w, dims.h, timeSec, img.data);
          break;
        case "cathedral-stained-glass":
          renderCathedralStainedGlass(dims.w, dims.h, timeSec, img.data);
          break;
      }
      ctx.putImageData(img, 0, 0);
    };

    return startViewportRafLoop({
      element: canvas,
      enabled: playing,
      targetFps: 48,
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
