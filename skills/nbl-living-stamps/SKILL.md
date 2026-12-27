---
name: nbl-living-stamps
description: Playbook for authoring and composing Nibble UI's 36 transparent 32px/64px animated pixel stamps with bottom-center anchoring and automatic night glow.
category: ui-architecture
kind: playbook
updated: 2026-12-27
---

# Modular 32/64px Stamps & Scene Composition (`nbl-living-stamps`)

Compose rich, interactive pixel worlds from Nibble UI's **36 modular animated stamps** (`packages/ui/src/lib/pixel-stamps.ts`) across 7 categories: `celestial`, `trees`, `flowers`, `buildings`, `terrain`, `critters`, and `atmosphere`.

## Stamp Contract

Every stamp in `PIXEL_STAMP_CATALOG` follows 4 invariants:
1. **Virtual 64x64 grid** rendered natively at `resolution: 32 | 64` onto a transparent RGBA buffer.
2. **Bottom-center anchor `(x, y)`**: ground props sit directly on `y` so swapping or scaling a tree/cabin never floats it above the horizon.
3. **24-hour diurnal lighting**: pass continuous `hour` (`0..24`) so foliage, roofs, and shadows shift naturally from dawn to night.
4. **Automatic night glow**: emissive stamps (`alpine-cabin`, `sakura-pagoda`, `coastal-lighthouse`, `stone-lantern`, `glow-mushrooms`, `firefly-cluster`, `campfire`) automatically illuminate windows and halos when `hour >= 18 || hour < 6`.

## Real Nibble UI API Usage

### Render Individual Stamps & Export PNG
```tsx
import { PixelStamp, PixelStampGallery, exportStampPng } from "nibble-ui";

export function StampDemo() {
  const handleDownload = () => {
    const dataUrl = exportStampPng("alpine-cabin", {
      resolution: 64,
      size: 256,
      hour: 22.5,
      time: 0,
    });
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "alpine-cabin-night.png";
    a.click();
  };

  return (
    <div className="space-y-4">
      <PixelStamp id="alpine-cabin" resolution={64} hour={22.5} animated />
      <button className="nb-btn nb-surface px-3 py-1.5 text-xs" onClick={handleDownload}>
        Export Night PNG
      </button>
      <PixelStampGallery locale="en" defaultHour={17.5} />
    </div>
  );
}
```

### Compose Full Living Scenes
```tsx
import { PixelComposedScene, PixelSceneComposer, COMPOSER_PRESETS } from "nibble-ui";

export function CozyCabinScene() {
  const preset = COMPOSER_PRESETS[0]; // "alpine-cabin"
  return (
    <div className="space-y-6">
      <PixelComposedScene
        items={preset.items}
        backdrop={preset.backdrop}
        hour={21.5}
        weather="fireflies"
        resolution={64}
        animated
      />
      <PixelSceneComposer defaultPreset="sakura-shrine" locale="vi" />
    </div>
  );
}
```

## Layering Order Guidelines

- **Sky (`zIndex < 10`)**: `radiant-sun`, `crescent-moon`, `full-moon`, `fluffy-cloud`, `shooting-star`, `aurora-ribbon`, `rainbow-arc`.
- **Midground (`zIndex 10..39`)**: `snow-mountain`, `misty-peak`, `alpine-cabin`, `sakura-pagoda`, `coastal-lighthouse`, `sakura-tree`, `alpine-pine`.
- **Foreground (`zIndex >= 40`)**: `arched-bridge`, `stone-lantern`, `sunflower-patch`, `glow-mushrooms`, `campfire`, `butterfly-duo`, `firefly-cluster`.
