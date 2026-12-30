# Changelog

All notable changes to **Nibble UI** (`nibble-ui` and `@nibble-ui/cli`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.15.0] — 2026-12-30

**12 Tactile Pixel Micro-Components, Anti-Clutter Visual Craft & 6/6 Strict UI Audits**

### Added
- **12 Essential Pixel Micro-Components (`packages/ui/src/components/`, `125` total registry items):**
  - `segmented-control` (`SegmentedControl`): transform-driven sliding indicator (no slide on initial mount), roving arrow-key navigation, `sm`/`md`/`lg` sizes, `fullWidth`, and reduced-motion parity.
  - `number-stepper` (`NumberStepper`): tactile `− / value / +` quantity control with `tabular-nums`, press-and-hold auto-repeat, min/max clamping, optional unit, and `role="spinbutton"` keyboard support.
  - `status-dot` (`StatusDot`): crisp square or diamond pixel dot (`online`/`idle`/`busy`/`error`/`offline`) with stepped reduced-motion-safe pulse and semantic accessible text.
  - `callout` (`Callout`): compact dialogue/system note in 4 tones (`info`/`success`/`warning`/`danger`) with pixel accent bar, optional action slot, and dismiss button.
  - `copy-field` (`CopyField`): one-tap copy input for commands, IDs, and tokens with pixel tick feedback, `aria-live="polite"` announcement, optional `masked` view, and 8-bit confirm chime.
  - `inline-edit` (`InlineEdit`): click-to-edit in-place text control (`Enter` commits, `Escape` cancels) with zero layout shift and mobile `>= 16px` typography.
  - `avatar-group` (`AvatarGroup`): standalone stacked pixel avatars with `+N` overflow badge, hover/focus name tooltips, status dots, and optional invite trigger.
  - `rating` (`PixelRating`): crisp 16×16 pixel Heart, Star, or EXP-gem rating slider supporting half-step (`0.5`) clicks and keyboard arrow keys.
  - `sparkline` (`PixelSparkline`): zero-dependency crisp SVG mini sparkline with stepped pixel staircase path, pointer/keyboard scrub reticle, delta readout, and `tabular-nums`.
  - `meter` (`PixelMeter`, `resolveMeterZone`): semantic 3-zone (`optimal`/`warn`/`critical`) segmented LED meter with `role="meter"` supporting both HP/Mana (`higher-is-better`) and CPU/Heat (`lower-is-better`) thresholds.
  - `slide-to-confirm` (`SlideToConfirm`): 1:1 pointer slide confirmation committing at `>= 82%` progress (or decisive flick past `65%`) with glide spring-back, full keyboard fallback (`Enter`/`Space`/`ArrowRight`), and optional reset.
  - `empty-state` (`EmptyState`): clean single-frame empty state with `role="status"`, tonal pixel icon tile, title, single-sentence guidance, primary/secondary action slots, and optional `bordered={false}` for nested panels.
- **Homepage Live Micro-Components Lab (`apps/web`):** Embedded a live interactive 12-component lab on the homepage alongside dedicated interactive docs pages (`/docs/components/<slug>`) for every new component.

### Changed
- **Visual Craft & Anti-Clutter Overhaul:**
  - Reduced nested surface clutter on the Homepage Bento Showcase and Components Catalog to a maximum of 2 bordered layers using spacing and `.nb-well` tonal surfaces.
  - Calibrated WCAG AA (`>= 4.5:1`) contrast across all 5 pixel eras (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both Light and Dark modes (tightening `gameboy` Light/Dark `--nb-muted` tokens).
  - Introduced canonical motion/tactile tokens (`--nb-dur-fast: 120ms`, `--nb-dur: 180ms`, `--nb-dur-slow: 280ms`, `--nb-dur-glide: 410ms`), asymmetric open (`180ms`) / close (`120ms`) dialog & command choreography, tactile press classes (`.nb-interactive`, `.nb-tactile-chip`, `.nb-tactile-handle`), hover gating (`@media (hover: hover) and (pointer: fine)`), and coarse-pointer `>= 44px` touch targets (`.nb-touch-target`).
  - Replaced `body { overflow-x: hidden }` with `overflow-x: clip` to preserve `position: sticky`, migrated dark-screen blocks to semantic `--nb-screen-*` tokens, and achieved **0 issues** across all 6 strict UI engineering checks (`surface-theming`, `alignment`, `accessibility`, `data-presentation`, `motion-choreography`, `responsive`).
- **UI Master Audit Polish (`P0-1..P0-7`, `P1-1..P1-6`, `P2-1..P2-4`):**
  - Tightened WCAG 2.2 AA (`>= 4.5:1`) contrast across all 10 theme × mode combinations (180/180 pairs pass, including `win98 dark` `--nb-accent: #60a5fa`, `gameboy light/dark`, `neo light`, `8bit light`, and dedicated `--nb-status-fg` token across status controls).
  - Fixed `Callout` inner 4px accent bar, `EmptyState` dashed border without `.nb-surface` override, `AvatarGroup` ascending z-index stacking & `--nb-avatar-ring`, `Input`/`Textarea`/`RetroTerminal` mobile `>= 16px` typography, `PixelLivingCard` daytime contrast scrim across light/dark modes, and static readable `<h1>` on `WorldPage`.
  - Added `'Chakra Petch'` Vietnamese display font binding (`html[lang="vi"]`), `nb-font-mono tabular-nums` KPI numerals, zero-FOUC inline boot script + `[data-nibble-switching="true"]` transition guard, `Spinner delayMs`/`minDurationMs`, `SkeletonSlot`, `ActionButton` stable width, `DocsLayout` inner-scroll shadow preservation, tablet-safe `Header` breakpoint (`lg:flex`) with arrow-key Theme dropdown, `SearchModal` listbox semantics, era-tuned motion cadences, and complete EN/VI `Footer` + current `125`/`63`/`v0.15.0` catalog counts.

---

## [0.14.0] — 2026-12-29

**Competitor Polish (`RpgMenu`, CRT Curvature, OS 95/98 Audio), Bulletproof `shadcn` Registry & Standalone CLI/MCP**

### Added
- **FFVII-Inspired `RpgMenu` & `RpgGloveCursor` (`rpg-dialog`):** Added `RpgMenu` with an original 16×16 crisp pixel pointing glove cursor (`RpgGloveCursor`), optional party **HP / MP / ATB** status panel (`READY` golden pulse at 100% ATB), command description footer with GIL/location strip, full keyboard navigation (`↑/↓/Home/End/Enter/Space/Esc`), and Web Audio cursor `blip`/`confirm`/`close`/`error` SFX. Upgraded `RpgDialog` choices to render the glowing glove cursor by default (`cursorVariant="glove" | "chevron"`).
- **CRT Glass Curvature & Aperture Grille (`crt-overlay`):** Added toggleable `curvature` (retro monitor glass bevel & specular corner sheen), `scanlines`, `apertureGrille` (subtle RGB phosphor subpixel triad stripes), and motion-safe `flicker` (automatically disabled under `prefers-reduced-motion`).
- **Authentic OS 95/98 Window Audio (`pixel-window`, `sound.ts`):** Added `"window-open"` and `"window-close"` Web Audio cues (`13` total cues) wired into `PixelWindow` close/reopen/opt-in mount transitions.
- **OS `prefers-reduced-motion` Sync (`NibbleProvider`):** `NibbleProvider` now subscribes to `(prefers-reduced-motion: reduce)`, exposes `reducedMotion` in `useNibble()`, and syncs `data-nibble-reduced-motion="true|false"` on `root` and scoped `self` containers.
- **Competitor & Inspiration Study (`docs/competitor-study.md`):** Documented direct live evaluation of `8bitcn/ui`, `Materia UI`, `UI95`, `grasscn`, `mzml Pixel UI`, and `real3d` with original takeaways for `nibble-ui`.

### Changed
- **100% Verified `shadcn` Registry JSON (`scripts/build-registry.mjs`):**
  - Converted all `registryDependencies` across all `113` items to full HTTPS URLs (`https://trungtien-org.github.io/nibble-ui/r/<slug>.json`).
  - Rewrote all internal relative TS/TSX imports to standard shadcn `@/` aliases (`@/lib/nibble/*`, `@/components/ui/nibble/*`) with explicit `target` paths (`0` leftover `../` imports across all `113` JSON files).
  - Added concise `docs` post-install hints to every registry JSON item and verified end-to-end with a clean Vite 6 + React 19 + Tailwind CSS v4 `npx shadcn@latest add` smoke test (`tsc --noEmit && vite build`).
- **Standalone Offline-Safe CLI & MCP (`@nibble-ui/cli`):** Embedded generated registry index & modular skill snapshots in `@nibble-ui/cli` so `list`, `skill list`, `skill add`, and `mcp` return 100% of `113` items and all `12` modular `nbl-*` skills even when executed from `/tmp` outside the monorepo. Updated CLI/MCP URL normalizers to accept full HTTPS `registryDependencies` URLs cleanly.
- **Install Tabs & READMEs:** Promoted verified `npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/<slug>.json` to primary install tab across docs and rewrote `README.md` + `packages/*/README.md` with fresh `v0.14.0` visual showcases and the **Sister Libraries in `trungtien-org`** ecosystem table.

---

## [0.13.0] — 2026-12-28

**Game-Dev Studio, RPG & Arcade Blocks, SaaS Marketing Kit & `/releases` Hub**

### Added
- **Game-Dev Studio Blocks (2):**
  - `pixel-tilemap-editor` (`PixelTilemapEditor`): 2D pixel tilemap painter with Wang 16-bitmask auto-tiling, top-down & side-scroller view modes, deterministic island seed generator, undo/redo, and PNG/JSON export.
  - `pixel-sprite-turntable` (`PixelSpriteTurntable`): 8-direction pixel character turntable with `idle`/`walk`/`run`/`attack` clips, 3 RPG classes, 4 outfit palettes, weapon depth sorting, and sprite-sheet PNG + Aseprite JSON export.
- **RPG & Arcade Blocks (5):**
  - `pixel-skill-tree` (`PixelSkillTree`): 3-branch interactive skill tree with stepped connectors, prerequisites, skill point budget, and respec.
  - `pixel-quest-log` (`PixelQuestLog`): Quest tracker with main/side filters, objective toggles, level/XP progress bars, and claimable rewards.
  - `pixel-leaderboard` (`PixelLeaderboard`): Top-3 podium, pixel medals, rank deltas, Weekly/Season/All-Time tabs, and segmented score bars.
  - `pixel-save-slots` (`PixelSaveSlots`, `GameMenuOverlay`): RPG save/load slot manager with illustrated pixel biome thumbnails plus Main/Pause/Game Over overlay.
  - `pixel-arcade-404` (`PixelArcade404`): Playable 8-bit Brick Breaker mini-game inside a retro 404 screen with keyboard, pointer, and touch controls, persistent best score, and viewport auto-freeze.
- **SaaS & Marketing Blocks (3):**
  - `pixel-pricing-table` (`PixelPricingTable`): Multi-tier pricing grid with monthly/yearly toggle, savings badge, and featured plan highlight.
  - `pixel-auth-card` (`PixelAuthCard`): Sign In, Sign Up, and Password Reset flows with validation, password toggle, remember-me checkbox, and OAuth buttons.
  - `pixel-marketing-showcase` (`PixelFeatureBento`, `PixelTestimonialWall`): Asymmetric pixel bento feature grid and filterable 8-bit star-rated testimonial wall.
- **Release & Changelog Hub:** Added root `CHANGELOG.md` and interactive bilingual EN/VI `/releases` page (alias `/changelog`) with category filters, search, stat deltas, and direct links to every documented component.
- **Showcase & Docs Upgrades:** Added 10 interactive Phase 13 docs pages (`113` registry items / `110` docs pages), wired `PixelTilemapEditor` & `PixelSpriteTurntable` into `/world#gamedev-studio`, and upgraded `/does-not-exist-404` (`NotFoundPage`) to render playable `PixelArcade404`.

### Changed
- Polished `SpeechBubble` directional tails in `pixel-speech-bubble`.
- Fixed 390px mobile wrapping on the `Registry deps` badge row in `ComponentDetailPage`.
- Split Vite Phase 13 bundles into `nibble-phase13-gamedev`, `nibble-phase13-rpg`, and `nibble-phase13-saas` chunks (`0` chunks > 500 kB).

---

## [0.12.0] — 2026-12-27

**16 New Base Primitives, Pixel Studio Workflow & Multi-Room AI Chat Suite**

### Added
- **8 Base UI Primitives:** `resizable`, `carousel`, `drawer`, `hover-card`, `scroll-area`, `collapsible`, `input-group`, and `layout-primitives` (`AspectRatio`, `Divider`, `PixelMarker`).
- **4 Studio Workflow Blocks:** `pixel-palette-picker` (`.GPL`/CSS/JSON palette export), `pixel-export-panel`, `pixel-project-checklist`, and `pixel-prompt-library`.
- **4 AI Chat & Trace Blocks:** `pixel-speech-bubble` (`SpeechBubble`, `MessageAttachment`, `MessageScroller`), `pixel-questionnaire`, `pixel-execution-trace`, and `pixel-full-chat`.
- **Web Docs:** Expanded catalog to `103` registry items (`100` interactive docs pages), added Studio Workflow deck in `/world`, and split Vite chunks cleanly.

---

## [0.11.0] — 2026-12-27

**Creative Pixel Studio, 9 Cosmic Paintings, 16 VFX & Viewport Auto-Freeze**

### Added
- **Creative Pixel Studio Blocks:** `pixel-sprite-editor` (PNG/SVG/Aseprite/JSX export), `pixel-sound-studio` (live Web Audio 8-bit synth + oscilloscope), and `pixel-focus-timer` (Bayer-dithered Pomodoro timer).
- **9 Museum Paintings & 5 RPG Realms:** Added `saturn-rings`, `world-tree-star`, `sky-island`, `eclipse`, and `twin-horizon-sea` 64-BIT paintings with a 3×3 switcher; expanded `TemplateRpgPortfolio` to 5 cosmic/mythic realms.
- **VFX & Isometric Overhaul:** Expanded `PixelVfxStudio` to 16 deterministic effects with Flip X and Aseprite JSON atlas export; rebuilt `PixelIsometricWeather` as a 64-BIT floating island diorama with cascading waterfall.
- **Web UI Polish:** Added compact 5-theme header dropdown switcher, segmented `Textarea` meter, and `/world#creative-studio`.

### Changed
- **Performance:** Added `useViewportAnimation` / `startViewportRafLoop` for automatic IntersectionObserver + tab visibility animation freeze and smart pixel FPS throttling across animated canvas blocks.

---

## [0.9.0] — 2026-12-27

**12 Modular `nbl-*` AI Skills, Skills Hub & Art Upgrades**

### Added
- **Modular AI Skills Pack:** Added `12` open-source `nbl-*` skills (`6` zero-dependency executable Node 22 scripts + `6` playbooks), CLI `skill add | list` commands, and `2` new MCP tools (`list_skills`, `get_skill`).
- **Skills Hub:** Launched bilingual `/skills` (and `/docs/skills`) interactive hub on the docs site.
- **Art & Interaction Upgrades:** Overhauled cybercity skyline & night temple scenic footer, added `lunar-orbit` painting, enabled draggable OS desktop windows, and tightened `PixelSceneComposer` touch dragging.

---

## [0.8.0] — 2026-12-27

**4 Full-App Templates & Unified 64-BIT Pixel Engine**

### Added
- **4 Full-App Templates:** `template-os-desktop` (`TemplateOsDesktop`), `template-rpg-portfolio` (`TemplateRpgPortfolio`), `template-ai-workspace` (`TemplateAiWorkspace`), and `template-ops-dashboard` (`TemplateOpsDashboard`).
- **Templates Showcase:** Added live `/templates` preview page with hot-swappable theme/mode/viewport controls.

### Changed
- Unified `64bit` `PixelBitDepth` support across all canvas and sprite blocks (`84` registry items).

---

## [0.7.0] — 2026-12-27

**Pixel Scene Composer, 36 Animated Stamps & Bayer Dithering Overhaul**

### Added
- **36 Animated Pixel Stamps:** `pixel-stamp` (`PixelStamp`, `PixelStampGallery`) at 32px/64px with Bayer 4×4 dithering and PNG export.
- **Scene Composer Studio:** `pixel-scene-composer` (`PixelSceneComposer`, `PixelComposedScene`) drag-and-drop living scene builder with presets, backdrops, weather, HD PNG export, and JSX code generation.

### Changed
- Overhauled `PixelScene`, `PixelWeather`, `PixelTerrarium`, and `PixelWorld` with Bayer dithering and crisp 64-bit rendering (`80` registry items).

---

## [0.6.0] — 2026-12-27

**HD Living Worlds, VFX Studio, Scenic Footers, PixelCursor & MCP Server**

### Added
- **Living 24h Worlds & Art Blocks:** `pixel-living-card` (4 scrubbable 24-hour worlds), `pixel-scenic-footer`, `pixel-vfx-studio`, `pixel-isometric-weather`, and `pixel-painting`.
- **PixelCursor & Built-in MCP:** Added custom pixel cursor toggle (`PTR`) in `NibbleProvider`, zero-dependency stdio MCP server (`npx -y @nibble-ui/cli mcp`), and initial open-source `skills/nibble-ui` pack.

### Changed
- Upgraded sprites, scenes, and scenic footers to multi-depth `8/16/32-BIT` HD pixel art (`78` registry items).
- Clamped `NotificationCenter` popup to viewport bounds and scoped `CrtOverlay` z-index cleanly.

---

## [0.5.0] — 2026-12-27

**Micro-Pixel Densities, 25 Flora/Critter Sprites & Pro UI Suite**

### Added
- **Micro-Pixel Engine:** Introduced 4 density scales (`micro` 1px, `crisp` 2px, `classic` 3px, `chunky` 4px) plus `pixel-art` (`PixelSprite`, `PixelDither`, `PixelFrame`).
- **Living Flora & Critters:** `pixel-flora` (`PixelFlora`, `PixelTerrarium`) with 25 animated flora and critter sprites including bee, firefly, frog, duck, and bird.
- **9 Pro Base Components & Tactile Blocks:** `otp-input`, `radio-group`, `combobox`, `action-button`, `secret-field`, `skeleton`, `animated-number`, `code-block`, `announcement-bar`, `context-menu` (`Menubar`), `app-shell`, `uptime-heatmap`, `ai-agent`, `decode-text`, `pixel-weather`, `pixel-scene`, `pixel-character`, `pixel-world`, `dot-matrix`, `pixel-liquid`, `pixel-folder-deck`, and `control-center`.

---

## [0.4.0] — 2026-12-27

**113 Pixel Icons, DataFlow, Kanban & Responsive Foundation**

### Added
- **113 Pixel SVG Icons:** Expanded crisp 16×16 pixel icon library across 9 categories with interactive JSX/SVG/PNG exporter.
- **Forms, Overlays & Pro Blocks:** `calendar`, `date-picker`, `form-field`, `tag-input`, `popover`, `dropdown-menu`, `pagination`, `breadcrumb`, `sheet`, `alert`, `alert-dialog`, `file-dropzone`, `data-table`, `data-flow`, `timeline` (`Stepper`, `ActivityFeed`), `pixel-chart`, `notification-center`, and `kanban-board` (`DraggableFrame`).

### Changed
- Synced `49`-item registry and refined responsive layouts across mobile viewports.

---

## [0.2.0] — 2026-12-27

**8-Bit Web Audio Synth & Phase 2 Signature Blocks**

### Added
- **9 Base Components:** `select`, `slider`, `accordion`, `tooltip`, `toast`, `avatar`, `toggle-group`, `spinner`, and `command-menu`.
- **Signature Blocks & Audio:** `pixel-player`, `inventory-grid`, `arcade-dock`, `crt-overlay`, and built-in Web Audio 8-bit chiptune synthesizer in `NibbleProvider`.
- **CLI & Packaging:** Finalized `@nibble-ui/cli`, standalone CSS bundle, CI & GitHub Pages workflows, and bilingual EN/VI documentation (`31` registry items).

---

## [0.1.0] — 2026-12-27

**Foundation, 5 Era Themes & Bilingual Showcase Launch**

### Added
- **Core Monorepo & Themes:** Launched React 19 + Tailwind CSS v4 + `@base-ui/react` monorepo with 5 switchable pixel eras (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in Light and Dark modes via `data-nibble-theme` & `data-nibble-mode`.
- **11 Core Components & 4 Blocks:** `button`, `badge`, `card`, `input`, `textarea`, `checkbox`, `switch`, `tabs`, `dialog`, `progress`, `kbd`, `pixel-window`, `rpg-dialog`, `stat-bar`, and `retro-terminal`.
- **Registry & Web Showcase:** Built `@registry` JSDoc pragma generator emitting `/r/*.json` and `/llms.txt` (`18` registry items) plus bilingual EN/VI docs, icons gallery, and Theme Studio.
