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
];

const NEW_SCENES: readonly {
  scene: PixelPaintingScene;
  plateNo: string;
  titleEn: string;
  titleVi: string;
}[] = [
  {
    scene: "monochrome-rain-bridge",
    plateNo: "NO. 10",
    titleEn: "Long Way Home",
    titleVi: "Đường Dài Về Nhà",
  },
  {
    scene: "sunlit-elf-glade",
    plateNo: "NO. 11",
    titleEn: "Sunlit Forest Glade",
    titleVi: "Khu Rừng Nắng Xiên",
  },
  {
    scene: "courtyard-sky-well",
    plateNo: "NO. 12",
    titleEn: "Spring Sky Well",
    titleVi: "Giếng Trời Hoa Đào",
  },
  {
    scene: "golden-blade-sanctum",
    plateNo: "NO. 13",
    titleEn: "Golden Blade Sanctum",
    titleVi: "Thánh Kiếm Ánh Kim",
  },
  {
    scene: "moebius-isometric-isle",
    plateNo: "NO. 14",
    titleEn: "Moebius Lighthouse Isle",
    titleVi: "Đảo Hải Đăng Moebius",
  },
];

const BIT_DEPTHS = [
  ["8bit", 144, 90],
  ["16bit", 224, 140],
  ["32bit", 320, 200],
  ["64bit", 480, 300],
] as const;

describe("Phase 17 — PixelPainting (14 scenes, 5 new gallery pieces)", () => {
  it("keeps clean @registry metadata, no external icon deps, and no explicit any", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const match = source.match(/\/\*\*[\s\S]*?@registry([\s\S]*?)\*\//);
    expect(match).not.toBeNull();
    const pragmaText = match?.[1] ?? "";
    expect(pragmaText).toContain("long way home");
    expect(pragmaText).toContain("sunlit forest glade");
    expect(pragmaText).toContain("spring sky well");
    expect(pragmaText).toContain("golden blade sanctum");
    expect(pragmaText).toContain("moebius lighthouse isle");
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
    expect(source).not.toContain("Math.random()");
  });

  it("switches across all 14 paintings in English interactive switcher and updates counter", () => {
    const onSceneChange = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelPainting animated={false} interactiveSwitcher onSceneChange={onSceneChange} />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-painting"]');
    expect(root).toHaveAttribute("data-scene", "solar-cosmos");
    expect(screen.getByText("1/26 · Resolution")).toBeInTheDocument();

    for (const item of NEW_SCENES) {
      const btn = screen.getByRole("button", { name: item.titleEn });
      fireEvent.click(btn);
      expect(root).toHaveAttribute("data-scene", item.scene);
      expect(btn).toHaveAttribute("aria-pressed", "true");
      expect(onSceneChange).toHaveBeenCalledWith(item.scene);
      expect(screen.getByText(item.plateNo)).toBeInTheDocument();
    }

    expect(screen.getByText("14/26 · Resolution")).toBeInTheDocument();
  });

  it("displays Vietnamese titles and counter for all 5 new paintings", () => {
    render(
      <NibbleProvider>
        <PixelPainting
          defaultScene="monochrome-rain-bridge"
          locale="vi"
          animated={false}
          interactiveSwitcher
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("10/26 · Độ phân giải")).toBeInTheDocument();
    for (const item of NEW_SCENES) {
      expect(screen.getByRole("button", { name: item.titleVi })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: "Đảo Hải Đăng Moebius" }));
    expect(screen.getByText("14/26 · Độ phân giải")).toBeInTheDocument();
    expect(screen.getByText("NO. 14")).toBeInTheDocument();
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
});
