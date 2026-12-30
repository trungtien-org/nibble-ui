/**
 * @registry
 * name="skeleton"
 * type="ui"
 * title="Skeleton & Empty State"
 * description="Reduced-motion-safe pixel Skeleton loaders (rect, text, avatar, card) and crisp grid-backed EmptyState component."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

/* -------------------------------------------------------------------------- */
/*                                  Skeleton                                  */
/* -------------------------------------------------------------------------- */

export type SkeletonVariant = "rect" | "text" | "avatar" | "card";

export interface SkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /** Shape preset. Defaults to "rect". */
  variant?: SkeletonVariant;
  /** Number of text lines rendered when variant="text". Defaults to 3. */
  lines?: number;
  /** Optional explicit width (CSS value or px number). */
  width?: number | string;
  /** Optional explicit height (CSS value or px number). */
  height?: number | string;
  /** Enables pixel-stepped blinking pulse (respects prefers-reduced-motion). Defaults to true. */
  animated?: boolean;
}

function toCssSize(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

export function Skeleton({
  variant = "rect",
  lines = 3,
  width,
  height,
  animated = true,
  className,
  style,
  ref,
  ...props
}: SkeletonProps) {
  const pulseClass = animated ? "nb-blink-low motion-reduce:animate-none" : "";
  const blockClass = cn(
    "border border-[var(--nb-border)]/25 bg-[var(--nb-surface-alt)]",
    pulseClass,
  );
  const inlineSize: React.CSSProperties = {
    width: toCssSize(width),
    height: toCssSize(height),
    ...style,
  };

  if (variant === "text") {
    const safeLines = Math.max(1, Math.floor(lines));
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="skeleton"
        data-variant="text"
        style={inlineSize}
        className={cn("flex w-full flex-col gap-2", className)}
        {...props}
      >
        {Array.from({ length: safeLines }, (_, idx) => (
          <div
            key={idx}
            data-slot="skeleton-line"
            style={animated ? { animationDelay: `${idx * 120}ms` } : undefined}
            className={cn(
              blockClass,
              "h-3.5",
              idx === safeLines - 1 && safeLines > 1 ? "w-2/3" : "w-full",
            )}
          />
        ))}
      </div>
    );
  }

  if (variant === "avatar") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="skeleton"
        data-variant="avatar"
        style={inlineSize}
        className={cn(blockClass, "h-12 w-12 shrink-0", className)}
        {...props}
      />
    );
  }

  if (variant === "card") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="skeleton"
        data-variant="card"
        style={inlineSize}
        className={cn(
          "nb-frame flex w-full flex-col gap-3 bg-[var(--nb-surface)] p-4",
          className,
        )}
        {...props}
      >
        <div className="flex items-center gap-3">
          <div className={cn(blockClass, "h-10 w-10 shrink-0")} />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className={cn(blockClass, "h-3.5 w-1/2")} />
            <div className={cn(blockClass, "h-3 w-1/3")} />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className={cn(blockClass, "h-3 w-full")} />
          <div className={cn(blockClass, "h-3 w-5/6")} />
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <div className={cn(blockClass, "h-8 w-20")} />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-variant="rect"
      style={inlineSize}
      className={cn(blockClass, "h-16 w-full", className)}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                SkeletonSlot                                */
/* -------------------------------------------------------------------------- */

export interface SkeletonSlotProps extends React.ComponentPropsWithRef<"div"> {
  /** Controls whether the skeleton overlay is shown (true) or the real content (false). */
  loading: boolean;
  /** Skeleton placeholder rendered in the exact same grid cell for zero layout shift. */
  skeleton: React.ReactNode;
}

/**
 * Places `skeleton` and `children` in the same CSS grid cell (`col-start-1 row-start-1`)
 * so toggling `loading` swaps cleanly with zero layout shift.
 */
export function SkeletonSlot({
  loading,
  skeleton,
  className,
  children,
  ref,
  ...props
}: SkeletonSlotProps) {
  return (
    <div
      ref={ref}
      data-slot="skeleton-slot"
      data-loading={loading ? "true" : "false"}
      aria-busy={loading || undefined}
      className={cn("grid min-w-0", className)}
      {...props}
    >
      <div
        aria-hidden={!loading || undefined}
        className={cn(
          "col-start-1 row-start-1 min-w-0 transition-opacity duration-[var(--nb-dur-fast)] motion-reduce:transition-none",
          loading ? "opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      >
        {skeleton}
      </div>
      <div
        aria-hidden={loading || undefined}
        className={cn(
          "col-start-1 row-start-1 min-w-0 transition-opacity duration-[var(--nb-dur-fast)] motion-reduce:transition-none",
          loading ? "pointer-events-none invisible opacity-0" : "opacity-100",
        )}
      >
        {children}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 EmptyState                                 */
/* -------------------------------------------------------------------------- */
// Re-exported for backwards compatibility; standalone registry item lives in ./empty-state.
export { EmptyState, type EmptyStateProps } from "./empty-state";
