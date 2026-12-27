/**
 * @registry
 * name="pixel-art"
 * type="ui"
 * title="Pixel Art Primitives"
 * description="Reusable micro-pixel composition primitives: PixelSprite (static, animated, or multi-layer ASCII sprites), PixelDither (theme-reactive ordered dither and scanline overlays), and PixelFrame (stepped micro-pixel containers)."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import {
  generateDitherSvgDataUri,
  mergePixelLayers,
  pixelsToSvgPaths,
  type PixelDitherPattern,
  type PixelGrid,
  type PixelLayer,
  type PixelPalette,
} from "../lib/pixel-engine";

/* -------------------------------------------------------------------------- */
/* PixelSprite                                                                */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);

    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  return reduced;
}

export interface PixelSpriteProps
  extends Omit<React.ComponentPropsWithRef<"svg">, "children" | "width" | "height"> {
  /** Single static ASCII pixel grid. */
  grid?: PixelGrid;
  /** Multiple animation frames cycled at `fps`. */
  frames?: readonly PixelGrid[];
  /** Multi-layer sprites composited together with optional x/y offsets. */
  layers?: readonly PixelLayer[];
  /** Symbol-to-color mapping used by `grid` or `frames`. */
  palette?: PixelPalette;
  /** Rendered CSS pixel size of each grid cell (default `2`). */
  pixelSize?: 1 | 2 | 3 | 4 | (number & {});
  /** Animation speed in frames per second when `frames` has length > 1 (default `6`). */
  fps?: number;
  /** Mirror horizontally. */
  flipX?: boolean;
  /** Mirror vertically. */
  flipY?: boolean;
  /** Enable/disable frame cycling (default `true`). */
  animated?: boolean;
  /** Accessible label. Sets `role="img"` + `aria-label`; omitted marks SVG `aria-hidden`. */
  label?: string;
}

export function PixelSprite({
  grid,
  frames,
  layers,
  palette,
  pixelSize = 2,
  fps = 6,
  flipX = false,
  flipY = false,
  animated = true,
  label,
  className,
  style,
  ref,
  ...props
}: PixelSpriteProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const hasLayers = Boolean(layers && layers.length > 0);
  const frameCount = hasLayers ? 0 : (frames?.length ?? 0);
  const shouldAnimate = animated && !prefersReducedMotion && frameCount > 1;

  const [frameIndex, setFrameIndex] = React.useState(0);

  React.useEffect(() => {
    if (!shouldAnimate) {
      setFrameIndex(0);
      return;
    }
    const intervalMs = Math.max(16, Math.round(1000 / Math.max(0.1, fps)));
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frameCount);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [shouldAnimate, frameCount, fps]);

  const effectiveFrameIndex = shouldAnimate ? frameIndex % frameCount : 0;

  const resolved = React.useMemo(() => {
    if (layers && layers.length > 0) {
      const merged = mergePixelLayers(layers);
      return pixelsToSvgPaths(merged.grid, merged.palette);
    }
    if (frames && frames.length > 0) {
      const activeFrame = frames[effectiveFrameIndex] ?? frames[0] ?? [];
      return pixelsToSvgPaths(activeFrame, palette ?? {});
    }
    return pixelsToSvgPaths(grid ?? [], palette ?? {});
  }, [layers, frames, effectiveFrameIndex, grid, palette]);

  if (resolved.width === 0 || resolved.height === 0) {
    return null;
  }

  const safePixelSize = Math.max(1, pixelSize);
  const svgWidth = resolved.width * safePixelSize;
  const svgHeight = resolved.height * safePixelSize;

  let flipTransform: string | undefined;
  if (flipX && flipY) {
    flipTransform = `translate(${resolved.width} ${resolved.height}) scale(-1 -1)`;
  } else if (flipX) {
    flipTransform = `translate(${resolved.width} 0) scale(-1 1)`;
  } else if (flipY) {
    flipTransform = `translate(0 ${resolved.height}) scale(1 -1)`;
  }

  const content = resolved.paths.map((group) => (
    <path key={group.color} d={group.d} fill={group.color} />
  ));

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={svgWidth}
      height={svgHeight}
      viewBox={`0 0 ${resolved.width} ${resolved.height}`}
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-nb-sprite=""
      data-nb-sprite-frame={effectiveFrameIndex}
      data-pixel-size={safePixelSize}
      className={cn("nb-pixelated inline-block shrink-0", className)}
      style={{ imageRendering: "pixelated", ...style }}
      {...props}
    >
      {flipTransform ? <g transform={flipTransform}>{content}</g> : content}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* PixelDither                                                                */
/* -------------------------------------------------------------------------- */

export type PixelDitherTone = "fg" | "accent" | "muted";
export type PixelDitherFade = "none" | "top" | "bottom" | "radial";

const DITHER_TONE_VAR: Record<PixelDitherTone, string> = {
  fg: "var(--nb-fg)",
  accent: "var(--nb-accent)",
  muted: "var(--nb-muted)",
};

const DITHER_FADE_MASK: Record<PixelDitherFade, string | undefined> = {
  none: undefined,
  top: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
  bottom: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
  radial: "radial-gradient(ellipse at center, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 75%)",
};

const DITHER_TILE_SIZE: Record<PixelDitherPattern, readonly [number, number]> = {
  bayer4x4: [4, 4],
  bayer2x2: [2, 2],
  checker: [2, 2],
  stipple: [4, 4],
  diagonal: [4, 4],
  scanline: [1, 2],
};

export interface PixelDitherProps extends React.ComponentPropsWithRef<"div"> {
  /** Ordered dither or scanline pattern (default `"bayer4x4"`). */
  pattern?: PixelDitherPattern;
  /** Semantic theme token tint for the micro-pixels (default `"fg"`). */
  tone?: PixelDitherTone;
  /** Layer opacity between `0` and `1` (default `0.18`). */
  opacity?: number;
  /** Integer pixel magnification factor (default `1`). */
  scale?: number;
  /** Directional fade mask applied over the dither layer (default `"none"`). */
  fade?: PixelDitherFade;
}

export function PixelDither({
  pattern = "bayer4x4",
  tone = "fg",
  opacity = 0.18,
  scale = 1,
  fade = "none",
  className,
  style,
  ref,
  ...props
}: PixelDitherProps) {
  const safeScale = Math.max(1, Math.round(scale));
  const safeOpacity = Math.max(0, Math.min(1, opacity));

  const maskDataUri = React.useMemo(
    () => generateDitherSvgDataUri(pattern, "#000000", safeScale, 1),
    [pattern, safeScale],
  );

  const [tileW, tileH] = DITHER_TILE_SIZE[pattern] ?? [4, 4];
  const fadeMask = DITHER_FADE_MASK[fade];

  const wrapperStyle: React.CSSProperties = {
    ...(fadeMask
      ? {
          maskImage: fadeMask,
          WebkitMaskImage: fadeMask,
        }
      : {}),
    ...style,
  };

  const fillStyle: React.CSSProperties = {
    backgroundColor: DITHER_TONE_VAR[tone],
    opacity: safeOpacity,
    imageRendering: "pixelated",
    maskImage: `url("${maskDataUri}")`,
    WebkitMaskImage: `url("${maskDataUri}")`,
    maskRepeat: "repeat",
    WebkitMaskRepeat: "repeat",
    maskSize: `${tileW * safeScale}px ${tileH * safeScale}px`,
    WebkitMaskSize: `${tileW * safeScale}px ${tileH * safeScale}px`,
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-nb-dither={pattern}
      data-nb-dither-tone={tone}
      data-nb-dither-fade={fade}
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={wrapperStyle}
      {...props}
    >
      <div className="h-full w-full" style={fillStyle} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PixelFrame                                                                 */
/* -------------------------------------------------------------------------- */

export type PixelFrameVariant = "notched" | "bevel" | "double" | "brackets" | "crt";
export type PixelFramePadding = "none" | "sm" | "md" | "lg";

const FRAME_PADDING_CLASSES: Record<PixelFramePadding, string> = {
  none: "p-0",
  sm: "p-2.5",
  md: "p-4",
  lg: "p-6",
};

function getFrameVariantStyle(
  variant: PixelFrameVariant,
  step: 1 | 2 | 3,
): React.CSSProperties {
  const s = `calc(var(--nb-px, 1px) * ${step})`;
  const s2 = `calc(var(--nb-px, 1px) * ${step * 2})`;
  const s3 = `calc(var(--nb-px, 1px) * ${step * 3})`;

  switch (variant) {
    case "notched":
      return {
        border: 0,
        boxShadow: [
          `0 calc(${s} * -1) 0 0 var(--nb-border)`,
          `0 ${s} 0 0 var(--nb-border)`,
          `calc(${s} * -1) 0 0 0 var(--nb-border)`,
          `${s} 0 0 0 var(--nb-border)`,
          `inset 0 ${s} 0 0 color-mix(in srgb, var(--nb-bevel-light) 38%, transparent)`,
          `inset ${s} 0 0 0 color-mix(in srgb, var(--nb-bevel-light) 26%, transparent)`,
          `inset 0 calc(${s} * -1) 0 0 color-mix(in srgb, var(--nb-bevel-dark) 35%, transparent)`,
          `${s2} ${s2} 0 0 color-mix(in srgb, var(--nb-shadow-color) 80%, transparent)`,
        ].join(", "),
      };

    case "bevel":
      return {
        border: 0,
        boxShadow: [
          `inset ${s} ${s} 0 0 var(--nb-bevel-light)`,
          `inset calc(${s} * -1) calc(${s} * -1) 0 0 var(--nb-shadow-color)`,
          `inset ${s2} ${s2} 0 0 color-mix(in srgb, var(--nb-surface) 82%, var(--nb-bevel-light))`,
          `inset calc(${s2} * -1) calc(${s2} * -1) 0 0 var(--nb-bevel-dark)`,
        ].join(", "),
      };

    case "double":
      return {
        border: `${s} solid var(--nb-border)`,
        boxShadow: [
          `inset 0 0 0 ${s} var(--nb-surface)`,
          `inset 0 0 0 ${s2} var(--nb-bevel-light)`,
          `inset 0 0 0 ${s3} var(--nb-border)`,
          `${s2} ${s2} 0 0 color-mix(in srgb, var(--nb-shadow-color) 70%, transparent)`,
        ].join(", "),
      };

    case "brackets":
      return {
        border: `var(--nb-px, 1px) solid color-mix(in srgb, var(--nb-border) 28%, transparent)`,
      };

    case "crt":
      return {
        border: `${s} solid var(--nb-border)`,
        boxShadow: [
          `inset 0 0 0 ${s} var(--nb-bevel-dark)`,
          `inset ${s2} ${s2} 0 0 color-mix(in srgb, var(--nb-shadow-color) 42%, transparent)`,
          `inset calc(${s2} * -1) calc(${s2} * -1) 0 0 color-mix(in srgb, var(--nb-bevel-light) 24%, transparent)`,
        ].join(", "),
      };
  }
}

export interface PixelFrameProps extends React.ComponentPropsWithRef<"div"> {
  /** Micro-pixel step multiplier for borders and corner notches (default `1`). */
  step?: 1 | 2 | 3;
  /** Visual pixel frame treatment (default `"notched"`). */
  variant?: PixelFrameVariant;
  /** Overlay a subtle theme-reactive micro-pixel dither behind content (default `false`). */
  ditherBg?: boolean;
  /** Pattern used when `ditherBg` is enabled (default `"bayer4x4"`). */
  ditherPattern?: PixelDitherPattern;
  /** Inner spacing preset (default `"md"`). */
  padding?: PixelFramePadding;
}

export function PixelFrame({
  step = 1,
  variant = "notched",
  ditherBg = false,
  ditherPattern = "bayer4x4",
  padding = "md",
  className,
  style,
  children,
  ref,
  ...props
}: PixelFrameProps) {
  const bracketThick = `calc(var(--nb-px, 1px) * ${step})`;
  const bracketLen = `calc(var(--nb-px, 1px) * ${step * 3 + 4})`;
  const variantStyle = getFrameVariantStyle(variant, step);
  const hasOverlay = ditherBg || variant === "crt";

  return (
    <div
      ref={ref}
      data-nb-frame={variant}
      data-nb-frame-step={step}
      data-nb-frame-padding={padding}
      className={cn(
        "relative bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        FRAME_PADDING_CLASSES[padding],
        className,
      )}
      style={{ ...variantStyle, ...style }}
      {...props}
    >
      {ditherBg ? (
        <PixelDither pattern={ditherPattern} tone="fg" opacity={0.08} />
      ) : null}

      {variant === "crt" ? (
        <PixelDither pattern="scanline" tone="fg" opacity={0.1} />
      ) : null}

      {variant === "brackets" ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0"
            style={{
              width: bracketLen,
              height: bracketLen,
              borderTop: `${bracketThick} solid var(--nb-accent)`,
              borderLeft: `${bracketThick} solid var(--nb-accent)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0"
            style={{
              width: bracketLen,
              height: bracketLen,
              borderTop: `${bracketThick} solid var(--nb-accent)`,
              borderRight: `${bracketThick} solid var(--nb-accent)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0"
            style={{
              width: bracketLen,
              height: bracketLen,
              borderBottom: `${bracketThick} solid var(--nb-accent)`,
              borderLeft: `${bracketThick} solid var(--nb-accent)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0"
            style={{
              width: bracketLen,
              height: bracketLen,
              borderBottom: `${bracketThick} solid var(--nb-accent)`,
              borderRight: `${bracketThick} solid var(--nb-accent)`,
            }}
          />
        </>
      ) : null}

      {hasOverlay ? <div className="relative z-10">{children}</div> : children}
    </div>
  );
}
