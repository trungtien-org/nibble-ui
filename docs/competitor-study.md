# Competitor & Inspiration Study — Nibble UI `v0.14.0`

> Conducted 2026-12-29 via live browser inspection (headless Playwright) and public registry analysis. All takeaways below are original design and engineering directions for `nibble-ui` — **zero third-party code or copyrighted assets were copied**.

## 1. Live Comparison Matrix

| Library | URL / Repo | Primary Aesthetic & Scope | Distribution & Install | Standout Strengths Observed Live | Original Takeaway for `nibble-ui` v0.14.0 |
|---|---|---|---|---|---|
| **8bitcn/ui** | [8bitcn.com](https://www.8bitcn.com/) · [TheOrcDev/8bitcn-ui](https://github.com/TheOrcDev/8bitcn-ui) | Monochrome/retro 8-bit RPG blocks & UI (`167` registry items) | `shadcn@latest add` registry JSON with explicit `target` paths, `@/` aliases, top-of-file usage headers & `docs` message | Frictionless shadcn install (`registryDependencies` cleanly resolved, zero broken relative `../` imports), instant interactive RPG party/HUD hero, agent-friendly usage summary | Upgrade `scripts/build-registry.mjs` to emit full HTTPS `registryDependencies` URLs, rewrite all internal `../` imports to `@/components/nibble-ui/...` with explicit `target` paths, add concise `docs` post-install notes, and prove end-to-end with a clean Vite 6 + React 19 + Tailwind v4 `shadcn add` smoke test |
| **Materia UI** | [materia-ui.com](https://www.materia-ui.com/) | 16-bit FFVII Classic Blue RPG menu UI (`45` React components) | npm package (`@bruceblay/materia-ui`), live Music/SFX toggle in navbar | Unmistakable JRPG tactile feel: crisp pointing glove cursor on active items/tabs, luminous white-edged deep blue double-bevel frames, instant Music & SFX switches | Add **`RpgMenu`** (co-exported in `rpg-dialog`) with an original crisp 16×16 pixel pointing glove cursor (gentle glow/nudge animation honoring `prefers-reduced-motion`), live **HP / MP / ATB** party status bars with `READY` pulse, full keyboard nav (`↑/↓/Enter/Esc`), and crisp Web Audio cursor `blip` / `confirm` / `cancel` SFX — enriched on the `rpg` era |
| **UI95** | [ui95.dev](https://ui95.dev/) | Retro OS 95/98 + physical `HARDWARE95 CM-1` CRT monitor shell | shadcn-style retro Win95 kit with CRT + UI sound effects | Iconic tactile hardware realism: CRT glass **CURVE** & **BRIGHT** controls, subtle screen glow/bezel reflection, authentic OS 95/98 boot & window sound cues | Enhance **`CrtOverlay`** with optional toggleable subtle barrel glass **`curvature`**, **phosphor aperture grille (`phosphor`)**, and motion-safe **`flicker`** control (all automatically calmed under `prefers-reduced-motion`); add authentic retro OS 95/98 window **`open`/`close`** Web Audio cues wired directly into `PixelWindow` |
| **grasscn** | [grasscn.dev](https://grasscn.dev/) | Minecraft voxel UI for shadcn (v0.2) | shadcn registry components | Strong cohesive world identity: bold beveled stone buttons, dark inventory cards, animated yellow splash tagline, instant recognition | Keep Nibble UI's 5-era unified API (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) sharp & distinct; note **Voxel / Minecraft** and **Minitel 80s** as future Era candidates (post-v0.14) |
| **mzml Pixel UI** | [ui.mzml.dev/docs/pixel-ui](https://ui.mzml.dev/docs/pixel-ui) | Minimal modern light-mode pixel controls | Registry / React docs | Ultra-clean modern light-mode readability paired with pixel-art hero illustration, quick `Cmd+K` search, and navbar audio/day-night toggles | Validates our `neo` era + 64-BIT living art pairing and clean bilingual EN/VI documentation chrome |
| **real3d** | [real3d.dootlord.meme](https://real3d.dootlord.meme/) | Retro tactile 3D physical material controls (Plastic, Iron, Brass, Stone, Wood) | Native HTML controls + CSS/pointer lighting | Emphasizes native keyboard accessibility (`Tab`, `Space`, arrows) with genuine tactile surface depth | Reinforces keeping every Nibble interactive block keyboard-first and preserving crisp tactile bevel depth across all 5 eras |

---

## 2. Three High-Impact Upgrades Shipped in `v0.14.0`

1. **Bulletproof `npx shadcn@latest add` + Standalone CLI/MCP Distribution**
   - Every generated `/r/<slug>.json` now uses **full HTTPS `registryDependencies` URLs** (`https://trungtien-org.github.io/nibble-ui/r/<dep>.json`), explicit `target` paths under `src/components/nibble-ui/...`, and **zero leftover relative `../` imports** (`@/components/nibble-ui/...` everywhere).
   - Verified via an automated real-world smoke test (`npx shadcn@latest add` into a clean Vite 6 + React 19 + Tailwind CSS v4 project passing `tsc --noEmit && vite build`).
   - Hardened `@nibble-ui/cli` (`list`, `add`, `skill`, `mcp`) so running from `/tmp` or outside the monorepo resolves full registry items and all 12 modular `nbl-*` skills cleanly instead of falling back to 0 items.
2. **Authentic JRPG & Retro OS 95/98 Tactile Feel**
   - **`RpgMenu`** (exported alongside `RpgDialog` in `rpg-dialog`): glowing pixel pointing glove cursor, optional party status strip with **HP / MP / ATB** gauges, disabled/cost tags, `ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Escape` keyboard support, and smooth Web Audio `blip`/`confirm`/`cancel` feedback.
   - **`CrtOverlay`** & **`PixelWindow`**: subtle toggleable CRT **`curvature`** (bezel glass highlight + inner screen shadow), optional **`scanlines`** & **`flicker`** flags respecting `prefers-reduced-motion`, plus authentic OS 95/98 **`open`/`close`** Web Audio synthesis wired into `PixelWindow` open, minimize, maximize, close, and reopen transitions.
3. **Accessibility & Locale Sync**
   - **`NibbleProvider`** detects OS `prefers-reduced-motion: reduce`, exposes `reducedMotion` in `useNibble()`, sets `data-nibble-reduced-motion="true|false"` on the root/scoped element, and ensures animations/CRT flicker respect user comfort automatically.
   - Confirmed dynamic `<html lang="vi|en">` synchronization in `apps/web` `I18nProvider`.

---

## 3. Future Era & Feature Candidates (Post-`v0.14.0`)

- **Voxel / Crafting Era** (inspired by `grasscn`): high-contrast beveled stone/wood surfaces & inventory grid presets.
- **Minitel / Videotex 80s Era**: French 8-color teletext typography & mosaic block borders.
- **Per-component `AGENTS.md` / behavior metadata**: lightweight JSON behavior manifests alongside `/r/*.json` for coding agents.
