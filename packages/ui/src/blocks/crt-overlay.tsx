/**
 * @registry
 * name="crt-overlay"
 * type="block"
 * title="CRT Overlay"
 * description="Non-interactive CRT scanline overlay with configurable intensity (subtle, medium, heavy), phosphor tint (none, green, amber, cyan), optional vignette, and container/fullscreen scope."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type CrtIntensity = "subtle" | "medium" | "heavy";
export type CrtPhosphor = "none" | "green" | "amber" | "cyan";
export type CrtScope = "container" | "fullscreen";

export interface CrtOverlayProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  enabled?: boolean;
  intensity?: CrtIntensity;
  phosphor?: CrtPhosphor;
  vignette?: boolean;
  scope?: CrtScope;
  className?: string;
}

const INTENSITY_CONFIG: Record<
  CrtIntensity,
  { lineAlpha: number; vignetteAlpha: number; phosphorAlpha: number }
> = {
  subtle: { lineAlpha: 0.08, vignetteAlpha: 0.16, phosphorAlpha: 0.05 },
  medium: { lineAlpha: 0.16, vignetteAlpha: 0.28, phosphorAlpha: 0.09 },
  heavy: { lineAlpha: 0.28, vignetteAlpha: 0.44, phosphorAlpha: 0.14 },
};

const PHOSPHOR_RGB: Record<Exclude<CrtPhosphor, "none">, string> = {
  green: "34, 197, 94",
  amber: "245, 158, 11",
  cyan: "6, 182, 212",
};

/**
 * Pure visual CRT scanline, phosphor glow, and vignette overlay (strictly pointer-events-none).
 */
export function CrtOverlay({
  enabled = true,
  intensity = "medium",
  phosphor = "none",
  vignette = true,
  scope = "container",
  className,
  style,
  ...rest
}: CrtOverlayProps) {
  if (!enabled) {
    return null;
  }

  const cfg = INTENSITY_CONFIG[intensity];
  const layers: string[] = [
    `repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 2px, rgba(0, 0, 0, ${cfg.lineAlpha}) 3px, rgba(0, 0, 0, ${cfg.lineAlpha}) 4px)`,
  ];

  if (vignette) {
    layers.push(
      `radial-gradient(ellipse at center, transparent 58%, rgba(0, 0, 0, ${cfg.vignetteAlpha}) 100%)`,
    );
  }

  let backgroundColor: string | undefined;
  let boxShadow: string | undefined;
  if (phosphor !== "none") {
    const rgb = PHOSPHOR_RGB[phosphor];
    backgroundColor = `rgba(${rgb}, ${cfg.phosphorAlpha})`;
    boxShadow = `inset 0 0 36px rgba(${rgb}, ${Math.min(0.32, cfg.phosphorAlpha * 2.2)})`;
  }

  return (
    <div
      aria-hidden="true"
      data-nibble-block="crt-overlay"
      data-intensity={intensity}
      data-phosphor={phosphor}
      data-vignette={vignette ? "true" : "false"}
      data-scope={scope}
      className={cn(
        "nb-crt-flicker pointer-events-none select-none",
        scope === "fullscreen" ? "fixed inset-0 z-[9999]" : "absolute inset-0 z-10",
        className,
      )}
      style={{
        backgroundImage: layers.join(", "),
        backgroundColor,
        boxShadow,
        ...style,
      }}
      {...rest}
    />
  );
}
