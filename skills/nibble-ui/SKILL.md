---
name: nibble-ui
description: Multi-era pixel component library for React 19 and Tailwind CSS v4 (8bit, gameboy, rpg, win98, neo) in Light & Dark modes, with micro-pixel engine, 12 modular nbl-* agent skills, 6 executable scripts, PixelCursor, 8-bit Web Audio SFX, CLI, and built-in MCP server (8 tools).
---

# Nibble UI — Open-Source AI Design & Engineering Skill

Use **Nibble UI** to build crisp React 19 + Tailwind CSS v4 interfaces, animated pixel worlds, procedural VFX, and retro-modern web apps that switch seamlessly across **5 pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both **Light** and **Dark** modes.

All showcase components support bilingual **English & Vietnamese (EN/VI)** copy with diacritic-safe pixel typography (`Pixelify Sans`, `Silkscreen`, `JetBrains Mono`, `VT323`).

## When to Apply This Skill

- Building UI screens, dashboards, command palettes, or marketing pages with Nibble UI.
- Creating or editing pixel-art sprites, tiles, icons, or Canvas 2D scenes (`8bit`, `16bit`, `32bit`, `64bit`).
- Authoring pixel animations, 24-hour lighting interpolations, ambient world effects, or procedural VFX.
- Adding or debugging `@registry` components and blocks using `pixel-engine.ts`.
- Configuring themes, micro-pixel densities, `PixelCursor`, CRT scanlines, or Web Audio SFX.
- Connecting an AI coding agent to the built-in `nibble-ui mcp` stdio server (8 tools, 3 resources).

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

### 4. Shareable Skill Installation (All-in-One or Modular `nbl-*`)
```bash
# Legacy universal pack (keeps full compatibility with skills CLI)
npx skills add trungtien-org/nibble-ui
npx @nibble-ui/cli skill --install
npx @nibble-ui/cli skill --install --claude

# Modular 12-skill catalog (6 executables + 6 playbooks)
npx @nibble-ui/cli skill list
npx @nibble-ui/cli skill add all
npx @nibble-ui/cli skill add pixel-dither surface-5eras
npx @nibble-ui/cli skill add registry-authoring --claude
```

## 12 Modular Pixel Skills (`nbl-*`)

Source manifest: [`../catalog.json`](../catalog.json)

### Pixel Art & Motion (4)
- **[`nbl-pixel-dither`](../nbl-pixel-dither/SKILL.md)** `[executable]` *(featured)* — Bayer 4×4 dithering & 24h lighting ramp generator (`scripts/generate-ramp.mjs`).
- **[`nbl-bit-depth-art`](../nbl-bit-depth-art/SKILL.md)** `[playbook]` — 8/16/32/64-BIT pixel art, colored outlines, hue-shifted shading & anti-mixel rules.
- **[`nbl-pixel-motion`](../nbl-pixel-motion/SKILL.md)** `[playbook]` — 60fps `requestAnimationFrame` loops, water reflections, ambient particles & reduced motion.
- **[`nbl-vfx-composer`](../nbl-vfx-composer/SKILL.md)** `[executable]` — Deterministic Mulberry32 procedural VFX frame spec generator (`scripts/vfx-spec.mjs`).

### UI & Architecture (5)
- **[`nbl-surface-5eras`](../nbl-surface-5eras/SKILL.md)** `[executable]` — 5-era `--nb-*` token surface guide & hardcoded hex / rounded-corner auditor (`scripts/audit-tokens.mjs`).
- **[`nbl-living-stamps`](../nbl-living-stamps/SKILL.md)** `[playbook]` — 36 modular 32/64px animated stamps with bottom-center anchor & night glow.
- **[`nbl-responsive-pixel`](../nbl-responsive-pixel/SKILL.md)** `[executable]` — 360px–1440px viewport clamping, CRT `z-index` isolation & overflow scanner (`scripts/audit-responsive.mjs`).
- **[`nbl-agent-ui-pixel`](../nbl-agent-ui-pixel/SKILL.md)** `[playbook]` — Scroll-stable `ChatComposer`, `ToolCallCard`, `ApprovalPrompt`, `ContextWindow`, `RetroTerminal`.
- **[`nbl-chiptune-sfx`](../nbl-chiptune-sfx/SKILL.md)** `[playbook]` — Zero-asset 8-bit Web Audio SFX synthesizer (11 cues, muted by default).

### Tooling & Audit (3)
- **[`nbl-bilingual-pixel-type`](../nbl-bilingual-pixel-type/SKILL.md)** `[executable]` — Diacritic-safe EN/VI pixel typography & parity/line-height auditor (`scripts/audit-i18n.mjs`).
- **[`nbl-registry-authoring`](../nbl-registry-authoring/SKILL.md)** `[executable]` — `@registry` JSDoc authoring standard & validator (`scripts/check-pragmas.mjs`).
- **[`nbl-mcp-integration`](../nbl-mcp-integration/SKILL.md)** `[playbook]` — Built-in `nibble-ui mcp` setup across AI editors (8 tools, 3 resources).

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

### 4 Bit-Depth Scene Presets (`PixelBitDepth`)
| Preset | Logical Resolution | Style Guidance |
|---|---|---|
| `8bit` | `160 × 90` | Compact silhouettes, limited palette (4–12 colors), bold contrast |
| `16bit` | `320 × 180` | Layered parallax, Bayer 4×4 sky bands, colored shadow ramps |
| `32bit` | `480 × 270` | HD-2D atmosphere, selective outlines, rich atmospheric perspective |
| `64bit` | `640 × 360` | Crisp high-density retro canvas with soft rim highlights |

### Cursor Modes (`data-nibble-cursor`)
- `native` (default): Respects the OS/browser default pointer.
- `pixel`: Crisp 16×16 SVG cursors (`shape-rendering="crispEdges"`) legible on both Light & Dark themes.

## Reference Library (All-in-One Bundle)

- [`references/pixel-art-8-16-32bit.md`](references/pixel-art-8-16-32bit.md) — Sprite proportions, scene resolutions, hue shifting, colored outlines, and anti-mixel rules.
- [`references/pixel-animation-vfx.md`](references/pixel-animation-vfx.md) — 60fps `requestAnimationFrame` loops, 24-hour lighting ramps, procedural VFX pipeline, and PNG export.
- [`references/micro-pixel-engine.md`](references/micro-pixel-engine.md) — `pixel-engine.ts`, `PixelSprite` / `PixelDither` / `PixelFrame`, and authoring `@registry` components.
- [`references/theming-and-components.md`](references/theming-and-components.md) — Full component & signature block catalog, CSS tokens, primitives, `PixelCursor`, CRT, and SFX.
- [`references/mcp-and-cli.md`](references/mcp-and-cli.md) — Configuring `nibble-ui mcp` across AI editors, MCP tools & resources, and CLI commands.
