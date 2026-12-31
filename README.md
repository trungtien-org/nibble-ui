<div align="center">

# Nibble UI

**Multi-era pixel component library for React 19 & Tailwind CSS v4 — one unified API across 5 nostalgic eras.**

*Thư viện component pixel đa thời đại cho React 19 & Tailwind CSS v4 — một API duy nhất, 5 kỷ nguyên pixel, tối ưu typography tiếng Việt.*

<p>
  <a href="https://trungtien-org.github.io/nibble-ui/releases"><img src="https://img.shields.io/badge/version-v0.15.0-d93025?style=flat-square" alt="Version v0.15.0" /></a>
  <a href="https://github.com/trungtien-org/nibble-ui/actions/workflows/ci.yml"><img src="https://github.com/trungtien-org/nibble-ui/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
  <a href="https://github.com/trungtien-org/nibble-ui/actions/workflows/pages.yml"><img src="https://github.com/trungtien-org/nibble-ui/actions/workflows/pages.yml/badge.svg" alt="Deploy Pages" /></a>
  <a href="https://trungtien-org.github.io/nibble-ui/r/registry.json"><img src="https://img.shields.io/badge/shadcn_registry-125_items-1f6feb?style=flat-square" alt="Registry 125 items" /></a>
  <a href="https://trungtien-org.github.io/nibble-ui/docs/icons"><img src="https://img.shields.io/badge/icons-113_pixel_SVGs-8250df?style=flat-square" alt="Icons 113" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-0ea5e9?style=flat-square&logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-16a34a?style=flat-square" alt="License MIT" /></a>
</p>

<p>
  <a href="https://trungtien-org.github.io/nibble-ui/"><strong>Live Docs</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/themes"><strong>Theme Studio</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/world"><strong>Pixel World</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/templates"><strong>Templates (4)</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/skills"><strong>AI Skills (12)</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/releases"><strong>Releases (v0.15.0)</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/docs/icons"><strong>Icons (113)</strong></a> ·
  <a href="https://trungtien-org.github.io/nibble-ui/llms.txt"><strong>llms.txt</strong></a>
</p>

<br />

<img src="./docs/images/hero-showcase.png" alt="Nibble UI v0.15.0 Hero — One pixel API. Five nostalgic eras." width="100%" />

</div>

---

## Highlights — What Makes Nibble UI Different

- **5 Iconic Pixel Eras × 4 Micro-Pixel Densities × Light/Dark** — Switch live between `8bit`, `gameboy`, `rpg`, `win98`, and `neo` across `micro` (1px), `crisp` (2px), `classic` (3px), and `chunky` (4px) borders, complete with optional `PixelCursor`, CRT curvature & scanlines, and zero-asset 8-bit / OS 95-98 Web Audio synthesis (`13` cues).
- **12 Tactile Pixel Micro-Components & Anti-Clutter Craft (`v0.15.0`)** — `SegmentedControl` (transform-sliding pill), `NumberStepper` (hold-to-repeat + `tabular-nums`), `StatusDot`, `Callout`, `CopyField`, `InlineEdit`, `AvatarGroup`, `PixelRating` (Heart/Star/EXP), `PixelSparkline`, `PixelMeter` (3-zone HP/CPU), `SlideToConfirm` (82% threshold + keyboard fallback), and `EmptyState` (`role="status"`). Audited against 6 strict UI engineering checkers (`0` issues), calibrated WCAG AA across all 5 eras × Light/Dark, asymmetric `180ms/120ms` dialog choreography, and max 2 bordered surface layers.
- **100% Smoke-Tested `shadcn` Registry (`125` Items / `122` Interactive Docs Pages)** — Every `/r/*.json` file uses full HTTPS `registryDependencies` URLs, explicit `target` paths, and clean `@/` imports (`0` relative `../` imports). Installs straight into any Vite 6 / React 19 / Tailwind CSS v4 app with `npx shadcn@latest add`.
- **Authentic Game & Retro OS Tactile Feel (`v0.14.0`)** — FFVII-inspired `RpgMenu` with an original 16×16 glowing pixel pointing glove cursor (`RpgGloveCursor`) and live **HP / MP / ATB** party gauges; `CrtOverlay` with toggleable barrel glass `curvature`, RGB `apertureGrille`, and motion-safe flicker; `PixelWindow` with OS 95/98 `window-open` / `window-close` Web Audio cues.
- **64-BIT Living Art & Performance Auto-Freeze** — `9` Bayer-dithered museum paintings, `4` scrubbable 24-hour living worlds, the floating `PixelIsometricWeather` diorama, `72` animated modular stamps, and the drag-and-drop `PixelSceneComposer`. Built-in `useViewportAnimation` freezes off-screen and hidden-tab canvases automatically.
- **Game-Dev, Creative Pixel Studios & 4 Full-App Templates** — `PixelTilemapEditor` (Wang 16-bitmask auto-tiling), `PixelSpriteTurntable` (8-direction + Aseprite JSON), `PixelSpriteEditor`, `PixelSoundStudio` (live oscilloscope), `PixelVfxStudio` (16 procedural effects), RPG/Arcade blocks (`PixelSkillTree`, `PixelQuestLog`, `PixelLeaderboard`, `PixelSaveSlots`, playable `PixelArcade404`), AI Chat suite, SaaS kit, and `4` live full-app templates.
- **AI-Native DX** — Standalone offline-bundled CLI (`@nibble-ui/cli`), built-in stdio **MCP Server (8 tools, 3 resources)**, **12 modular `nbl-*` AI Skills** (`6` executable Node 22 scripts + `6` playbooks), and `llms.txt`.

---

## Visual Showcase (`v0.15.0`)

| **5 Pixel Eras Theme Studio** | **JRPG `RpgMenu` & `RpgDialog` (RPG Dark Era)** |
| :---: | :---: |
| <a href="https://trungtien-org.github.io/nibble-ui/themes"><img src="./docs/images/eras-comparison.png" alt="Nibble UI Theme Studio — 5 pixel eras, 4 micro-pixel densities & custom accent builder" /></a> | <a href="https://trungtien-org.github.io/nibble-ui/docs/components/rpg-dialog"><img src="./docs/images/rpg-menu-upgrade.png" alt="FFVII-inspired RpgMenu with glowing pixel glove cursor, HP/MP/ATB party bars & RpgDialog" /></a> |
| Tune era (`8bit`, `gameboy`, `rpg`, `win98`, `neo`), Light/Dark mode, density (`1px–4px`), accent color & CRT live.<br />**[Open Theme Studio →](https://trungtien-org.github.io/nibble-ui/themes)** | Glowing 16×16 pointing glove cursor, live party HP/MP/ATB gauges (`READY` pulse), keyboard nav & Web Audio SFX.<br />**[Try RPG Dialog & Menu →](https://trungtien-org.github.io/nibble-ui/docs/components/rpg-dialog)** |

| **64-BIT Living Worlds & Paintings** | **4 Full-App Interactive Templates** |
| :---: | :---: |
| <a href="https://trungtien-org.github.io/nibble-ui/world"><img src="./docs/images/pixel-world-art.png" alt="64-BIT Living 24-Hour Pixel Worlds with scrubbable lighting and Bayer dithering" /></a> | <a href="https://trungtien-org.github.io/nibble-ui/templates"><img src="./docs/images/templates-releases.png" alt="Live Full-App Pixel Templates — Retro Pixel OS Desktop" /></a> |
| 4 scrubbable 24h worlds, 9 Bayer 4×4 museum paintings, 72 stamps & Game-Dev Studio with viewport auto-freeze.<br />**[Explore Pixel World →](https://trungtien-org.github.io/nibble-ui/world)** | Hot-swap all 5 pixel eras × Light/Dark inside OS Desktop, 5-Realm RPG Portfolio, AI Workspace & Ops Dashboard.<br />**[Launch Templates →](https://trungtien-org.github.io/nibble-ui/templates)** |

---

## 5 Pixel Eras × `<NibbleProvider>`

| Theme | Era | Visual Identity |
|---|---|---|
| `8bit` | NES / Arcade | Stepped pixel corners, bold ink borders, 45° hard shadows, arcade accents |
| `gameboy` | DMG-01 | Classic 4-shade olive LCD palette with subtle dot-matrix texture |
| `rpg` | 16-bit SNES / JRPG | Double ornamental royal/gold frames, luminous FFVII-inspired menus & hard 2px text shadows |
| `win98` | Retro OS 95/98 | 3D outset/inset bevels, navy-to-blue titlebars & authentic OS open/close Web Audio chimes |
| `neo` | Modern Neo-Pixel | Crisp 0px corners, clean 2px borders, high legibility for modern productivity apps |

Control themes, modes, density, cursor, CRT overlay, reduced motion, and sound via `<NibbleProvider>` (`target="root"` or scoped `target="self"`):

| HTML Attribute | Values | Notes |
|---|---|---|
| `data-nibble-theme` | `"8bit"` · `"gameboy"` · `"rpg"` · `"win98"` · `"neo"` | Switches all `--nb-*` tokens & era geometry live |
| `data-nibble-mode` | `"light"` · `"dark"` | Sets `color-scheme` + full light/dark palette |
| `data-nibble-density` | `"micro"` (1px) · `"crisp"` (2px) · `"classic"` (3px) · `"chunky"` (4px) | Scales `--nb-unit`, `--nb-px`, border & shadow grid |
| `data-nibble-cursor` | `"native"` · `"pixel"` | Optional 16×16 crisp-edge SVG pixel cursor set |
| `data-nibble-crt` | `"true"` · `"false"` | Optional non-interactive CRT scanline overlay |
| `data-nibble-reduced-motion` | `"true"` · `"false"` | Synced automatically with OS `prefers-reduced-motion` |

---

## Installation — Choose Your Method

| Method | Best For | Live Status Today | Command |
|---|---|---|---|
| **shadcn CLI Registry JSON** *(Recommended)* | Copy-paste source into React 19 + Tailwind v4 with zero setup | **Verified live** (smoke-tested on Vite 6 + React 19 + TW v4) | `npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json` |
| **Nibble CLI & MCP (from repo)** | Bulk install, offline registry/skills, stdio MCP server | **Verified live** via GitHub clone / workspace | `git clone ... && npm ci && npm run build && node packages/cli/dist/index.js list` |
| **AI Skills (`skills.sh`)** | Installing all 12 modular `nbl-*` agent skills | **Verified live** from GitHub | `npx skills add trungtien-org/nibble-ui` |
| **Standalone npm (`nibble-ui`)** | Single-package install with compiled `dist/styles.css` | **Not yet published to npmjs.org** *(use shadcn CLI or workspace build today)* | `npm install nibble-ui` *(upcoming npm publish)* |

> **Honest package status:** Neither `nibble-ui` nor `@nibble-ui/cli` has been published to `npmjs.org` yet. Use the **verified `npx shadcn@latest add` Registry JSON** method below today — every item resolves dependencies automatically over HTTPS with zero 404s.

### Option 1: shadcn CLI Registry JSON (Recommended — Works Today)

Make sure your Vite / Next.js project has React 19, Tailwind CSS v4, `components.json`, and `@/*` mapped to `./src/*`, then install any item by full URL:

```bash
# 1. Install foundation provider + 5 pixel themes + icons
npx shadcn@latest add \
  https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json \
  https://trungtien-org.github.io/nibble-ui/r/pixel-icons.json

# 2. Add any components or signature blocks (dependencies resolve automatically)
npx shadcn@latest add \
  https://trungtien-org.github.io/nibble-ui/r/button.json \
  https://trungtien-org.github.io/nibble-ui/r/rpg-dialog.json \
  https://trungtien-org.github.io/nibble-ui/r/crt-overlay.json \
  https://trungtien-org.github.io/nibble-ui/r/pixel-window.json
```

Import the stylesheet once at app root and wrap your app in `<NibbleProvider>`:

```tsx
import "@/styles/nibble/index.css";
import { NibbleProvider } from "@/components/ui/nibble/nibble-provider";
import { PixelWindow } from "@/components/ui/nibble/pixel-window";
import { RpgMenu } from "@/components/ui/nibble/rpg-dialog";
import { Button } from "@/components/ui/nibble/button";
import { HeartIcon } from "@/components/ui/nibble/icons";

export function App() {
  return (
    <NibbleProvider defaultTheme="rpg" defaultMode="dark" defaultDensity="crisp">
      <PixelWindow title="Nibble UI" statusBar="Ready">
        <RpgMenu
          title="COMMAND"
          currencyValue="4,820"
          items={[
            { id: "attack", label: "Attack", description: "Strike with Buster Pixel Blade." },
            { id: "magic", label: "Magic", cost: "12 MP", description: "Cast Bolt2." },
          ]}
          party={[
            { id: "kael", name: "Kael", level: 28, hp: 840, maxHp: 980, mp: 112, maxMp: 160, atb: 100 },
          ]}
        />
        <Button>
          <HeartIcon size={16} /> Press Start
        </Button>
      </PixelWindow>
    </NibbleProvider>
  );
}
```

### Option 2: Nibble CLI (`@nibble-ui/cli` from repo build)

```bash
node packages/cli/dist/index.js init
node packages/cli/dist/index.js list
node packages/cli/dist/index.js add button rpg-dialog crt-overlay pixel-tilemap-editor
node packages/cli/dist/index.js add pixel-scene-composer --dry-run
```

Override the registry source with `--registry <url|path>`, `NIBBLE_REGISTRY_URL`, or `NIBBLE_REGISTRY_BASE_URL`.

---

## AI-Native DX: MCP Server, 12 Modular Skills & `llms.txt`

Nibble UI ships a zero-dependency **stdio MCP Server** (`nibble-ui-mcp v0.15.0`) and **12 modular `nbl-*` AI Skills** (`6` executable Node 22 scripts + `6` playbooks) with bundled offline catalogs so CLI and MCP return all `125` items and `12` skills from any working directory.

### Connect the Built-In MCP Server

Configure Claude Desktop, Cursor, Windsurf, Codex, or Antigravity (pointing to your local build of `packages/cli/dist/index.js` until `@nibble-ui/cli` is published to npm):

```json
{
  "mcpServers": {
    "nibble-ui": {
      "command": "node",
      "args": ["/path/to/nibble-ui/packages/cli/dist/index.js", "mcp"]
    }
  }
}
```

- **8 MCP Tools:** `list_components`, `search_components`, `get_component`, `list_themes_and_tokens`, `get_pixel_art_guide`, `generate_pixel_vfx_spec`, `list_skills`, `get_skill`
- **3 MCP Resources:** `nibble://llms.txt`, `nibble://registry.json`, `nibble://skills/SKILL.md`

### Install the 12 Modular `nbl-*` AI Skills

```bash
# Via skills.sh (works directly from GitHub)
npx skills add trungtien-org/nibble-ui

# Or via the built CLI (writes into .agents/skills/ or pass --claude for .claude/skills/)
node packages/cli/dist/index.js skill list
node packages/cli/dist/index.js skill add all
node packages/cli/dist/index.js skill add pixel-dither vfx-composer --claude
```

Browse all 12 skills interactively at **[AI Skills Hub](https://trungtien-org.github.io/nibble-ui/skills)** or inspect the static index at **[llms.txt](https://trungtien-org.github.io/nibble-ui/llms.txt)**.

---

## Complete Catalog (`125` Registry Items)

The catalog counts **3 foundations + 63 UI items + 59 blocks**. The four full-app templates are blocks, and all 113 icons share one foundation item. At the registry schema level this is 1 `registry:style`, 65 `registry:ui` (including the provider and icon pack), and 59 `registry:block` entries. These are not 125 individual React components.

Try the home battle: a strike deals 25 damage, a spell costs 40 MP and deals 45, and resting restores up to 40 MP. Every surviving dragon counters for 22 HP. Change eras without resetting the battle. The dragon and loot receipt are showcase compositions, not new package exports. Search with `Ctrl/⌘ + K` for `Button`, then try the size, loading and disabled states and copy the matching React code.

<details>
<summary><strong>Foundation (3 items) &amp; 113 Pixel SVG Icons (9 categories)</strong></summary>

<br />

| Registry item | Export(s) | Description |
|---|---|---|
| [`nibble-styles`](https://trungtien-org.github.io/nibble-ui/r/nibble-styles.json) | CSS bundle | Core `--nb-*` tokens, 4 densities, `PixelCursor`, CRT curvature/scanlines, reduced-motion sync & 5 Light/Dark themes |
| [`nibble-provider`](https://trungtien-org.github.io/nibble-ui/r/nibble-provider.json) | `NibbleProvider`, `useNibble`, `usePixelSound`, `useViewportAnimation`, `cn` | Theme/mode/density/cursor/CRT/reducedMotion context, Bayer/pixel engine helpers & 13-cue SSR-safe Web Audio synth |
| [`pixel-icons`](https://trungtien-org.github.io/nibble-ui/docs/icons) | 113 SVG icons + metadata | Crisp-edge 16×16 icons (`PIXEL_ICONS`, `PIXEL_ICON_NAMES`, `PIXEL_ICON_CATEGORIES`) |

**9 Icon Categories (`113` total):** `navigation` (13) · `actions` (19) · `calendar` (6) · `users` (8) · `media` (14) · `files` (11) · `data` (10) · `commerce` (12) · `status` (20) — browse with JSX/SVG/PNG export at **[/docs/icons](https://trungtien-org.github.io/nibble-ui/docs/icons)**.

</details>

<details>
<summary><strong>63 Base UI Components (incl. 12 v0.15.0 Micro-Components)</strong> (click to expand — all linked to Live Docs)</summary>

<br />

| Component | Export(s) | Description |
|---|---|---|
| [`accordion`](https://trungtien-org.github.io/nibble-ui/docs/components/accordion) | `Accordion` | Collapsible pixel accordion with rotating `ChevronDownIcon` |
| [`action-button`](https://trungtien-org.github.io/nibble-ui/docs/components/action-button) | `ActionButton`, `HoldButton` | Async state action button + safety press-and-hold destructive button |
| [`alert`](https://trungtien-org.github.io/nibble-ui/docs/components/alert) | `Alert` | Inline alert & full-width banner with 5 semantic variants |
| [`alert-dialog`](https://trungtien-org.github.io/nibble-ui/docs/components/alert-dialog) | `AlertDialog` | Accessible confirmation modal with 4 semantic tones & 8-bit SFX |
| [`animated-number`](https://trungtien-org.github.io/nibble-ui/docs/components/animated-number) | `AnimatedNumber`, `Countdown` | Tabular rolling number counter & 4-tile mechanical countdown |
| [`announcement-bar`](https://trungtien-org.github.io/nibble-ui/docs/components/announcement-bar) | `AnnouncementBar` | Dismissible announcement ribbon with CTA & countdown |
| [`avatar`](https://trungtien-org.github.io/nibble-ui/docs/components/avatar) | `Avatar` | Sharp square pixel avatar with fallback & status indicator |
| [`avatar-group`](https://trungtien-org.github.io/nibble-ui/docs/components/avatar-group) | `AvatarGroup` | Stacked pixel avatars with `+N` overflow & hover/focus tooltips *(v0.15)* |
| [`badge`](https://trungtien-org.github.io/nibble-ui/docs/components/badge) | `Badge` | Semantic status badge across all 5 themes |
| [`breadcrumb`](https://trungtien-org.github.io/nibble-ui/docs/components/breadcrumb) | `Breadcrumb` | Wrapping semantic breadcrumb trail with pixel chevron separators |
| [`button`](https://trungtien-org.github.io/nibble-ui/docs/components/button) | `Button` | Mechanical press button with loading state & 8-bit click FX |
| [`calendar`](https://trungtien-org.github.io/nibble-ui/docs/components/calendar) | `Calendar` | Single/range pixel calendar with ISO input, event dots & EN/VI locale |
| [`callout`](https://trungtien-org.github.io/nibble-ui/docs/components/callout) | `Callout` | Compact 4-tone dialogue/system note with pixel accent bar *(v0.15)* |
| [`card`](https://trungtien-org.github.io/nibble-ui/docs/components/card) | `Card` | Default, elevated, and flat frame card container |
| [`carousel`](https://trungtien-org.github.io/nibble-ui/docs/components/carousel) | `Carousel` | Swipeable pixel slide carousel with stepped dots & keyboard nav |
| [`checkbox`](https://trungtien-org.github.io/nibble-ui/docs/components/checkbox) | `Checkbox` | Accessible checkbox with indeterminate state & toggle FX |
| [`code-block`](https://trungtien-org.github.io/nibble-ui/docs/components/code-block) | `CodeBlock`, `JsonInspector` | Collapsible code display with line highlights & JSON tree |
| [`collapsible`](https://trungtien-org.github.io/nibble-ui/docs/components/collapsible) | `Collapsible` | Expandable disclosure panel with ARIA state & forceMount |
| [`combobox`](https://trungtien-org.github.io/nibble-ui/docs/components/combobox) | `Combobox` | Searchable single/multi-select combobox with option groups & chips |
| [`command-menu`](https://trungtien-org.github.io/nibble-ui/docs/components/command-menu) | `CommandMenu` | Keyboard-first command palette (`Cmd/Ctrl+K`) |
| [`context-menu`](https://trungtien-org.github.io/nibble-ui/docs/components/context-menu) | `ContextMenu`, `Menubar` | Right-click context menu & desktop top menubar |
| [`copy-field`](https://trungtien-org.github.io/nibble-ui/docs/components/copy-field) | `CopyField` | One-tap pixel copy box with tick feedback & confirm chime *(v0.15)* |
| [`date-picker`](https://trungtien-org.github.io/nibble-ui/docs/components/date-picker) | `DatePicker` | Popover date picker with ISO string, Today & Clear shortcuts |
| [`dialog`](https://trungtien-org.github.io/nibble-ui/docs/components/dialog) | `Dialog` | Modal dialog with themed titlebar & asymmetric 180ms/120ms motion |
| [`drawer`](https://trungtien-org.github.io/nibble-ui/docs/components/drawer) | `Drawer` | Bottom pull-up mobile drawer with 5-block handle & swipe-to-dismiss |
| [`dropdown-menu`](https://trungtien-org.github.io/nibble-ui/docs/components/dropdown-menu) | `DropdownMenu` | Keyboard-navigable action menu with groups & destructive items |
| [`empty-state`](https://trungtien-org.github.io/nibble-ui/docs/components/empty-state) | `EmptyState` | Quiet single-frame empty state with `role="status"` & icon tile *(v0.15)* |
| [`file-dropzone`](https://trungtien-org.github.io/nibble-ui/docs/components/file-dropzone) | `FileDropzone` | Drag-drop uploader with validation, previews & segmented progress |
| [`form-field`](https://trungtien-org.github.io/nibble-ui/docs/components/form-field) | `FormField`, `PasswordInput`, `SearchInput`, `NumberInput` | Accessible field wrapper & real-app input primitives |
| [`hover-card`](https://trungtien-org.github.io/nibble-ui/docs/components/hover-card) | `HoverCard` | Floating hover/focus preview card with viewport clamping |
| [`inline-edit`](https://trungtien-org.github.io/nibble-ui/docs/components/inline-edit) | `InlineEdit` | Click-to-edit inline text with Enter/Esc & zero layout shift *(v0.15)* |
| [`input`](https://trungtien-org.github.io/nibble-ui/docs/components/input) | `Input` | Recessed pixel text input with leading/trailing slots & `clearable` |
| [`input-group`](https://trungtien-org.github.io/nibble-ui/docs/components/input-group) | `InputGroup` | Unified pixel frame input group with start/end addons & buttons |
| [`kbd`](https://trungtien-org.github.io/nibble-ui/docs/components/kbd) | `Kbd` | Raised mechanical pixel keycap indicator |
| [`layout-primitives`](https://trungtien-org.github.io/nibble-ui/docs/components/layout-primitives) | `AspectRatio`, `Divider`, `PixelMarker` | Aspect ratio box, pixel separator & semantic text marker |
| [`meter`](https://trungtien-org.github.io/nibble-ui/docs/components/meter) | `PixelMeter` | Semantic 3-zone segmented LED meter for HP/Mana/CPU *(v0.15)* |
| [`number-stepper`](https://trungtien-org.github.io/nibble-ui/docs/components/number-stepper) | `NumberStepper` | Tactile `− / value / +` stepper with hold-to-repeat & `tabular-nums` *(v0.15)* |
| [`otp-input`](https://trungtien-org.github.io/nibble-ui/docs/components/otp-input) | `OtpInput` | Multi-slot OTP input with paste distribution & masked mode |
| [`pagination`](https://trungtien-org.github.io/nibble-ui/docs/components/pagination) | `Pagination` | Smart ellipsis pagination with compact mobile mode |
| [`pixel-art`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-art) | `PixelSprite`, `PixelDither`, `PixelFrame` | ASCII/layered sprites, ordered Bayer dither overlays & stepped frames |
| [`popover`](https://trungtien-org.github.io/nibble-ui/docs/components/popover) | `Popover` | Anchored Base UI pixel popover overlay |
| [`progress`](https://trungtien-org.github.io/nibble-ui/docs/components/progress) | `Progress` | Segmented or continuous progress bar |
| [`radio-group`](https://trungtien-org.github.io/nibble-ui/docs/components/radio-group) | `RadioGroup`, `RadioGroupItem` | Classic/card accessible pixel radio groups |
| [`rating`](https://trungtien-org.github.io/nibble-ui/docs/components/rating) | `PixelRating` | Half-step pixel Heart/Star/EXP rating slider *(v0.15)* |
| [`resizable`](https://trungtien-org.github.io/nibble-ui/docs/components/resizable) | `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` | Draggable split panels with 3×2 pixel grip & keyboard resizing |
| [`scroll-area`](https://trungtien-org.github.io/nibble-ui/docs/components/scroll-area) | `ScrollArea` | Custom segmented pixel scrollbar container synced via ResizeObserver |
| [`secret-field`](https://trungtien-org.github.io/nibble-ui/docs/components/secret-field) | `SecretField` | Masked API key field with reveal, copy & async rotation |
| [`segmented-control`](https://trungtien-org.github.io/nibble-ui/docs/components/segmented-control) | `SegmentedControl` | Transform-sliding pixel pill control with arrow-key roving focus *(v0.15)* |
| [`select`](https://trungtien-org.github.io/nibble-ui/docs/components/select) | `Select`, `SimpleSelect` | Accessible dropdown select + one-line `SimpleSelect` wrapper |
| [`sheet`](https://trungtien-org.github.io/nibble-ui/docs/components/sheet) | `Sheet` | Slide-in drawer panel (`left`, `right`, `bottom`) |
| [`skeleton`](https://trungtien-org.github.io/nibble-ui/docs/components/skeleton) | `Skeleton` | Stepped pixel loading placeholders |
| [`slide-to-confirm`](https://trungtien-org.github.io/nibble-ui/docs/components/slide-to-confirm) | `SlideToConfirm` | 1:1 pointer slide confirm (>= 82% threshold) + keyboard fallback *(v0.15)* |
| [`slider`](https://trungtien-org.github.io/nibble-ui/docs/components/slider) | `Slider` | Square-thumb pixel slider with segmented track & readout |
| [`sparkline`](https://trungtien-org.github.io/nibble-ui/docs/components/sparkline) | `PixelSparkline` | Zero-dep stepped SVG sparkline with scrub reticle & `tabular-nums` *(v0.15)* |
| [`spinner`](https://trungtien-org.github.io/nibble-ui/docs/components/spinner) | `Spinner` | Pure pixel spinner (`dots`, `blocks`, `orbit`) |
| [`status-dot`](https://trungtien-org.github.io/nibble-ui/docs/components/status-dot) | `StatusDot` | Crisp pixel status dot with reduced-motion-safe stepped pulse *(v0.15)* |
| [`switch`](https://trungtien-org.github.io/nibble-ui/docs/components/switch) | `Switch` | Mechanical pixel toggle switch with optional FX |
| [`tabs`](https://trungtien-org.github.io/nibble-ui/docs/components/tabs) | `Tabs` | Pixel tabs with distinct active elevation per theme |
| [`tag-input`](https://trungtien-org.github.io/nibble-ui/docs/components/tag-input) | `TagInput` | Chip/tag input with Enter/comma, `maxTags` & quick suggestions |
| [`textarea`](https://trungtien-org.github.io/nibble-ui/docs/components/textarea) | `Textarea` | Multi-line textarea with `showCount`, `autoResize`, error & resize |
| [`toast`](https://trungtien-org.github.io/nibble-ui/docs/components/toast) | `Toast` | Semantic toast notifications with sound FX |
| [`toggle-group`](https://trungtien-org.github.io/nibble-ui/docs/components/toggle-group) | `ToggleGroup` | Single or multi-select pixel toggle group |
| [`tooltip`](https://trungtien-org.github.io/nibble-ui/docs/components/tooltip) | `Tooltip` | Composable tooltip & `SimpleTooltip` wrapper |

</details>

<details>
<summary><strong>59 Signature Blocks, Studios &amp; Templates</strong> (click to expand — all linked to Live Docs)</summary>

<br />

| Block | Export(s) | Description |
|---|---|---|
| [`ai-agent`](https://trungtien-org.github.io/nibble-ui/docs/components/ai-agent) | `ChatComposer`, `ToolCallCard`, `ApprovalPrompt`, `ContextWindow` | Retro AI chat, tool trace, risk approval & context bar kit |
| [`app-shell`](https://trungtien-org.github.io/nibble-ui/docs/components/app-shell) | `AppShell` | Responsive sidebar/header app layout with `contained` preview support |
| [`arcade-dock`](https://trungtien-org.github.io/nibble-ui/docs/components/arcade-dock) | `ArcadeDock` | Icon launcher dock with stepped magnification (`1x`/`1.15x`/`1.35x`) |
| [`control-center`](https://trungtien-org.github.io/nibble-ui/docs/components/control-center) | `PixelControlCenter`, `AvatarGroup` | 2×2 OS quick-toggles, vertical sliders & stacked avatars |
| [`crt-overlay`](https://trungtien-org.github.io/nibble-ui/docs/components/crt-overlay) | `CrtOverlay` | Non-interactive CRT scanlines, phosphor tint, barrel glass `curvature` & RGB `apertureGrille` |
| [`data-flow`](https://trungtien-org.github.io/nibble-ui/docs/components/data-flow) | `DataFlow` | Animated pipeline diagram with `transform()` & JSON inspector |
| [`data-table`](https://trungtien-org.github.io/nibble-ui/docs/components/data-table) | `DataTable` | Searchable, sortable, selectable pixel table with pagination |
| [`decode-text`](https://trungtien-org.github.io/nibble-ui/docs/components/decode-text) | `DecodeText` | Cipher-scramble glyph decoder for retro headings & labels |
| [`dot-matrix`](https://trungtien-org.github.io/nibble-ui/docs/components/dot-matrix) | `DotMatrixDisplay`, `DotMatrixCard` | 5×7 LED dot-matrix typography & telemetry cards |
| [`inventory-grid`](https://trungtien-org.github.io/nibble-ui/docs/components/inventory-grid) | `InventoryGrid` | RPG equipment grid with 4 rarity tiers, filters & equip SFX |
| [`kanban-board`](https://trungtien-org.github.io/nibble-ui/docs/components/kanban-board) | `KanbanBoard`, `DraggableFrame` | Drag-drop Kanban board + bounded floating draggable panel |
| [`notification-center`](https://trungtien-org.github.io/nibble-ui/docs/components/notification-center) | `NotificationCenter` | Bell popover & inline inbox with unread badge & filters |
| [`pixel-arcade-404`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-arcade-404) | `PixelArcade404` | Playable 8-bit Brick Breaker 404 screen with mobile controls & auto-freeze |
| [`pixel-auth-card`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-auth-card) | `PixelAuthCard` | Sign In / Sign Up / Reset card with validation & OAuth actions |
| [`pixel-character`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-character) | `PixelCharacter` | 6 animated companions with 5 actions, speech bubble & HP bar |
| [`pixel-chart`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-chart) | `PixelChart` | Crisp-edge segmented Bar & stepped Line SVG chart with tooltips |
| [`pixel-execution-trace`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-execution-trace) | `ExecutionTrace` | Stepped execution trace with status, timing & copyable payloads |
| [`pixel-export-panel`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-export-panel) | `PixelExportPanel` | Asset exporter (PNG/SVG/CSS/JSON, 1×–8×, Bayer hints & manifest) |
| [`pixel-flora`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-flora) | `PixelFlora`, `PixelTerrarium` | 25 multicolor living flora/critter sprites + garden builder |
| [`pixel-focus-timer`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-focus-timer) | `PixelFocusTimer` | Pomodoro timer with 60fps Bayer-dithered hourglass & candle canvas |
| [`pixel-folder-deck`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-folder-deck) | `PixelFolder`, `PixelCardDeck` | Fanning OS folder & clickable/keyboard stacked card deck |
| [`pixel-full-chat`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-full-chat) | `PixelFullChat` | Multi-room chat suite with drafts, attachments & traces |
| [`pixel-isometric-weather`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-isometric-weather) | `PixelIsometricWeather` | 64-BIT floating isometric island diorama with waterfall & forecast |
| [`pixel-leaderboard`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-leaderboard) | `PixelLeaderboard` | Arcade/RPG leaderboard with top-3 podium, medals & season filters |
| [`pixel-liquid`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-liquid) | `PixelLiquidMeter` | Dithered pouring liquid meter with faucet animation & Undo |
| [`pixel-living-card`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-living-card) | `PixelLivingCard`, `PixelWeatherWorld`, `PixelTreeCard`, `PixelCelestialCard`, `PixelGardenCard` | 4 interactive 24-hour living pixel worlds with lighting scrubber |
| [`pixel-marketing-showcase`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-marketing-showcase) | `PixelFeatureBento`, `PixelTestimonialWall` | Asymmetric pixel feature bento grid & 8-bit star testimonial wall |
| [`pixel-painting`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-painting) | `PixelPainting` | Museum-framed gallery of 26 animated 64-BIT Bayer-dithered paintings |
| [`pixel-palette-picker`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-palette-picker) | `PixelPalettePicker` | 5-swatch palette workbench with `.gpl`/CSS/JSON export |
| [`pixel-player`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-player) | `PixelPlayer` | Winamp-inspired 8-bit chiptune player with visualizer & Web Audio |
| [`pixel-pricing-table`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-pricing-table) | `PixelPricingTable` | Multi-tier pricing grid with monthly/yearly toggle & savings badge |
| [`pixel-project-checklist`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-project-checklist) | `PixelProjectChecklist` | 4-stage pixel workflow checklist with 16-segment XP bar |
| [`pixel-prompt-library`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-prompt-library) | `PixelPromptLibrary` | 8 pixel art prompt templates with bit-depth, lighting & palette controls |
| [`pixel-quest-log`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-quest-log) | `PixelQuestLog` | RPG quest tracker with filters, objectives, XP bar & claimable rewards |
| [`pixel-questionnaire`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-questionnaire) | `PixelQuestionnaire` | Inline single/multi-choice card with keycaps (1–9) & summary edit |
| [`pixel-save-slots`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-save-slots) | `PixelSaveSlots`, `GameMenuOverlay` | RPG save/load slot manager with thumbnails + Main/Pause/Game Over overlay |
| [`pixel-scene`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-scene) | `PixelScene` | Layered 8/16/32/64-BIT dioramas (meadow, cottage, castle, cybercity) |
| [`pixel-scene-composer`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-scene-composer) | `PixelSceneComposer`, `PixelComposedScene`, `exportComposedScenePng`, `buildComposedSceneJsx` | Drag-and-drop 64-BIT scene studio with 72 stamps, PNG & JSX export |
| [`pixel-stamp-sprite`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-stamp-sprite) | `PixelStampSprite`, `exportStampTransparentPng` | Drop-in transparent sprite for any of the 72 stamps, PNG export at 64/256/512 |
| [`pixel-scenic-footer`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-scenic-footer) | `PixelScenicFooter`, `PixelScenicCanvas` | Animated scenic footers (`meadow-sky`, `sakura-pagoda`, `night-cottage`) |
| [`pixel-sea-town`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-sea-town) | `PixelSeaTown`, `PixelSeaTownCanvas` | Interactive 64-BIT floating coastal island city with 3 styles & click-to-build towers |
| [`pixel-skill-tree`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-skill-tree) | `PixelSkillTree` | 3-branch RPG skill tree with stepped connectors & respec |
| [`pixel-sound-studio`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-sound-studio) | `PixelSoundStudio` | Zero-asset 8-bit Web Audio synth with 60fps oscilloscope |
| [`pixel-speech-bubble`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-speech-bubble) | `SpeechBubble`, `MessageAttachment`, `MessageScroller` | Stepped speech bubbles, attachment cards & smart scroller |
| [`pixel-sprite-editor`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-sprite-editor) | `PixelSpriteEditor` | Browser sprite editor (8/16/32px, 4 frames, PNG/SVG/Aseprite/JSX) |
| [`pixel-sprite-turntable`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-sprite-turntable) | `PixelSpriteTurntable` | 8-direction character turntable with outfit palettes & Aseprite JSON |
| [`pixel-stamp`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-stamp) | `PixelStamp`, `PixelStampGallery`, `exportStampPng` | 72 animated 32px/64px Bayer-dithered stamps with PNG export |
| [`pixel-tilemap-editor`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-tilemap-editor) | `PixelTilemapEditor` | 2D tilemap painter with Wang 16-bitmask auto-tiling & PNG/JSON export |
| [`pixel-vfx-studio`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-vfx-studio) | `PixelVfxStudio`, `PixelVfxCanvas`, `renderPixelVfxFrame` | Seeded procedural VFX studio (16 effects) + Aseprite JSON atlas |
| [`pixel-weather`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-weather) | `PixelWeather` | Animated 6-state weather card (`8/16/32/64-bit`) in EN/VI |
| [`pixel-window`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-window) | `PixelWindow` | Retro OS window frame with minimize/maximize/close & OS 95/98 Web Audio cues |
| [`pixel-world`](https://trungtien-org.github.io/nibble-ui/docs/components/pixel-world) | `PixelWorld` | Living world uniting scenes, characters & weather in EN/VI |
| [`retro-terminal`](https://trungtien-org.github.io/nibble-ui/docs/components/retro-terminal) | `RetroTerminal` | Interactive CRT terminal with command history & built-in commands |
| [`rpg-dialog`](https://trungtien-org.github.io/nibble-ui/docs/components/rpg-dialog) | `RpgDialog`, `RpgMenu`, `RpgGloveCursor` | 16-bit JRPG dialogue + FFVII-style command menu with glove cursor & HP/MP/ATB gauges |
| [`stat-bar`](https://trungtien-org.github.io/nibble-ui/docs/components/stat-bar) | `StatBar` | Segmented HP/MP/XP meter with low-threshold warning blink |
| [`template-ai-workspace`](https://trungtien-org.github.io/nibble-ui/docs/components/template-ai-workspace) | `TemplateAiWorkspace` | Full-app AI agent command center template |
| [`template-ops-dashboard`](https://trungtien-org.github.io/nibble-ui/docs/components/template-ops-dashboard) | `TemplateOpsDashboard` | Full-app SaaS analytics & incident ops dashboard template |
| [`template-os-desktop`](https://trungtien-org.github.io/nibble-ui/docs/components/template-os-desktop) | `TemplateOsDesktop` | Full-app Retro Pixel OS desktop with 64-BIT 24h wallpaper |
| [`template-rpg-portfolio`](https://trungtien-org.github.io/nibble-ui/docs/components/template-rpg-portfolio) | `TemplateRpgPortfolio` | Full-app indie studio portfolio with 5 cosmic/mythic realms |
| [`timeline`](https://trungtien-org.github.io/nibble-ui/docs/components/timeline) | `Stepper`, `ActivityFeed` | Responsive workflow Stepper & filterable ActivityFeed |
| [`uptime-heatmap`](https://trungtien-org.github.io/nibble-ui/docs/components/uptime-heatmap) | `UptimeBar`, `PixelHeatmap` | 30–90 day uptime status bar & contribution heatmap |

</details>

---

## Accessibility & Performance

- **Viewport Auto-Freeze (`useViewportAnimation`):** All animated pixel canvases (`PixelPainting`, `PixelLivingCard`, `PixelIsometricWeather`, `PixelVfxStudio`, `PixelFocusTimer`, `PixelArcade404`, `PixelScenicFooter`) automatically pause `requestAnimationFrame` loops when scrolled off-screen (`IntersectionObserver`) or when the browser tab is hidden (`visibilitychange`).
- **OS `prefers-reduced-motion` Sync:** `<NibbleProvider>` listens to `(prefers-reduced-motion: reduce)`, exposes `reducedMotion` via `useNibble()`, sets `data-nibble-reduced-motion="true|false"`, and disables CRT flicker, glove bobbing, rarity shimmer, and packet animations cleanly.
- **Keyboard-First & Bilingual Accessibility:** Built on `@base-ui/react` primitives with full ARIA roles, keyboard navigation (`↑/↓/Home/End/Enter/Esc` in `RpgMenu` & `RpgDialog`), strict `pointer-events-none` on `CrtOverlay`, dynamic `<html lang="vi|en">` synchronization, and crisp Vietnamese diacritic pixel typography.

---

## Tiếng Việt (Tóm tắt nhanh)

**Nibble UI `v0.15.0`** là thư viện UI phong cách pixel đa thời đại dành cho **React 19 & Tailwind CSS v4**, tối ưu dấu tiếng Việt sắc nét trên font pixel:

- **1 API duy nhất — 5 kỷ nguyên × 4 mật độ × Sáng/Tối:** `8bit`, `gameboy`, `rpg`, `win98`, `neo` × `1px / 2px / 3px / 4px`, độ tương phản chữ WCAG AA đã hiệu chỉnh trên cả 5 theme × Sáng/Tối, `PixelCursor`, `CrtOverlay` kính cong & lưới phosphor RGB, đồng bộ `prefers-reduced-motion` và `13` hiệu ứng âm thanh Web Audio không cần asset.
- **125 mục shadcn Registry JSON chuẩn URL HTTPS / 122 trang docs:** Cài ngay bằng `npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/<slug>.json` (0 import `../` sót, đã smoke-test thực tế trên Vite 6 + React 19 + Tailwind CSS v4).
- **Nâng cấp `v0.15.0`:** Bổ sung **12 micro-components pixel thiết yếu** (`SegmentedControl`, `NumberStepper`, `StatusDot`, `Callout`, `CopyField`, `InlineEdit`, `AvatarGroup`, `PixelRating`, `PixelSparkline`, `PixelMeter`, `SlideToConfirm`, `EmptyState`), đại tu thẩm mỹ chống hộp lồng hộp (tối đa 2 lớp viền), chuyển động mở/đóng bất đối xứng `180ms/120ms`, `overflow-x: clip`, và đạt **0 lỗi trên cả 6 bộ kiểm định UI nghiêm ngặt**.
- **Sẵn sàng cho AI Agent:** CLI `@nibble-ui/cli` & **MCP server (8 tools, 3 resources)** đóng gói độc lập chạy từ bất kỳ thư mục nào, **12 AI Skills `nbl-*`** và `llms.txt`.

Liên kết nhanh: **[Docs & Theme Studio](https://trungtien-org.github.io/nibble-ui/)** · **[Pixel World](https://trungtien-org.github.io/nibble-ui/world)** · **[Templates](https://trungtien-org.github.io/nibble-ui/templates)** · **[AI Skills](https://trungtien-org.github.io/nibble-ui/skills)** · **[Releases (`v0.15.0`)](https://trungtien-org.github.io/nibble-ui/releases)** · **[CHANGELOG.md](./CHANGELOG.md)**

---

## Sister Libraries in `trungtien-org`

Nibble UI is part of the **7-library open-source UI design system collection** by **`trungtien-org`** — each built on **React 19, Tailwind CSS v4, `@base-ui/react`, shadcn Registry JSON, stdio MCP, and bilingual EN/VI docs**, each with its own unmistakable visual craft:

| Library | Aesthetic & Eras | Live Showcase | Repository | Registry Index |
|---|---|---|---|---|
| **Nibble UI** *(this repo)* | **Pixel Art** — `8bit`, `gameboy`, `rpg`, `win98`, `neo` × 4 densities | [Live Docs](https://trungtien-org.github.io/nibble-ui/) | [trungtien-org/nibble-ui](https://github.com/trungtien-org/nibble-ui) | [`/r/registry.json`](https://trungtien-org.github.io/nibble-ui/r/registry.json) |
| **Dial UI** | **Tactile Hardware & Synth** — `rams`, `field`, `eurorack`, `avionics`, `oscilloscope` | [Live Docs](https://trungtien-org.github.io/dial-ui/) | [trungtien-org/dial-ui](https://github.com/trungtien-org/dial-ui) | [`/r/registry.json`](https://trungtien-org.github.io/dial-ui/r/registry.json) |
| **Folio UI** | **Print & Paper Craft** — `risograph`, `broadsheet`, `notebook`, `blueprint`, `zine` | [Live Docs](https://trungtien-org.github.io/folio-ui/) | [trungtien-org/folio-ui](https://github.com/trungtien-org/folio-ui) | [`/r/registry.json`](https://trungtien-org.github.io/folio-ui/r/registry.json) |
| **Inkwell UI** | **Hand-Drawn & Woodblock** — `ink`, `draft`, `watercolor`, `woodblock` (Đông Hồ), `chalk` | [Live Docs](https://trungtien-org.github.io/inkwell-ui/) | [trungtien-org/inkwell-ui](https://github.com/trungtien-org/inkwell-ui) | [`/r/registry.json`](https://trungtien-org.github.io/inkwell-ui/r/registry.json) |
| **Prism UI** | **Liquid Glass & Physical Materials** — `liquid-glass`, `acrylic`, `ceramic`, `aluminum`, `obsidian` | [Live Docs](https://trungtien-org.github.io/prism-ui/) | [trungtien-org/prism-ui](https://github.com/trungtien-org/prism-ui) | [`/r/registry.json`](https://trungtien-org.github.io/prism-ui/r/registry.json) |
| **Forma UI** | **Swiss, Bauhaus & TUI** — `swiss`, `bauhaus`, `brutal`, `tui`, `kinetic` | [Live Docs](https://trungtien-org.github.io/forma-ui/) | [trungtien-org/forma-ui](https://github.com/trungtien-org/forma-ui) | [`/r/registry.json`](https://trungtien-org.github.io/forma-ui/r/registry.json) |
| **Gov UI** | **Public Services & Universities** — WCAG 2.2 AA/AAA institutional portals | [Live Docs](https://trungtien-org.github.io/gov-ui/) | [trungtien-org/gov-ui](https://github.com/trungtien-org/gov-ui) | [`/r/registry.json`](https://trungtien-org.github.io/gov-ui/r/registry.json) |

---

## Local Development & Project Structure

The web build writes a directory index for every public route, including `/docs/components/button`, `/docs/components/nibble-provider`, `/docs/components/pixel-icons`, `/docs/skills` and `/changelog`. A plain static host can redirect to the trailing slash and then serve HTTP 200. Only unknown routes should need the Pages 404 document. Do not use an SPA fallback to verify deep links.

```sh
node --experimental-strip-types --test scripts/web.test.mjs  # Node 22.6+
VITE_BASE_PATH=/nibble-ui/ npm run build
# Mount apps/web/dist at /nibble-ui/ on a static server, then:
node scripts/check-pages.mjs http://127.0.0.1:4772/nibble-ui/
# Optional: set PLAYWRIGHT_PATH to an installed playwright/index.mjs for browser checks.
```

Requires **Node.js >= 22**.

```bash
npm ci                  # Install workspace dependencies
npm run dev             # Start apps/web dev server (Vite 6)
npm run typecheck       # Typecheck packages/ui, packages/cli, and apps/web
npm test                # Run all 492 tests (484 Vitest UI tests + 8 Node CLI/MCP tests)
npm run build:registry  # Regenerate apps/web/public/r/*.json, registry.json, llms.txt & CLI snapshot
npm run build           # Full build: packages/ui -> registry -> packages/cli -> apps/web
```

| Path | Description |
|---|---|
| `packages/ui` | Core component library (`nibble-ui`): tokens, 5 themes, 4 densities, 113 icons, 63 components, 59 blocks |
| `packages/cli` | Zero-dependency standalone CLI (`@nibble-ui/cli`: `init \| add \| list \| skill \| mcp`) |
| `skills/` | Open-source AI Skills pack: `catalog.json` + 12 modular `nbl-*` skills (6 executable + 6 playbooks) |
| `apps/web` | Bilingual EN/VI docs, `/world`, `/templates`, `/skills`, `/releases`, `/docs/icons` & Theme Studio |
| `scripts/build-registry.mjs` | Generates shadcn-compatible `/r/*.json` with full HTTPS URLs, `@/` imports, `llms.txt` & CLI snapshot |
| `docs/` | Competitor study (`docs/competitor-study.md`) & README showcase images (`docs/images/`) |

## Contributing, Releases & License

- **Contributing:** Issues and PRs are welcome! Please run `npm run typecheck && npm test && npm run build && npm run build:registry` and keep `apps/web/public/r/` synchronized before opening a PR.
- **Latest Release:** [`v0.15.0`](https://trungtien-org.github.io/nibble-ui/releases) — see full notes in [CHANGELOG.md](./CHANGELOG.md).
- **License:** [MIT](./LICENSE) © 2026 trungtien-org / Nibble UI
