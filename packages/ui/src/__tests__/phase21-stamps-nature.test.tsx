import { describe, expect, it } from "vitest";
import {
  NATURE_STAMP_CATALOG,
  NATURE_STAMP_RENDERERS,
  renderNatureStampStandalone,
  type NatureStampBufLike,
  type NatureStampCategory,
  type NatureStampId,
  type NatureStampLightLike,
} from "../lib/pixel-stamps-nature";

const EXPECTED_IDS: readonly NatureStampId[] = [
  // Mountains (7)
  "fuji-volcano",
  "karst-spire",
  "canyon-mesa",
  "alpine-ridge",
  "misty-pine-range",
  "floating-sky-cliff",
  "volcanic-crater",
  // Paths (9)
  "winding-dirt-road",
  "cobblestone-lane",
  "stepping-stones",
  "wooden-boardwalk",
  "shrine-torii-steps",
  "winding-stream",
  "canal-lantern-bank",
  "stone-stairway",
  "sakura-petal-path",
];

function countPixels(data: Uint8ClampedArray): {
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

describe("NATURE_STAMP_CATALOG & standalone renderer", () => {
  it("contains all 16 unique stamps across mountains (7) and paths (9)", () => {
    expect(NATURE_STAMP_CATALOG).toHaveLength(16);

    const ids = NATURE_STAMP_CATALOG.map((item) => item.id);
    expect(new Set(ids).size).toBe(16);
    expect(ids).toEqual(EXPECTED_IDS);

    const categoryCounts: Record<NatureStampCategory, number> = {
      mountains: 0,
      paths: 0,
    };

    for (const meta of NATURE_STAMP_CATALOG) {
      categoryCounts[meta.category]++;
      expect(meta.name.en.trim().length).toBeGreaterThan(0);
      expect(meta.name.vi.trim().length).toBeGreaterThan(0);
      expect(meta.defaultScale).toBeGreaterThan(0);
      expect(["sky", "midground", "foreground"]).toContain(meta.defaultLayer);
      expect(typeof NATURE_STAMP_RENDERERS[meta.id]).toBe("function");
    }

    expect(categoryCounts).toEqual({
      mountains: 7,
      paths: 9,
    });
  });

  it("marks night-glowing stamps explicitly", () => {
    const glowingIds = NATURE_STAMP_CATALOG.filter((m) => m.emitsLightAtNight).map(
      (m) => m.id,
    );
    expect(glowingIds.sort()).toEqual(
      ["canal-lantern-bank", "shrine-torii-steps", "volcanic-crater"].sort(),
    );
  });

  it.each([32, 64] as const)(
    "renders all 16 stamps onto transparent %dx%d RGBA buffers with crisp visible pixels",
    (resolution) => {
      const expectedLength = resolution * resolution * 4;
      for (const meta of NATURE_STAMP_CATALOG) {
        const res = renderNatureStampStandalone(meta.id, resolution, 11, 0.35);
        expect(res.width).toBe(resolution);
        expect(res.height).toBe(resolution);
        expect(res.data.length).toBe(expectedLength);

        const stats = countPixels(res.data);
        expect(
          stats.visible,
          `${meta.id} at ${resolution}px should have visible artwork pixels`,
        ).toBeGreaterThan(resolution === 32 ? 80 : 300);
        expect(
          stats.transparent,
          `${meta.id} at ${resolution}px should keep transparent background`,
        ).toBeGreaterThan(resolution === 32 ? 120 : 480);
      }
    },
  );

  it("shifts lighting between day (hour=11) and night (hour=22) for every stamp", () => {
    for (const meta of NATURE_STAMP_CATALOG) {
      const day = renderNatureStampStandalone(meta.id, 64, 11, 0);
      const night = renderNatureStampStandalone(meta.id, 64, 22, 0);
      expect(
        buffersDiffer(day.data, night.data),
        `${meta.id} should change appearance between day and night`,
      ).toBe(true);
    }
  });

  it("animates frames over time for dynamic nature, mountain, and stream stamps", () => {
    const animatedIds: readonly NatureStampId[] = [
      "fuji-volcano",
      "karst-spire",
      "canyon-mesa",
      "alpine-ridge",
      "misty-pine-range",
      "floating-sky-cliff",
      "volcanic-crater",
      "winding-dirt-road",
      "stepping-stones",
      "wooden-boardwalk",
      "shrine-torii-steps",
      "winding-stream",
      "canal-lantern-bank",
      "sakura-petal-path",
    ];
    for (const id of animatedIds) {
      const f0 = renderNatureStampStandalone(id, 64, 22, 0);
      const f1 = renderNatureStampStandalone(id, 64, 22, 1.35);
      expect(
        buffersDiffer(f0.data, f1.data),
        `${id} should animate between t=0 and t=1.35`,
      ).toBe(true);
    }
  });

  it("keeps duck-type compatibility with StampBuf/StampLight interfaces", () => {
    let calls = 0;
    const mockBuf: NatureStampBufLike = {
      size: 64,
      s: 1,
      data: new Uint8ClampedArray(64 * 64 * 4),
      set: () => {
        calls++;
      },
      blend: () => {
        calls++;
      },
      add: () => {
        calls++;
      },
      p: () => {
        calls++;
      },
      rect: () => {
        calls++;
      },
      circle: () => {
        calls++;
      },
      ellipse: () => {
        calls++;
      },
      glowHalo: () => {
        calls++;
      },
      puff: () => {
        calls++;
      },
    };
    const mockLight: NatureStampLightLike = {
      hour: 11,
      dayFactor: 1,
      warmFactor: 0,
      glow: 0,
      tint: [26, 38, 78],
      tintStrength: 0,
      sunDir: 0,
      shade: (c) => c,
      rim: (c) => c,
    };

    for (const meta of NATURE_STAMP_CATALOG) {
      const before = calls;
      NATURE_STAMP_RENDERERS[meta.id](mockBuf, mockLight, 0.5);
      expect(calls).toBeGreaterThan(before);
    }
  });
});
