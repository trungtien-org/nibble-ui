# Nibble UI

Multi-era pixel component library for React 19 & Tailwind CSS v4 — one unified API that transforms across **5 iconic pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both Light and Dark modes, with optional CRT scanlines, 8-bit Web Audio synthesis, **32 base components**, **14 signature blocks**, and **113 crisp 16×16 pixel SVG icons** across **9 categories** (**49 registry items**).

Thư viện component pixel đa thời đại cho React 19 & Tailwind CSS v4 — một API duy nhất biến hình qua **5 phong cách pixel kinh điển** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) ở cả chế độ Sáng/Tối, hỗ trợ CRT scanlines, âm thanh Web Audio 8-bit, **32 base components**, **14 signature blocks**, và **113 pixel SVG icons (16×16)** chia làm **9 danh mục** (**49 registry items**) tối ưu typography tiếng Việt.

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
  SimpleSelect,
  DatePicker,
  DataTable,
  DataFlow,
  FileDropzone,
  KanbanBoard,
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

### Concise Data-Driven DX Examples

```tsx
// 1. One-line Select wrapper
<SimpleSelect
  defaultValue="high"
  options={[
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ]}
/>

// 2. ISO-string DatePicker (EN/VI locale, no UTC shift)
<DatePicker defaultValue="2026-12-27" locale="vi" clearable />

// 3. DataTable (rowKey optional — automatically reads row.id)
<DataTable data={rows} columns={cols} pageSize={5} selectable />

// 4. Live DataFlow pipeline with transform()
<DataFlow
  initialPayload={{ task: "Ship v0.4", priority: "high" }}
  nodes={[
    { id: "in", label: "Input", transform: (d) => ({ ...d, received: true }) },
    { id: "val", label: "Validate", transform: (d) => ({ ...d, valid: true }) },
    { id: "out", label: "Dispatch" },
  ]}
/>

// 5. FileDropzone with validation & segmented progress
<FileDropzone accept="image/*,.pdf,.json" maxFiles={4} onFilesChange={setFiles} />

// 6. Drag-and-drop KanbanBoard with keyboard column transfers
<KanbanBoard columns={cols} onMoveCard={moveCard} allowAddCard onAddCard={addCard} />
```

### Option 2: Nibble UI CLI (`@nibble-ui/cli`)

Copy source files directly into your Vite / React 19 + Tailwind CSS v4 project (with automatic recursive `registryDependencies` resolution):

```bash
npx @nibble-ui/cli init
npx @nibble-ui/cli list
npx @nibble-ui/cli add button date-picker data-table data-flow kanban-board
npx @nibble-ui/cli add file-dropzone --dry-run
npx @nibble-ui/cli skill --install
```

Override registry URL or local folder with `--registry <url|path>`, `NIBBLE_REGISTRY_URL`, or `NIBBLE_REGISTRY_BASE_URL`.

### Option 3: shadcn CLI Registry JSON

All **49 items** (3 foundation + 32 base components + 14 signature blocks) are published as shadcn-compatible JSON at `https://trungtien-org.github.io/nibble-ui/r/{name}.json`:

```bash
npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json
npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/data-flow.json
```

## Components & Blocks Catalog (49 Registry Items)

### Foundation (3 registry items)
- `nibble-styles` — Core `--nb-*` tokens, primitive classes (`.nb-surface`, `.nb-frame`, `.nb-inset`, `.nb-interactive`, `.nb-titlebar`), CRT overlay, and all 5 themes
- `nibble-provider` — `NibbleProvider`, `useNibble`, `usePixelSound`, `cn`, and SSR-safe 8-bit Web Audio synth (`playPixelSound`, `createChiptunePlayer`)
- `pixel-icons` — **113** hand-crafted crisp-edge 16×16 SVG icons across **9 categories** (`PIXEL_ICON_CATEGORIES`, `PIXEL_ICON_META`)

### 32 Base Components (`@base-ui/react` + CVA)
| Registry name | Export(s) | Description |
|---|---|---|
| `accordion` | `Accordion` | Collapsible pixel accordion with rotating `ChevronDownIcon` |
| `alert` | `Alert` | Inline alert & full-width banner with 5 semantic variants and dismiss state |
| `alert-dialog` | `AlertDialog` | Accessible confirmation modal with 4 semantic tones and 8-bit SFX |
| `avatar` | `Avatar` | Sharp square pixel avatar with fallback & status indicator |
| `badge` | `Badge` | Semantic status badge across all 5 themes |
| `breadcrumb` | `Breadcrumb` | Wrapping semantic breadcrumb trail with pixel chevron separators |
| `button` | `Button` | Mechanical press button with loading state & 8-bit click FX |
| `calendar` | `Calendar` | Single/range pixel calendar with ISO input, event dots & EN/VI locale |
| `card` | `Card` | Default, elevated, and flat frame card container |
| `checkbox` | `Checkbox` | Accessible checkbox with indeterminate state & toggle FX |
| `command-menu` | `CommandMenu` | Keyboard-first command palette (`Cmd/Ctrl+K`) |
| `date-picker` | `DatePicker` | Popover date picker with ISO string support, Today & Clear shortcuts |
| `dialog` | `Dialog` | Modal dialog with themed titlebar & close button |
| `dropdown-menu` | `DropdownMenu` | Keyboard-navigable action menu with groups & destructive items |
| `file-dropzone` | `FileDropzone` | Drag-drop uploader with validation, previews & segmented progress |
| `form-field` | `FormField`, `PasswordInput`, `SearchInput`, `NumberInput` | Accessible field wrapper and real-app input primitives |
| `input` | `Input` | Recessed pixel text input with leading/trailing slots & `clearable` |
| `kbd` | `Kbd` | Raised mechanical pixel keycap indicator |
| `pagination` | `Pagination` | Smart ellipsis pagination with compact mobile mode |
| `popover` | `Popover` | Anchored Base UI pixel popover overlay |
| `progress` | `Progress` | Segmented or continuous progress bar |
| `select` | `Select`, `SimpleSelect` | Accessible dropdown select + one-line `SimpleSelect` wrapper |
| `sheet` | `Sheet` | Slide-in drawer panel (`left`, `right`, `bottom`) |
| `slider` | `Slider` | Square-thumb pixel slider with segmented track & readout |
| `spinner` | `Spinner` | Pure pixel spinner (`dots`, `blocks`, `orbit`) |
| `switch` | `Switch` | Mechanical pixel toggle switch with optional FX |
| `tabs` | `Tabs` | Pixel tabs with distinct active elevation per theme |
| `tag-input` | `TagInput` | Chip/tag input with Enter/comma, `maxTags` & quick suggestions |
| `textarea` | `Textarea` | Multi-line textarea with `showCount`, `autoResize`, error & resize |
| `toast` | `Toast` | Semantic toast notifications with sound FX |
| `toggle-group` | `ToggleGroup` | Single or multi-select pixel toggle group |
| `tooltip` | `Tooltip` | Composable tooltip & `SimpleTooltip` wrapper |

### 14 Signature Blocks
| Registry name | Export(s) | Description |
|---|---|---|
| `arcade-dock` | `ArcadeDock` | Icon launcher dock with stepped magnification (`1x`/`1.15x`/`1.35x`) & keyboard nav |
| `crt-overlay` | `CrtOverlay` | Non-interactive CRT scanline overlay with intensity, phosphor tint & vignette |
| `data-flow` | `DataFlow` | Animated pipeline diagram with `initialPayload`, `transform()` & JSON inspector |
| `data-table` | `DataTable` | Searchable, sortable, selectable pixel table with pagination & auto `row.id` |
| `inventory-grid` | `InventoryGrid` | RPG equipment grid with 4 rarity tiers, filters, detail inspector & equip SFX |
| `kanban-board` | `KanbanBoard`, `DraggableFrame` | Drag-drop Kanban board + bounded floating draggable panel |
| `notification-center` | `NotificationCenter` | Bell popover & inline inbox with unread badge, filters & actions |
| `pixel-chart` | `PixelChart` | Crisp-edge segmented Bar & stepped Line SVG chart with tooltips |
| `pixel-player` | `PixelPlayer` | Winamp-inspired 8-bit chiptune player with visualizer & real Web Audio synth |
| `pixel-window` | `PixelWindow` | Retro OS window frame with minimize/maximize/close, `menuBar` & `statusBar` |
| `retro-terminal` | `RetroTerminal` | Interactive CRT terminal with command history, blinking cursor & built-in commands |
| `rpg-dialog` | `RpgDialog` | 16-bit JRPG dialogue box with typewriter reveal, portrait & keyboard choices |
| `stat-bar` | `StatBar` | Segmented HP/MP/XP/custom meter with low-threshold warning blink |
| `timeline` | `Stepper`, `ActivityFeed` | Responsive workflow Stepper & filterable ActivityFeed timeline |

### 113 Pixel Icons (16×16 · 9 Categories)
Import from `"nibble-ui"` or tree-shake from `"nibble-ui/icons"`:
- Categories (`PIXEL_ICON_CATEGORIES`): `navigation`, `actions`, `calendar`, `users`, `media`, `files`, `data`, `commerce`, `status`
- Browse and filter all 113 icons with live size & tag search at **`/docs/icons`**.

## Theme Studio & AI Readiness

- **Theme Studio (`apps/web`):** Preview and toggle all 5 themes × Light/Dark + CRT + sound live, interact with all 14 signature blocks (including the connected Form → `DataFlow` → `DataTable` / `PixelChart` / `NotificationCenter` / `KanbanBoard` app), copy installation snippets, and inspect generated CSS variables.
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

- `packages/ui` — Core npm package (`nibble-ui`): tokens, 5 themes, `NibbleProvider`, Web Audio synth, 113 pixel icons, 32 components, 14 blocks
- `packages/cli` — CLI (`@nibble-ui/cli`: `init | add | list | skill`)
- `apps/web` — Bilingual EN/VI showcase, docs, 113-icon gallery, Connected Data-Flow Studio, and Theme Studio (Vite 6 + React 19 + Tailwind CSS v4)
- `scripts/build-registry.mjs` — Scans `@registry` JSDoc pragmas and relative imports to emit shadcn-compatible registry JSON and `llms.txt`
- `.github/workflows` — CI (`ci.yml`) and GitHub Pages docs deploy (`pages.yml`)

## License

MIT © 2026 trungtien-org / Nibble UI
