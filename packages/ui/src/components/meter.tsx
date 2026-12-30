/**
 * @registry
 * name="meter"
 * type="ui"
 * title="Pixel Meter"
 * description="Semantic 3-zone segmented pixel meter (optimal / warn / critical) for HP, Mana, CPU, or quota with role='meter', zone badge, and tabular-nums."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type PixelMeterZone = "optimal" | "warn" | "critical";
export type PixelMeterSize = "sm" | "md" | "lg";

export interface PixelMeterProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** Current measured value. */
  value: number;
  /** Minimum scale bound. Defaults to 0. */
  min?: number;
  /** Maximum scale bound. Defaults to 100. */
  max?: number;
  /** Lower threshold separating zones. Defaults to 30. */
  low?: number;
  /** Upper threshold separating zones. Defaults to 75. */
  high?: number;
  /** Target optimal value (HTML <meter> semantics: high optimum = HP/Mana; low optimum = CPU/Heat). Defaults to max. */
  optimum?: number;
  /** Number of discrete pixel LED blocks. Defaults to 16. */
  segments?: number;
  /** Visible metric label (e.g. "HP", "CPU Load", "Storage"). */
  label?: React.ReactNode;
  /** Optional unit suffix (e.g. "%", "°C", "MB"). */
  unit?: string;
  /** Displays the text zone badge alongside the value so color is never the sole cue. Defaults to true. */
  showZoneBadge?: boolean;
  /** Custom human-readable labels for each semantic zone. */
  zoneLabels?: Partial<Record<PixelMeterZone, string>>;
  /** Bar height size preset. Defaults to "md". */
  size?: PixelMeterSize;
  /** Accessible label fallback when `label` is omitted. */
  "aria-label"?: string;
}

const SIZE_HEIGHT: Record<PixelMeterSize, string> = {
  sm: "h-4",
  md: "h-5",
  lg: "h-6",
};

const ZONE_COLOR: Record<PixelMeterZone, string> = {
  optimal: "var(--nb-success)",
  warn: "var(--nb-warning)",
  critical: "var(--nb-danger)",
};

const DEFAULT_ZONE_LABELS: Record<PixelMeterZone, string> = {
  optimal: "OK",
  warn: "WARN",
  critical: "CRIT",
};

export function resolveMeterZone(
  value: number,
  low: number,
  high: number,
  optimum: number,
): PixelMeterZone {
  if (optimum >= high) {
    // Higher is better (HP, Mana, Battery, Uptime)
    if (value >= high) return "optimal";
    if (value >= low) return "warn";
    return "critical";
  }
  if (optimum <= low) {
    // Lower is better (CPU, Memory, Heat, Latency)
    if (value <= low) return "optimal";
    if (value <= high) return "warn";
    return "critical";
  }
  // Middle range [low, high] is optimal
  if (value >= low && value <= high) return "optimal";
  return "warn";
}

export function PixelMeter({
  value,
  min = 0,
  max = 100,
  low = 30,
  high = 75,
  optimum,
  segments = 16,
  label,
  unit = "%",
  showZoneBadge = true,
  zoneLabels,
  size = "md",
  "aria-label": ariaLabel,
  className,
  ref,
  ...props
}: PixelMeterProps) {
  const safeSpan = Math.max(1e-6, max - min);
  const clamped = Math.min(max, Math.max(min, value));
  const ratio = (clamped - min) / safeSpan;
  const resolvedOptimum = optimum ?? max;
  const zone = resolveMeterZone(clamped, low, high, resolvedOptimum);
  const zoneText = zoneLabels?.[zone] ?? DEFAULT_ZONE_LABELS[zone];
  const totalSegments = Math.max(4, Math.min(32, Math.floor(segments)));
  const filledSegments = Math.round(ratio * totalSegments);
  const zoneColor = ZONE_COLOR[zone];
  const formattedVal = `${Math.round(clamped * 10) / 10}${unit}`;

  return (
    <div
      ref={ref}
      role="meter"
      aria-label={ariaLabel ?? (typeof label === "string" ? label : "Meter")}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={`${formattedVal} (${zone})`}
      data-slot="pixel-meter"
      data-zone={zone}
      className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center justify-between gap-2 text-xs">
        <span className="nb-font-display min-w-0 truncate font-bold uppercase tracking-wide text-[var(--nb-fg)]">
          {label ?? ariaLabel ?? "Meter"}
        </span>
        <span className="inline-flex shrink-0 items-center gap-2">
          {showZoneBadge && (
            <span
              data-slot="pixel-meter-zone"
              className="nb-font-mono border px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none"
              style={{
                borderColor: zoneColor,
                color: zoneColor,
                backgroundColor: `color-mix(in srgb, ${zoneColor} 12%, var(--nb-surface))`,
              }}
            >
              {zoneText}
            </span>
          )}
          <span className="nb-font-mono font-bold tabular-nums text-[var(--nb-fg)]">
            {formattedVal}
          </span>
        </span>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "nb-inset grid w-full gap-0.5 bg-[var(--nb-surface-alt)] p-0.5",
          SIZE_HEIGHT[size],
        )}
        style={{
          gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: totalSegments }, (_, index) => {
          const isFilled = index < filledSegments;
          return (
            <span
              key={index}
              className={cn(
                "block h-full w-full transition-colors duration-150 motion-reduce:transition-none",
                !isFilled && "bg-[var(--nb-border)]/15",
              )}
              style={isFilled ? { backgroundColor: zoneColor } : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
