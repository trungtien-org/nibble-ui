---
name: nbl-surface-5eras
description: Guide and automated auditor for building multi-era Nibble UI surfaces (8bit, gameboy, rpg, win98, neo) using --nb-* CSS tokens with zero rounded corners.
category: ui-architecture
kind: executable
updated: 2026-12-27
---

# 5-Era Pixel Surface & Token Audit (`nbl-surface-5eras`)

Build one unified React component that transforms authentically across all 5 Nibble UI pixel eras (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both `light` and `dark` modes without per-theme branching.

## Executable Script

Scan any directory of `.tsx` / `.ts` / `.jsx` / `.css` files for hardcoded hex colors missing `--nb-*` tokens or rounded-corner classes that break pixel geometry:

```bash
# Human-readable audit report
node .agents/skills/nbl-surface-5eras/scripts/audit-tokens.mjs src/

# JSON report for CI or agent tooling
node .agents/skills/nbl-surface-5eras/scripts/audit-tokens.mjs packages/ui/src/components --json

# Fail with exit code 1 when issues are detected
node .agents/skills/nbl-surface-5eras/scripts/audit-tokens.mjs src/ --strict
```

## Core Token Surface

Never hardcode `#17141f`, `#ffffff`, or `rounded-lg` on UI chrome. Use Nibble UI's CSS custom properties and primitive classes from `nibble-ui/styles.css`:

| Purpose | Token / Primitive |
|---|---|
| Page canvas background | `var(--nb-bg)` |
| Elevated card/panel | `var(--nb-surface)` / `.nb-surface` |
| Secondary panel | `var(--nb-surface-alt)` |
| Primary text | `var(--nb-fg)` |
| Muted label | `var(--nb-muted)` |
| Pixel border ink | `var(--nb-border)` |
| Brand accent | `var(--nb-accent)` / `var(--nb-accent-fg)` |
| Hard pixel shadow frame | `.nb-frame` / `.nb-box` |
| Recessed field / input | `.nb-inset` |
| OS window titlebar | `.nb-titlebar` |
| Semantic status | `--nb-danger`, `--nb-success`, `--nb-warning`, `--nb-info` |

## Real Nibble UI API Usage

```tsx
import { NibbleProvider } from "nibble-ui";
import "nibble-ui/styles.css";

export function MultiEraPanel() {
  return (
    <NibbleProvider defaultTheme="rpg" defaultMode="dark" defaultDensity="crisp">
      <section className="nb-frame p-4">
        <header className="nb-titlebar mb-3">
          <span>Quest Log</span>
        </header>
        <div
          className="nb-inset p-3 text-sm"
          style={{ color: "var(--nb-fg)" }}
        >
          Switches cleanly across 8bit, gameboy, rpg, win98, and neo.
        </div>
      </section>
    </NibbleProvider>
  );
}
```

## Density Presets (`data-nibble-density`)

- `micro`: `1px` unit, `1px` border — dense dashboards & tables.
- `crisp`: `2px` unit, `2px` border — default balanced apps & docs.
- `classic`: `3px` unit, `2px` border — arcade dialogs & retro games.
- `chunky`: `4px` unit, `3px` border — bold hero banners.
