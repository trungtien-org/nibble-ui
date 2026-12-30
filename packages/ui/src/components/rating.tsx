/**
 * @registry
 * name="rating"
 * type="ui"
 * title="Pixel Rating"
 * description="Interactive pixel heart, star, or EXP-pip rating slider with half-step precision, arrow-key support, and crisp 16x16 SVG sprites."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type PixelRatingVariant = "heart" | "star" | "exp";
export type PixelRatingSize = "sm" | "md" | "lg";

export interface PixelRatingProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onChange"> {
  /** Controlled rating value (0..max). */
  value?: number;
  /** Uncontrolled initial rating value. Defaults to 0. */
  defaultValue?: number;
  /** Called whenever rating changes. */
  onValueChange?: (value: number) => void;
  /** Total number of rating pips. Defaults to 5. */
  max?: number;
  /** Enables 0.5 step selection via pointer half-click and keyboard arrows. */
  allowHalf?: boolean;
  /** Visual pixel glyph style. Defaults to "heart". */
  variant?: PixelRatingVariant;
  /** Icon size preset. Defaults to "md". */
  size?: PixelRatingSize;
  /** Prevents modification while preserving screen-reader value semantics. */
  readOnly?: boolean;
  /** Disables interaction and dims the control. */
  disabled?: boolean;
  /** Displays numeric tabular readout next to the pips (e.g. "4.5 / 5"). */
  showValue?: boolean;
  /** Plays 8-bit blip/confirm sound on selection. Defaults to true. */
  sound?: boolean;
  /** Accessible name for the rating slider. */
  "aria-label"?: string;
}

const SIZE_PX: Record<PixelRatingSize, number> = {
  sm: 16,
  md: 22,
  lg: 28,
};

const VARIANT_FILL: Record<PixelRatingVariant, string> = {
  heart: "var(--nb-danger)",
  star: "var(--nb-warning)",
  exp: "var(--nb-success)",
};

function RatingGlyph({
  variant,
  fillState,
  sizePx,
}: {
  variant: PixelRatingVariant;
  fillState: "full" | "half" | "empty";
  sizePx: number;
}) {
  const fillColor = VARIANT_FILL[variant];
  const emptyColor = "var(--nb-surface-alt)";
  const outlineColor = "var(--nb-border)";
  const clipId = React.useId();

  const renderShape = (color: string) => {
    if (variant === "heart") {
      return (
        <path
          fill={color}
          d="M3 3h3v1h1v1h2V4h1V3h3v1h1v4h-1v2h-2v2H9v2H7v-2H5v-2H3V8H2V4h1z"
        />
      );
    }
    if (variant === "star") {
      return (
        <path
          fill={color}
          d="M7 1h2v3h1v1h4v2h-2v2h-1v2h1v3h-2v-1H9v-1H7v1H6v1H4v-3h1V9H4V7H2V5h4V4h1z"
        />
      );
    }
    // EXP diamond gem pip
    return (
      <path
        fill={color}
        d="M7 2h2v2h2v2h2v4h-2v2H9v2H7v-2H5v-2H3V6h2V4h2z"
      />
    );
  };

  const renderOutline = () => {
    if (variant === "heart") {
      return (
        <path
          fill={outlineColor}
          d="M3 2h3v1h1v1h2V3h1V2h3v1h1v1h1v4h-1v2h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3v-1H2V8H1V4h1V3h1zm0 1v1H2v4h1v2h2v2h2v2h2v-2h2v-2h2V8h1V4h-1V3h-3v1H9v1H7V4H6V3z"
        />
      );
    }
    if (variant === "star") {
      return (
        <path
          fill={outlineColor}
          d="M7 0h2v3h1v1h5v3h-2v2h-1v2h1v4h-3v-1H9v-1H7v1H6v1H3v-4h1V9H3V7H1V4h5V3h1zm0 1v3H6v1H2v2h2v2h1v2H4v3h2v-1h1v-1h2v1h1v1h2v-3h-1V9h1V7h2V5h-4V4H9V1z"
        />
      );
    }
    return (
      <path
        fill={outlineColor}
        d="M7 1h2v1h2v2h2v2h1v4h-1v2h-2v2H9v1H7v-1H5v-2H3v-2H2V6h1V4h2V2h2zm0 1v2H5v2H3v4h2v2h2v2h2v-2h2v-2h2V6h-2V4H9V2z"
      />
    );
  };

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="nb-pixelated block shrink-0"
    >
      {fillState === "half" && (
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="8" height="16" />
          </clipPath>
        </defs>
      )}
      {renderShape(fillState === "full" ? fillColor : emptyColor)}
      {fillState === "half" && (
        <g clipPath={`url(#${clipId})`}>{renderShape(fillColor)}</g>
      )}
      {renderOutline()}
    </svg>
  );
}

export function PixelRating({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  allowHalf = false,
  variant = "heart",
  size = "md",
  readOnly = false,
  disabled = false,
  showValue = false,
  sound = true,
  "aria-label": ariaLabel = "Rating",
  className,
  ref,
  ...props
}: PixelRatingProps) {
  const { playSound } = usePixelSound();
  const safeMax = Math.max(1, Math.floor(max));
  const step = allowHalf ? 0.5 : 1;
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(
    Math.min(safeMax, Math.max(0, defaultValue)),
  );
  const [hoverValue, setHoverValue] = React.useState<number | null>(null);

  const currentValue = Math.min(
    safeMax,
    Math.max(0, isControlled ? value : internalValue),
  );
  const displayValue = hoverValue ?? currentValue;
  const interactive = !readOnly && !disabled;

  const commit = (nextRaw: number) => {
    if (!interactive) return;
    const clamped = Math.min(safeMax, Math.max(0, Math.round(nextRaw * 2) / 2));
    const snapped = allowHalf ? clamped : Math.round(clamped);
    if (snapped !== currentValue) {
      if (!isControlled) setInternalValue(snapped);
      if (sound) playSound(snapped === safeMax ? "confirm" : "blip");
      onValueChange?.(snapped);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      commit(currentValue + step);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      commit(currentValue - step);
    } else if (event.key === "Home") {
      event.preventDefault();
      commit(0);
    } else if (event.key === "End") {
      event.preventDefault();
      commit(safeMax);
    }
  };

  const resolvePointerValue = (
    index: number,
    event: React.MouseEvent<HTMLButtonElement>,
  ): number => {
    if (!allowHalf) return index + 1;
    const rect = event.currentTarget.getBoundingClientRect();
    const isLeftHalf = rect.width > 0 && event.clientX - rect.left < rect.width / 2;
    return isLeftHalf ? index + 0.5 : index + 1;
  };

  const sizePx = SIZE_PX[size];

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={currentValue}
      aria-valuetext={`${currentValue} out of ${safeMax}`}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      data-slot="pixel-rating"
      data-variant={variant}
      data-value={currentValue}
      onKeyDown={handleKeyDown}
      onMouseLeave={() => setHoverValue(null)}
      className={cn(
        "inline-flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        disabled && "opacity-50",
        className,
      )}
      {...props}
    >
      <div className="inline-flex items-center gap-1">
        {Array.from({ length: safeMax }, (_, index) => {
          const fillState: "full" | "half" | "empty" =
            displayValue >= index + 1
              ? "full"
              : allowHalf && displayValue >= index + 0.5
                ? "half"
                : "empty";

          return (
            <button
              key={index}
              type="button"
              tabIndex={-1}
              disabled={!interactive}
              aria-label={`Set rating to ${index + 1}`}
              onMouseMove={(e) => {
                if (!interactive) return;
                setHoverValue(resolvePointerValue(index, e));
              }}
              onClick={(e) => {
                if (!interactive) return;
                const next = resolvePointerValue(index, e);
                commit(next === currentValue ? Math.max(0, next - step) : next);
              }}
              className={cn(
                "nb-tactile-chip nb-touch-target inline-flex items-center justify-center p-0.5",
                interactive ? "cursor-pointer" : "cursor-default",
              )}
            >
              <RatingGlyph
                variant={variant}
                fillState={fillState}
                sizePx={sizePx}
              />
            </button>
          );
        })}
      </div>

      {showValue && (
        <span
          data-slot="pixel-rating-value"
          className="nb-font-mono text-xs font-bold tabular-nums text-[var(--nb-muted)]"
        >
          {allowHalf ? currentValue.toFixed(1) : currentValue}/{safeMax}
        </span>
      )}
    </div>
  );
}
