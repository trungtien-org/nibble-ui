/**
 * @registry
 * name="pixel-sprite-editor"
 * type="block"
 * title="Pixel Sprite Editor"
 * description="Interactive browser pixel sprite editor with 8x8, 16x16, and 32x32 grids, up to 4 animation frames, BFS flood-fill bucket, mirror X, undo/redo, curated palettes, and PNG/SVG/Aseprite JSON/PixelSprite JSX export."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type SpriteEditorGridSize = 8 | 16 | 32;
export type SpriteEditorTool = "pencil" | "eraser" | "bucket" | "eyedropper";
export type SpriteEditorPaletteId = "pico8" | "gameboy" | "pastel" | "cyber";
export type SpriteEditorLocale = "en" | "vi";
export type SpriteStarterId = "heart" | "potion" | "sword";

export interface SpriteEditorPalette {
  id: SpriteEditorPaletteId;
  label: { en: string; vi: string };
  colors: string[];
}

export interface PixelSpriteEditorProps {
  /** Initial canvas resolution (`8 | 16 | 32`, default `16`). */
  defaultSize?: SpriteEditorGridSize;
  /** Initial starter sprite preset (`heart | potion | sword`, default `heart`). */
  defaultStarter?: SpriteStarterId;
  /** Initial curated palette id (default `pico8`). */
  defaultPalette?: SpriteEditorPaletteId;
  /** UI language (`en | vi`, default `en`). */
  locale?: SpriteEditorLocale;
  /** Optional className for the root container. */
  className?: string;
  /** Called whenever active frames change. */
  onChange?: (frames: (string | null)[][], size: SpriteEditorGridSize) => void;
}

/* -------------------------------------------------------------------------- */
/* Curated Palettes                                                           */
/* -------------------------------------------------------------------------- */

export const SPRITE_EDITOR_PALETTES: readonly SpriteEditorPalette[] = [
  {
    id: "pico8",
    label: { en: "Pico-8", vi: "Pico-8" },
    colors: [
      "#000000",
      "#1d2b53",
      "#7e2553",
      "#008751",
      "#ab5236",
      "#5f574f",
      "#c2c3c7",
      "#fff1e8",
      "#ff004d",
      "#ffa300",
      "#ffec27",
      "#00e436",
      "#29adff",
      "#83769c",
      "#ff77a8",
      "#ffccaa",
    ],
  },
  {
    id: "gameboy",
    label: { en: "GameBoy DMG", vi: "GameBoy DMG" },
    colors: [
      "#0f380f",
      "#1e4d1e",
      "#306230",
      "#4f7d3a",
      "#739a3a",
      "#8bac0f",
      "#9bbc0f",
      "#c7d96c",
    ],
  },
  {
    id: "pastel",
    label: { en: "Pastel Dawn", vi: "Pastel Bình Minh" },
    colors: [
      "#2e294e",
      "#5b4b8a",
      "#ff85a1",
      "#ffb3c6",
      "#ffd6a5",
      "#fdffb6",
      "#caffbf",
      "#9bf6ff",
      "#a0c4ff",
      "#bdb2ff",
      "#f7ede2",
      "#ffffff",
    ],
  },
  {
    id: "cyber",
    label: { en: "Cyber Neon", vi: "Cyber Neon" },
    colors: [
      "#090a14",
      "#1c1f3b",
      "#2de2e6",
      "#00f5a0",
      "#f706cf",
      "#ff2079",
      "#ff6c11",
      "#f9f871",
      "#6c2bd9",
      "#a855f7",
      "#e0f7fa",
      "#ffffff",
    ],
  },
];

const MAX_FRAMES = 4;
const MAX_HISTORY = 40;

const SYMBOL_POOL =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#@$%&*+=?!~^:;,-_|";

/* -------------------------------------------------------------------------- */
/* Original Starter Sprites (8/16/32)                                         */
/* -------------------------------------------------------------------------- */

const HEART_16: readonly string[] = [
  "................",
  "................",
  "...OOOO..OOOO...",
  "..ORRRROORRRRO..",
  ".ORWWWRRRRRRRRO.",
  ".ORWWWRRRRRRRRO.",
  ".ORRRRRRRRRPPPO.",
  ".ORRRRRRRRRPPPO.",
  "..ORRRRRRRRPPPO.",
  "...ORRRRRRPPPO..",
  "....ORRRRPPPO...",
  ".....ORRRPPO....",
  "......ORPPO.....",
  ".......OOO......",
  "................",
  "................",
];

const HEART_16_F2: readonly string[] = [
  "................",
  "...OOOO..OOOO...",
  "..ORRRROORRRRO..",
  ".ORWWWRRRRRRRRO.",
  ".ORWWWRRRRRRRRO.",
  ".ORRRRRRRRRPPPO.",
  ".ORRRRRRRRRPPPO.",
  "..ORRRRRRRRPPPO.",
  "...ORRRRRRPPPO..",
  "....ORRRRPPPO...",
  ".....ORRRPPO....",
  "......ORPPO.....",
  ".......OOO......",
  "................",
  "................",
  "................",
];

const HEART_8: readonly string[] = [
  ".OO..OO.",
  "ORROORRO",
  "ORWRRRPO",
  "ORRRRRPO",
  ".ORRRPO.",
  "..ORPO..",
  "...OO...",
  "........",
];

const POTION_16: readonly string[] = [
  "......OOOO......",
  ".....OCCCCO.....",
  ".....OCCCCO.....",
  "......OOOO......",
  ".....OGGGGO.....",
  "......OGGO......",
  ".....OGGGGO.....",
  "....OGLLLLGO....",
  "...OGLWWLLLGO...",
  "..OGLLWLLLLLGO..",
  "..OGLLLLLLDDGO..",
  "..OGLLLLLDDDGO..",
  "...OGLLDDDDGO...",
  "....OGGGGGGO....",
  ".....OOOOOO.....",
  "................",
];

const POTION_16_F2: readonly string[] = [
  "......O.O.......",
  "......OOOO......",
  ".....OCCCCO.....",
  ".....OCCCCO.....",
  "......OOOO......",
  ".....OGGGGO.....",
  "......OGGO......",
  ".....OGGGGO.....",
  "....OGLWWLGO....",
  "...OGLLWLLLGO...",
  "..OGLLLLLLLLGO..",
  "..OGLLLLDDDDGO..",
  "...OGLLDDDDGO...",
  "....OGGGGGGO....",
  ".....OOOOOO.....",
  "................",
];

const SWORD_16: readonly string[] = [
  "............OOO.",
  "...........OWBO.",
  "..........OWWBO.",
  ".........OWWWBO.",
  "........OWWWBO..",
  ".......OWWWBO...",
  "......OWWWBO....",
  ".....OWWWBO.....",
  "..OO.OWWBO......",
  ".OYYOOWBO.......",
  "..OYYYYO........",
  "...OHYYO........",
  "..OHHO.O........",
  ".OHHO...........",
  ".OOO............",
  "................",
];

const SWORD_16_F2: readonly string[] = [
  "............OOO.",
  "...........OYYO.",
  "..........OWWBO.",
  ".........OWWWBO.",
  "........OWWWBO..",
  ".......OWWWBO...",
  "......OWWWBO....",
  ".....OWWWBO.....",
  "..OO.OWWBO......",
  ".OYYOOWBO.......",
  "..OYYYYO........",
  "...OHYYO........",
  "..OHHO.O........",
  ".OHHO...........",
  ".OOO............",
  "................",
];

const STARTER_MAPS: Record<SpriteStarterId, Record<string, string>> = {
  heart: {
    O: "#1d2b53",
    R: "#ff004d",
    P: "#7e2553",
    W: "#fff1e8",
  },
  potion: {
    O: "#1d2b53",
    C: "#ab5236",
    G: "#c2c3c7",
    L: "#29adff",
    D: "#008751",
    W: "#fff1e8",
  },
  sword: {
    O: "#1d2b53",
    W: "#fff1e8",
    B: "#29adff",
    Y: "#ffec27",
    H: "#ab5236",
  },
};

function decodeAsciiToFrame(
  rows: readonly string[],
  map: Record<string, string>,
  size: SpriteEditorGridSize,
): (string | null)[] {
  const out = new Array<string | null>(size * size).fill(null);
  const srcH = rows.length;
  const srcW = rows.reduce((acc, r) => Math.max(acc, r.length), 0);

  if (size === srcW && size === srcH) {
    for (let y = 0; y < size; y++) {
      const row = rows[y] ?? "";
      for (let x = 0; x < size; x++) {
        const ch = row[x] ?? ".";
        out[y * size + x] = map[ch] ?? null;
      }
    }
    return out;
  }

  if (size === 32 && srcW === 16 && srcH === 16) {
    for (let y = 0; y < 16; y++) {
      const row = rows[y] ?? "";
      for (let x = 0; x < 16; x++) {
        const color = map[row[x] ?? "."] ?? null;
        if (!color) continue;
        const bx = x * 2;
        const by = y * 2;
        out[by * 32 + bx] = color;
        out[by * 32 + bx + 1] = color;
        out[(by + 1) * 32 + bx] = color;
        out[(by + 1) * 32 + bx + 1] = color;
      }
    }
    return out;
  }

  // Nearest-neighbor fallback for 8×8 from 16×16 starters
  for (let y = 0; y < size; y++) {
    const sy = Math.min(srcH - 1, Math.floor((y / size) * srcH));
    const row = rows[sy] ?? "";
    for (let x = 0; x < size; x++) {
      const sx = Math.min(srcW - 1, Math.floor((x / size) * srcW));
      const ch = row[sx] ?? ".";
      out[y * size + x] = map[ch] ?? null;
    }
  }
  return out;
}

export function createStarterFrames(
  starter: SpriteStarterId,
  size: SpriteEditorGridSize,
): (string | null)[][] {
  const map = STARTER_MAPS[starter];
  if (starter === "heart") {
    const f1 = size === 8 ? decodeAsciiToFrame(HEART_8, map, 8) : decodeAsciiToFrame(HEART_16, map, size);
    const f2 = size === 8 ? [...f1.slice(8), ...new Array<string | null>(8).fill(null)] : decodeAsciiToFrame(HEART_16_F2, map, size);
    return [f1, f2];
  }
  if (starter === "potion") {
    return [
      decodeAsciiToFrame(POTION_16, map, size),
      decodeAsciiToFrame(POTION_16_F2, map, size),
    ];
  }
  return [
    decodeAsciiToFrame(SWORD_16, map, size),
    decodeAsciiToFrame(SWORD_16_F2, map, size),
  ];
}

/* -------------------------------------------------------------------------- */
/* Pure Pixel Algorithms & Export Helpers                                     */
/* -------------------------------------------------------------------------- */

/**
 * Breadth-first flood fill for a flat pixel buffer.
 * Returns a new pixel array (never mutates `pixels`).
 */
export function floodFillPixels(
  pixels: readonly (string | null)[],
  size: number,
  startX: number,
  startY: number,
  fillColor: string | null,
): (string | null)[] {
  if (startX < 0 || startY < 0 || startX >= size || startY >= size) {
    return [...pixels];
  }
  const idx = startY * size + startX;
  const target = pixels[idx] ?? null;
  if (target === fillColor) return [...pixels];

  const next = [...pixels];
  const queue: number[] = [idx];
  const visited = new Uint8Array(size * size);
  visited[idx] = 1;

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    next[cur] = fillColor;
    const cx = cur % size;
    const cy = Math.floor(cur / size);

    const neighbors: [number, number][] = [
      [cx - 1, cy],
      [cx + 1, cy],
      [cx, cy - 1],
      [cx, cy + 1],
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      const nIdx = ny * size + nx;
      if (visited[nIdx]) continue;
      if ((next[nIdx] ?? null) !== target) continue;
      visited[nIdx] = 1;
      queue.push(nIdx);
    }
  }

  return next;
}

/**
 * Builds a crisp run-length-encoded SVG string with `shape-rendering="crispEdges"`.
 */
export function buildSpriteSvg(
  pixels: readonly (string | null)[],
  size: number,
  displaySize = 128,
): string {
  const rects: string[] = [];
  for (let y = 0; y < size; y++) {
    let x = 0;
    while (x < size) {
      const color = pixels[y * size + x] ?? null;
      if (!color) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < size && (pixels[y * size + x + run] ?? null) === color) {
        run++;
      }
      rects.push(`  <rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
      x += run;
    }
  }
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${displaySize}" height="${displaySize}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">`,
    ...rects,
    `</svg>`,
  ].join("\n");
}

/**
 * Builds copy-pasteable Nibble UI `<PixelSprite>` JSX from one or more frames.
 */
export function buildPixelSpriteJsx(
  frames: readonly (readonly (string | null)[])[],
  size: number,
  fps = 6,
): string {
  const colorToSymbol = new Map<string, string>();
  const paletteEntries: string[] = [];

  for (const frame of frames) {
    for (const color of frame) {
      if (!color || colorToSymbol.has(color)) continue;
      const sym = SYMBOL_POOL[colorToSymbol.size];
      if (!sym) break;
      colorToSymbol.set(color, sym);
      paletteEntries.push(`    "${sym}": "${color}",`);
    }
  }

  const encodeFrame = (frame: readonly (string | null)[]): string[] => {
    const rows: string[] = [];
    for (let y = 0; y < size; y++) {
      let row = "";
      for (let x = 0; x < size; x++) {
        const c = frame[y * size + x] ?? null;
        row += c ? (colorToSymbol.get(c) ?? ".") : ".";
      }
      rows.push(row);
    }
    return rows;
  };

  const pixelSize = size === 8 ? 4 : size === 16 ? 3 : 2;
  const paletteBlock = `  palette={{\n${paletteEntries.join("\n")}\n  }}`;

  if (frames.length <= 1) {
    const rows = encodeFrame(frames[0] ?? []);
    const gridLines = rows.map((r) => `    "${r}",`).join("\n");
    return `<PixelSprite\n  pixelSize={${pixelSize}}\n  grid={[\n${gridLines}\n  ]}\n${paletteBlock}\n/>`;
  }

  const frameBlocks = frames.map((f) => {
    const rows = encodeFrame(f);
    return `    [\n${rows.map((r) => `      "${r}",`).join("\n")}\n    ],`;
  });

  return `<PixelSprite\n  pixelSize={${pixelSize}}\n  fps={${fps}}\n  frames={[\n${frameBlocks.join("\n")}\n  ]}\n${paletteBlock}\n/>`;
}

/**
 * Builds an Aseprite-compatible spritesheet JSON payload for all animation frames.
 */
export function buildAsepriteJson(
  frames: readonly (readonly (string | null)[])[],
  size: number,
  fps = 6,
  name = "nibble-sprite",
): string {
  const duration = Math.round(1000 / Math.max(1, fps));
  const frameMap: Record<string, unknown> = {};

  frames.forEach((_, i) => {
    frameMap[`${name} ${i}.aseprite`] = {
      frame: { x: i * size, y: 0, w: size, h: size },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: size, h: size },
      sourceSize: { w: size, h: size },
      duration,
    };
  });

  const payload = {
    frames: frameMap,
    meta: {
      app: "https://trungtien-org.github.io/nibble-ui/",
      version: "1.0",
      image: `${name}.png`,
      format: "RGBA8888",
      size: { w: size * Math.max(1, frames.length), h: size },
      scale: "1",
      frameTags: [
        {
          name: "default",
          from: 0,
          to: Math.max(0, frames.length - 1),
          direction: "forward",
        },
      ],
      layers: [{ name: "Layer 1", opacity: 255, blendMode: "normal" }],
    },
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Renders a frame to a crisp transparent PNG data URL (default 128×128).
 */
export function buildSpritePngDataUrl(
  pixels: readonly (string | null)[],
  size: number,
  exportSize = 128,
): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = exportSize;
  canvas.height = exportSize;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof ctx.fillRect !== "function") return null;

  ctx.clearRect(0, 0, exportSize, exportSize);
  ctx.imageSmoothingEnabled = false;
  const scale = exportSize / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const color = pixels[y * size + x];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.floor(x * scale),
        Math.floor(y * scale),
        Math.ceil((x + 1) * scale) - Math.floor(x * scale),
        Math.ceil((y + 1) * scale) - Math.floor(y * scale),
      );
    }
  }

  return typeof canvas.toDataURL === "function" ? canvas.toDataURL("image/png") : null;
}

function triggerDownload(href: string, filename: string): void {
  if (typeof document === "undefined") return;
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Crisp Inline 16x16 Pixel Icons                                             */
/* -------------------------------------------------------------------------- */

function ToolIcon({ kind }: { kind: SpriteEditorTool | "mirror" | "grid" | "undo" | "redo" | "clear" | "play" | "pause" }) {
  switch (kind) {
    case "pencil":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M11 2h3v3h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H3v-3h1v-1h1V9h1V8h1V7h1V6h1V5h1V4h1V2z" fill="currentColor" />
          <rect x="4" y="10" width="2" height="2" fill="var(--nb-surface)" />
        </svg>
      );
    case "eraser":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M7 2h5v2h2v3h-1v1h-1v1h-1v1h-1v1H9v1H8v1H3v-2H2V8h1V7h1V6h1V5h1V4h1V2z" fill="currentColor" />
          <rect x="4" y="10" width="4" height="2" fill="var(--nb-surface)" />
        </svg>
      );
    case "bucket":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M6 2h3v2h2v2h1v4h-1v1H9v1H5v-1H4v-1H3V6h1V4h2V2z" fill="currentColor" />
          <rect x="5" y="7" width="5" height="3" fill="var(--nb-surface)" />
          <rect x="13" y="9" width="2" height="5" fill="currentColor" />
        </svg>
      );
    case "eyedropper":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M10 2h3v1h1v3h-2v1h-1v1h-1v1H9v1H8v1H7v1H6v1H3v-1H2v-2h1V9h1V8h1V7h1V6h1V5h1V4h2V2z" fill="currentColor" />
          <rect x="4" y="10" width="2" height="2" fill="var(--nb-surface)" />
        </svg>
      );
    case "mirror":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="7" y="1" width="2" height="14" fill="currentColor" />
          <path d="M2 5h3v6H2V5zm1-1h2v1H3V4zm8 1h3v6h-3V5zm0-1h2v1h-2V4z" fill="currentColor" opacity="0.7" />
        </svg>
      );
    case "grid":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 2h12v12H2V2zm2 2v3h3V4H4zm5 0v3h3V4H9zM4 9v3h3V9H4zm5 0v3h3V9H9z" fill="currentColor" />
        </svg>
      );
    case "undo":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M6 3h2v2H6v1h6v2h2v5h-2V8H6v1h2v2H6V9H4V8H2V6h2V5h2V3z" fill="currentColor" />
        </svg>
      );
    case "redo":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M8 3h2v2h2v1h2v2h-2v1h-2v2H8V9h2V8H4v5H2V8h2V6h6V5H8V3z" fill="currentColor" />
        </svg>
      );
    case "clear":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 2h6v2h3v2h-1v8H3V6H2V4h3V2zm1 4v6h1V6H6zm3 0v6h1V6H9z" fill="currentColor" />
        </svg>
      );
    case "play":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 2h2v2h2v2h2v1h2v2h-2v1H8v2H6v2H4V2z" fill="currentColor" />
        </svg>
      );
    case "pause":
      return (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="3" width="3" height="10" fill="currentColor" />
          <rect x="9" y="3" width="3" height="10" fill="currentColor" />
        </svg>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Labels (EN / VI)                                                           */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Sprite Editor",
    subtitle: "Draw crisp pixel sprites, animate up to 4 frames & export anywhere.",
    gridSize: "Grid",
    starter: "Starter",
    starters: { heart: "Heart", potion: "Potion", sword: "Sword" },
    tools: {
      pencil: "Pencil",
      eraser: "Eraser",
      bucket: "Bucket",
      eyedropper: "Pick",
    },
    mirror: "Mirror X",
    grid: "Grid Lines",
    undo: "Undo",
    redo: "Redo",
    clear: "Clear",
    palette: "Palette",
    custom: "Custom",
    frames: "Animation Frames",
    addFrame: "+ Frame",
    dupFrame: "Duplicate",
    delFrame: "Delete",
    preview: "Live Preview",
    fps: "FPS",
    play: "Play",
    pause: "Pause",
    exportTitle: "Export",
    dlPng: "PNG 128px",
    copySvg: "Copy SVG",
    copyJsx: "Copy JSX",
    dlJson: "Aseprite JSON",
    copiedSvg: "Copied crisp SVG!",
    copiedJsx: "Copied <PixelSprite> JSX!",
    downloadedPng: "Downloaded 128×128 PNG!",
    downloadedJson: "Downloaded Aseprite JSON!",
    pixelsFilled: "Filled",
    cursor: "Pos",
  },
  vi: {
    title: "Trình Vẽ Sprite Pixel",
    subtitle: "Vẽ từng ô pixel, tạo hoạt ảnh tối đa 4 frame và xuất file 1-click.",
    gridSize: "Lưới",
    starter: "Mẫu",
    starters: { heart: "Tim", potion: "Bình phép", sword: "Kiếm" },
    tools: {
      pencil: "Bút",
      eraser: "Tẩy",
      bucket: "Đổ màu",
      eyedropper: "Hút màu",
    },
    mirror: "Gương X",
    grid: "Hiện lưới",
    undo: "Hoàn tác",
    redo: "Làm lại",
    clear: "Xóa trắng",
    palette: "Bảng màu",
    custom: "Tùy chỉnh",
    frames: "Khung hoạt ảnh",
    addFrame: "+ Frame",
    dupFrame: "Nhân bản",
    delFrame: "Xóa",
    preview: "Xem trước",
    fps: "FPS",
    play: "Phát",
    pause: "Dừng",
    exportTitle: "Xuất dữ liệu",
    dlPng: "PNG 128px",
    copySvg: "Copy SVG",
    copyJsx: "Copy JSX",
    dlJson: "Aseprite JSON",
    copiedSvg: "Đã sao chép SVG!",
    copiedJsx: "Đã sao chép <PixelSprite> JSX!",
    downloadedPng: "Đã tải PNG 128×128!",
    downloadedJson: "Đã tải Aseprite JSON!",
    pixelsFilled: "Đã tô",
    cursor: "Vị trí",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Mini Frame Preview SVG                                                     */
/* -------------------------------------------------------------------------- */

function SpriteSvgPreview({
  pixels,
  size,
  className,
}: {
  pixels: readonly (string | null)[];
  size: number;
  className?: string;
}) {
  const paths = React.useMemo(() => {
    const out: { x: number; y: number; w: number; color: string }[] = [];
    for (let y = 0; y < size; y++) {
      let x = 0;
      while (x < size) {
        const c = pixels[y * size + x];
        if (!c) {
          x++;
          continue;
        }
        let w = 1;
        while (x + w < size && pixels[y * size + x + w] === c) w++;
        out.push({ x, y, w, color: c });
        x += w;
      }
    }
    return out;
  }, [pixels, size]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("block h-full w-full", className)}
      aria-hidden="true"
    >
      {paths.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.color} />
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelSpriteEditor({
  defaultSize = 16,
  defaultStarter = "heart",
  defaultPalette = "pico8",
  locale = "en",
  className,
  onChange,
}: PixelSpriteEditorProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [size, setSize] = React.useState<SpriteEditorGridSize>(defaultSize);
  const [starter, setStarter] = React.useState<SpriteStarterId>(defaultStarter);
  const [frames, setFrames] = React.useState<(string | null)[][]>(() =>
    createStarterFrames(defaultStarter, defaultSize),
  );
  const [activeFrameIdx, setActiveFrameIdx] = React.useState(0);
  const [tool, setTool] = React.useState<SpriteEditorTool>("pencil");
  const [paletteId, setPaletteId] = React.useState<SpriteEditorPaletteId>(defaultPalette);
  const [color, setColor] = React.useState<string>("#ff004d");
  const [mirrorX, setMirrorX] = React.useState(false);
  const [showGrid, setShowGrid] = React.useState(true);
  const [fps, setFps] = React.useState(6);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [previewIdx, setPreviewIdx] = React.useState(0);
  const [undoStack, setUndoStack] = React.useState<(string | null)[][]>([]);
  const [redoStack, setRedoStack] = React.useState<(string | null)[][]>([]);
  const [hoverPos, setHoverPos] = React.useState<{ x: number; y: number } | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);
  const isDrawingRef = React.useRef(false);
  const strokeSnapshotPushedRef = React.useRef(false);
  const boardRef = React.useRef<HTMLDivElement | null>(null);

  const activePalette = React.useMemo(
    () => SPRITE_EDITOR_PALETTES.find((p) => p.id === paletteId) ?? SPRITE_EDITOR_PALETTES[0],
    [paletteId],
  );

  const safeFrameIdx = Math.min(activeFrameIdx, Math.max(0, frames.length - 1));
  const currentFrame = frames[safeFrameIdx] ?? new Array<string | null>(size * size).fill(null);

  const filledCount = React.useMemo(
    () => currentFrame.reduce((acc, px) => (px ? acc + 1 : acc), 0),
    [currentFrame],
  );

  // Animate live preview loop
  React.useEffect(() => {
    if (!isPlaying || frames.length <= 1) {
      setPreviewIdx(safeFrameIdx);
      return;
    }
    const ms = Math.max(80, Math.round(1000 / Math.max(1, fps)));
    const id = window.setInterval(() => {
      setPreviewIdx((prev) => (prev + 1) % frames.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [isPlaying, frames.length, fps, safeFrameIdx]);

  // Auto-clear status toast
  React.useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(null), 2200);
    return () => window.clearTimeout(id);
  }, [status]);

  const emitChange = React.useCallback(
    (nextFrames: (string | null)[][], nextSize: SpriteEditorGridSize) => {
      onChange?.(nextFrames, nextSize);
    },
    [onChange],
  );

  const pushHistory = React.useCallback((snapshot: (string | null)[]) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_HISTORY - 1)), snapshot]);
    setRedoStack([]);
  }, []);

  const updateActiveFrame = React.useCallback(
    (nextFrame: (string | null)[], recordUndo: boolean) => {
      setFrames((prev) => {
        const idx = Math.min(safeFrameIdx, prev.length - 1);
        if (recordUndo) {
          pushHistory([...prev[idx]]);
        }
        const copy = prev.map((f, i) => (i === idx ? nextFrame : f));
        emitChange(copy, size);
        return copy;
      });
    },
    [safeFrameIdx, pushHistory, emitChange, size],
  );

  const applyToolAt = React.useCallback(
    (x: number, y: number, isDrag = false) => {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      const idx = y * size + x;

      if (tool === "eyedropper") {
        const picked = currentFrame[idx];
        if (picked) {
          setColor(picked);
          setTool("pencil");
          playSound("blip");
        }
        return;
      }

      if (tool === "bucket") {
        let next = floodFillPixels(currentFrame, size, x, y, color);
        if (mirrorX) {
          next = floodFillPixels(next, size, size - 1 - x, y, color);
        }
        updateActiveFrame(next, true);
        playSound("click");
        return;
      }

      const paintValue = tool === "eraser" ? null : color;
      const mirrorIdx = y * size + (size - 1 - x);
      if (
        currentFrame[idx] === paintValue &&
        (!mirrorX || currentFrame[mirrorIdx] === paintValue)
      ) {
        return;
      }

      const next = [...currentFrame];
      next[idx] = paintValue;
      if (mirrorX) {
        next[mirrorIdx] = paintValue;
      }

      const shouldPush = !isDrag || !strokeSnapshotPushedRef.current;
      if (shouldPush) {
        strokeSnapshotPushedRef.current = true;
      }
      updateActiveFrame(next, shouldPush);
    },
    [size, tool, currentFrame, color, mirrorX, updateActiveFrame, playSound],
  );

  const pointerToCell = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * size);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * size);
    if (x < 0 || y < 0 || x >= size || y >= size) return null;
    return { x, y };
  };

  const handleSizeChange = (nextSize: SpriteEditorGridSize) => {
    if (nextSize === size) return;
    const nextFrames = createStarterFrames(starter, nextSize);
    setSize(nextSize);
    setFrames(nextFrames);
    setActiveFrameIdx(0);
    setPreviewIdx(0);
    setUndoStack([]);
    setRedoStack([]);
    emitChange(nextFrames, nextSize);
    playSound("toggle");
  };

  const handleStarterChange = (nextStarter: SpriteStarterId) => {
    const nextFrames = createStarterFrames(nextStarter, size);
    setStarter(nextStarter);
    setFrames(nextFrames);
    setActiveFrameIdx(0);
    setPreviewIdx(0);
    setUndoStack([]);
    setRedoStack([]);
    emitChange(nextFrames, size);
    playSound("open");
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevSnapshot = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, [...currentFrame]]);
    updateActiveFrame([...prevSnapshot], false);
    playSound("blip");
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextSnapshot = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, [...currentFrame]]);
    updateActiveFrame([...nextSnapshot], false);
    playSound("blip");
  };

  const handleClear = () => {
    updateActiveFrame(new Array<string | null>(size * size).fill(null), true);
    playSound("close");
  };

  const handleAddFrame = () => {
    if (frames.length >= MAX_FRAMES) return;
    const blank = new Array<string | null>(size * size).fill(null);
    const next = [...frames, blank];
    setFrames(next);
    setActiveFrameIdx(next.length - 1);
    emitChange(next, size);
    playSound("open");
  };

  const handleDuplicateFrame = () => {
    if (frames.length >= MAX_FRAMES) return;
    const clone = [...currentFrame];
    const next = [
      ...frames.slice(0, safeFrameIdx + 1),
      clone,
      ...frames.slice(safeFrameIdx + 1),
    ];
    setFrames(next);
    setActiveFrameIdx(safeFrameIdx + 1);
    emitChange(next, size);
    playSound("confirm");
  };

  const handleDeleteFrame = () => {
    if (frames.length <= 1) return;
    const next = frames.filter((_, i) => i !== safeFrameIdx);
    setFrames(next);
    setActiveFrameIdx(Math.max(0, safeFrameIdx - 1));
    setPreviewIdx(0);
    emitChange(next, size);
    playSound("close");
  };

  const handleDownloadPng = () => {
    const url = buildSpritePngDataUrl(currentFrame, size, 128);
    if (url) {
      triggerDownload(url, `nibble-sprite-${size}x${size}.png`);
    }
    setStatus(t.downloadedPng);
    playSound("success");
  };

  const handleCopySvg = async () => {
    const svg = buildSpriteSvg(currentFrame, size, 128);
    await copyTextSafe(svg);
    setStatus(t.copiedSvg);
    playSound("confirm");
  };

  const handleCopyJsx = async () => {
    const jsx = buildPixelSpriteJsx(frames, size, fps);
    await copyTextSafe(jsx);
    setStatus(t.copiedJsx);
    playSound("confirm");
  };

  const handleDownloadJson = () => {
    const json = buildAsepriteJson(frames, size, fps, `nibble-${starter}`);
    const dataUrl = `data:application/json;charset=utf-8,${encodeURIComponent(json)}`;
    triggerDownload(dataUrl, `nibble-${starter}-${size}x${size}.json`);
    setStatus(t.downloadedJson);
    playSound("success");
  };

  const previewFrame =
    frames[isPlaying && frames.length > 1 ? previewIdx % frames.length : safeFrameIdx] ??
    currentFrame;

  const checkerboardStyle: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(45deg, color-mix(in srgb, var(--nb-fg) 8%, transparent) 25%, transparent 25%), linear-gradient(-45deg, color-mix(in srgb, var(--nb-fg) 8%, transparent) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, color-mix(in srgb, var(--nb-fg) 8%, transparent) 75%), linear-gradient(-45deg, transparent 75%, color-mix(in srgb, var(--nb-fg) 8%, transparent) 75%)",
    backgroundSize: "16px 16px",
    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
  };

  return (
    <section
      data-slot="pixel-sprite-editor"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden p-3 sm:p-4 text-[var(--nb-fg)] bg-[var(--nb-surface)]",
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="nb-font-display text-base sm:text-lg font-bold leading-tight tracking-wide">
              {t.title}
            </h3>
            <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
              {size}×{size}
            </span>
            {status && (
              <span
                role="status"
                className="nb-font-mono border border-[var(--nb-success)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-success)]"
              >
                {status}
              </span>
            )}
          </div>
          <p className="nb-font-mono mt-0.5 text-[11px] text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        {/* Grid size + Starter switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1" role="group" aria-label={t.gridSize}>
            {([8, 16, 32] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleSizeChange(g)}
                aria-pressed={size === g}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  size === g
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                {g}×{g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1" role="group" aria-label={t.starter}>
            {(["heart", "potion", "sword"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleStarterChange(s)}
                aria-pressed={starter === s}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  starter === s
                    ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
                )}
              >
                {t.starters[s]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Left: Toolbar + Canvas + Frames */}
        <div className="flex min-w-0 flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(["pencil", "eraser", "bucket", "eyedropper"] as const).map((toolId) => (
              <button
                key={toolId}
                type="button"
                onClick={() => {
                  setTool(toolId);
                  playSound("blip");
                }}
                aria-pressed={tool === toolId}
                data-tool={toolId}
                className={cn(
                  "nb-interactive nb-font-mono inline-flex items-center gap-1.5 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  tool === toolId
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                <ToolIcon kind={toolId} />
                <span>{t.tools[toolId]}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setMirrorX((v) => !v);
                playSound("toggle");
              }}
              aria-pressed={mirrorX}
              className={cn(
                "nb-interactive nb-font-mono inline-flex items-center gap-1 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                mirrorX
                  ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              )}
            >
              <ToolIcon kind="mirror" />
              <span className="hidden sm:inline">{t.mirror}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              aria-pressed={showGrid}
              className={cn(
                "nb-interactive nb-font-mono inline-flex items-center gap-1 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                showGrid
                  ? "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-muted)]",
              )}
            >
              <ToolIcon kind="grid" />
              <span className="hidden sm:inline">{t.grid}</span>
            </button>

            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                aria-label={t.undo}
                title={t.undo}
                className="nb-interactive inline-flex items-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ToolIcon kind="undo" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                aria-label={t.redo}
                title={t.redo}
                className="nb-interactive inline-flex items-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ToolIcon kind="redo" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label={t.clear}
                title={t.clear}
                className="nb-interactive nb-font-mono inline-flex items-center gap-1 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-bold text-[var(--nb-danger)]"
              >
                <ToolIcon kind="clear" />
                <span className="hidden sm:inline">{t.clear}</span>
              </button>
            </div>
          </div>

          {/* Drawing Surface */}
          <div className="nb-inset relative flex w-full min-w-0 items-center justify-center p-2 sm:p-3 bg-[var(--nb-bg)]">
            <div
              ref={boardRef}
              role="grid"
              aria-label={`${t.title} ${size}x${size}`}
              data-slot="sprite-canvas"
              onPointerDown={(e) => {
                e.preventDefault();
                isDrawingRef.current = true;
                strokeSnapshotPushedRef.current = false;
                const cell = pointerToCell(e);
                if (cell) {
                  setHoverPos(cell);
                  applyToolAt(cell.x, cell.y, false);
                }
              }}
              onPointerMove={(e) => {
                const cell = pointerToCell(e);
                setHoverPos(cell);
                if (isDrawingRef.current && cell && (tool === "pencil" || tool === "eraser")) {
                  applyToolAt(cell.x, cell.y, true);
                }
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                strokeSnapshotPushedRef.current = false;
              }}
              onPointerLeave={() => {
                isDrawingRef.current = false;
                strokeSnapshotPushedRef.current = false;
                setHoverPos(null);
              }}
              className="relative aspect-square w-full max-w-[29rem] touch-none select-none border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] cursor-crosshair"
              style={checkerboardStyle}
            >
              <SpriteSvgPreview pixels={currentFrame} size={size} />

              {/* Crisp pixel grid overlay */}
              {showGrid && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage: `linear-gradient(to right, color-mix(in srgb, var(--nb-fg) 16%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--nb-fg) 16%, transparent) 1px, transparent 1px)`,
                    backgroundSize: `${100 / size}% ${100 / size}%`,
                  }}
                />
              )}

              {/* Mirror X axis guide */}
              {mirrorX && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[var(--nb-accent)] opacity-75"
                />
              )}

              {/* Hover pixel highlight */}
              {hoverPos && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute border border-[var(--nb-accent)]"
                  style={{
                    left: `${(hoverPos.x / size) * 100}%`,
                    top: `${(hoverPos.y / size) * 100}%`,
                    width: `${100 / size}%`,
                    height: `${100 / size}%`,
                  }}
                />
              )}
            </div>
          </div>

          {/* Meta status row */}
          <div className="nb-font-mono flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--nb-muted)]">
            <span>
              {t.pixelsFilled}: <strong className="text-[var(--nb-fg)]">{filledCount}</strong> / {size * size}
            </span>
            <span>
              {t.cursor}:{" "}
              <strong className="text-[var(--nb-fg)] tabular-nums">
                {hoverPos ? `${hoverPos.x}, ${hoverPos.y}` : "--, --"}
              </strong>
            </span>
          </div>

          {/* Animation Frame Strip */}
          <div className="nb-surface p-2.5 bg-[var(--nb-surface-alt)]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="nb-font-mono text-[11px] font-bold uppercase tracking-wider">
                {t.frames} ({frames.length}/{MAX_FRAMES})
              </span>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={handleAddFrame}
                  disabled={frames.length >= MAX_FRAMES}
                  className="nb-interactive nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[10px] font-bold disabled:opacity-40"
                >
                  {t.addFrame}
                </button>
                <button
                  type="button"
                  onClick={handleDuplicateFrame}
                  disabled={frames.length >= MAX_FRAMES}
                  className="nb-interactive nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[10px] font-bold disabled:opacity-40"
                >
                  {t.dupFrame}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteFrame}
                  disabled={frames.length <= 1}
                  className="nb-interactive nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--nb-danger)] disabled:opacity-40"
                >
                  {t.delFrame}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {frames.map((frame, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setActiveFrameIdx(i);
                    playSound("blip");
                  }}
                  aria-pressed={safeFrameIdx === i}
                  aria-label={`Frame ${i + 1}`}
                  className={cn(
                    "nb-interactive relative flex h-14 w-14 flex-col items-center justify-center border-[length:var(--nb-border-width)] border-solid p-1",
                    safeFrameIdx === i
                      ? "border-[var(--nb-accent)] bg-[var(--nb-surface)]"
                      : "border-[var(--nb-border)] bg-[var(--nb-bg)] opacity-80",
                  )}
                  style={checkerboardStyle}
                >
                  <SpriteSvgPreview pixels={frame} size={size} />
                  <span className="nb-font-mono absolute bottom-0 right-0 bg-[var(--nb-fg)] px-1 text-[9px] font-bold text-[var(--nb-surface)]">
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Preview + Palette + Export */}
        <div className="flex min-w-0 flex-col gap-3">
          {/* Live Animation Preview */}
          <div className="nb-surface p-3 bg-[var(--nb-surface-alt)]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="nb-font-mono text-[11px] font-bold uppercase tracking-wider">
                {t.preview}
              </span>
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                className="nb-interactive nb-font-mono inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-0.5 text-[10px] font-bold"
              >
                <ToolIcon kind={isPlaying ? "pause" : "play"} />
                <span>{isPlaying ? t.pause : t.play}</span>
              </button>
            </div>

            <div
              className="nb-inset mx-auto mb-2.5 flex h-28 w-28 items-center justify-center p-2"
              style={checkerboardStyle}
            >
              <SpriteSvgPreview pixels={previewFrame} size={size} />
            </div>

            <label className="nb-font-mono flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[var(--nb-muted)]">
                {t.fps}: <strong className="text-[var(--nb-fg)] tabular-nums">{fps}</strong>
              </span>
              <input
                type="range"
                min={4}
                max={12}
                step={1}
                value={fps}
                onChange={(e) => setFps(Number(e.target.value))}
                aria-label={t.fps}
                className="w-28 accent-[var(--nb-accent)]"
              />
            </label>
          </div>

          {/* Palette Picker */}
          <div className="nb-surface p-3 bg-[var(--nb-surface-alt)]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="nb-font-mono text-[11px] font-bold uppercase tracking-wider">
                {t.palette}
              </span>
              <span
                className="nb-font-mono inline-flex items-center gap-1.5 text-[10px] uppercase text-[var(--nb-muted)]"
              >
                <span
                  className="inline-block h-3 w-3 border border-[var(--nb-border)]"
                  style={{ backgroundColor: color }}
                />
                {color}
              </span>
            </div>

            <div className="mb-2 flex flex-wrap gap-1">
              {SPRITE_EDITOR_PALETTES.map((pal) => (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => {
                    setPaletteId(pal.id);
                    playSound("toggle");
                  }}
                  aria-pressed={paletteId === pal.id}
                  className={cn(
                    "nb-interactive nb-font-mono border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold",
                    paletteId === pal.id
                      ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
                      : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                  )}
                >
                  {pal.label[locale]}
                </button>
              ))}
            </div>

            <div className="mb-2 grid grid-cols-8 gap-1">
              {activePalette.colors.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => {
                    setColor(swatch);
                    if (tool === "eraser") setTool("pencil");
                    playSound("blip");
                  }}
                  aria-label={swatch}
                  aria-pressed={color.toLowerCase() === swatch.toLowerCase()}
                  className={cn(
                    "nb-interactive aspect-square w-full border-[length:var(--nb-border-width)] border-solid",
                    color.toLowerCase() === swatch.toLowerCase()
                      ? "border-[var(--nb-accent)] outline outline-2 outline-[var(--nb-accent)] -outline-offset-2 scale-105"
                      : "border-[var(--nb-border)]",
                  )}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>

            <label className="nb-font-mono flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[var(--nb-muted)]">{t.custom}</span>
              <input
                type="color"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  if (tool === "eraser") setTool("pencil");
                }}
                aria-label={t.custom}
                className="h-7 w-14 cursor-pointer border border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5"
              />
            </label>
          </div>

          {/* Export Actions */}
          <div className="nb-surface p-3 bg-[var(--nb-surface-alt)]">
            <span className="nb-font-mono mb-2 block text-[11px] font-bold uppercase tracking-wider">
              {t.exportTitle}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-2 py-1.5 text-[11px] font-bold text-[var(--nb-accent-fg)]"
              >
                {t.dlPng}
              </button>
              <button
                type="button"
                onClick={handleCopySvg}
                className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1.5 text-[11px] font-bold"
              >
                {t.copySvg}
              </button>
              <button
                type="button"
                onClick={handleCopyJsx}
                className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1.5 text-[11px] font-bold"
              >
                {t.copyJsx}
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1.5 text-[11px] font-bold"
              >
                {t.dlJson}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
