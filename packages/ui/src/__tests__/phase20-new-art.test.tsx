import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NibbleProvider, PixelPainting, type PixelPaintingScene } from "../index";

afterEach(() => {
  vi.restoreAllMocks();
});

const NEW_SCENES: readonly {
  scene: PixelPaintingScene;
  plateNo: string;
  titleEn: string;
  titleVi: string;
  indexText: string;
}[] = [
  {
    scene: "hilltop-oak-cottage",
    plateNo: "NO. 21",
    titleEn: "Moonlit Oak Cottage",
    titleVi: "Nhà Nhỏ Dưới Cây Sồi",
    indexText: "21/26",
  },
  {
    scene: "lunar-bench-astronaut",
    plateNo: "NO. 22",
    titleEn: "Moonlit Bench",
    titleVi: "Ghế Đá Mặt Trăng",
    indexText: "22/26",
  },
  {
    scene: "saturn-over-cumulus",
    plateNo: "NO. 23",
    titleEn: "Saturn Over Cumulus",
    titleVi: "Sao Thổ Trên Biển Mây",
    indexText: "23/26",
  },
  {
    scene: "emerald-pond-cat",
    plateNo: "NO. 24",
    titleEn: "Emerald Pond Cat",
    titleVi: "Mèo Đen Trên Mặt Nước Ngọc",
    indexText: "24/26",
  },
  {
    scene: "tarot-sun-moon",
    plateNo: "NO. 25",
    titleEn: "Celestial Tarot",
    titleVi: "Nhật Nguyệt Tarot",
    indexText: "25/26",
  },
  {
    scene: "cathedral-stained-glass",
    plateNo: "NO. 26",
    titleEn: "Prism Rose Cathedral",
    titleVi: "Kính Màu Thánh Đường",
    indexText: "26/26",
  },
];

describe("Phase 20: six new 64-BIT PixelPainting scenes (NO. 21–26)", () => {
  it("renders all 26 scene buttons in the interactive switcher", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(
      <NibbleProvider>
        <PixelPainting scene="cathedral-stained-glass" bitDepth="64bit" animated={false} interactiveSwitcher />
      </NibbleProvider>,
    );
    const root = container.querySelector('[data-slot="pixel-painting"]');
    expect(root).toHaveAttribute("data-scene", "cathedral-stained-glass");
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(screen.getByText(/26\/26/)).toBeInTheDocument();

    for (const item of NEW_SCENES) {
      expect(screen.getByRole("button", { name: item.titleEn })).toBeInTheDocument();
    }
  });

  it.each(NEW_SCENES)(
    "renders $scene ($plateNo) in EN & VI with 64-BIT canvas size",
    ({ scene, plateNo, titleEn, titleVi, indexText }) => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

      const { container, unmount } = render(
        <NibbleProvider>
          <PixelPainting scene={scene} bitDepth="64bit" locale="en" animated={false} interactiveSwitcher />
        </NibbleProvider>,
      );

      const root = container.querySelector('[data-slot="pixel-painting"]');
      const canvas = root?.querySelector("canvas");
      expect(root).toHaveAttribute("data-scene", scene);
      expect(root).toHaveAttribute("data-bit-depth", "64bit");
      expect(canvas).toHaveAttribute("width", "480");
      expect(canvas).toHaveAttribute("height", "300");
      expect(screen.getByText(plateNo)).toBeInTheDocument();
      expect(screen.getAllByText(titleEn).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(new RegExp(indexText))).toBeInTheDocument();
      unmount();

      render(
        <NibbleProvider>
          <PixelPainting scene={scene} bitDepth="64bit" locale="vi" animated={false} interactiveSwitcher />
        </NibbleProvider>,
      );
      expect(screen.getAllByText(titleVi).length).toBeGreaterThanOrEqual(1);
    },
  );

  it.each(NEW_SCENES)(
    "draws non-blank 64-BIT ImageData for $scene with cached dynamic frame < 12ms",
    ({ scene }) => {
      let lastImg: { data: Uint8ClampedArray; width: number; height: number } | null = null;
      const mockCtx = {
        imageSmoothingEnabled: true,
        createImageData: (width: number, height: number) => ({
          data: new Uint8ClampedArray(width * height * 4),
          width,
          height,
        }),
        putImageData: (img: { data: Uint8ClampedArray; width: number; height: number }) => {
          lastImg = img;
        },
      } as unknown as CanvasRenderingContext2D;

      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(mockCtx);
      const rafCallbacks: FrameRequestCallback[] = [];
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      });
      vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

      const { unmount } = render(
        <NibbleProvider>
          <PixelPainting scene={scene} bitDepth="64bit" animated />
        </NibbleProvider>,
      );

      expect(lastImg).not.toBeNull();
      expect(lastImg!.width).toBe(480);
      expect(lastImg!.height).toBe(300);

      // Verify rendered pixels are non-blank RGBA
      let nonZeroPixels = 0;
      const data = lastImg!.data;
      for (let i = 0; i < data.length; i += 64) {
        if (data[i] !== 0 || data[i + 1] !== 0 || data[i + 2] !== 0) {
          nonZeroPixels++;
        }
      }
      expect(nonZeroPixels).toBeGreaterThan(200);

      // Measure cached animated frame cost (static base is already cached from mount!)
      const nextFrame = rafCallbacks.pop();
      if (nextFrame) {
        const t0 = performance.now();
        nextFrame(performance.now() + 25);
        const dt = performance.now() - t0;
        expect(dt).toBeLessThan(12);
      }

      unmount();
    },
  );
});
