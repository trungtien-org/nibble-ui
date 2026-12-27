# Micro-Pixel Engine & Authoring `@registry` Components

Nibble UI ships a zero-dependency, SSR-safe TypeScript composition engine at `packages/ui/src/lib/pixel-engine.ts` alongside reusable React primitives (`PixelSprite`, `PixelDither`, `PixelFrame`).

## 1. Engine API (`nibble-ui` / `lib/pixel-engine.ts`)

### Constants
- `BAYER_2X2`: 2×2 ordered Bayer threshold matrix (values `0..3`).
- `BAYER_4X4`: 4×4 ordered Bayer threshold matrix (values `0..15`).
- `BIT_DEPTH_RESOLUTIONS`:
  ```ts
  {
    "8bit":  { width: 160, height: 90 },
    "16bit": { width: 320, height: 180 },
    "32bit": { width: 480, height: 270 },
  }
  ```

### Functions

#### `parsePixelGrid(grid, palette)`
Parses an array of equal- or variable-length ASCII strings into horizontally run-length encoded spans (`PixelRun[]`: `{ x, y, width, color }`). Characters `.`, space, tab, unmapped keys, and `"transparent"` are skipped.

```ts
import { parsePixelGrid } from "nibble-ui";

const parsed = parsePixelGrid(
  [
    ".##.",
    "#RR#",
    ".##.",
  ],
  { "#": "#17141f", R: "#d93025" },
);
// parsed.width === 4, parsed.height === 3, parsed.runs === [...]
```

#### `mergePixelLayers(layers)`
Composites multiple `PixelLayer` objects (`{ grid, palette, offsetX?, offsetY? }`) into a single unified `{ grid, palette, width, height }`. Later layers paint over earlier ones, negative offsets expand bounds cleanly, and duplicate colors are deduplicated into one symbol.

```ts
import { mergePixelLayers } from "nibble-ui";

const hero = mergePixelLayers([
  { grid: bodyGrid, palette: bodyPalette, offsetX: 0, offsetY: 2 },
  { grid: hatGrid, palette: hatPalette, offsetX: 1, offsetY: 0 },
]);
```

#### `pixelsToSvgPaths(grid, palette)`
Converts an ASCII pixel grid into compact **per-color** SVG `<path d="...">` strings (`{ width, height, paths: Array<{ color, d }> }`). Using one `<path>` per unique color keeps the DOM tiny even for rich multi-color sprites.

```ts
import { pixelsToSvgPaths } from "nibble-ui";

const { width, height, paths } = pixelsToSvgPaths(grid, palette);
```

#### `ditherMatrixAt(x, y, level, matrix?)`
Evaluates whether pixel `(x, y)` is active for a normalized `level` in `[0, 1]` using `"bayer4x4"` (default) or `"bayer2x2"`.

#### `drawDitherBand(ctx, x, y, w, h, colorA, colorB, ratio?)`
Draws a crisp ordered-dither transition band onto a Canvas 2D context using `BAYER_4X4`. Horizontal runs are coalesced per row to minimize `fillRect` calls even at `32bit` (`480 × 270`) resolution.

```ts
import { drawDitherBand } from "nibble-ui";

drawDitherBand(ctx, 0, 0, 320, 24, "#2c3063", "#584880", 0.35);
drawDitherBand(ctx, 0, 24, 320, 24, "#584880", "#9c6282", 0.55);
```

#### `generateDitherSvgDataUri(pattern, color?, scale?, opacity?)`
Generates an SSR-safe SVG data URI for repeating dither tiles. Supported patterns: `"bayer4x4"`, `"bayer2x2"`, `"checker"`, `"stipple"`, `"diagonal"`, `"scanline"`.

## 2. React Micro-Pixel Primitives (`components/pixel-art.tsx`)

### `<PixelSprite />`
Renders static grids, multi-frame animations, or composited multi-layer sprites as crisp SVG paths (`shape-rendering="crispEdges"`).

```tsx
import { PixelSprite } from "nibble-ui";

const SLIME_PALETTE = { X: "#0f380f", G: "#4ade80", W: "#fefce8" };
const SLIME_FRAMES = [
  ["..XXXX..", ".XGGGGX.", "XGWGGWGX", "XGGGGGGX", ".XXXXXX."],
  [".XXXXXX.", "XGGGGGGX", "XGWGGWGX", "XGGGGGGX", "XXXXXXXX"],
];

<PixelSprite
  frames={SLIME_FRAMES}
  palette={SLIME_PALETTE}
  pixelSize={4}
  fps={4}
  label="Bouncing green slime"
/>
```

Key props: `grid`, `frames`, `layers`, `palette`, `pixelSize` (`1 | 2 | 3 | 4 | number`), `fps`, `flipX`, `flipY`, `animated`, `label` (sets `role="img"` + `aria-label`; otherwise `aria-hidden`). Automatically pauses when `prefers-reduced-motion: reduce` is active.

### `<PixelDither />`
Theme-reactive ordered-dither or scanline overlay for cards, modals, hero backdrops, and image masks.

### `<PixelFrame />`
Stepped micro-pixel container with configurable frame variant and padding that respects the active theme and density preset.

## 3. Authoring New `@registry` Components & Blocks

Nibble UI's build script (`scripts/build-registry.mjs`) automatically scans `packages/ui/src/components/*.tsx` and `packages/ui/src/blocks/*.tsx` for `@registry` JSDoc pragmas and generates `/r/{name}.json`, `/r/registry.json`, and `llms.txt`.

```tsx
/**
 * @registry
 * name="my-pixel-block"
 * type="block"
 * title="My Pixel Block"
 * description="Short one-line description for shadcn registry and llms.txt."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useNibble } from "../provider/NibbleProvider";
import { SparklesIcon } from "../icons";

export interface MyPixelBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  heading: string;
}

export function MyPixelBlock({ heading, className, ...props }: MyPixelBlockProps) {
  const { playSound } = useNibble();

  return (
    <section className={cn("nb-frame p-4", className)} {...props}>
      <h2 className="nb-font-display flex items-center gap-2 text-base">
        <SparklesIcon size={16} />
        {heading}
      </h2>
      <button
        type="button"
        className="nb-interactive nb-surface mt-3 px-3 py-1.5 text-sm"
        onClick={() => playSound("confirm")}
      >
        Activate
      </button>
    </section>
  );
}
```

### Checklist Before Running `npm run build:registry`
1. Declare every external npm package used (except `react` and `react-dom`) in `dependencies`.
2. Declare every internal registry item imported in `registryDependencies`.
3. Blocks in `packages/ui/src/blocks/` should **not** import from `../components` — keep them self-contained on `nibble-styles`, `nibble-provider`, and `pixel-icons`.
4. Never use `lucide-react`; import icons from `../icons`.
5. Re-export the component and prop types from `packages/ui/src/components/index.ts` or `packages/ui/src/blocks/index.ts`.
6. Run `npm run typecheck && npm test && npm run build && npm run build:registry` to verify zero unresolved imports or undeclared dependencies.
