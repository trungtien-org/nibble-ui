# Pixel Art Guide: 8-bit, 16-bit & 32-bit

This reference covers practical pixel-art design rules used across Nibble UI icons, sprites, paintings, and scenic canvases.

## 1. Sprite Grids & Readability

Choose the smallest grid that communicates the silhouette clearly:

| Grid | Use Case | Outline Weight | Color Budget |
|---|---|---|---|
| `16 × 16` | UI icons (`PIXEL_ICONS`), inventory items, status glyphs | 1px solid outline or open silhouette | 1–4 colors (icons: `currentColor`) |
| `24 × 24` | Small flora, critters, compact portraits, cursors | 1px crisp dark outline | 4–8 colors per element |
| `32 × 32` | Hero sprites, NPCs, detailed props, expressive portraits | 1px colored outline (sel-out optional) | 8–16 colors with 3-stop ramps |

**Silhouette test:** Before shading, fill the entire sprite in one flat color. If you cannot instantly tell what it is (sword vs. wand, oak vs. pine, standing vs. running), refine the outer shape first.

## 2. Scene Resolutions (`BIT_DEPTH_RESOLUTIONS`)

Nibble UI standardizes widescreen `16:9` logical canvas dimensions via `BIT_DEPTH_RESOLUTIONS`:

| Bit-Depth | Logical Size | Physical Upscale Example (×2 / ×3) | Layer Detail |
|---|---|---|---|
| `8bit` | `160 × 90` | `320 × 180` / `480 × 270` | 3–4 flat bands, bold clusters, iconic chunky silhouettes |
| `16bit` | `320 × 180` | `640 × 360` / `960 × 540` | 5–7 parallax layers, Bayer 4×4 sky dithering, textured foliage |
| `32bit` | `480 × 270` | `960 × 540` / `1440 × 810` | Atmospheric haze, micro-reflections, rim lighting, subtle mist |

Keep the canvas CSS size an **integer multiple** (or close aspect-locked size) of the logical buffer and always set `image-rendering: pixelated;`.

## 3. Hue-Shifting Color Ramps

Linearly darkening a color toward `#000000` makes artwork look muddy; lightening toward `#ffffff` makes it look chalky. Instead, **shift the hue** along the ramp:

- **Shadows:** Shift slightly cooler (toward blue/indigo/purple) and modestly increase saturation until the deepest stop.
- **Highlights:** Shift slightly warmer (toward yellow/cream/peach) and lower saturation slightly for airy light.

Example 4-stop foliage ramp:
```text
deep:      #1c3624  (cool forest shadow)
dark:      #27472f  (shaded canopy underside)
mid:       #3c663b  (base sunlit leaf mass)
highlight: #698f4a  (warm yellow-green crown)
```

Example 4-stop sakura ramp:
```text
deep:      #b54b76  (cool magenta shadow)
dark:      #d46a92  (inner blossom shade)
mid:       #ed91b4  (base petal tone)
highlight: #fac2d7  (warm pale blush)
```

Example 4-stop warm wood ramp:
```text
deep:      #2e1b11
dark:      #4a2e1f
mid:       #70452d
highlight: #9c6b49
```

## 4. Colored Outlines & Selective Outlining (Sel-Out)

- **UI icons & `8bit` themes:** High-contrast dark ink outlines (`#111111` or `var(--nb-border)`) guarantee readability on both Light and Dark surfaces.
- **`16bit` sprites & props:** Replace pure `#000000` with a deep, hue-shifted tone of the neighboring material (e.g., `#2e1b11` for oak trunks, `#1e2130` for slate roofs, `#121a38` for night hills).
- **`32bit` HD-2D scenes:** Use **selective outlining** — keep darker edges on the shadow side and bottom, and brighten top/sun-facing border pixels to one step below the highlight so objects feel lit by the sky rather than pasted on top.
- **Skip heavy outlines on background parallax.** Distant mountains and mist belong purely to atmospheric value separation so foreground interactive elements pop effortlessly.

## 5. Preventing Mixels (Mixed Pixel Scales)

A **mixel** occurs when two elements in the same scene render at different logical pixel sizes (for example, a 1×1 fine-grain sparkle drawn over a 4×4 chunky hill block, or a smooth CSS border wrapping a pixel SVG).

Checklist to stay mixel-free:
1. Draw all layers of a scene onto the **same offscreen pixel buffer** (`w × h`), then blit once with `imageSmoothingEnabled = false`.
2. Round every sprite position and camera offset with `Math.round()` or `Math.floor()` before drawing — never draw at fractional coordinates like `x = 12.37`.
3. Match UI borders (`--nb-px` / `--nb-unit`) to the active `data-nibble-density` preset (`micro`, `crisp`, `classic`, `chunky`).
4. Avoid CSS `filter: blur(...)`, `border-radius` above `0px`, or anti-aliased `transform: rotate(...)` on pixel sprites.

## 6. Clean Pixel Clusters & Anti-Jaggies

- Prefer smooth pixel step sequences (`4, 3, 2, 1`) over uneven bumps (`3, 1, 4, 1`) on diagonal curves and hillsides.
- Avoid orphan single pixels ("pillow noise") inside flat fills; group pixels into intentional **clusters** of 2–6 pixels that suggest material (bark grain, roof tiles, grass tufts).
- Use **ordered Bayer 4×4 dithering** only along wide gradient transitions (sky bands, water depth, light cones) — avoid full-surface checkerboard dithering that causes shimmer when scrolled.

## 7. Bilingual EN/VI Pixel Typography Check

When placing text overlays inside pixel scenes or UI frames:
- Use `var(--nb-font-display)` (`Pixelify Sans`, `Silkscreen`, monospace) for headings and `var(--nb-font-body)` (`JetBrains Mono`) for dense UI copy.
- Ensure at least `line-height: 1.35` on headings with Vietnamese diacritics (`ắ`, `ể`, `ộ`, `ử`, `đ`).
- Test light text on night scenes and dark text on dawn/meadow scenes for strong WCAG contrast before shipping.
