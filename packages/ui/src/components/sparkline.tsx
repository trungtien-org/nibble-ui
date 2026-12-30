/**
 * @registry
 * name="sparkline"
 * type="ui"
 * title="Pixel Sparkline"
 * description="Zero-dependency crisp SVG pixel sparkline with hover/keyboard scrub reticle, stepped or smooth path, optional area fill, and tabular-nums readout."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type PixelSparklineTone = "accent" | "success" | "warning" | "danger" | "info";

export interface PixelSparklineProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** Numeric series to plot. */
  data: number[];
  /** Optional x-axis point labels aligned with data indices. */
  labels?: string[];
  /** SVG viewBox width in px. Defaults to 180. */
  width?: number;
  /** SVG viewBox height in px. Defaults to 44. */
  height?: number;
  /** Renders stepped pixel staircase line (true) or crisp diagonal polyline (false). Defaults to true. */
  stepped?: boolean;
  /** Renders a subtle translucent fill under the sparkline. Defaults to true. */
  fill?: boolean;
  /** Semantic line stroke color token. Defaults to "accent". */
  tone?: PixelSparklineTone;
  /** Enables pointer hover and ArrowLeft/ArrowRight keyboard scrubbing. Defaults to true. */
  interactive?: boolean;
  /** Displays the live/latest value readout in tabular-nums alongside the sparkline. Defaults to true. */
  showValue?: boolean;
  /** Optional custom value formatter. */
  formatValue?: (value: number) => string;
  /** Optional custom delta formatter (e.g. for locale formatting or units). */
  formatDelta?: (delta: number) => string;
  /** Stretches SVG responsively to container width while preserving viewBox. Defaults to true. */
  fullWidth?: boolean;
  /** Optional compact metric title shown beside the readout. */
  label?: React.ReactNode;
  /** Accessible chart label. Defaults to "Sparkline chart". */
  "aria-label"?: string;
}

const TONE_COLOR: Record<PixelSparklineTone, string> = {
  accent: "var(--nb-accent)",
  success: "var(--nb-success)",
  warning: "var(--nb-warning)",
  danger: "var(--nb-danger)",
  info: "var(--nb-info)",
};

export function PixelSparkline({
  data,
  labels,
  width = 180,
  height = 44,
  stepped = true,
  fill = true,
  tone = "accent",
  interactive = true,
  showValue = true,
  formatValue = (v) => String(v),
  formatDelta = (d) => (d > 0 ? `+${d}` : String(d)),
  fullWidth = true,
  label,
  "aria-label": ariaLabel = "Sparkline chart",
  className,
  ref,
  ...props
}: PixelSparklineProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  const safeData = data.length > 0 ? data : [0];
  const padX = 4;
  const padY = 6;
  const innerW = Math.max(1, width - padX * 2);
  const innerH = Math.max(1, height - padY * 2);

  const minVal = Math.min(...safeData);
  const maxVal = Math.max(...safeData);
  const span = maxVal - minVal || 1;

  const points = safeData.map((val, idx) => {
    const x =
      safeData.length === 1
        ? padX + innerW / 2
        : Math.round(padX + (idx / (safeData.length - 1)) * innerW);
    const y = Math.round(padY + (1 - (val - minVal) / span) * innerH);
    return { x, y, val, idx };
  });

  const linePath = React.useMemo(() => {
    if (points.length === 0) return "";
    if (points.length === 1) {
      return `M ${points[0]!.x} ${points[0]!.y} L ${points[0]!.x + 1} ${points[0]!.y}`;
    }
    if (!stepped) {
      return points
        .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
        .join(" ");
    }
    const cmds = [`M ${points[0]!.x} ${points[0]!.y}`];
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]!;
      const curr = points[i]!;
      const midX = Math.round((prev.x + curr.x) / 2);
      cmds.push(`L ${midX} ${prev.y} L ${midX} ${curr.y} L ${curr.x} ${curr.y}`);
    }
    return cmds.join(" ");
  }, [points, stepped]);

  const areaPath = React.useMemo(() => {
    if (!linePath || points.length === 0) return "";
    const baseY = height - 2;
    const first = points[0]!;
    const last = points[points.length - 1]!;
    return `${linePath} L ${last.x} ${baseY} L ${first.x} ${baseY} Z`;
  }, [linePath, points, height]);

  const displayIndex =
    activeIndex !== null && activeIndex < safeData.length
      ? activeIndex
      : safeData.length - 1;
  const displayPoint = points[displayIndex]!;
  const firstVal = safeData[0]!;
  const delta = displayPoint.val - firstVal;
  const strokeColor = TONE_COLOR[tone];

  const scrubFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || safeData.length <= 1) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (safeData.length - 1));
    setActiveIndex(idx);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || safeData.length <= 1) return;
    const current = activeIndex ?? safeData.length - 1;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveIndex(Math.max(0, current - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveIndex(Math.min(safeData.length - 1, current + 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(safeData.length - 1);
    } else if (event.key === "Escape") {
      setActiveIndex(null);
    }
  };

  return (
    <div
      ref={ref}
      role="img"
      tabIndex={interactive ? 0 : undefined}
      aria-label={`${ariaLabel}: ${formatValue(displayPoint.val)}${labels?.[displayIndex] ? ` (${labels[displayIndex]})` : ""}`}
      data-slot="pixel-sparkline"
      data-tone={tone}
      data-active-index={activeIndex ?? undefined}
      onKeyDown={handleKeyDown}
      onBlur={() => setActiveIndex(null)}
      className={cn(
        "flex max-w-full min-w-0 flex-col gap-1.5",
        fullWidth ? "w-full" : "inline-flex",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      {(label || showValue) && (
        <div className="flex min-w-0 items-baseline justify-between gap-3">
          {label ? (
            <span className="nb-font-display truncate text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {label}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[var(--nb-muted)]">
              {labels?.[displayIndex] ?? `#${displayIndex + 1}`}
            </span>
          )}
          {showValue && (
            <span className="nb-font-mono inline-flex shrink-0 items-baseline gap-1.5 text-xs font-bold tabular-nums text-[var(--nb-fg)]">
              <span data-slot="sparkline-value">
                {formatValue(displayPoint.val)}
              </span>
              <span
                className="text-[10px] font-semibold"
                style={{
                  color:
                    delta > 0
                      ? "var(--nb-success)"
                      : delta < 0
                        ? "var(--nb-danger)"
                        : "var(--nb-muted)",
                }}
              >
                {formatDelta(delta)}
              </span>
            </span>
          )}
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        shapeRendering={stepped ? "crispEdges" : "geometricPrecision"}
        onPointerMove={(e) => {
          if (interactive) scrubFromClientX(e.clientX);
        }}
        onPointerLeave={() => {
          if (interactive) setActiveIndex(null);
        }}
        className={cn(
          "block h-auto max-w-full overflow-visible select-none",
          fullWidth && "w-full",
          interactive && "cursor-crosshair",
        )}
      >
        {fill && areaPath && (
          <path
            d={areaPath}
            fill={strokeColor}
            fillOpacity={0.16}
            stroke="none"
          />
        )}
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={2}
          strokeLinejoin="miter"
          strokeLinecap="square"
        />
        {activeIndex !== null && (
          <line
            x1={displayPoint.x}
            y1={2}
            x2={displayPoint.x}
            y2={height - 2}
            stroke="var(--nb-border)"
            strokeOpacity={0.45}
            strokeWidth={1}
            strokeDasharray="2 2"
          />
        )}
        <rect
          x={displayPoint.x - 3}
          y={displayPoint.y - 3}
          width={6}
          height={6}
          fill={strokeColor}
          stroke="var(--nb-surface)"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  );
}
