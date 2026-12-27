/**
 * @registry
 * name="pixel-scene"
 * type="block"
 * title="Pixel Scene"
 * description="Crisp multi-era pixel-art animated HTML5 Canvas 2D landscape scenes (meadow, cottage, castle, cybercity) supporting 8-bit (160x90), 16-bit (320x180), and 32-bit HD-2D (480x270) resolutions with Bayer 4x4 dithering, dynamic weather, time of day, and SSR/jsdom-safe fallbacks."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BIT_DEPTH_RESOLUTIONS, drawDitherBand } from "../lib/pixel-engine";
import type { PixelBitDepth } from "../lib/types";

export type PixelSceneKind = "meadow" | "cottage" | "castle" | "cybercity";
export type PixelTimeOfDay = "dawn" | "day" | "sunset" | "night";
export type PixelWeatherKind =
  | "sunny"
  | "rain"
  | "storm"
  | "snow"
  | "night"
  | "sakura";

export interface PixelSceneProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  scene?: PixelSceneKind;
  weather?: PixelWeatherKind;
  timeOfDay?: PixelTimeOfDay;
  bitDepth?: PixelBitDepth;
  width?: number;
  height?: number;
  animated?: boolean;
  className?: string;
  children?: React.ReactNode;
}

interface Palette {
  sky: [string, string, string, string, string, string];
  horizonGlow: string;
  sun: string;
  sunCore: string;
  sunGlow: string;
  moon: string;
  moonCrater: string;
  cloudHighlight: string;
  cloudMain: string;
  cloudShade: string;
  cloudDeep: string;
  mtnFar: string;
  mtnFarLit: string;
  mtnMid: string;
  mtnNear: string;
  mtnMist: string;
  forestFar: string;
  hillBack: string;
  hillMid: string;
  hillFront: string;
  grassShade: string;
  grassHighlight: string;
  grassBright: string;
  path: string;
  pathLight: string;
  pathEdge: string;
  trunk: string;
  trunkLight: string;
  trunkDark: string;
  leafDeep: string;
  leafDark: string;
  leafMid: string;
  leafLight: string;
  waterDeep: string;
  water: string;
  waterHighlight: string;
  waterFoam: string;
  ambientWash: string | null;
  isNight: boolean;
  lightsOn: boolean;
  snowy: boolean;
  sakuraTint: boolean;
}

function getPalette(timeOfDay: PixelTimeOfDay, weather: PixelWeatherKind): Palette {
  const isNight = timeOfDay === "night" || weather === "night";
  const isStorm = weather === "storm";
  const isRain = weather === "rain";
  const snowy = weather === "snow";
  const sakuraTint = weather === "sakura";

  if (isStorm) {
    return {
      sky: ["#0b0f1a", "#111827", "#192233", "#232e42", "#2f3b52", "#3e4c66"],
      horizonGlow: "#4b5a75",
      sun: "#64748b",
      sunCore: "#94a3b8",
      sunGlow: "#475569",
      moon: "#94a3b8",
      moonCrater: "#64748b",
      cloudHighlight: "#465369",
      cloudMain: "#2b3547",
      cloudShade: "#1c2330",
      cloudDeep: "#10141d",
      mtnFar: "#1a2333",
      mtnFarLit: "#28354d",
      mtnMid: "#1e293b",
      mtnNear: "#223045",
      mtnMist: "#314159",
      forestFar: "#152624",
      hillBack: "#183027",
      hillMid: "#1d3a2e",
      hillFront: "#234536",
      grassShade: "#193327",
      grassHighlight: "#315c46",
      grassBright: "#42785c",
      path: "#595044",
      pathLight: "#706556",
      pathEdge: "#38322a",
      trunk: "#38261b",
      trunkLight: "#4f3728",
      trunkDark: "#241710",
      leafDeep: "#0f2119",
      leafDark: "#162e23",
      leafMid: "#1f4232",
      leafLight: "#2c5944",
      waterDeep: "#101d2e",
      water: "#182b42",
      waterHighlight: "#42638c",
      waterFoam: "#94a3b8",
      ambientWash: "rgba(15, 23, 42, 0.22)",
      isNight: true,
      lightsOn: true,
      snowy: false,
      sakuraTint: false,
    };
  }

  if (isNight) {
    return {
      sky: ["#060918", "#0c122e", "#141d45", "#1f2b5e", "#2b3b78", "#3b4e91"],
      horizonGlow: "#46599c",
      sun: "#fef3c7",
      sunCore: "#fffef0",
      sunGlow: "#fde68a",
      moon: "#fef9c3",
      moonCrater: "#cbd5b5",
      cloudHighlight: "#5263a3",
      cloudMain: "#324075",
      cloudShade: "#222d57",
      cloudDeep: "#151c38",
      mtnFar: "#151d40",
      mtnFarLit: "#29376e",
      mtnMid: "#1c264f",
      mtnNear: "#212e5c",
      mtnMist: "#31427d",
      forestFar: "#11242b",
      hillBack: snowy ? "#7c91b0" : "#16302c",
      hillMid: snowy ? "#96abc7" : "#1e3d35",
      hillFront: snowy ? "#b8c9de" : "#254a3e",
      grassShade: snowy ? "#9db1c9" : "#1b382f",
      grassHighlight: snowy ? "#d8e6f5" : "#366b56",
      grassBright: snowy ? "#f8fafc" : "#4b8c71",
      path: snowy ? "#8f9fb5" : "#5e534a",
      pathLight: snowy ? "#b3c3d9" : "#7a6d61",
      pathEdge: snowy ? "#617087" : "#3b332d",
      trunk: "#38251a",
      trunkLight: "#523828",
      trunkDark: "#21150f",
      leafDeep: snowy ? "#384e63" : "#0e241e",
      leafDark: snowy ? "#486078" : "#14332a",
      leafMid: snowy ? "#8ea2bd" : "#1c4538",
      leafLight: snowy ? "#cbd5e1" : "#29614f",
      waterDeep: "#0b1833",
      water: "#13274f",
      waterHighlight: "#5a80bd",
      waterFoam: "#cbd5e1",
      ambientWash: "rgba(9, 14, 38, 0.14)",
      isNight: true,
      lightsOn: true,
      snowy,
      sakuraTint,
    };
  }

  if (isRain) {
    return {
      sky: ["#2b3647", "#3a485c", "#4c5c73", "#60728a", "#7689a1", "#8ea1b8"],
      horizonGlow: "#a4b6cc",
      sun: "#cbd5e1",
      sunCore: "#f1f5f9",
      sunGlow: "#94a3b8",
      moon: "#e2e8f0",
      moonCrater: "#94a3b8",
      cloudHighlight: "#7e8fa3",
      cloudMain: "#526073",
      cloudShade: "#3d4a5c",
      cloudDeep: "#293340",
      mtnFar: "#384759",
      mtnFarLit: "#50647d",
      mtnMid: "#415266",
      mtnNear: "#4a5e73",
      mtnMist: "#6a7d94",
      forestFar: "#27473c",
      hillBack: "#2c543e",
      hillMid: "#366348",
      hillFront: "#417553",
      grassShade: "#2f573d",
      grassHighlight: "#558f67",
      grassBright: "#6ea87e",
      path: "#7a6d5d",
      pathLight: "#998a77",
      pathEdge: "#4f463a",
      trunk: "#4d3524",
      trunkLight: "#694a33",
      trunkDark: "#332216",
      leafDeep: "#1b3b29",
      leafDark: "#244d36",
      leafMid: "#2f6145",
      leafLight: "#3f7d58",
      waterDeep: "#1f374d",
      water: "#2d4c66",
      waterHighlight: "#769cb8",
      waterFoam: "#dbeafe",
      ambientWash: "rgba(30, 41, 59, 0.12)",
      isNight: false,
      lightsOn: true,
      snowy: false,
      sakuraTint: false,
    };
  }

  if (timeOfDay === "dawn") {
    return {
      sky: ["#2c3063", "#584880", "#9c6282", "#d9827b", "#f0a98d", "#fcd7b6"],
      horizonGlow: "#ffebd1",
      sun: "#ffe49e",
      sunCore: "#fffbe8",
      sunGlow: "#ffb47d",
      moon: "#fff7db",
      moonCrater: "#e6d8ad",
      cloudHighlight: "#fff0e6",
      cloudMain: "#ffd2c4",
      cloudShade: "#d99397",
      cloudDeep: "#a36578",
      mtnFar: "#594775",
      mtnFarLit: "#9e738c",
      mtnMid: "#69517a",
      mtnNear: "#755a7d",
      mtnMist: "#c4949e",
      forestFar: "#385249",
      hillBack: snowy ? "#bec8de" : "#3f6948",
      hillMid: snowy ? "#d6deed" : "#4f7d52",
      hillFront: snowy ? "#eaeff7" : "#62945e",
      grassShade: snowy ? "#c7cfe0" : "#477045",
      grassHighlight: snowy ? "#ffffff" : "#87b874",
      grassBright: snowy ? "#fff5ed" : "#b0d98f",
      path: snowy ? "#cad2e0" : "#ba9b77",
      pathLight: snowy ? "#ebeef5" : "#debf99",
      pathEdge: snowy ? "#9aa7bd" : "#856a4d",
      trunk: "#5c3b28",
      trunkLight: "#80543a",
      trunkDark: "#3b2417",
      leafDeep: snowy ? "#667891" : "#22472f",
      leafDark: snowy ? "#7e90a8" : "#2f5e3e",
      leafMid: snowy ? "#bdcadc" : "#437a4e",
      leafLight: snowy ? "#eef2f9" : "#65a366",
      waterDeep: "#3f4f78",
      water: "#576996",
      waterHighlight: "#ffccb0",
      waterFoam: "#fff0e6",
      ambientWash: "rgba(255, 190, 155, 0.06)",
      isNight: false,
      lightsOn: false,
      snowy,
      sakuraTint,
    };
  }

  if (timeOfDay === "sunset") {
    return {
      sky: ["#1e1942", "#472557", "#87335e", "#c9504d", "#eb7e4d", "#f9b45c"],
      horizonGlow: "#ffe08c",
      sun: "#fff09c",
      sunCore: "#ffffeb",
      sunGlow: "#ff924c",
      moon: "#fef3c7",
      moonCrater: "#e0cf99",
      cloudHighlight: "#ffe6a6",
      cloudMain: "#ffc080",
      cloudShade: "#cc665c",
      cloudDeep: "#7d384c",
      mtnFar: "#42274d",
      mtnFarLit: "#8c4654",
      mtnMid: "#572f52",
      mtnNear: "#663752",
      mtnMist: "#b3625e",
      forestFar: "#2b3b2d",
      hillBack: snowy ? "#c2adc4" : "#345435",
      hillMid: snowy ? "#d9c5d6" : "#43693e",
      hillFront: snowy ? "#eddce6" : "#567d46",
      grassShade: snowy ? "#bfa8bf" : "#3a5932",
      grassHighlight: snowy ? "#fff0f2" : "#87ab57",
      grassBright: snowy ? "#fff6cc" : "#b8cc68",
      path: snowy ? "#ccbcc7" : "#a87e5b",
      pathLight: snowy ? "#ebdae3" : "#d1a375",
      pathEdge: snowy ? "#967e8f" : "#6e4e35",
      trunk: "#4a2e1f",
      trunkLight: "#70452d",
      trunkDark: "#2e1b11",
      leafDeep: snowy ? "#665973" : "#1c3624",
      leafDark: snowy ? "#7a6d85" : "#27472f",
      leafMid: snowy ? "#c4b0c7" : "#3c663b",
      leafLight: snowy ? "#f2dce0" : "#698f4a",
      waterDeep: "#36254d",
      water: "#523a69",
      waterHighlight: "#ffba66",
      waterFoam: "#ffe9cc",
      ambientWash: "rgba(255, 128, 72, 0.08)",
      isNight: false,
      lightsOn: true,
      snowy,
      sakuraTint,
    };
  }

  if (sakuraTint) {
    return {
      sky: ["#479be0", "#69b4ed", "#8ecaf5", "#b6dcf9", "#e0e6f7", "#fce3f0"],
      horizonGlow: "#fff0f7",
      sun: "#fff4c2",
      sunCore: "#ffffff",
      sunGlow: "#ffd6e7",
      moon: "#fef9c3",
      moonCrater: "#e6dba8",
      cloudHighlight: "#ffffff",
      cloudMain: "#fff2f8",
      cloudShade: "#e8bfd3",
      cloudDeep: "#c79ab3",
      mtnFar: "#7289b8",
      mtnFarLit: "#b0c0e0",
      mtnMid: "#8298c2",
      mtnNear: "#92a7cc",
      mtnMist: "#dbe2f5",
      forestFar: "#528c61",
      hillBack: "#529e5a",
      hillMid: "#65b066",
      hillFront: "#7bc274",
      grassShade: "#549956",
      grassHighlight: "#a1de90",
      grassBright: "#c8f0b1",
      path: "#e3c9b3",
      pathLight: "#f5e3d3",
      pathEdge: "#bd9c82",
      trunk: "#5c3c2e",
      trunkLight: "#805745",
      trunkDark: "#3b251c",
      leafDeep: "#b54b76",
      leafDark: "#d46a92",
      leafMid: "#ed91b4",
      leafLight: "#fac2d7",
      waterDeep: "#3f7eb8",
      water: "#5a9bd4",
      waterHighlight: "#fce7f3",
      waterFoam: "#fff7fb",
      ambientWash: "rgba(255, 200, 224, 0.06)",
      isNight: false,
      lightsOn: false,
      snowy: false,
      sakuraTint: true,
    };
  }

  if (snowy) {
    return {
      sky: ["#5e8ab5", "#76a0c7", "#91b5d6", "#aecae3", "#c8dcef", "#e3eef7"],
      horizonGlow: "#f5fafe",
      sun: "#fffbeb",
      sunCore: "#ffffff",
      sunGlow: "#e0f2fe",
      moon: "#f8fafc",
      moonCrater: "#cbd5e1",
      cloudHighlight: "#ffffff",
      cloudMain: "#f1f5f9",
      cloudShade: "#cbd5e1",
      cloudDeep: "#9fb0c4",
      mtnFar: "#7f9bb8",
      mtnFarLit: "#b8cde0",
      mtnMid: "#91adc7",
      mtnNear: "#a5bdd1",
      mtnMist: "#dbe9f5",
      forestFar: "#486b73",
      hillBack: "#bcd0e3",
      hillMid: "#cfe0f0",
      hillFront: "#e4eef7",
      grassShade: "#b3c7db",
      grassHighlight: "#f5f9fc",
      grassBright: "#ffffff",
      path: "#b8c7d9",
      pathLight: "#d8e3f0",
      pathEdge: "#8499b0",
      trunk: "#594336",
      trunkLight: "#785d4d",
      trunkDark: "#382920",
      leafDeep: "#324c54",
      leafDark: "#456870",
      leafMid: "#89a8b8",
      leafLight: "#eef5fa",
      waterDeep: "#4d769c",
      water: "#6b93b8",
      waterHighlight: "#e2effa",
      waterFoam: "#ffffff",
      ambientWash: "rgba(224, 242, 254, 0.05)",
      isNight: false,
      lightsOn: false,
      snowy: true,
      sakuraTint: false,
    };
  }

  // Default bright sunny day
  return {
    sky: ["#1f71cc", "#338ce0", "#4da6eb", "#73c0f5", "#9cd8fa", "#cef0ff"],
    horizonGlow: "#eaf9ff",
    sun: "#ffe45e",
    sunCore: "#fffff0",
    sunGlow: "#ffc43d",
    moon: "#fef9c3",
    moonCrater: "#e6dba8",
    cloudHighlight: "#ffffff",
    cloudMain: "#f5fbff",
    cloudShade: "#cde3f5",
    cloudDeep: "#9abdd9",
    mtnFar: "#5983b0",
    mtnFarLit: "#8cb3d9",
    mtnMid: "#4d78a3",
    mtnNear: "#416c94",
    mtnMist: "#b5dcf5",
    forestFar: "#2f7848",
    hillBack: "#3d8c45",
    hillMid: "#4fa34d",
    hillFront: "#60ba50",
    grassShade: "#43943c",
    grassHighlight: "#89d463",
    grassBright: "#b4ed7e",
    path: "#d9b98b",
    pathLight: "#f0d7ae",
    pathEdge: "#a88558",
    trunk: "#6b4226",
    trunkLight: "#915d39",
    trunkDark: "#452916",
    leafDeep: "#1e5227",
    leafDark: "#2d7536",
    leafMid: "#3e9440",
    leafLight: "#65c255",
    waterDeep: "#1d66a8",
    water: "#2d85cc",
    waterHighlight: "#9ed8ff",
    waterFoam: "#eef9ff",
    ambientWash: null,
    isNight: false,
    lightsOn: false,
    snowy: false,
    sakuraTint: false,
  };
}

function getFallbackBackground(timeOfDay: PixelTimeOfDay, weather: PixelWeatherKind): string {
  const p = getPalette(timeOfDay, weather);
  return `linear-gradient(to bottom, ${p.sky[0]} 0%, ${p.sky[2]} 36%, ${p.sky[4]} 62%, ${p.sky[5]} 72%, ${p.hillFront} 72%, ${p.hillBack} 100%)`;
}

// Deterministic pseudo-random helper for stable pixel layouts
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
) {
  ctx.fillStyle = color;
  const rr = r * r;
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    const rem = rr - dy * dy;
    if (rem < 0) continue;
    const hw = Math.floor(Math.sqrt(rem));
    ctx.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2 + 1, 1);
  }
}

function drawSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  detail: 1 | 2 | 3,
) {
  const skyH = Math.round(h * 0.72);

  if (detail === 1) {
    // Classic 8-bit NES sky: 4 flat bands + checkerboard edge
    const cols = [p.sky[0], p.sky[2], p.sky[4], p.sky[5]];
    const stops = [0, 0.25, 0.5, 0.76, 1];
    for (let i = 0; i < 4; i++) {
      const y0 = Math.round(skyH * stops[i]);
      const y1 = Math.round(skyH * stops[i + 1]);
      px(ctx, 0, y0, w, y1 - y0, cols[i]);
      if (i < 3) {
        ctx.fillStyle = cols[i + 1];
        for (let x = 0; x < w; x += 2) {
          ctx.fillRect(x, y1 - 1, 1, 1);
        }
        ctx.fillStyle = cols[i];
        for (let x = 1; x < w; x += 2) {
          ctx.fillRect(x, y1, 1, 1);
        }
      }
    }
    return;
  }

  if (detail === 2) {
    // 16-bit SNES sky: 5 bands with Bayer 4x4 ordered dither transitions
    const cols = [p.sky[0], p.sky[1], p.sky[2], p.sky[4], p.sky[5]];
    const bandH = Math.ceil(skyH / cols.length);
    for (let i = 0; i < cols.length; i++) {
      const y0 = i * bandH;
      const bh = i === cols.length - 1 ? skyH - y0 : bandH;
      px(ctx, 0, y0, w, bh, cols[i]);
      if (i < cols.length - 1) {
        const transY = y0 + bh - 6;
        drawDitherBand(ctx, 0, transY, w, 3, cols[i], cols[i + 1], 0.32);
        drawDitherBand(ctx, 0, transY + 3, w, 3, cols[i], cols[i + 1], 0.68);
      }
    }
    return;
  }

  // 32-bit HD-2D sky: 6 rich tonal bands with smooth multi-step Bayer 4x4 dithering
  const stops = [0, 0.16, 0.33, 0.51, 0.69, 0.85, 1];
  for (let i = 0; i < 6; i++) {
    const y0 = Math.round(skyH * stops[i]);
    const y1 = Math.round(skyH * stops[i + 1]);
    px(ctx, 0, y0, w, y1 - y0, p.sky[i]);
    if (i < 5) {
      const dH = 12;
      const startY = Math.max(y0, y1 - dH);
      drawDitherBand(ctx, 0, startY, w, 3, p.sky[i], p.sky[i + 1], 0.18);
      drawDitherBand(ctx, 0, startY + 3, w, 3, p.sky[i], p.sky[i + 1], 0.38);
      drawDitherBand(ctx, 0, startY + 6, w, 3, p.sky[i], p.sky[i + 1], 0.62);
      drawDitherBand(ctx, 0, startY + 9, w, 3, p.sky[i], p.sky[i + 1], 0.84);
    }
  }
  // Subtle glowing horizon strip
  drawDitherBand(ctx, 0, skyH - 14, w, 6, p.sky[5], p.horizonGlow, 0.35);
  drawDitherBand(ctx, 0, skyH - 8, w, 8, p.sky[5], p.horizonGlow, 0.72);
}

function drawStars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tick: number,
  p: Palette,
  detail: 1 | 2 | 3,
) {
  if (!p.isNight) return;
  const maxY = Math.round(h * 0.58);

  // 32-bit diagonal Milky Way nebula band
  if (detail === 3) {
    for (let x = 0; x < w; x += 6) {
      const ny = Math.round(h * 0.08 + (x / w) * h * 0.38 + Math.sin(x * 0.025) * 10);
      const bandW = 24 + Math.round(Math.sin(x * 0.04) * 8);
      px(ctx, x, ny - bandW / 2, 6, bandW, "rgba(129, 140, 248, 0.06)");
      px(ctx, x, ny - bandW / 4, 6, bandW / 2, "rgba(196, 181, 253, 0.08)");
      if (hash(x * 1.9) > 0.3) {
        px(ctx, x + 2, ny + Math.round((hash(x * 3.3) - 0.5) * 18), 1, 1, "rgba(224, 231, 255, 0.45)");
      }
    }
  } else if (detail === 2) {
    for (let x = 0; x < w; x += 8) {
      const ny = Math.round(h * 0.12 + (x / w) * h * 0.34);
      px(ctx, x, ny - 8, 8, 16, "rgba(129, 140, 248, 0.05)");
    }
  }

  const count = detail === 1 ? 26 : detail === 2 ? 68 : 135;
  for (let i = 0; i < count; i++) {
    const sx = Math.floor(hash(i * 3.1) * w);
    const sy = Math.floor(hash(i * 7.3) * maxY);
    const phase = Math.floor(tick / (detail === 3 ? 12 : 14) + i * 2) % 6;
    if (phase === 0) continue;

    const isHero = i % (detail === 3 ? 7 : 6) === 0;
    const bright = isHero && (phase === 2 || phase === 3);
    const col = bright
      ? "#ffffff"
      : i % 4 === 0
        ? "#fde68a"
        : i % 3 === 0
          ? "#cbd5e1"
          : "#93c5fd";

    px(ctx, sx, sy, 1, 1, col);
    if (detail >= 2 && bright) {
      px(ctx, sx - 1, sy, 1, 1, "#93c5fd");
      px(ctx, sx + 1, sy, 1, 1, "#93c5fd");
      px(ctx, sx, sy - 1, 1, 1, "#93c5fd");
      px(ctx, sx, sy + 1, 1, 1, "#93c5fd");
    }
    if (detail === 3 && i % 19 === 0 && (phase === 2 || phase === 3)) {
      px(ctx, sx - 2, sy, 5, 1, "rgba(147, 197, 253, 0.45)");
      px(ctx, sx, sy - 2, 1, 5, "rgba(147, 197, 253, 0.45)");
      px(ctx, sx, sy, 1, 1, "#ffffff");
    }
  }

  // Shooting star with tapered luminous tail
  const cycle = tick % (detail === 3 ? 150 : 180);
  if (cycle >= 18 && cycle < 44) {
    const progress = cycle - 18;
    const spd = detail * 2.6;
    const headX = Math.round(w * 0.86 - progress * spd);
    const headY = Math.round(h * 0.08 + progress * spd * 0.36);
    const tailLen = detail === 1 ? 6 : detail === 2 ? 11 : 18;
    for (let t = 0; t < tailLen; t++) {
      const tx = headX + t * (detail === 1 ? 2 : 1.5);
      const ty = headY - t * (detail === 1 ? 0.7 : 0.55);
      const col =
        t === 0
          ? "#ffffff"
          : t < tailLen * 0.25
            ? "#fef08a"
            : t < tailLen * 0.6
              ? "#93c5fd"
              : "rgba(96, 165, 250, 0.38)";
      const sz = t === 0 && detail === 3 ? 2 : 1;
      px(ctx, tx, ty, sz, sz, col);
    }
  }
}

function drawCelestial(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  timeOfDay: PixelTimeOfDay,
  weather: PixelWeatherKind,
  tick: number,
  detail: 1 | 2 | 3,
) {
  if (weather === "storm") return;

  if (p.isNight) {
    const mx = Math.round(w * 0.78);
    const my = Math.round(h * 0.2);

    if (detail === 1) {
      px(ctx, mx - 5, my - 3, 11, 7, "rgba(254, 249, 195, 0.14)");
      px(ctx, mx - 3, my - 4, 7, 9, p.moon);
      px(ctx, mx - 4, my - 3, 9, 7, p.moon);
      px(ctx, mx, my - 4, 6, 7, p.sky[1]);
      return;
    }

    const r = detail === 2 ? 9 : 15;
    // Stepped concentric moonlight halo
    drawCircle(ctx, mx, my, r + 8 * detail * 0.6, "rgba(254, 249, 195, 0.06)");
    drawCircle(ctx, mx, my, r + 4 * detail * 0.6, "rgba(254, 249, 195, 0.11)");
    drawCircle(ctx, mx, my, r + 2, "rgba(254, 249, 195, 0.18)");
    drawCircle(ctx, mx, my, r, p.moon);

    if (detail === 3) {
      // Shaded hemisphere & crater detail (full luminous pixel moon!)
      drawCircle(ctx, mx + 2, my + 2, r - 2, "rgba(203, 213, 195, 0.35)");
      drawCircle(ctx, mx - 2, my - 2, r - 3, p.moon);
      // Craters / maria
      drawCircle(ctx, mx - 5, my - 3, 3, p.moonCrater);
      drawCircle(ctx, mx + 3, my - 4, 2, p.moonCrater);
      drawCircle(ctx, mx + 2, my + 5, 3, p.moonCrater);
      drawCircle(ctx, mx - 3, my + 6, 2, p.moonCrater);
      drawCircle(ctx, mx - 7, my + 2, 1.5, p.moonCrater);
      // Bright crescent rim highlight
      drawCircle(ctx, mx - 6, my - 6, 2, "#ffffff");
      px(ctx, mx - 9, my - 8, 2, 2, "#ffffff");
      // Tiny rim highlight arc
      for (let i = 0; i < 6; i++) {
        px(ctx, mx - r + 2 + i, my - Math.round(r * 0.55) - i, 1, 1, "#ffffff");
      }
    } else {
      // 16-bit crater crescent
      drawCircle(ctx, mx + 3, my - 1, r - 1, p.sky[1]);
      px(ctx, mx - 4, my - 2, 2, 2, p.moonCrater);
      px(ctx, mx - 2, my + 3, 2, 1, p.moonCrater);
    }
    return;
  }

  const sunX = Math.round(
    w * (timeOfDay === "dawn" ? 0.22 : timeOfDay === "sunset" ? 0.74 : 0.78),
  );
  const sunY = Math.round(
    h * (timeOfDay === "dawn" || timeOfDay === "sunset" ? 0.44 : 0.2),
  );
  const r = (weather === "rain" ? 4 : 6) * (detail === 1 ? 1 : detail === 2 ? 1.8 : 2.6);

  if (detail === 1) {
    if (weather === "sunny") {
      const pulse = Math.sin(tick * 0.08) > 0 ? 1 : 0;
      const dirs = [
        [0, -1], [1, 0], [0, 1], [-1, 0],
        [1, -1], [1, 1], [-1, 1], [-1, -1],
      ];
      for (let i = 0; i < dirs.length; i++) {
        const [dx, dy] = dirs[i];
        const dist = (i % 2 === 0 ? 8 : 6) + ((i + pulse) % 2);
        px(ctx, sunX + dx * dist, sunY + dy * dist, 2, 2, p.sunGlow);
      }
    }
    px(ctx, sunX - r - 2, sunY - r, (r + 2) * 2, r * 2, p.sunGlow);
    px(ctx, sunX - r, sunY - r - 2, r * 2, (r + 2) * 2, p.sunGlow);
    px(ctx, sunX - r, sunY - r, r * 2, r * 2, p.sun);
    px(ctx, sunX - 2, sunY - 2, 2, 2, p.sunCore);
    return;
  }

  // Soft pixel-stepped radial corona halo
  drawCircle(ctx, sunX, sunY, r * 2.1, "rgba(255, 232, 130, 0.1)");
  drawCircle(ctx, sunX, sunY, r * 1.6, "rgba(255, 214, 94, 0.18)");
  drawCircle(ctx, sunX, sunY, r * 1.25, p.sunGlow);
  drawCircle(ctx, sunX, sunY, r, p.sun);
  drawCircle(ctx, sunX - r * 0.25, sunY - r * 0.25, r * 0.55, p.sunCore);

  // Rotating crisp pixel rays on sunny days
  if (weather === "sunny") {
    const rayCount = detail === 3 ? 12 : 8;
    const angleOff = (tick * 0.015) % (Math.PI * 2);
    for (let i = 0; i < rayCount; i++) {
      const a = angleOff + (i / rayCount) * Math.PI * 2;
      const dist = r + (i % 2 === 0 ? 6 : 3) * (detail === 3 ? 1.4 : 1);
      const rx = sunX + Math.cos(a) * dist;
      const ry = sunY + Math.sin(a) * dist;
      px(ctx, rx, ry, detail === 3 ? 3 : 2, detail === 3 ? 2 : 2, p.sunGlow);
    }
  }
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  p: Palette,
  detail: 1 | 2 | 3,
) {
  if (detail === 1) {
    const s = scale;
    px(ctx, x + 2 * s, y + 3 * s, 12 * s, 3 * s, p.cloudShade);
    px(ctx, x + 1 * s, y + 2 * s, 14 * s, 3 * s, p.cloudMain);
    px(ctx, x + 3 * s, y + 1 * s, 10 * s, 2 * s, p.cloudMain);
    px(ctx, x + 5 * s, y, 5 * s, 2 * s, p.cloudMain);
    return;
  }

  // Multi-puff painterly pixel cloud with lit top rim, soft core, shaded belly & flat base
  const unit = scale * detail * 0.9;
  const puffs =
    detail === 3
      ? [
          { dx: -10, dy: 3, r: 6.5 },
          { dx: -4, dy: -1, r: 8.5 },
          { dx: 4, dy: -3, r: 10 },
          { dx: 12, dy: 0, r: 7.5 },
          { dx: 18, dy: 4, r: 5.5 },
        ]
      : [
          { dx: -8, dy: 2, r: 6 },
          { dx: 0, dy: -2, r: 8 },
          { dx: 9, dy: 0, r: 6.5 },
          { dx: 15, dy: 3, r: 5 },
        ];

  // Deep base shadow
  for (const pf of puffs) {
    drawCircle(ctx, x + pf.dx * unit, y + pf.dy * unit + 2, pf.r * unit, p.cloudDeep);
  }
  // Underside shade
  for (const pf of puffs) {
    drawCircle(ctx, x + pf.dx * unit, y + pf.dy * unit + 1, pf.r * unit, p.cloudShade);
  }
  // Main cumulus body
  for (const pf of puffs) {
    drawCircle(ctx, x + pf.dx * unit, y + pf.dy * unit - 1, pf.r * unit * 0.94, p.cloudMain);
  }
  // Crisp sunlit/moonlit top highlight rim
  for (const pf of puffs) {
    drawCircle(ctx, x + pf.dx * unit - 1, y + pf.dy * unit - pf.r * unit * 0.25, pf.r * unit * 0.65, p.cloudHighlight);
  }
}

function drawClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  weather: PixelWeatherKind,
  detail: 1 | 2 | 3,
) {
  const speed = weather === "storm" ? 0.35 : weather === "rain" ? 0.22 : 0.1;

  // High-altitude wispy cirrus streaks in 32-bit clear/dawn/sunset skies
  if (detail === 3 && weather !== "storm" && weather !== "rain") {
    for (let i = 0; i < 4; i++) {
      const span = w + 160;
      const cx = ((i * 125 + tick * 0.08) % span) - 80;
      const cy = Math.round(h * (0.12 + (i % 3) * 0.08));
      px(ctx, cx, cy, 48 + (i % 2) * 24, 1, "rgba(255,255,255,0.28)");
      px(ctx, cx + 10, cy + 1, 28, 1, "rgba(255,255,255,0.16)");
      px(ctx, cx + 16, cy - 1, 18, 1, "rgba(255,255,255,0.14)");
    }
  }

  const specs = [
    { base: 0.08, y: 0.13, scale: 1.3 },
    { base: 0.42, y: 0.09, scale: 1.6 },
    { base: 0.74, y: 0.2, scale: 1.1 },
    { base: 0.96, y: 0.12, scale: 1.45 },
    { base: 0.24, y: 0.24, scale: 1.0 },
  ];
  const count = weather === "storm" || weather === "rain" ? 5 : detail === 3 ? 4 : 3;
  const pad = 80 * detail * 0.5;

  for (let i = 0; i < count; i++) {
    const sp = specs[i];
    const span = w + pad * 2;
    const x = ((sp.base * w + tick * speed * detail * (0.85 + i * 0.12)) % span) - pad;
    drawCloud(ctx, x, h * sp.y, sp.scale, p, detail);
  }
}

function drawMountains(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  p: Palette,
  detail: 1 | 2 | 3,
) {
  // Distant jagged range
  const peaks = [
    { cx: 0.14, peakH: 0.34, halfW: 0.18 },
    { cx: 0.45, peakH: 0.44, halfW: 0.24 },
    { cx: 0.76, peakH: 0.33, halfW: 0.2 },
    { cx: 0.96, peakH: 0.28, halfW: 0.15 },
  ];
  const refH = baseY;

  for (let pi = 0; pi < peaks.length; pi++) {
    const pk = peaks[pi];
    const cx = Math.round(pk.cx * w);
    const peakH = Math.round(pk.peakH * refH);
    const halfW = Math.round(pk.halfW * w);
    const capH = Math.round(peakH * (p.snowy ? 0.48 : 0.26));

    for (let dy = 0; dy < peakH; dy++) {
      const ratio = dy / peakH;
      const jitter = detail === 3 ? Math.round(Math.sin(dy * 0.35 + pi * 2.1) * 1.2) : 0;
      const span = Math.max(1, Math.round(ratio * halfW) + jitter);
      const y = baseY - peakH + dy;

      if (detail === 1) {
        px(ctx, cx - span, y, span * 2, 1, p.mtnFar);
        if (dy < capH) {
          px(ctx, cx - span, y, span * 2, 1, p.isNight ? "#94a3b8" : "#f1f5f9");
        }
        continue;
      }

      // Dual-tone lit left ridge & shaded right slope (true Alpine peak!)
      const ridgeShift = detail === 3 ? Math.round(Math.sin(dy * 0.16 + pi) * 3) : 0;
      const leftW = Math.max(0, Math.min(span * 2, span + ridgeShift));
      const rightW = Math.max(0, span * 2 - leftW);
      if (leftW > 0) px(ctx, cx - span, y, leftW, 1, p.mtnFarLit);
      if (rightW > 0) px(ctx, cx - span + leftW, y, rightW, 1, p.mtnFar);

      // Jagged snow cap with rock crevice highlights
      const snowEdge = capH + (detail === 3 ? Math.round(Math.sin(dy * 0.65 + pi) * 2) : 0);
      if (dy < snowEdge) {
        const snowColLit = p.isNight ? "#dce6f7" : "#ffffff";
        const snowColShade = p.isNight ? "#8a9ebf" : "#cbd5e1";
        if (leftW > 0) px(ctx, cx - span, y, leftW, 1, snowColLit);
        if (rightW > 0) px(ctx, cx - span + leftW, y, rightW, 1, snowColShade);
      } else if (detail === 3 && dy < snowEdge + 7 && (dy + pi) % 3 === 0) {
        // Subtle diagonal snow ledges on sunlit cliffside
        px(ctx, cx - Math.round(span * 0.7), y, Math.max(2, Math.round(span * 0.35)), 1, p.isNight ? "#9cb0cc" : "#e2edf7");
      }
    }
  }

  // Valley mist fade between distant peaks and mid-range (16-bit & 32-bit)
  if (detail >= 2) {
    const mistH = detail === 3 ? 18 : 10;
    drawDitherBand(ctx, 0, baseY - mistH, w, Math.round(mistH * 0.5), "rgba(0,0,0,0)", p.mtnMist, 0.25);
    drawDitherBand(ctx, 0, baseY - Math.round(mistH * 0.5), w, Math.round(mistH * 0.5), "rgba(0,0,0,0)", p.mtnMist, 0.48);
  }

  // Mid-range jagged ridge (32-bit only)
  if (detail === 3) {
    for (let x = 0; x < w; x++) {
      const mh = Math.round(
        26 + Math.sin(x * 0.022 + 0.8) * 12 + Math.cos(x * 0.055) * 6 + Math.sin(x * 0.13) * 2,
      );
      px(ctx, x, baseY - mh, 1, mh + 6, p.mtnMid);
      if (Math.cos(x * 0.022 + 0.8) > 0.2) {
        px(ctx, x, baseY - mh, 1, 2, p.mtnFarLit);
      }
    }
  }

  // Closer foothill ridge
  const ridgeScale = detail === 1 ? 1 : detail === 2 ? 1.8 : 2.3;
  for (let x = 0; x < w; x++) {
    const nx = x / detail;
    const ridgeH = Math.round(
      (7 + Math.sin(nx * 0.05 + 1.2) * 4.5 + Math.cos(nx * 0.11) * 2) * ridgeScale,
    );
    px(ctx, x, baseY - ridgeH, 1, ridgeH + 6 * detail, p.mtnNear);
    if (detail === 3 && x % 3 === 0) {
      // Distant misty pine treeline silhouette along foothill crest
      const treeH = 3 + Math.floor(hash(x * 4.3) * 6);
      px(ctx, x, baseY - ridgeH - treeH, 2, treeH, p.forestFar);
      px(ctx, x, baseY - ridgeH - treeH - 2, 1, 2, p.forestFar);
    }
  }
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  p: Palette,
  sway: number,
  detail: 1 | 2 | 3,
) {
  const s = scale * detail;
  if (detail === 1) {
    px(ctx, x - s, groundY - 4 * s, 2 * s, 4 * s, p.trunk);
    const tiers = [
      { y: 14, hw: 3 },
      { y: 11, hw: 4 },
      { y: 8, hw: 5 },
      { y: 4, hw: 6 },
    ];
    tiers.forEach((t, idx) => {
      const ox = idx < 2 ? sway : 0;
      px(ctx, x - t.hw * s + ox, groundY - t.y * s, t.hw * 2 * s, 4 * s, p.leafDark);
      px(ctx, x - (t.hw - 1) * s + ox, groundY - (t.y + 1) * s, (t.hw - 1) * 2 * s, 2 * s, p.snowy ? "#f1f5f9" : p.leafLight);
    });
    return;
  }

  // Contact shadow
  px(ctx, x - 6 * s, groundY - 1, 12 * s, 2 * detail * 0.6, "rgba(0,0,0,0.22)");
  // Textured trunk
  px(ctx, x - 1.4 * s, groundY - 5 * s, 2.8 * s, 5 * s, p.trunk);
  px(ctx, x - 1.4 * s, groundY - 5 * s, 1 * s, 5 * s, p.trunkLight);
  px(ctx, x + 0.6 * s, groundY - 5 * s, 0.8 * s, 5 * s, p.trunkDark);

  const tierCount = detail === 3 ? 6 : 4;
  for (let i = 0; i < tierCount; i++) {
    const t = i / (tierCount - 1);
    const hw = Math.round((2.6 + t * 5.2) * s);
    const th = Math.round((detail === 3 ? 3.8 : 4.2) * s);
    const ty = Math.round(groundY - (18 - i * (detail === 3 ? 2.5 : 3.4)) * s);
    const ox = i < 2 ? sway : i === 2 ? Math.round(sway * 0.5) : 0;

    // Deep shadow underside
    px(ctx, x - hw + ox, ty + th - detail, hw * 2, detail + 1, p.leafDeep);
    // Tapered pine bough rows
    for (let r = 0; r < th; r++) {
      const rw = Math.round(hw * (0.55 + 0.45 * (r / th)));
      const col = r < th * 0.35 ? p.leafLight : r < th * 0.7 ? p.leafMid : p.leafDark;
      px(ctx, x - rw + ox, ty + r, rw * 2, 1, p.snowy && r < th * 0.42 ? "#f1f5f9" : col);
      // Left sunlit bough edge highlight
      if (!p.snowy && detail === 3 && r < th * 0.7) {
        px(ctx, x - rw + ox, ty + r, 2, 1, p.leafLight);
      }
    }
    // Jagged pine needle tips along underside
    if (detail === 3) {
      for (let nx = -hw + 2; nx < hw - 1; nx += 4) {
        px(ctx, x + nx + ox, ty + th, 2, 2, p.leafDeep);
      }
    }
  }
  // Pointed spire crown
  const tipY = groundY - Math.round((detail === 3 ? 20.5 : 20) * s);
  px(ctx, x - 1 + sway, tipY, 2, 3 * s, p.snowy ? "#ffffff" : p.leafLight);
}

function drawOakTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  p: Palette,
  sway: number,
  detail: 1 | 2 | 3,
  hasFruit = false,
) {
  if (detail === 1) {
    px(ctx, x - 2, groundY - 12, 4, 12, p.trunk);
    px(ctx, x - 1, groundY - 10, 1, 10, p.trunkDark);
    px(ctx, x - 9 + sway, groundY - 22, 18, 10, p.leafDark);
    px(ctx, x - 7 + sway, groundY - 25, 14, 14, p.leafDark);
    px(ctx, x - 6 + sway, groundY - 24, 11, 7, p.leafLight);
    if (p.snowy) px(ctx, x - 6 + sway, groundY - 25, 12, 2, "#f1f5f9");
    if (p.sakuraTint) px(ctx, x - 5 + sway, groundY - 24, 5, 2, "#ffe4ef");
    return;
  }

  const s = detail;
  // Ground cast shadow
  px(ctx, x - 9 * s, groundY - 1, 19 * s, 2 * s, "rgba(0,0,0,0.22)");
  // Root flare + bark trunk
  px(ctx, x - 4 * s, groundY - 2 * s, 8 * s, 3 * s, p.trunkDark);
  px(ctx, x - 2.6 * s, groundY - 14 * s, 5.2 * s, 14 * s, p.trunk);
  px(ctx, x - 2.6 * s, groundY - 14 * s, 1.8 * s, 13 * s, p.trunkLight);
  px(ctx, x + 1.2 * s, groundY - 14 * s, 1.4 * s, 13 * s, p.trunkDark);
  // Forked branches into canopy
  px(ctx, x - 5 * s, groundY - 16 * s, 4 * s, 2 * s, p.trunkDark);
  px(ctx, x + 2 * s, groundY - 17 * s, 4 * s, 2 * s, p.trunk);

  // Volumetric multi-lobe foliage canopy (deep -> dark -> mid -> light highlight)
  const lobes = [
    { dx: -7.5, dy: -18, r: 5.5 },
    { dx: 7.5, dy: -18, r: 5.5 },
    { dx: -4.5, dy: -23, r: 6.2 },
    { dx: 4.5, dy: -23, r: 6.0 },
    { dx: 0, dy: -26, r: 6.6 },
    { dx: 0, dy: -19, r: 7.0 },
  ];

  for (const lb of lobes) {
    drawCircle(ctx, x + lb.dx * s + sway, groundY + lb.dy * s + s * 0.8, lb.r * s, p.leafDeep);
  }
  for (const lb of lobes) {
    drawCircle(ctx, x + lb.dx * s + sway, groundY + lb.dy * s, lb.r * s * 0.94, p.leafDark);
  }
  for (const lb of lobes) {
    drawCircle(ctx, x + lb.dx * s + sway - s * 0.4, groundY + lb.dy * s - s * 0.6, lb.r * s * 0.78, p.leafMid);
  }
  for (const lb of lobes) {
    drawCircle(ctx, x + lb.dx * s + sway - s * 0.8, groundY + lb.dy * s - s * 1.1, lb.r * s * 0.5, p.leafLight);
  }

  // Detail highlights: natural snow cap contours, sakura shimmer, or orchard fruit!
  if (p.snowy) {
    // Upper crescent snowcaps following each lobe instead of flat circles
    const snowLobes = [
      { dx: -4.5, dy: -23, r: 5.8 },
      { dx: 4.5, dy: -23, r: 5.6 },
      { dx: 0, dy: -26, r: 6.2 },
    ];
    for (const lb of snowLobes) {
      const cxL = x + lb.dx * s + sway;
      const cyL = groundY + lb.dy * s;
      const sr = lb.r * s;
      for (let dy = -Math.ceil(sr); dy <= -Math.ceil(sr * 0.15); dy++) {
        const rem = sr * sr - dy * dy;
        if (rem < 0) continue;
        const hw = Math.floor(Math.sqrt(rem));
        px(ctx, cxL - hw, cyL + dy, hw * 2 + 1, 1, dy < -sr * 0.5 ? "#ffffff" : "#e2edf7");
      }
    }
  } else if (p.sakuraTint) {
    for (let i = 0; i < (detail === 3 ? 16 : 8); i++) {
      const fx = x + sway + Math.round((hash(i * 7.3) - 0.5) * 18 * s);
      const fy = groundY - Math.round((17 + hash(i * 11.7) * 12) * s);
      px(ctx, fx, fy, detail, detail, i % 2 === 0 ? "#fff0f7" : "#f472b6");
    }
  } else if (hasFruit && detail >= 2) {
    const fruits = [
      [-6, -18], [-2, -23], [5, -19], [2, -26], [-5, -24], [6, -23],
    ];
    for (const [fx, fy] of fruits) {
      px(ctx, x + fx * s + sway, groundY + fy * s, detail === 3 ? 3 : 2, detail === 3 ? 3 : 2, "#ef4444");
      px(ctx, x + fx * s + sway, groundY + fy * s, 1, 1, "#fca5a5");
    }
  }
}

function drawFence(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  groundY: number,
  p: Palette,
  detail: 1 | 2 | 3,
) {
  const railColor = p.isNight ? "#59483b" : "#9c704c";
  const railDark = p.isNight ? "#3b2f26" : "#6e4c31";
  const postHighlight = p.isNight ? "#876e5a" : "#cf9e74";
  const step = 6 * detail;
  const fh = 8 * detail;

  if (detail === 1) {
    px(ctx, startX, groundY - 6, endX - startX, 1, railColor);
    px(ctx, startX, groundY - 3, endX - startX, 1, railColor);
    for (let x = startX; x <= endX; x += 6) {
      px(ctx, x, groundY - 8, 2, 8, railColor);
      px(ctx, x, groundY - 8, 1, 7, postHighlight);
      if (p.snowy) px(ctx, x, groundY - 9, 2, 1, "#f1f5f9");
    }
    return;
  }

  // Cast shadow on grass behind/beneath rails
  px(ctx, startX, groundY - 1, endX - startX, detail, "rgba(0,0,0,0.18)");
  // Horizontal rails with highlight top edge & shaded underside
  const rTop = groundY - Math.round(6.2 * detail);
  const rBot = groundY - Math.round(2.8 * detail);
  px(ctx, startX, rTop, endX - startX, detail + 1, railColor);
  px(ctx, startX, rTop, endX - startX, 1, postHighlight);
  px(ctx, startX, rTop + detail, endX - startX, 1, railDark);
  px(ctx, startX, rBot, endX - startX, detail + 1, railColor);
  px(ctx, startX, rBot + detail, endX - startX, 1, railDark);

  for (let x = startX; x <= endX; x += step) {
    px(ctx, x, groundY - fh, 2 * detail, fh, railColor);
    px(ctx, x, groundY - fh, Math.max(1, detail - 1), fh, postHighlight);
    px(ctx, x + 2 * detail - 1, groundY - fh, 1, fh, railDark);
    // Pointed picket cap
    px(ctx, x + Math.round(detail * 0.5), groundY - fh - 1, detail, 1, postHighlight);
    // Tiny iron nail heads
    if (detail === 3) {
      px(ctx, x + 2, rTop + 1, 1, 1, "#334155");
      px(ctx, x + 2, rBot + 1, 1, 1, "#334155");
    }
    if (p.snowy) {
      px(ctx, x - 1, groundY - fh - 2, 2 * detail + 2, 2, "#f8fafc");
    }
  }
}

function drawBush(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  p: Palette,
  detail: 1 | 2 | 3,
) {
  const s = scale * detail;
  px(ctx, x - 5 * s, groundY - 1, 10 * s, 2, "rgba(0,0,0,0.2)");
  drawCircle(ctx, x - 3 * s, groundY - 2 * s, 2.8 * s, p.leafDeep);
  drawCircle(ctx, x + 3 * s, groundY - 2 * s, 2.8 * s, p.leafDeep);
  drawCircle(ctx, x, groundY - 3.5 * s, 3.6 * s, p.leafDark);
  drawCircle(ctx, x - 1 * s, groundY - 4 * s, 2.6 * s, p.leafMid);
  drawCircle(ctx, x - 1.5 * s, groundY - 4.5 * s, 1.5 * s, p.leafLight);
  if (p.snowy) {
    drawCircle(ctx, x, groundY - 5 * s, 2.4 * s, "#f8fafc");
  } else if (detail === 3 && !p.sakuraTint) {
    px(ctx, x - 2 * s, groundY - 3 * s, 2, 2, "#f43f5e");
    px(ctx, x + 1.5 * s, groundY - 4 * s, 2, 2, "#facc15");
    px(ctx, x + 2.5 * s, groundY - 2 * s, 2, 2, "#f43f5e");
  }
}

function drawMeadowScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  weather: PixelWeatherKind,
  detail: 1 | 2 | 3,
) {
  const horizonY = Math.round(h * 0.65);
  drawMountains(ctx, w, horizonY, p, detail);

  // Rolling back hill (layer 1)
  for (let x = 0; x < w; x++) {
    const nx = x / detail;
    const hillY = Math.round(horizonY + Math.sin(nx * 0.032) * 5 * detail - 3 * detail);
    px(ctx, x, hillY, 1, h - hillY, p.hillBack);
    if (detail === 3 && x % 4 === 0) {
      px(ctx, x, hillY, 3, 1, p.hillMid);
    }
  }

  // Rolling midground hill (layer 2 for 16/32-bit)
  if (detail >= 2) {
    const midY = Math.round(h * 0.69);
    for (let x = 0; x < w; x++) {
      const nx = x / detail;
      const hy = Math.round(midY + Math.cos(nx * 0.04 + 0.7) * 3.5 * detail);
      px(ctx, x, hy, 1, h - hy, p.hillMid);
      px(ctx, x, hy, 1, detail, p.grassHighlight);
    }
  }

  // Foreground lush meadow
  const groundTop = Math.round(h * 0.72);
  for (let x = 0; x < w; x++) {
    const nx = x / detail;
    const dy = Math.round(Math.sin(nx * 0.045 + 2.1) * 2.5 * detail);
    px(ctx, x, groundTop + dy, 1, h - groundTop - dy, p.hillFront);
    px(ctx, x, groundTop + dy, 1, 2 * detail, p.grassHighlight);
    if (detail === 3) {
      px(ctx, x, groundTop + dy, 1, 1, p.grassBright);
    }
  }

  // Sparkling brook / stream cutting across the meadow (16-bit & 32-bit)
  if (detail >= 2) {
    for (let y = groundTop + 3 * detail; y < h; y++) {
      const t = (y - groundTop) / (h - groundTop);
      const cx = Math.round(w * 0.72 - Math.sin(t * 2.8) * 24 * detail);
      const sw = Math.round((5 + t * 18) * detail);
      px(ctx, cx - sw / 2 - detail, y, sw + detail * 2, 1, p.grassShade);
      px(ctx, cx - sw / 2, y, sw, 1, p.water);
      // Deep center channel
      px(ctx, cx - sw / 4, y, sw / 2, 1, p.waterDeep);
      // Animated sky & shimmer ripples
      if ((y + Math.floor(tick / 4)) % (detail === 3 ? 5 : 6) === 0) {
        const rx = cx - Math.round(sw * 0.3) + Math.round(Math.sin(y * 0.4 + tick * 0.15) * 4);
        px(ctx, rx, y, Math.max(3, Math.round(sw * 0.45)), 1, p.waterHighlight);
      }
      if (detail === 3 && (y % 4 === 0)) {
        px(ctx, cx - sw / 2 + 1, y, 2, 1, p.waterFoam);
        px(ctx, cx + sw / 2 - 3, y, 2, 1, p.waterFoam);
      }
    }
  }

  // Winding dirt path with pebbles & sunlit edges
  for (let y = groundTop + 2 * detail; y < h; y++) {
    const t = (y - groundTop) / (h - groundTop);
    const cx = Math.round(w * 0.42 + Math.sin(t * 3.1) * 14 * detail);
    const pw = Math.round((6 + t * 22) * detail);
    px(ctx, cx - pw / 2 - detail, y, pw + detail * 2, 1, p.pathEdge);
    px(ctx, cx - pw / 2, y, pw, 1, p.path);
    if (detail >= 2 && y % 3 === 0) {
      px(ctx, cx - Math.round(pw * 0.3), y, Math.round(pw * 0.3), 1, p.pathLight);
    }
  }
  // Stepping pebbles on 32-bit dirt path
  if (detail === 3) {
    for (let i = 0; i < 20; i++) {
      const t = 0.1 + hash(i * 5.1) * 0.85;
      const py = groundTop + Math.round(t * (h - groundTop));
      const cx = Math.round(w * 0.42 + Math.sin(t * 3.1) * 14 * detail);
      const ox = Math.round((hash(i * 8.9) - 0.5) * (6 + t * 18) * detail);
      px(ctx, cx + ox, py, 3, 2, p.pathEdge);
      px(ctx, cx + ox, py, 2, 1, p.pathLight);
    }
  }

  const sway = Math.floor(tick / 24) % 2 === 0 ? 0 : detail === 3 ? 2 : 1;
  drawPineTree(ctx, Math.round(w * 0.12), groundTop + 2 * detail, 1, p, sway, detail);
  if (detail >= 2) {
    drawPineTree(ctx, Math.round(w * 0.04), groundTop + 7 * detail, 0.85, p, -sway, detail);
    drawBush(ctx, Math.round(w * 0.24), groundTop + 5 * detail, 1, p, detail);
  }
  drawOakTree(ctx, Math.round(w * 0.86), groundTop + 5 * detail, p, sway, detail, false);
  drawPineTree(ctx, Math.round(w * 0.94), groundTop + 9 * detail, 0.9, p, -sway, detail);

  drawFence(ctx, Math.round(w * 0.21), Math.round(w * 0.39), groundTop + 5 * detail, p, detail);
  drawFence(ctx, Math.round(w * 0.52), Math.round(w * 0.65), groundTop + 4 * detail, p, detail);

  // Swaying grass blades & rich botanical wildflowers
  const grassCount = detail === 1 ? 24 : detail === 2 ? 64 : 150;
  const flowerColors = p.snowy
    ? ["#e2e8f0", "#cbd5e1"]
    : ["#f43f5e", "#facc15", "#ffffff", "#a855f7", "#fb923c", "#38bdf8"];

  for (let i = 0; i < grassCount; i++) {
    const gx = Math.floor(hash(i * 11.3) * (w - 10)) + 5;
    const gy = groundTop + 3 * detail + Math.floor(hash(i * 5.7) * (h - groundTop - 6 * detail));
    const lean = Math.floor((tick + i * 7) / 18) % 2 === 0 ? 0 : 1;

    // Blade tuft
    const bh = detail === 1 ? 2 : 3 + (i % 3);
    px(ctx, gx, gy - bh + 2, 1, bh, i % 3 === 0 ? p.grassBright : p.grassHighlight);
    px(ctx, gx + lean, gy - bh + 1, 1, 2, p.grassBright);
    if (detail === 3 && i % 2 === 0) {
      px(ctx, gx + 2, gy - bh + 3, 1, bh - 1, p.grassShade);
    }

    // Wildflowers (tulips, daisies, mini sunflowers)
    if (i % (detail === 3 ? 3 : 2) === 0 && !p.snowy) {
      const fcol = flowerColors[i % flowerColors.length];
      if (detail === 3) {
        const fType = i % 3;
        px(ctx, gx + 1, gy - 3, 1, 4, p.leafDark);
        if (fType === 0) {
          // Daisy
          px(ctx, gx, gy - 4, 3, 2, "#ffffff");
          px(ctx, gx + 1, gy - 4, 1, 1, "#facc15");
        } else if (fType === 1) {
          // Tulip cup
          px(ctx, gx, gy - 5, 3, 3, fcol);
          px(ctx, gx + 1, gy - 5, 1, 1, "#fff1f2");
        } else {
          // Mini sunflower
          px(ctx, gx - 1, gy - 5, 5, 4, "#facc15");
          px(ctx, gx, gy - 4, 3, 2, "#78350f");
        }
      } else {
        px(ctx, gx + 1, gy - 1, detail, detail, fcol);
      }
    }
  }

  // Animated multi-wing pixel butterflies
  if (!p.isNight && weather !== "rain" && weather !== "storm") {
    const bCount = detail === 3 ? 6 : 3;
    for (let b = 0; b < bCount; b++) {
      const bx = Math.round(((b * (w / bCount) + tick * (0.45 + b * 0.08) * detail * 0.65) % (w + 20)) - 10);
      const by = Math.round(
        groundTop - (6 + b * 4) * detail + Math.sin(tick * 0.14 + b * 2) * 4 * detail,
      );
      const flap = Math.floor((tick + b * 3) / 6) % 2 === 0;
      const color =
        weather === "sakura"
          ? "#f9a8d4"
          : b % 3 === 0
            ? "#facc15"
            : b % 3 === 1
              ? "#fb7185"
              : "#38bdf8";
      px(ctx, bx, by, detail >= 2 ? 2 : 1, detail >= 2 ? 2 : 1, "#1e293b");
      if (detail === 3) {
        const wy = flap ? by - 2 : by + 1;
        px(ctx, bx - 3, wy, 3, 2, color);
        px(ctx, bx + 2, wy, 3, 2, color);
        px(ctx, bx - 2, wy, 1, 1, "#ffffff");
        px(ctx, bx + 3, wy, 1, 1, "#ffffff");
      } else {
        px(ctx, bx - 1, flap ? by - 1 : by, 1, 1, color);
        px(ctx, bx + 1, flap ? by - 1 : by, 1, 1, color);
      }
    }
  }

  // Silhouette birds gliding across sky
  if (weather === "sunny" || weather === "sakura") {
    const kCount = detail === 3 ? 5 : 2;
    for (let k = 0; k < kCount; k++) {
      const bx = Math.round(((w * 0.2 + k * 42 * detail + tick * 0.32 * detail) % (w + 24)) - 12);
      const by = Math.round(h * 0.2 + k * 6 * detail + Math.sin(tick * 0.05 + k) * 3);
      const up = Math.floor((tick + k * 5) / 10) % 2 === 0;
      const col = p.isNight ? "#94a3b8" : "#1e293b";
      px(ctx, bx, by, 1, 1, col);
      px(ctx, bx - 2, up ? by - 1 : by + 1, 2, 1, col);
      px(ctx, bx + 1, up ? by - 1 : by + 1, 2, 1, col);
      if (detail === 3) {
        px(ctx, bx - 4, up ? by - 2 : by + 1, 2, 1, col);
        px(ctx, bx + 3, up ? by - 2 : by + 1, 2, 1, col);
      }
    }
  }
}

function drawCottageScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  detail: 1 | 2 | 3,
) {
  const horizonY = Math.round(h * 0.65);
  drawMountains(ctx, w, horizonY, p, detail);

  // Back hill & lawn
  for (let x = 0; x < w; x++) {
    const nx = x / detail;
    const hillY = Math.round(horizonY + Math.sin(nx * 0.03) * 4 * detail);
    px(ctx, x, hillY, 1, h - hillY, p.hillBack);
  }
  const groundTop = Math.round(h * 0.72);
  px(ctx, 0, groundTop, w, h - groundTop, p.hillFront);
  px(ctx, 0, groundTop, w, 2 * detail, p.grassHighlight);
  if (detail === 3) {
    px(ctx, 0, groundTop, w, 1, p.grassBright);
  }

  // Winding cobblestone stepping path from cottage front door
  const doorX = Math.round(w * 0.5);
  const stoneCount = detail === 3 ? 9 : 6;
  for (let i = 0; i < stoneCount; i++) {
    const t = i / (stoneCount - 1);
    const sy = groundTop + Math.round((3 + t * 21) * detail);
    const sx = doorX + Math.round(Math.sin(i * 0.8) * 5 * detail) - Math.round((5 + t * 6) * detail);
    const sw = Math.round((10 + t * 14) * detail);
    const sh = Math.max(2, Math.round(2.4 * detail));
    px(ctx, sx, sy, sw, sh, p.pathEdge);
    px(ctx, sx + 1, sy, sw - 2, sh - 1, p.path);
    if (detail >= 2) {
      px(ctx, sx + 2, sy, Math.round(sw * 0.45), 1, p.pathLight);
      if (detail === 3) {
        // Individual cobble cracks
        px(ctx, sx + Math.round(sw * 0.5), sy, 1, sh, p.pathEdge);
      }
    }
  }

  // Flanking trees & orchard fruit trees
  const sway = Math.floor(tick / 28) % 2 === 0 ? 0 : detail === 3 ? 2 : 1;
  drawPineTree(ctx, Math.round(w * 0.13), groundTop + 2 * detail, 1, p, sway, detail);
  drawPineTree(ctx, Math.round(w * 0.22), groundTop + 5 * detail, 0.85, p, -sway, detail);
  drawOakTree(ctx, Math.round(w * 0.85), groundTop + 5 * detail, p, sway, detail, true);
  if (detail >= 2) {
    drawBush(ctx, Math.round(w * 0.31), groundTop + 3 * detail, 0.9, p, detail);
    drawBush(ctx, Math.round(w * 0.72), groundTop + 3 * detail, 1.0, p, detail);
  }

  // Cottage geometry scaled cleanly to canvas resolution
  const hw = 58 * detail;
  const hh = 26 * detail;
  const hx = Math.round(doorX - hw / 2);
  const hy = groundTop - hh + 2 * detail;

  // Brick chimney + billowing multi-tone smoke
  const chimX = hx + 43 * detail;
  const chimY = hy - 22 * detail;
  const smokePuffs = detail === 3 ? 8 : 5;
  for (let s = 0; s < smokePuffs; s++) {
    const age = (tick * 0.45 + s * (50 / smokePuffs)) % 50;
    const sx = Math.round(chimX + 2.5 * detail + (age * 0.42 + Math.sin(age * 0.25) * 1.8) * detail);
    const sy = Math.round(chimY - 2 * detail - age * 0.58 * detail);
    const sr = Math.round((age < 12 ? 2 : age < 30 ? 3.5 : 4.5) * detail * 0.75);
    if (detail === 1) {
      px(ctx, sx, sy, sr, sr, age < 30 ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.35)");
    } else {
      const col = age < 18
        ? p.isNight ? "rgba(226,232,240,0.68)" : "rgba(255,255,255,0.85)"
        : age < 36
          ? p.isNight ? "rgba(148,163,184,0.45)" : "rgba(226,232,240,0.55)"
          : "rgba(203,213,225,0.22)";
      drawCircle(ctx, sx, sy, sr, col);
      if (detail === 3 && age < 28) {
        drawCircle(ctx, sx - 1, sy - 1, sr * 0.6, "rgba(255,255,255,0.65)");
      }
    }
  }

  // Chimney brickwork
  px(ctx, chimX, chimY, 7 * detail, 16 * detail, "#7f3d2f");
  px(ctx, chimX, chimY, 2 * detail, 15 * detail, "#a65543");
  if (detail >= 2) {
    for (let cy = chimY + detail; cy < chimY + 14 * detail; cy += 2 * detail) {
      px(ctx, chimX, cy, 7 * detail, 1, "#4a2219");
      const off = (cy / (2 * detail)) % 2 === 0 ? 3 * detail : 1 * detail;
      px(ctx, chimX + off, cy, 1, 2 * detail, "#4a2219");
    }
  }
  px(ctx, chimX - detail, chimY, 9 * detail, 2 * detail, p.snowy ? "#f8fafc" : "#5e2c21");

  // Walls (half-timbered cream plaster + stone foundation courses)
  const wallColor = p.isNight ? "#a89d8b" : "#f5e6cc";
  const wallShade = p.isNight ? "#7d7365" : "#d9c3a3";
  const wallHighlight = p.isNight ? "#c2b6a3" : "#fff5e6";
  const beamColor = p.isNight ? "#3d2a1c" : "#613e26";
  const beamLight = p.isNight ? "#593e29" : "#8a5a38";

  px(ctx, hx, hy, hw, hh, wallColor);
  px(ctx, hx, hy, hw, 3 * detail, wallShade);
  if (detail === 3) {
    // Subtle plaster grain & sunlight left wall rim
    px(ctx, hx, hy + 3 * detail, 3, hh - 7 * detail, wallHighlight);
    for (let wy = hy + 6; wy < hy + hh - 12; wy += 9) {
      for (let wx = hx + 8; wx < hx + hw - 8; wx += 14) {
        px(ctx, wx + (wy % 5), wy, 2, 1, wallShade);
      }
    }
  }

  // Stone foundation blocks
  const foundH = 4 * detail;
  px(ctx, hx, hy + hh - foundH, hw, foundH, p.isNight ? "#4b5563" : "#78716c");
  if (detail >= 2) {
    for (let bx = hx; bx < hx + hw; bx += 4 * detail) {
      px(ctx, bx, hy + hh - foundH, 4 * detail - 1, Math.round(foundH * 0.5) - 1, p.isNight ? "#64748b" : "#a8a29e");
      px(ctx, bx + 2 * detail, hy + hh - Math.round(foundH * 0.5), 3 * detail - 1, Math.round(foundH * 0.5), p.isNight ? "#334155" : "#57534e");
    }
  }

  // Half-timber oak beams
  const beamW = 2 * detail;
  [hx, hx + hw - beamW, hx + 18 * detail, hx + 38 * detail].forEach((bx) => {
    px(ctx, bx, hy, beamW, hh - foundH, beamColor);
    if (detail >= 2) px(ctx, bx, hy, 1, hh - foundH, beamLight);
  });
  px(ctx, hx, hy + 12 * detail, hw, detail, beamColor);

  // Steep terracotta shingled roof (row-by-row laid tiles in 16/32-bit!)
  const roofColor = p.isNight ? "#6e2929" : "#b83b32";
  const roofLight = p.isNight ? "#8f3d37" : "#de5849";
  const roofDark = p.isNight ? "#401818" : "#78231e";
  const roofRows = 16 * detail;
  for (let row = 0; row < roofRows; row++) {
    const spread = Math.round(row * 2.1) + 4 * detail;
    const ry = hy - roofRows + row;
    px(ctx, doorX - spread, ry, spread * 2, 1, roofColor);

    const tileH = 3 * detail;
    const modY = row % tileH;
    if (modY === 0) {
      px(ctx, doorX - spread, ry, spread * 2, 1, roofDark);
    } else if (modY === 1) {
      px(ctx, doorX - spread + 2, ry, Math.max(0, spread * 2 - 4), 1, roofLight);
    }

    // Individual vertical tile edges for 32-bit realism
    if (detail >= 2) {
      const tileW = detail === 3 ? 6 : 5;
      const stag = Math.floor(row / tileH) % 2 === 0 ? 0 : Math.floor(tileW / 2);
      ctx.fillStyle = roofDark;
      for (let tx = doorX - spread + stag; tx < doorX + spread; tx += tileW) {
        ctx.fillRect(tx, ry, 1, 1);
      }
      // Left sunlit roof slope highlight
      if (detail === 3 && modY === 2) {
        px(ctx, doorX - spread + 1, ry, Math.round(spread * 0.45), 1, roofLight);
      }
    }

    if (p.snowy && row < roofRows * 0.72) {
      px(ctx, doorX - spread, ry, spread * 2, 1, row < 3 * detail ? "#ffffff" : "#e2edf7");
    }
  }
  // Roof ridge cap & eaves overhang shadow
  px(ctx, doorX - 4 * detail, hy - roofRows - 1, 8 * detail, Math.max(2, detail), roofDark);
  px(ctx, hx - 5 * detail, hy, hw + 10 * detail, 2 * detail, roofDark);
  if (p.snowy) {
    for (let x = hx - 4 * detail; x < hx + hw + 4 * detail; x += 5 * detail) {
      px(ctx, x, hy - 1, 4 * detail, 2 * detail, "#f8fafc");
    }
  }

  // Front oak door with arch, iron hinges, transom glass & brass knob
  const dW = 10 * detail;
  const dH = 15 * detail;
  px(ctx, doorX - dW / 2, hy + hh - dH, dW, dH, beamColor);
  px(ctx, doorX - dW / 2 + detail, hy + hh - dH + detail, dW - 2 * detail, dH - detail, p.isNight ? "#4a2c18" : "#804e2d");
  if (detail >= 2) {
    // Vertical plank seams & top transom window
    const pStep = Math.round(dW / 4);
    for (let pxOff = -dW / 2 + pStep; pxOff < dW / 2; pxOff += pStep) {
      px(ctx, doorX + pxOff, hy + hh - dH + detail, 1, dH - detail, beamColor);
    }
    px(ctx, doorX - dW / 2 + 2 * detail, hy + hh - dH + 2 * detail, dW - 4 * detail, 3 * detail, p.lightsOn ? "#fde047" : "#7dd3fc");
    // Transom mullion divider
    px(ctx, doorX, hy + hh - dH + 2 * detail, 1, 3 * detail, beamColor);
    px(ctx, doorX - dW / 2 + 2 * detail, hy + hh - dH + 2 * detail + Math.floor(1.5 * detail), dW - 4 * detail, 1, beamColor);
    px(ctx, doorX - dW / 2 + detail, hy + hh - Math.round(dH * 0.6), 3, 1, "#1e293b");
    px(ctx, doorX - dW / 2 + detail, hy + hh - Math.round(dH * 0.25), 3, 1, "#1e293b");
  }
  px(ctx, doorX + Math.round(dW * 0.22), hy + hh - Math.round(dH * 0.45), Math.max(1, detail - 1), Math.max(1, detail - 1), "#facc15");
  // Stone doorstep
  px(ctx, doorX - dW / 2 - detail, hy + hh, dW + 2 * detail, 2 * detail, p.pathEdge);

  // Twin ornate multi-pane windows with curtains, flowerboxes & warm Bayer-dithered light beams!
  const windows = [hx + 5 * detail, hx + 43 * detail];
  for (const wx of windows) {
    const wy = hy + 6 * detail;
    const ww = 10 * detail;
    const wh = 10 * detail;

    // Warm angled golden light beam spilling organically across lawn when lightsOn
    if (p.lightsOn) {
      if (detail >= 2) {
        const beamH = 14 * detail;
        for (let by = 0; by < beamH; by += 2) {
          const t = by / beamH;
          const bxL = Math.round(wx - t * 6 * detail);
          const bxW = Math.round(ww + t * 12 * detail);
          const alpha = (1 - t) * 0.24;
          if (by % 4 === 0) {
            drawDitherBand(ctx, bxL, groundTop + 2 * detail + by, bxW, 2, "rgba(0,0,0,0)", `rgba(253,224,71,${alpha.toFixed(2)})`, Math.max(0.15, (1 - t) * 0.72));
          } else {
            px(ctx, bxL, groundTop + 2 * detail + by, bxW, 2, `rgba(253,224,71,${(alpha * 0.45).toFixed(2)})`);
          }
        }
      } else {
        ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
        ctx.fillRect(wx - 4, groundTop + 2, 18, 10);
      }
    }

    // Louvered wooden shutters
    px(ctx, wx - 2 * detail, wy, 2 * detail, wh, p.isNight ? "#244736" : "#3a7d56");
    px(ctx, wx + ww, wy, 2 * detail, wh, p.isNight ? "#244736" : "#3a7d56");
    if (detail === 3) {
      for (let sy = wy + 3; sy < wy + wh - 2; sy += 4) {
        px(ctx, wx - 2 * detail + 1, sy, 2 * detail - 2, 1, p.isNight ? "#152b20" : "#245439");
        px(ctx, wx + ww + 1, sy, 2 * detail - 2, 1, p.isNight ? "#152b20" : "#245439");
      }
    }

    // Window frame & glowing glass
    px(ctx, wx, wy, ww, wh, beamColor);
    const glass = p.lightsOn ? "#fde047" : "#7dd3fc";
    const glassInner = p.lightsOn ? "#fef9c3" : "#bae6fd";
    px(ctx, wx + detail, wy + detail, ww - 2 * detail, wh - 2 * detail, glass);
    px(ctx, wx + 2 * detail, wy + 2 * detail, 3 * detail, 2 * detail, glassInner);
    if (detail === 3 && p.lightsOn) {
      // Cozy red/cream side curtains inside warm window
      px(ctx, wx + detail, wy + detail, 4, wh - 2 * detail, "#b91c1c");
      px(ctx, wx + ww - detail - 4, wy + detail, 4, wh - 2 * detail, "#b91c1c");
      // Diagonal glare
      px(ctx, wx + 3 * detail, wy + 2 * detail, 2, wh - 4 * detail, "#ffffff");
    }
    // Mullion crossbars
    px(ctx, wx + Math.round(ww / 2) - 1, wy + detail, Math.max(1, Math.floor(detail * 0.7)), wh - 2 * detail, beamColor);
    px(ctx, wx + detail, wy + Math.round(wh / 2), ww - 2 * detail, Math.max(1, Math.floor(detail * 0.7)), beamColor);

    // Flowerbox with vibrant blooms
    px(ctx, wx - detail, wy + wh, ww + 2 * detail, 2 * detail, beamColor);
    px(ctx, wx + detail, wy + wh - Math.max(1, detail - 1), 2 * detail, Math.max(1, detail - 1), "#f43f5e");
    px(ctx, wx + 4 * detail, wy + wh - detail, 2 * detail, detail, "#facc15");
    if (detail >= 2) {
      px(ctx, wx + 7 * detail, wy + wh - detail + 1, 2 * detail, detail, "#fb7185");
      px(ctx, wx + 2 * detail, wy + wh - 1, ww - 3 * detail, 1, p.leafDark);
    }
  }

  // Garden wrought-iron lantern post casting subtle warm radial glow
  const lx = Math.round(w * 0.69);
  px(ctx, lx, groundTop - 10 * detail, 2 * detail, 12 * detail, "#292524");
  px(ctx, lx - 2 * detail, groundTop - 12 * detail, 6 * detail, 3 * detail, "#1c1917");
  if (p.lightsOn) {
    px(ctx, lx - detail, groundTop - 11 * detail, 4 * detail, 2 * detail, "#fef08a");
    if (detail >= 2) {
      drawCircle(ctx, lx + detail, groundTop - 10 * detail, 10 * detail, "rgba(251, 191, 36, 0.06)");
      drawCircle(ctx, lx + detail, groundTop - 10 * detail, 6.5 * detail, "rgba(253, 224, 71, 0.13)");
      drawCircle(ctx, lx + detail, groundTop - 10 * detail, 3.5 * detail, "rgba(254, 249, 195, 0.3)");
    } else {
      ctx.fillStyle = "rgba(253, 224, 71, 0.25)";
      ctx.fillRect(lx - 5, groundTop - 15, 12, 10);
    }
  } else {
    px(ctx, lx, groundTop - 11 * detail, 2 * detail, 2 * detail, "#cbd5e1");
  }

  // Picket fences framing garden
  drawFence(ctx, Math.round(w * 0.04), Math.round(w * 0.31), groundTop + 3 * detail, p, detail);
  drawFence(ctx, Math.round(w * 0.72), Math.round(w * 0.96), groundTop + 3 * detail, p, detail);
}

function drawCastleScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  detail: 1 | 2 | 3,
) {
  const horizonY = Math.round(h * 0.65);
  drawMountains(ctx, w, horizonY, p, detail);

  const groundTop = Math.round(h * 0.72);
  px(ctx, 0, groundTop, w, 12 * detail, p.hillFront);
  px(ctx, 0, groundTop, w, 2 * detail, p.grassHighlight);

  // Flanking dark pine forests behind citadel walls (32-bit atmosphere)
  if (detail >= 2) {
    const sway = Math.floor(tick / 30) % 2 === 0 ? 0 : 1;
    drawPineTree(ctx, Math.round(w * 0.08), groundTop + 3 * detail, 1.0, p, sway, detail);
    drawPineTree(ctx, Math.round(w * 0.16), groundTop + 5 * detail, 0.85, p, -sway, detail);
    drawPineTree(ctx, Math.round(w * 0.85), groundTop + 4 * detail, 0.9, p, sway, detail);
    drawPineTree(ctx, Math.round(w * 0.93), groundTop + 6 * detail, 1.05, p, -sway, detail);
  }

  // Deep shimmering moat across foreground
  const moatY = groundTop + 9 * detail;
  px(ctx, 0, moatY, w, h - moatY, p.water);
  if (detail >= 2) {
    drawDitherBand(ctx, 0, moatY, w, 4 * detail, p.waterDeep, p.water, 0.55);
    drawDitherBand(ctx, 0, h - 8 * detail, w, 8 * detail, p.water, p.waterDeep, 0.6);
  }

  const rippleCount = detail === 1 ? 14 : detail === 2 ? 32 : 58;
  for (let i = 0; i < rippleCount; i++) {
    const rx = Math.round((hash(i * 9.7) * w + tick * 0.25 * detail) % w);
    const ry = moatY + 2 * detail + Math.floor(hash(i * 4.3) * (h - moatY - 4 * detail));
    const rw = (5 + (i % 4) * 2) * (detail === 1 ? 1 : detail * 0.7);
    px(ctx, rx, ry, rw, 1, p.waterHighlight);
  }

  // Stone & turret colors
  const stone = p.isNight ? "#525b70" : "#9ba3b0";
  const stoneDark = p.isNight ? "#2c3242" : "#656f80";
  const stoneLight = p.isNight ? "#737f9c" : "#d0d7e3";
  const turretRoof = p.isNight ? "#1e2a57" : "#2e4b8a";
  const turretRoofLight = p.isNight ? "#334787" : "#4970c4";

  const cx = Math.round(w * 0.5);

  // Shimmering inverted silhouette reflection of castle keep in moat (16/32-bit!)
  if (detail >= 2) {
    for (let ry = 0; ry < h - moatY - 2; ry += 2) {
      const waveOff = Math.round(Math.sin(ry * 0.28 + tick * 0.14) * (detail === 3 ? 3 : 2));
      px(ctx, cx - 34 * detail + waveOff, moatY + ry, 68 * detail, 1, "rgba(25, 35, 58, 0.35)");
    }
    // Moon vertical shimmer streak on moat
    if (p.isNight) {
      const mx = Math.round(w * 0.78);
      for (let ry = moatY + 3; ry < h - 2; ry += 3) {
        const mw = Math.round(4 + Math.sin(ry * 0.35 + tick * 0.12) * 5 + (ry - moatY) * 0.15);
        px(ctx, mx - mw / 2, ry, mw, 1, "rgba(254, 249, 195, 0.42)");
      }
    }
  }

  // Outer curtain wall
  px(ctx, cx - 34 * detail, groundTop - 22 * detail, 68 * detail, 24 * detail, stone);
  px(ctx, cx - 34 * detail, groundTop - 22 * detail, 68 * detail, 2 * detail, stoneDark);

  // Staggered ashlar stone courses across castle walls
  const brickCount = detail === 1 ? 14 : detail === 2 ? 42 : 95;
  for (let i = 0; i < brickCount; i++) {
    const bx = cx - 32 * detail + Math.floor(hash(i * 6.1) * 62 * detail);
    const by = groundTop - 20 * detail + Math.floor(hash(i * 12.7) * 18 * detail);
    px(ctx, bx, by, 4 * detail, 2 * detail, i % 3 === 0 ? stoneDark : stoneLight);
    if (detail === 3) {
      px(ctx, bx, by + 2 * detail - 1, 4 * detail, 1, stoneDark);
    }
  }

  // Battlement merlons
  for (let mx = cx - 34 * detail; mx <= cx + 28 * detail; mx += 8 * detail) {
    px(ctx, mx, groundTop - 26 * detail, 5 * detail, 4 * detail, stone);
    px(ctx, mx, groundTop - 26 * detail, 5 * detail, Math.max(1, detail), p.snowy ? "#f8fafc" : stoneLight);
  }

  // Central tall royal keep (proportioned so spire & fluttering banner sit clearly in sky!)
  const keepH = 34 * detail;
  px(ctx, cx - 15 * detail, groundTop - keepH, 30 * detail, keepH, stone);
  px(ctx, cx - 15 * detail, groundTop - keepH, 4 * detail, keepH, stoneLight);
  px(ctx, cx + 11 * detail, groundTop - keepH, 4 * detail, keepH, stoneDark);

  // Left & Right flanking towers
  const towers = [
    { x: cx - 44 * detail, y: groundTop - 30 * detail, tw: 18 * detail, th: 32 * detail },
    { x: cx + 26 * detail, y: groundTop - 30 * detail, tw: 18 * detail, th: 32 * detail },
  ];
  for (const tw of towers) {
    px(ctx, tw.x, tw.y, tw.tw, tw.th, stone);
    px(ctx, tw.x, tw.y, 3 * detail, tw.th, stoneLight);
    px(ctx, tw.x + tw.tw - 3 * detail, tw.y, 3 * detail, tw.th, stoneDark);
    // Pointed conical slate roof
    const rh = 11 * detail;
    for (let r = 0; r < rh; r++) {
      const hw = Math.round(((rh - r) / rh) * (tw.tw / 2 + 2 * detail));
      const rowCol = p.snowy && r > rh * 0.4 ? "#f1f5f9" : r % (2 * detail) < detail ? turretRoof : turretRoofLight;
      px(ctx, tw.x + tw.tw / 2 - hw, tw.y - r, hw * 2, 1, rowCol);
    }
    // Glowing slit window
    px(ctx, tw.x + 8 * detail, tw.y + 9 * detail, 3 * detail, 5 * detail, p.lightsOn ? "#fde047" : "#1e293b");
    if (detail === 3 && p.lightsOn) {
      px(ctx, tw.x + 8 * detail + 2, tw.y + 9 * detail + 2, 2, 3 * detail, "#ffffff");
    }
  }

  // Central spire roof with gold finial
  const spireH = 14 * detail;
  for (let r = 0; r < spireH; r++) {
    const hw = Math.round(((spireH - r) / spireH) * 18 * detail);
    const col = p.snowy && r > spireH * 0.42 ? "#f8fafc" : r % (2 * detail) < detail ? turretRoof : turretRoofLight;
    px(ctx, cx - hw, groundTop - keepH - r, hw * 2, 1, col);
  }
  if (detail >= 2) {
    px(ctx, cx - 2, groundTop - keepH - spireH - 2, 4, 3, "#facc15");
  }

  // 3 Animated royal banners with multi-frame sinusoidal cloth wave (clearly visible inside sky!)
  const flagPeaks = [
    { x: cx - 35 * detail, y: groundTop - 41 * detail, color: "#e11d48", stripe: "#fef08a" },
    { x: cx, y: groundTop - keepH - spireH, color: "#f59e0b", stripe: "#ffffff" },
    { x: cx + 35 * detail, y: groundTop - 41 * detail, color: "#e11d48", stripe: "#fef08a" },
  ];
  flagPeaks.forEach((fl, idx) => {
    const poleH = 9 * detail;
    px(ctx, fl.x, fl.y - poleH, Math.max(1, detail - 1), poleH, "#cbd5e1");
    const fw = 9 * detail;
    const fh = Math.max(3, Math.round(3.5 * detail));
    for (let sx = 0; sx < fw; sx++) {
      const waveOff = Math.round(Math.sin(tick * 0.25 + sx * (0.65 / detail) + idx * 1.9) * (detail === 3 ? 2 : 1));
      px(ctx, fl.x + detail + sx, fl.y - poleH + waveOff, 1, fh, fl.color);
      if (sx >= detail && sx <= detail * 3) {
        px(ctx, fl.x + detail + sx, fl.y - poleH + Math.max(1, detail - 1) + waveOff, 1, Math.max(1, fh - 2 * detail + 2), fl.stripe);
      }
    }
  });

  // Keep arched windows
  const keepWinColor = p.lightsOn ? "#fde047" : "#1e293b";
  px(ctx, cx - 7 * detail, groundTop - 28 * detail, 4 * detail, 6 * detail, keepWinColor);
  px(ctx, cx + 3 * detail, groundTop - 28 * detail, 4 * detail, 6 * detail, keepWinColor);

  // Portcullis iron gate
  const gateW = 18 * detail;
  const gateH = 16 * detail;
  px(ctx, cx - gateW / 2, groundTop - gateH, gateW, gateH, "#1f2937");
  px(ctx, cx - gateW / 2 + 2 * detail, groundTop - gateH - 2 * detail, gateW - 4 * detail, 2 * detail, "#1f2937");
  for (let gx = cx - 6 * detail; gx <= cx + 6 * detail; gx += 4 * detail) {
    px(ctx, gx, groundTop - gateH, Math.max(1, detail - 1), gateH, stoneDark);
  }
  px(ctx, cx - 8 * detail, groundTop - 10 * detail, 16 * detail, Math.max(1, detail - 1), stoneDark);
  px(ctx, cx - 8 * detail, groundTop - 5 * detail, 16 * detail, Math.max(1, detail - 1), stoneDark);

  // Twin flickering wall torches with 3-color flames, dithered light halos & moat reflections!
  const torchXs = [cx - 15 * detail, cx + 13 * detail];
  for (const tx of torchXs) {
    const flicker = Math.floor(tick / 5 + tx) % 3;
    px(ctx, tx, groundTop - 14 * detail, 2 * detail, 6 * detail, "#5c3b28");
    px(ctx, tx - detail, groundTop - 17 * detail, 4 * detail, 3 * detail, "#f97316");
    px(ctx, tx, groundTop - 18 * detail - (flicker === 1 ? detail : 0), 2 * detail, 3 * detail, "#fde047");
    if (detail === 3) {
      px(ctx, tx + 1, groundTop - 17 * detail, 3, 4, "#fffef0");
    }

    if (detail >= 2) {
      drawCircle(ctx, tx + detail, groundTop - 16 * detail, 9 * detail, "rgba(249, 115, 22, 0.08)");
      drawCircle(ctx, tx + detail, groundTop - 16 * detail, 5.5 * detail, "rgba(251, 191, 36, 0.16)");
      drawCircle(ctx, tx + detail, groundTop - 16 * detail, 3 * detail, "rgba(254, 249, 195, 0.28)");
      // Rippling reflection in moat below!
      for (let ry = 0; ry < 14 * detail; ry += 2) {
        const rx = tx + Math.round(Math.sin(ry * 0.4 + tick * 0.2) * 3);
        px(ctx, rx - detail, moatY + 2 * detail + ry, 4 * detail, 1, ry < 5 * detail ? "rgba(253, 224, 71, 0.55)" : "rgba(249, 115, 22, 0.35)");
      }
    } else {
      ctx.fillStyle = flicker === 0 ? "rgba(251, 191, 36, 0.24)" : "rgba(249, 115, 22, 0.16)";
      ctx.fillRect(tx - 5, groundTop - 21, 12, 11);
      px(ctx, tx - 1, moatY + 3, 4, 2, "rgba(253, 224, 71, 0.45)");
    }
  }

  // Stone bridge across moat with parapet posts
  px(ctx, cx - 12 * detail, groundTop + 2 * detail, 24 * detail, h - groundTop, stone);
  px(ctx, cx - 12 * detail, groundTop + 2 * detail, 2 * detail, h - groundTop, stoneDark);
  px(ctx, cx + 10 * detail, groundTop + 2 * detail, 2 * detail, h - groundTop, stoneDark);
  px(ctx, cx - 10 * detail, groundTop + 2 * detail, 20 * detail, h - groundTop, stoneLight);
}

function drawCybercityScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  weather: PixelWeatherKind,
  detail: 1 | 2 | 3,
) {
  const streetY = Math.round(h * 0.78);

  // Far atmospheric skyline layer
  const farCount = detail === 1 ? 14 : detail === 2 ? 22 : 30;
  for (let i = 0; i < farCount; i++) {
    const bw = Math.round((10 + hash(i * 4.7) * 14) * detail * (detail === 3 ? 0.65 : 1));
    const bh = Math.round((20 + hash(i * 9.3) * 34) * detail);
    const bx = Math.round((i / farCount) * w) - 4;
    px(ctx, bx, streetY - bh, bw, bh, p.isNight ? "#12172e" : "#3a4563");
    if (detail === 3) {
      px(ctx, bx, streetY - bh, 1, bh, "rgba(56, 189, 248, 0.14)");
    }
  }

  // Midground haze layer (32-bit parallax depth!)
  if (detail === 3) {
    for (let i = 0; i < 16; i++) {
      const bw = 22 + Math.floor(hash(i * 6.3) * 20);
      const bh = 68 + Math.floor(hash(i * 11.7) * 76);
      const bx = i * 32 - 8;
      px(ctx, bx, streetY - bh, bw, bh, "#161d3a");
      for (let wy = streetY - bh + 6; wy < streetY - 24; wy += 6) {
        if (hash(i * 31 + wy) > 0.66) {
          px(ctx, bx + 4 + (wy % 6), wy, 2, 3, "rgba(103, 232, 249, 0.35)");
        }
      }
    }
    drawDitherBand(ctx, 0, streetY - 60, w, 30, "rgba(0,0,0,0)", "rgba(56, 189, 248, 0.08)", 0.45);
  }

  // Foreground hero skyscrapers
  const buildings = [
    { x: 0.01, w: 0.115, h: 0.46, col: "#1e2340", accent: "#22d3ee" },
    { x: 0.135, w: 0.135, h: 0.62, col: "#171c36", accent: "#f43f5e" },
    { x: 0.28, w: 0.105, h: 0.38, col: "#212747", accent: "#a855f7" },
    { x: 0.395, w: 0.155, h: 0.68, col: "#141830", accent: "#22d3ee" },
    { x: 0.56, w: 0.125, h: 0.5, col: "#1c2240", accent: "#facc15" },
    { x: 0.695, w: 0.145, h: 0.58, col: "#161b33", accent: "#ec4899" },
    { x: 0.85, w: 0.145, h: 0.43, col: "#1f2645", accent: "#38bdf8" },
  ];

  const winPalette = ["#fde68a", "#67e8f9", "#f9a8d4", "#fef08a", "#a7f3d0"];

  buildings.forEach((b, bi) => {
    const bx = Math.round(b.x * w);
    const bw = Math.round(b.w * w);
    const bh = Math.round(b.h * h);
    const by = streetY - bh;

    px(ctx, bx, by, bw, bh, b.col);
    // Crisp side edge rim highlights
    px(ctx, bx, by, Math.max(1, Math.floor(detail * 0.7)), bh, "#313b63");
    if (detail === 3) {
      px(ctx, bx + bw - 2, by, 2, bh, "#0b0f21");
      // Rooftop AC unit & satellite dish detail
      px(ctx, bx + 4, by - 6, 10, 6, "#2c3554");
      px(ctx, bx + bw - 14, by - 4, 8, 4, "#3b466b");
    }

    // Rooftop antenna + blinking beacon
    const ax = bx + Math.round(bw / 2);
    px(ctx, ax, by - 9 * detail, Math.max(1, detail - 1), 9 * detail, "#475569");
    if (Math.floor((tick + bi * 9) / 14) % 2 === 0) {
      px(ctx, ax - detail, by - 10 * detail, 3 * detail, 2 * detail, bi % 2 === 0 ? "#ef4444" : "#22d3ee");
      if (detail >= 2) {
        drawCircle(ctx, ax, by - 9 * detail, 3.5 * detail, bi % 2 === 0 ? "rgba(239,68,68,0.14)" : "rgba(34,211,238,0.14)");
      }
    }

    // Dense lit window grid
    const stepX = detail === 1 ? 4 : detail === 2 ? 5 : 6;
    const stepY = detail === 1 ? 5 : detail === 2 ? 6 : 7;
    const ww = detail === 1 ? 2 : 3;
    const wh = detail === 1 ? 3 : 4;

    for (let wy = by + 6 * detail; wy < streetY - 6 * detail; wy += stepY) {
      for (let wx = bx + 3 * detail; wx < bx + bw - 4 * detail; wx += stepX) {
        const seed = hash(bi * 100 + wx * 3.1 + wy * 7.7);
        const litThreshold = p.lightsOn ? 0.52 : 0.76;
        if (seed > litThreshold) {
          const flicker = seed > 0.94 && Math.floor(tick / 12 + wx) % 3 === 0;
          if (!flicker) {
            px(ctx, wx, wy, ww, wh, winPalette[Math.floor(seed * 100) % winPalette.length]);
            if (detail === 3 && seed > 0.8) {
              // Half-drawn window blind / desk shadow
              px(ctx, wx, wy, ww, 1, "rgba(15, 23, 42, 0.45)");
            }
          }
        }
      }
    }

    // Glowing horizontal neon billboard with pixel lettering strokes!
    const signY = by + Math.round((16 + (bi % 3) * 9) * detail);
    const pulse = Math.floor((tick + bi * 7) / 16) % 4 !== 0;
    if (signY < streetY - 14 * detail) {
      const sh = 4 * detail;
      if (pulse && p.lightsOn && detail >= 2) {
        px(ctx, bx - 2, signY - 3, bw + 4, sh + 6, b.accent === "#22d3ee" ? "rgba(34,211,238,0.12)" : b.accent === "#f43f5e" ? "rgba(244,63,94,0.12)" : "rgba(250,204,21,0.12)");
      }
      px(ctx, bx + 2 * detail, signY, bw - 4 * detail, sh, "#0f172a");
      px(ctx, bx + 2 * detail, signY, bw - 4 * detail, 1, pulse ? b.accent : "#334155");
      px(ctx, bx + 2 * detail, signY + sh - 1, bw - 4 * detail, 1, pulse ? b.accent : "#334155");
      if (detail >= 2) {
        // Varied pixel glyphs inside neon billboard so each sign feels like real pixel typography!
        const glyColor = pulse ? b.accent : "#475569";
        const glyMidY = signY + Math.floor(sh * 0.25);
        const glyH = Math.max(2, Math.floor(sh * 0.5));
        let gx = bx + 4 * detail;
        let gIdx = 0;
        while (gx < bx + bw - 5 * detail) {
          const pat = (bi * 5 + gIdx) % 4;
          if (pat === 0) {
            px(ctx, gx, glyMidY, 4, 1, glyColor);
            px(ctx, gx, glyMidY + glyH - 1, 4, 1, glyColor);
            px(ctx, gx, glyMidY, 1, glyH, glyColor);
          } else if (pat === 1) {
            px(ctx, gx, glyMidY, 1, glyH, glyColor);
            px(ctx, gx + 3, glyMidY, 1, glyH, glyColor);
            px(ctx, gx, glyMidY + Math.floor(glyH / 2), 4, 1, glyColor);
          } else if (pat === 2) {
            px(ctx, gx, glyMidY, 4, 1, glyColor);
            px(ctx, gx + 2, glyMidY, 1, glyH, glyColor);
          } else {
            px(ctx, gx, glyMidY, 3, glyH, glyColor);
            px(ctx, gx + 1, glyMidY + 1, 1, Math.max(1, glyH - 2), "#0f172a");
          }
          gx += 6;
          gIdx += 1;
        }
      } else {
        px(ctx, bx + 3, signY + 1, bw - 6, 2, pulse ? b.accent : "#334155");
      }
    }
  });

  // Pass 2: Vertical hanging neon signs drawn ABOVE all buildings so none ever clip!
  if (detail === 3) {
    const vSigns = [
      { x: Math.round(0.275 * w), y: streetY - Math.round(0.46 * h), h: 38, col: "#ec4899" },
      { x: Math.round(0.54 * w), y: streetY - Math.round(0.52 * h), h: 44, col: "#22d3ee" },
      { x: Math.round(0.835 * w), y: streetY - Math.round(0.44 * h), h: 34, col: "#a855f7" },
    ];
    for (const vs of vSigns) {
      px(ctx, vs.x - 2, vs.y - 2, 11, vs.h + 4, "rgba(0,0,0,0.4)");
      px(ctx, vs.x, vs.y, 7, vs.h, "#0b1120");
      px(ctx, vs.x + 1, vs.y + 1, 5, vs.h - 2, vs.col);
      for (let gy = vs.y + 4; gy < vs.y + vs.h - 4; gy += 6) {
        px(ctx, vs.x + 2, gy, 3, 2, "#0b1120");
      }
    }
  }

  // 2-Tier Highway overpass / elevated rail deck in 32-bit!
  if (detail === 3) {
    const overY = streetY - 22;
    px(ctx, 0, overY, w, 6, "#1f2937");
    px(ctx, 0, overY + 6, w, 2, "#0b0f1c");
    px(ctx, 0, overY, w, 1, "#38bdf8");
    // Overhead flying car / monorail light streaks
    for (let fc = 0; fc < 3; fc++) {
      const fx = Math.round(((fc * 160 + tick * (2.6 + fc * 0.4)) % (w + 60)) - 30);
      px(ctx, fx, overY - 4, 22, 3, "#a855f7");
      px(ctx, fx + 18, overY - 5, 6, 4, "#f0abfc");
    }
  }

  // Wet cyberpunk asphalt deck
  px(ctx, 0, streetY, w, h - streetY, "#0f1422");
  px(ctx, 0, streetY, w, 2 * detail, "#38bdf8");
  px(ctx, 0, streetY + 10 * detail, w, Math.max(1, detail - 1), "#334155");
  for (let x = 0; x < w; x += 12 * detail) {
    px(ctx, x, streetY + 11 * detail, 6 * detail, Math.max(1, detail - 1), "#facc15");
  }

  // Animated car light streaks (2 opposite lanes)
  const laneCount = detail === 3 ? 5 : 4;
  for (let c = 0; c < laneCount; c++) {
    const cx = Math.round(((c * (w / laneCount) + tick * (1.8 + c * 0.25) * detail) % (w + 40 * detail)) - 20 * detail);
    px(ctx, cx, streetY + 5 * detail, 10 * detail, 2 * detail, "#67e8f9");
    px(ctx, cx + 8 * detail, streetY + 4 * detail, 3 * detail, 3 * detail, "#e0f2fe");
  }
  for (let c = 0; c < 3; c++) {
    const cx = Math.round(w - (((c * (w / 3) + tick * (1.5 + c * 0.2) * detail) % (w + 40 * detail)) - 20 * detail));
    px(ctx, cx, streetY + 16 * detail, 12 * detail, 2 * detail, "#f43f5e");
    px(ctx, cx, streetY + 15 * detail, 3 * detail, 3 * detail, "#fecdd3");
  }

  // Mirror-wet neon puddle reflections (enhanced at 32-bit and during rain/storm!)
  const reflectCount = weather === "rain" || weather === "storm" ? 36 * detail : detail === 3 ? 28 : 0;
  for (let i = 0; i < reflectCount; i++) {
    const rx = Math.floor(hash(i * 15.1) * w);
    const ry = streetY + 3 * detail + (i % 4) * 4 * detail;
    const rw = (4 + (i % 5) * 2) * (detail === 3 ? 1.5 : 1);
    const col =
      i % 3 === 0
        ? "rgba(34,211,238,0.42)"
        : i % 3 === 1
          ? "rgba(244,63,94,0.42)"
          : "rgba(250,204,21,0.32)";
    px(ctx, rx, ry, rw, 1, col);
  }
}

function drawWeatherEffects(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weather: PixelWeatherKind,
  tick: number,
  detail: 1 | 2 | 3,
) {
  if (weather === "rain" || weather === "storm") {
    const layers = detail === 1 ? 1 : detail === 2 ? 2 : 3;
    for (let l = 0; l < layers; l++) {
      const count = (weather === "storm" ? 68 : 40) * (detail === 1 ? 1 : l + 1 === layers ? 1.4 : 0.9);
      const speed = (weather === "storm" ? 4.4 : 3.0) * (0.75 + l * 0.35) * detail * 0.65;
      const dropLen = (weather === "storm" ? 6 : 4) * (l + 1) * 0.7;
      const alpha = l === 0 ? 0.32 : l === 1 ? 0.52 : 0.76;
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`;

      for (let i = 0; i < count; i++) {
        const seed = l * 200 + i;
        const rx = Math.round((((hash(seed * 19.3) * w - tick * speed * 0.32) % w) + w) % w);
        const ry = Math.round((hash(seed * 23.7) * h + tick * speed) % h);
        ctx.fillRect(rx, ry, 1, Math.round(dropLen));
        if (detail >= 2) {
          ctx.fillRect(rx - 1, ry + Math.round(dropLen * 0.45), 1, Math.round(dropLen * 0.55));
        }
      }
    }

    // Animated rain splash ripples near foreground
    const splashCount = detail === 3 ? 18 : 8;
    for (let i = 0; i < splashCount; i++) {
      const phase = (tick + i * 7) % 16;
      if (phase < 6) {
        const sx = Math.floor(hash(i * 41.2) * (w - 16)) + 8;
        const sy = Math.round(h * 0.76 + hash(i * 13.5) * (h * 0.2));
        px(ctx, sx - phase, sy, 2, 1, "rgba(224,242,254,0.58)");
        px(ctx, sx + phase, sy, 2, 1, "rgba(224,242,254,0.58)");
      }
    }

    // Multi-branching pixel lightning bolt during storms!
    if (weather === "storm") {
      const boltCycle = tick % 110;
      if (boltCycle >= 48 && boltCycle <= 55) {
        const startX = Math.round(w * (Math.floor(tick / 110) % 2 === 0 ? 0.34 : 0.66));
        let bx = startX;
        const segs = 12;
        const segH = Math.round((h * 0.72) / segs);
        for (let seg = 0; seg < segs; seg++) {
          const by = seg * segH;
          const nextBx = bx + (seg % 2 === 0 ? 5 : -6) * detail;
          // Cyan halo fringe
          px(ctx, bx - detail, by, 3 * detail, segH, "rgba(186, 230, 253, 0.45)");
          // Bright core
          px(ctx, bx, by, Math.max(2, detail), segH, "#ffffff");
          px(ctx, bx + 1, by, 1, segH, "#fef08a");

          // Secondary branching fork in 16/32-bit
          if (detail >= 2 && (seg === 3 || seg === 6)) {
            const dir = seg === 3 ? -1 : 1;
            let fx = bx;
            for (let f = 0; f < 4; f++) {
              fx += dir * (4 + f) * detail * 0.7;
              px(ctx, fx, by + f * segH * 0.6, 1, segH * 0.6, "#e0f2fe");
            }
          }
          bx = nextBx;
        }
        if (boltCycle === 48 || boltCycle === 50) {
          px(ctx, 0, 0, w, h, "rgba(241, 245, 249, 0.32)");
        }
      }
    }
    return;
  }

  if (weather === "snow") {
    const count = detail === 1 ? 52 : detail === 2 ? 96 : 160;
    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const drift = Math.sin(tick * 0.05 + i) * (2 + layer * 2);
      const sx = Math.round((((hash(i * 17.9) * w + tick * 0.28 * (layer + 1) * 0.5 + drift) % w) + w) % w);
      const sy = Math.round((hash(i * 29.1) * h + tick * (0.45 + layer * 0.28) * detail * 0.6) % h);
      const col = layer === 0 ? "#cbd5e1" : layer === 1 ? "#e0f2fe" : "#ffffff";

      if (detail === 3 && i % 11 === 0) {
        // Crisp 5x5 crystalline pixel snowflake
        px(ctx, sx, sy, 1, 1, "#ffffff");
        px(ctx, sx - 2, sy, 5, 1, "#e0f2fe");
        px(ctx, sx, sy - 2, 1, 5, "#e0f2fe");
        px(ctx, sx - 1, sy - 1, 1, 1, "#ffffff");
        px(ctx, sx + 1, sy + 1, 1, 1, "#ffffff");
      } else {
        const size = layer === 2 ? (detail === 3 ? 2 : 2) : 1;
        px(ctx, sx, sy, size, size, col);
      }
    }
    return;
  }

  if (weather === "sakura") {
    const count = detail === 1 ? 38 : detail === 2 ? 70 : 120;
    for (let i = 0; i < count; i++) {
      const sway = Math.sin(tick * 0.09 + i * 1.4) * 5 * detail * 0.6;
      const sx = Math.round((((hash(i * 13.7) * w + tick * 0.52 * detail * 0.6 + sway) % w) + w) % w);
      const sy = Math.round((hash(i * 31.3) * h + tick * (0.48 + (i % 3) * 0.16) * detail * 0.6) % h);
      const col = i % 3 === 0 ? "#fbcfe8" : i % 3 === 1 ? "#f472b6" : "#fff1f2";
      const rot = Math.floor(tick / 6 + i) % 4;
      if (detail === 3 && i % 3 === 0) {
        px(ctx, sx, sy, rot % 2 === 0 ? 3 : 2, 2, col);
        px(ctx, sx + (rot < 2 ? 1 : -1), sy + 1, 2, 1, "#fff1f2");
      } else {
        px(ctx, sx, sy, 2, 1, col);
        px(ctx, sx + (rot % 2), sy + 1, 1, 1, col);
      }
    }
    return;
  }

  if (weather === "sunny") {
    // Diagonal dithered volumetric sunbeams sweeping gently in 16/32-bit
    if (detail >= 2) {
      for (let b = 0; b < 3; b++) {
        const bx = Math.round(w * (0.58 + b * 0.14));
        for (let y = 0; y < h; y += 6) {
          const ox = bx - Math.round(y * 0.55);
          px(ctx, ox, y, 8 + b * 4, 6, "rgba(255, 250, 210, 0.055)");
        }
      }
    }
    // Floating golden pollen motes
    const mCount = detail === 3 ? 28 : 12;
    for (let i = 0; i < mCount; i++) {
      const mx = Math.round((hash(i * 21.7) * w + Math.sin(tick * 0.04 + i) * 8 + w) % w);
      const my = Math.round((hash(i * 17.1) * h * 0.72 + Math.cos(tick * 0.03 + i) * 4 + h) % h);
      if (Math.floor((tick + i * 9) / 10) % 3 !== 0) {
        px(ctx, mx, my, detail === 3 && i % 5 === 0 ? 2 : 1, 1, "rgba(254, 240, 138, 0.8)");
      }
    }
    return;
  }

  if (weather === "night") {
    // Wandering glowing fireflies across lower landscape
    const fCount = detail === 1 ? 8 : detail === 2 ? 16 : 26;
    for (let i = 0; i < fCount; i++) {
      const fx = Math.round((hash(i * 14.3) * w + Math.sin(tick * 0.05 + i * 1.7) * 14 + w) % w);
      const fy = Math.round(h * 0.62 + hash(i * 23.1) * h * 0.34 + Math.cos(tick * 0.07 + i) * 6);
      const glow = Math.sin(tick * 0.14 + i * 2.3) > 0;
      if (glow) {
        if (detail >= 2) {
          drawCircle(ctx, fx, fy, 3 * detail * 0.5, "rgba(254, 240, 138, 0.25)");
        }
        px(ctx, fx, fy, 1, 1, "#fef08a");
      }
    }
  }
}

/**
 * Crisp pixel-art animated Canvas 2D landscape block reacting to bitDepth, weather, and time of day.
 */
export function PixelScene({
  scene = "meadow",
  weather = "sunny",
  timeOfDay = "day",
  bitDepth = "32bit",
  width,
  height,
  animated = true,
  className,
  children,
  ...rest
}: PixelSceneProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const presetRes = BIT_DEPTH_RESOLUTIONS[bitDepth];
  const resolvedWidth = width ?? presetRes.width;
  const resolvedHeight = height ?? presetRes.height;
  const detail: 1 | 2 | 3 = bitDepth === "8bit" ? 1 : bitDepth === "16bit" ? 2 : 3;

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    return undefined;
  }, []);

  const shouldAnimate = animated && !reducedMotion;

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
    const p = getPalette(timeOfDay, weather);

    const drawFrame = (tick: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, resolvedWidth, resolvedHeight);
      drawSky(ctx, resolvedWidth, resolvedHeight, p, detail);
      drawStars(ctx, resolvedWidth, resolvedHeight, tick, p, detail);
      drawCelestial(ctx, resolvedWidth, resolvedHeight, p, timeOfDay, weather, tick, detail);
      drawClouds(ctx, resolvedWidth, resolvedHeight, p, tick, weather, detail);

      if (scene === "meadow") {
        drawMeadowScene(ctx, resolvedWidth, resolvedHeight, p, tick, weather, detail);
      } else if (scene === "cottage") {
        drawCottageScene(ctx, resolvedWidth, resolvedHeight, p, tick, detail);
      } else if (scene === "castle") {
        drawCastleScene(ctx, resolvedWidth, resolvedHeight, p, tick, detail);
      } else {
        drawCybercityScene(ctx, resolvedWidth, resolvedHeight, p, tick, weather, detail);
      }

      if (p.ambientWash) {
        px(ctx, 0, 0, resolvedWidth, resolvedHeight, p.ambientWash);
      }

      drawWeatherEffects(ctx, resolvedWidth, resolvedHeight, weather, tick, detail);
    };

    if (!shouldAnimate) {
      drawFrame(24);
      return;
    }

    let rafId = 0;
    let tick = 0;
    let lastTime = 0;

    const loop = (now: number) => {
      if (now - lastTime >= 33) {
        lastTime = now;
        tick += 1;
        drawFrame(tick);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    drawFrame(0);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [scene, weather, timeOfDay, resolvedWidth, resolvedHeight, detail, shouldAnimate]);

  const fallbackBg = React.useMemo(
    () => getFallbackBackground(timeOfDay, weather),
    [timeOfDay, weather],
  );

  return (
    <div
      role="img"
      aria-label={`Pixel ${scene} scene (${bitDepth}), ${weather} weather at ${timeOfDay}`}
      data-scene={scene}
      data-weather={weather}
      data-time={timeOfDay}
      data-bit-depth={bitDepth}
      data-resolution={`${resolvedWidth}x${resolvedHeight}`}
      data-animated={shouldAnimate ? "true" : "false"}
      className={cn(
        "relative overflow-hidden border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] select-none",
        className,
      )}
      style={{ background: fallbackBg, aspectRatio: `${resolvedWidth} / ${resolvedHeight}` }}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        width={resolvedWidth}
        height={resolvedHeight}
        className="nb-pixelated block h-full w-full"
        style={{ imageRendering: "pixelated" }}
        aria-hidden="true"
      />
      {children ? (
        <div className="pointer-events-none absolute inset-0">{children}</div>
      ) : null}
    </div>
  );
}
