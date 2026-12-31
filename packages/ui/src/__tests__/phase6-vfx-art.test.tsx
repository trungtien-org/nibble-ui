import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PixelIsometricWeather,
  PixelPainting,
  PixelVfxCanvas,
  PixelVfxStudio,
  renderPixelVfxFrame,
} from "../blocks";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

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

describe("Phase 6B self-contained block contracts", () => {
  it.each([
    ["pixel-vfx.tsx", "pixel-vfx-studio"],
    ["pixel-isometric.tsx", "pixel-isometric-weather"],
    ["pixel-paintings.tsx", "pixel-painting"],
  ] as const)(
    "%s defines a valid @registry block pragma with no cross-component imports or any types",
    (file, expectedName) => {
      const source = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(source);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(expectedName);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(source).not.toMatch(/from\s+["']\.\.\/components/);
      expect(source).not.toMatch(/from\s+["']\.\.\/icons/);
      expect(source).not.toContain("lucide-react");
      expect(source).not.toMatch(/:\s*any\b/);
    },
  );
});

describe("renderPixelVfxFrame (pure deterministic engine)", () => {
  it("produces identical RGBA buffers for the same seed and parameters", () => {
    const a = renderPixelVfxFrame({
      effect: "fusion-core",
      seed: 1337,
      frameIndex: 2,
      frameCount: 8,
      size: 24,
      palette: "plasma",
      wind: 0.2,
    });
    const b = renderPixelVfxFrame({
      effect: "fusion-core",
      seed: 1337,
      frameIndex: 2,
      frameCount: 8,
      size: 24,
      palette: "plasma",
      wind: 0.2,
    });
    expect(a.width).toBe(24);
    expect(a.height).toBe(24);
    expect(a.data.length).toBe(24 * 24 * 4);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    // Ensure non-empty pixels were actually drawn
    const opaquePixels = a.data.filter((_, idx) => idx % 4 === 3 && a.data[idx] > 0).length;
    expect(opaquePixels).toBeGreaterThan(20);
  });

  it("produces distinct output across all 6 effects and responds to seed changes", () => {
    const effects = ["smoke", "fire", "sparks", "magic", "water-splash", "fusion-core"] as const;
    const buffers = effects.map((effect) =>
      renderPixelVfxFrame({
        effect,
        seed: 2026,
        frameIndex: 3,
        frameCount: 8,
        size: 24,
        palette: "amber",
      }),
    );

    for (let i = 0; i < buffers.length; i++) {
      const opaque = buffers[i].data.filter((_, idx) => idx % 4 === 3 && buffers[i].data[idx] > 0).length;
      expect(opaque).toBeGreaterThan(5);
      for (let j = i + 1; j < buffers.length; j++) {
        expect(Buffer.from(buffers[i].data).equals(Buffer.from(buffers[j].data))).toBe(false);
      }
    }

    const smokeSeedA = renderPixelVfxFrame({
      effect: "smoke",
      seed: 11,
      frameIndex: 2,
      frameCount: 8,
      size: 24,
      palette: "ash",
    });
    const smokeSeedB = renderPixelVfxFrame({
      effect: "smoke",
      seed: 9999,
      frameIndex: 2,
      frameCount: 8,
      size: 24,
      palette: "ash",
    });
    expect(Buffer.from(smokeSeedA.data).equals(Buffer.from(smokeSeedB.data))).toBe(false);
  });

  it("renders PixelVfxCanvas with pixelated styling safely in jsdom", () => {
    const { container } = render(
      <PixelVfxCanvas effect="fusion-core" seed={42} frameIndex={0} frameCount={8} size={32} palette="plasma" />,
    );
    const canvas = container.querySelector("canvas");
    expect(canvas).not.toBeNull();
    expect(canvas).toHaveAttribute("width", "32");
    expect(canvas).toHaveAttribute("height", "32");
    expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
  });
});

describe("PixelVfxStudio", () => {
  it("switches effects, updates seed, toggles pipeline strip, and triggers export callback", () => {
    const onExport = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelVfxStudio autoPlay={false} defaultSeed={4096} onExport={onExport} />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-vfx-studio"]');
    expect(root).toHaveAttribute("data-effect", "fusion-core");
    expect(root).toHaveAttribute("data-seed", "4096");
    expect(container.querySelector('[data-slot="vfx-pipeline"]')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Smoke" }));
    expect(root).toHaveAttribute("data-effect", "smoke");
    expect(root).toHaveAttribute("data-palette", "ash");

    const seedInput = screen.getByLabelText("Seed");
    fireEvent.change(seedInput, { target: { value: "777" } });
    expect(root).toHaveAttribute("data-seed", "777");

    fireEvent.click(screen.getByRole("button", { name: "Random" }));
    expect(root?.getAttribute("data-seed")).not.toBe("777");

    fireEvent.click(screen.getByRole("button", { name: "Hide Nodes" }));
    expect(container.querySelector('[data-slot="vfx-pipeline"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Show Nodes" }));
    expect(container.querySelector('[data-slot="vfx-pipeline"]')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "PNG Strip" }));
    expect(onExport).toHaveBeenCalledTimes(1);
    expect(onExport.mock.calls[0][1]).toBe("strip");
    expect(onExport.mock.calls[0][2]).toMatchObject({ effect: "smoke", format: "strip" });

    fireEvent.click(screen.getByRole("button", { name: "PNG Grid" }));
    expect(onExport).toHaveBeenCalledTimes(2);
    expect(onExport.mock.calls[1][1]).toBe("grid");
  });

  it("supports Vietnamese locale copy", () => {
    render(<PixelVfxStudio locale="vi" autoPlay={false} />);
    expect(screen.getByText("Studio VFX Pixel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lõi Plasma" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Khói" })).toBeInTheDocument();
  });
});

describe("PixelIsometricWeather", () => {
  it("switches live between all 5 conditions and renders hourly & 5-day forecast", () => {
    const onConditionChange = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelIsometricWeather animated={false} onConditionChange={onConditionChange} />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-isometric-weather"]');
    expect(root).toHaveAttribute("data-condition", "sunny");
    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "320");
    expect(container.querySelector("canvas")).toHaveAttribute("height", "240");
    expect(screen.getByText("Hourly Temperature")).toBeInTheDocument();
    expect(screen.getByText("5-Day Forecast")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Night" }));
    expect(root).toHaveAttribute("data-condition", "night");
    expect(onConditionChange).toHaveBeenCalledWith("night");
    expect(screen.getByText("Starlit Night")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Rain" }));
    expect(root).toHaveAttribute("data-condition", "rain");
    expect(screen.getByText("Evening Shower")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Snow" }));
    expect(root).toHaveAttribute("data-condition", "snow");
    expect(screen.getByText("Crisp Snowfall")).toBeInTheDocument();
  });

  it("supports Vietnamese locale and cleans up animation frames on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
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
      const { unmount } = render(<PixelIsometricWeather locale="vi" animated />);
      expect(screen.getByText("Đảo Mây Xanh")).toBeInTheDocument();
      expect(screen.getByText("Dự báo 5 ngày")).toBeInTheDocument();
      expect(mockCtx.imageSmoothingEnabled).toBe(false);
      unmount();
      expect(cancelSpy).toHaveBeenCalled();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      cancelSpy.mockRestore();
    }
  });
});

describe("PixelPainting", () => {
  it("switches across all 9 paintings (including twin-horizon-sea) and bitDepth presets", () => {
    const onSceneChange = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelPainting animated={false} onSceneChange={onSceneChange} />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-painting"]');
    expect(root).toHaveAttribute("data-scene", "solar-cosmos");
    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(root).toHaveAttribute("data-framed", "true");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "320");
    expect(container.querySelector("canvas")).toHaveAttribute("height", "200");

    fireEvent.click(screen.getByRole("button", { name: "Lunar Phase" }));
    expect(root).toHaveAttribute("data-scene", "lunar-orbit");
    expect(onSceneChange).toHaveBeenCalledWith("lunar-orbit");
    expect(screen.getByText("NO. 02")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Saturn & Rings" }));
    expect(root).toHaveAttribute("data-scene", "saturn-rings");
    expect(onSceneChange).toHaveBeenCalledWith("saturn-rings");
    expect(screen.getByText("NO. 03")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "World Tree" }));
    expect(root).toHaveAttribute("data-scene", "world-tree-star");
    expect(onSceneChange).toHaveBeenCalledWith("world-tree-star");
    expect(screen.getByText("NO. 04")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sky Island" }));
    expect(root).toHaveAttribute("data-scene", "sky-island");
    expect(onSceneChange).toHaveBeenCalledWith("sky-island");
    expect(screen.getByText("NO. 05")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Eclipse Citadel" }));
    expect(root).toHaveAttribute("data-scene", "eclipse-citadel");
    expect(onSceneChange).toHaveBeenCalledWith("eclipse-citadel");
    expect(screen.getByText("NO. 06")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sunlit Ruins" }));
    expect(root).toHaveAttribute("data-scene", "sunlit-ruins");
    expect(onSceneChange).toHaveBeenCalledWith("sunlit-ruins");
    expect(screen.getByText("NO. 07")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Hex Wave Orb" }));
    expect(root).toHaveAttribute("data-scene", "hex-wave-orb");
    expect(screen.getByText("NO. 08")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sun & Moon Sea" }));
    expect(root).toHaveAttribute("data-scene", "twin-horizon-sea");
    expect(onSceneChange).toHaveBeenCalledWith("twin-horizon-sea");
    expect(screen.getByText("NO. 09")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "64bit" }));
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "480");
    expect(container.querySelector("canvas")).toHaveAttribute("height", "300");

    fireEvent.click(screen.getByRole("button", { name: "16bit" }));
    expect(root).toHaveAttribute("data-bit-depth", "16bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "224");

    fireEvent.click(screen.getByRole("button", { name: "8bit" }));
    expect(root).toHaveAttribute("data-bit-depth", "8bit");
    expect(container.querySelector("canvas")).toHaveAttribute("width", "144");
  });

  it.each([
    ["saturn-rings", "Sao Thổ & Vành Đai"],
    ["world-tree-star", "Cây Thế Giới"],
    ["sky-island", "Đảo Thiên Không"],
    ["eclipse-citadel", "Tháp Nhật Thực"],
    ["twin-horizon-sea", "Biển Nhật Nguyệt"],
  ] as const)(
    "renders %s at 64bit (480x300) with rich non-empty pixel output and Vietnamese label",
    (scene, expectedTitleVi) => {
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
        const { container } = render(
          <PixelPainting scene={scene} bitDepth="64bit" locale="vi" animated={false} />,
        );
        expect(container.querySelector('[data-slot="pixel-painting"]')).toHaveAttribute(
          "data-scene",
          scene,
        );
        expect(screen.getAllByText(expectedTitleVi).length).toBeGreaterThanOrEqual(1);
        expect(mockCtx.putImageData).toHaveBeenCalledTimes(1);
        const img = mockCtx.putImageData.mock.calls[0][0] as { data: Uint8ClampedArray };
        expect(img.data.length).toBe(480 * 300 * 4);
        let warmBright = 0;
        let darkShadow = 0;
        for (let i = 0; i < img.data.length; i += 16) {
          const lum = img.data[i] * 0.299 + img.data[i + 1] * 0.587 + img.data[i + 2] * 0.114;
          if (lum > 180) warmBright++;
          if (lum < 45) darkShadow++;
        }
        expect(warmBright + darkShadow).toBeGreaterThan(200);
        expect(warmBright).toBeGreaterThan(40);
      } finally {
        HTMLCanvasElement.prototype.getContext = origGetContext;
      }
    },
  );

  it("renders twin-horizon-sea at 64bit with distinct warm sunset left and cool moonlit right hemispheres", () => {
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
      const { container } = render(
        <PixelPainting scene="twin-horizon-sea" bitDepth="64bit" locale="vi" animated={false} />,
      );
      expect(container.querySelector('[data-slot="pixel-painting"]')).toHaveAttribute(
        "data-scene",
        "twin-horizon-sea",
      );
      expect(screen.getByText("NO. 09")).toBeInTheDocument();
      expect(screen.getByText("9/26 · Độ phân giải")).toBeInTheDocument();
      expect(mockCtx.putImageData).toHaveBeenCalledTimes(1);
      const { data } = mockCtx.putImageData.mock.calls[0][0] as { data: Uint8ClampedArray };
      const w = 480;
      const h = 300;
      let leftWarm = 0;
      let rightCool = 0;
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w * 0.4; x += 4) {
          const p = (y * w + x) * 4;
          if (data[p] > data[p + 2] + 35) leftWarm++;
        }
        for (let x = Math.floor(w * 0.6); x < w; x += 4) {
          const p = (y * w + x) * 4;
          if (data[p + 2] > data[p] + 20) rightCool++;
        }
      }
      expect(leftWarm).toBeGreaterThan(200);
      expect(rightCool).toBeGreaterThan(200);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });

  it("respects prefers-reduced-motion by skipping the animation loop", () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame");
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn(() => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;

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
      render(<PixelPainting scene="saturn-rings" bitDepth="32bit" animated />);
      expect(mockCtx.putImageData).toHaveBeenCalledTimes(1);
      expect(rafSpy).not.toHaveBeenCalled();
    } finally {
      window.matchMedia = origMatchMedia;
      HTMLCanvasElement.prototype.getContext = origGetContext;
      rafSpy.mockRestore();
    }
  });

  it("renders lunar-orbit pixels with distinct lit and earthshine shadow regions in Vietnamese locale", () => {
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
      const { container } = render(
        <PixelPainting scene="lunar-orbit" bitDepth="32bit" locale="vi" animated={false} />,
      );
      expect(container.querySelector('[data-slot="pixel-painting"]')).toHaveAttribute(
        "data-scene",
        "lunar-orbit",
      );
      expect(screen.getAllByText("Mặt Trăng Chuyển Pha").length).toBeGreaterThanOrEqual(1);
      expect(mockCtx.putImageData).toHaveBeenCalledTimes(1);
      const rendered = mockCtx.putImageData.mock.calls[0][0].data as Uint8ClampedArray;
      let brightPixels = 0;
      let earthshinePixels = 0;
      for (let i = 0; i < rendered.length; i += 4) {
        const lum = rendered[i] * 0.299 + rendered[i + 1] * 0.587 + rendered[i + 2] * 0.114;
        if (lum > 180) brightPixels++;
        if (rendered[i + 2] > rendered[i] + 10 && lum > 15 && lum < 75) earthshinePixels++;
      }
      expect(brightPixels).toBeGreaterThan(200);
      expect(earthshinePixels).toBeGreaterThan(200);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });

  it("supports frameless mode, Vietnamese locale, and cancels RAF on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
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
      const { container, unmount } = render(
        <PixelPainting scene="sunlit-ruins" framed={false} locale="vi" animated />,
      );
      expect(container.querySelector('[data-slot="pixel-painting"]')).toHaveAttribute(
        "data-framed",
        "false",
      );
      expect(screen.getAllByText("Phế Tích Đón Nắng").length).toBeGreaterThanOrEqual(1);
      expect(mockCtx.imageSmoothingEnabled).toBe(false);
      unmount();
      expect(cancelSpy).toHaveBeenCalled();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      cancelSpy.mockRestore();
    }
  });
});
