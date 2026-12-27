---
name: nbl-chiptune-sfx
description: Playbook for zero-asset 8-bit Web Audio micro-interaction SFX (square, triangle, sawtooth) and chiptune synthesis using Nibble UI's sound engine.
category: ui-architecture
kind: playbook
updated: 2026-12-27
---

# Zero-Asset 8-Bit Web Audio SFX (`nbl-chiptune-sfx`)

Add crisp, nostalgic sound feedback to buttons, dialogs, tabs, and quests with **zero MP3/WAV downloads** using Nibble UI's built-in Web Audio API synthesizer (`packages/ui/src/lib/sound.ts`).

## Safety & UX Defaults

- **Muted by default**: pass `defaultSoundEnabled={false}` on `NibbleProvider` until the user explicitly opts in.
- **SSR & jsdom safe**: `playPixelSound()` returns `false` safely when `AudioContext` is unavailable.
- **Autoplay-policy resilient**: suspended contexts resume quietly inside user gestures and swallow policy rejections.

## Built-In 11 Sound Cues (`NibbleSoundKind`)

| Kind | Waveform | Micro-Interaction Mapping |
|---|---|---|
| `click` | `square` (660→440Hz) | Standard button press |
| `confirm` | `square` (C5→G5) | Form submit, approval accept |
| `toggle` | `triangle` (440→620Hz) | Switch, checkbox, theme mode flip |
| `error` | `sawtooth` (220→155Hz) | Validation error, blocked action |
| `blip` | `square` (880Hz) | Typing tick, dialog typewriter char |
| `hover` | `triangle` (740→820Hz) | Menu/item focus change (keep subtle!) |
| `open` | `square` (G4→C5→E5) | Modal, drawer, or window open |
| `close` | `square` (D5→G4) | Modal or window dismiss |
| `success` | `square` (C5→E5→G5→C6) | Build/deploy/copy success |
| `levelup` | `square` (G4→C5→E5→G5→C6) | Major milestone or achievement |
| `equip` | `triangle`+`square` | Selecting a stamp, weapon, or preset |

## Real Nibble UI API Usage

```tsx
import { NibbleProvider, playPixelSound, usePixelSound } from "nibble-ui";

function SoundToggleButton() {
  const playSound = usePixelSound();
  return (
    <button
      type="button"
      className="nb-btn nb-surface px-3 py-1.5 text-xs"
      onClick={() => playSound("confirm")}
    >
      Confirm Action
    </button>
  );
}

export function App() {
  return (
    <NibbleProvider defaultTheme="8bit" defaultSoundEnabled={false}>
      <SoundToggleButton />
    </NibbleProvider>
  );
}

// Standalone trigger outside React context:
export function notifySaved() {
  playPixelSound("success");
}
```

## Gain Budget Guidelines

Keep individual cues subtle (`gain <= 0.08`) and always ramp down with `exponentialRampToValueAtTime(0.001, stop)` to prevent speaker clicks or pops.
