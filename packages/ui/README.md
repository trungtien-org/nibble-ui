# nibble-ui

Multi-era pixel component library for **React 19 & Tailwind CSS v4**. One unified API that transforms across **5 iconic pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) × **4 micro-pixel densities** (`micro` 1px, `crisp` 2px, `classic` 3px, `chunky` 4px) in both **Light** and **Dark** modes — complete with optional `PixelCursor`, CRT curvature/scanlines, OS `prefers-reduced-motion` sync, 13 Web Audio cues, **51 Base UI components**, **59 signature blocks** (including FFVII-inspired `RpgMenu`, Game-Dev Studio, RPG/Arcade suite, SaaS kit, 4 full-app templates, 64-BIT living worlds, 9 museum paintings, 16 VFX), and **113 crisp 16×16 pixel SVG icons**.

[![version](https://img.shields.io/badge/version-v0.14.0-d93025?style=flat-square)](https://trungtien-org.github.io/nibble-ui/releases)
[![React 19](https://img.shields.io/badge/React-19-0ea5e9?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a?style=flat-square)](./LICENSE)

## Install Today (shadcn Registry JSON — Recommended)

> **Package publish note:** `nibble-ui` is not yet published to `npmjs.org`. Install any component directly from the verified shadcn-compatible registry today:

```bash
npx shadcn@latest add \
  https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json \
  https://trungtien-org.github.io/nibble-ui/r/button.json \
  https://trungtien-org.github.io/nibble-ui/r/rpg-dialog.json
```

When using `nibble-ui` from the monorepo workspace (or after npm publish):

```tsx
import {
  NibbleProvider,
  PixelWindow,
  RpgMenu,
  Badge,
  Button,
  HeartIcon,
} from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider defaultTheme="rpg" defaultMode="dark" defaultDensity="crisp">
      <PixelWindow title="Nibble UI" statusBar="Ready">
        <Badge variant="success">ONLINE</Badge>
        <RpgMenu
          title="COMMAND"
          items={[{ id: "attack", label: "Attack", description: "Strike with Buster Pixel Blade." }]}
        />
        <Button>
          <HeartIcon size={16} /> Press Start
        </Button>
      </PixelWindow>
    </NibbleProvider>
  );
}
```

## Themes & Controls

`<NibbleProvider>` applies reactive CSS custom properties on `root` or scoped `self`:

| Attribute | Values |
|---|---|
| `data-nibble-theme` | `"8bit"` · `"gameboy"` · `"rpg"` · `"win98"` · `"neo"` |
| `data-nibble-mode` | `"light"` · `"dark"` |
| `data-nibble-density` | `"micro"` (1px) · `"crisp"` (2px) · `"classic"` (3px) · `"chunky"` (4px) |
| `data-nibble-cursor` | `"native"` · `"pixel"` |
| `data-nibble-crt` | `"true"` · `"false"` |
| `data-nibble-reduced-motion` | `"true"` · `"false"` *(synced with OS `prefers-reduced-motion`)* |

## Subpath Exports

- `nibble-ui` — `NibbleProvider`, hooks (`useNibble`, `usePixelSound`, `useViewportAnimation`), pixel/audio engine utilities (`13` Web Audio cues), **51** base components, **59** signature blocks, and **113** pixel icons
- `nibble-ui/icons` — tree-shakeable 16×16 crisp-edge pixel SVG icons across **9 categories**
- `nibble-ui/styles.css` — compiled standalone stylesheet with all tokens, 4 micro-pixel densities, `PixelCursor`, CRT overlay & curvature, reduced-motion rules, and 5 Light/Dark themes

## Highlights in `v0.14.0`

- **JRPG & Retro OS Tactile Upgrades:** `RpgMenu` + `RpgGloveCursor` (glowing pixel pointing glove + party HP/MP/ATB gauges), `CrtOverlay` (`curvature`, `apertureGrille`, motion-safe `flicker`), `PixelWindow` OS 95/98 `window-open`/`window-close` Web Audio cues, and OS `prefers-reduced-motion` sync in `NibbleProvider`.
- **100% Verified `shadcn` Registry (`113` Items):** Full HTTPS `registryDependencies`, explicit `target` paths, and clean `@/` aliases (`0` relative `../` imports).
- **Viewport Auto-Freeze:** `useViewportAnimation` pauses off-screen and hidden-tab canvas loops automatically.

## Links

- **Live Docs & Theme Studio:** https://trungtien-org.github.io/nibble-ui/
- **Releases & Changelog (`v0.14.0`):** https://trungtien-org.github.io/nibble-ui/releases
- **Registry Index (`registry.json`):** https://trungtien-org.github.io/nibble-ui/r/registry.json
- **LLMs Context (`llms.txt`):** https://trungtien-org.github.io/nibble-ui/llms.txt
- **Repository:** https://github.com/trungtien-org/nibble-ui
- **License:** MIT
