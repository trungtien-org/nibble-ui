import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PixelCelestialCard,
  PixelGardenCard,
  PixelLivingCard,
  PixelTreeCard,
  PixelWeatherWorld,
} from "../blocks/pixel-living-card";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-living-card.tsx");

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

describe("PixelLivingCard & Living 24h World wrappers", () => {
  it("declares a valid @registry block pragma with no cross-component imports or any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe("pixel-living-card");
    expect(pragma?.type).toBe("block");
    expect(pragma?.title).toBe("Pixel Living Card");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it.each([
    ["alpine-weather", "32bit", 240, 320],
    ["sacred-tree", "16bit", 180, 240],
    ["celestial-sky", "8bit", 120, 160],
    ["bloom-garden", "32bit", 240, 320],
  ] as const)(
    "renders %s at %s (%dx%d) safely in jsdom without 2D context",
    (world, bitDepth, width, height) => {
      const { container } = render(
        <PixelLivingCard world={world} bitDepth={bitDepth} defaultHour={11} />,
      );

      const card = container.querySelector('[data-slot="pixel-living-card"]');
      expect(card).toHaveAttribute("data-world", world);
      expect(card).toHaveAttribute("data-bit-depth", bitDepth);

      const canvas = container.querySelector("canvas");
      expect(canvas).not.toBeNull();
      expect(canvas).toHaveAttribute("width", String(width));
      expect(canvas).toHaveAttribute("height", String(height));
      expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
    },
  );

  it("renders all 4 convenience wrappers with their corresponding worlds", () => {
    const { container: c1 } = render(<PixelWeatherWorld location="Da Lat" />);
    expect(c1.querySelector('[data-slot="pixel-living-card"]')).toHaveAttribute(
      "data-world",
      "alpine-weather",
    );
    expect(screen.getByText("Da Lat")).toBeInTheDocument();

    const { container: c2 } = render(<PixelTreeCard season="autumn" />);
    expect(c2.querySelector('[data-slot="pixel-living-card"]')).toHaveAttribute(
      "data-world",
      "sacred-tree",
    );
    expect(c2.querySelector('[data-slot="pixel-living-card"]')).toHaveAttribute(
      "data-season",
      "autumn",
    );

    const { container: c3 } = render(<PixelCelestialCard hour={22} />);
    expect(c3.querySelector('[data-slot="pixel-living-card"]')).toHaveAttribute(
      "data-world",
      "celestial-sky",
    );

    const { container: c4 } = render(<PixelGardenCard hour={13} />);
    expect(c4.querySelector('[data-slot="pixel-living-card"]')).toHaveAttribute(
      "data-world",
      "bloom-garden",
    );
  });

  it("supports keyboard scrubbing on the 24h slider and fires onHourChange", () => {
    const onHourChange = vi.fn();
    render(
      <NibbleProvider>
        <PixelWeatherWorld defaultHour={10} onHourChange={onHourChange} />
      </NibbleProvider>,
    );

    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuemin", "0");
    expect(slider).toHaveAttribute("aria-valuemax", "23");
    expect(slider).toHaveAttribute("aria-valuenow", "10");

    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onHourChange).toHaveBeenLastCalledWith(11);
    expect(slider).toHaveAttribute("aria-valuenow", "11");

    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(onHourChange).toHaveBeenLastCalledWith(10);
    expect(slider).toHaveAttribute("aria-valuenow", "10");

    fireEvent.keyDown(slider, { key: "ArrowRight", shiftKey: true });
    expect(onHourChange).toHaveBeenLastCalledWith(10.25);

    fireEvent.keyDown(slider, { key: "End" });
    expect(onHourChange).toHaveBeenLastCalledWith(23);

    fireEvent.keyDown(slider, { key: "Home" });
    expect(onHourChange).toHaveBeenLastCalledWith(0);
  });

  it("supports pointer click/drag scrubbing and world switching", () => {
    const onHourChange = vi.fn();
    const onWorldChange = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelLivingCard
          defaultHour={6}
          onHourChange={onHourChange}
          onWorldChange={onWorldChange}
          showWorldSwitcher
        />
      </NibbleProvider>,
    );

    const slider = screen.getByRole("slider");
    vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 240,
      bottom: 48,
      width: 240,
      height: 48,
      toJSON: () => {},
    });

    fireEvent.pointerDown(slider, { clientX: 120, pointerId: 1 });
    expect(onHourChange).toHaveBeenCalled();
    const calledHour = onHourChange.mock.calls[0][0] as number;
    expect(calledHour).toBeGreaterThan(11.5);
    expect(calledHour).toBeLessThan(12.5);

    fireEvent.pointerUp(slider, { clientX: 120, pointerId: 1 });

    fireEvent.click(screen.getByRole("button", { name: "Garden" }));
    expect(onWorldChange).toHaveBeenCalledWith("bloom-garden");
    expect(container.querySelector('[data-slot="pixel-living-card"]')).toHaveAttribute(
      "data-world",
      "bloom-garden",
    );
  });

  it("renders Vietnamese labels, weather/season states, and toggles autoPlay", () => {
    const onAutoPlayChange = vi.fn();
    render(
      <NibbleProvider>
        <PixelLivingCard
          world="alpine-weather"
          weather="rain"
          season="winter"
          locale="vi"
          defaultHour={22}
          onAutoPlayChange={onAutoPlayChange}
          showWorldSwitcher
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("Đà Lạt")).toBeInTheDocument();
    expect(screen.getByText("Mưa rào")).toBeInTheDocument();
    expect(screen.getByText("Kéo 24 giờ")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đại thụ" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bầu trời" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Vườn hoa" })).toBeInTheDocument();

    const playBtn = screen.getByRole("button", { name: /Chạy chu kỳ 24 giờ/i });
    fireEvent.click(playBtn);
    expect(onAutoPlayChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: /Tạm dừng chu kỳ 24 giờ/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("renders canvas frames with mocked 2D context and cleans up animation frames on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const mockCtx = {
      imageSmoothingEnabled: true,
      fillStyle: "",
      fillRect: vi.fn(),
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
      const { rerender, unmount } = render(
        <PixelLivingCard world="alpine-weather" weather="storm" bitDepth="8bit" hour={18} animated />,
      );
      expect(mockCtx.imageSmoothingEnabled).toBe(false);
      expect(mockCtx.putImageData).toHaveBeenCalled();

      rerender(
        <PixelLivingCard world="sacred-tree" season="spring" bitDepth="8bit" hour={6} animated />,
      );
      rerender(
        <PixelLivingCard world="celestial-sky" bitDepth="8bit" hour={23} animated />,
      );
      rerender(
        <PixelLivingCard world="bloom-garden" bitDepth="8bit" hour={13} animated />,
      );

      unmount();
      expect(cancelSpy).toHaveBeenCalled();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      cancelSpy.mockRestore();
    }
  });
});
