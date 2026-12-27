---
name: nbl-responsive-pixel
description: Responsive 360px-1440px viewport rules, popup horizontal clamping, CRT z-index isolation, and automated layout risk scanner.
category: ui-architecture
kind: executable
updated: 2026-12-27
---

# 360px-1440px Responsive Pixel & Viewport Clamping (`nbl-responsive-pixel`)

Keep retro-pixel interfaces crisp and overflow-free from compact `360px` mobile screens to `1440px` desktop monitors.

## Executable Script

Scan components and pages for fixed pixel widths wider than `360px`, high `z-index` values that may clash with overlays, and un-clamped popup anchors:

```bash
# Scan showcase pages or component source
node .agents/skills/nbl-responsive-pixel/scripts/audit-responsive.mjs apps/web/src/

# Machine-readable JSON output
node .agents/skills/nbl-responsive-pixel/scripts/audit-responsive.mjs packages/ui/src/blocks --json

# Custom minimum mobile viewport threshold (default: 360)
node .agents/skills/nbl-responsive-pixel/scripts/audit-responsive.mjs src/ --min-width 375
```

## Mandatory Layout Invariants

1. **Zero horizontal overflow at `360px`**: never use raw `w-[420px]` or `min-w-[480px]` without `max-w-full` or a responsive prefix (`sm:w-[420px]`).
2. **Clamp anchored popups**: popovers and `NotificationCenter` panels must constrain width inside the viewport:
   ```tsx
   <div className="absolute right-0 z-40 w-[340px] max-w-[calc(100vw-1rem)]">
     ...
   </div>
   ```
3. **Isolate `CrtOverlay` stacking context**: container-scoped `<CrtOverlay scope="container" />` uses `z-10`. Wrap its parent in `relative isolate overflow-hidden` so scanlines never leak above dropdowns or modals.
4. **Fluid pixel canvases**: keep internal canvas resolution fixed (e.g. `320x180`) and scale CSS display with `w-full h-auto nb-pixelated`.

## Real Nibble UI API Usage

```tsx
import { CrtOverlay, NotificationCenter } from "nibble-ui";

export function ClampedHeader({ items }: { items: any[] }) {
  return (
    <div className="relative isolate overflow-x-clip">
      <CrtOverlay scope="container" intensity="subtle" phosphor="none" />
      <header className="relative z-20 flex items-center justify-between gap-2 px-3 py-2">
        <span className="nb-font-display truncate text-sm">Nibble App</span>
        <NotificationCenter
          notifications={items}
          align="right"
          className="max-w-[calc(100vw-1rem)]"
        />
      </header>
    </div>
  );
}
```
