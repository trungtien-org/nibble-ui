import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NibbleProvider,
  PixelIsometricWeather,
  type IsometricCondition,
} from "../index";

afterEach(() => {
  vi.restoreAllMocks();
});

function installCanvasSpy() {
  const frames: Array<{ w: number; h: number; data: Uint8ClampedArray }> = [];
  const mockCtx = {
    imageSmoothingEnabled: true,
    createImageData: vi.fn((w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    })),
    putImageData: vi.fn((img: { data: Uint8ClampedArray }) => {
      frames.push({
        w: Math.round(Math.sqrt((img.data.length / 4) * (4 / 3))),
        h: Math.round(Math.sqrt((img.data.length / 4) * (3 / 4))),
        data: new Uint8ClampedArray(img.data),
      });
    }),
  };
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = vi.fn(
    () => mockCtx,
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  return {
    frames,
    mockCtx,
    restore: () => {
      HTMLCanvasElement.prototype.getContext = orig;
    },
  };
}

function avgRgb(data: Uint8ClampedArray): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  const pixels = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  }
  return [r / pixels, g / pixels, b / pixels];
}

describe("Phase 11: PixelIsometricWeather 64-BIT overhaul", () => {
  const conditions: readonly IsometricCondition[] = [
    "sunny",
    "cloudy",
    "rain",
    "snow",
    "night",
  ];

  it("renders native 480x360 buffers for all 5 conditions at 64bit with distinct atmospheres", () => {
    const spy = installCanvasSpy();
    try {
      const averages: Record<string, [number, number, number]> = {};
      for (const condition of conditions) {
        const { container, unmount } = render(
          <NibbleProvider>
            <PixelIsometricWeather
              condition={condition}
              bitDepth="64bit"
              animated={false}
            />
          </NibbleProvider>,
        );
        const root = container.querySelector('[data-slot="pixel-isometric-weather"]');
        const canvas = root?.querySelector("canvas");
        expect(root).toHaveAttribute("data-condition", condition);
        expect(root).toHaveAttribute("data-bit-depth", "64bit");
        expect(canvas).toHaveAttribute("width", "480");
        expect(canvas).toHaveAttribute("height", "360");
        expect(spy.mockCtx.imageSmoothingEnabled).toBe(false);

        const last = spy.frames[spy.frames.length - 1];
        expect(last.data.length).toBe(480 * 360 * 4);
        // Every pixel is fully opaque
        expect(last.data[3]).toBe(255);
        expect(last.data[last.data.length - 1]).toBe(255);
        averages[condition] = avgRgb(last.data);
        unmount();
      }

      // Sunny is noticeably brighter than rain & night
      const lum = ([r, g, b]: [number, number, number]) => 0.299 * r + 0.587 * g + 0.114 * b;
      expect(lum(averages.sunny)).toBeGreaterThan(lum(averages.rain) + 35);
      expect(lum(averages.sunny)).toBeGreaterThan(lum(averages.night) + 55);
      // Snow is brighter and cooler than rain
      expect(lum(averages.snow)).toBeGreaterThan(lum(averages.rain) + 45);
      // Cloudy has lower saturation / warmer mid-tone than night
      expect(lum(averages.cloudy)).toBeGreaterThan(lum(averages.night) + 50);
    } finally {
      spy.restore();
    }
  });

  it("supports all 4 bitDepth presets natively at exact dimensions", () => {
    const spy = installCanvasSpy();
    try {
      const expected = [
        ["8bit", 160, 120],
        ["16bit", 224, 168],
        ["32bit", 320, 240],
        ["64bit", 480, 360],
      ] as const;

      for (const [depth, w, h] of expected) {
        const { container, unmount } = render(
          <PixelIsometricWeather bitDepth={depth} condition="sunny" animated={false} />,
        );
        const canvas = container.querySelector("canvas");
        expect(canvas).toHaveAttribute("width", String(w));
        expect(canvas).toHaveAttribute("height", String(h));
        const last = spy.frames[spy.frames.length - 1];
        expect(last.data.length).toBe(w * h * 4);
        unmount();
      }
    } finally {
      spy.restore();
    }
  });

  it("supports interactive condition switching, Vietnamese locale, and custom telemetry props", () => {
    const onConditionChange = vi.fn();
    const { container } = render(
      <NibbleProvider>
        <PixelIsometricWeather
          bitDepth="64bit"
          locale="vi"
          location="Đảo Lưng Chừng Mây"
          temperatureC={21}
          humidity={64}
          windKmh={15}
          animated={false}
          onConditionChange={onConditionChange}
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("Đảo Lưng Chừng Mây")).toBeInTheDocument();
    expect(screen.getByText("21°C")).toBeInTheDocument();
    expect(screen.getByText("Ẩm 64%")).toBeInTheDocument();
    expect(screen.getByText("Gió 15km/h")).toBeInTheDocument();
    expect(screen.getByText("Nhiệt độ theo giờ")).toBeInTheDocument();
    expect(screen.getByText("Dự báo 5 ngày")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mưa" }));
    expect(onConditionChange).toHaveBeenCalledWith("rain");
    expect(container.querySelector('[data-slot="pixel-isometric-weather"]')).toHaveAttribute(
      "data-condition",
      "rain",
    );
    expect(screen.getByText("Mưa rào")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tuyết" }));
    expect(screen.getByText("Tuyết rơi")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Đêm" }));
    expect(screen.getByText("Đêm đầy sao")).toBeInTheDocument();
  });

  it("hides interactive controls when interactive={false} and cleans up rAF on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const spy = installCanvasSpy();
    try {
      const { unmount } = render(
        <PixelIsometricWeather interactive={false} bitDepth="64bit" animated />,
      );
      expect(screen.queryByRole("group", { name: "Weather condition" })).not.toBeInTheDocument();
      unmount();
      expect(cancelSpy).toHaveBeenCalled();
    } finally {
      spy.restore();
      cancelSpy.mockRestore();
    }
  });
});
