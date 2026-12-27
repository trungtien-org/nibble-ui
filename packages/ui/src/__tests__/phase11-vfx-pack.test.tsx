import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  buildAsepriteAtlas,
  PIXEL_VFX_CATEGORIES,
  PIXEL_VFX_EFFECT_CATEGORY,
  PIXEL_VFX_EFFECT_ORDER,
  PixelVfxStudio,
  renderPixelVfxFrame,
} from "../blocks/pixel-vfx";
import { NibbleProvider } from "../provider/NibbleProvider";

const VFX_SOURCE = fs.readFileSync(
  path.resolve(__dirname, "../blocks/pixel-vfx.tsx"),
  "utf8",
);

describe("Phase 11 VFX pack contracts & taxonomy", () => {
  it("exposes exactly 16 effects across 4 categories (6 / 3 / 4 / 3)", () => {
    expect(PIXEL_VFX_EFFECT_ORDER).toHaveLength(16);
    expect(new Set(PIXEL_VFX_EFFECT_ORDER).size).toBe(16);
    expect(PIXEL_VFX_CATEGORIES).toEqual(["elements", "combat", "arcane", "arcade"]);

    const countByCategory = PIXEL_VFX_CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
      acc[cat] = PIXEL_VFX_EFFECT_ORDER.filter((id) => PIXEL_VFX_EFFECT_CATEGORY[id] === cat).length;
      return acc;
    }, {});

    expect(countByCategory).toEqual({
      elements: 6,
      combat: 3,
      arcane: 4,
      arcade: 3,
    });
  });

  it("keeps @registry pragma valid and self-contained with zero any types", () => {
    expect(VFX_SOURCE).toMatch(/@registry[\s\S]*name="pixel-vfx-studio"/);
    expect(VFX_SOURCE).not.toMatch(/from\s+["']\.\.\/components/);
    expect(VFX_SOURCE).not.toMatch(/from\s+["']\.\.\/icons/);
    expect(VFX_SOURCE).not.toContain("lucide-react");
    expect(VFX_SOURCE).not.toMatch(/:\s*any\b/);
  });
});

describe("16 procedural VFX effects engine", () => {
  it("renders distinct, non-empty, deterministic RGBA buffers for all 16 effects", () => {
    const buffers = PIXEL_VFX_EFFECT_ORDER.map((effect) => {
      const a = renderPixelVfxFrame({
        effect,
        seed: 2026,
        frameIndex: 3,
        frameCount: 12,
        size: 32,
        palette: "plasma",
      });
      const b = renderPixelVfxFrame({
        effect,
        seed: 2026,
        frameIndex: 3,
        frameCount: 12,
        size: 32,
        palette: "plasma",
      });
      expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(true);
      const opaqueCount = a.data.filter((_, idx) => idx % 4 === 3 && a.data[idx] > 0).length;
      expect(opaqueCount, `${effect} should draw visible pixels`).toBeGreaterThan(25);
      return { effect, data: Buffer.from(a.data) };
    });

    for (let i = 0; i < buffers.length; i++) {
      for (let j = i + 1; j < buffers.length; j++) {
        expect(
          buffers[i].data.equals(buffers[j].data),
          `${buffers[i].effect} and ${buffers[j].effect} must differ`,
        ).toBe(false);
      }
    }
  });

  it("responds deterministically to seed changes on new effects", () => {
    for (const effect of [
      "frost-nova",
      "lightning-strike",
      "explosion",
      "slash-arc",
      "black-hole",
      "arcane-portal",
      "healing-ring",
      "coin-burst",
      "confetti-pop",
      "glitch-wipe",
    ] as const) {
      const a = renderPixelVfxFrame({
        effect,
        seed: 101,
        frameIndex: 4,
        frameCount: 12,
        size: 32,
        palette: "cyan",
      });
      const b = renderPixelVfxFrame({
        effect,
        seed: 8888,
        frameIndex: 4,
        frameCount: 12,
        size: 32,
        palette: "cyan",
      });
      expect(Buffer.from(a.data).equals(Buffer.from(b.data)), `${effect} seed delta`).toBe(false);
    }
  });

  it("carves a true obsidian event horizon core inside black-hole", () => {
    const frame = renderPixelVfxFrame({
      effect: "black-hole",
      seed: 4096,
      frameIndex: 2,
      frameCount: 12,
      size: 48,
      palette: "plasma",
    });
    let voidPixels = 0;
    let brightPixels = 0;
    for (let i = 0; i < frame.data.length; i += 4) {
      const r = frame.data[i];
      const g = frame.data[i + 1];
      const b = frame.data[i + 2];
      const a = frame.data[i + 3];
      if (a === 255 && r <= 8 && g <= 8 && b <= 14) voidPixels++;
      if (a === 255 && r > 220 && g > 200) brightPixels++;
    }
    expect(voidPixels).toBeGreaterThan(20);
    expect(brightPixels).toBeGreaterThan(20);
  });

  it("renders multi-hue confetti when colorize is enabled and grayscale when disabled", () => {
    const colorFrame = renderPixelVfxFrame({
      effect: "confetti-pop",
      seed: 777,
      frameIndex: 5,
      frameCount: 12,
      size: 48,
      palette: "magenta",
    });
    const grayFrame = renderPixelVfxFrame({
      effect: "confetti-pop",
      seed: 777,
      frameIndex: 5,
      frameCount: 12,
      size: 48,
      palette: "magenta",
      stages: { colorize: false },
    });

    const colorBuckets = new Set<string>();
    for (let i = 0; i < colorFrame.data.length; i += 4) {
      if (colorFrame.data[i + 3] === 255) {
        const sat =
          Math.max(colorFrame.data[i], colorFrame.data[i + 1], colorFrame.data[i + 2]) -
          Math.min(colorFrame.data[i], colorFrame.data[i + 1], colorFrame.data[i + 2]);
        if (sat > 80) {
          colorBuckets.add(
            `${Math.round(colorFrame.data[i] / 64)}-${Math.round(colorFrame.data[i + 1] / 64)}-${Math.round(colorFrame.data[i + 2] / 64)}`,
          );
        }
      }
    }
    expect(colorBuckets.size).toBeGreaterThanOrEqual(4);

    let maxGrayDiff = 0;
    for (let i = 0; i < grayFrame.data.length; i += 4) {
      if (grayFrame.data[i + 3] === 255) {
        const diff =
          Math.max(grayFrame.data[i], grayFrame.data[i + 1], grayFrame.data[i + 2]) -
          Math.min(grayFrame.data[i], grayFrame.data[i + 1], grayFrame.data[i + 2]);
        if (diff > maxGrayDiff) maxGrayDiff = diff;
      }
    }
    expect(maxGrayDiff).toBeLessThanOrEqual(12);
  });

  it("mirrors frames pixel-for-pixel when flipX is true", () => {
    const size = 32;
    const normal = renderPixelVfxFrame({
      effect: "slash-arc",
      seed: 314,
      frameIndex: 3,
      frameCount: 12,
      size,
      palette: "plasma",
      wind: 0.3,
    });
    const flipped = renderPixelVfxFrame({
      effect: "slash-arc",
      seed: 314,
      frameIndex: 3,
      frameCount: 12,
      size,
      palette: "plasma",
      wind: 0.3,
      flipX: true,
    });

    expect(Buffer.from(normal.data).equals(Buffer.from(flipped.data))).toBe(false);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const a = (y * size + x) * 4;
        const b = (y * size + (size - 1 - x)) * 4;
        expect([flipped.data[b], flipped.data[b + 1], flipped.data[b + 2], flipped.data[b + 3]]).toEqual([
          normal.data[a],
          normal.data[a + 1],
          normal.data[a + 2],
          normal.data[a + 3],
        ]);
      }
    }
  });
});

describe("buildAsepriteAtlas", () => {
  it("builds valid Aseprite-compatible strip atlas metadata and frame rects", () => {
    const atlas = buildAsepriteAtlas({
      effect: "lightning-strike",
      seed: 555,
      frameSize: 48,
      frameCount: 8,
      fps: 12,
      palette: "cyan",
      format: "strip",
      flipX: true,
    });

    expect(atlas.meta).toMatchObject({
      app: "nibble-ui",
      format: "RGBA8888",
      size: { w: 384, h: 48 },
      fps: 12,
      columns: 8,
      rows: 1,
      effect: "lightning-strike",
      category: "elements",
      seed: 555,
      flipX: true,
      pivot: { x: 0.5, y: 0.5 },
    });
    expect(Object.keys(atlas.frames)).toHaveLength(8);
    expect(atlas.frames["lightning-strike_0.png"]).toMatchObject({
      frame: { x: 0, y: 0, w: 48, h: 48 },
      duration: 83,
      rotated: false,
      trimmed: false,
    });
    expect(atlas.frames["lightning-strike_7.png"]?.frame).toEqual({ x: 336, y: 0, w: 48, h: 48 });
    expect(atlas.meta.frameTags).toEqual([
      { name: "lightning-strike", from: 0, to: 7, direction: "forward" },
    ]);
  });

  it("builds valid Aseprite-compatible grid atlas metadata with custom pivot", () => {
    const atlas = buildAsepriteAtlas({
      effect: "explosion",
      seed: 99,
      frameSize: 32,
      frameCount: 6,
      fps: 24,
      format: "grid",
      pivot: { x: 0.5, y: 0.85 },
    });

    expect(atlas.meta.columns).toBe(3);
    expect(atlas.meta.rows).toBe(2);
    expect(atlas.meta.size).toEqual({ w: 96, h: 64 });
    expect(atlas.meta.pivot).toEqual({ x: 0.5, y: 0.85 });
    expect(atlas.frames["explosion_3.png"]?.frame).toEqual({ x: 0, y: 32, w: 32, h: 32 });
    expect(atlas.frames["explosion_5.png"]?.duration).toBe(42);
  });
});

describe("PixelVfxStudio Phase 11 controls", () => {
  it("filters 16 effects by 4 categories, toggles Flip X, and exports Aseprite JSON", () => {
    const onExport = vi.fn();
    const onExportAtlas = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelVfxStudio
          autoPlay={false}
          defaultSeed={2026}
          onExport={onExport}
          onExportAtlas={onExportAtlas}
        />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-vfx-studio"]');
    expect(root).toHaveAttribute("data-flip-x", "false");
    expect(screen.getByRole("button", { name: "All (16)" })).toHaveAttribute("aria-pressed", "true");

    // Filter Arcane (4 effects)
    fireEvent.click(screen.getByRole("button", { name: "Arcane" }));
    expect(screen.getByRole("button", { name: "Black Hole" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Arcane Portal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Healing Ring" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Coin Burst" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Black Hole" }));
    expect(root).toHaveAttribute("data-effect", "black-hole");
    expect(root).toHaveAttribute("data-category", "arcane");

    // Filter Arcade (3 effects)
    fireEvent.click(screen.getByRole("button", { name: "Arcade" }));
    expect(screen.getByRole("button", { name: "Coin Burst" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confetti Pop" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Glitch Wipe" })).toBeInTheDocument();

    // Flip X toggle propagates to export meta and atlas
    fireEvent.click(screen.getByRole("button", { name: "Flip X" }));
    expect(root).toHaveAttribute("data-flip-x", "true");

    fireEvent.click(screen.getByRole("button", { name: "PNG Grid" }));
    expect(onExport).toHaveBeenCalledTimes(1);
    expect(onExport.mock.calls[0][2]).toMatchObject({
      effect: "black-hole",
      format: "grid",
      flipX: true,
    });

    fireEvent.click(screen.getByRole("button", { name: "Aseprite JSON" }));
    expect(onExportAtlas).toHaveBeenCalledTimes(1);
    const [atlas, json] = onExportAtlas.mock.calls[0];
    expect(atlas.meta).toMatchObject({
      app: "nibble-ui",
      format: "RGBA8888",
      effect: "black-hole",
      seed: 2026,
      flipX: true,
      columns: 4,
      rows: 3,
    });
    expect(JSON.parse(json).meta.effect).toBe("black-hole");
  });

  it("renders full Vietnamese labels for categories, Flip X, and new effects", () => {
    render(<PixelVfxStudio locale="vi" autoPlay={false} />);
    expect(screen.getByRole("button", { name: "Tất cả (16)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nguyên tố" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chiến đấu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Huyền bí" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lật X" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hố đen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sét đánh" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pháo giấy" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aseprite JSON" })).toBeInTheDocument();
  });
});
