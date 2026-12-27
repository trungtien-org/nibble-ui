# Nibble UI

Multi-era pixel component library for React 19 & Tailwind CSS v4 — one unified API that transforms across **5 iconic pixel eras** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both Light and Dark modes.

Thư viện component pixel đa thời đại cho React 19 & Tailwind CSS v4 — một API duy nhất biến hình qua **5 phong cách pixel kinh điển** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) với đầy đủ chế độ Sáng/Tối.

## Themes

| Theme | Era | Visual Identity |
|---|---|---|
| `8bit` | NES / Arcade | Stepped pixel corners, bold ink borders, 45° hard shadows, arcade accents |
| `gameboy` | DMG-01 | Classic 4-shade olive LCD palette, subtle dot-matrix screen texture |
| `rpg` | 16-bit SNES / JRPG | Double ornamental royal/gold frames, hard 2px text shadows |
| `win98` | Retro OS 95/98 | 3D outset/inset bevels, classic navy-to-blue gradient titlebars |
| `neo` | Modern Neo-Pixel | Crisp 0px corners, clean 2px borders, high legibility for modern apps |

## Quick Start

```bash
npm install nibble-ui
```

```tsx
import { NibbleProvider, HeartIcon, TerminalIcon } from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
      <div className="nb-frame p-4">
        <HeartIcon size={20} /> Hello, Nibble UI!
      </div>
    </NibbleProvider>
  );
}
```

## Workspace Commands

```bash
npm run dev             # Start apps/web dev server (Vite 6)
npm run typecheck       # Typecheck packages/ui, packages/cli, apps/web
npm test                # Run Vitest unit tests in packages/ui
npm run build:registry  # Generate /r/*.json, registry.json, and llms.txt
npm run build           # Full build: ui -> cli -> registry -> web
```

## Structure

- `packages/ui` — Core npm package (`nibble-ui`): themes, tokens, `NibbleProvider`, 8-bit Web Audio synth, 32 pixel SVG icons (16×16), components, blocks
- `packages/cli` — CLI scaffold (`nibble-ui init | add | list | skill`)
- `apps/web` — Showcase & docs shell (Vite 6 + React 19 + Tailwind CSS v4)
- `scripts/build-registry.mjs` — Scans `@registry` JSDoc pragmas to emit shadcn-compatible registry JSON and `llms.txt`
