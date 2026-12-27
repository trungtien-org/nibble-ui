/**
 * @registry
 * name="dot-matrix"
 * type="block"
 * title="Dot Matrix Display & Card"
 * description="Teenage Engineering-inspired 5x7 LED dot-matrix display and telemetry card with bar, wave, and grid dot-matrix visualizations."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type DotMatrixChartType = "bars" | "wave" | "grid";

export interface DotMatrixDisplayProps
  extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  /** Text or numeric string to render in 5x7 LED dot-matrix glyphs. */
  value: string | number;
  /** Size of each pixel dot in SVG user units. */
  dotSize?: number;
  /** Gap between adjacent dots in SVG user units. */
  gap?: number;
  /** Dot columns separating consecutive characters. */
  charGap?: number;
  /** Highlight lit dots using the theme accent color instead of foreground. */
  accent?: boolean;
  /** Accessible label overriding the raw display value. */
  "aria-label"?: string;
  /** Optional custom lit dot color. */
  color?: string;
  className?: string;
}

export interface DotMatrixCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  title: string;
  subtitle?: string;
  value: string | number;
  unit?: string;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  chartType?: DotMatrixChartType;
  bars?: number[];
  accent?: boolean;
  dotSize?: number;
  gap?: number;
  className?: string;
}

/**
 * 5×7 dot-matrix bitmap glyphs. Each string has 7 rows separated by "/",
 * with "#" for a lit LED dot and "." for an unlit background dot.
 */
const RAW_FONT_5X7: Record<string, string> = {
  "0": ".###./#...#/#..##/#.#.#/##..#/#...#/.###.",
  "1": "..#../.##../..#../..#../..#../..#../.###.",
  "2": ".###./#...#/....#/..##./.#.../#..../#####",
  "3": "#####/....#/....#/.###./....#/....#/#####",
  "4": "...#./..##./.#.#./#..#./#####/...#./...#.",
  "5": "#####/#..../####./....#/....#/#...#/.###.",
  "6": ".###./#..../####./#...#/#...#/#...#/.###.",
  "7": "#####/....#/...#./..#../.#.../.#.../.#...",
  "8": ".###./#...#/#...#/.###./#...#/#...#/.###.",
  "9": ".###./#...#/#...#/.####/....#/...#./.##..",
  A: ".###./#...#/#...#/#####/#...#/#...#/#...#",
  B: "####./#...#/#...#/####./#...#/#...#/####.",
  C: ".####/#..../#..../#..../#..../#..../.####",
  D: "####./#...#/#...#/#...#/#...#/#...#/####.",
  E: "#####/#..../#..../####./#..../#..../#####",
  F: "#####/#..../#..../####./#..../#..../#....",
  G: ".####/#..../#..../#.###/#...#/#...#/.###.",
  H: "#...#/#...#/#...#/#####/#...#/#...#/#...#",
  I: ".###./..#../..#../..#../..#../..#../.###.",
  J: "..###/...#./...#./...#./#..#./#..#./.##..",
  K: "#...#/#..#./#.#../##.../#.#../#..#./#...#",
  L: "#..../#..../#..../#..../#..../#..../#####",
  M: "#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#",
  N: "#...#/##..#/#.#.#/#..##/#...#/#...#/#...#",
  O: ".###./#...#/#...#/#...#/#...#/#...#/.###.",
  P: "####./#...#/#...#/####./#..../#..../#....",
  Q: ".###./#...#/#...#/#...#/#.#.#/#..#./.##.#",
  R: "####./#...#/#...#/####./#.#../#..#./#...#",
  S: ".####/#..../#..../.###./....#/....#/####.",
  T: "#####/..#../..#../..#../..#../..#../..#..",
  U: "#...#/#...#/#...#/#...#/#...#/#...#/.###.",
  V: "#...#/#...#/#...#/#...#/#...#/.#.#./..#..",
  W: "#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#",
  X: "#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
  Y: "#...#/#...#/.#.#./..#../..#../..#../..#..",
  Z: "#####/....#/...#./..#../.#.../#..../#####",
  ":": "...../..#../..#../...../..#../..#../.....",
  ".": "...../...../...../...../...../..#../..#..",
  "%": "##..#/##.#./..#../..#../.#.##/#..##/.....",
  "°": ".##../#..#./.#.#./.##../...../...../.....",
  "+": "...../..#../..#../#####/..#../..#../.....",
  "-": "...../...../...../#####/...../...../.....",
  "/": "....#/...#./...#./..#../.#.../.#.../#....",
  " ": "...../...../...../...../...../...../.....",
};

const GLYPH_COLS = 5;
const GLYPH_ROWS = 7;

export const DOT_MATRIX_FONT: Record<string, readonly string[]> =
  Object.fromEntries(
    Object.entries(RAW_FONT_5X7).map(([key, rows]) => [key, rows.split("/")]),
  );

// Ensure degree symbol lookup handles Unicode masculine/degree variants cleanly.
function getGlyph(char: string): readonly string[] {
  const upper = char.toUpperCase();
  if (upper in DOT_MATRIX_FONT) return DOT_MATRIX_FONT[upper];
  if (char === "º") return DOT_MATRIX_FONT["°"];
  return DOT_MATRIX_FONT[" "];
}

const DEFAULT_BARS = [42, 68, 54, 88, 62, 95, 74, 48, 82, 58, 90, 66];

/**
 * Crisp 5×7 LED dot-matrix display rendered with pixel-aligned SVG rects.
 */
export function DotMatrixDisplay({
  value,
  dotSize = 4,
  gap = 2,
  charGap = 1,
  accent = false,
  color,
  className,
  "aria-label": ariaLabel,
  ...rest
}: DotMatrixDisplayProps) {
  const text = String(value);
  const chars = text.length > 0 ? Array.from(text) : [" "];
  const step = dotSize + gap;
  const totalCols =
    chars.length * GLYPH_COLS + Math.max(0, chars.length - 1) * charGap;
  const width = Math.max(1, totalCols * step - gap);
  const height = GLYPH_ROWS * step - gap;
  const activeColor = color ?? (accent ? "var(--nb-accent)" : "var(--nb-fg)");

  return (
    <svg
      role="img"
      aria-label={ariaLabel ?? text}
      data-nibble-block="dot-matrix-display"
      data-value={text}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      shapeRendering="crispEdges"
      className={cn("block max-w-full shrink-0", className)}
      {...rest}
    >
      {chars.map((ch, charIdx) => {
        const glyph = getGlyph(ch);
        const colOffset = charIdx * (GLYPH_COLS + charGap);
        return glyph.map((row, rowIdx) =>
          Array.from(row).map((cell, colIdx) => {
            const lit = cell === "#";
            return (
              <rect
                key={`${charIdx}-${rowIdx}-${colIdx}`}
                data-dot={lit ? "on" : "off"}
                x={(colOffset + colIdx) * step}
                y={rowIdx * step}
                width={dotSize}
                height={dotSize}
                fill={lit ? activeColor : "var(--nb-fg)"}
                opacity={lit ? 1 : 0.14}
              />
            );
          }),
        );
      })}
    </svg>
  );
}

function normalizeBars(input?: number[]): number[] {
  const source = input && input.length > 0 ? input : DEFAULT_BARS;
  const maxVal = Math.max(...source, 1);
  return source.map((v) => {
    const clamped = Math.max(0, v);
    if (maxVal <= 1) return clamped;
    return Math.min(1, clamped / (maxVal > 100 ? maxVal : 100));
  });
}

function DotMatrixVisualization({
  chartType,
  bars,
  accent,
}: {
  chartType: DotMatrixChartType;
  bars?: number[];
  accent: boolean;
}) {
  const values = normalizeBars(bars);
  const dot = 4;
  const gap = 2;
  const step = dot + gap;
  const rows = 7;
  const activeColor = accent ? "var(--nb-accent)" : "var(--nb-fg)";

  if (chartType === "wave") {
    const cols = Math.max(values.length * 2, 24);
    const width = cols * step - gap;
    const height = rows * step - gap;
    return (
      <svg
        data-slot="chart"
        data-chart-type="wave"
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        shapeRendering="crispEdges"
        className="block h-auto w-full"
      >
        {Array.from({ length: cols }, (_, col) => {
          const sampleIdx = Math.min(
            values.length - 1,
            Math.floor((col / cols) * values.length),
          );
          const baseAmp = values[sampleIdx] ?? 0.5;
          const phase = (col / (cols - 1)) * Math.PI * 2.5;
          const waveY =
            Math.round(((Math.sin(phase) * 0.35 + 0.5) * 0.65 + baseAmp * 0.35) * (rows - 1));
          const crestRow = Math.max(0, Math.min(rows - 1, rows - 1 - waveY));
          return Array.from({ length: rows }, (_, row) => {
            const isCrest = row === crestRow;
            const isBelow = row > crestRow;
            return (
              <rect
                key={`${col}-${row}`}
                x={col * step}
                y={row * step}
                width={dot}
                height={dot}
                fill={isCrest || isBelow ? activeColor : "var(--nb-fg)"}
                opacity={isCrest ? 1 : isBelow ? 0.32 : 0.12}
              />
            );
          });
        })}
      </svg>
    );
  }

  if (chartType === "grid") {
    const cols = Math.max(values.length, 12);
    const gridRows = 5;
    const width = cols * step - gap;
    const height = gridRows * step - gap;
    return (
      <svg
        data-slot="chart"
        data-chart-type="grid"
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        shapeRendering="crispEdges"
        className="block h-auto w-full"
      >
        {Array.from({ length: gridRows }, (_, row) =>
          Array.from({ length: cols }, (_, col) => {
            const v = values[(col + row * 3) % values.length] ?? 0.3;
            const threshold = ((gridRows - row) / (gridRows + 1)) * 0.9;
            const strong = v >= threshold + 0.12;
            const soft = !strong && v >= threshold - 0.12;
            return (
              <rect
                key={`${row}-${col}`}
                x={col * step}
                y={row * step}
                width={dot}
                height={dot}
                fill={strong || soft ? activeColor : "var(--nb-fg)"}
                opacity={strong ? 1 : soft ? 0.42 : 0.12}
              />
            );
          }),
        )}
      </svg>
    );
  }

  // Default: "bars"
  const cols = values.length;
  const subCols = cols === 1 ? 1 : 2;
  const totalCols = cols * subCols + Math.max(0, cols - 1);
  const width = Math.max(1, totalCols * step - gap);
  const height = rows * step - gap;

  return (
    <svg
      data-slot="chart"
      data-chart-type="bars"
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className="block h-auto w-full"
    >
      {values.map((v, idx) => {
        const litRows = v === 0 ? 0 : Math.max(1, Math.round(v * rows));
        const xBase = idx * (subCols + 1);
        return Array.from({ length: rows }, (_, row) => {
          const lit = row >= rows - litRows;
          return Array.from({ length: subCols }, (_, sc) => (
            <rect
              key={`${idx}-${row}-${sc}`}
              x={(xBase + sc) * step}
              y={row * step}
              width={dot}
              height={dot}
              fill={lit ? activeColor : "var(--nb-fg)"}
              opacity={lit ? 1 : 0.12}
            />
          ));
        });
      })}
    </svg>
  );
}

/**
 * Teenage Engineering-inspired dot-matrix telemetry card featuring a 5×7 LED value readout,
 * configurable dot-matrix visualization (bars/wave/grid), and clean metadata footer.
 */
export function DotMatrixCard({
  title,
  subtitle,
  value,
  unit,
  footerLeft,
  footerRight,
  chartType = "bars",
  bars,
  accent = true,
  dotSize = 4,
  gap = 2,
  className,
  ...rest
}: DotMatrixCardProps) {
  const displayValue = String(value);
  const ariaLabel = unit ? `${displayValue} ${unit}` : displayValue;

  return (
    <div
      data-nibble-block="dot-matrix-card"
      data-chart-type={chartType}
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col gap-3 p-4",
        className,
      )}
      {...rest}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="nb-font-display flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--nb-fg)]">
            <span
              className="inline-block h-2 w-2 shrink-0"
              style={{
                backgroundColor: accent ? "var(--nb-accent)" : "var(--nb-fg)",
              }}
              aria-hidden="true"
            />
            <span className="truncate">{title}</span>
          </div>
          {subtitle && (
            <p className="mt-0.5 truncate text-[11px] uppercase tracking-wider text-[var(--nb-muted)]">
              {subtitle}
            </p>
          )}
        </div>
        <span
          className="nb-font-mono shrink-0 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]"
          aria-hidden="true"
        >
          {chartType}
        </span>
      </div>

      {/* Inset LED Readout Screen */}
      <div className="nb-inset flex flex-col gap-3 bg-[var(--nb-surface-alt)] p-3">
        <div className="flex items-end justify-between gap-2 overflow-x-auto">
          <DotMatrixDisplay
            value={displayValue}
            dotSize={dotSize}
            gap={gap}
            accent={accent}
            aria-label={ariaLabel}
            className="h-auto w-auto max-w-full"
          />
          {unit && (
            <span
              data-slot="unit"
              className="nb-font-display shrink-0 pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]"
            >
              {unit}
            </span>
          )}
        </div>

        <div className="border-t border-dashed border-[var(--nb-border)]/40 pt-2.5">
          <DotMatrixVisualization
            chartType={chartType}
            bars={bars}
            accent={accent}
          />
        </div>
      </div>

      {/* Footer */}
      {(footerLeft !== undefined || footerRight !== undefined) && (
        <div className="nb-font-mono flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nb-border)]/30 pt-2 text-[11px] text-[var(--nb-muted)]">
          <span className="truncate">{footerLeft}</span>
          <span className="shrink-0 font-bold text-[var(--nb-fg)]">
            {footerRight}
          </span>
        </div>
      )}
    </div>
  );
}
