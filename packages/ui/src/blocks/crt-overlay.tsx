/**
 * @registry
 * name="crt-overlay"
 * type="block"
 * title="CRT Overlay"
 * description="Non-interactive CRT monitor overlay with configurable scanline intensity, phosphor tint, RGB aperture grille, subtle barrel glass curvature, vignette, and motion-safe flicker."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useNibble } from "../provider/NibbleProvider";

export type CrtIntensity = "subtle" | "medium" | "heavy";
export type CrtPhosphor = "none" | "green" | "amber" | "cyan";
export type CrtScope = "container" | "fullscreen";

export interface CrtOverlayProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  enabled?: boolean;
  intensity?: CrtIntensity;
  phosphor?: CrtPhosphor;
  vignette?: boolean;
  /** Toggle horizontal CRT scanlines (default true). */
  scanlines?: boolean;
  /** Add subtle retro monitor glass curvature bevel & specular corner highlight (default false). */
  curvature?: boolean;
  /** Add subtle RGB phosphor vertical aperture grille micro-stripes (default false). */
  apertureGrille?: boolean;
  /** Enable gentle stepped CRT flicker (automatically disabled under prefers-reduced-motion; default true). */
  flicker?: boolean;
  scope?: CrtScope;
  className?: string;
}

const INTENSITY_CONFIG: Record<
  CrtIntensity,
  { lineAlpha: number; vignetteAlpha: number; phosphorAlpha: number; grilleAlpha: number }
> = {
  subtle: { lineAlpha: 0.08, vignetteAlpha: 0.16, phosphorAlpha: 0.05, grilleAlpha: 0.04 },
  medium: { lineAlpha: 0.16, vignetteAlpha: 0.28, phosphorAlpha: 0.09, grilleAlpha: 0.07 },
  heavy: { lineAlpha: 0.28, vignetteAlpha: 0.44, phosphorAlpha: 0.14, grilleAlpha: 0.11 },
};

const PHOSPHOR_RGB: Record<Exclude<CrtPhosphor, "none">, string> = {
  green: "34, 197, 94",
  amber: "245, 158, 11",
  cyan: "6, 182, 212",
};

/**
 * Pure visual CRT scanline, phosphor glow, glass curvature, and vignette overlay (strictly pointer-events-none).
 */
export function CrtOverlay({
  enabled = true,
  intensity = "medium",
  phosphor = "none",
  vignette = true,
  scanlines = true,
  curvature = false,
  apertureGrille = false,
  flicker = true,
  scope = "container",
  className,
  style,
  ...rest
}: CrtOverlayProps) {
  const { reducedMotion } = useNibble();

  if (!enabled) {
    return null;
  }

  const cfg = INTENSITY_CONFIG[intensity];
  const layers: string[] = [];

  if (scanlines) {
    layers.push(
      `repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 2px, rgba(0, 0, 0, ${cfg.lineAlpha}) 3px, rgba(0, 0, 0, ${cfg.lineAlpha}) 4px)`,
    );
  }

  if (apertureGrille) {
    const a = cfg.grilleAlpha;
    layers.push(
      `repeating-linear-gradient(to right, rgba(255, 64, 64, ${a}) 0px, rgba(255, 64, 64, ${a}) 1px, rgba(64, 255, 128, ${a}) 1px, rgba(64, 255, 128, ${a}) 2px, rgba(64, 144, 255, ${a}) 2px, rgba(64, 144, 255, ${a}) 3px)`,
    );
  }

  if (curvature) {
    layers.push(
      "radial-gradient(ellipse 115% 88% at 24% 14%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 34%, transparent 62%)",
    );
  }

  if (vignette) {
    const radiusStop = curvature ? "52%" : "58%";
    const vigAlpha = curvature ? Math.min(0.62, cfg.vignetteAlpha + 0.12) : cfg.vignetteAlpha;
    layers.push(
      `radial-gradient(ellipse at center, transparent ${radiusStop}, rgba(0, 0, 0, ${vigAlpha}) 100%)`,
    );
  }

  let backgroundColor: string | undefined;
  const shadows: string[] = [];

  if (phosphor !== "none") {
    const rgb = PHOSPHOR_RGB[phosphor];
    backgroundColor = `rgba(${rgb}, ${cfg.phosphorAlpha})`;
    shadows.push(`inset 0 0 36px rgba(${rgb}, ${Math.min(0.32, cfg.phosphorAlpha * 2.2)})`);
  }

  if (curvature) {
    shadows.push(
      "inset 0 0 28px rgba(0, 0, 0, 0.36)",
      "inset 0 1px 0 rgba(255, 255, 255, 0.16)",
    );
  }

  const shouldFlicker = flicker && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      data-nibble-block="crt-overlay"
      data-intensity={intensity}
      data-phosphor={phosphor}
      data-vignette={vignette ? "true" : "false"}
      data-scanlines={scanlines ? "true" : "false"}
      data-curvature={curvature ? "true" : "false"}
      data-aperture-grille={apertureGrille ? "true" : "false"}
      data-flicker={shouldFlicker ? "true" : "false"}
      data-scope={scope}
      className={cn(
        "pointer-events-none select-none",
        shouldFlicker && "nb-crt-flicker",
        curvature && "nb-crt-curvature",
        scope === "fullscreen" ? "fixed inset-0 z-[9999]" : "absolute inset-0 z-10",
        className,
      )}
      style={{
        backgroundImage: layers.length > 0 ? layers.join(", ") : undefined,
        backgroundColor,
        boxShadow: shadows.length > 0 ? shadows.join(", ") : undefined,
        ...style,
      }}
      {...rest}
    />
  );
}
