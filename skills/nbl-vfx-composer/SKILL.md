---
name: nbl-vfx-composer
description: Deterministic Mulberry32 procedural pixel VFX frame specification generator and node pipeline guide for PixelVfxStudio.
category: pixel-art
kind: executable
updated: 2026-12-27
---

# Procedural Pixel VFX & Node Pipeline (`nbl-vfx-composer`)

Generate reproducible, looping pixel VFX specifications (`smoke`, `fire`, `sparks`, `magic`, `water-splash`, `fusion-core`) matching Nibble UI's 6-stage procedural node pipeline:

`Source -> Distort -> Colorize -> Bloom -> Outline -> Posterize`

## Executable Script

Run the bundled zero-dependency script to emit deterministic frame data (via Mulberry32 PRNG) and a ready-to-paste `<PixelVfxStudio />` snippet:

```bash
# Default human-readable + JSX snippet
node .agents/skills/nbl-vfx-composer/scripts/vfx-spec.mjs \
  --effect fusion-core \
  --seed 4096 \
  --frames 12 \
  --size 48 \
  --palette plasma

# JSON output for pipelines or sprite-sheet generators
node .agents/skills/nbl-vfx-composer/scripts/vfx-spec.mjs \
  --effect fire \
  --seed 1024 \
  --frames 8 \
  --size 32 \
  --palette amber \
  --json
```

Supported flags:
- `--effect`: `fusion-core | fire | smoke | sparks | magic | water-splash`
- `--seed`: non-negative integer seed (default `4096`)
- `--frames`: looping frame count `1..32` (default `12`)
- `--size`: logical square frame size `16..128` (default `48`)
- `--palette`: `amber | cyan | magenta | emerald | ash | plasma` (or comma-separated hex stops)
- `--json`: emit JSON only

## Real Nibble UI API Usage

```tsx
import { PixelVfxCanvas, PixelVfxStudio } from "nibble-ui";

export function VfxShowcase() {
  return (
    <div className="space-y-6">
      {/* Full interactive studio with pipeline previews & PNG strip/grid export */}
      <PixelVfxStudio
        defaultEffect="fusion-core"
        defaultSeed={4096}
        defaultFrames={12}
        defaultFrameSize={48}
        defaultPalette="plasma"
        defaultFps={12}
        showPipeline
        autoPlay
      />

      {/* Lightweight single-frame preview */}
      <PixelVfxCanvas
        effect="magic"
        seed={77}
        frameIndex={3}
        frameCount={8}
        size={48}
        palette="cyan"
        displaySize={144}
      />
    </div>
  );
}
```

## Pipeline Stage Notes

1. **Source**: seed-driven geometric density field (radial core, rising flame cone, burst rays, or crown splash).
2. **Distort**: periodic `sin`/`cos` displacement warped by `theta = (frameIndex / frameCount) * 2 * Math.PI` so the loop closes seamlessly.
3. **Colorize**: maps scalar energy onto the selected 6-stop hue-shifted ramp.
4. **Bloom**: expands high-energy pixels above `bloomThreshold` into a crisp quantized halo.
5. **Outline**: wraps opaque alpha edges in a dark hue-shifted contour color.
6. **Posterize**: snaps final luminance to discrete retro stops with optional `BAYER_4X4` edge transitions.
