# nibble-ui

Multi-era pixel component library for **React 19 & Tailwind CSS v4**. One unified API that transforms across **5 iconic pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) × **4 micro-pixel densities** (`micro` 1px, `crisp` 2px, `classic` 3px, `chunky` 4px) in both **Light** and **Dark** modes — complete with optional `PixelCursor`, CRT scanlines, 8-bit Web Audio synthesis, **51 Base UI components**, **59 signature blocks** (Game-Dev Studio, RPG/Arcade suite, SaaS/Marketing kit, 4 full-app templates, Creative Pixel Studio, Multi-room AI Chat, 64-BIT living worlds, 9 museum paintings, 16 VFX + Aseprite JSON), and **113 crisp 16×16 pixel SVG icons**.

[![npm version](https://img.shields.io/badge/version-v0.13.0-red?style=flat-square)](https://trungtien-org.github.io/nibble-ui/releases)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

## Install

```bash
npm install nibble-ui
```

No Tailwind configuration is required when importing the standalone stylesheet:

```tsx
import {
  NibbleProvider,
  PixelWindow,
  Badge,
  Button,
  HeartIcon,
} from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultMode="light" defaultDensity="crisp">
      <PixelWindow title="Nibble UI" statusBar="Ready">
        <Badge variant="success">ONLINE</Badge>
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

## Subpath Exports

- `nibble-ui` — `NibbleProvider`, hooks (`useNibble`, `usePixelSound`, `useViewportAnimation`), pixel/audio engine utilities, **51** base components, **59** signature blocks, and **113** pixel icons
- `nibble-ui/icons` — tree-shakeable 16×16 crisp-edge pixel SVG icons across **9 categories**
- `nibble-ui/styles.css` — compiled standalone stylesheet with all tokens, 4 micro-pixel densities, `PixelCursor`, CRT overlay, and 5 Light/Dark themes

## Highlights in `v0.13.0`

- **51 Base Components** built on `@base-ui/react` + CVA (`Button`, `Dialog`, `Select`/`SimpleSelect`, `DatePicker`, `Combobox`, `CommandMenu`, `Resizable`, `Carousel`, `Drawer`, `HoverCard`, `ScrollArea`, `Collapsible`, `InputGroup`, `FileDropzone`, and more)
- **59 Signature Blocks** including:
  - **Game-Dev Studio:** `PixelTilemapEditor` (Wang 16-bitmask auto-tiling), `PixelSpriteTurntable` (8-direction + Aseprite JSON)
  - **RPG & Arcade:** `PixelSkillTree`, `PixelQuestLog`, `PixelLeaderboard`, `PixelSaveSlots`, playable `PixelArcade404`
  - **SaaS & Marketing:** `PixelPricingTable`, `PixelAuthCard`, `PixelFeatureBento`, `PixelTestimonialWall`
  - **64-BIT Art & Creative Studio:** `PixelPainting` (9 museum pieces), `PixelLivingCard` (4 scrubbable 24h worlds), `PixelIsometricWeather`, `PixelSceneComposer` (36 stamps), `PixelVfxStudio` (16 effects), `PixelSpriteEditor`, `PixelSoundStudio`, `PixelFocusTimer`, `PixelPalettePicker`, `PixelExportPanel`, `PixelProjectChecklist`, `PixelPromptLibrary`
  - **AI Chat & Apps:** `PixelFullChat`, `ExecutionTrace`, `PixelQuestionnaire`, `DataFlow`, `DataTable`, `KanbanBoard`, and **4 full-app templates** (`TemplateOsDesktop`, `TemplateRpgPortfolio` with 5 realms, `TemplateAiWorkspace`, `TemplateOpsDashboard`)
- **Viewport Auto-Freeze:** `useViewportAnimation` pauses off-screen and hidden-tab canvas loops automatically.

## Links

- **Live Docs & Theme Studio:** https://trungtien-org.github.io/nibble-ui/
- **Releases & Changelog (`v0.13.0`):** https://trungtien-org.github.io/nibble-ui/releases
- **Pixel World Showcase:** https://trungtien-org.github.io/nibble-ui/world
- **Templates:** https://trungtien-org.github.io/nibble-ui/templates
- **Icons (113):** https://trungtien-org.github.io/nibble-ui/docs/icons
- **AI Skills Hub:** https://trungtien-org.github.io/nibble-ui/skills
- **Registry Index (`llms.txt`):** https://trungtien-org.github.io/nibble-ui/llms.txt
- **Repository:** https://github.com/trungtien-org/nibble-ui
- **License:** MIT
