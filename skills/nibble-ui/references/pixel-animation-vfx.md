# Pixel Animation & Procedural VFX Guide

This reference documents how to animate Canvas 2D pixel worlds, interpolate 24-hour skies, synthesize procedural VFX, and export crisp sprite sheets.

## 1. 60fps `requestAnimationFrame` Loop (Safe & Deterministic)

Always guard animation loops for SSR, `jsdom`, and `prefers-reduced-motion`, and clean up the frame handle on unmount:

```tsx
import * as React from "react";

export function usePixelFrame(
  animated: boolean,
  onTick: (timeSec: number, tick: number) => void,
) {
  const cbRef = React.useRef(onTick);
  cbRef.current = onTick;

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!animated || reduced) {
      cbRef.current(0, 0);
      return;
    }

    let rafId = 0;
    let tick = 0;
    const start = performance.now();

    const frame = (now: number) => {
      tick += 1;
      cbRef.current((now - start) / 1000, tick);
      rafId = window.requestAnimationFrame(frame);
    };

    cbRef.current(0, 0);
    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [animated]);
}
```

**Performance tip:** Pre-bake static background layers (sky bands, distant mountains, cabins, trees) into an offscreen pixel buffer once per `(scene, bitDepth, timeOfDay)` change, and composite only dynamic sprites (clouds, petals, ripples, fireflies) each frame.

## 2. 24-Hour Lighting Interpolation & Curated Sky Palettes

Blend sky stops, horizon glow, mountain tint, and ambient wash smoothly across key times of day (`0..24` hours). Always quantize or pass the interpolated stop colors through `drawDitherBand` (Bayer 4×4) so transitions stay authentically pixelated.

### Curated Sky Palettes

| Keyframe | Hour | Top → Horizon Sky Stops | Mood & Lighting |
|---|---|---|---|
| **Dawn** | `05:30` | `#2c3063` → `#584880` → `#9c6282` → `#d9827b` → `#f0a98d` → `#fcd7b6` | Violet zenith fading into coral & apricot horizon (`horizonGlow: #ffebd1`, `sun: #ffe49e`) |
| **Morning Haze** | `08:30` | `#479be0` → `#69b4ed` → `#8ecaf5` → `#b6dcf9` → `#e0e6f7` → `#fce3f0` | Airy sky blue melting into soft misty lavender-blush (`horizonGlow: #fff0f7`, `mtnMist: #dbe2f5`) |
| **Midday** | `12:30` | `#2f7fd9` → `#4fa3ee` → `#7bc4f8` → `#a8dcff` → `#d0eeff` → `#eef8ff` | Crisp daylight clarity, high shadow/highlight separation |
| **Dusk** | `18:30` | `#2a2252` → `#5c3468` → `#9e4b64` → `#d46e59` → `#f09a64` → `#ffd08c` | Deep indigo fading to amber-crimson (`ambientWash: rgba(255, 128, 72, 0.08)`) |
| **Night** | `23:00` | `#0b1026` → `#121a38` → `#1a254b` → `#24335e` | Starry indigo sky, glowing cabin windows (`#fde68a` / `#f59e0b`), cool moon halo (`#fef6d8`) |

```ts
function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

export function lerpHex(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const a = Number.parseInt(hexA.slice(1), 16);
  const b = Number.parseInt(hexB.slice(1), 16);
  const r = lerpChannel((a >> 16) & 255, (b >> 16) & 255, c);
  const g = lerpChannel((a >> 8) & 255, (b >> 8) & 255, c);
  const bl = lerpChannel(a & 255, b & 255, c);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}
```

## 3. Ambient Nature Motion Recipes

Keep organic cycles slightly out of phase (using per-particle seed offsets) so motion feels alive rather than robotic:

- **Falling leaves / sakura petals:**
  `x = Math.round(baseX + Math.sin(t * swayFreq + phase) * swayAmp + windSpeed * t)`
  `y = Math.round((baseY + fallSpeed * t) % height)`
  Alternate between a 2×1 flat petal and a 1×2 tilted petal based on `Math.sin(t * 4 + phase) > 0`.
- **Swaying grass & flowers:**
  Keep the stem base pixel locked to the ground. Shift only the upper row(s) by `Math.round(Math.sin(t * 1.8 + x * 0.25))` (`-1`, `0`, or `+1` px).
- **Water ripples & shimmer:**
  Scan horizontal highlight bars of length 2–6 px; translate left/right by `Math.round(Math.sin(t * 1.5 + row * 0.9) * 2)` and toggle reflection specks in `steps`.
- **Fireflies:**
  Plot 1×1 warm core (`#fef08a`) when `Math.sin(t * pulseSpeed + phase) > 0.25`, with a subtle single-step cross halo (`#f59e0b` at low alpha or dithered stipple) at peak brightness.
- **Butterflies:**
  Cycle 3 wing frames at 8–10 fps while bobbing vertically with `Math.round(Math.sin(t * 3.2 + phase) * 3)`.

## 4. Procedural VFX Pipeline

For deterministic, crisp pixel VFX (`smoke`, `fire`, `sparks`, `magic`, `water-splash`, `fusion-core`), run every frame through this 6-stage pipeline:

```text
Source  →  Distort  →  Colorize  →  Bloom  →  Outline  →  Posterize
```

1. **Source:** Generate a normalized scalar energy field `0..1` on a square pixel grid (`frameSize × frameSize`, e.g., `32×32` or `48×48`) using a seeded PRNG (such as Mulberry32) and looping periodic time `theta = (frame / totalFrames) * Math.PI * 2`.
2. **Distort:** Warp coordinates with integer/fractional value-noise flow (`dx`, `dy` advection) so flames lick upward, smoke curls, and magic arcs swirl seamlessly.
3. **Colorize:** Map scalar density `d` through a curated hue-shifted palette ramp (e.g., smoke: charcoal → slate → mist; fire: deep ember → crimson → orange → yellow → white core).
4. **Bloom:** Add a restrained 1–2px dithered outer halo around pixels whose brightness exceeds a threshold (`d > 0.72`). Keep it ordered with Bayer 4×4 — never apply a CSS Gaussian blur.
5. **Outline:** Optionally add a 1px dark or contrasting outline around non-transparent edge pixels whose 4-neighbors include an empty cell (`smoke`, `water-splash`, cartoon explosions).
6. **Posterize:** Snap final RGBA values to the discrete palette and alpha `{0, 255}` (or quantized stepped alpha) so every exported frame stays razor-sharp.

### Deterministic Seeded PRNG (Mulberry32)
```ts
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

## 5. Exporting a Sprite-Sheet PNG

To pack `N` animated frames into a horizontal sprite sheet directly in the browser:

```ts
export function exportSpriteSheetPng(
  frames: readonly HTMLCanvasElement[],
  filename = "nibble-vfx-sheet.png",
): string | null {
  if (frames.length === 0 || typeof document === "undefined") return null;
  const fw = frames[0].width;
  const fh = frames[0].height;
  const sheet = document.createElement("canvas");
  sheet.width = fw * frames.length;
  sheet.height = fh;
  const ctx = sheet.getContext("2d");
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  frames.forEach((frame, index) => {
    ctx.drawImage(frame, index * fw, 0);
  });

  const dataUrl = sheet.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.click();
  return dataUrl;
}
```

Note: Guard DOM download logic so SSR environments safely return `null`.
