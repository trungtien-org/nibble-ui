---
name: nibble-ui
description: Multi-era pixel component library for React 19 and Tailwind CSS v4 (8bit, gameboy, rpg, win98, neo) in Light & Dark modes, with micro-pixel engine, pixel art guidelines, animation/VFX recipes, PixelCursor, 8-bit Web Audio SFX, CLI, and built-in MCP server.
---

# Nibble UI — Open-Source AI Design & Engineering Skill

Use **Nibble UI** to build crisp React 19 + Tailwind CSS v4 interfaces, animated pixel worlds, procedural VFX, and retro-modern web apps that switch seamlessly across **5 pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both **Light** and **Dark** modes.

All showcase components support bilingual **English & Vietnamese (EN/VI)** copy with diacritic-safe pixel typography (`Pixelify Sans`, `Silkscreen`, `JetBrains Mono`, `VT323`).

## When to Apply This Skill

- Building UI screens, dashboards, command palettes, or marketing pages with Nibble UI.
- Creating or editing pixel-art sprites, tiles, icons, or Canvas 2D scenes (`8bit`, `16bit`, `32bit`).
- Authoring pixel animations, 24-hour lighting interpolations, ambient world effects, or procedural VFX.
- Adding or debugging `@registry` components and blocks using `pixel-engine.ts`.
- Configuring themes, micro-pixel densities, `PixelCursor`, CRT scanlines, or Web Audio SFX.
- Connecting an AI coding agent to the built-in `nibble-ui mcp` stdio server.

## 30-Second Setup

### 1. Standalone npm package (zero Tailwind config required)
```bash
npm install nibble-ui
```

```tsx
import { NibbleProvider, HeartIcon, TerminalIcon } from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider
      defaultTheme="8bit"
      defaultMode="light"
      defaultDensity="crisp"
      defaultCursor="pixel"
    >
      <main className="nb-frame p-4">
        <h1 className="nb-font-display flex items-center gap-2 text-lg">
          <HeartIcon size={20} /> Ready Player One
        </h1>
        <p className="mt-2 flex items-center gap-2 text-sm">
          <TerminalIcon size={16} /> Press Start — Chào mừng!
        </p>
      </main>
    </NibbleProvider>
  );
}
```

### 2. shadcn-Compatible Registry CLI
```bash
npx @nibble-ui/cli init
npx @nibble-ui/cli list
npx @nibble-ui/cli add nibble-styles nibble-provider pixel-icons button pixel-window
```

### 3. Built-in MCP Server (Claude Code, Cursor, Antigravity, Windsurf, Codex)
```json
{
  "mcpServers": {
    "nibble-ui": {
      "command": "npx",
      "args": ["-y", "@nibble-ui/cli", "mcp"]
    }
  }
}
```

### 4. Shareable Skill Installation
```bash
npx skills add trungtien-org/nibble-ui
# or install directly via CLI:
npx @nibble-ui/cli skill --install
npx @nibble-ui/cli skill --install --claude
```

## Core Architecture at a Glance

### 5 Era Themes (`data-nibble-theme`) × Light / Dark (`data-nibble-mode`)
| Theme | Visual Era | Signature Geometry |
|---|---|---|
| `8bit` | NES / Arcade | Stepped pixel corners, bold ink borders, tight 45° hard shadow |
| `gameboy` | DMG-01 LCD | Iconic 4-shade olive palette with subtle micro dot-matrix texture |
| `rpg` | 16-bit SNES / JRPG | Double royal/gold filigree frames, gradient panels, crisp text shadow |
| `win98` | Retro OS 95/98 | Stacked 3D outset/inset bevels, classic navy-to-blue titlebar |
| `neo` | Modern Neo-Pixel | Crisp 0px corners, surgical 2px ink borders, clean high-legibility contrast |

### 4 Micro-Pixel Densities (`data-nibble-density`)
| Density | `--nb-unit` | `--nb-px` | `--nb-border-width` | Best For |
|---|---|---|---|---|
| `micro` | `1px` | `1px` | `1px` | Dense dashboards, tables, IDE-style panels |
| `crisp` (default) | `2px` | `1px` | `2px` | Balanced modern apps, docs, marketing sites |
| `classic` | `3px` | `2px` | `2px` | Arcade showcases, retro dialogs, games |
| `chunky` | `4px` | `2px` | `3px` | Bold hero banners, playful displays |

### 3 Bit-Depth Scene Presets (`PixelBitDepth`)
| Preset | Logical Resolution | Style Guidance |
|---|---|---|
| `8bit` | `160 × 90` | Compact silhouettes, limited palette (4–12 colors), bold contrast |
| `16bit` | `320 × 180` | Layered parallax, Bayer 4×4 sky bands, colored shadow ramps |
| `32bit` | `480 × 270` | HD-2D atmosphere, selective outlines, rich atmospheric perspective |

### Cursor Modes (`data-nibble-cursor`)
- `native` (default): Respects the OS/browser default pointer.
- `pixel`: Crisp 16×16 SVG cursors (`shape-rendering="crispEdges"`) with `#111` outlines and `#fff` cores legible on both Light & Dark themes — arrow, pointer hand, I-beam text, hourglass wait, crosshair, and not-allowed.

## Pixel Art Golden Rules

1. **Never blurry.** Always use `shape-rendering="crispEdges"` on SVGs, `image-rendering: pixelated; image-rendering: crisp-edges;` (`.nb-pixelated`) on canvases/images, and `ctx.imageSmoothingEnabled = false` on Canvas 2D contexts.
2. **Consistent pixel scale (no mixels).** Pick one logical unit per sprite or scene. Never mix 1px strokes with 4px blocks in the same visual layer.
3. **Hue-shifted ramps.** Shift shadows toward cool hues (indigo/violet/teal) and highlights toward warm hues (cream/gold/peach) instead of blending pure black or pure white.
4. **Colored & selective outlines.** Pure `#000` works for crisp UI icons and `8bit` sprites; switch to dark hue-shifted outlines (or lit top-edge sel-out) in `16bit` and `32bit` artwork.
5. **Ordered Bayer 4×4 dithering.** Use `BAYER_4X4` and `drawDitherBand` for smooth retro sky gradients, fog, and shadows instead of noisy random dithering or CSS blurs.
6. **Respect `prefers-reduced-motion`.** Always freeze looping sprite frames, flow packets, weather particles, and flicker animations when reduced motion is enabled.
7. **Always use Nibble Pixel Icons.** Import from `nibble-ui` (`113` hand-crafted 16×16 icons). Do not mix in `lucide-react` or smooth vector icon sets.
8. **Design for EN/VI diacritics.** Reserve generous `line-height` on display headings (`--nb-font-display`) so Vietnamese stacked tone marks (`ế`, `ộ`, `ử`, `ặ`) never clip.

## Reference Library

Read only the reference matching your current task:

- [`references/pixel-art-8-16-32bit.md`](references/pixel-art-8-16-32bit.md) — Sprite proportions (16×16, 24×24, 32×32), scene resolutions (160×90, 320×180, 480×270), hue shifting, colored outlines, and anti-mixel rules.
- [`references/pixel-animation-vfx.md`](references/pixel-animation-vfx.md) — 60fps `requestAnimationFrame` loops, 24-hour lighting ramps (`Dawn`, `Morning Haze`, `Midday`, `Dusk`, `Night`), ambient nature motion, procedural VFX pipeline (`Source → Distort → Colorize → Bloom → Outline → Posterize`), and sprite-sheet PNG export.
- [`references/micro-pixel-engine.md`](references/micro-pixel-engine.md) — Complete guide to `pixel-engine.ts` (`parsePixelGrid`, `mergePixelLayers`, `pixelsToSvgPaths`, `drawDitherBand`, `BAYER_2X2`, `BAYER_4X4`, `BIT_DEPTH_RESOLUTIONS`), `PixelSprite` / `PixelDither` / `PixelFrame`, and authoring `@registry` components.
- [`references/theming-and-components.md`](references/theming-and-components.md) — Full component & signature block catalog, CSS custom properties, primitive classes, `PixelCursor`, CRT overlay, and 8-bit Web Audio SFX.
- [`references/mcp-and-cli.md`](references/mcp-and-cli.md) — Configuring `nibble-ui mcp` across AI editors, all 6 MCP tools & resources, and CLI commands (`init`, `add`, `list`, `skill`, `mcp`).
