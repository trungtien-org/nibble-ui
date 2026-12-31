import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AQUATIC_STAMP_CATALOG,
  AQUATIC_STAMP_RENDERERS,
  renderAquaticStampStandalone,
  type AquaticStampBufLike,
  type AquaticStampId,
  type AquaticStampLightLike,
} from "../lib/pixel-stamps-aquatic";

const LIB_PATH = path.resolve(__dirname, "../lib/pixel-stamps-aquatic.ts");

const EXPECTED_IDS: readonly AquaticStampId[] = [
  "koi-kohaku",
  "koi-gold",
  "koi-calico",
  "betta-crimson",
  "goldfish-ryukin",
  "neon-tetra-school",
  "clownfish-reef",
  "moon-jellyfish",
  "pond-turtle",
  "lily-pad-cluster",
  "riviera-villa",
  "cyclades-dome",
  "oak-hill-cottage",
  "ramen-stall",
  "sailboat-white",
  "lunar-streetlamp",
  "stained-glass-arch",
  "wisteria-trellis",
  "ringed-saturn",
  "emerald-black-cat",
];

function countAlpha(data: Uint8ClampedArray): {
  visible: number;
  transparent: number;
} {
  let visible = 0;
  let transparent = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 0) visible++;
    else transparent++;
  }
  return { visible, transparent };
}

function buffersDiffer(a: Uint8ClampedArray, b: Uint8ClampedArray): boolean {
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return true;
  }
  return false;
}

describe("pixel-stamps-aquatic library (v0.21)", () => {
  it("contains zero explicit any types and zero top-level DOM dependencies", () => {
    const source = fs.readFileSync(LIB_PATH, "utf8");
    expect(source).not.toMatch(/:\s*any\b/);
    expect(source).not.toMatch(/\bas\s+any\b/);
    expect(source).not.toMatch(/\bdocument\./);
    expect(source).not.toMatch(/\bwindow\./);
  });

  it("exports exactly 20 unique stamps with bilingual EN/VI metadata and expected categories", () => {
    expect(AQUATIC_STAMP_CATALOG).toHaveLength(20);
    const ids = AQUATIC_STAMP_CATALOG.map((m) => m.id);
    expect(new Set(ids).size).toBe(20);
    expect(ids).toEqual(EXPECTED_IDS);

    const categoryCounts: Record<string, number> = {};
    for (const meta of AQUATIC_STAMP_CATALOG) {
      categoryCounts[meta.category] = (categoryCounts[meta.category] ?? 0) + 1;
      expect(meta.name.en.trim().length).toBeGreaterThan(0);
      expect(meta.name.vi.trim().length).toBeGreaterThan(0);
      expect(meta.defaultScale).toBeGreaterThan(0);
      expect(["sky", "midground", "foreground"]).toContain(meta.defaultLayer);
      expect(typeof AQUATIC_STAMP_RENDERERS[meta.id]).toBe("function");
    }

    expect(categoryCounts).toEqual({
      fish: 10,
      buildings: 8,
      celestial: 1,
      critters: 1,
    });
  });

  it("marks expected glowing stamps with emitsLightAtNight: true", () => {
    const glowingIds = AQUATIC_STAMP_CATALOG.filter((m) => m.emitsLightAtNight).map(
      (m) => m.id,
    );
    expect(glowingIds).toEqual([
      "neon-tetra-school",
      "moon-jellyfish",
      "riviera-villa",
      "cyclades-dome",
      "oak-hill-cottage",
      "ramen-stall",
      "lunar-streetlamp",
      "stained-glass-arch",
      "ringed-saturn",
      "emerald-black-cat",
    ]);
  });

  it.each([32, 64] as const)(
    "renders all 20 stamps at %dx%d with visible pixels and transparent background",
    (resolution) => {
      const total = resolution * resolution;
      for (const meta of AQUATIC_STAMP_CATALOG) {
        const out = renderAquaticStampStandalone(meta.id, resolution, 11, 0);
        expect(out.width).toBe(resolution);
        expect(out.height).toBe(resolution);
        expect(out.data.length).toBe(total * 4);

        const { visible, transparent } = countAlpha(out.data);
        expect(visible, `${meta.id} @ ${resolution}px should have visible pixels`).toBeGreaterThan(
          total * 0.08,
        );
        expect(
          transparent,
          `${meta.id} @ ${resolution}px should retain transparent background`,
        ).toBeGreaterThan(total * 0.15);

        // Verify at least corner pixels remain transparent (0 alpha)
        const topLeftAlpha = out.data[3];
        const bottomRightAlpha = out.data[(total - 1) * 4 + 3];
        expect(topLeftAlpha, `${meta.id} top-left corner should be transparent`).toBe(0);
        expect(bottomRightAlpha, `${meta.id} bottom-right corner should be transparent`).toBe(0);
      }
    },
  );

  it("updates rendered output across diurnal hours (hour 11 vs hour 22)", () => {
    for (const meta of AQUATIC_STAMP_CATALOG) {
      const day = renderAquaticStampStandalone(meta.id, 64, 11, 0.2);
      const night = renderAquaticStampStandalone(meta.id, 64, 22, 0.2);
      expect(
        buffersDiffer(day.data, night.data),
        `${meta.id} should change between day and night lighting`,
      ).toBe(true);
    }
  });

  it("animates smoothly across time (time 0 vs time 1.1) for all 20 stamps", () => {
    for (const meta of AQUATIC_STAMP_CATALOG) {
      const frameA = renderAquaticStampStandalone(meta.id, 64, 22, 0);
      const frameB = renderAquaticStampStandalone(meta.id, 64, 22, 1.1);
      expect(
        buffersDiffer(frameA.data, frameB.data),
        `${meta.id} should animate across time`,
      ).toBe(true);
    }
  });

  it("renders cleanly via duck-typed StampBuf & StampLight contract", () => {
    let calls = 0;
    const noop = () => {
      calls++;
    };
    const mockBuf: AquaticStampBufLike = {
      size: 64,
      s: 1,
      data: new Uint8ClampedArray(64 * 64 * 4),
      set: noop,
      blend: noop,
      add: noop,
      p: noop,
      rect: noop,
      circle: noop,
      ellipse: noop,
      glowHalo: noop,
      puff: noop,
      line: noop,
      sparkle: noop,
    };
    const mockLight: AquaticStampLightLike = {
      hour: 22,
      dayFactor: 0,
      warmFactor: 0,
      glow: 1,
      tint: [26, 38, 78],
      tintStrength: 0.48,
      sunDir: -0.45,
      shade: (c) => c,
      rim: (c) => c,
    };

    for (const meta of AQUATIC_STAMP_CATALOG) {
      AQUATIC_STAMP_RENDERERS[meta.id](mockBuf, mockLight, 0.5);
    }
    expect(calls).toBeGreaterThan(200);
  });
});
