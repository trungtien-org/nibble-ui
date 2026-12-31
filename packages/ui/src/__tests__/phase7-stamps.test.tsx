import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  drawPixelStamp,
  getPixelStampMeta,
  PIXEL_STAMP_CATALOG,
  PIXEL_STAMP_CATEGORIES,
  renderPixelStampRgba,
  type PixelStampId,
} from "../lib/pixel-stamps";
import {
  exportStampPng,
  PixelStamp,
  PixelStampGallery,
} from "../blocks/pixel-stamp";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-stamp.tsx");

function parseRegistryPragma(source: string): Record<string, string> | null {
  const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
  if (!match) return null;
  const attrs: Record<string, string> = {};
  const attrRegex = /(\w+)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = attrRegex.exec(match[1])) !== null) {
    attrs[m[1]] = m[2].trim();
  }
  return attrs;
}

function countOpaqueAndTransparent(data: Uint8ClampedArray): {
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

describe("PIXEL_STAMP_CATALOG & procedural engine", () => {
  it("declares a valid @registry block pragma with no cross-component imports or any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe("pixel-stamp");
    expect(pragma?.type).toBe("block");
    expect(pragma?.title).toBe("Pixel Stamp & Asset Library");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it("contains exactly 72 unique stamps across all 10 categories", () => {
    expect(PIXEL_STAMP_CATALOG).toHaveLength(72);
    expect(PIXEL_STAMP_CATEGORIES).toHaveLength(10);

    const ids = new Set(PIXEL_STAMP_CATALOG.map((item) => item.id));
    expect(ids.size).toBe(72);

    const counts: Record<string, number> = {};
    for (const item of PIXEL_STAMP_CATALOG) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
      expect(item.name.en.trim().length).toBeGreaterThan(0);
      expect(item.name.vi.trim().length).toBeGreaterThan(0);
      expect(item.defaultScale).toBeGreaterThan(0);
    }

    expect(counts).toEqual({
      mountains: 7,
      fish: 10,
      paths: 9,
      celestial: 7,
      trees: 6,
      flowers: 6,
      buildings: 14,
      terrain: 5,
      critters: 6,
      atmosphere: 2,
    });
  });

  it.each([32, 64] as const)(
    "renders all 72 stamps cleanly onto transparent %dx%d RGBA buffers",
    (resolution) => {
      const total = resolution * resolution;
      for (const meta of PIXEL_STAMP_CATALOG) {
        const res = renderPixelStampRgba({
          id: meta.id,
          resolution,
          hour: 11,
          time: 0.4,
        });
        expect(res.width).toBe(resolution);
        expect(res.height).toBe(resolution);
        expect(res.data.length).toBe(total * 4);

        const stats = countOpaqueAndTransparent(res.data);
        expect(stats.visible, `${meta.id} at ${resolution}px has visible pixels`).toBeGreaterThan(15);
        expect(stats.transparent, `${meta.id} at ${resolution}px preserves transparency`).toBeGreaterThan(15);
      }
    },
  );

  it("shifts lighting between noon (11h) and night (22h) and activates night emissions", () => {
    const glowStamps: PixelStampId[] = [
      "alpine-cabin",
      "sakura-pagoda",
      "stone-lantern",
      "glow-mushrooms",
      "coastal-lighthouse",
      "dock-rowboat",
      "firefly-cluster",
      "campfire",
    ];
    for (const id of glowStamps) {
      expect(getPixelStampMeta(id).emitsLightAtNight).toBe(true);
      const day = renderPixelStampRgba({ id, resolution: 64, hour: 11, time: 0 });
      const night = renderPixelStampRgba({ id, resolution: 64, hour: 22, time: 0 });
      expect(buffersDiffer(day.data, night.data), `${id} should change from day to night`).toBe(true);
    }

    // Also verify golden hour sunset shading changes foliage stamps
    const treeDay = renderPixelStampRgba({ id: "sakura-tree", resolution: 64, hour: 12, time: 0 });
    const treeSunset = renderPixelStampRgba({ id: "sakura-tree", resolution: 64, hour: 17.6, time: 0 });
    expect(buffersDiffer(treeDay.data, treeSunset.data)).toBe(true);
  });

  it("animates frames over time for dynamic stamps", () => {
    const animatedIds: PixelStampId[] = [
      "radiant-sun",
      "waterfall-rock",
      "campfire",
      "butterfly-duo",
      "bird-flock",
      "sakura-tree",
      "pond-duck",
      "coastal-lighthouse",
    ];
    for (const id of animatedIds) {
      const f0 = renderPixelStampRgba({ id, resolution: 64, hour: 21, time: 0 });
      const f1 = renderPixelStampRgba({ id, resolution: 64, hour: 21, time: 1.4 });
      expect(buffersDiffer(f0.data, f1.data), `${id} should animate between t=0 and t=1.4`).toBe(true);
    }
  });
});

describe("PixelStamp & PixelStampGallery React components", () => {
  it("renders safely in jsdom and exposes semantic data attributes", () => {
    const { container } = render(
      <PixelStamp stamp="sakura-pagoda" resolution={64} size={96} hour={22} locale="vi" />,
    );
    const root = container.querySelector('[data-slot="pixel-stamp"]');
    expect(root).toHaveAttribute("data-stamp", "sakura-pagoda");
    expect(root).toHaveAttribute("data-category", "buildings");
    expect(root).toHaveAttribute("data-resolution", "64");
    expect(root).toHaveAttribute("data-emits-light", "true");
    expect(root).toHaveAttribute("aria-label", "Tháp chùa cổ");

    const canvas = container.querySelector("canvas");
    expect(canvas).toHaveAttribute("width", "64");
    expect(canvas).toHaveAttribute("height", "64");
    expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
  });

  it("draws via 2D context and cancels requestAnimationFrame on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(42);
    const fillRect = vi.fn();
    const mockCtx = {
      imageSmoothingEnabled: true,
      fillStyle: "",
      fillRect,
      clearRect: vi.fn(),
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { unmount } = render(
        <PixelStamp stamp="campfire" resolution={32} size={64} hour={22} animated />,
      );
      expect(rafSpy).toHaveBeenCalled();
      expect(fillRect).toHaveBeenCalled();

      // Also test direct drawPixelStamp fallback path with flipX
      drawPixelStamp({
        id: "pond-duck",
        ctx: mockCtx as unknown as CanvasRenderingContext2D,
        x: 32,
        y: 64,
        size: 64,
        resolution: 32,
        hour: 11,
        time: 0.5,
        flipX: true,
      });

      unmount();
      expect(cancelSpy).toHaveBeenCalledWith(42);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      cancelSpy.mockRestore();
      rafSpy.mockRestore();
    }
  });

  it("supports gallery category filtering, 32/64px toggle, lighting presets, flip, and Vietnamese labels", () => {
    const onSelectStamp = vi.fn();
    const { container } = render(
      <PixelStampGallery locale="vi" defaultResolution={64} onSelectStamp={onSelectStamp} animated={false} />,
    );

    expect(screen.getByText("Kho Mảnh Pixel Nghệ Thuật")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="pixel-stamp"]').length).toBe(73); // 72 grid + 1 inspector

    // Filter to buildings (6 legacy + 8 cut-out props)
    fireEvent.click(screen.getByRole("tab", { name: /Kiến trúc/ }));
    expect(container.querySelectorAll('[data-slot="pixel-stamp"]').length).toBe(15); // 14 grid + 1 inspector

    // Select Lighthouse
    fireEvent.click(screen.getByRole("button", { name: "Ngọn hải đăng" }));
    expect(onSelectStamp).toHaveBeenCalledWith(
      expect.objectContaining({ id: "coastal-lighthouse" }),
    );
    expect(screen.getByText("Phát sáng đêm")).toBeInTheDocument();

    // Switch resolution to 32PX
    fireEvent.click(screen.getByRole("button", { name: "32PX" }));
    expect(container.querySelector('[data-slot="pixel-stamp-gallery"]')).toHaveAttribute(
      "data-resolution",
      "32",
    );

    // Night preset updates hour display to 22:00
    fireEvent.click(screen.getByRole("button", { name: "Đêm" }));
    expect(screen.getByText("22:00")).toBeInTheDocument();

    // Flip toggle
    const flipBtn = screen.getByRole("button", { name: "Lật ngang" });
    fireEvent.click(flipBtn);
    expect(flipBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/flipX/)).toBeInTheDocument();
  });

  it("handles exportStampPng safely in jsdom and returns data URL when canvas supports it", () => {
    expect(exportStampPng("radiant-sun")).toBeNull();

    const mockCtx = {
      imageSmoothingEnabled: true,
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      createImageData: vi.fn((w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
      })),
      putImageData: vi.fn(),
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.toDataURL = vi.fn(
      () => "data:image/png;base64,FAKE",
    );

    try {
      expect(exportStampPng("radiant-sun", { resolution: 64, size: 128, hour: 12 })).toBe(
        "data:image/png;base64,FAKE",
      );
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      HTMLCanvasElement.prototype.toDataURL = origToDataURL;
    }
  });
});
