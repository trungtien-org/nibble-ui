import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PixelSeaTown,
  PixelSeaTownCanvas,
} from "../blocks/pixel-sea-town";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-sea-town.tsx");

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

describe("PixelSeaTown & PixelSeaTownCanvas", () => {
  it("declares a valid @registry block pragma with no cross-component imports or any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe("pixel-sea-town");
    expect(pragma?.type).toBe("block");
    expect(pragma?.title).toBe("Pixel Sea Town");
    expect(pragma?.dependencies).toContain("clsx");
    expect(pragma?.dependencies).toContain("tailwind-merge");
    expect(pragma?.registryDependencies).toContain("nibble-styles");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(pragma?.registryDependencies).toContain("pixel-icons");
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it("renders default English PixelSeaTown safely in jsdom when getContext('2d') returns null", () => {
    render(
      <NibbleProvider>
        <PixelSeaTown />
      </NibbleProvider>,
    );

    const root = document.querySelector('[data-slot="pixel-sea-town"]');
    expect(root).toHaveAttribute("data-style-theme", "riviera");
    expect(root).toHaveAttribute("data-time-of-day", "midday");
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(root).toHaveAttribute("data-animated", "true");
    expect(root).toHaveAttribute("data-locale", "en");

    expect(screen.getByText("Floating Sea Town")).toBeInTheDocument();
    expect(screen.getByText("LIVE")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Riviera" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Midday" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "64-BIT" })).toHaveAttribute("aria-pressed", "true");

    const canvas = document.querySelector("canvas");
    expect(canvas).not.toBeNull();
    expect(canvas).toHaveAttribute("width", "640");
    expect(canvas).toHaveAttribute("height", "360");
    expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
  });

  it("supports switching styleTheme, timeOfDay, bitDepth, build mode, randomize, and play/pause", () => {
    const onStyleThemeChange = vi.fn();
    const onTimeOfDayChange = vi.fn();
    const onBitDepthChange = vi.fn();

    const { container } = render(
      <NibbleProvider>
        <PixelSeaTown
          onStyleThemeChange={onStyleThemeChange}
          onTimeOfDayChange={onTimeOfDayChange}
          onBitDepthChange={onBitDepthChange}
        />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-sea-town"]');
    const canvas = container.querySelector("canvas");

    fireEvent.click(screen.getByRole("button", { name: "Cyclades" }));
    expect(root).toHaveAttribute("data-style-theme", "cyclades");
    expect(onStyleThemeChange).toHaveBeenCalledWith("cyclades");

    fireEvent.click(screen.getByRole("button", { name: "Sakura" }));
    expect(root).toHaveAttribute("data-style-theme", "sakura");
    expect(onStyleThemeChange).toHaveBeenCalledWith("sakura");

    fireEvent.click(screen.getByRole("button", { name: "Morning" }));
    expect(root).toHaveAttribute("data-time-of-day", "morning");
    expect(onTimeOfDayChange).toHaveBeenCalledWith("morning");

    fireEvent.click(screen.getByRole("button", { name: "Golden" }));
    expect(root).toHaveAttribute("data-time-of-day", "golden");

    fireEvent.click(screen.getByRole("button", { name: "Lantern Night" }));
    expect(root).toHaveAttribute("data-time-of-day", "lantern-night");

    fireEvent.click(screen.getByRole("button", { name: "8-BIT" }));
    expect(canvas).toHaveAttribute("width", "160");
    expect(canvas).toHaveAttribute("height", "90");
    expect(onBitDepthChange).toHaveBeenCalledWith("8bit");

    fireEvent.click(screen.getByRole("button", { name: "16-BIT" }));
    expect(canvas).toHaveAttribute("width", "288");
    expect(canvas).toHaveAttribute("height", "162");

    fireEvent.click(screen.getByRole("button", { name: "32-BIT" }));
    expect(canvas).toHaveAttribute("width", "480");
    expect(canvas).toHaveAttribute("height", "270");

    fireEvent.click(screen.getByRole("button", { name: "Build" }));
    expect(screen.getByRole("button", { name: "Lower" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "New Island" }));

    fireEvent.click(screen.getByRole("button", { name: "Pause animation" }));
    expect(root).toHaveAttribute("data-animated", "false");
    expect(screen.getByText("PAUSED")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Resume animation" }));
    expect(root).toHaveAttribute("data-animated", "true");
    expect(screen.getByText("LIVE")).toBeInTheDocument();
  });

  it("renders localized Vietnamese copy and hides toolbar when showControls={false}", () => {
    const { rerender } = render(
      <PixelSeaTown
        locale="vi"
        defaultStyleTheme="sakura"
        defaultTimeOfDay="lantern-night"
      />,
    );

    expect(screen.getByText("Thị trấn đảo nổi")).toBeInTheDocument();
    expect(screen.getByText("SỐNG")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Riviera" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cyclades" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sakura" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Sáng" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trưa" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hoàng hôn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đêm đèn lồng" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Ngẫu nhiên đảo mới" })).toBeInTheDocument();

    rerender(<PixelSeaTown locale="vi" showControls={false} />);
    expect(screen.queryByRole("button", { name: "Ngẫu nhiên đảo mới" })).not.toBeInTheDocument();
  });

  it.each([
    ["8bit", 160, 90, "riviera", "morning"],
    ["16bit", 288, 162, "cyclades", "midday"],
    ["32bit", 480, 270, "sakura", "golden"],
    ["64bit", 640, 360, "riviera", "lantern-night"],
  ] as const)(
    "renders standalone PixelSeaTownCanvas at %s (%dx%d) for %s/%s",
    (bitDepth, width, height, styleTheme, timeOfDay) => {
      const { container } = render(
        <PixelSeaTownCanvas
          bitDepth={bitDepth}
          styleTheme={styleTheme}
          timeOfDay={timeOfDay}
          interactive={false}
        />,
      );

      const wrapper = container.querySelector('[data-slot="pixel-sea-town-canvas"]');
      expect(wrapper).toHaveAttribute("data-bit-depth", bitDepth);
      expect(wrapper).toHaveAttribute("data-style-theme", styleTheme);
      expect(wrapper).toHaveAttribute("data-time-of-day", timeOfDay);
      expect(wrapper).toHaveAttribute("data-interactive", "false");
      expect(wrapper).toHaveAttribute("role", "img");

      const canvas = container.querySelector("canvas");
      expect(canvas).toHaveAttribute("width", String(width));
      expect(canvas).toHaveAttribute("height", String(height));
    },
  );

  it("handles click-to-build, right-click lower, hover, and keyboard interactions on mocked 2D context", () => {
    const mockCtx = createMockCanvasContext();
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { container } = render(
        <NibbleProvider>
          <PixelSeaTownCanvas bitDepth="8bit" animated={false} />
        </NibbleProvider>,
      );

      const canvas = container.querySelector("canvas")!;
      canvas.getBoundingClientRect = vi.fn(() => ({
        left: 0,
        top: 0,
        width: 480,
        height: 270,
        right: 480,
        bottom: 270,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }));

      const surface = screen.getByRole("button");
      const callsAfterInit = mockCtx.putImageData.mock.calls.length;
      expect(callsAfterInit).toBeGreaterThanOrEqual(1);
      expect(mockCtx.imageSmoothingEnabled).toBe(false);

      // Hover over center courtyard lot (240, 160)
      fireEvent.pointerMove(surface, { clientX: 240, clientY: 160 });
      const callsAfterHover = mockCtx.putImageData.mock.calls.length;
      expect(callsAfterHover).toBeGreaterThan(callsAfterInit);

      // Left-click builds upward
      fireEvent.click(surface, { clientX: 240, clientY: 160 });
      const callsAfterBuild = mockCtx.putImageData.mock.calls.length;
      expect(callsAfterBuild).toBeGreaterThan(callsAfterHover);

      // Right-click lowers story
      fireEvent.contextMenu(surface, { clientX: 240, clientY: 160 });
      const callsAfterLower = mockCtx.putImageData.mock.calls.length;
      expect(callsAfterLower).toBeGreaterThan(callsAfterBuild);

      // Keyboard build triggers redraw
      fireEvent.keyDown(surface, { key: "Enter" });
      expect(mockCtx.putImageData.mock.calls.length).toBeGreaterThan(callsAfterLower);
      fireEvent.keyDown(surface, { key: " " });

      fireEvent.pointerLeave(surface);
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
        <NibbleProvider>
          <PixelSeaTown
            styleTheme="cyclades"
            timeOfDay="golden"
            bitDepth="16bit"
            animated={false}
          />
        </NibbleProvider>,
      );

      const canvasWrap = container.querySelector('[data-slot="pixel-sea-town-canvas"]');
      expect(canvasWrap).toHaveAttribute("data-style-theme", "cyclades");
      expect(canvasWrap).toHaveAttribute("data-time-of-day", "golden");
      expect(canvasWrap).toHaveAttribute("data-bit-depth", "16bit");
      expect(canvasWrap).toHaveAttribute("data-animated", "false");

      rerender(
        <NibbleProvider>
          <PixelSeaTownCanvas bitDepth="8bit" animated />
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
