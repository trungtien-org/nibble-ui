---
name: nbl-pixel-motion
description: Playbook for smooth 60fps Canvas 2D pixel animations, water reflections, ambient particles, clean rAF teardown, and prefers-reduced-motion support.
category: pixel-art
kind: playbook
updated: 2026-12-27
---

# 60fps Pixel Animation & Reduced Motion (`nbl-pixel-motion`)

Animate living pixel landscapes (`PixelScene`, `PixelLivingCard`, `PixelComposedScene`) at a rock-solid 60fps with integer-snapped motion, zero memory leaks, and full `prefers-reduced-motion` compliance.

## Core Animation Loop Pattern

Always:
1. Check `prefers-reduced-motion: reduce` before scheduling frames.
2. Clamp frame delta (`dt`) so switching browser tabs never teleports particles.
3. Cancel `requestAnimationFrame` in the `useEffect` cleanup.
4. Snap every rendered coordinate with `Math.floor` or `Math.round`.

```tsx
import * as React from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function usePixelClock(animated = true) {
  const [time, setTime] = React.useState(0);

  React.useEffect(() => {
    if (!animated || prefersReducedMotion()) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTime((prev) => prev + dt);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [animated]);

  return time;
}
```

## Crisp Motion Recipes

### Water Reflections
Mirror the upper horizon strip row-by-row with a horizontal sine offset rounded to integer pixels:

```ts
for (let row = 0; row < waterHeight; row++) {
  const wave = Math.round(Math.sin(time * 2.2 + row * 0.45) * (1 + row / 24));
  ctx.drawImage(
    offscreen,
    0, horizonY - 1 - Math.min(horizonY - 1, Math.floor(row * 0.7)),
    width, 1,
    wave, horizonY + row,
    width, 1,
  );
}
```

### Ambient Particles (Petals, Snow, Fireflies)
- **Sakura petals**: slow downward velocity + horizontal sway `Math.sin(t * 1.6 + seed)`, 2x1 or 2x2 pixel clusters in 2 pale pink tones.
- **Snow**: 2 parallax speed layers (1x1 distant, 2x2 near) so depth reads cleanly without alpha blur.
- **Fireflies**: visible primarily when `hour >= 18 || hour < 6`; pulse opacity using stepped discrete thresholds (`0`, `0.5`, `1`) rather than blurry radial gradients.

## Using Nibble UI's Built-In Animated Blocks

```tsx
import { PixelScene, PixelLivingCard } from "nibble-ui";

export function AnimatedWorld() {
  return (
    <>
      <PixelScene scene="meadow" weather="sakura" bitDepth="32bit" animated />
      <PixelLivingCard
        world="sacred-tree"
        season="spring"
        defaultHour={17.5}
        autoPlay={false}
        animated
      />
    </>
  );
}
```

## Performance & Accessibility Checklist

- Pre-bake static terrain layers onto an offscreen canvas when only particles/water animate.
- Avoid `ctx.filter = "blur(...)"` or large `shadowBlur` values inside 60fps loops.
- Keep `animated={false}` safe as a clean single-frame SSR/jsdom fallback.
- Respect `prefers-reduced-motion: reduce` by rendering one crisp static frame at `time = 0`.
