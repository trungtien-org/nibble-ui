# nibble-ui

Multi-era pixel component library for React 19 & Tailwind CSS v4. One unified API that switches across **5 pixel themes** (`8bit`, `gameboy`, `rpg`, `win98`, `neo`) in both **Light** and **Dark** modes, with optional CRT scanlines, 8-bit Web Audio synthesis, **20 base components**, **8 signature blocks**, and **32 pixel SVG icons**.

## Install

```bash
npm install nibble-ui
```

No Tailwind configuration is required when importing the standalone CSS bundle:

```tsx
import { NibbleProvider, Button, PixelWindow } from "nibble-ui";
import "nibble-ui/styles.css";

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
      <PixelWindow title="Nibble UI">
        <Button>Press Start</Button>
      </PixelWindow>
    </NibbleProvider>
  );
}
```

## Subpath Exports

- `nibble-ui` — `NibbleProvider`, hooks, audio synth, 20 components, 8 blocks, and 32 pixel icons
- `nibble-ui/icons` — tree-shakeable 16×16 pixel SVG icons
- `nibble-ui/styles.css` — compiled standalone stylesheet with all tokens and 5 themes

## Links

- Documentation & Theme Studio: https://trungtien-org.github.io/nibble-ui/
- Repository: https://github.com/trungtien-org/nibble-ui
- License: MIT
