import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PixelPondTerrarium,
  PixelPondTerrariumCanvas,
} from "../blocks/pixel-terrarium";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-terrarium.tsx");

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

function createMockCanvasContext() {
  return {
    imageSmoothingEnabled: true,
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    createImageData: vi.fn((w: number, h: number) => ({
      width: w,
      height: h,
      data: new Uint8ClampedArray(w * h * 4),
    })),
    putImageData: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: "",
  };
}

describe("PixelPondTerrarium & PixelPondTerrariumCanvas", () => {
  it("declares a valid @registry block pragma with no cross-component imports or any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe("pixel-terrarium");
    expect(pragma?.type).toBe("block");
    expect(pragma?.title).toBe("Pixel Terrarium");
    expect(pragma?.dependencies).toContain("clsx");
    expect(pragma?.dependencies).toContain("tailwind-merge");
    expect(pragma?.registryDependencies).toContain("nibble-styles");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(pragma?.registryDependencies).toContain("pixel-icons");
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it("renders default English PixelPondTerrarium safely in jsdom when getContext('2d') returns null", () => {
    render(
      <NibbleProvider>
        <PixelPondTerrarium />
      </NibbleProvider>,
    );

    const root = document.querySelector('[data-slot="pixel-terrarium"]');
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(root).toHaveAttribute("data-time-of-day", "sunlit");
    expect(root).toHaveAttribute("data-tool", "ripple");
    expect(root).toHaveAttribute("data-animated", "true");
    expect(root).toHaveAttribute("data-locale", "en");

    expect(screen.getByText("Living Pond Terrarium")).toBeInTheDocument();
    expect(screen.getByText("LIVE")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ripple" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Sunlit" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "64-BIT" })).toHaveAttribute("aria-pressed", "true");

    const canvas = document.querySelector("canvas");
    expect(canvas).not.toBeNull();
    expect(canvas).toHaveAttribute("width", "640");
    expect(canvas).toHaveAttribute("height", "360");
    expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
  });

  it("supports switching bitDepth, timeOfDay, tool, and pause/resume controls", () => {
    const onBitDepthChange = vi.fn();
    const onTimeOfDayChange = vi.fn();
    const onToolChange = vi.fn();

    const { container } = render(
      <NibbleProvider>
        <PixelPondTerrarium
          onBitDepthChange={onBitDepthChange}
          onTimeOfDayChange={onTimeOfDayChange}
          onToolChange={onToolChange}
        />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-terrarium"]');
    const canvas = container.querySelector("canvas");

    fireEvent.click(screen.getByRole("button", { name: "8-BIT" }));
    expect(root).toHaveAttribute("data-bit-depth", "8bit");
    expect(canvas).toHaveAttribute("width", "160");
    expect(canvas).toHaveAttribute("height", "90");
    expect(onBitDepthChange).toHaveBeenCalledWith("8bit");

    fireEvent.click(screen.getByRole("button", { name: "16-BIT" }));
    expect(canvas).toHaveAttribute("width", "288");
    expect(canvas).toHaveAttribute("height", "162");

    fireEvent.click(screen.getByRole("button", { name: "32-BIT" }));
    expect(canvas).toHaveAttribute("width", "480");
    expect(canvas).toHaveAttribute("height", "270");

    fireEvent.click(screen.getByRole("button", { name: "Golden" }));
    expect(root).toHaveAttribute("data-time-of-day", "golden");
    expect(onTimeOfDayChange).toHaveBeenCalledWith("golden");

    fireEvent.click(screen.getByRole("button", { name: "Dusk" }));
    expect(root).toHaveAttribute("data-time-of-day", "dusk");

    fireEvent.click(screen.getByRole("button", { name: "Firefly" }));
    expect(root).toHaveAttribute("data-time-of-day", "firefly-night");

    fireEvent.click(screen.getByRole("button", { name: "Feed" }));
    expect(root).toHaveAttribute("data-tool", "feed");
    expect(onToolChange).toHaveBeenCalledWith("feed");

    fireEvent.click(screen.getByRole("button", { name: "Leap" }));
    expect(root).toHaveAttribute("data-tool", "leap");
    expect(onToolChange).toHaveBeenCalledWith("leap");

    fireEvent.click(screen.getByRole("button", { name: "Pause animation" }));
    expect(root).toHaveAttribute("data-animated", "false");
    expect(screen.getByText("PAUSED")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Resume animation" }));
    expect(root).toHaveAttribute("data-animated", "true");
    expect(screen.getByText("LIVE")).toBeInTheDocument();
  });

  it("renders localized Vietnamese copy and hides controls when showControls={false}", () => {
    const { rerender } = render(
      <PixelPondTerrarium locale="vi" defaultTimeOfDay="firefly-night" defaultTool="leap" />,
    );

    expect(screen.getByText("Hồ thủy sinh sống động")).toBeInTheDocument();
    expect(screen.getByText("SỐNG")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tạo sóng" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cho ăn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ếch nhảy" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Nắng trưa" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hoàng hôn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chạng vạng" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đêm đom đóm" })).toHaveAttribute("aria-pressed", "true");

    rerender(<PixelPondTerrarium locale="vi" showControls={false} />);
    expect(screen.queryByRole("button", { name: "Tạo sóng" })).not.toBeInTheDocument();
  });

  it.each([
    ["8bit", 160, 90, "sunlit"],
    ["16bit", 288, 162, "golden"],
    ["32bit", 480, 270, "dusk"],
    ["64bit", 640, 360, "firefly-night"],
  ] as const)(
    "renders standalone PixelPondTerrariumCanvas at %s (%dx%d) for %s mood",
    (bitDepth, width, height, timeOfDay) => {
      const { container } = render(
        <PixelPondTerrariumCanvas bitDepth={bitDepth} timeOfDay={timeOfDay} interactive={false} />,
      );

      const wrapper = container.querySelector('[data-slot="pixel-terrarium-canvas"]');
      expect(wrapper).toHaveAttribute("data-bit-depth", bitDepth);
      expect(wrapper).toHaveAttribute("data-time-of-day", timeOfDay);
      expect(wrapper).toHaveAttribute("data-interactive", "false");
      expect(wrapper).toHaveAttribute("role", "img");

      const canvas = container.querySelector("canvas");
      expect(canvas).toHaveAttribute("width", String(width));
      expect(canvas).toHaveAttribute("height", String(height));
    },
  );

  it("handles canvas click and keyboard interactions across ripple, feed, and leap tools", () => {
    const mockCtx = createMockCanvasContext();
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { rerender } = render(
        <NibbleProvider>
          <PixelPondTerrariumCanvas bitDepth="8bit" tool="ripple" animated={false} />
        </NibbleProvider>,
      );

      const surface = screen.getByRole("button");
      const callsAfterInit = mockCtx.putImageData.mock.calls.length;
      expect(callsAfterInit).toBeGreaterThanOrEqual(1);
      expect(mockCtx.imageSmoothingEnabled).toBe(false);

      fireEvent.click(surface, { clientX: 100, clientY: 60 });
      expect(mockCtx.putImageData.mock.calls.length).toBeGreaterThan(callsAfterInit);

      rerender(
        <NibbleProvider>
          <PixelPondTerrariumCanvas bitDepth="8bit" tool="feed" animated={false} />
        </NibbleProvider>,
      );
      const callsBeforeFeed = mockCtx.putImageData.mock.calls.length;
      fireEvent.keyDown(surface, { key: "Enter" });
      expect(mockCtx.putImageData.mock.calls.length).toBeGreaterThan(callsBeforeFeed);

      rerender(
        <NibbleProvider>
          <PixelPondTerrariumCanvas bitDepth="8bit" tool="leap" animated={false} />
        </NibbleProvider>,
      );
      const callsBeforeLeap = mockCtx.putImageData.mock.calls.length;
      fireEvent.keyDown(surface, { key: " " });
      expect(mockCtx.putImageData.mock.calls.length).toBeGreaterThan(callsBeforeLeap);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });

  it("respects animated={false}, controlled props, and cancels animation frames on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const mockCtx = createMockCanvasContext();
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { rerender, unmount, container } = render(
        <NibbleProvider reducedMotion>
          <PixelPondTerrarium bitDepth="16bit" timeOfDay="dusk" tool="feed" animated />
        </NibbleProvider>,
      );

      const canvasWrap = container.querySelector('[data-slot="pixel-terrarium-canvas"]');
      expect(canvasWrap).toHaveAttribute("data-animated", "false");
      expect(canvasWrap).toHaveAttribute("data-bit-depth", "16bit");
      expect(canvasWrap).toHaveAttribute("data-time-of-day", "dusk");
      expect(canvasWrap).toHaveAttribute("data-tool", "feed");

      rerender(
        <NibbleProvider>
          <PixelPondTerrariumCanvas bitDepth="8bit" animated />
        </NibbleProvider>,
      );
      unmount();
      expect(cancelSpy).toHaveBeenCalled();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      cancelSpy.mockRestore();
    }
  });
});
