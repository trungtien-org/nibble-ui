/**
 * @registry
 * name="progress"
 * type="ui"
 * title="Progress"
 * description="Segmented or continuous pixel progress bar with semantic variants and full progressbar ARIA attributes."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type ProgressVariant = "accent" | "success" | "warning" | "danger";

export interface ProgressProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** Current progress value. */
  value: number;
  /** Maximum progress value. Defaults to 100. */
  max?: number;
  /** Number of discrete pixel cells when segmented is true. Defaults to 12. */
  segments?: number;
  /** Renders discrete pixel cells instead of a continuous bar. Defaults to true. */
  segmented?: boolean;
  /** Semantic fill color token. Defaults to "accent". */
  variant?: ProgressVariant;
  /** Displays the rounded percentage readout above the bar. */
  showValue?: boolean;
  /** Accessible label for the progressbar (also rendered visibly). */
  label?: string;
}

const VARIANT_FILL_VARS: Record<ProgressVariant, string> = {
  accent: "var(--nb-accent)",
  success: "var(--nb-success)",
  warning: "var(--nb-warning)",
  danger: "var(--nb-danger)",
};

export function Progress({
  className,
  value,
  max = 100,
  segments = 12,
  segmented = true,
  variant = "accent",
  showValue = false,
  label,
  ref,
  ...props
}: ProgressProps) {
  const labelId = React.useId();
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const clamped = Number.isFinite(value)
    ? Math.min(safeMax, Math.max(0, value))
    : 0;
  const ratio = clamped / safeMax;
  const percent = Math.round(ratio * 100);
  const safeSegments = Math.max(1, Math.floor(segments));
  const filledSegments =
    clamped <= 0
      ? 0
      : clamped >= safeMax
        ? safeSegments
        : Math.round(ratio * safeSegments);
  const fillColor = VARIANT_FILL_VARS[variant];

  return (
    <div ref={ref} className={cn("flex w-full flex-col gap-1.5", className)} {...props}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span
              id={labelId}
              className="nb-font-display font-bold tracking-wide text-[var(--nb-fg)]"
            >
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && (
            <span className="nb-font-mono font-bold tabular-nums text-[var(--nb-muted)]">
              {percent}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-labelledby={label ? labelId : undefined}
        data-segmented={segmented ? "true" : "false"}
        data-variant={variant}
        className={cn(
          "nb-inset h-5 w-full overflow-hidden",
          segmented ? "flex items-stretch gap-1 p-1" : "p-0.5",
        )}
      >
        {segmented ? (
          Array.from({ length: safeSegments }, (_, index) => {
            const filled = index < filledSegments;
            return (
              <span
                key={index}
                data-segment=""
                data-filled={filled ? "true" : "false"}
                className={cn(
                  "h-full flex-1 transition-colors duration-100",
                  !filled && "bg-[var(--nb-surface-alt)] opacity-35",
                )}
                style={
                  filled
                    ? {
                        backgroundColor: fillColor,
                        boxShadow:
                          "inset 1px 1px 0 0 color-mix(in srgb, var(--nb-bevel-light) 35%, transparent), inset -1px -1px 0 0 color-mix(in srgb, var(--nb-bevel-dark) 35%, transparent)",
                      }
                    : undefined
                }
              />
            );
          })
        ) : (
          <span
            data-progress-fill=""
            className="block h-full transition-[width] duration-150 [transition-timing-function:steps(6,end)]"
            style={{
              width: `${ratio * 100}%`,
              backgroundColor: fillColor,
              boxShadow:
                "inset 0 2px 0 0 color-mix(in srgb, var(--nb-bevel-light) 35%, transparent), inset 0 -2px 0 0 color-mix(in srgb, var(--nb-bevel-dark) 30%, transparent)",
            }}
          />
        )}
      </div>
    </div>
  );
}
