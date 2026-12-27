# Nibble UI

Multi-era pixel component library for React 19 & Tailwind CSS v4 — one unified API that transforms across **5 iconic pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both Light and Dark modes, with optional CRT scanlines, 8-bit Web Audio synthesis, **20 base components**, **8 signature blocks**, and **32 crisp 16×16 pixel SVG icons**.

Thư viện component pixel đa thời đại cho React 19 & Tailwind CSS v4 — một API duy nhất biến hình qua **5 phong cách pixel kinh điển** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) ở cả chế độ Sáng/Tối, hỗ trợ CRT scanlines, âm thanh Web Audio 8-bit, **20 base components**, **8 signature blocks**, và **32 pixel SVG icons (16×16)** tối ưu typography tiếng Việt.

- **Docs & Theme Studio:** https://trungtien-org.github.io/nibble-ui/
- **Registry Index:** https://trungtien-org.github.io/nibble-ui/r/registry.json
- **AI Agent Guide (`llms.txt`):** https://trungtien-org.github.io/nibble-ui/llms.txt
- **License:** MIT

## 5 Pixel Themes × Light / Dark

| Theme | Era / Phong cách | Visual Identity / Đặc điểm |
|---|---|---|
| `8bit` | NES / Arcade | Stepped pixel corners, bold ink borders, 45° hard shadows, arcade accents |
| `gameboy` | DMG-01 | Classic 4-shade olive LCD palette, subtle dot-matrix screen texture |
| `rpg` | 16-bit SNES / JRPG | Double ornamental royal/gold frames, hard 2px text shadows |
| `win98` | Retro OS 95/98 | 3D outset/inset bevels, classic navy-to-blue gradient titlebars |
| `neo` | Modern Neo-Pixel | Crisp 0px corners, clean 2px borders, high legibility for modern apps |

Control themes, modes, CRT overlay, and sound via `<NibbleProvider>` (`target="root"` or scoped `target="self"`):
- `data-nibble-theme`: `"8bit" | "gameboy" | "rpg" | "win98" | "neo"`
- `data-nibble-mode`: `"light" | "dark"`
- `data-nibble-crt`: `"true" | "false"`

## Installation / Cài đặt

### Option 1: Standalone npm package (không cần cấu hình Tailwind)

```bash
npm install nibble-ui
```

```tsx
import {
  NibbleProvider,
  Button,
  Badge,
  PixelWindow,
  HeartIcon,
} from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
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

### Option 2: Nibble UI CLI (`@nibble-ui/cli`)

Copy source files directly into your Vite / React 19 + Tailwind CSS v4 project (with automatic recursive `registryDependencies` resolution):

```bash
npx @nibble-ui/cli init
npx @nibble-ui/cli list
npx @nibble-ui/cli add button select pixel-window pixel-player inventory-grid
npx @nibble-ui/cli add stat-bar --dry-run
npx @nibble-ui/cli skill --install
```

Override registry URL or local folder with `--registry <url|path>`, `NIBBLE_REGISTRY_URL`, or `NIBBLE_REGISTRY_BASE_URL`.

### Option 3: shadcn CLI Registry JSON

Every foundation item, component, and block is published as a shadcn-compatible JSON item at `https://trungtien-org.github.io/nibble-ui/r/{name}.json`:

```bash
npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json
npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/pixel-window.json
```

## Components & Blocks Catalog

### Foundation (3 registry items)
- `nibble-styles` — Core `--nb-*` tokens, primitive classes (`.nb-surface`, `.nb-frame`, `.nb-inset`, `.nb-interactive`, `.nb-titlebar`), CRT overlay, and all 5 themes
- `nibble-provider` — `NibbleProvider`, `useNibble`, `usePixelSound`, `cn`, and SSR-safe 8-bit Web Audio synth (`playPixelSound`, `createChiptunePlayer`)
- `pixel-icons` — 32 hand-crafted crisp-edge 16×16 SVG icons

### 20 Base Components (`@base-ui/react` + CVA)
| Registry name | Export | Description |
|---|---|---|
| `accordion` | `Accordion` | Collapsible pixel accordion with rotating `ChevronDownIcon` |
| `avatar` | `Avatar` | Sharp square pixel avatar with fallback & status indicator |
| `badge` | `Badge` | Semantic status badge across all 5 themes |
| `button` | `Button` | Mechanical press button with loading state & 8-bit click FX |
| `card` | `Card` | Default, elevated, and flat frame card container |
| `checkbox` | `Checkbox` | Accessible checkbox with indeterminate state & toggle FX |
| `command-menu` | `CommandMenu` | Keyboard-first command palette (`Cmd/Ctrl+K`) |
| `dialog` | `Dialog` | Modal dialog with themed titlebar & close button |
| `input` | `Input` | Recessed pixel text input with leading/trailing slots |
| `kbd` | `Kbd` | Raised mechanical pixel keycap indicator |
| `progress` | `Progress` | Segmented or continuous progress bar |
| `select` | `Select` | Accessible dropdown select with grouped options |
| `slider` | `Slider` | Square-thumb pixel slider with segmented track & readout |
| `spinner` | `Spinner` | Pure pixel spinner (`dots`, `blocks`, `orbit`) |
| `switch` | `Switch` | Mechanical pixel toggle switch with optional FX |
| `tabs` | `Tabs` | Pixel tabs with distinct active elevation per theme |
| `textarea` | `Textarea` | Recessed multi-line textarea with error & resize support |
| `toast` | `Toast` | Semantic toast notifications with sound FX |
| `toggle-group` | `ToggleGroup` | Single or multi-select pixel toggle group |
| `tooltip` | `Tooltip` | Composable tooltip & `SimpleTooltip` wrapper |

### 8 Signature Blocks
| Registry name | Export | Description |
|---|---|---|
| `arcade-dock` | `ArcadeDock` | Icon launcher dock with stepped magnification (`1x`/`1.15x`/`1.35x`) & keyboard nav |
| `crt-overlay` | `CrtOverlay` | Non-interactive CRT scanline overlay with intensity, phosphor tint & vignette |
| `inventory-grid` | `InventoryGrid` | RPG equipment grid with 4 rarity tiers, filters, detail inspector & equip SFX |
| `pixel-player` | `PixelPlayer` | Winamp-inspired 8-bit chiptune player with visualizer & real Web Audio synth |
| `pixel-window` | `PixelWindow` | Retro OS window frame with minimize/maximize/close, `menuBar` & `statusBar` |
| `retro-terminal` | `RetroTerminal` | Interactive CRT terminal with command history, blinking cursor & built-in commands |
| `rpg-dialog` | `RpgDialog` | 16-bit JRPG dialogue box with typewriter reveal, portrait & keyboard choices |
| `stat-bar` | `StatBar` | Segmented HP/MP/XP/custom meter with low-threshold warning blink |

### 32 Pixel Icons (16×16)
Import from `"nibble-ui"` or tree-shake from `"nibble-ui/icons"`:

`HeartIcon`, `StarIcon`, `SwordIcon`, `ShieldIcon`, `CoinIcon`, `TerminalIcon`, `WindowMinIcon`, `WindowMaxIcon`, `WindowCloseIcon`, `CheckIcon`, `CloseIcon`, `ChevronDownIcon`, `ChevronRightIcon`, `SearchIcon`, `SunIcon`, `MoonIcon`, `VolumeOnIcon`, `VolumeOffIcon`, `CopyIcon`, `SparklesIcon`, `FolderIcon`, `FileIcon`, `GlobeIcon`, `GithubIcon`, `PlayIcon`, `PauseIcon`, `SettingsIcon`, `MenuIcon`, `InfoIcon`, `WarningIcon`, `BoltIcon`, `TrophyIcon` (plus `PIXEL_ICONS` map and `PIXEL_ICON_NAMES`).

## Theme Studio & AI Readiness

- **Theme Studio (`apps/web`):** Preview and toggle all 5 themes × Light/Dark + CRT + sound live in the showcase and across all docs pages, copy installation snippets, and inspect generated CSS variables.
- **`llms.txt` & Skill:** Run `npx @nibble-ui/cli skill --install` to add `.agents/skills/nibble-ui/SKILL.md`, or point AI coding agents at `https://trungtien-org.github.io/nibble-ui/llms.txt`.

## Development Scripts / Lệnh phát triển

```bash
npm run dev             # Start apps/web dev server (Vite 6)
npm run typecheck       # Typecheck packages/ui, packages/cli, apps/web
npm test                # Run Vitest unit tests in packages/ui
npm run build:registry  # Regenerate apps/web/public/r/*.json, registry.json, and llms.txt
npm run build           # Full build: packages/ui -> packages/cli -> registry -> apps/web
```

## Structure / Cấu trúc

- `packages/ui` — Core npm package (`nibble-ui`): tokens, 5 themes, `NibbleProvider`, Web Audio synth, 32 pixel icons, 20 components, 8 blocks
- `packages/cli` — CLI (`@nibble-ui/cli`: `init | add | list | skill`)
- `apps/web` — Bilingual EN/VI showcase, docs, and Theme Studio (Vite 6 + React 19 + Tailwind CSS v4)
- `scripts/build-registry.mjs` — Scans `@registry` JSDoc pragmas and relative imports to emit shadcn-compatible registry JSON and `llms.txt`
- `.github/workflows` — CI (`ci.yml`) and GitHub Pages docs deploy (`pages.yml`)

## License

MIT © 2026 trungtien-org / Nibble UI
