---
name: nbl-pixel-dither
description: Ordered Bayer 4x4 dithering and continuous 24-hour sky lighting ramp generator for Nibble UI Canvas 2D scenes and CSS custom properties.
category: pixel-art
kind: executable
featured: true
updated: 2026-12-27
---

# Bayer 4x4 Dithering & 24h Lighting (`nbl-pixel-dither`)

Generate crisp, zero-blur sky gradients and atmospheric transitions using Nibble UI's ordered `BAYER_4X4` matrix and continuous 24-hour diurnal lighting presets (`dawn`, `morning-haze`, `midday`, `sunset`, `night`).

## When to Use

- Building 24-hour animated backdrops in `PixelScene`, `PixelLivingCard`, or `PixelComposedScene`.
- Replacing smooth CSS `linear-gradient` bands with crisp ordered Bayer 4x4 dither bands on HTML5 Canvas 2D.
- Generating hue-shifted color ramps and CSS custom properties (`--nb-sky-*`) for custom pixel worlds.

## Executable Script

Run the bundled zero-dependency Node 22 script to interpolate a 24-hour ramp, preview a Bayer 4x4 threshold grid, and emit ready-to-paste CSS tokens:

```bash
# By curated preset
node .agents/skills/nbl-pixel-dither/scripts/generate-ramp.mjs --preset dawn

# By exact hour (0..23.9) and stop count
node .agents/skills/nbl-pixel-dither/scripts/generate-ramp.mjs --hour 18.2 --steps 6

# Machine-readable JSON output for tooling
node .agents/skills/nbl-pixel-dither/scripts/generate-ramp.mjs --preset morning-haze --json
```

## Real Nibble UI API Usage

```tsx
import { BAYER_4X4, drawDitherBand, ditherMatrixAt } from "nibble-ui";

function renderDitheredSky(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stops: string[],
) {
  ctx.imageSmoothingEnabled = false;
  const bandHeight = Math.ceil(height / (stops.length - 1));

  for (let i = 0; i < stops.length - 1; i++) {
    const y = i * bandHeight;
    // Draw a crisp horizontal-run coalesced Bayer 4x4 blend band
    drawDitherBand(ctx, 0, y, width, bandHeight, stops[i], stops[i + 1], 0.5);
  }

  // Per-pixel threshold query (normalized 0..1 level)
  const lit = ditherMatrixAt(12, 7, 0.35, "bayer4x4");
  if (lit) {
    ctx.fillStyle = "#fff8d6";
    ctx.fillRect(12, 7, 1, 1);
  }
}
```

## Pairing with `PixelLivingCard` and `PixelScene`

```tsx
import { PixelLivingCard, PixelScene } from "nibble-ui";

export function DawnShowcase() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <PixelScene scene="cottage" timeOfDay="dawn" bitDepth="16bit" animated />
      <PixelLivingCard
        world="alpine-weather"
        defaultHour={6.0}
        weather="sunny"
        bitDepth="32bit"
        showScrubber
      />
    </div>
  );
}
```

## Golden Rules

1. **Always disable smoothing**: set `ctx.imageSmoothingEnabled = false` and apply `.nb-pixelated` (`image-rendering: pixelated; image-rendering: crisp-edges;`).
2. **Coalesce horizontal runs**: prefer `drawDitherBand` over naive per-pixel `fillRect(x, y, 1, 1)` calls at `32bit` (`480x270`) and `64bit` (`640x360`).
3. **Shift hues, not just lightness**: shadows cool toward indigo/violet/teal; highlights warm toward peach/gold/cream.
4. **Keep thresholds ordered**: avoid random white-noise dithering on moving scenes to prevent shimmer artifacts.
