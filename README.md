# Nibble UI

Multi-era pixel component library for React 19 & Tailwind CSS v4 — one unified API that transforms across **5 iconic pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) × **4 micro-pixel densities** (`micro` 1px, `crisp` 2px, `classic` 3px, `chunky` 4px) × **8/16/32/64-BIT HD pixel art**, in both Light and Dark modes, with optional `PixelCursor`, CRT scanlines, 8-bit Web Audio synthesis, **51 base components**, **59 signature blocks** (including **Game-Dev Studio**, **RPG/Arcade Suite**, **SaaS Marketing Kit**, **4 full-app templates** with **5 RPG Portfolio realms**, **7 Creative Pixel Studio tools**, and a **Multi-room AI Chat Suite**), **9 animated 64-BIT museum paintings**, **16 VFX effects + Aseprite JSON export**, **113 crisp 16×16 pixel SVG icons** across **9 categories**, **36 animated 32px/64px pixel stamps**, **25 living flora/critter sprites**, **built-in stdio MCP server**, and **12 open-source `nbl-*` AI Skills** (**113 registry items** / **110 docs pages**).

Thư viện component pixel đa thời đại cho React 19 & Tailwind CSS v4 — một API duy nhất biến hình qua **5 phong cách pixel kinh điển** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) × **4 mật độ micro-pixel** (`micro` 1px, `crisp` 2px, `classic` 3px, `chunky` 4px) × **nghệ thuật pixel 8/16/32/64-BIT** ở cả chế độ Sáng/Tối, hỗ trợ `PixelCursor`, CRT scanlines, âm thanh Web Audio 8-bit, **51 base components**, **59 signature blocks** (gồm **Game-Dev Studio**, **Bộ RPG/Arcade**, **Gói SaaS/Marketing**, **4 full-app templates** với **5 Realms RPG Portfolio**, **7 công cụ Creative Pixel Studio** và **bộ AI Chat đa phòng**), **9 tranh bảo tàng 64-BIT**, **16 hiệu ứng VFX + xuất Aseprite JSON**, **113 pixel SVG icons (16×16)** chia làm **9 danh mục**, **36 mảnh pixel art 32px/64px**, **25 sprite thiên nhiên/sinh vật sống động**, **máy chủ MCP stdio tích hợp** và **12 AI Skills `nbl-*` mã nguồn mở** (**113 registry items** / **110 trang docs**) tối ưu typography tiếng Việt.

- **Docs & Theme Studio:** https://trungtien-org.github.io/nibble-ui/
- **Releases & Changelog (`v0.13.0`):** https://trungtien-org.github.io/nibble-ui/releases · [CHANGELOG.md](./CHANGELOG.md)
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
- `data-nibble-density`: `"micro" | "crisp" | "classic" | "chunky"` (`1px / 2px / 3px / 4px`)
- `data-nibble-cursor`: `"native" | "pixel"` (optional 16×16 crisp-edge SVG cursor set)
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
npx @nibble-ui/cli skill list
npx @nibble-ui/cli skill add all
npx @nibble-ui/cli skill add pixel-dither --claude
npx @nibble-ui/cli skill --install
npx @nibble-ui/cli mcp
```

Override registry URL or local folder with `--registry <url|path>`, `NIBBLE_REGISTRY_URL`, or `NIBBLE_REGISTRY_BASE_URL`.

### Option 3: shadcn CLI Registry JSON

All **113 items** (3 foundation + 51 base components + 59 signature blocks including 4 full-app templates) are published as shadcn-compatible JSON at `https://trungtien-org.github.io/nibble-ui/r/{name}.json`:

```bash
npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json
npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/data-flow.json
```

## Components & Blocks Catalog (113 Registry Items)

### Foundation (3 registry items)
- `nibble-styles` — Core `--nb-*` tokens, 4 micro-pixel densities (`micro`, `crisp`, `classic`, `chunky`), `PixelCursor`, primitive classes (`.nb-surface`, `.nb-frame`, `.nb-inset`, `.nb-interactive`, `.nb-titlebar`), CRT overlay, and all 5 themes
- `nibble-provider` — `NibbleProvider`, `useNibble` (including `cursor`/`setCursor`), `usePixelSound`, `cn`, pixel engine utilities (`BAYER_4X4`, `parsePixelGrid`), and SSR-safe 8-bit Web Audio synth (`playPixelSound`, `createChiptunePlayer`)
- `pixel-icons` — **113** hand-crafted crisp-edge 16×16 SVG icons across **9 categories** (`PIXEL_ICON_CATEGORIES`, `PIXEL_ICON_META`)

### 51 Base Components (`@base-ui/react` + CVA)
| Registry name | Export(s) | Description |
|---|---|---|
| `accordion` | `Accordion` | Collapsible pixel accordion with rotating `ChevronDownIcon` |
| `action-button` | `ActionButton`, `HoldButton` | Async state action button + safety press-and-hold destructive button |
| `alert` | `Alert` | Inline alert & full-width banner with 5 semantic variants and dismiss state |
| `alert-dialog` | `AlertDialog` | Accessible confirmation modal with 4 semantic tones and 8-bit SFX |
| `animated-number` | `AnimatedNumber`, `Countdown` | Tabular rolling number counter and countdown timer |
| `announcement-bar` | `AnnouncementBar` | Dismissible announcement ribbon with CTA and countdown |
| `avatar` | `Avatar` | Sharp square pixel avatar with fallback & status indicator |
| `badge` | `Badge` | Semantic status badge across all 5 themes |
| `breadcrumb` | `Breadcrumb` | Wrapping semantic breadcrumb trail with pixel chevron separators |
| `button` | `Button` | Mechanical press button with loading state & 8-bit click FX |
| `calendar` | `Calendar` | Single/range pixel calendar with ISO input, event dots & EN/VI locale |
| `card` | `Card` | Default, elevated, and flat frame card container |
| `carousel` | `Carousel` | Swipeable pixel slide carousel with stepped dots & keyboard navigation |
| `checkbox` | `Checkbox` | Accessible checkbox with indeterminate state & toggle FX |
| `code-block` | `CodeBlock`, `JsonInspector` | Collapsible code display with line highlights & interactive JSON tree |
| `collapsible` | `Collapsible` | Expandable disclosure panel with ARIA state & forceMount support |
| `combobox` | `Combobox` | Searchable single/multi-select combobox with option groups and chips |
| `command-menu` | `CommandMenu` | Keyboard-first command palette (`Cmd/Ctrl+K`) |
| `context-menu` | `ContextMenu`, `Menubar` | Right-click context menu & desktop top menubar |
| `date-picker` | `DatePicker` | Popover date picker with ISO string support, Today & Clear shortcuts |
| `dialog` | `Dialog` | Modal dialog with themed titlebar & close button |
| `drawer` | `Drawer` | Bottom pull-up mobile drawer with 5-block handle & swipe-to-dismiss |
| `dropdown-menu` | `DropdownMenu` | Keyboard-navigable action menu with groups & destructive items |
| `file-dropzone` | `FileDropzone` | Drag-drop uploader with validation, previews & segmented progress |
| `form-field` | `FormField`, `PasswordInput`, `SearchInput`, `NumberInput` | Accessible field wrapper and real-app input primitives |
| `hover-card` | `HoverCard` | Floating hover/focus preview card with viewport clamping |
| `input` | `Input` | Recessed pixel text input with leading/trailing slots & `clearable` |
| `input-group` | `InputGroup` | Unified pixel frame input group with start/end addons & buttons |
| `kbd` | `Kbd` | Raised mechanical pixel keycap indicator |
| `layout-primitives` | `AspectRatio`, `Divider`, `PixelMarker` | Aspect ratio box, pixel separator & semantic text marker |
| `otp-input` | `OtpInput` | Multi-slot OTP input with paste distribution & masked mode |
| `pagination` | `Pagination` | Smart ellipsis pagination with compact mobile mode |
| `pixel-art` | `PixelSprite`, `PixelDither`, `PixelFrame` | ASCII/layered sprites, ordered Bayer dither overlays & stepped frames |
| `popover` | `Popover` | Anchored Base UI pixel popover overlay |
| `progress` | `Progress` | Segmented or continuous progress bar |
| `radio-group` | `RadioGroup`, `RadioGroupItem`, `SegmentedControl` | Classic/card radio groups and keyboard-navigable segmented control |
| `resizable` | `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` | Draggable split panels with 3×2 pixel grip & keyboard resizing |
| `scroll-area` | `ScrollArea` | Custom segmented pixel scrollbar container synced via ResizeObserver |
| `secret-field` | `SecretField` | Masked API key field with reveal, copy & async rotation |
| `select` | `Select`, `SimpleSelect` | Accessible dropdown select + one-line `SimpleSelect` wrapper |
| `sheet` | `Sheet` | Slide-in drawer panel (`left`, `right`, `bottom`) |
| `skeleton` | `Skeleton`, `EmptyState` | Stepped pixel loading placeholders & empty state panels |
| `slider` | `Slider` | Square-thumb pixel slider with segmented track & readout |
| `spinner` | `Spinner` | Pure pixel spinner (`dots`, `blocks`, `orbit`) |
| `switch` | `Switch` | Mechanical pixel toggle switch with optional FX |
| `tabs` | `Tabs` | Pixel tabs with distinct active elevation per theme |
| `tag-input` | `TagInput` | Chip/tag input with Enter/comma, `maxTags` & quick suggestions |
| `textarea` | `Textarea` | Multi-line textarea with `showCount`, `autoResize`, error & resize |
| `toast` | `Toast` | Semantic toast notifications with sound FX |
| `toggle-group` | `ToggleGroup` | Single or multi-select pixel toggle group |
| `tooltip` | `Tooltip` | Composable tooltip & `SimpleTooltip` wrapper |

### 59 Signature Blocks (incl. Game-Dev Studio, RPG/Arcade, SaaS Kit, 4 Full-App Templates, Creative Studio & Chat Suite)
| Registry name | Export(s) | Description |
|---|---|---|
| `ai-agent` | `ChatComposer`, `ToolCallCard`, `ApprovalPrompt`, `ContextWindow` | Complete retro AI chat, tool trace, risk approval & context bar kit |
| `app-shell` | `AppShell` | Responsive sidebar/header app layout with `contained` preview support |
| `arcade-dock` | `ArcadeDock` | Icon launcher dock with stepped magnification (`1x`/`1.15x`/`1.35x`) & keyboard nav |
| `control-center` | `PixelControlCenter`, `AvatarGroup` | 2×2 OS quick-toggles, vertical Brightness/Volume sliders & stacked avatars |
| `crt-overlay` | `CrtOverlay` | Non-interactive CRT scanline overlay with intensity, phosphor tint & vignette |
| `data-flow` | `DataFlow` | Animated pipeline diagram with `initialPayload`, `transform()` & JSON inspector |
| `data-table` | `DataTable` | Searchable, sortable, selectable pixel table with pagination & auto `row.id` |
| `decode-text` | `DecodeText` | Cipher-scramble glyph decoder for retro headings & labels |
| `dot-matrix` | `DotMatrixDisplay`, `DotMatrixCard` | 5×7 LED dot-matrix typography & telemetry cards |
| `inventory-grid` | `InventoryGrid` | RPG equipment grid with 4 rarity tiers, filters, detail inspector & equip SFX |
| `kanban-board` | `KanbanBoard`, `DraggableFrame` | Drag-drop Kanban board + bounded floating draggable panel |
| `notification-center` | `NotificationCenter` | Bell popover & inline inbox with unread badge, filters & actions |
| `pixel-arcade-404` | `PixelArcade404` | Playable 8-bit Brick Breaker 404 screen with keyboard/touch controls & auto-freeze |
| `pixel-auth-card` | `PixelAuthCard` | Sign In / Sign Up / Reset card with validation, password toggle & OAuth actions |
| `pixel-character` | `PixelCharacter` | 6 animated companions with 5 actions, speech bubble & HP bar |
| `pixel-chart` | `PixelChart` | Crisp-edge segmented Bar & stepped Line SVG chart with tooltips |
| `pixel-execution-trace` | `ExecutionTrace` | Stepped execution trace with status, timing & copyable payloads |
| `pixel-export-panel` | `PixelExportPanel` | Asset exporter (PNG/SVG/CSS/JSON, 1×–8×, Bayer hints & manifest preview) |
| `pixel-flora` | `PixelFlora`, `PixelTerrarium` | **25** multicolor living flora/critter sprites + interactive garden builder |
| `pixel-focus-timer` | `PixelFocusTimer` | Pomodoro focus timer with 60fps Bayer-dithered hourglass & candle canvas, 3 modes, 8-bit chime & session counter |
| `pixel-folder-deck` | `PixelFolder`, `PixelCardDeck` | Fanning OS folder and clickable/keyboard stacked card deck |
| `pixel-full-chat` | `PixelFullChat` | Multi-room chat suite with draft persistence, attachments, questionnaires & traces |
| `pixel-isometric-weather` | `PixelIsometricWeather` | 64-bit Ghibli-inspired floating isometric pixel island diorama with waterfall, cottage, hourly curve & 5-day forecast |
| `pixel-leaderboard` | `PixelLeaderboard` | Arcade/RPG leaderboard with top-3 podium, pixel medals, rank deltas & period filters |
| `pixel-liquid` | `PixelLiquidMeter` | Dithered pouring liquid meter with faucet animation & Undo |
| `pixel-living-card` | `PixelLivingCard`, `PixelWeatherWorld`, `PixelTreeCard`, `PixelCelestialCard`, `PixelGardenCard` | 4 interactive 24-hour living pixel worlds with Bayer-dithered lighting scrubber |
| `pixel-marketing-showcase` | `PixelFeatureBento`, `PixelTestimonialWall` | Asymmetric pixel feature bento grid & filterable 8-bit star testimonial wall |
| `pixel-painting` | `PixelPainting` | Museum-framed 64-bit animated gallery of **9 paintings** (`solar-cosmos`, `lunar-orbit`, `saturn-rings`, `world-tree-star`, `sky-island`, `eclipse-citadel`, `sunlit-ruins`, `hex-wave-orb`, `twin-horizon-sea`) |
| `pixel-palette-picker` | `PixelPalettePicker` | 5-swatch palette workbench with 6 presets, 16×16 live sprite recolor & `.gpl`/CSS/JSON export |
| `pixel-player` | `PixelPlayer` | Winamp-inspired 8-bit chiptune player with visualizer & real Web Audio synth |
| `pixel-pricing-table` | `PixelPricingTable` | Multi-tier pricing grid with monthly/yearly toggle, savings badge & popular plan |
| `pixel-project-checklist` | `PixelProjectChecklist` | 4-stage pixel workflow checklist with 16-segment XP bar & add/remove tasks |
| `pixel-prompt-library` | `PixelPromptLibrary` | 8 pixel art prompt templates with bit-depth, lighting, dither & palette modifiers |
| `pixel-quest-log` | `PixelQuestLog` | RPG quest tracker with main/side filters, objectives, XP bar & claimable rewards |
| `pixel-questionnaire` | `PixelQuestionnaire` | Inline single/multi-choice card with keycaps (1–9), Other input & summary edit |
| `pixel-save-slots` | `PixelSaveSlots`, `GameMenuOverlay` | RPG save/load slot manager with pixel biome thumbnails + Main/Pause/Game Over overlay |
| `pixel-scene` | `PixelScene` | Layered 8/16/32/64-bit pixel dioramas (meadow, cottage, castle, cybercity) × 4 times × 6 weather |
| `pixel-scene-composer` | `PixelSceneComposer`, `PixelComposedScene`, `exportComposedScenePng`, `buildComposedSceneJsx` | Drag-and-drop 64-BIT living scene studio with 36 stamps, 24h lighting, 4 backdrops, 5 weather overlays, 4 presets, HD PNG & React JSX export |
| `pixel-scenic-footer` | `PixelScenicFooter`, `PixelScenicCanvas` | Animated 8/16/32-bit scenic footers (`meadow-sky`, `sakura-pagoda`, `night-cottage`) + newsletter |
| `pixel-skill-tree` | `PixelSkillTree` | Interactive 3-branch RPG skill tree with stepped connectors, prerequisites & respec |
| `pixel-sound-studio` | `PixelSoundStudio` | Zero-asset 8-bit Web Audio synth with 4 waveforms, 8 presets, 60fps oscilloscope & copyable JS snippet |
| `pixel-speech-bubble` | `SpeechBubble`, `MessageAttachment`, `MessageScroller` | Stepped pixel speech bubbles, attachment cards & smart reading-position scroller |
| `pixel-sprite-editor` | `PixelSpriteEditor` | Browser pixel sprite editor (8/16/32px, 4 frames, BFS bucket, mirror X, PNG/SVG/Aseprite JSON/JSX export) |
| `pixel-sprite-turntable` | `PixelSpriteTurntable` | 8-direction character turntable with live animations, outfit palettes & Aseprite JSON export |
| `pixel-stamp` | `PixelStamp`, `PixelStampGallery`, `exportStampPng` | **36** animated 32px/64px Bayer-dithered pixel stamps across 7 categories with 24h lighting & transparent PNG export |
| `pixel-tilemap-editor` | `PixelTilemapEditor` | 2D tilemap painter with Wang 16-bitmask auto-tiling, island generator & PNG/JSON export |
| `pixel-vfx-studio` | `PixelVfxStudio`, `PixelVfxCanvas`, `renderPixelVfxFrame` | Seeded 6-stage procedural VFX studio (**16 effects** across 4 categories) + PNG & Aseprite JSON atlas export |
| `pixel-weather` | `PixelWeather` | Animated 6-state weather widget (`8/16/32/64-bit`) with °C/°F toggle & EN/VI forecast |
| `pixel-window` | `PixelWindow` | Retro OS window frame with minimize/maximize/close, `menuBar` & `statusBar` |
| `pixel-world` | `PixelWorld` | Interactive 8/16/32/64-bit living world uniting scenes, characters & weather in EN/VI |
| `retro-terminal` | `RetroTerminal` | Interactive CRT terminal with command history, blinking cursor & built-in commands |
| `rpg-dialog` | `RpgDialog` | 16-bit JRPG dialogue box with typewriter reveal, portrait & keyboard choices |
| `stat-bar` | `StatBar` | Segmented HP/MP/XP/custom meter with low-threshold warning blink |
| `template-ai-workspace` | `TemplateAiWorkspace` | Full-app AI agent command center with ChatComposer, ToolCallCard, ApprovalPrompt, ContextWindow & CodeBlock |
| `template-ops-dashboard` | `TemplateOpsDashboard` | Full-app SaaS analytics & incident ops dashboard with KPIs, UptimeBar, PixelChart, DataTable, Kanban & SecretField |
| `template-os-desktop` | `TemplateOsDesktop` | Full-app Retro Pixel OS desktop with 64-BIT 24h wallpaper, toggleable PixelWindow apps, Control Center & ArcadeDock |
| `template-rpg-portfolio` | `TemplateRpgPortfolio` | Full-app indie studio portfolio with **5 cosmic/mythic realms**, PixelLivingCard hero, branching RpgDialog, 64-BIT PixelPainting & PixelScenicFooter |
| `timeline` | `Stepper`, `ActivityFeed` | Responsive workflow Stepper & filterable ActivityFeed timeline |
| `uptime-heatmap` | `UptimeBar`, `PixelHeatmap` | 30–90 day uptime status bar & GitHub-style contribution heatmap |

### 113 Pixel Icons (16×16 · 9 Categories)
Import from `"nibble-ui"` or tree-shake from `"nibble-ui/icons"`:
- Categories (`PIXEL_ICON_CATEGORIES`): `navigation`, `actions`, `calendar`, `users`, `media`, `files`, `data`, `commerce`, `status`
- Browse and filter all 113 icons with live size & tag search at **`/docs/icons`**.

## Theme Studio, Built-in MCP & Open-Source AI Skills

- **Theme Studio & Pixel World (`apps/web`):** Preview and toggle all 5 themes × 4 micro-pixel densities × Light/Dark + `PixelCursor` + `Dawn` / `Morning Haze` sky palettes + CRT + sound live via the compact header theme dropdown. Explore `/world` (4 scrubbable 24h `PixelLivingCard` worlds, `PixelSceneComposer` drag-and-drop 64-BIT studio, 64-BIT `PixelWorld`, `PixelTerrarium`, 36 `PixelStamp` library, 25 `PixelFlora` + 6 `PixelCharacter` with 1-click JSX/SVG/PNG export, **9-piece 64-BIT `PixelPainting` gallery**, **16-effect `PixelVfxStudio` + Aseprite JSON**, **64-BIT `PixelIsometricWeather` waterfall island**, **Creative Pixel Studio** (`PixelSpriteEditor`, `PixelSoundStudio`, `PixelFocusTimer`), and `PixelScenicFooter`).
- **1-Click Icon Exporter (`/docs/icons`):** Browse and filter all 113 icons with live `Copy JSX`, crisp `Copy SVG`, and 128×128 `Download PNG`.
- **Built-in stdio MCP Server & Agent Skills Hub (`/skills` & `/docs/skills`):**
  - **12 modular `nbl-*` skills** (`6 executable` zero-dependency Node 22 scripts + `6 playbooks`) across 3 categories (`pixel-art`, `ui-architecture`, `tooling-audit`).
  - Install full pack or single skills: `npx skills add trungtien-org/nibble-ui`, `npx @nibble-ui/cli skill add all`, or `npx @nibble-ui/cli skill add <slug>` (append `--claude` for `.claude/skills/`).
  - Run MCP server: `npx -y @nibble-ui/cli mcp` (exposes **8 tools**: `list_components`, `search_components`, `get_component`, `list_themes_and_tokens`, `get_pixel_art_guide`, `generate_pixel_vfx_spec`, `list_skills`, `get_skill` + 3 resources).
  - Serve static AI index at `https://trungtien-org.github.io/nibble-ui/llms.txt`.

## Development Scripts / Lệnh phát triển

```bash
npm run dev             # Start apps/web dev server (Vite 6)
npm run typecheck       # Typecheck packages/ui, packages/cli, apps/web
npm test                # Run Vitest unit tests in packages/ui
npm run build:registry  # Regenerate apps/web/public/r/*.json, registry.json, and llms.txt
npm run build           # Full build: packages/ui -> packages/cli -> registry -> apps/web
```

## Structure / Cấu trúc

- `packages/ui` — Core npm package (`nibble-ui`): tokens, 5 themes, 4 micro-pixel densities, `PixelCursor`, `NibbleProvider`, Web Audio synth, 113 pixel icons, 51 components, 59 blocks (incl. Game-Dev Studio, RPG/Arcade Suite, SaaS Kit, 4 full-app templates with 5 RPG realms, 7 Creative Pixel Studio tools, Multi-room AI Chat Suite, 9 paintings, 16 VFX + Aseprite JSON, 8/16/32/64-bit HD art), 36 pixel stamps (32/64px), 25 flora sprites
- `packages/cli` — CLI (`@nibble-ui/cli`: `init | add | list | skill | mcp`) with zero-dependency stdio MCP server
- `skills/` — Open-source AI Skills Pack: `skills/catalog.json`, 12 modular `nbl-*` skills (6 executable scripts + 6 playbooks), and `skills/nibble-ui` overview pack
- `apps/web` — Bilingual EN/VI showcase, docs, `/world` living pixel showcase, `/docs/icons` JSX/SVG/PNG exporter, `/skills` & `/docs/skills` Pixel Agent Skills Hub, Connected Data-Flow Studio, and Theme Studio (Vite 6 + React 19 + Tailwind CSS v4)
- `scripts/build-registry.mjs` — Scans `@registry` JSDoc pragmas and relative imports to emit shadcn-compatible registry JSON and `llms.txt`
- `.github/workflows` — CI (`ci.yml`) and GitHub Pages docs deploy (`pages.yml`)

## License

MIT © 2026 trungtien-org / Nibble UI
