/**
 * @registry
 * name="pixel-chart"
 * type="block"
 * title="Pixel Chart"
 * description="Interactive crisp-edge pixel Bar & Stepped Line SVG chart with theme-aware palette, gridlines, bar/line toggle, and hover/focus/click tooltips."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import { SparklesIcon } from "../icons";

export type PixelChartType = "bar" | "line";

export interface PixelChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  meta?: string;
}

export interface PixelChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  data: PixelChartPoint[];
  type?: PixelChartType;
  allowToggleType?: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  unit?: string;
  height?: number;
  showGrid?: boolean;
  interactive?: boolean;
  className?: string;
}

function BarIcon() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2" y="9" width="3" height="5" />
      <rect x="6" y="5" width="3" height="9" />
      <rect x="10" y="2" width="3" height="12" />
    </svg>
  );
}

function LineIcon() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="1" y="10" width="4" height="2" />
      <rect x="5" y="6" width="2" height="6" />
      <rect x="5" y="6" width="5" height="2" />
      <rect x="10" y="3" width="2" height="5" />
      <rect x="10" y="3" width="5" height="2" />
    </svg>
  );
}

function buildSteppedPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    d += ` H ${midX} V ${curr.y} H ${curr.x}`;
  }
  return d;
}

/**
 * Interactive crisp-edge pixel Bar / Stepped Line chart with tooltips and theme adaptation.
 */
export function PixelChart({
  data,
  type = "bar",
  allowToggleType = true,
  title,
  subtitle,
  unit = "",
  height = 180,
  showGrid = true,
  interactive = true,
  className,
  ...rest
}: PixelChartProps) {
  const { playSound } = usePixelSound();
  const [chartType, setChartType] = React.useState<PixelChartType>(type);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    setChartType(type);
  }, [type]);

  const safeHeight = Math.max(100, height);
  const viewWidth = 400;
  const viewHeight = safeHeight;
  const padTop = 14;
  const padBottom = 10;
  const padLeft = 10;
  const padRight = 10;
  const plotWidth = viewWidth - padLeft - padRight;
  const plotHeight = viewHeight - padTop - padBottom;

  const hasSecondary = data.some((d) => typeof d.secondaryValue === "number");

  const maxValue = React.useMemo(() => {
    let max = 0;
    for (const point of data) {
      if (point.value > max) max = point.value;
      if (typeof point.secondaryValue === "number" && point.secondaryValue > max) {
        max = point.secondaryValue;
      }
    }
    return max <= 0 ? 10 : max;
  }, [data]);

  const toY = (val: number) => {
    const ratio = Math.max(0, Math.min(1, val / maxValue));
    return Math.round(padTop + plotHeight * (1 - ratio));
  };

  const count = data.length;
  const slotWidth = count > 0 ? plotWidth / count : plotWidth;

  const primaryPoints = React.useMemo(
    () =>
      data.map((d, i) => ({
        x: Math.round(padLeft + slotWidth * i + slotWidth / 2),
        y: toY(d.value),
        value: d.value,
      })),
    [data, slotWidth, maxValue, plotHeight],
  );

  const secondaryPoints = React.useMemo(
    () =>
      data
        .map((d, i) => ({
          x: Math.round(padLeft + slotWidth * i + slotWidth / 2),
          y: typeof d.secondaryValue === "number" ? toY(d.secondaryValue) : null,
          value: d.secondaryValue,
        }))
        .filter((p): p is { x: number; y: number; value: number } => p.y !== null),
    [data, slotWidth, maxValue, plotHeight],
  );

  const activePoint =
    interactive && activeIndex !== null && data[activeIndex]
      ? data[activeIndex]
      : null;

  const activeDelta =
    activeIndex !== null && activeIndex > 0 && data[activeIndex]
      ? data[activeIndex].value - data[activeIndex - 1].value
      : null;

  const handleToggleType = (next: PixelChartType) => {
    if (next === chartType) return;
    playSound("toggle");
    setChartType(next);
  };

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const segmentHeight = 6;
  const segmentGap = 2;
  const segmentStep = segmentHeight + segmentGap;

  return (
    <div
      data-slot="pixel-chart"
      data-chart-type={chartType}
      className={cn("nb-frame flex flex-col overflow-hidden", className)}
      {...rest}
    >
      {/* Header */}
      {(title || subtitle || allowToggleType) && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          style={{
            backgroundColor: "var(--nb-surface-alt)",
            borderBottom: "var(--nb-border-width) solid var(--nb-border)",
          }}
        >
          <div className="flex flex-col gap-0.5">
            {title && (
              <div className="flex items-center gap-1.5">
                <SparklesIcon size={14} style={{ color: "var(--nb-accent)" }} />
                <span
                  className="nb-font-display text-sm font-bold uppercase tracking-wide"
                  style={{ color: "var(--nb-fg)" }}
                >
                  {title}
                </span>
              </div>
            )}
            {subtitle && (
              <span className="text-[11px]" style={{ color: "var(--nb-muted)" }}>
                {subtitle}
              </span>
            )}
          </div>

          {allowToggleType && (
            <div
              className="flex items-center gap-1"
              role="group"
              aria-label="Chart type"
            >
              <button
                type="button"
                aria-pressed={chartType === "bar"}
                onClick={() => handleToggleType("bar")}
                className="nb-interactive inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase"
                style={{
                  backgroundColor:
                    chartType === "bar" ? "var(--nb-accent)" : "var(--nb-surface)",
                  color:
                    chartType === "bar" ? "var(--nb-accent-fg)" : "var(--nb-fg)",
                  border: "1px solid var(--nb-border)",
                }}
              >
                <BarIcon />
                <span>Bar</span>
              </button>
              <button
                type="button"
                aria-pressed={chartType === "line"}
                onClick={() => handleToggleType("line")}
                className="nb-interactive inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase"
                style={{
                  backgroundColor:
                    chartType === "line" ? "var(--nb-accent)" : "var(--nb-surface)",
                  color:
                    chartType === "line" ? "var(--nb-accent-fg)" : "var(--nb-fg)",
                  border: "1px solid var(--nb-border)",
                }}
              >
                <LineIcon />
                <span>Line</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Plot area */}
      <div
        className="flex flex-col gap-2 p-3"
        style={{ backgroundColor: "var(--nb-surface)" }}
      >
        {data.length === 0 ? (
          <div
            className="flex items-center justify-center text-xs"
            style={{ height: safeHeight, color: "var(--nb-muted)" }}
          >
            No chart data available.
          </div>
        ) : (
          <>
            <div className="flex items-stretch gap-2">
              {/* Y-axis labels */}
              <div
                className="nb-font-mono flex flex-col justify-between py-2 text-right text-[10px] tabular-nums"
                style={{ color: "var(--nb-muted)" }}
                aria-hidden="true"
              >
                <span>
                  {maxValue}
                  {unit}
                </span>
                <span>
                  {Math.round(maxValue / 2)}
                  {unit}
                </span>
                <span>0{unit}</span>
              </div>

              {/* SVG + interactive overlay */}
              <div
                className="relative flex-1"
                style={{ height: safeHeight }}
                onMouseLeave={() => interactive && setActiveIndex(null)}
              >
                <svg
                  viewBox={`0 0 ${viewWidth} ${viewHeight}`}
                  preserveAspectRatio="none"
                  shapeRendering="crispEdges"
                  className="h-full w-full"
                  role="img"
                  aria-label={typeof title === "string" ? title : "Pixel chart"}
                >
                  {/* Gridlines */}
                  {showGrid &&
                    gridLevels.map((level) => {
                      const y = Math.round(padTop + plotHeight * (1 - level));
                      return (
                        <line
                          key={level}
                          x1={padLeft}
                          y1={y}
                          x2={viewWidth - padRight}
                          y2={y}
                          stroke="var(--nb-border)"
                          strokeOpacity={level === 0 ? 0.65 : 0.2}
                          strokeDasharray={level === 0 ? undefined : "4 4"}
                          strokeWidth={1}
                        />
                      );
                    })}

                  {/* Active highlight band */}
                  {interactive && activeIndex !== null && (
                    <rect
                      x={Math.round(padLeft + slotWidth * activeIndex)}
                      y={padTop}
                      width={Math.round(slotWidth)}
                      height={plotHeight}
                      fill="var(--nb-accent)"
                      fillOpacity={0.12}
                    />
                  )}

                  {/* Bar mode */}
                  {chartType === "bar" &&
                    data.map((point, i) => {
                      const isActive = activeIndex === i;
                      const barGap = 3;
                      const groupW = Math.max(8, Math.round(slotWidth * 0.66));
                      const groupX = Math.round(
                        padLeft + slotWidth * i + (slotWidth - groupW) / 2,
                      );
                      const baselineY = padTop + plotHeight;

                      const renderSegmentedBar = (
                        x: number,
                        w: number,
                        val: number,
                        fill: string,
                        opacity = 1,
                      ) => {
                        const barTop = toY(val);
                        const barH = Math.max(0, baselineY - barTop);
                        const numSegments = Math.max(
                          val > 0 ? 1 : 0,
                          Math.floor(barH / segmentStep),
                        );
                        return Array.from({ length: numSegments }, (_, s) => {
                          const segY = baselineY - (s + 1) * segmentStep + segmentGap;
                          return (
                            <rect
                              key={s}
                              x={x}
                              y={segY}
                              width={w}
                              height={segmentHeight}
                              fill={fill}
                              fillOpacity={opacity}
                            />
                          );
                        });
                      };

                      if (hasSecondary && typeof point.secondaryValue === "number") {
                        const singleW = Math.max(
                          4,
                          Math.floor((groupW - barGap) / 2),
                        );
                        return (
                          <g key={point.label}>
                            {renderSegmentedBar(
                              groupX,
                              singleW,
                              point.value,
                              "var(--nb-accent)",
                              isActive ? 1 : 0.88,
                            )}
                            {renderSegmentedBar(
                              groupX + singleW + barGap,
                              singleW,
                              point.secondaryValue,
                              "var(--nb-muted)",
                              isActive ? 0.95 : 0.65,
                            )}
                          </g>
                        );
                      }

                      return (
                        <g key={point.label}>
                          {renderSegmentedBar(
                            groupX,
                            groupW,
                            point.value,
                            isActive ? "var(--nb-fg)" : "var(--nb-accent)",
                            1,
                          )}
                        </g>
                      );
                    })}

                  {/* Line mode */}
                  {chartType === "line" && (
                    <g>
                      {hasSecondary && secondaryPoints.length > 1 && (
                        <path
                          d={buildSteppedPath(secondaryPoints)}
                          fill="none"
                          stroke="var(--nb-muted)"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                      )}
                      {primaryPoints.length > 1 && (
                        <path
                          d={buildSteppedPath(primaryPoints)}
                          fill="none"
                          stroke="var(--nb-accent)"
                          strokeWidth={3}
                        />
                      )}
                      {secondaryPoints.map((pt, idx) => (
                        <rect
                          key={`sec-${idx}`}
                          x={pt.x - 3}
                          y={pt.y - 3}
                          width={6}
                          height={6}
                          fill="var(--nb-muted)"
                        />
                      ))}
                      {primaryPoints.map((pt, idx) => {
                        const isActive = activeIndex === idx;
                        const size = isActive ? 10 : 7;
                        return (
                          <rect
                            key={`pri-${idx}`}
                            x={pt.x - Math.floor(size / 2)}
                            y={pt.y - Math.floor(size / 2)}
                            width={size}
                            height={size}
                            fill={isActive ? "var(--nb-fg)" : "var(--nb-accent)"}
                            stroke="var(--nb-surface)"
                            strokeWidth={1.5}
                          />
                        );
                      })}
                    </g>
                  )}
                </svg>

                {/* Accessible interactive hit-target columns */}
                {interactive && (
                  <div className="absolute inset-0 flex">
                    {data.map((point, i) => {
                      const labelText = `${point.label}: ${point.value}${unit}`;
                      return (
                        <button
                          key={`${point.label}-${i}`}
                          type="button"
                          aria-label={labelText}
                          data-point-index={i}
                          onMouseEnter={() => setActiveIndex(i)}
                          onFocus={() => setActiveIndex(i)}
                          onClick={() => {
                            playSound("blip");
                            setActiveIndex((prev) => (prev === i ? null : i));
                          }}
                          className="h-full flex-1 cursor-pointer bg-transparent p-0 focus-visible:outline-offset-[-2px]"
                        />
                      );
                    })}
                  </div>
                )}

                {/* Crisp pixel tooltip */}
                {activePoint && activeIndex !== null && (
                  <div
                    role="tooltip"
                    data-slot="chart-tooltip"
                    className="nb-frame pointer-events-none absolute top-1 z-10 flex min-w-[120px] flex-col gap-0.5 px-2.5 py-1.5 text-[11px]"
                    style={{
                      left:
                        activeIndex > data.length / 2
                          ? undefined
                          : `${Math.min(72, Math.max(2, ((activeIndex + 0.5) / data.length) * 100))}%`,
                      right:
                        activeIndex > data.length / 2
                          ? `${Math.min(72, Math.max(2, ((data.length - activeIndex - 0.5) / data.length) * 100))}%`
                          : undefined,
                    }}
                  >
                    <div
                      className="nb-font-display font-bold uppercase"
                      style={{ color: "var(--nb-fg)" }}
                    >
                      {activePoint.label}
                    </div>
                    <div className="flex items-center justify-between gap-3 nb-font-mono tabular-nums">
                      <span style={{ color: "var(--nb-muted)" }}>Value</span>
                      <strong style={{ color: "var(--nb-accent)" }}>
                        {activePoint.value}
                        {unit}
                      </strong>
                    </div>
                    {typeof activePoint.secondaryValue === "number" && (
                      <div className="flex items-center justify-between gap-3 nb-font-mono tabular-nums">
                        <span style={{ color: "var(--nb-muted)" }}>Prev</span>
                        <span style={{ color: "var(--nb-fg)" }}>
                          {activePoint.secondaryValue}
                          {unit}
                        </span>
                      </div>
                    )}
                    {activeDelta !== null && (
                      <div className="flex items-center justify-between gap-3 nb-font-mono tabular-nums">
                        <span style={{ color: "var(--nb-muted)" }}>Delta</span>
                        <span
                          style={{
                            color:
                              activeDelta >= 0
                                ? "var(--nb-success)"
                                : "var(--nb-danger)",
                          }}
                        >
                          {activeDelta >= 0 ? "+" : ""}
                          {activeDelta}
                          {unit}
                        </span>
                      </div>
                    )}
                    {activePoint.meta && (
                      <div
                        className="mt-0.5 text-[10px]"
                        style={{ color: "var(--nb-muted)" }}
                      >
                        {activePoint.meta}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* X-axis labels */}
            <div className="flex gap-2">
              <div className="w-8 shrink-0" aria-hidden="true" />
              <div className="flex flex-1">
                {data.map((point, i) => (
                  <div
                    key={`${point.label}-${i}`}
                    className="flex-1 truncate text-center text-[10px]"
                    style={{
                      color:
                        activeIndex === i ? "var(--nb-accent)" : "var(--nb-muted)",
                      fontWeight: activeIndex === i ? 700 : 400,
                    }}
                  >
                    {point.label}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
