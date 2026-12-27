---
name: nbl-bit-depth-art
description: Playbook for authoring crisp 8-bit, 16-bit, 32-bit, and 64-bit pixel art sprites and scenes with colored outlines, hue-shifted shading, and zero mixels.
category: pixel-art
kind: playbook
updated: 2026-12-27
---

# 8/16/32/64-BIT Pixel Art & Colored Outlines (`nbl-bit-depth-art`)

Author cohesive pixel art sprites (`16x16` to `64x64`) and scenes (`160x90` to `640x360`) that scale sharply across Nibble UI's 4 bit-depth presets without blur or inconsistent pixel sizes ("mixels").

## Bit-Depth Canvas Matrix (`BIT_DEPTH_RESOLUTIONS`)

| Preset | Scene Canvas | Sprite Sweet Spot | Palette Budget | Outline Rule |
|---|---|---|---|---|
| `8bit` | `160 x 90` | `16 x 16` | 4–12 colors | Solid dark ink (`#17141f` / `#0f380f`) |
| `16bit` | `320 x 180` | `24 x 24`–`32 x 32` | 16–32 colors | Dark hue-shifted colored outlines |
| `32bit` | `480 x 270` | `32 x 32`–`64 x 64` | 32–64 colors | Selective outlines (lit top edge) |
| `64bit` | `640 x 360` | `64 x 64` | 64+ ramped | Soft tinted outlines + rim highlights |

## Anti-Mixel Rule

Choose **one** logical pixel unit per layer. If a scene renders on a `320 x 180` (`16bit`) buffer, every cloud, tree, character, and shadow must snap to integer `(Math.floor(x), Math.floor(y))` coordinates on that same grid.

## Hue-Shifted Ramp Recipe

Never build ramps by mixing pure `#000000` or `#ffffff` into a base color:

- **Shadows**: shift hue cooler (toward indigo, violet, or deep teal) as value drops.
- **Highlights**: shift hue warmer (toward cream, amber, or pale peach) as value rises.
- **Outlines**: take the darkest shadow stop and reduce saturation slightly instead of using `#000`.

Example grass ramp (16-bit):
```
#162a33 (outline/deep shadow, cool blue-green)
#224d3b (core shadow)
#3c8045 (midtone)
#78b849 (lit foliage)
#cfe67e (sunlit top edge, warm yellow-green)
```

## Real Nibble UI API Usage

Use `parsePixelGrid`, `mergePixelLayers`, and `pixelsToSvgPaths` from `nibble-ui` (implemented in `pixel-engine.ts`) to turn compact ASCII sprite definitions into crisp, run-length encoded SVGs:

```tsx
import {
  BIT_DEPTH_RESOLUTIONS,
  mergePixelLayers,
  parsePixelGrid,
  pixelsToSvgPaths,
} from "nibble-ui";

const base = {
  grid: [
    "..OO..",
    ".OGGO.",
    ".OLLG.",
    "..OO..",
  ],
  palette: {
    O: "#1a2438", // colored outline
    G: "#3c8045", // midtone green
    L: "#cfe67e", // warm highlight
  },
};

const sparkle = {
  grid: [".W."],
  palette: { W: "#fff8d6" },
  offsetX: 3,
  offsetY: 0,
};

const merged = mergePixelLayers([base, sparkle]);
const parsed = parsePixelGrid(merged.grid, merged.palette);
const paths = pixelsToSvgPaths(parsed);
const canvas = BIT_DEPTH_RESOLUTIONS["16bit"]; // { width: 320, height: 180 }
```

## Rendering Checklist

- `<svg shapeRendering="crispEdges">` for every inline pixel sprite and icon.
- `className="nb-pixelated"` on `<canvas>` and `<img>` elements.
- `ctx.imageSmoothingEnabled = false` immediately after resizing any canvas (`canvas.width = ...` resets context state).
- Use Nibble UI's 113 built-in 16x16 pixel icons instead of smooth vector icon libraries.
