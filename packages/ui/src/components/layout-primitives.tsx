/**
 * @registry
 * name="layout-primitives"
 * type="ui"
 * title="Layout & Marker Primitives"
 * description="AspectRatio frame, labeled pixel Divider, and dotted PixelMarker text highlight."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface AspectRatioProps extends React.ComponentPropsWithRef<"div"> {
  /** Width-to-height ratio (e.g. 16/9, 4/3, 1). Defaults to 16 / 9. */
  ratio?: number;
}

export function AspectRatio({
  ratio = 16 / 9,
  className,
  style,
  children,
  ref,
  ...props
}: AspectRatioProps) {
  return (
    <div
      ref={ref}
      data-slot="aspect-ratio"
      data-ratio={String(ratio)}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    >
      {children}
    </div>
  );
}

export type DividerOrientation = "horizontal" | "vertical";
export type DividerVariant = "solid" | "dashed" | "dotted" | "pixel";

export interface DividerProps extends React.ComponentPropsWithRef<"div"> {
  /** Axis orientation. Defaults to "horizontal". */
  orientation?: DividerOrientation;
  /** Line style treatment. Defaults to "solid". */
  variant?: DividerVariant;
  /** Optional centered inline label (horizontal orientation). */
  label?: React.ReactNode;
}

const HORIZONTAL_LINE_CLASSES: Record<Exclude<DividerVariant, "pixel">, string> = {
  solid: "border-t-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)]",
  dashed: "border-t-[length:var(--nb-border-width)] border-dashed border-[var(--nb-border)]",
  dotted: "border-t-[length:var(--nb-border-width)] border-dotted border-[var(--nb-border)]",
};

const VERTICAL_LINE_CLASSES: Record<Exclude<DividerVariant, "pixel">, string> = {
  solid: "border-l-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)]",
  dashed: "border-l-[length:var(--nb-border-width)] border-dashed border-[var(--nb-border)]",
  dotted: "border-l-[length:var(--nb-border-width)] border-dotted border-[var(--nb-border)]",
};

export function Divider({
  orientation = "horizontal",
  variant = "solid",
  label,
  className,
  style,
  ref,
  ...props
}: DividerProps) {
  const isVertical = orientation === "vertical";

  const pixelHorizontalStyle: React.CSSProperties = {
    height: "var(--nb-border-width)",
    backgroundImage:
      "repeating-linear-gradient(to right, var(--nb-border) 0px, var(--nb-border) 4px, transparent 4px, transparent 8px)",
  };

  const pixelVerticalStyle: React.CSSProperties = {
    width: "var(--nb-border-width)",
    backgroundImage:
      "repeating-linear-gradient(to bottom, var(--nb-border) 0px, var(--nb-border) 4px, transparent 4px, transparent 8px)",
  };

  if (isVertical) {
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation="vertical"
        data-slot="divider"
        data-orientation="vertical"
        data-variant={variant}
        className={cn(
          "inline-block shrink-0 self-stretch",
          variant !== "pixel" && VERTICAL_LINE_CLASSES[variant],
          className,
        )}
        style={variant === "pixel" ? { ...pixelVerticalStyle, ...style } : style}
        {...props}
      />
    );
  }

  if (label !== undefined && label !== null) {
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation="horizontal"
        data-slot="divider"
        data-orientation="horizontal"
        data-variant={variant}
        className={cn("flex w-full items-center gap-3", className)}
        style={style}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn("flex-1", variant !== "pixel" && HORIZONTAL_LINE_CLASSES[variant])}
          style={variant === "pixel" ? pixelHorizontalStyle : undefined}
        />
        <span className="nb-font-display shrink-0 text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={cn("flex-1", variant !== "pixel" && HORIZONTAL_LINE_CLASSES[variant])}
          style={variant === "pixel" ? pixelHorizontalStyle : undefined}
        />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      data-slot="divider"
      data-orientation="horizontal"
      data-variant={variant}
      className={cn("w-full shrink-0", variant !== "pixel" && HORIZONTAL_LINE_CLASSES[variant], className)}
      style={variant === "pixel" ? { ...pixelHorizontalStyle, ...style } : style}
      {...props}
    />
  );
}

export type PixelMarkerTone = "accent" | "info" | "success" | "warning" | "danger";
export type PixelMarkerVariant = "underline" | "highlight" | "badge";

export interface PixelMarkerProps extends React.ComponentPropsWithRef<"span"> {
  /** Semantic color tone mapped to Nibble CSS variables. Defaults to "accent". */
  tone?: PixelMarkerTone;
  /** Visual marker presentation. Defaults to "underline". */
  variant?: PixelMarkerVariant;
}

const TONE_VARS: Record<PixelMarkerTone, string> = {
  accent: "var(--nb-accent)",
  info: "var(--nb-info)",
  success: "var(--nb-success)",
  warning: "var(--nb-warning)",
  danger: "var(--nb-danger)",
};

export function PixelMarker({
  tone = "accent",
  variant = "underline",
  className,
  style,
  children,
  ref,
  ...props
}: PixelMarkerProps) {
  const markerVar = TONE_VARS[tone];
  const mergedStyle: React.CSSProperties = {
    ["--nb-marker-color" as string]: markerVar,
    ...(variant === "underline"
      ? {
          backgroundImage:
            "repeating-linear-gradient(to right, var(--nb-marker-color) 0px, var(--nb-marker-color) 3px, transparent 3px, transparent 6px)",
          backgroundSize: "100% var(--nb-border-width)",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "left bottom",
        }
      : undefined),
    ...style,
  };

  return (
    <span
      ref={ref}
      data-slot="pixel-marker"
      data-tone={tone}
      data-variant={variant}
      className={cn(
        variant === "underline" && "inline pb-[2px] font-medium text-[var(--nb-fg)]",
        variant === "highlight" &&
          "inline border-b-[length:var(--nb-border-width)] border-[var(--nb-marker-color)] bg-[color-mix(in_srgb,var(--nb-marker-color)_22%,transparent)] px-1 py-0.5 text-[var(--nb-fg)]",
        variant === "badge" &&
          "nb-font-display inline-flex items-center border border-[var(--nb-marker-color)] bg-[color-mix(in_srgb,var(--nb-marker-color)_16%,transparent)] px-1.5 py-0.5 text-[0.85em] font-bold leading-none text-[var(--nb-fg)]",
        className,
      )}
      style={mergedStyle}
      {...props}
    >
      {children}
    </span>
  );
}
