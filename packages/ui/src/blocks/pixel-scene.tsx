/**
 * @registry
 * name="pixel-scene"
 * type="block"
 * title="Pixel Scene"
 * description="Crisp pixel-art animated HTML5 Canvas 2D landscape scenes (meadow, cottage, castle, cybercity) reacting dynamically to weather and time of day, with SSR/jsdom-safe fallbacks."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";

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
  width?: number;
  height?: number;
  animated?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const DEFAULT_WIDTH = 192;
const DEFAULT_HEIGHT = 108;

interface Palette {
  sky: [string, string, string, string];
  sun: string;
  sunGlow: string;
  moon: string;
  cloudMain: string;
  cloudShade: string;
  mtnFar: string;
  mtnNear: string;
  hillBack: string;
  hillFront: string;
  grassHighlight: string;
  path: string;
  pathEdge: string;
  trunk: string;
  leafDark: string;
  leafLight: string;
  water: string;
  waterHighlight: string;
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
      sky: ["#121826", "#1d2638", "#2a3548", "#3b4659"],
      sun: "#64748b",
      sunGlow: "#475569",
      moon: "#94a3b8",
      cloudMain: "#2b3344",
      cloudShade: "#161b26",
      mtnFar: "#1e2736",
      mtnNear: "#253042",
      hillBack: "#1e3a2d",
      hillFront: "#264736",
      grassHighlight: "#36634b",
      path: "#5c5346",
      pathEdge: "#3b352c",
      trunk: "#3b281c",
      leafDark: "#162e23",
      leafLight: "#254a39",
      water: "#18283b",
      waterHighlight: "#3b5678",
      ambientWash: "rgba(15, 23, 42, 0.24)",
      isNight: true,
      lightsOn: true,
      snowy: false,
      sakuraTint: false,
    };
  }

  if (isNight) {
    return {
      sky: ["#090d24", "#121a3d", "#1d2857", "#2c3870"],
      sun: "#fef3c7",
      sunGlow: "#fde68a",
      moon: "#fef9c3",
      cloudMain: "#324075",
      cloudShade: "#1e274f",
      mtnFar: "#182047",
      mtnNear: "#212b59",
      hillBack: snowy ? "#8ea2bd" : "#1c3832",
      hillFront: snowy ? "#b8c9de" : "#254a3e",
      grassHighlight: snowy ? "#dde8f5" : "#366b56",
      path: snowy ? "#8f9fb5" : "#5e534a",
      pathEdge: snowy ? "#66768c" : "#3d352e",
      trunk: "#38251a",
      leafDark: snowy ? "#486078" : "#14332a",
      leafLight: snowy ? "#cbd5e1" : "#225243",
      water: "#112244",
      waterHighlight: "#4c6fa8",
      ambientWash: "rgba(10, 15, 42, 0.16)",
      isNight: true,
      lightsOn: true,
      snowy,
      sakuraTint,
    };
  }

  if (isRain) {
    return {
      sky: ["#334155", "#475569", "#64748b", "#8697ab"],
      sun: "#cbd5e1",
      sunGlow: "#94a3b8",
      moon: "#e2e8f0",
      cloudMain: "#526073",
      cloudShade: "#333f4f",
      mtnFar: "#3f4f63",
      mtnNear: "#4c5f73",
      hillBack: "#325c42",
      hillFront: "#3f7050",
      grassHighlight: "#548a65",
      path: "#7a6d5d",
      pathEdge: "#52493d",
      trunk: "#4d3524",
      leafDark: "#244d36",
      leafLight: "#366b4c",
      water: "#2d4c66",
      waterHighlight: "#6c8ea8",
      ambientWash: "rgba(30, 41, 59, 0.14)",
      isNight: false,
      lightsOn: true,
      snowy: false,
      sakuraTint: false,
    };
  }

  if (timeOfDay === "dawn") {
    return {
      sky: ["#3b3f73", "#8a5a83", "#d9827b", "#f7c59f"],
      sun: "#ffe49e",
      sunGlow: "#ffb47d",
      moon: "#fff7db",
      cloudMain: "#ffd9cf",
      cloudShade: "#d4949a",
      mtnFar: "#5d4c78",
      mtnNear: "#755a7d",
      hillBack: snowy ? "#c7cfe0" : "#44704c",
      hillFront: snowy ? "#e6ebf5" : "#5d8c5a",
      grassHighlight: snowy ? "#ffffff" : "#80b06f",
      path: snowy ? "#cad2e0" : "#ba9b77",
      pathEdge: snowy ? "#9aa7bd" : "#876d50",
      trunk: "#5c3b28",
      leafDark: snowy ? "#7e90a8" : "#2f5e3e",
      leafLight: snowy ? "#eef2f9" : "#4e8a58",
      water: "#52638f",
      waterHighlight: "#f7b7a3",
      ambientWash: "rgba(255, 190, 155, 0.08)",
      isNight: false,
      lightsOn: false,
      snowy,
      sakuraTint,
    };
  }

  if (timeOfDay === "sunset") {
    return {
      sky: ["#2b2354", "#78315c", "#cf5451", "#f7a454"],
      sun: "#fff09c",
      sunGlow: "#ff924c",
      moon: "#fef3c7",
      cloudMain: "#ffc28c",
      cloudShade: "#b85a5e",
      mtnFar: "#4a2e52",
      mtnNear: "#663752",
      hillBack: snowy ? "#c9b5c9" : "#3a5c3a",
      hillFront: snowy ? "#e8d6df" : "#527844",
      grassHighlight: snowy ? "#fff0f2" : "#7fa153",
      path: snowy ? "#ccbcc7" : "#a87e5b",
      pathEdge: snowy ? "#9c8796" : "#73543b",
      trunk: "#4a2e1f",
      leafDark: snowy ? "#7a6d85" : "#27472f",
      leafLight: snowy ? "#f2dce0" : "#467042",
      water: "#4c3863",
      waterHighlight: "#fca65b",
      ambientWash: "rgba(255, 128, 72, 0.1)",
      isNight: false,
      lightsOn: true,
      snowy,
      sakuraTint,
    };
  }

  if (sakuraTint) {
    return {
      sky: ["#66b0e8", "#92caf2", "#c8e3fa", "#fae3ee"],
      sun: "#fff4c2",
      sunGlow: "#ffd6e7",
      moon: "#fef9c3",
      cloudMain: "#fff5f9",
      cloudShade: "#e8bfd3",
      mtnFar: "#7f94bd",
      mtnNear: "#92a4c7",
      hillBack: "#5ca662",
      hillFront: "#76bd71",
      grassHighlight: "#9bd68b",
      path: "#e3c9b3",
      pathEdge: "#bd9c82",
      trunk: "#5c3c2e",
      leafDark: "#d46a92",
      leafLight: "#f7b2cd",
      water: "#5a9bd4",
      waterHighlight: "#fce7f3",
      ambientWash: "rgba(255, 200, 224, 0.08)",
      isNight: false,
      lightsOn: false,
      snowy: false,
      sakuraTint: true,
    };
  }

  if (snowy) {
    return {
      sky: ["#7fa5c9", "#9cbcd9", "#bdd4e8", "#dceaf5"],
      sun: "#fffbeb",
      sunGlow: "#e0f2fe",
      moon: "#f8fafc",
      cloudMain: "#f1f5f9",
      cloudShade: "#cbd5e1",
      mtnFar: "#8ba4bd",
      mtnNear: "#a5bdd1",
      hillBack: "#c7d8e8",
      hillFront: "#e2edf7",
      grassHighlight: "#ffffff",
      path: "#b8c7d9",
      pathEdge: "#8ea2b8",
      trunk: "#594336",
      leafDark: "#4a6b70",
      leafLight: "#eef5fa",
      water: "#6b93b8",
      waterHighlight: "#e2effa",
      ambientWash: "rgba(224, 242, 254, 0.08)",
      isNight: false,
      lightsOn: false,
      snowy: true,
      sakuraTint: false,
    };
  }

  // Default bright sunny day
  return {
    sky: ["#2c82d6", "#4ca5eb", "#7ec8f5", "#bfe9ff"],
    sun: "#ffe45e",
    sunGlow: "#ffbe3b",
    moon: "#fef9c3",
    cloudMain: "#ffffff",
    cloudShade: "#d4e8f7",
    mtnFar: "#5f89b5",
    mtnNear: "#4a739c",
    hillBack: "#479948",
    hillFront: "#60b850",
    grassHighlight: "#8ad463",
    path: "#d9b98b",
    pathEdge: "#b08e5f",
    trunk: "#6b4226",
    leafDark: "#2d7536",
    leafLight: "#4ea845",
    water: "#2d85cc",
    waterHighlight: "#9bd7ff",
    ambientWash: null,
    isNight: false,
    lightsOn: false,
    snowy: false,
    sakuraTint: false,
  };
}

function getFallbackBackground(timeOfDay: PixelTimeOfDay, weather: PixelWeatherKind): string {
  const p = getPalette(timeOfDay, weather);
  return `linear-gradient(to bottom, ${p.sky[0]} 0%, ${p.sky[1]} 28%, ${p.sky[2]} 52%, ${p.sky[3]} 72%, ${p.hillFront} 72%, ${p.hillBack} 100%)`;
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

function drawSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
) {
  const skyH = Math.round(h * 0.72);
  const bands = [0, 0.25, 0.5, 0.76, 1];
  for (let i = 0; i < 4; i++) {
    const y0 = Math.round(skyH * bands[i]);
    const y1 = Math.round(skyH * bands[i + 1]);
    px(ctx, 0, y0, w, y1 - y0, p.sky[i]);
    // Checkerboard pixel dither along each band transition
    if (i < 3) {
      for (let x = 0; x < w; x += 2) {
        px(ctx, x, y1 - 1, 1, 1, p.sky[i + 1]);
        px(ctx, x + 1, y1, 1, 1, p.sky[i]);
      }
    }
  }
}

function drawStars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tick: number,
  p: Palette,
) {
  if (!p.isNight) return;
  const maxY = Math.round(h * 0.55);
  for (let i = 0; i < 38; i++) {
    const sx = Math.floor(hash(i * 3.1) * w);
    const sy = Math.floor(hash(i * 7.3) * maxY);
    const phase = Math.floor(tick / 14 + i * 2) % 6;
    if (phase === 0) continue;
    const bright = i % 5 === 0 && (phase === 2 || phase === 3);
    px(ctx, sx, sy, 1, 1, bright ? "#ffffff" : i % 3 === 0 ? "#cbd5e1" : "#94a3b8");
    if (bright) {
      px(ctx, sx - 1, sy, 1, 1, "#93c5fd");
      px(ctx, sx + 1, sy, 1, 1, "#93c5fd");
      px(ctx, sx, sy - 1, 1, 1, "#93c5fd");
      px(ctx, sx, sy + 1, 1, 1, "#93c5fd");
    }
  }

  // Periodic shooting star
  const cycle = tick % 180;
  if (cycle >= 20 && cycle < 42) {
    const progress = cycle - 20;
    const headX = Math.round(w * 0.85 - progress * 4);
    const headY = Math.round(6 + progress * 1.4);
    for (let t = 0; t < 8; t++) {
      const tx = headX + t * 2;
      const ty = headY - Math.round(t * 0.7);
      px(
        ctx,
        tx,
        ty,
        t < 2 ? 2 : 1,
        1,
        t === 0 ? "#ffffff" : t < 3 ? "#fef08a" : t < 6 ? "#93c5fd" : "#3b4c80",
      );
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
) {
  if (weather === "storm") return;

  if (p.isNight) {
    const mx = Math.round(w * 0.78);
    const my = Math.round(h * 0.2);
    // Soft stepped halo
    px(ctx, mx - 6, my - 4, 13, 9, "rgba(254, 249, 195, 0.14)");
    px(ctx, mx - 4, my - 6, 9, 13, "rgba(254, 249, 195, 0.14)");
    // Pixel crescent moon
    px(ctx, mx - 3, my - 4, 7, 9, p.moon);
    px(ctx, mx - 4, my - 3, 9, 7, p.moon);
    px(ctx, mx - 2, my - 5, 5, 11, p.moon);
    // Bite cutout
    px(ctx, mx, my - 4, 6, 7, p.sky[1]);
    px(ctx, mx + 1, my - 5, 4, 9, p.sky[1]);
    return;
  }

  const sunX = Math.round(w * (timeOfDay === "dawn" ? 0.22 : timeOfDay === "sunset" ? 0.76 : 0.78));
  const sunY = Math.round(
    h * (timeOfDay === "dawn" || timeOfDay === "sunset" ? 0.44 : 0.2),
  );
  const r = weather === "rain" ? 4 : 6;

  // Sunbeams for sunny weather
  if (weather === "sunny") {
    const pulse = Math.sin(tick * 0.08) > 0 ? 1 : 0;
    const dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
      [1, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
    ];
    for (let i = 0; i < dirs.length; i++) {
      const [dx, dy] = dirs[i];
      const dist = (i % 2 === 0 ? 9 : 7) + ((i + pulse) % 2);
      px(ctx, sunX + dx * dist, sunY + dy * dist, 2, 2, p.sunGlow);
    }
  }

  // Pixel glow halo
  px(ctx, sunX - r - 2, sunY - r, (r + 2) * 2, r * 2, p.sunGlow);
  px(ctx, sunX - r, sunY - r - 2, r * 2, (r + 2) * 2, p.sunGlow);
  // Crisp sun disc
  px(ctx, sunX - r + 1, sunY - r, (r - 1) * 2, r * 2, p.sun);
  px(ctx, sunX - r, sunY - r + 1, r * 2, (r - 1) * 2, p.sun);
  px(ctx, sunX - 2, sunY - 3, 2, 2, "#fffef0");
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  main: string,
  shade: string,
) {
  const s = scale;
  px(ctx, x + 2 * s, y + 3 * s, 12 * s, 3 * s, shade);
  px(ctx, x + 1 * s, y + 2 * s, 14 * s, 3 * s, main);
  px(ctx, x + 3 * s, y + 1 * s, 10 * s, 2 * s, main);
  px(ctx, x + 5 * s, y, 5 * s, 2 * s, main);
  px(ctx, x + 2 * s, y + 4 * s, 12 * s, 1 * s, shade);
}

function drawClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  p: Palette,
  tick: number,
  weather: PixelWeatherKind,
) {
  const speed = weather === "storm" ? 0.35 : weather === "rain" ? 0.22 : 0.1;
  const specs = [
    { base: 14, y: 12, scale: 1.5 },
    { base: 78, y: 8, scale: 2 },
    { base: 142, y: 18, scale: 1.2 },
    { base: 196, y: 11, scale: 1.7 },
  ];
  const count = weather === "storm" || weather === "rain" ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const sp = specs[i];
    const span = w + 64;
    const x = ((sp.base + tick * speed * (1 + i * 0.15)) % span) - 32;
    drawCloud(ctx, x, sp.y, sp.scale, p.cloudMain, p.cloudShade);
  }
}

function drawMountains(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  p: Palette,
) {
  // Distant jagged range
  const peaks = [
    { cx: 28, peakH: 30, halfW: 34 },
    { cx: 88, peakH: 38, halfW: 42 },
    { cx: 148, peakH: 28, halfW: 36 },
    { cx: 186, peakH: 24, halfW: 26 },
  ];
  for (const pk of peaks) {
    for (let dy = 0; dy < pk.peakH; dy++) {
      const span = Math.round(((pk.peakH - dy) / pk.peakH) * pk.halfW);
      const y = baseY - (pk.peakH - dy);
      px(ctx, pk.cx - span, y, span * 2, 1, p.mtnFar);
      // Snow cap
      if (dy < 7 || (p.snowy && dy < 14)) {
        px(
          ctx,
          pk.cx - span,
          y,
          span * 2,
          1,
          p.isNight ? "#94a3b8" : "#f1f5f9",
        );
      }
    }
  }
  // Closer low ridge
  for (let x = 0; x < w; x++) {
    const ridgeH = Math.round(8 + Math.sin(x * 0.05 + 1.2) * 5 + Math.cos(x * 0.11) * 2);
    px(ctx, x, baseY - ridgeH, 1, ridgeH + 6, p.mtnNear);
  }
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  p: Palette,
  sway: number,
) {
  const s = scale;
  px(ctx, x - s, groundY - 4 * s, 2 * s, 4 * s, p.trunk);
  const tiers = [
    { y: 14, hw: 3 },
    { y: 11, hw: 4 },
    { y: 8, hw: 5 },
    { y: 4, hw: 6 },
  ];
  tiers.forEach((t, idx) => {
    const ox = idx < 2 ? sway : 0;
    px(
      ctx,
      x - t.hw * s + ox,
      groundY - t.y * s,
      t.hw * 2 * s,
      4 * s,
      p.leafDark,
    );
    px(
      ctx,
      x - (t.hw - 1) * s + ox,
      groundY - (t.y + 1) * s,
      (t.hw - 1) * 2 * s,
      2 * s,
      p.snowy ? "#f1f5f9" : p.leafLight,
    );
  });
}

function drawOakTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  p: Palette,
  sway: number,
) {
  px(ctx, x - 2, groundY - 12, 4, 12, p.trunk);
  px(ctx, x - 1, groundY - 10, 1, 10, "#4a2e1a");
  px(ctx, x - 9 + sway, groundY - 22, 18, 10, p.leafDark);
  px(ctx, x - 7 + sway, groundY - 25, 14, 14, p.leafDark);
  px(ctx, x - 6 + sway, groundY - 24, 11, 7, p.leafLight);
  px(ctx, x - 4 + sway, groundY - 26, 7, 3, p.leafLight);
  if (p.snowy) {
    px(ctx, x - 6 + sway, groundY - 25, 12, 2, "#f1f5f9");
    px(ctx, x - 8 + sway, groundY - 22, 6, 2, "#e2e8f0");
  } else if (p.sakuraTint) {
    px(ctx, x - 5 + sway, groundY - 24, 5, 2, "#ffe4ef");
    px(ctx, x + 2 + sway, groundY - 21, 3, 2, "#ffe4ef");
  }
}

function drawFence(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  groundY: number,
  p: Palette,
) {
  const railColor = p.isNight ? "#59483b" : "#9c704c";
  const postHighlight = p.isNight ? "#786250" : "#c79b73";
  px(ctx, startX, groundY - 6, endX - startX, 1, railColor);
  px(ctx, startX, groundY - 3, endX - startX, 1, railColor);
  for (let x = startX; x <= endX; x += 6) {
    px(ctx, x, groundY - 8, 2, 8, railColor);
    px(ctx, x, groundY - 8, 1, 7, postHighlight);
    if (p.snowy) {
      px(ctx, x, groundY - 9, 2, 1, "#f1f5f9");
    }
  }
}

function drawMeadowScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  weather: PixelWeatherKind,
) {
  const horizonY = Math.round(h * 0.66);
  drawMountains(ctx, w, horizonY, p);

  // Rolling back hill
  for (let x = 0; x < w; x++) {
    const hillY = Math.round(horizonY + Math.sin(x * 0.032) * 5 - 3);
    px(ctx, x, hillY, 1, h - hillY, p.hillBack);
  }
  // Foreground lush meadow
  const groundTop = Math.round(h * 0.72);
  for (let x = 0; x < w; x++) {
    const dy = Math.round(Math.sin(x * 0.045 + 2.1) * 2.5);
    px(ctx, x, groundTop + dy, 1, h - groundTop - dy, p.hillFront);
    px(ctx, x, groundTop + dy, 1, 2, p.grassHighlight);
  }

  // Winding dirt path
  for (let y = groundTop + 2; y < h; y++) {
    const t = (y - groundTop) / (h - groundTop);
    const cx = Math.round(w * 0.45 + Math.sin(t * 3.1) * 14);
    const pw = Math.round(6 + t * 22);
    px(ctx, cx - pw / 2 - 1, y, pw + 2, 1, p.pathEdge);
    px(ctx, cx - pw / 2, y, pw, 1, p.path);
  }

  const sway = Math.floor(tick / 28) % 2 === 0 ? 0 : 1;
  drawPineTree(ctx, 22, groundTop + 2, 1, p, sway);
  drawOakTree(ctx, 162, groundTop + 4, p, sway);
  drawPineTree(ctx, 178, groundTop + 8, 1, p, -sway);

  drawFence(ctx, 36, 76, groundTop + 5, p);
  drawFence(ctx, 118, 150, groundTop + 5, p);

  // Swaying grass blades & wildflowers
  const flowerColors = p.snowy
    ? ["#e2e8f0", "#cbd5e1"]
    : ["#f43f5e", "#facc15", "#ffffff", "#a855f7", "#fb923c"];
  for (let i = 0; i < 28; i++) {
    const gx = Math.floor(hash(i * 11.3) * (w - 8)) + 4;
    const gy = groundTop + 6 + Math.floor(hash(i * 5.7) * (h - groundTop - 10));
    const lean = Math.floor((tick + i * 7) / 18) % 2 === 0 ? 0 : 1;
    px(ctx, gx, gy, 1, 2, p.grassHighlight);
    px(ctx, gx + lean, gy - 1, 1, 1, p.grassHighlight);
    if (i % 2 === 0) {
      px(
        ctx,
        gx + 1,
        gy - 1,
        2,
        2,
        flowerColors[i % flowerColors.length],
      );
    }
  }

  // Animated butterflies (sunny/sakura) or tiny birds
  if (!p.isNight && weather !== "rain" && weather !== "storm") {
    for (let b = 0; b < 3; b++) {
      const bx = Math.round(((b * 62 + tick * 0.65) % (w + 16)) - 8);
      const by = Math.round(
        groundTop - 8 - b * 5 + Math.sin(tick * 0.14 + b * 2) * 4,
      );
      const flap = Math.floor((tick + b * 3) / 6) % 2 === 0;
      const color =
        weather === "sakura"
          ? "#f9a8d4"
          : b === 0
            ? "#facc15"
            : b === 1
              ? "#fb7185"
              : "#38bdf8";
      px(ctx, bx, by, 1, 1, color);
      px(ctx, bx - 1, flap ? by - 1 : by, 1, 1, color);
      px(ctx, bx + 1, flap ? by - 1 : by, 1, 1, color);
    }
  }

  // Sky silhouette birds
  if (weather === "sunny" || weather === "sakura") {
    for (let k = 0; k < 2; k++) {
      const bx = Math.round(((40 + k * 70 + tick * 0.35) % (w + 20)) - 10);
      const by = 22 + k * 9;
      const up = Math.floor((tick + k * 5) / 10) % 2 === 0;
      const col = p.isNight ? "#94a3b8" : "#1e293b";
      px(ctx, bx, by, 1, 1, col);
      px(ctx, bx - 2, up ? by - 1 : by + 1, 2, 1, col);
      px(ctx, bx + 1, up ? by - 1 : by + 1, 2, 1, col);
    }
  }
}

function drawCottageScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
) {
  const horizonY = Math.round(h * 0.65);
  drawMountains(ctx, w, horizonY, p);

  // Back hill & lawn
  for (let x = 0; x < w; x++) {
    const hillY = Math.round(horizonY + Math.sin(x * 0.03) * 4);
    px(ctx, x, hillY, 1, h - hillY, p.hillBack);
  }
  const groundTop = Math.round(h * 0.72);
  px(ctx, 0, groundTop, w, h - groundTop, p.hillFront);
  px(ctx, 0, groundTop, w, 2, p.grassHighlight);

  // Stepping stone path
  const doorX = 96;
  for (let i = 0; i < 6; i++) {
    const sy = groundTop + 3 + i * 4;
    const sx = doorX + Math.round(Math.sin(i * 0.8) * 5) - 5;
    px(ctx, sx, sy, 10 + i * 2, 2, p.path);
    px(ctx, sx + 1, sy, 4, 1, p.isNight ? "#7d8594" : "#f0dfca");
  }

  // Flanking trees
  const sway = Math.floor(tick / 32) % 2 === 0 ? 0 : 1;
  drawPineTree(ctx, 26, groundTop + 2, 1, p, sway);
  drawPineTree(ctx, 42, groundTop + 5, 1, p, -sway);
  drawOakTree(ctx, 162, groundTop + 4, p, sway);

  // Cottage body
  const hx = 68;
  const hy = groundTop - 24;
  const hw = 58;
  const hh = 26;

  // Smoke from brick chimney (behind roof edge)
  const chimX = hx + 43;
  const chimY = hy - 22;
  for (let s = 0; s < 5; s++) {
    const age = (tick * 0.45 + s * 10) % 50;
    const sx = Math.round(chimX + 2 + age * 0.38 + Math.sin(age * 0.25) * 1.5);
    const sy = Math.round(chimY - 2 - age * 0.55);
    const sz = age < 14 ? 3 : age < 32 ? 4 : 2;
    const alpha = age < 30 ? (p.isNight ? "rgba(203,213,225,0.65)" : "rgba(255,255,255,0.8)") : "rgba(255,255,255,0.35)";
    px(ctx, sx, sy, sz, sz, alpha);
  }

  // Chimney bricks
  px(ctx, chimX, chimY, 7, 16, "#7f3d2f");
  px(ctx, chimX, chimY, 2, 15, "#a65543");
  px(ctx, chimX - 1, chimY, 9, 2, p.snowy ? "#f1f5f9" : "#5e2c21");

  // Walls (half-timbered cream cottage)
  const wallColor = p.isNight ? "#a89d8b" : "#f5e6cc";
  const wallShade = p.isNight ? "#7d7365" : "#d9c3a3";
  const beamColor = p.isNight ? "#3d2a1c" : "#613e26";
  px(ctx, hx, hy, hw, hh, wallColor);
  px(ctx, hx, hy, hw, 3, wallShade);
  px(ctx, hx, hy + hh - 4, hw, 4, p.isNight ? "#4b5563" : "#78716c"); // stone base
  // Timber beams
  px(ctx, hx, hy, 2, hh - 4, beamColor);
  px(ctx, hx + hw - 2, hy, 2, hh - 4, beamColor);
  px(ctx, hx + 18, hy, 2, hh - 4, beamColor);
  px(ctx, hx + 38, hy, 2, hh - 4, beamColor);
  px(ctx, hx, hy + 12, hw, 1, beamColor);

  // Steep red shingled roof
  const roofColor = p.isNight ? "#6e2929" : "#b83b32";
  const roofLight = p.isNight ? "#8c3b36" : "#dc5446";
  const roofDark = p.isNight ? "#401818" : "#78231e";
  for (let row = 0; row < 16; row++) {
    const spread = Math.round(row * 2.1) + 4;
    const ry = hy - 15 + row;
    px(ctx, hx + hw / 2 - spread, ry, spread * 2, 1, roofColor);
    if (row % 3 === 0) {
      px(ctx, hx + hw / 2 - spread, ry, spread * 2, 1, roofDark);
    } else if (row % 3 === 1) {
      px(ctx, hx + hw / 2 - spread + 2, ry, Math.max(0, spread * 2 - 4), 1, roofLight);
    }
    if (p.snowy && row < 11) {
      px(ctx, hx + hw / 2 - spread, ry, spread * 2, 1, row < 2 ? "#ffffff" : "#e2edf7");
    }
  }
  // Roof eaves shadow
  px(ctx, hx - 5, hy, hw + 10, 2, roofDark);
  if (p.snowy) {
    for (let x = hx - 4; x < hx + hw + 4; x += 5) {
      px(ctx, x, hy, 4, 2, "#f8fafc");
    }
  }

  // Front oak door
  px(ctx, doorX - 5, hy + hh - 15, 10, 15, beamColor);
  px(ctx, doorX - 4, hy + hh - 14, 8, 14, p.isNight ? "#4a2c18" : "#804e2d");
  px(ctx, doorX - 3, hy + hh - 12, 6, 4, p.isNight ? "#5c3720" : "#9c623a");
  px(ctx, doorX + 2, hy + hh - 7, 1, 1, "#facc15"); // brass knob

  // Two multi-pane windows that glow warmly at dusk/night/rain/storm!
  const windows = [hx + 5, hx + 43];
  for (const wx of windows) {
    const wy = hy + 6;
    // Warm light spill onto lawn below when lightsOn
    if (p.lightsOn) {
      ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
      ctx.fillRect(wx - 4, groundTop + 2, 18, 10);
      ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
      ctx.fillRect(wx - 7, groundTop + 4, 24, 14);
    }
    // Shutters
    px(ctx, wx - 2, wy, 2, 10, p.isNight ? "#244736" : "#3a7d56");
    px(ctx, wx + 10, wy, 2, 10, p.isNight ? "#244736" : "#3a7d56");
    // Frame
    px(ctx, wx, wy, 10, 10, beamColor);
    const glass = p.lightsOn ? "#fde047" : "#7dd3fc";
    const glassInner = p.lightsOn ? "#fef9c3" : "#bae6fd";
    px(ctx, wx + 1, wy + 1, 8, 8, glass);
    px(ctx, wx + 2, wy + 2, 3, 2, glassInner);
    // Window crossbars
    px(ctx, wx + 4, wy + 1, 1, 8, beamColor);
    px(ctx, wx + 1, wy + 5, 8, 1, beamColor);
    // Flowerbox
    px(ctx, wx - 1, wy + 10, 12, 2, "#613e26");
    px(ctx, wx + 1, wy + 9, 2, 1, "#f43f5e");
    px(ctx, wx + 5, wy + 9, 2, 1, "#facc15");
  }

  // Garden lantern post beside path
  const lx = 132;
  px(ctx, lx, groundTop - 10, 2, 12, "#292524");
  px(ctx, lx - 2, groundTop - 12, 6, 3, "#1c1917");
  if (p.lightsOn) {
    px(ctx, lx - 1, groundTop - 11, 4, 2, "#fef08a");
    ctx.fillStyle = "rgba(253, 224, 71, 0.25)";
    ctx.fillRect(lx - 5, groundTop - 15, 12, 10);
  } else {
    px(ctx, lx, groundTop - 11, 2, 2, "#cbd5e1");
  }

  // Garden picket fence
  drawFence(ctx, 8, 60, groundTop + 3, p);
  drawFence(ctx, 136, 184, groundTop + 3, p);
}

function drawCastleScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
) {
  const horizonY = Math.round(h * 0.65);
  drawMountains(ctx, w, horizonY, p);

  const groundTop = Math.round(h * 0.68);
  px(ctx, 0, groundTop, w, 14, p.hillFront);
  px(ctx, 0, groundTop, w, 2, p.grassHighlight);

  // Shimmering moat across foreground
  const moatY = groundTop + 12;
  px(ctx, 0, moatY, w, h - moatY, p.water);
  for (let i = 0; i < 16; i++) {
    const rx = Math.round((hash(i * 9.7) * w + tick * 0.25) % w);
    const ry = moatY + 2 + Math.floor(hash(i * 4.3) * (h - moatY - 4));
    px(ctx, rx, ry, 6 + (i % 4), 1, p.waterHighlight);
  }

  // Stone colors
  const stone = p.isNight ? "#525b70" : "#9ba3b0";
  const stoneDark = p.isNight ? "#33394a" : "#6c7585";
  const stoneLight = p.isNight ? "#6c768f" : "#c5ccd6";
  const turretRoof = p.isNight ? "#222f5e" : "#2e4b8a";
  const turretRoofLight = p.isNight ? "#334580" : "#4468b8";

  // Castle keep & side towers
  const cx = 96;
  // Main central wall
  px(ctx, cx - 34, groundTop - 28, 68, 30, stone);
  px(ctx, cx - 34, groundTop - 28, 68, 3, stoneDark);
  // Battlement merlons
  for (let mx = cx - 34; mx <= cx + 28; mx += 8) {
    px(ctx, mx, groundTop - 32, 5, 4, stone);
    px(ctx, mx, groundTop - 32, 5, 1, p.snowy ? "#f1f5f9" : stoneLight);
  }

  // Central tall keep
  px(ctx, cx - 15, groundTop - 44, 30, 44, stone);
  px(ctx, cx - 15, groundTop - 44, 4, 44, stoneLight);
  px(ctx, cx + 11, groundTop - 44, 4, 44, stoneDark);
  // Left & Right flanking towers
  const towers = [
    { x: cx - 44, y: groundTop - 40, tw: 18, th: 42 },
    { x: cx + 26, y: groundTop - 40, tw: 18, th: 42 },
  ];
  for (const tw of towers) {
    px(ctx, tw.x, tw.y, tw.tw, tw.th, stone);
    px(ctx, tw.x, tw.y, 3, tw.th, stoneLight);
    px(ctx, tw.x + tw.tw - 3, tw.y, 3, tw.th, stoneDark);
    // Pointed roof
    for (let r = 0; r < 14; r++) {
      const hw = Math.round(((14 - r) / 14) * (tw.tw / 2 + 2));
      px(
        ctx,
        tw.x + tw.tw / 2 - hw,
        tw.y - r,
        hw * 2,
        1,
        p.snowy && r > 5 ? "#f1f5f9" : r % 2 === 0 ? turretRoof : turretRoofLight,
      );
    }
    // Slit window
    px(ctx, tw.x + 8, tw.y + 12, 3, 6, p.lightsOn ? "#fde047" : "#1e293b");
  }

  // Central spire roof
  for (let r = 0; r < 18; r++) {
    const hw = Math.round(((18 - r) / 18) * 18);
    px(
      ctx,
      cx - hw,
      groundTop - 44 - r,
      hw * 2,
      1,
      p.snowy && r > 7 ? "#f1f5f9" : r % 2 === 0 ? turretRoof : turretRoofLight,
    );
  }

  // Animated waving banners/flags on 3 peaks
  const flagPeaks = [
    { x: cx - 35, y: groundTop - 54, color: "#e11d48" },
    { x: cx, y: groundTop - 62, color: "#f59e0b" },
    { x: cx + 35, y: groundTop - 54, color: "#e11d48" },
  ];
  flagPeaks.forEach((fl, idx) => {
    px(ctx, fl.x, fl.y - 9, 1, 10, "#cbd5e1");
    const wave = Math.floor((tick + idx * 6) / 7) % 3;
    px(ctx, fl.x + 1, fl.y - 9, 5, 4, fl.color);
    px(ctx, fl.x + 6, fl.y - 9 + (wave === 0 ? 0 : wave === 1 ? 1 : 0), 4, 3, fl.color);
    px(ctx, fl.x + 2, fl.y - 8, 2, 2, "#fef08a");
  });

  // Stone ashlar brick detail
  for (let i = 0; i < 14; i++) {
    const bx = cx - 30 + Math.floor(hash(i * 6.1) * 58);
    const by = groundTop - 24 + Math.floor(hash(i * 12.7) * 18);
    px(ctx, bx, by, 4, 2, stoneDark);
  }

  // Keep arched windows
  const keepWinColor = p.lightsOn ? "#fde047" : "#1e293b";
  px(ctx, cx - 7, groundTop - 36, 4, 7, keepWinColor);
  px(ctx, cx + 3, groundTop - 36, 4, 7, keepWinColor);

  // Portcullis iron gate
  px(ctx, cx - 9, groundTop - 16, 18, 16, "#1f2937");
  px(ctx, cx - 7, groundTop - 18, 14, 2, "#1f2937");
  for (let gx = cx - 6; gx <= cx + 6; gx += 4) {
    px(ctx, gx, groundTop - 16, 1, 16, stoneDark);
  }
  px(ctx, cx - 8, groundTop - 10, 16, 1, stoneDark);
  px(ctx, cx - 8, groundTop - 5, 16, 1, stoneDark);

  // Twin flickering wall torches
  const torchXs = [cx - 15, cx + 13];
  for (const tx of torchXs) {
    const flicker = Math.floor(tick / 5 + tx) % 3;
    px(ctx, tx, groundTop - 14, 2, 6, "#5c3b28");
    px(ctx, tx - 1, groundTop - 17, 4, 3, "#f97316");
    px(ctx, tx, groundTop - 18 - (flicker === 1 ? 1 : 0), 2, 3, "#fde047");
    // Halo glow
    ctx.fillStyle = flicker === 0 ? "rgba(251, 191, 36, 0.24)" : "rgba(249, 115, 22, 0.16)";
    ctx.fillRect(tx - 5, groundTop - 21, 12, 11);
    // Reflection on moat
    px(ctx, tx - 1, moatY + 3, 4, 2, "rgba(253, 224, 71, 0.45)");
  }

  // Stone bridge across moat
  px(ctx, cx - 12, groundTop + 2, 24, h - groundTop, stone);
  px(ctx, cx - 12, groundTop + 2, 2, h - groundTop, stoneDark);
  px(ctx, cx + 10, groundTop + 2, 2, h - groundTop, stoneDark);
  px(ctx, cx - 10, groundTop + 2, 20, h - groundTop, stoneLight);
}

function drawCybercityScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  tick: number,
  weather: PixelWeatherKind,
) {
  const streetY = Math.round(h * 0.78);

  // Far skyline silhouette
  for (let i = 0; i < 16; i++) {
    const bw = 12 + Math.floor(hash(i * 4.7) * 14);
    const bh = 24 + Math.floor(hash(i * 9.3) * 34);
    const bx = i * 13 - 4;
    px(
      ctx,
      bx,
      streetY - bh,
      bw,
      bh,
      p.isNight ? "#151a33" : "#3a4563",
    );
  }

  // Foreground detailed skyscrapers
  const buildings = [
    { x: 2, w: 22, h: 48, col: "#1e2340", accent: "#22d3ee" },
    { x: 26, w: 26, h: 66, col: "#171c36", accent: "#f43f5e" },
    { x: 54, w: 20, h: 40, col: "#212747", accent: "#a855f7" },
    { x: 76, w: 30, h: 72, col: "#141830", accent: "#22d3ee" },
    { x: 108, w: 24, h: 52, col: "#1c2240", accent: "#facc15" },
    { x: 134, w: 28, h: 62, col: "#161b33", accent: "#ec4899" },
    { x: 164, w: 28, h: 46, col: "#1f2645", accent: "#38bdf8" },
  ];

  buildings.forEach((b, bi) => {
    const by = streetY - b.h;
    px(ctx, b.x, by, b.w, b.h, b.col);
    // Crisp side edge rim highlight
    px(ctx, b.x, by, 1, b.h, "#313b63");
    // Rooftop antenna + blinking beacon
    const ax = b.x + Math.round(b.w / 2);
    px(ctx, ax, by - 9, 1, 9, "#475569");
    if (Math.floor((tick + bi * 9) / 14) % 2 === 0) {
      px(ctx, ax - 1, by - 10, 3, 2, bi % 2 === 0 ? "#ef4444" : "#22d3ee");
    }

    // Lit window grid
    const winPalette = ["#fde68a", "#67e8f9", "#f9a8d4", "#fef08a"];
    for (let wy = by + 5; wy < streetY - 6; wy += 5) {
      for (let wx = b.x + 3; wx < b.x + b.w - 4; wx += 4) {
        const seed = hash(bi * 100 + wx * 3.1 + wy * 7.7);
        const litThreshold = p.lightsOn ? 0.56 : 0.78;
        if (seed > litThreshold) {
          const flicker = seed > 0.94 && Math.floor(tick / 12 + wx) % 3 === 0;
          if (!flicker) {
            px(
              ctx,
              wx,
              wy,
              2,
              3,
              winPalette[Math.floor(seed * 100) % winPalette.length],
            );
          }
        }
      }
    }

    // Neon signboard bar
    const signY = by + 16 + (bi % 3) * 8;
    const pulse = Math.floor((tick + bi * 7) / 16) % 4 !== 0;
    if (signY < streetY - 14) {
      px(ctx, b.x + 2, signY, b.w - 4, 4, "#0f172a");
      px(
        ctx,
        b.x + 3,
        signY + 1,
        b.w - 6,
        2,
        pulse ? b.accent : "#334155",
      );
      if (pulse && p.lightsOn) {
        ctx.fillStyle = "rgba(34, 211, 238, 0.08)";
        ctx.fillRect(b.x, signY - 2, b.w, 8);
      }
    }
  });

  // Highway / wet cyberpunk street deck
  px(ctx, 0, streetY, w, h - streetY, "#141826");
  px(ctx, 0, streetY, w, 2, "#38bdf8");
  px(ctx, 0, streetY + 10, w, 1, "#334155");
  for (let x = 0; x < w; x += 12) {
    px(ctx, x, streetY + 11, 6, 1, "#facc15");
  }

  // Animated car light streaks (2 opposite lanes)
  for (let c = 0; c < 4; c++) {
    const cx = Math.round(((c * 58 + tick * (1.8 + c * 0.25)) % (w + 30)) - 15);
    px(ctx, cx, streetY + 5, 10, 2, "#67e8f9");
    px(ctx, cx + 8, streetY + 4, 3, 3, "#e0f2fe");
  }
  for (let c = 0; c < 3; c++) {
    const cx = Math.round(w - (((c * 72 + tick * (1.5 + c * 0.2)) % (w + 30)) - 15));
    px(ctx, cx, streetY + 16, 12, 2, "#f43f5e");
    px(ctx, cx, streetY + 15, 3, 3, "#fecdd3");
  }

  // Wet road neon reflections during rain/storm
  if (weather === "rain" || weather === "storm") {
    for (let i = 0; i < 18; i++) {
      const rx = Math.floor(hash(i * 15.1) * w);
      px(
        ctx,
        rx,
        streetY + 3 + (i % 3) * 6,
        5,
        1,
        i % 2 === 0 ? "rgba(34,211,238,0.45)" : "rgba(244,63,94,0.45)",
      );
    }
  }
}

function drawWeatherEffects(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weather: PixelWeatherKind,
  tick: number,
) {
  if (weather === "rain" || weather === "storm") {
    const count = weather === "storm" ? 76 : 44;
    const speed = weather === "storm" ? 4.2 : 2.9;
    const col = weather === "storm" ? "rgba(186, 230, 253, 0.72)" : "rgba(186, 230, 253, 0.58)";
    for (let i = 0; i < count; i++) {
      const rx = Math.round(((hash(i * 19.3) * w - tick * 1.1) % w + w) % w);
      const ry = Math.round((hash(i * 23.7) * h + tick * speed) % h);
      px(ctx, rx, ry, 1, weather === "storm" ? 6 : 4, col);
      px(ctx, rx - 1, ry + 2, 1, 2, col);
    }
    // Splash ripples near ground
    for (let i = 0; i < 8; i++) {
      const phase = (tick + i * 7) % 16;
      if (phase < 6) {
        const sx = Math.floor(hash(i * 41.2) * (w - 8)) + 4;
        const sy = Math.round(h * 0.78 + hash(i * 13.5) * (h * 0.18));
        px(ctx, sx - phase, sy, 2, 1, "rgba(224,242,254,0.5)");
        px(ctx, sx + phase, sy, 2, 1, "rgba(224,242,254,0.5)");
      }
    }
    // Periodic crisp pixel lightning bolt & screen flash for storm
    if (weather === "storm") {
      const boltCycle = tick % 110;
      if (boltCycle >= 48 && boltCycle <= 54) {
        const startX = Math.round(w * (Math.floor(tick / 110) % 2 === 0 ? 0.34 : 0.66));
        let bx = startX;
        for (let seg = 0; seg < 10; seg++) {
          const by = seg * 7;
          const nextBx = bx + (seg % 2 === 0 ? 4 : -5);
          px(ctx, bx, by, 2, 7, "#ffffff");
          px(ctx, bx + 1, by, 1, 7, "#fef08a");
          bx = nextBx;
        }
        if (boltCycle === 48 || boltCycle === 50) {
          px(ctx, 0, 0, w, h, "rgba(241, 245, 249, 0.35)");
        }
      }
    }
    return;
  }

  if (weather === "snow") {
    for (let i = 0; i < 54; i++) {
      const drift = Math.sin(tick * 0.06 + i) * 3;
      const sx = Math.round((((hash(i * 17.9) * w + tick * 0.28 + drift) % w) + w) % w);
      const sy = Math.round((hash(i * 29.1) * h + tick * (0.55 + (i % 3) * 0.18)) % h);
      const size = i % 5 === 0 ? 2 : 1;
      px(ctx, sx, sy, size, size, i % 3 === 0 ? "#ffffff" : "#e0f2fe");
    }
    return;
  }

  if (weather === "sakura") {
    for (let i = 0; i < 40; i++) {
      const sway = Math.sin(tick * 0.09 + i * 1.4) * 5;
      const sx = Math.round((((hash(i * 13.7) * w + tick * 0.55 + sway) % w) + w) % w);
      const sy = Math.round((hash(i * 31.3) * h + tick * (0.5 + (i % 3) * 0.15)) % h);
      const col = i % 3 === 0 ? "#fbcfe8" : i % 3 === 1 ? "#f472b6" : "#fff1f2";
      px(ctx, sx, sy, 2, 1, col);
      px(ctx, sx + (Math.floor(tick / 6 + i) % 2), sy + 1, 1, 1, col);
    }
    return;
  }

  if (weather === "sunny") {
    // Subtle golden floating dust/pollen motes
    for (let i = 0; i < 12; i++) {
      const mx = Math.round((hash(i * 21.7) * w + Math.sin(tick * 0.04 + i) * 8 + w) % w);
      const my = Math.round((hash(i * 17.1) * h * 0.72 + Math.cos(tick * 0.03 + i) * 4 + h) % h);
      if (Math.floor((tick + i * 9) / 10) % 3 !== 0) {
        px(ctx, mx, my, 1, 1, "rgba(254, 240, 138, 0.75)");
      }
    }
  }
}

/**
 * Crisp pixel-art animated Canvas 2D landscape block reacting to weather and time of day.
 */
export function PixelScene({
  scene = "meadow",
  weather = "sunny",
  timeOfDay = "day",
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
  animated = true,
  className,
  children,
  ...rest
}: PixelSceneProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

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
      ctx.clearRect(0, 0, width, height);
      drawSky(ctx, width, height, p);
      drawStars(ctx, width, height, tick, p);
      drawCelestial(ctx, width, height, p, timeOfDay, weather, tick);
      drawClouds(ctx, width, p, tick, weather);

      if (scene === "meadow") {
        drawMeadowScene(ctx, width, height, p, tick, weather);
      } else if (scene === "cottage") {
        drawCottageScene(ctx, width, height, p, tick);
      } else if (scene === "castle") {
        drawCastleScene(ctx, width, height, p, tick);
      } else {
        drawCybercityScene(ctx, width, height, p, tick, weather);
      }

      if (p.ambientWash) {
        px(ctx, 0, 0, width, height, p.ambientWash);
      }

      drawWeatherEffects(ctx, width, height, weather, tick);
    };

    if (!shouldAnimate) {
      drawFrame(24);
      return;
    }

    let rafId = 0;
    let tick = 0;
    let lastTime = 0;

    const loop = (now: number) => {
      if (now - lastTime >= 50) {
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
  }, [scene, weather, timeOfDay, width, height, shouldAnimate]);

  const fallbackBg = React.useMemo(
    () => getFallbackBackground(timeOfDay, weather),
    [timeOfDay, weather],
  );

  return (
    <div
      role="img"
      aria-label={`Pixel ${scene} scene, ${weather} weather at ${timeOfDay}`}
      data-scene={scene}
      data-weather={weather}
      data-time={timeOfDay}
      data-animated={shouldAnimate ? "true" : "false"}
      className={cn(
        "relative overflow-hidden border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] select-none",
        className,
      )}
      style={{ background: fallbackBg, aspectRatio: `${width} / ${height}` }}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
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
