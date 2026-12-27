/**
 * Nibble UI — Pure TypeScript Micro-Pixel Composition Engine
 *
 * SSR-safe, zero-dependency utilities for parsing ASCII pixel grids, compositing
 * multi-layer sprites, run-length encoding SVG paths, and generating crisp
 * ordered-dither patterns.
 */

import type { PixelBitDepth } from "./types";

export type PixelPalette = Record<string, string>;
export type PixelGrid = readonly string[];

/** Logical pixel canvas resolutions for each era bit-depth preset. */
export const BIT_DEPTH_RESOLUTIONS: Record<
  PixelBitDepth,
  { width: number; height: number }
> = {
  "8bit": { width: 160, height: 90 },
  "16bit": { width: 320, height: 180 },
  "32bit": { width: 480, height: 270 },
  "64bit": { width: 640, height: 360 },
};

export interface PixelRun {
  x: number;
  y: number;
  width: number;
  color: string;
}

export interface PixelLayer {
  grid: PixelGrid;
  palette: PixelPalette;
  offsetX?: number;
  offsetY?: number;
}

export interface PixelPathGroup {
  color: string;
  d: string;
}

export interface ParsedPixelGrid {
  width: number;
  height: number;
  runs: PixelRun[];
}

export interface MergedPixelSprite {
  grid: string[];
  palette: PixelPalette;
  width: number;
  height: number;
}

export type PixelDitherPattern =
  | "bayer4x4"
  | "bayer2x2"
  | "checker"
  | "stipple"
  | "diagonal"
  | "scanline";

/** 2×2 ordered Bayer threshold matrix (values 0..3). */
export const BAYER_2X2: readonly (readonly number[])[] = [
  [0, 2],
  [3, 1],
];

/** 4×4 ordered Bayer threshold matrix (values 0..15). */
export const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const SYMBOL_POOL =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#@$%&*+=?!~^:;,-_|/<>[]{}()";

function isTransparentSymbol(symbol: string): boolean {
  return symbol === "." || symbol === " " || symbol === "\t";
}

function resolveColor(symbol: string, palette: PixelPalette): string | null {
  if (isTransparentSymbol(symbol)) return null;
  const color = palette[symbol];
  if (!color || color === "transparent") return null;
  return color;
}

function positiveMod(value: number, mod: number): number {
  return ((Math.floor(value) % mod) + mod) % mod;
}

/**
 * Evaluate an ordered Bayer dither threshold at grid coordinate `(x, y)`.
 * `level` is normalized to `[0, 1]` (`<= 0` always false, `>= 1` always true).
 */
export function ditherMatrixAt(
  x: number,
  y: number,
  level: number,
  matrix: "bayer4x4" | "bayer2x2" = "bayer4x4",
): boolean {
  if (level <= 0) return false;
  if (level >= 1) return true;
  const table = matrix === "bayer2x2" ? BAYER_2X2 : BAYER_4X4;
  const size = table.length;
  const value = table[positiveMod(y, size)][positiveMod(x, size)];
  const threshold = (value + 0.5) / (size * size);
  return level > threshold;
}

/**
 * Draw a crisp ordered-dither transition band on a 2D canvas context using `BAYER_4X4`.
 * `ratio` is normalized to `[0, 1]` representing coverage of `colorB` over `colorA`.
 * Coalesces horizontal runs per row to minimize `fillRect` calls at 16-bit and 32-bit resolutions.
 */
export function drawDitherBand(
  ctx: Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">,
  x: number,
  y: number,
  w: number,
  h: number,
  colorA: string,
  colorB: string,
  ratio = 0.5,
): void {
  const rx = Math.floor(x);
  const ry = Math.floor(y);
  const rw = Math.max(0, Math.round(w));
  const rh = Math.max(0, Math.round(h));
  if (rw === 0 || rh === 0) return;

  const clamped = Math.max(0, Math.min(1, ratio));
  if (clamped <= 0) {
    ctx.fillStyle = colorA;
    ctx.fillRect(rx, ry, rw, rh);
    return;
  }
  if (clamped >= 1) {
    ctx.fillStyle = colorB;
    ctx.fillRect(rx, ry, rw, rh);
    return;
  }

  ctx.fillStyle = colorA;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = colorB;

  for (let dy = 0; dy < rh; dy++) {
    const py = ry + dy;
    const row = BAYER_4X4[positiveMod(py, 4)];
    let runStart = -1;
    for (let dx = 0; dx < rw; dx++) {
      const px = rx + dx;
      const threshold = (row[positiveMod(px, 4)] + 0.5) / 16;
      const on = clamped > threshold;
      if (on && runStart === -1) {
        runStart = px;
      } else if (!on && runStart !== -1) {
        ctx.fillRect(runStart, py, px - runStart, 1);
        runStart = -1;
      }
    }
    if (runStart !== -1) {
      ctx.fillRect(runStart, py, rx + rw - runStart, 1);
    }
  }
}

/**
 * Parse an ASCII pixel grid into horizontally run-length encoded pixel spans.
 * `.` and whitespace (plus unmapped or `"transparent"` symbols) are skipped.
 */
export function parsePixelGrid(grid: PixelGrid, palette: PixelPalette): ParsedPixelGrid {
  const height = grid.length;
  let width = 0;
  const runs: PixelRun[] = [];

  for (let y = 0; y < height; y++) {
    const row = grid[y] ?? "";
    if (row.length > width) width = row.length;

    let x = 0;
    while (x < row.length) {
      const color = resolveColor(row[x], palette);
      if (!color) {
        x++;
        continue;
      }

      let end = x + 1;
      while (end < row.length && resolveColor(row[end], palette) === color) {
        end++;
      }

      runs.push({ x, y, width: end - x, color });
      x = end;
    }
  }

  return { width, height, runs };
}

function allocateSymbol(index: number): string {
  if (index < SYMBOL_POOL.length) {
    return SYMBOL_POOL[index];
  }
  // Fallback into a safe printable range outside ASCII whitespace/dot
  return String.fromCodePoint(0x00c0 + (index - SYMBOL_POOL.length));
}

/**
 * Composite multiple sprite layers (with optional x/y offsets) into a single
 * unified ASCII grid and deduplicated palette. Later layers paint over earlier ones.
 */
export function mergePixelLayers(layers: readonly PixelLayer[]): MergedPixelSprite {
  if (layers.length === 0) {
    return { grid: [], palette: {}, width: 0, height: 0 };
  }

  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  let hasBounds = false;

  for (const layer of layers) {
    const ox = Math.trunc(layer.offsetX ?? 0);
    const oy = Math.trunc(layer.offsetY ?? 0);
    const h = layer.grid.length;
    if (h === 0) continue;

    let w = 0;
    for (const row of layer.grid) {
      if (row.length > w) w = row.length;
    }
    if (w === 0) continue;

    if (!hasBounds) {
      minX = Math.min(0, ox);
      minY = Math.min(0, oy);
      maxX = ox + w;
      maxY = oy + h;
      hasBounds = true;
    } else {
      minX = Math.min(minX, ox);
      minY = Math.min(minY, oy);
      maxX = Math.max(maxX, ox + w);
      maxY = Math.max(maxY, oy + h);
    }
  }

  if (!hasBounds) {
    return { grid: [], palette: {}, width: 0, height: 0 };
  }

  const width = Math.max(0, maxX - minX);
  const height = Math.max(0, maxY - minY);
  const canvas: (string | null)[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => null),
  );

  for (const layer of layers) {
    const ox = Math.trunc(layer.offsetX ?? 0) - minX;
    const oy = Math.trunc(layer.offsetY ?? 0) - minY;
    for (let y = 0; y < layer.grid.length; y++) {
      const row = layer.grid[y] ?? "";
      for (let x = 0; x < row.length; x++) {
        const color = resolveColor(row[x], layer.palette);
        if (color) {
          canvas[oy + y][ox + x] = color;
        }
      }
    }
  }

  const colorToSymbol = new Map<string, string>();
  const palette: PixelPalette = {};
  const grid: string[] = [];

  for (let y = 0; y < height; y++) {
    let row = "";
    for (let x = 0; x < width; x++) {
      const color = canvas[y][x];
      if (!color) {
        row += ".";
        continue;
      }
      let symbol = colorToSymbol.get(color);
      if (!symbol) {
        symbol = allocateSymbol(colorToSymbol.size);
        colorToSymbol.set(color, symbol);
        palette[symbol] = color;
      }
      row += symbol;
    }
    grid.push(row);
  }

  return { grid, palette, width, height };
}

/**
 * Convert an ASCII pixel grid into compact per-color SVG `<path d="...">` strings.
 * One `<path>` per unique color keeps DOM size minimal even for detailed micro-pixel art.
 */
export function pixelsToSvgPaths(
  grid: PixelGrid,
  palette: PixelPalette,
): { width: number; height: number; paths: PixelPathGroup[] } {
  const { width, height, runs } = parsePixelGrid(grid, palette);
  const grouped = new Map<string, string[]>();

  for (const run of runs) {
    let cmds = grouped.get(run.color);
    if (!cmds) {
      cmds = [];
      grouped.set(run.color, cmds);
    }
    cmds.push(`M${run.x} ${run.y}h${run.width}v1h-${run.width}z`);
  }

  const paths: PixelPathGroup[] = [];
  for (const [color, cmds] of grouped.entries()) {
    paths.push({ color, d: cmds.join("") });
  }

  return { width, height, paths };
}

const DITHER_TILE_GRIDS: Record<PixelDitherPattern, readonly string[]> = {
  bayer4x4: ["#.#.", ".#.#", "#.#.", "...."],
  bayer2x2: ["#.", ".#"],
  checker: ["#.", ".#"],
  stipple: ["#...", "..#.", "....", ".#.."],
  diagonal: ["#...", "...#", "..#.", ".#.."],
  scanline: ["#", "."],
};

function getDitherTilePattern(pattern: PixelDitherPattern): {
  width: number;
  height: number;
  d: string;
} {
  if (pattern === "bayer4x4") {
    // 4x4 ordered Bayer pattern at ~44% coverage (distinct from 50% checker)
    const grid: string[] = [];
    for (let y = 0; y < 4; y++) {
      let row = "";
      for (let x = 0; x < 4; x++) {
        row += ditherMatrixAt(x, y, 0.45, "bayer4x4") ? "#" : ".";
      }
      grid.push(row);
    }
    const built = pixelsToSvgPaths(grid, { "#": "#000000" });
    return { width: built.width, height: built.height, d: built.paths[0]?.d ?? "" };
  }

  if (pattern === "bayer2x2") {
    // 2x2 ordered Bayer pattern at 25% coverage (crisp micro-dot grid)
    const grid: string[] = [];
    for (let y = 0; y < 2; y++) {
      let row = "";
      for (let x = 0; x < 2; x++) {
        row += ditherMatrixAt(x, y, 0.25, "bayer2x2") ? "#" : ".";
      }
      grid.push(row);
    }
    const built = pixelsToSvgPaths(grid, { "#": "#000000" });
    return { width: built.width, height: built.height, d: built.paths[0]?.d ?? "" };
  }

  const grid = DITHER_TILE_GRIDS[pattern] ?? DITHER_TILE_GRIDS.checker;
  const built = pixelsToSvgPaths(grid, { "#": "#000000" });
  return { width: built.width, height: built.height, d: built.paths[0]?.d ?? "" };
}

/**
 * Generate a crisp SVG data URI for a repeating micro-pixel dither tile.
 * Safe for SSR, CSS `mask-image`, `background-image`, and canvas pattern sources.
 */
export function generateDitherSvgDataUri(
  pattern: PixelDitherPattern,
  color = "#000000",
  scale = 1,
  opacity = 1,
): string {
  const safeScale = Math.max(1, Math.round(scale));
  const safeOpacity = Math.max(0, Math.min(1, opacity));
  const { width, height, d } = getDitherTilePattern(pattern);
  const w = width * safeScale;
  const h = height * safeScale;
  const safeColor = color.replace(/"/g, "'");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">` +
    (d ? `<path d="${d}" fill="${safeColor}" fill-opacity="${safeOpacity}"/>` : "") +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
