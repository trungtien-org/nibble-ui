import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PixelPainting, type PixelPaintingScene } from "../blocks/pixel-paintings";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-paintings.tsx");

const ALL_SCENES: readonly PixelPaintingScene[] = [
  "solar-cosmos",
  "lunar-orbit",
  "saturn-rings",
  "world-tree-star",
  "sky-island",
  "eclipse-citadel",
  "sunlit-ruins",
  "hex-wave-orb",
  "twin-horizon-sea",
  "monochrome-rain-bridge",
  "sunlit-elf-glade",
  "courtyard-sky-well",
  "golden-blade-sanctum",
  "moebius-isometric-isle",
  "wisteria-courtyard",
  "crimson-eaves-sunset",
  "ancient-sky-ruins",
  "crescent-cloud-sea",
  "moebius-canyon-orrery",
  "rainy-neon-ramen",
];

const CACHED_SCENES: readonly PixelPaintingScene[] = [
  "monochrome-rain-bridge",
  "sunlit-elf-glade",
  "courtyard-sky-well",
  "golden-blade-sanctum",
  "moebius-isometric-isle",
  "wisteria-courtyard",
  "crimson-eaves-sunset",
  "ancient-sky-ruins",
  "crescent-cloud-sea",
  "moebius-canyon-orrery",
  "rainy-neon-ramen",
];

const NEW_SCENES: readonly {
  scene: PixelPaintingScene;
  plateNo: string;
  titleEn: string;
  titleVi: string;
}[] = [
  {
    scene: "wisteria-courtyard",
    plateNo: "NO. 15",
    titleEn: "Wisteria Courtyard",
    titleVi: "Hành Lang Tử Đằng",
  },
  {
    scene: "crimson-eaves-sunset",
    plateNo: "NO. 16",
    titleEn: "Crimson Maple Eaves",
    titleVi: "Mái Cổ Lá Đỏ Hoàng Hôn",
  },
  {
    scene: "ancient-sky-ruins",
    plateNo: "NO. 17",
    titleEn: "Sunlit Sky Ruins",
    titleVi: "Cột Đá Cổ Đón Nắng",
  },
  {
    scene: "crescent-cloud-sea",
    plateNo: "NO. 18",
    titleEn: "Crescent Starlit Sky",
    titleVi: "Trăng Khuyết Biển Mây",
  },
  {
    scene: "moebius-canyon-orrery",
    plateNo: "NO. 19",
    titleEn: "Moebius Canyon Orrery",
    titleVi: "Đài Thiên Văn Hẻm Núi",
  },
  {
    scene: "rainy-neon-ramen",
    plateNo: "NO. 20",
    titleEn: "Midnight Ramen Alley",
    titleVi: "Hẻm Mì Đêm Mưa",
  },
];

const BIT_DEPTHS = [
  ["8bit", 144, 90],
  ["16bit", 224, 140],
  ["32bit", 320, 200],
  ["64bit", 480, 300],
] as const;

describe("Phase 18 — PixelPainting (20 scenes, 2-layer 60fps cache, targetFps 48)", () => {
  it("documents all 20 scenes in @registry, uses bounded static cache and targetFps 48", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
    expect(match).not.toBeNull();
    const pragmaText = match?.[1] ?? "";
    expect(pragmaText).toContain("wisteria courtyard");
    expect(pragmaText).toContain("crimson maple eaves");
    expect(pragmaText).toContain("sunlit sky ruins");
    expect(pragmaText).toContain("crescent starlit sky");
    expect(pragmaText).toContain("moebius canyon orrery");
    expect(pragmaText).toContain("midnight ramen alley");
    expect(source).toContain("MAX_BASE_CACHE = 24");
    expect(source).toContain("targetFps: 48");
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
    expect(source).not.toContain("Math.random()");
  });

  it("switches across all 20 paintings in English interactive switcher and updates counter", () => {
    const onSceneChange = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelPainting animated={false} interactiveSwitcher onSceneChange={onSceneChange} />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-painting"]');
    expect(root).toHaveAttribute("data-scene", "solar-cosmos");
    expect(screen.getByText("1/20 · Resolution")).toBeInTheDocument();

    for (const item of NEW_SCENES) {
      const btn = screen.getByRole("button", { name: item.titleEn });
      fireEvent.click(btn);
      expect(root).toHaveAttribute("data-scene", item.scene);
      expect(btn).toHaveAttribute("aria-pressed", "true");
      expect(onSceneChange).toHaveBeenCalledWith(item.scene);
      expect(screen.getByText(item.plateNo)).toBeInTheDocument();
    }

    expect(screen.getByText("20/20 · Resolution")).toBeInTheDocument();
  });

  it("displays Vietnamese titles and 15/20 → 20/20 counter for all 6 new paintings", () => {
    render(
      <NibbleProvider>
        <PixelPainting
          defaultScene="wisteria-courtyard"
          locale="vi"
          animated={false}
          interactiveSwitcher
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("15/20 · Độ phân giải")).toBeInTheDocument();
    for (const item of NEW_SCENES) {
      expect(screen.getByRole("button", { name: item.titleVi })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: "Hẻm Mì Đêm Mưa" }));
    expect(screen.getByText("20/20 · Độ phân giải")).toBeInTheDocument();
    expect(screen.getByText("NO. 20")).toBeInTheDocument();
  });

  it.each(NEW_SCENES)(
    "renders $scene safely in jsdom (no 2D context) across all 4 bit depths",
    ({ scene }) => {
      for (const [depth, w, h] of BIT_DEPTHS) {
        const { container, unmount } = render(
          <PixelPainting scene={scene} bitDepth={depth} animated={false} />,
        );
        const root = container.querySelector('[data-slot="pixel-painting"]');
        expect(root).toHaveAttribute("data-scene", scene);
        expect(root).toHaveAttribute("data-bit-depth", depth);
        const canvas = container.querySelector("canvas");
        expect(canvas).not.toBeNull();
        expect(canvas).toHaveAttribute("width", String(w));
        expect(canvas).toHaveAttribute("height", String(h));
        expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
        unmount();
      }
    },
  );

  it.each(ALL_SCENES)(
    "rasterizes non-empty high-contrast pixel output for %s at 64bit (480x300)",
    (scene) => {
      const mockCtx = {
        imageSmoothingEnabled: true,
        createImageData: vi.fn((w: number, h: number) => ({
          data: new Uint8ClampedArray(w * h * 4),
        })),
        putImageData: vi.fn(),
      };
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = vi.fn(
        () => mockCtx,
      ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

      try {
        const { unmount } = render(
          <PixelPainting scene={scene} bitDepth="64bit" animated={false} />,
        );
        expect(mockCtx.putImageData).toHaveBeenCalledTimes(1);
        const img = mockCtx.putImageData.mock.calls[0][0] as { data: Uint8ClampedArray };
        expect(img.data.length).toBe(480 * 300 * 4);

        let bright = 0;
        let dark = 0;
        let opaque = 0;
        for (let i = 0; i < img.data.length; i += 16) {
          if (img.data[i + 3] === 255) opaque++;
          const lum = img.data[i] * 0.299 + img.data[i + 1] * 0.587 + img.data[i + 2] * 0.114;
          if (lum > 180) bright++;
          if (lum < 45) dark++;
        }
        expect(opaque).toBeGreaterThan(30000);
        expect(bright + dark).toBeGreaterThan(200);
        unmount();
      } finally {
        HTMLCanvasElement.prototype.getContext = origGetContext;
      }
    },
  );

  it("reuses ImageData buffer and achieves < 12ms avg cached dynamic frame on NO. 10-20 at 64bit", () => {
    let rafCallback: FrameRequestCallback | null = null;
    const origRaf = window.requestAnimationFrame;
    const origCancel = window.cancelAnimationFrame;
    const origGetContext = HTMLCanvasElement.prototype.getContext;

    window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      rafCallback = cb;
      return 1;
    });
    window.cancelAnimationFrame = vi.fn();

    const mockCtx = {
      imageSmoothingEnabled: true,
      createImageData: vi.fn((w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
      })),
      putImageData: vi.fn(),
    };
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      for (const scene of CACHED_SCENES) {
        mockCtx.createImageData.mockClear();
        mockCtx.putImageData.mockClear();
        rafCallback = null;

        const { unmount } = render(
          <PixelPainting scene={scene} bitDepth="64bit" animated />,
        );
        expect(mockCtx.createImageData).toHaveBeenCalledTimes(1);
        expect(rafCallback).not.toBeNull();

        const times: number[] = [];
        for (let i = 1; i <= 5; i++) {
          const t0 = performance.now();
          (rafCallback as FrameRequestCallback | null)?.(i * 100);
          times.push(performance.now() - t0);
        }
        // ImageData buffer reused across all animated frames
        expect(mockCtx.createImageData).toHaveBeenCalledTimes(1);
        expect(mockCtx.putImageData).toHaveBeenCalledTimes(6);

        const avg = times.reduce((a, b) => a + b, 0) / times.length;
        expect(avg, `${scene} avg dynamic frame time ${avg.toFixed(2)}ms`).toBeLessThan(12);
        unmount();
      }
    } finally {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCancel;
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });
});
