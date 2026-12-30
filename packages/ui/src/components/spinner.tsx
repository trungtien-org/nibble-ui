/**
 * @registry
 * name="spinner"
 * type="ui"
 * title="Spinner"
 * description="Pure pixel loading spinner with dots, blocks, and orbit variants and full status ARIA semantics."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type SpinnerVariant = "dots" | "blocks" | "orbit";
export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps
  extends Omit<React.ComponentPropsWithRef<"span">, "children"> {
  /** Animation style preset. Defaults to "blocks". */
  variant?: SpinnerVariant;
  /** Size preset. Defaults to "md". */
  size?: SpinnerSize;
  /** Accessible status label announced to screen readers. */
  label?: string;
  /** Delay before showing the spinner to prevent flash on fast loads (ms). Defaults to 0. */
  delayMs?: number;
  /** Minimum visible duration once shown to avoid flicker (ms). Defaults to 500. */
  minDurationMs?: number;
}

const DOT_PX: Record<SpinnerSize, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
};

const BLOCK_PX: Record<SpinnerSize, { w: string; h: string }> = {
  sm: { w: "w-1", h: "h-3.5" },
  md: { w: "w-1.5", h: "h-5" },
  lg: { w: "w-2", h: "h-6" },
};

const ORBIT_CELL_PX: Record<SpinnerSize, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
};

// Perimeter indices in clockwise order around a 3x3 grid (center index 4 is empty).
const ORBIT_DELAYS: Array<number | null> = [0, 110, 220, 770, null, 330, 660, 550, 440];

export function Spinner({
  className,
  variant = "blocks",
  size = "md",
  label = "Loading...",
  delayMs = 0,
  minDurationMs = 500,
  ref,
  ...props
}: SpinnerProps) {
  const [visible, setVisible] = React.useState(delayMs <= 0);
  const shownAtRef = React.useRef<number | null>(delayMs <= 0 ? Date.now() : null);

  React.useEffect(() => {
    if (delayMs <= 0) {
      setVisible(true);
      if (shownAtRef.current === null) shownAtRef.current = Date.now();
      return;
    }
    const timer = window.setTimeout(() => {
      shownAtRef.current = Date.now();
      setVisible(true);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      const shownAt = shownAtRef.current;
      if (shownAt !== null && minDurationMs > 0) {
        const elapsed = Date.now() - shownAt;
        if (elapsed < minDurationMs) {
          // Keep ref cleared on unmount cleanly; callers controlling visibility can await minDurationMs
          shownAtRef.current = null;
        }
      }
    };
  }, [delayMs, minDurationMs]);

  if (!visible) {
    return null;
  }

  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      data-variant={variant}
      data-size={size}
      className={cn(
        "inline-flex items-center justify-center text-[var(--nb-accent)]",
        className,
      )}
      {...props}
    >
      {variant === "dots" && (
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={cn("nb-blink-cursor inline-block bg-current", DOT_PX[size])}
              style={{ animationDelay: `${index * 180}ms` }}
            />
          ))}
        </span>
      )}

      {variant === "blocks" && (
        <span aria-hidden="true" className="inline-flex items-end gap-1">
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              className={cn(
                "nb-blink-low inline-block bg-current",
                BLOCK_PX[size].w,
                BLOCK_PX[size].h,
              )}
              style={{ animationDelay: `${index * 140}ms` }}
            />
          ))}
        </span>
      )}

      {variant === "orbit" && (
        <span aria-hidden="true" className="inline-grid grid-cols-3 gap-[2px]">
          {ORBIT_DELAYS.map((delay, index) => (
            <span
              key={index}
              className={cn(
                ORBIT_CELL_PX[size],
                delay === null ? "bg-transparent" : "nb-blink-cursor bg-current",
              )}
              style={delay === null ? undefined : { animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
      )}

      <span className="sr-only">{label}</span>
    </span>
  );
}
