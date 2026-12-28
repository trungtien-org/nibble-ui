/**
 * @registry
 * name="pixel-tilemap-editor"
 * type="block"
 * title="Pixel Tilemap Editor"
 * description="2D pixel map painter with Wang 16-bitmask auto-tiling, top-down/platformer modes, random island generator, and PNG/JSON export."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { drawDitherBand } from "../lib/pixel-engine";
import { startViewportRafLoop } from "../lib/use-viewport-animation";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type TilemapTerrainId = "water" | "sand" | "grass" | "cliff" | "path";
export type TilemapViewMode = "topdown" | "sidescroller";
export type TilemapTool = "brush" | "fill" | "eraser";
export type TilemapLocale = "en" | "vi";

export interface TilemapTerrainMeta {
  id: TilemapTerrainId;
  elevation: number;
  swatch: string;
  accent: string;
  label: {
    topdown: { en: string; vi: string };
    sidescroller: { en: string; vi: string };
  };
}

export interface TilemapJsonPayload {
  version: 1;
  format: "nibble-tilemap-v1";
  viewMode: TilemapViewMode;
  width: number;
  height: number;
  tileSize: number;
  seed: number;
  legend: Record<TilemapTerrainId, number>;
  tiles: TilemapTerrainId[][];
  autoTileMasks: number[][];
}

export interface PixelTilemapEditorProps {
  /** Number of tile columns (default `16`). */
  width?: number;
  /** Number of tile rows (default `10`). */
  height?: number;
  /** Initial view mode (`topdown | sidescroller`, default `topdown`). */
  defaultViewMode?: TilemapViewMode;
  /** Initial deterministic generator seed (default `42`). */
  defaultSeed?: number;
  /** Initial grid overlay visibility (default `false`). */
  defaultShowGrid?: boolean;
  /** Enable subtle animated water shimmer & drifting clouds (default `true`). */
  animated?: boolean;
  /** UI language (`en | vi`, default `en`). */
  locale?: TilemapLocale;
  /** Optional className for the root container. */
  className?: string;
  /** Called whenever the tile grid changes. */
  onChange?: (grid: TilemapTerrainId[][], viewMode: TilemapViewMode) => void;
}

/* -------------------------------------------------------------------------- */
/* Constants & Metadata                                                       */
/* -------------------------------------------------------------------------- */

const TILE_PX = 16;
const MAX_UNDO_STEPS = 25;

const TERRAIN_NUMERIC_ID: Record<TilemapTerrainId, number> = {
  water: 0,
  sand: 1,
  grass: 2,
  cliff: 3,
  path: 4,
};

export const TILEMAP_TERRAINS: readonly TilemapTerrainMeta[] = [
  {
    id: "water",
    elevation: 0,
    swatch: "#267bb0",
    accent: "#a9ecff",
    label: {
      topdown: { en: "Water", vi: "Nước" },
      sidescroller: { en: "Sky", vi: "Trời" },
    },
  },
  {
    id: "sand",
    elevation: 1,
    swatch: "#e6c373",
    accent: "#fff0b8",
    label: {
      topdown: { en: "Sand", vi: "Cát" },
      sidescroller: { en: "Sandstone", vi: "Đá cát" },
    },
  },
  {
    id: "grass",
    elevation: 2,
    swatch: "#4ca64f",
    accent: "#86dc68",
    label: {
      topdown: { en: "Grass", vi: "Cỏ" },
      sidescroller: { en: "Turf", vi: "Thảm cỏ" },
    },
  },
  {
    id: "path",
    elevation: 2,
    swatch: "#b69c7e",
    accent: "#e1d0b8",
    label: {
      topdown: { en: "Path", vi: "Đường đá" },
      sidescroller: { en: "Bridge", vi: "Cầu gỗ" },
    },
  },
  {
    id: "cliff",
    elevation: 3,
    swatch: "#6b7080",
    accent: "#a7adc0",
    label: {
      topdown: { en: "Cliff", vi: "Vách đá" },
      sidescroller: { en: "Stone", vi: "Gạch đá" },
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Pure Auto-Tiling, Seeding, Flood Fill & JSON Export Helpers                */
/* -------------------------------------------------------------------------- */

function hash2d(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function createRng(seed: number): () => number {
  let state = (seed | 0) ^ 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const n00 = hash2d(xi, yi, seed);
  const n10 = hash2d(xi + 1, yi, seed);
  const n01 = hash2d(xi, yi + 1, seed);
  const n11 = hash2d(xi + 1, yi + 1, seed);
  const nx0 = n00 + (n10 - n00) * u;
  const nx1 = n01 + (n11 - n01) * u;
  return nx0 + (nx1 - nx0) * v;
}

function cloneGrid(grid: readonly (readonly TilemapTerrainId[])[]): TilemapTerrainId[][] {
  return grid.map((row) => [...row]);
}

function terrainsConnect(current: TilemapTerrainId, neighbor: TilemapTerrainId): boolean {
  if (current === "water") return neighbor === "water";
  if (current === "path") return neighbor === "path";
  if (current === "cliff") return neighbor === "cliff";
  if (current === "grass") {
    return neighbor === "grass" || neighbor === "path" || neighbor === "cliff";
  }
  // sand connects under grass, path, and cliff so beach transitions stay seamless
  return neighbor !== "water";
}

/**
 * Computes a 4-bit cardinal Wang auto-tile bitmask (`0..15`) for cell `(x, y)`.
 * Bit layout: North=`1`, East=`2`, South=`4`, West=`8`.
 */
export function computeAutoTileMask(
  grid: readonly (readonly TilemapTerrainId[])[],
  x: number,
  y: number,
  matchNeighbor?: (neighbor: TilemapTerrainId, current: TilemapTerrainId) => boolean,
): number {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  if (y < 0 || y >= height || x < 0 || x >= width) return 0;

  const current = grid[y][x];
  const connects = (nx: number, ny: number): boolean => {
    if (ny < 0 || ny >= height || nx < 0 || nx >= width) {
      return current === "water";
    }
    const neighbor = grid[ny][nx];
    return matchNeighbor ? matchNeighbor(neighbor, current) : terrainsConnect(current, neighbor);
  };

  let mask = 0;
  if (connects(x, y - 1)) mask |= 1; // North
  if (connects(x + 1, y)) mask |= 2; // East
  if (connects(x, y + 1)) mask |= 4; // South
  if (connects(x - 1, y)) mask |= 8; // West
  return mask;
}

/**
 * Deterministically generates a charming top-down pixel island or a multi-tier sidescroller level.
 */
export function generatePixelIslandMap(
  width = 16,
  height = 10,
  seed = 42,
  viewMode: TilemapViewMode = "topdown",
): TilemapTerrainId[][] {
  const w = Math.max(4, Math.floor(width));
  const h = Math.max(4, Math.floor(height));
  const rng = createRng(seed);
  const grid: TilemapTerrainId[][] = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => "water" as TilemapTerrainId),
  );

  if (viewMode === "sidescroller") {
    const gapStart = Math.min(w - 4, Math.max(3, Math.floor(w * (0.36 + rng() * 0.16))));
    const gapWidth = w >= 12 ? 3 : 2;
    const gapEnd = Math.min(w - 2, gapStart + gapWidth);
    const groundBase = Math.max(3, h - 3);

    for (let x = 0; x < w; x++) {
      const hill = Math.round(
        (smoothNoise(x * 0.28, 1.5, seed) - 0.5) * 1.8,
      );
      const surfaceY = Math.max(Math.floor(h * 0.48), Math.min(h - 2, groundBase + hill));
      const inGap = x >= gapStart && x < gapEnd;

      if (inGap) {
        // Wooden bridge across the canyon
        const bridgeY = Math.max(2, Math.min(h - 2, groundBase));
        grid[bridgeY][x] = "path";
        continue;
      }

      for (let y = surfaceY; y < h; y++) {
        if (y === surfaceY) {
          grid[y][x] = "grass";
        } else if (y === surfaceY + 1) {
          grid[y][x] = "sand";
        } else {
          grid[y][x] = "cliff";
        }
      }
    }

    // Floating turf island in the sky
    const platW = Math.max(3, Math.min(5, Math.floor(w * 0.3)));
    const platX = Math.max(1, Math.min(w - platW - 1, Math.floor(rng() * (w - platW - 2)) + 1));
    const platY = Math.max(2, Math.min(groundBase - 3, 3));
    for (let px = platX; px < platX + platW; px++) {
      grid[platY][px] = "grass";
    }

    // Stone outcrop / pillar on the right
    const pillarX = Math.max(gapEnd + 1, Math.min(w - 2, w - 3));
    if (pillarX > gapEnd && pillarX < w - 1) {
      for (let py = Math.max(2, groundBase - 2); py < h; py++) {
        grid[py][pillarX] = "cliff";
        if (pillarX + 1 < w && py >= groundBase - 1) {
          grid[py][pillarX + 1] = "cliff";
        }
      }
    }

    return grid;
  }

  // Top-down island generation
  const cx = (w - 1) / 2 + (rng() - 0.5) * 1.4;
  const cy = (h - 1) / 2 + (rng() - 0.5) * 0.9;
  const rx = Math.max(2, w * 0.39);
  const ry = Math.max(2, h * 0.39);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const n1 = smoothNoise(x * 0.34, y * 0.34, seed);
      const n2 = smoothNoise(x * 0.72, y * 0.72, seed + 17);
      const elevation = 1.08 - dist + (n1 - 0.5) * 0.42 + (n2 - 0.5) * 0.16;

      // Keep crisp ocean rim on outer rows/cols for larger maps
      const borderPenalty =
        w >= 8 && h >= 6 && (x === 0 || x === w - 1 || y === 0 || y === h - 1)
          ? 0.48
          : 0;
      const finalElev = elevation - borderPenalty;

      if (finalElev > 0.78) {
        grid[y][x] = "cliff";
      } else if (finalElev > 0.34) {
        grid[y][x] = "grass";
      } else if (finalElev > 0.18) {
        grid[y][x] = "sand";
      } else {
        grid[y][x] = "water";
      }
    }
  }

  // Guarantee at least one cliff peak & one path winding from south shore into the interior
  const centerX = Math.max(1, Math.min(w - 2, Math.round(cx)));
  const centerY = Math.max(1, Math.min(h - 2, Math.round(cy)));
  const cliffY = Math.max(1, centerY - 1);
  if (h >= 6 && w >= 8) {
    grid[cliffY][centerX] = "cliff";
    if (centerX + 1 < w - 1 && grid[cliffY][centerX + 1] !== "water") {
      grid[cliffY][centerX + 1] = "cliff";
    }
  }

  // Carve a quaint winding stone path from southern grass/sand toward the peak
  let pathX = Math.max(1, Math.min(w - 2, centerX + (rng() > 0.5 ? -1 : 1)));
  for (let y = Math.min(h - 2, centerY + 2); y >= cliffY + 1; y--) {
    if (grid[y][pathX] === "grass" || grid[y][pathX] === "sand") {
      grid[y][pathX] = "path";
    }
    if (y === centerY + 1 && pathX !== centerX) {
      pathX = centerX;
      if (grid[y][pathX] === "grass" || grid[y][pathX] === "sand") {
        grid[y][pathX] = "path";
      }
    }
  }

  // Ensure the island always contains water, sand, grass, and path on standard sizes
  if (w >= 8 && h >= 6) {
    grid[0][0] = "water";
    if (grid[centerY][centerX] === "water") {
      grid[centerY][centerX] = "grass";
    }
  }

  return grid;
}

/**
 * Flood-fills contiguous matching tiles starting at `(startX, startY)` using iterative BFS.
 */
function floodFillGrid(
  grid: readonly (readonly TilemapTerrainId[])[],
  startX: number,
  startY: number,
  nextTerrain: TilemapTerrainId,
): TilemapTerrainId[][] | null {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  if (startY < 0 || startY >= height || startX < 0 || startX >= width) return null;

  const target = grid[startY][startX];
  if (target === nextTerrain) return null;

  const next = cloneGrid(grid);
  const queue: [number, number][] = [[startX, startY]];
  const visited = new Uint8Array(width * height);
  visited[startY * width + startX] = 1;

  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    next[cy][cx] = nextTerrain;

    const neighbors: [number, number][] = [
      [cx, cy - 1],
      [cx + 1, cy],
      [cx, cy + 1],
      [cx - 1, cy],
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const idx = ny * width + nx;
      if (visited[idx]) continue;
      if (next[ny][nx] !== target) continue;
      visited[idx] = 1;
      queue.push([nx, ny]);
    }
  }

  return next;
}

/**
 * Serializes the tilemap grid and its Wang 4-bit auto-tile bitmasks into an exportable JSON object.
 */
export function buildTilemapJson(
  grid: readonly (readonly TilemapTerrainId[])[],
  viewMode: TilemapViewMode = "topdown",
  seed = 0,
): TilemapJsonPayload {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  const autoTileMasks = grid.map((row, y) =>
    row.map((_, x) => computeAutoTileMask(grid, x, y)),
  );

  return {
    version: 1,
    format: "nibble-tilemap-v1",
    viewMode,
    width,
    height,
    tileSize: TILE_PX,
    seed,
    legend: { ...TERRAIN_NUMERIC_ID },
    tiles: cloneGrid(grid),
    autoTileMasks,
  };
}

/* -------------------------------------------------------------------------- */
/* Crisp 16×16 Procedural Tile Renderer (Top-Down + Sidescroller)             */
/* -------------------------------------------------------------------------- */

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawTopdownTile(
  ctx: CanvasRenderingContext2D,
  grid: readonly (readonly TilemapTerrainId[])[],
  tx: number,
  ty: number,
  seed: number,
  phase: number,
) {
  const terrain = grid[ty][tx];
  const mask = computeAutoTileMask(grid, tx, ty);
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  const h = hash2d(tx, ty, seed);

  const openN = (mask & 1) === 0;
  const openE = (mask & 2) === 0;
  const openS = (mask & 4) === 0;
  const openW = (mask & 8) === 0;

  if (terrain === "water") {
    px(ctx, ox, oy, 16, 16, "#1f6a99");
    // Bayer 4x4 subtle depth variation
    if (mask === 15) {
      drawDitherBand(ctx, ox, oy, 16, 16, "#1b5e8a", "#267bb0", 0.35 + h * 0.2);
    } else {
      drawDitherBand(ctx, ox, oy, 16, 16, "#267bb0", "#3a9fd1", 0.45);
    }

    // Animated sparkle / ripple ticks
    const tickShift = phase % 4;
    px(ctx, ox + ((3 + tickShift + Math.floor(h * 8)) % 12), oy + 4, 3, 1, "#82d4f0");
    px(ctx, ox + ((9 + (4 - tickShift) + Math.floor(h * 6)) % 12), oy + 11, 2, 1, "#5fb9e3");
    if (h > 0.72) {
      px(ctx, ox + 7, oy + 7, 1, 1, "#d9f7ff");
    }

    // Crisp foamy shoreline where water meets land
    const foamColor = phase % 2 === 0 ? "#dcf7ff" : "#b8eeff";
    if (openN) {
      px(ctx, ox, oy, 16, 2, "#6cc8eb");
      px(ctx, ox + (phase % 2), oy, 5, 1, foamColor);
      px(ctx, ox + 9, oy, 4, 1, foamColor);
    }
    if (openS) {
      px(ctx, ox, oy + 14, 16, 2, "#6cc8eb");
      px(ctx, ox + 2, oy + 15, 5, 1, foamColor);
      px(ctx, ox + 10, oy + 15, 4, 1, foamColor);
    }
    if (openW) {
      px(ctx, ox, oy, 2, 16, "#6cc8eb");
      px(ctx, ox, oy + 3, 1, 4, foamColor);
      px(ctx, ox, oy + 10, 1, 4, foamColor);
    }
    if (openE) {
      px(ctx, ox + 14, oy, 2, 16, "#6cc8eb");
      px(ctx, ox + 15, oy + 2, 1, 5, foamColor);
      px(ctx, ox + 15, oy + 9, 1, 4, foamColor);
    }
    return;
  }

  if (terrain === "sand") {
    px(ctx, ox, oy, 16, 16, "#e6c373");
    drawDitherBand(ctx, ox, oy, 16, 16, "#e6c373", "#f2d68d", 0.25 + h * 0.25);

    // Warm grain & shell specks
    px(ctx, ox + 3, oy + 5, 1, 1, "#c49849");
    px(ctx, ox + 11, oy + 3, 2, 1, "#c49849");
    px(ctx, ox + 8, oy + 11, 1, 1, "#fff0bd");
    if (h > 0.65) {
      px(ctx, ox + 12, oy + 10, 2, 2, "#d8a85c");
      px(ctx, ox + 12, oy + 10, 1, 1, "#fff0bd");
    }

    // Wet shoreline bevel on water-facing edges
    if (openN) {
      px(ctx, ox, oy, 16, 1, "#9a7335");
      px(ctx, ox, oy + 1, 16, 2, "#cda455");
    }
    if (openS) {
      px(ctx, ox, oy + 14, 16, 1, "#b88d42");
      px(ctx, ox, oy + 15, 16, 1, "#825f2c");
    }
    if (openW) {
      px(ctx, ox, oy, 1, 16, "#9a7335");
      px(ctx, ox + 1, oy, 1, 16, "#cda455");
    }
    if (openE) {
      px(ctx, ox + 15, oy, 1, 16, "#825f2c");
      px(ctx, ox + 14, oy, 1, 16, "#b88d42");
    }
    return;
  }

  if (terrain === "grass") {
    px(ctx, ox, oy, 16, 16, "#4ca64f");
    drawDitherBand(ctx, ox, oy, 16, 16, "#449749", "#5bb856", 0.35 + h * 0.25);

    // Pixel grass tufts
    px(ctx, ox + 3, oy + 6, 1, 2, "#2f7438");
    px(ctx, ox + 4, oy + 5, 1, 2, "#8be06c");
    px(ctx, ox + 10, oy + 10, 1, 2, "#2f7438");
    px(ctx, ox + 11, oy + 9, 1, 2, "#7bd462");

    // Occasional charming wildflowers
    if (h > 0.78) {
      px(ctx, ox + 6, oy + 4, 2, 2, "#fff5a8");
      px(ctx, ox + 6, oy + 4, 1, 1, "#ff7b9c");
    } else if (h < 0.18) {
      px(ctx, ox + 12, oy + 3, 2, 2, "#e8fbff");
      px(ctx, ox + 12, oy + 4, 1, 1, "#ffd24a");
    }

    // Wang auto-tile rounded bevel edges
    if (openN) {
      px(ctx, ox, oy, 16, 1, "#255e2e");
      px(ctx, ox, oy + 1, 16, 1, "#94e874");
    }
    if (openS) {
      px(ctx, ox, oy + 13, 16, 2, "#357f3d");
      px(ctx, ox, oy + 15, 16, 1, "#1e4b25");
    }
    if (openW) {
      px(ctx, ox, oy, 1, 16, "#255e2e");
      px(ctx, ox + 1, oy, 1, 16, "#7bd462");
    }
    if (openE) {
      px(ctx, ox + 15, oy, 1, 16, "#1e4b25");
      px(ctx, ox + 14, oy, 1, 16, "#357f3d");
    }

    // Crisp outer corners
    if (openN && openW) px(ctx, ox, oy, 2, 2, "#d8b468");
    if (openN && openE) px(ctx, ox + 14, oy, 2, 2, "#d8b468");
    if (openS && openW) px(ctx, ox, oy + 14, 2, 2, "#c8a359");
    if (openS && openE) px(ctx, ox + 14, oy + 14, 2, 2, "#c8a359");
    return;
  }

  if (terrain === "path") {
    // Lush grass verge underneath the cobblestone path
    px(ctx, ox, oy, 16, 16, "#4ca64f");
    px(ctx, ox + 2, oy + 4, 1, 1, "#2f7438");
    px(ctx, ox + 13, oy + 12, 1, 1, "#86dc68");

    const top = openN ? 2 : 0;
    const bottom = openS ? 14 : 16;
    const left = openW ? 2 : 0;
    const right = openE ? 14 : 16;

    // Mortar base
    px(ctx, ox + left, oy + top, right - left, bottom - top, "#6f5944");

    // Cobble pavers
    const innerL = left + (openW ? 1 : 0);
    const innerT = top + (openN ? 1 : 0);
    const innerR = right - (openE ? 1 : 0);
    const innerB = bottom - (openS ? 1 : 0);

    px(ctx, ox + innerL, oy + innerT, innerR - innerL, innerB - innerT, "#b89f82");

    // Flagstone pattern
    px(ctx, ox + 2, oy + 2, 5, 4, "#ccb599");
    px(ctx, ox + 2, oy + 2, 5, 1, "#e6d6bf");
    px(ctx, ox + 9, oy + 2, 5, 5, "#c1a78a");
    px(ctx, ox + 9, oy + 2, 5, 1, "#e0cfb7");
    px(ctx, ox + 2, oy + 8, 6, 5, "#c4ab8d");
    px(ctx, ox + 2, oy + 8, 6, 1, "#e2d2bb");
    px(ctx, ox + 10, oy + 9, 4, 4, "#d0ba9e");
    px(ctx, ox + 10, oy + 9, 4, 1, "#ebdcc7");

    // Keep clean grass edges on unconnected sides
    if (openN) px(ctx, ox, oy, 16, 2, "#4ca64f");
    if (openS) px(ctx, ox, oy + 14, 16, 2, "#3f8e46");
    if (openW) px(ctx, ox, oy, 2, 16, "#4ca64f");
    if (openE) px(ctx, ox + 14, oy, 2, 16, "#3f8e46");
    // Re-add dark stone curb
    if (openN) px(ctx, ox + left, oy + 2, right - left, 1, "#554230");
    if (openS) px(ctx, ox + left, oy + 13, right - left, 1, "#554230");
    if (openW) px(ctx, ox + 2, oy + top, 1, bottom - top, "#554230");
    if (openE) px(ctx, ox + 13, oy + top, 1, bottom - top, "#554230");
    return;
  }

  // Cliff (elevated stone plateau with stepped south rock face)
  px(ctx, ox, oy, 16, 16, "#7a7f91");
  drawDitherBand(ctx, ox, oy, 16, 16, "#73788a", "#8d93a6", 0.35 + h * 0.2);

  // Subtle surface cracks
  px(ctx, ox + 4, oy + 4, 3, 1, "#a7adc0");
  px(ctx, ox + 9, oy + 6, 2, 1, "#525666");
  if (h > 0.6) {
    px(ctx, ox + 3, oy + 8, 2, 2, "#9ca2b5");
  }

  if (openN) {
    px(ctx, ox, oy, 16, 1, "#2f313e");
    px(ctx, ox, oy + 1, 16, 2, "#b8bed0");
  }
  if (openW) {
    px(ctx, ox, oy, 1, 16, "#2f313e");
    px(ctx, ox + 1, oy, 1, 16, "#9fa5b8");
  }
  if (openE) {
    px(ctx, ox + 15, oy, 1, 16, "#22242e");
    px(ctx, ox + 14, oy, 1, 16, "#55596a");
  }
  if (openS) {
    // Stepped vertical cliff wall face on South edge
    px(ctx, ox, oy + 9, 16, 1, "#b4bacd");
    px(ctx, ox, oy + 10, 16, 5, "#464a59");
    px(ctx, ox + 2, oy + 10, 2, 5, "#5d6274");
    px(ctx, ox + 8, oy + 10, 3, 4, "#5d6274");
    px(ctx, ox + 13, oy + 10, 1, 5, "#333642");
    px(ctx, ox, oy + 15, 16, 1, "#21232d");
  }
}

function drawSidescrollerTile(
  ctx: CanvasRenderingContext2D,
  grid: readonly (readonly TilemapTerrainId[])[],
  tx: number,
  ty: number,
  height: number,
  seed: number,
  phase: number,
) {
  const terrain = grid[ty][tx];
  const mask = computeAutoTileMask(grid, tx, ty);
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  const h = hash2d(tx, ty, seed);

  const openN = (mask & 1) === 0;
  const openE = (mask & 2) === 0;
  const openS = (mask & 4) === 0;
  const openW = (mask & 8) === 0;

  if (terrain === "water") {
    // Open sky gradient with Bayer 4x4 dithering
    const ratio = ty / Math.max(1, height - 1);
    const skyTop = ratio < 0.3 ? "#4c8fd1" : ratio < 0.6 ? "#6eb0e3" : "#99cef0";
    const skyBot = ratio < 0.3 ? "#6eb0e3" : ratio < 0.6 ? "#99cef0" : "#ccebfb";
    drawDitherBand(ctx, ox, oy, 16, 16, skyTop, skyBot, (ratio * 1.4) % 1);

    // Gentle drifting pixel clouds near upper sky
    if (ty <= 2) {
      const cloudRow = (tx + Math.floor(phase / 2)) % 5 === 1;
      if (cloudRow) {
        px(ctx, ox + 2, oy + 6, 12, 5, "#e6f6ff");
        px(ctx, ox + 4, oy + 4, 8, 3, "#ffffff");
        px(ctx, ox + 3, oy + 10, 10, 1, "#bddff5");
      }
    }
    return;
  }

  if (terrain === "grass") {
    // Platformer turf block with lush overhanging cap
    px(ctx, ox, oy, 16, 16, "#7b4e2f");
    drawDitherBand(ctx, ox, oy + 4, 16, 12, "#6d4428", "#8d5c38", 0.35 + h * 0.2);

    // Soil pebbles
    px(ctx, ox + 3, oy + 9, 2, 2, "#54321d");
    px(ctx, ox + 10, oy + 12, 2, 1, "#a6744c");
    px(ctx, ox + 12, oy + 7, 1, 2, "#54321d");

    if (openN) {
      px(ctx, ox, oy, 16, 1, "#204f26");
      px(ctx, ox, oy + 1, 16, 2, "#7bd862");
      px(ctx, ox, oy + 3, 16, 2, "#469e48");
      // Overhanging turf blades
      px(ctx, ox + 1, oy + 5, 2, 2, "#39823c");
      px(ctx, ox + 6, oy + 5, 3, 1, "#469e48");
      px(ctx, ox + 11, oy + 5, 2, 2, "#39823c");
    }
    if (openW) px(ctx, ox, oy, 1, 16, "#3b2313");
    if (openE) px(ctx, ox + 15, oy, 1, 16, "#2c1a0e");
    if (openS) {
      px(ctx, ox, oy + 14, 16, 1, "#4d2f1b");
      px(ctx, ox, oy + 15, 16, 1, "#24150c");
    }
    return;
  }

  if (terrain === "sand") {
    // Layered sandstone strata
    px(ctx, ox, oy, 16, 16, "#d9b066");
    px(ctx, ox, oy + 4, 16, 2, "#c6974b");
    px(ctx, ox, oy + 10, 16, 2, "#c6974b");
    px(ctx, ox + 3, oy + 2, 3, 1, "#f2d68d");
    px(ctx, ox + 9, oy + 7, 4, 1, "#f2d68d");
    px(ctx, ox + 2, oy + 13, 3, 1, "#a67733");
    if (openN) px(ctx, ox, oy, 16, 2, "#fff0bd");
    if (openW) px(ctx, ox, oy, 1, 16, "#8d6329");
    if (openE) px(ctx, ox + 15, oy, 1, 16, "#69481d");
    if (openS) px(ctx, ox, oy + 15, 16, 1, "#4f3414");
    return;
  }

  if (terrain === "path") {
    // Wooden plank bridge with sky behind it
    drawSidescrollerTile(ctx, grid.map((r) => r.map(() => "water" as TilemapTerrainId)), tx, ty, height, seed, phase);
    // Support ropes & posts on edges
    if (openW) px(ctx, ox + 1, oy + 1, 2, 12, "#59371e");
    if (openE) px(ctx, ox + 13, oy + 1, 2, 12, "#59371e");
    px(ctx, ox, oy + 3, 16, 1, "#c49c66"); // rope handrail
    px(ctx, ox + 7, oy + 3, 2, 4, "#8a623c");
    // Timber deck planks
    px(ctx, ox, oy + 6, 16, 4, "#8e5b34");
    px(ctx, ox, oy + 6, 16, 1, "#c9925c");
    px(ctx, ox + 3, oy + 6, 1, 4, "#54321a");
    px(ctx, ox + 8, oy + 6, 1, 4, "#54321a");
    px(ctx, ox + 13, oy + 6, 1, 4, "#54321a");
    px(ctx, ox, oy + 10, 16, 1, "#3b2313");
    return;
  }

  // Stone dungeon brick
  px(ctx, ox, oy, 16, 16, "#5d6272");
  // Staggered brick rows
  px(ctx, ox, oy, 16, 1, "#30333f");
  px(ctx, ox, oy + 7, 16, 1, "#30333f");
  px(ctx, ox, oy + 15, 16, 1, "#262832");
  px(ctx, ox + 7, oy, 1, 8, "#30333f");
  px(ctx, ox + 15, oy, 1, 8, "#30333f");
  px(ctx, ox + 3, oy + 8, 1, 8, "#30333f");
  px(ctx, ox + 11, oy + 8, 1, 8, "#30333f");
  // Top highlights on bricks
  px(ctx, ox + 1, oy + 1, 6, 1, "#8d93a8");
  px(ctx, ox + 9, oy + 1, 6, 1, "#8d93a8");
  px(ctx, ox + 5, oy + 8, 6, 1, "#8d93a8");
  px(ctx, ox + 13, oy + 8, 2, 1, "#8d93a8");
  if (openN) px(ctx, ox, oy, 16, 2, "#b5bccf");
  if (openW) px(ctx, ox, oy, 1, 16, "#868da3");
  if (openE) px(ctx, ox + 15, oy, 1, 16, "#252732");
  if (openS) px(ctx, ox, oy + 14, 16, 2, "#1f212a");
}

function renderTilemapCanvas(
  canvas: HTMLCanvasElement,
  grid: readonly (readonly TilemapTerrainId[])[],
  viewMode: TilemapViewMode,
  seed: number,
  phase: number,
  showGrid: boolean,
  hoverCell: { x: number; y: number } | null,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (viewMode === "sidescroller") {
        drawSidescrollerTile(ctx, grid, x, y, height, seed, phase);
      } else {
        drawTopdownTile(ctx, grid, x, y, seed, phase);
      }
    }
  }

  if (showGrid) {
    ctx.fillStyle = "rgba(15, 20, 30, 0.28)";
    for (let x = 1; x < width; x++) {
      ctx.fillRect(x * TILE_PX, 0, 1, height * TILE_PX);
    }
    for (let y = 1; y < height; y++) {
      ctx.fillRect(0, y * TILE_PX, width * TILE_PX, 1);
    }
  }

  if (
    hoverCell &&
    hoverCell.x >= 0 &&
    hoverCell.x < width &&
    hoverCell.y >= 0 &&
    hoverCell.y < height
  ) {
    const hx = hoverCell.x * TILE_PX;
    const hy = hoverCell.y * TILE_PX;
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.fillRect(hx, hy, 5, 1);
    ctx.fillRect(hx, hy, 1, 5);
    ctx.fillRect(hx + 11, hy, 5, 1);
    ctx.fillRect(hx + 15, hy, 1, 5);
    ctx.fillRect(hx, hy + 15, 5, 1);
    ctx.fillRect(hx, hy + 11, 1, 5);
    ctx.fillRect(hx + 11, hy + 15, 5, 1);
    ctx.fillRect(hx + 15, hy + 11, 1, 5);
  }
}

/* -------------------------------------------------------------------------- */
/* Clipboard & PNG Download Helpers                                           */
/* -------------------------------------------------------------------------- */

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore clipboard errors in restricted contexts
  }
  return false;
}

function downloadPngFromCanvas(canvas: HTMLCanvasElement | null, filename: string): boolean {
  if (!canvas || typeof document === "undefined") return false;
  try {
    const dataUrl = canvas.toDataURL("image/png");
    if (!dataUrl || !dataUrl.startsWith("data:image/png")) return false;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy (EN / VI)                                                   */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Tilemap Editor",
    subtitle: "Wang 16-bitmask auto-tiling map painter with top-down & platformer modes.",
    modeLabel: "View Mode",
    topdown: "Top-Down",
    sidescroller: "Sidescroller",
    toolLabel: "Tool",
    tools: { brush: "Brush", fill: "Fill", eraser: "Eraser" },
    terrainLabel: "Terrain",
    undo: "Undo",
    generate: "Generate Island",
    grid: "Grid",
    copyJson: "Copy JSON",
    downloadPng: "Download PNG",
    copiedJson: "Copied tilemap JSON!",
    downloadedPng: "Downloaded PNG map!",
    generated: (seed: number) => `Generated seed #${seed}`,
    undone: "Undid last stroke",
    maskReadout: "Wang Mask",
    cursorIdle: "Hover or drag to paint",
    seedLabel: "Seed",
    tilesLabel: "Tiles",
    ariaCanvas: "Interactive pixel tilemap editor canvas",
  },
  vi: {
    title: "Trình Vẽ Bản Đồ Pixel",
    subtitle: "Vẽ bản đồ tự động nối gạch Wang 16 trạng thái, hỗ trợ góc nhìn từ trên & đi cảnh.",
    modeLabel: "Góc nhìn",
    topdown: "Từ trên",
    sidescroller: "Đi cảnh",
    toolLabel: "Công cụ",
    tools: { brush: "Cọ vẽ", fill: "Đổ màu", eraser: "Tẩy" },
    terrainLabel: "Địa hình",
    undo: "Hoàn tác",
    generate: "Tạo đảo ngẫu nhiên",
    grid: "Lưới",
    copyJson: "Copy JSON",
    downloadPng: "Tải PNG",
    copiedJson: "Đã chép JSON bản đồ!",
    downloadedPng: "Đã tải ảnh PNG!",
    generated: (seed: number) => `Đã tạo seed #${seed}`,
    undone: "Đã hoàn tác nét vẽ",
    maskReadout: "Mask Wang",
    cursorIdle: "Rê hoặc kéo để vẽ",
    seedLabel: "Seed",
    tilesLabel: "Ô gạch",
    ariaCanvas: "Khung vẽ bản đồ pixel tương tác",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function PixelTilemapEditor({
  width = 16,
  height = 10,
  defaultViewMode = "topdown",
  defaultSeed = 42,
  defaultShowGrid = false,
  animated = true,
  locale = "en",
  className,
  onChange,
}: PixelTilemapEditorProps) {
  const safeWidth = Math.max(4, Math.floor(width));
  const safeHeight = Math.max(4, Math.floor(height));
  const copy = COPY[locale];
  const { playSound } = usePixelSound();

  const [viewMode, setViewMode] = React.useState<TilemapViewMode>(defaultViewMode);
  const [seed, setSeed] = React.useState<number>(defaultSeed);
  const [grid, setGrid] = React.useState<TilemapTerrainId[][]>(() =>
    generatePixelIslandMap(safeWidth, safeHeight, defaultSeed, defaultViewMode),
  );
  const [tool, setTool] = React.useState<TilemapTool>("brush");
  const [terrain, setTerrain] = React.useState<TilemapTerrainId>("grass");
  const [showGrid, setShowGrid] = React.useState<boolean>(defaultShowGrid);
  const [history, setHistory] = React.useState<TilemapTerrainId[][][]>([]);
  const [hoverCell, setHoverCell] = React.useState<{ x: number; y: number } | null>(null);
  const [status, setStatus] = React.useState<string>("");

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const paintingRef = React.useRef<boolean>(false);
  const strokeSnapshotRef = React.useRef<TilemapTerrainId[][] | null>(null);
  const gridRef = React.useRef(grid);
  const viewModeRef = React.useRef(viewMode);
  const seedRef = React.useRef(seed);
  const showGridRef = React.useRef(showGrid);
  const hoverCellRef = React.useRef(hoverCell);
  const phaseRef = React.useRef(0);

  gridRef.current = grid;
  viewModeRef.current = viewMode;
  seedRef.current = seed;
  showGridRef.current = showGrid;
  hoverCellRef.current = hoverCell;

  const commitGrid = React.useCallback(
    (next: TilemapTerrainId[][], modeOverride?: TilemapViewMode, pushUndo = true) => {
      if (pushUndo) {
        setHistory((prev) => [...prev.slice(-(MAX_UNDO_STEPS - 1)), cloneGrid(gridRef.current)]);
      }
      setGrid(next);
      onChange?.(next, modeOverride ?? viewModeRef.current);
    },
    [onChange],
  );

  // Sync canvas whenever state changes + run viewport-aware subtle shimmer loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderTilemapCanvas(
      canvas,
      grid,
      viewMode,
      seed,
      phaseRef.current,
      showGrid,
      hoverCell,
    );
  }, [grid, viewMode, seed, showGrid, hoverCell]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return startViewportRafLoop({
      element: canvas,
      enabled: animated,
      targetFps: 4,
      initialTime: 0,
      onFrame: (elapsedSec) => {
        const nextPhase = Math.floor(elapsedSec * 2.5);
        phaseRef.current = nextPhase;
        renderTilemapCanvas(
          canvas,
          gridRef.current,
          viewModeRef.current,
          seedRef.current,
          nextPhase,
          showGridRef.current,
          hoverCellRef.current,
        );
      },
    });
  }, [animated, safeWidth, safeHeight]);

  const getCellFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * safeWidth);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * safeHeight);
    if (x < 0 || x >= safeWidth || y < 0 || y >= safeHeight) return null;
    return { x, y };
  };

  const applyPaintAt = (cx: number, cy: number) => {
    const brushTerrain: TilemapTerrainId = tool === "eraser" ? "water" : terrain;
    const currentGrid = gridRef.current;
    if (tool === "fill") {
      const filled = floodFillGrid(currentGrid, cx, cy, brushTerrain);
      if (filled) {
        commitGrid(filled);
        playSound("confirm");
      }
      return;
    }

    if (currentGrid[cy]?.[cx] === brushTerrain) return;
    if (!strokeSnapshotRef.current) {
      strokeSnapshotRef.current = cloneGrid(currentGrid);
      setHistory((prev) => [...prev.slice(-(MAX_UNDO_STEPS - 1)), strokeSnapshotRef.current!]);
    }
    const next = cloneGrid(currentGrid);
    next[cy][cx] = brushTerrain;
    gridRef.current = next;
    setGrid(next);
    onChange?.(next, viewModeRef.current);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = getCellFromPointer(e);
    if (!cell) return;
    paintingRef.current = tool !== "fill";
    strokeSnapshotRef.current = null;
    if (typeof e.currentTarget.setPointerCapture === "function") {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic events without active pointer
      }
    }
    setHoverCell(cell);
    applyPaintAt(cell.x, cell.y);
    if (tool !== "fill") playSound("blip");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = getCellFromPointer(e);
    setHoverCell(cell);
    if (paintingRef.current && cell) {
      applyPaintAt(cell.x, cell.y);
    }
  };

  const handlePointerUp = () => {
    paintingRef.current = false;
    strokeSnapshotRef.current = null;
  };

  const handleSwitchMode = (nextMode: TilemapViewMode) => {
    if (nextMode === viewMode) return;
    setViewMode(nextMode);
    const nextGrid = generatePixelIslandMap(safeWidth, safeHeight, seed, nextMode);
    commitGrid(nextGrid, nextMode, true);
    playSound("toggle");
  };

  const handleGenerate = () => {
    const nextSeed = ((seed * 1664525 + 1013904223) >>> 0) % 9999;
    setSeed(nextSeed);
    const nextGrid = generatePixelIslandMap(safeWidth, safeHeight, nextSeed, viewMode);
    commitGrid(nextGrid, viewMode, true);
    setStatus(copy.generated(nextSeed));
    playSound("success");
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setGrid(previous);
    onChange?.(previous, viewMode);
    setStatus(copy.undone);
    playSound("click");
  };

  const handleCopyJson = async () => {
    const payload = buildTilemapJson(grid, viewMode, seed);
    await copyTextSafe(JSON.stringify(payload, null, 2));
    setStatus(copy.copiedJson);
    playSound("confirm");
  };

  const handleDownloadPng = () => {
    downloadPngFromCanvas(
      canvasRef.current,
      `nibble-tilemap-${viewMode}-${seed}.png`,
    );
    setStatus(copy.downloadedPng);
    playSound("success");
  };

  const hoverMask =
    hoverCell !== null ? computeAutoTileMask(grid, hoverCell.x, hoverCell.y) : null;

  return (
    <section
      data-slot="pixel-tilemap-editor"
      data-view-mode={viewMode}
      data-seed={seed}
      className={cn(
        "nb-frame w-full max-w-full overflow-hidden p-3 sm:p-4",
        "flex flex-col gap-3",
        className,
      )}
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] pb-2.5">
        <div className="min-w-0">
          <h3 className="nb-font-display text-base font-bold leading-tight text-[var(--nb-fg)] sm:text-lg">
            {copy.title}
          </h3>
          <p className="mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {copy.subtitle}
          </p>
        </div>

        {/* View Mode Switch */}
        <div
          role="group"
          aria-label={copy.modeLabel}
          className="flex shrink-0 items-center gap-1"
        >
          {(["topdown", "sidescroller"] as const).map((m) => {
            const active = viewMode === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => handleSwitchMode(m)}
                className={cn(
                  "nb-interactive nb-font-display border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold whitespace-nowrap",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                {m === "topdown" ? copy.topdown : copy.sidescroller}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toolbar: Tools + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label={copy.toolLabel}
          className="flex flex-wrap items-center gap-1.5"
        >
          {(["brush", "fill", "eraser"] as const).map((t) => {
            const active = tool === t;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTool(t);
                  playSound("click");
                }}
                className={cn(
                  "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
              >
                {copy.tools[t]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
          >
            {copy.undo} ({history.length})
          </button>
          <button
            type="button"
            aria-pressed={showGrid}
            onClick={() => {
              setShowGrid((v) => !v);
              playSound("toggle");
            }}
            className={cn(
              "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
              showGrid
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            )}
          >
            {copy.grid}
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            className="nb-interactive nb-font-display border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
          >
            {copy.generate}
          </button>
        </div>
      </div>

      {/* Terrain Swatches */}
      <div
        role="group"
        aria-label={copy.terrainLabel}
        className="flex flex-wrap items-center gap-1.5"
      >
        {TILEMAP_TERRAINS.map((item) => {
          const active = terrain === item.id && tool !== "eraser";
          const label = item.label[viewMode][locale];
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTerrain(item.id);
                if (tool === "eraser") setTool("brush");
                playSound("blip");
              }}
              className={cn(
                "nb-interactive flex items-center gap-1.5 border-[length:var(--nb-border-width)] border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                active
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              )}
            >
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 shrink-0 border border-[var(--nb-border)]"
                style={{
                  background: `linear-gradient(135deg, ${item.accent} 0%, ${item.swatch} 55%)`,
                }}
              />
              <span className="nb-font-mono whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Crisp Canvas Stage */}
      <div className="nb-inset min-w-0 w-full overflow-hidden bg-[var(--nb-surface-alt)] p-1.5">
        <canvas
          ref={canvasRef}
          width={safeWidth * TILE_PX}
          height={safeHeight * TILE_PX}
          role="img"
          aria-label={copy.ariaCanvas}
          data-slot="tilemap-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            setHoverCell(null);
          }}
          className="nb-pixelated block h-auto w-full cursor-crosshair touch-none select-none"
          style={{ imageRendering: "pixelated" }}
        />
      </div>

      {/* Live Telemetry & Export Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] pt-2.5">
        <div className="nb-font-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--nb-muted)]">
          <span>
            {copy.tilesLabel}: <strong className="text-[var(--nb-fg)]">{safeWidth}×{safeHeight}</strong>
          </span>
          <span>
            {copy.seedLabel}: <strong className="text-[var(--nb-fg)]">#{seed}</strong>
          </span>
          {hoverCell && hoverMask !== null ? (
            <span data-slot="tilemap-mask-readout">
              ({hoverCell.x},{hoverCell.y}) · {copy.maskReadout}:{" "}
              <strong className="text-[var(--nb-fg)]">
                {hoverMask} ({hoverMask.toString(2).padStart(4, "0")})
              </strong>
            </span>
          ) : (
            <span>{copy.cursorIdle}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {status && (
            <span
              role="status"
              aria-live="polite"
              className="nb-font-mono text-[11px] font-bold text-[var(--nb-success)]"
            >
              {status}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopyJson}
            className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
          >
            {copy.copyJson}
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="nb-interactive nb-font-display border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-accent-fg)]"
          >
            {copy.downloadPng}
          </button>
        </div>
      </footer>
    </section>
  );
}
