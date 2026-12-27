---
name: nbl-bilingual-pixel-type
description: Diacritic-safe EN/VI pixel typography guide (Pixelify Sans, Silkscreen, JetBrains Mono, VT323) with automated line-height and translation key parity auditor.
category: tooling-audit
kind: executable
updated: 2026-12-27
---

# Diacritic-Safe EN/VI Pixel Typography (`nbl-bilingual-pixel-type`)

Render crisp **English & Vietnamese** copy in retro pixel fonts without clipping stacked diacritics (`ế`, `ộ`, `ử`, `ặ`, `ể`, `ữ`) or dropping translation keys between locales.

## Executable Script

Scan source files for `leading-none` / `line-height: 1` risks near display headings or Vietnamese text, and verify EN/VI dictionary key parity:

```bash
# Audit showcase i18n and typography
node .agents/skills/nbl-bilingual-pixel-type/scripts/audit-i18n.mjs apps/web/src/

# JSON output for CI checks
node .agents/skills/nbl-bilingual-pixel-type/scripts/audit-i18n.mjs apps/web/src/i18n --json

# Fail with exit code 1 when issues are detected
node .agents/skills/nbl-bilingual-pixel-type/scripts/audit-i18n.mjs src/ --strict
```

## Recommended Font Stack (`tokens.css`)

```css
:root {
  --nb-font-display: 'Pixelify Sans', 'Silkscreen', monospace;
  --nb-font-body: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  --nb-font-mono: 'JetBrains Mono', 'VT323', ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

## Diacritic-Safe Line-Height Rules

| Element | Avoid | Prefer |
|---|---|---|
| Display headings (`nb-font-display`) | `leading-none` (`1.0`) | `leading-[1.35]` or `leading-snug` |
| Body copy (`text-sm` / `text-base`) | `leading-tight` on multi-line VI | `leading-relaxed` (`1.625`) |
| Compact buttons / badges | `overflow-hidden` with tight `py-0` | `leading-[1.25]` with `py-1` minimum |
| Uppercase badges (`VI`) | `tracking-tighter` | `tracking-wide` for legibility |

## Testing Checklist

Always test headings with the tallest Vietnamese glyphs:

```tsx
<h1 className="nb-font-display text-2xl leading-[1.35]">
  Thiết kế giao diện Pixel đa kỷ nguyên — Ấm áp &amp; Sắc nét
</h1>
```
