/**
 * @registry
 * name="stat-bar"
 * type="block"
 * title="Stat Bar"
 * description="Segmented pixel HP/MP/XP/custom meter with automatic low-threshold warning color and stepped pixel blink."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { BoltIcon, HeartIcon, StarIcon } from "../icons";

export type StatBarKind = "hp" | "mp" | "xp" | "custom";

export interface StatBarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  label: string;
  value: number;
  max: number;
  kind?: StatBarKind;
  segments?: number;
  lowThreshold?: number;
  icon?: React.ReactNode;
  showNumbers?: boolean;
  className?: string;
}

function getDefaultIcon(kind: StatBarKind): React.ReactNode {
  switch (kind) {
    case "hp":
      return <HeartIcon size={14} />;
    case "mp":
      return <BoltIcon size={14} />;
    case "xp":
      return <StarIcon size={14} />;
    case "custom":
    default:
      return null;
  }
}

function getFillColor(kind: StatBarKind, isLow: boolean): string {
  if (isLow) return "var(--nb-danger)";
  switch (kind) {
    case "hp":
      return "var(--nb-success)";
    case "mp":
      return "var(--nb-info)";
    case "xp":
      return "var(--nb-warning)";
    case "custom":
    default:
      return "var(--nb-accent)";
  }
}

/**
 * Segmented pixel stat bar (HP/MP/XP/custom) with automatic low-threshold warning state and blink.
 */
export function StatBar({
  label,
  value,
  max,
  kind = "custom",
  segments = 10,
  lowThreshold = 0.25,
  icon,
  showNumbers = true,
  className,
  ...rest
}: StatBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clampedValue = Math.max(0, Math.min(value, max > 0 ? max : 0));
  const ratio = max > 0 ? clampedValue / safeMax : 0;
  const segmentCount = Math.max(1, Math.round(segments));
  const filledCount =
    ratio === 0
      ? 0
      : Math.min(segmentCount, Math.max(1, Math.round(ratio * segmentCount)));

  const isLow = kind !== "xp" && ratio <= lowThreshold;
  const fillColor = getFillColor(kind, isLow);
  const resolvedIcon = icon === undefined ? getDefaultIcon(kind) : icon;

  return (
    <div
      data-nibble-block="stat-bar"
      data-kind={kind}
      data-low={isLow ? "true" : "false"}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clampedValue}
      aria-valuetext={`${clampedValue} / ${max}${isLow ? " (low)" : ""}`}
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...rest}
    >
      <div className="flex items-center justify-between gap-2 text-xs leading-none">
        <div
          className={cn(
            "nb-font-display flex items-center gap-1.5 font-bold uppercase tracking-wider",
            isLow && "nb-blink-low",
          )}
          style={isLow ? { color: "var(--nb-danger)" } : undefined}
        >
          {resolvedIcon !== null && (
            <span
              className="inline-flex shrink-0"
              style={{ color: fillColor }}
              aria-hidden="true"
            >
              {resolvedIcon}
            </span>
          )}
          <span>{label}</span>
        </div>

        {showNumbers && (
          <span
            data-slot="numbers"
            className="nb-font-mono font-bold tabular-nums"
            style={{ color: isLow ? "var(--nb-danger)" : "var(--nb-fg)" }}
          >
            {clampedValue}/{max}
          </span>
        )}
      </div>

      <div
        data-slot="track"
        className="nb-inset flex w-full gap-1 bg-[var(--nb-surface-alt)] p-1"
      >
        {Array.from({ length: segmentCount }, (_, index) => {
          const filled = index < filledCount;
          return (
            <span
              key={index}
              data-slot="segment"
              data-filled={filled ? "true" : "false"}
              aria-hidden="true"
              className={cn(
                "h-3.5 flex-1 transition-colors duration-100",
                filled && isLow && "nb-blink-low",
                !filled && "opacity-25",
              )}
              style={{
                backgroundColor: filled ? fillColor : "var(--nb-muted)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
