/**
 * @registry
 * name="pixel-stamp-sprite"
 * type="block"
 * title="Pixel Stamp Sprite"
 * description="Drop-in transparent canvas sprite for any of the 72 reusable 64px pixel stamps, with 24-hour lighting, viewport-paused animation, and transparent PNG export at 64/256/512."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import {
  drawPixelStamp,
  getPixelStampMeta,
  type PixelStampId,
} from "../lib/pixel-stamps";
import { startViewportRafLoop } from "../lib/use-viewport-animation";

export interface ExportStampTransparentPngOptions {
  /** Multiplier over the internal grid. `1` = 64px, `4` = 256px, `8` = 512px when resolution is 64. */
  scale?: number;
  hour?: number;
  time?: number;
  resolution?: 32 | 64;
  flipX?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Render any stamp onto a transparent canvas and return a PNG data URL.
 * Returns `null` in SSR or when Canvas 2D / `toDataURL` is unavailable.
 */
export function exportStampTransparentPng(
  id: PixelStampId,
  options: ExportStampTransparentPngOptions = {},
): string | null {
  if (typeof document === "undefined") return null;
  const resolution = options.resolution ?? 64;
  const scale = options.scale ?? 1;
  const size = Math.max(1, Math.round(resolution * scale));
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof ctx.drawImage !== "function") return null;
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  drawPixelStamp({
    id,
    ctx,
    x: size / 2,
    y: size,
    size,
    resolution,
    hour: options.hour ?? 11,
    time: options.time ?? 0,
    flipX: options.flipX ?? false,
  });
  if (typeof canvas.toDataURL !== "function") return null;
  return canvas.toDataURL("image/png");
}

export function downloadStampTransparentPng(
  id: PixelStampId,
  options: ExportStampTransparentPngOptions = {},
): boolean {
  const dataUrl = exportStampTransparentPng(id, options);
  if (!dataUrl || typeof document === "undefined") return false;
  const resolution = options.resolution ?? 64;
  const size = Math.max(1, Math.round(resolution * (options.scale ?? 1)));
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `nibble-${id}-${size}px.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export interface PixelStampSpriteProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  id: PixelStampId;
  /** Displayed square size in CSS pixels. Defaults to `96`. */
  size?: number;
  /** Internal pixel grid. Defaults to `64`. */
  resolution?: 32 | 64;
  /** Lighting hour in `[0..24]`. Defaults to `11`. */
  hour?: number;
  /** Ambient motion. Respects `prefers-reduced-motion` and pauses off-screen. Defaults to `true`. */
  animated?: boolean;
  flipX?: boolean;
  /** Paint a transparency checkerboard behind the sprite. */
  checkerboard?: boolean;
  /** Fixed animation clock in seconds. Overrides the rAF clock when set. */
  time?: number;
}

export function PixelStampSprite({
  id,
  size = 96,
  resolution = 64,
  hour = 11,
  animated = true,
  flipX = false,
  checkerboard = false,
  time,
  className,
  style,
  ...props
}: PixelStampSpriteProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const meta = getPixelStampMeta(id);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderFrame = (t: number) => {
      if (typeof ctx.clearRect === "function") {
        ctx.clearRect(0, 0, resolution, resolution);
      }
      ctx.imageSmoothingEnabled = false;
      drawPixelStamp({
        id,
        ctx,
        x: resolution / 2,
        y: resolution,
        size: resolution,
        resolution,
        hour,
        time: t,
        flipX,
      });
    };

    const canAnimate = typeof time !== "number" && animated && !prefersReducedMotion();
    return startViewportRafLoop({
      element: canvas,
      enabled: canAnimate,
      targetFps: 30,
      initialTime: typeof time === "number" ? time : 0,
      onFrame: (elapsed) => {
        renderFrame(elapsed);
      },
    });
  }, [id, resolution, hour, animated, flipX, time]);

  return (
    <span
      data-slot="pixel-stamp-sprite"
      data-stamp={id}
      data-category={meta.category}
      data-resolution={String(resolution)}
      data-emits-light={meta.emitsLightAtNight ? "true" : "false"}
      data-checkerboard={checkerboard ? "true" : "false"}
      className={cn("inline-flex items-center justify-center", className)}
      style={{
        width: size,
        height: size,
        background: checkerboard
          ? "repeating-conic-gradient(#d8d4cc 0% 25%, #f6f3ec 0% 50%) 0 0 / 12px 12px"
          : undefined,
        ...style,
      }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        width={resolution}
        height={resolution}
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          imageRendering: "pixelated",
        }}
      />
    </span>
  );
}
