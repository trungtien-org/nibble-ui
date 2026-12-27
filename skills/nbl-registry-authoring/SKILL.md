---
name: nbl-registry-authoring
description: Authoring standard and automated validator for Nibble UI @registry JSDoc pragmas, dependencies, and self-contained shadcn-compatible blocks.
category: tooling-audit
kind: executable
updated: 2026-12-27
---

# `@registry` Component Authoring & Validator (`nbl-registry-authoring`)

Every component and block in Nibble UI doubles as a **standalone npm export** AND a **self-contained shadcn-compatible Registry JSON item** emitted by `npm run build:registry`.

## Executable Script

Validate `@registry` JSDoc pragmas across any component or block directory (checking `name`, `type`, `title`, `description`, duplicate names, and CSV formatting):

```bash
# Check all blocks in this repository
node .agents/skills/nbl-registry-authoring/scripts/check-pragmas.mjs packages/ui/src/blocks

# Check core components as JSON
node .agents/skills/nbl-registry-authoring/scripts/check-pragmas.mjs packages/ui/src/components --json

# Strict CI mode (exit 1 if any pragma is missing or invalid)
node .agents/skills/nbl-registry-authoring/scripts/check-pragmas.mjs packages/ui/src/blocks --strict
```

## Required `@registry` JSDoc Header

Place this block at the top of each `.tsx` file under `packages/ui/src/components/` or `packages/ui/src/blocks/`:

```tsx
/**
 * @registry
 * name="pixel-window"
 * type="block"
 * title="Pixel Window"
 * description="Retro OS window frame with minimize, maximize/restore, close/reopen, optional menuBar, and statusBar across all 5 pixel themes."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */
```

### Attribute Reference

| Attribute | Required | Valid Values |
|---|---|---|
| `name` | Yes | Lowercase kebab-case, unique across registry |
| `type` | Yes | `ui` \| `block` \| `style` \| `lib` |
| `title` | Yes | Short human-readable title |
| `description` | Yes | One-sentence capability summary |
| `dependencies` | Optional | Comma-separated npm packages (e.g. `clsx,tailwind-merge`) |
| `registryDependencies` | Optional | Comma-separated internal items (`nibble-styles,nibble-provider,pixel-icons`) |

## Rebuild & Verify Workflow

```bash
npm run build:registry
npm run typecheck && npm test
```

## Checklist

- Zero unused or broken relative imports outside the registry item's declared dependencies.
- Keep component logic SSR-safe (guard `window` / `document` / `matchMedia`).
- Export from `packages/ui/src/components/index.ts` or `packages/ui/src/blocks/index.ts`.
