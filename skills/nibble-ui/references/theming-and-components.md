# Theming, Tokens & Component Catalog

## 1. Provider API (`<NibbleProvider />`)

Wrap your app root (or any isolated preview stage with `target="self"`):

```tsx
<NibbleProvider
  defaultTheme="8bit"          // "8bit" | "gameboy" | "rpg" | "win98" | "neo"
  defaultMode="light"          // "light" | "dark"
  defaultDensity="crisp"       // "micro" | "crisp" | "classic" | "chunky"
  defaultCursor="native"       // "native" | "pixel"
  defaultSoundEnabled={false}  // 8-bit Web Audio synth
  defaultCrtEnabled={false}    // CRT scanline overlay
  storageKey="nibble-prefs"    // Optional localStorage persistence
  target="root"                // "root" (<html>) | "self" (scoped wrapper <div>)
>
  {children}
</NibbleProvider>
```

Access live state via `useNibble()`:
- `theme`, `setTheme(theme)`
- `mode`, `setMode(mode)`, `toggleMode()`
- `density`, `setDensity(density)`
- `cursor`, `setCursor(cursor)`
- `soundEnabled`, `setSoundEnabled(enabled)`
- `crtEnabled`, `setCrtEnabled(enabled)`
- `playSound(kind)` — also exposed via `usePixelSound()`

## 2. CSS Custom Properties & Primitive Classes

### Design Tokens
- **Grid & geometry:** `--nb-unit`, `--nb-px`, `--nb-border-width`, `--nb-shadow-offset`, `--nb-radius`
- **Surfaces & ink:** `--nb-bg`, `--nb-surface`, `--nb-surface-alt`, `--nb-fg`, `--nb-muted`, `--nb-border`
- **Accents & bevels:** `--nb-accent`, `--nb-accent-fg`, `--nb-bevel-light`, `--nb-bevel-dark`, `--nb-shadow-color`
- **Semantic status:** `--nb-danger`, `--nb-success`, `--nb-warning`, `--nb-info`
- **Typography:** `--nb-font-display`, `--nb-font-body`, `--nb-font-mono`

### Primitive Classes
- `.nb-surface` — Themed panel surface with era-authentic border styling.
- `.nb-frame` / `.nb-box` — Signature era frame (stepped 8-bit corners, double RPG gold border, Win98 3D bevel, or Neo hard shadow).
- `.nb-inset` — Recessed container for inputs, progress tracks, and terminals.
- `.nb-interactive` / `.nb-btn` — Mechanical press hover/active feedback (reduced-motion safe).
- `.nb-titlebar` — Window header bar styled per era theme.
- `.nb-pixelated` — Applies `image-rendering: pixelated; image-rendering: crisp-edges;`.
- `.nb-crt` / `[data-nibble-crt="true"]` — Non-interactive CRT scanline & vignette overlay.
- `.nb-cursor-crosshair` / `[data-nibble-cursor-type="crosshair"]` — Switches to the pixel crosshair when `data-nibble-cursor="pixel"` is active.

## 3. Pixel Cursor System (`data-nibble-cursor="pixel"`)

When `cursor="pixel"` is active, Nibble UI swaps 6 interaction states to crisp 16×16 `shape-rendering="crispEdges"` inline SVG cursors with high-contrast `#111111` outlines and `#ffffff` fills (legible in both Light & Dark modes):

| State | Trigger Selectors | Hotspot |
|---|---|---|
| Arrow (default) | Root / generic elements | `0 0` |
| Pointer Hand | `a`, `button`, `[role="button"]`, `[role="tab"]`, `[role="slider"]`, `summary`, `label[for]`, `select`, `.nb-interactive`, `.nb-btn` | `5 1` |
| Text I-Beam | Text `input`, `textarea`, `[contenteditable="true"]` | `8 8` |
| Wait Hourglass | `[aria-busy="true"]`, `[data-loading="true"]` | `8 8` |
| Crosshair | `[data-nibble-cursor-type="crosshair"]`, `.nb-cursor-crosshair` | `8 8` |
| Not-Allowed | `[disabled]`, `[aria-disabled="true"]` | `8 8` |

## 4. 8-bit Web Audio SFX (`NIBBLE_SOUND_KINDS`)

11 SSR-safe procedural Web Audio cues (disabled by default until `soundEnabled` is turned on):
`click`, `confirm`, `toggle`, `error`, `blip`, `hover`, `open`, `close`, `success`, `levelup`, `equip`.

Plus a built-in chiptune sequencer via `createChiptunePlayer(options)` and `CHIPTUNE_TRACKS`.

## 5. Component & Signature Block Catalog

Use `list_components` / `search_components` in MCP or `npx @nibble-ui/cli list` for the live generated index.

### Foundation (`base`)
- `nibble-styles` — Core CSS tokens, 5 Light/Dark themes, CRT overlay, PixelCursor.
- `nibble-provider` — React context, persistence, density/cursor/CRT controls, audio synth, `pixel-engine.ts`.
- `pixel-icons` — 113 crisp 16×16 SVG pixel icons (`PIXEL_ICONS`, `PIXEL_ICON_NAMES`).

### Base UI, Forms & Navigation (`ui`)
- **Actions & Controls:** `button`, `action-button` (`ActionButton`, `HoldButton`), `toggle-group`, `switch`, `checkbox`, `radio-group` (`RadioGroup`, `SegmentedControl`), `slider`, `kbd`.
- **Layout, Feedback & Display:** `card`, `tabs`, `accordion`, `collapsible`, `resizable`, `carousel`, `scroll-area`, `layout-primitives` (`AspectRatio`, `Divider`, `PixelMarker`), `breadcrumb`, `pagination`, `alert`, `announcement-bar`, `badge`, `avatar`, `progress`, `spinner`, `toast`, `skeleton` (`Skeleton`, `EmptyState`), `animated-number` (`AnimatedNumber`, `Countdown`), `code-block` (`CodeBlock`, `JsonInspector`).
- **Overlays & Menus:** `dialog`, `drawer`, `alert-dialog`, `sheet`, `popover`, `hover-card`, `tooltip`, `dropdown-menu`, `context-menu` (`ContextMenu`, `Menubar`), `command-menu`.
- **Inputs & Forms:** `input`, `input-group` (`InputGroup`, `InputGroupAddon`, `InputGroupInput`, `InputGroupButton`, `InputGroupText`), `textarea`, `form-field` (`FormField`, `PasswordInput`, `SearchInput`, `NumberInput`), `select`, `combobox`, `tag-input`, `otp-input`, `secret-field`, `file-dropzone`, `calendar`, `date-picker`.
- **Micro-Pixel Primitives:** `pixel-art` (`PixelSprite`, `PixelDither`, `PixelFrame`).

### Signature & World Blocks (`block`)
- **Retro OS & HUD:** `pixel-window`, `rpg-dialog`, `stat-bar`, `retro-terminal`, `pixel-player`, `inventory-grid`, `arcade-dock`, `crt-overlay`, `control-center` (`PixelControlCenter`, `AvatarGroup`).
- **Pro App & Data:** `app-shell`, `data-table`, `data-flow`, `pixel-chart`, `kanban-board` (`KanbanBoard`, `DraggableFrame`), `timeline` (`Stepper`, `ActivityFeed`), `uptime-heatmap` (`UptimeBar`, `PixelHeatmap`), `notification-center`, `dot-matrix`, `pixel-liquid`, `pixel-folder-deck`, `decode-text`.
- **AI Agent & Messaging Suite:** `ai-agent` (`ChatComposer`, `ToolCallCard`, `ApprovalPrompt`, `ContextWindow`), `pixel-speech-bubble` (`SpeechBubble`, `MessageAttachment`, `MessageScroller`), `pixel-questionnaire` (`PixelQuestionnaire`), `pixel-execution-trace` (`ExecutionTrace`), `pixel-full-chat` (`PixelFullChat`).
- **Living Pixel Worlds, Composer & Stamps:** `pixel-scene`, `pixel-scene-composer` (`PixelSceneComposer`, `PixelComposedScene`), `pixel-stamp` (`PixelStamp`, `PixelStampGallery`, `PixelStampSprite` — 72 animated 32px/64px stamps), `pixel-character`, `pixel-flora` (`PixelFlora`, `PixelTerrarium`), `pixel-weather`, `pixel-world` (8/16/32/64-BIT, `640×360`), `pixel-living-card`, `pixel-painting` (**9 animated 64-BIT paintings**), `pixel-vfx-studio` (**16 VFX effects + Aseprite JSON**), `pixel-isometric-weather` (**64-BIT waterfall island**), `pixel-scenic-footer` (`PixelScenicFooter`, `PixelScenicCanvas`).
- **Creative Pixel Studio & Game-Dev:** `pixel-sprite-editor` (`PixelSpriteEditor`), `pixel-sound-studio` (`PixelSoundStudio`), `pixel-focus-timer` (`PixelFocusTimer`), `pixel-palette-picker` (`PixelPalettePicker`), `pixel-export-panel` (`PixelExportPanel`), `pixel-project-checklist` (`PixelProjectChecklist`), `pixel-prompt-library` (`PixelPromptLibrary`), `pixel-tilemap-editor` (`PixelTilemapEditor`), `pixel-sprite-turntable` (`PixelSpriteTurntable`).
- **RPG & Arcade Blocks:** `pixel-skill-tree` (`PixelSkillTree`), `pixel-quest-log` (`PixelQuestLog`), `pixel-leaderboard` (`PixelLeaderboard`), `pixel-save-slots` (`PixelSaveSlots`, `GameMenuOverlay`), `pixel-arcade-404` (`PixelArcade404`).
- **SaaS & Marketing Blocks:** `pixel-pricing-table` (`PixelPricingTable`), `pixel-auth-card` (`PixelAuthCard`), `pixel-marketing-showcase` (`PixelFeatureBento`, `PixelTestimonialWall`).

- **Full-App Templates (`template-*`):** `template-os-desktop` (`TemplateOsDesktop`), `template-rpg-portfolio` (`TemplateRpgPortfolio` — **5 cosmic/mythic realms**), `template-ai-workspace` (`TemplateAiWorkspace`), `template-ops-dashboard` (`TemplateOpsDashboard`).

> Total registry: **113 items** (`3` base foundation + `51` UI components + `59` signature blocks incl. `4` full-app templates, `9` creative/game-dev studio tools, `5` RPG/arcade blocks, `3` SaaS/marketing blocks & `4` chat suite blocks + `113` 16×16 pixel icons + `36` 32px/64px pixel stamps + `25` flora sprites + `9` 64-BIT paintings + `16` VFX effects).
