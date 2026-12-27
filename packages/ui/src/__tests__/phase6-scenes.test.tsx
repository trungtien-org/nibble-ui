import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BIT_DEPTH_RESOLUTIONS,
  NIBBLE_BIT_DEPTHS,
  PixelScene,
  PixelWeather,
  PixelWorld,
  drawDitherBand,
  type PixelSceneKind,
  type PixelTimeOfDay,
  type PixelWeatherKind,
} from "../index";

const ALL_SCENES: PixelSceneKind[] = ["meadow", "cottage", "castle", "cybercity"];
const ALL_WEATHERS: PixelWeatherKind[] = [
  "sunny",
  "rain",
  "storm",
  "snow",
  "night",
  "sakura",
];
const ALL_TIMES: PixelTimeOfDay[] = ["dawn", "day", "sunset", "night"];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Phase 6 bit-depth types & pixel-engine helpers", () => {
  it("exports NIBBLE_BIT_DEPTHS and BIT_DEPTH_RESOLUTIONS with exact preset dimensions", () => {
    expect(NIBBLE_BIT_DEPTHS).toEqual(["8bit", "16bit", "32bit", "64bit"]);
    expect(BIT_DEPTH_RESOLUTIONS).toEqual({
      "8bit": { width: 160, height: 90 },
      "16bit": { width: 320, height: 180 },
      "32bit": { width: 480, height: 270 },
      "64bit": { width: 640, height: 360 },
    });
  });

  it("drawDitherBand handles boundary ratios, zero size, and ordered Bayer 4x4 transitions", () => {
    const fills: Array<{ style: string; x: number; y: number; w: number; h: number }> = [];
    let currentStyle = "";
    const fakeCtx = {
      get fillStyle() {
        return currentStyle;
      },
      set fillStyle(val: string) {
        currentStyle = val;
      },
      fillRect(x: number, y: number, w: number, h: number) {
        fills.push({ style: currentStyle, x, y, w, h });
      },
    };

    // Zero dimensions -> no draw
    drawDitherBand(fakeCtx, 0, 0, 0, 10, "#111111", "#222222", 0.5);
    expect(fills).toHaveLength(0);

    // ratio <= 0 -> solid colorA
    drawDitherBand(fakeCtx, 0, 0, 8, 4, "#111111", "#222222", 0);
    expect(fills).toHaveLength(1);
    expect(fills[0].style).toBe("#111111");

    // ratio >= 1 -> solid colorB
    fills.length = 0;
    drawDitherBand(fakeCtx, 0, 0, 8, 4, "#111111", "#222222", 1);
    expect(fills).toHaveLength(1);
    expect(fills[0].style).toBe("#222222");

    // ratio = 0.5 -> base fill colorA + coalesced Bayer 4x4 colorB pixel runs covering half area
    fills.length = 0;
    drawDitherBand(fakeCtx, 0, 0, 8, 4, "#111111", "#222222", 0.5);
    expect(fills[0]).toEqual({ style: "#111111", x: 0, y: 0, w: 8, h: 4 });
    const bArea = fills
      .slice(1)
      .filter((f) => f.style === "#222222")
      .reduce((acc, f) => acc + f.w * f.h, 0);
    // 8*4 = 32 pixels; Bayer 4x4 at 0.5 selects 8 of 16 cells -> exactly 16 pixels
    expect(bArea).toBe(16);
  });
});

describe("PixelScene bit-depth scaling", () => {
  it("defaults to 32bit (480x270) and sets matching canvas dimensions across all presets", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    const { container, rerender } = render(<PixelScene scene="cottage" weather="sunny" />);
    const root = container.firstElementChild as HTMLElement;
    const canvas = container.querySelector("canvas") as HTMLCanvasElement;

    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(root).toHaveAttribute("data-resolution", "480x270");
    expect(canvas).toHaveAttribute("width", "480");
    expect(canvas).toHaveAttribute("height", "270");

    for (const depth of ["8bit", "16bit", "32bit", "64bit"] as const) {
      rerender(<PixelScene scene="castle" weather="night" timeOfDay="night" bitDepth={depth} />);
      const expected = BIT_DEPTH_RESOLUTIONS[depth];
      expect(root).toHaveAttribute("data-bit-depth", depth);
      expect(root).toHaveAttribute("data-resolution", `${expected.width}x${expected.height}`);
      expect(canvas).toHaveAttribute("width", String(expected.width));
      expect(canvas).toHaveAttribute("height", String(expected.height));
    }
  });

  it("renders safely at 32bit and 64bit across all 4 scenes × 6 weather × 4 times when getContext returns null", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    for (const scene of ALL_SCENES) {
      for (const weather of ALL_WEATHERS) {
        for (const timeOfDay of ALL_TIMES) {
          const { container, unmount } = render(
            <PixelScene
              scene={scene}
              weather={weather}
              timeOfDay={timeOfDay}
              bitDepth="64bit"
            />,
          );
          const root = container.firstElementChild as HTMLElement;
          expect(root).toHaveAttribute("data-bit-depth", "64bit");
          expect(root).toHaveAttribute("data-resolution", "640x360");
          expect(root).toHaveAttribute("data-scene", scene);
          expect(root).toHaveAttribute("data-weather", weather);
          expect(root).toHaveAttribute("data-time", timeOfDay);
          unmount();
        }
      }
    }
  });

  it("supports continuous 24h hour prop on PixelScene", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(
      <PixelScene scene="meadow" weather="sunny" hour={6.2} bitDepth="64bit" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("aria-label", expect.stringContaining("6h"));
  });

  it("draws monotonically richer pixel detail from 8bit -> 16bit -> 32bit -> 64bit", () => {
    const counts: Record<"8bit" | "16bit" | "32bit" | "64bit", number> = {
      "8bit": 0,
      "16bit": 0,
      "32bit": 0,
      "64bit": 0,
    };

    for (const depth of ["8bit", "16bit", "32bit", "64bit"] as const) {
      const fillRect = vi.fn();
      const fakeCtx = {
        imageSmoothingEnabled: true,
        fillStyle: "",
        fillRect,
        clearRect: vi.fn(),
      } as unknown as CanvasRenderingContext2D;
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(fakeCtx);

      const { unmount } = render(
        <PixelScene
          scene="cybercity"
          weather="rain"
          timeOfDay="night"
          bitDepth={depth}
          animated={false}
        />,
      );
      expect(fakeCtx.imageSmoothingEnabled).toBe(false);
      counts[depth] = fillRect.mock.calls.length;
      unmount();
    }

    expect(counts["16bit"]).toBeGreaterThan(counts["8bit"]);
    expect(counts["32bit"]).toBeGreaterThan(counts["16bit"]);
    expect(counts["64bit"]).toBeGreaterThan(counts["32bit"]);
  });

  it("renders cybercity at 64bit across both rain/night and sunset palettes without errors", () => {
    for (const cfg of [
      { weather: "rain" as const, timeOfDay: "night" as const },
      { weather: "sunny" as const, timeOfDay: "sunset" as const },
    ]) {
      const fillRect = vi.fn();
      const fakeCtx = {
        imageSmoothingEnabled: true,
        fillStyle: "",
        fillRect,
        clearRect: vi.fn(),
      } as unknown as CanvasRenderingContext2D;
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(fakeCtx);

      const { unmount } = render(
        <PixelScene
          scene="cybercity"
          weather={cfg.weather}
          timeOfDay={cfg.timeOfDay}
          bitDepth="64bit"
          animated={false}
        />,
      );
      expect(fakeCtx.imageSmoothingEnabled).toBe(false);
      expect(fillRect.mock.calls.length).toBeGreaterThan(10000);
      unmount();
    }
  });
});

describe("PixelWeather bit-depth icons", () => {
  it("switches pixel SVG grid viewBox between 16x16 (8bit), 24x24 (16bit), and 32x32 (32bit)", () => {
    const { container, rerender } = render(<PixelWeather defaultWeather="sunny" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(root.querySelector('svg[viewBox="0 0 32 32"]')).not.toBeNull();

    for (const [depth, vb] of [
      ["8bit", "0 0 16 16"],
      ["16bit", "0 0 24 24"],
      ["32bit", "0 0 32 32"],
    ] as const) {
      for (const weather of ALL_WEATHERS) {
        rerender(<PixelWeather weather={weather} bitDepth={depth} />);
        expect(root).toHaveAttribute("data-bit-depth", depth);
        expect(root.querySelector(`svg[viewBox="${vb}"]`)).not.toBeNull();
      }
    }
  });
});

describe("PixelWorld bit-depth selector", () => {
  it("defaults to 32bit, toggles 8-BIT / 16-BIT / 32-BIT, and syncs scene + weather drawer", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const onBitDepthChange = vi.fn();

    const { container } = render(
      <PixelWorld locale="vi" onBitDepthChange={onBitDepthChange} />,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(screen.getAllByText("480×270").length).toBeGreaterThanOrEqual(2);

    // Open Forecast drawer so we verify PixelWeather inherits bitDepth too
    fireEvent.click(screen.getByRole("button", { name: "Dự báo" }));

    fireEvent.click(screen.getByRole("button", { name: /8-BIT/i }));
    expect(root).toHaveAttribute("data-bit-depth", "8bit");
    expect(screen.getAllByText("160×90").length).toBeGreaterThanOrEqual(2);
    expect(root.querySelector('[data-scene][data-bit-depth="8bit"]')).not.toBeNull();
    expect(root.querySelector('[data-unit][data-bit-depth="8bit"]')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /16-BIT/i }));
    expect(root).toHaveAttribute("data-bit-depth", "16bit");
    expect(screen.getAllByText("320×180").length).toBeGreaterThanOrEqual(2);
    expect(root.querySelector('[data-scene][data-bit-depth="16bit"]')).not.toBeNull();
    expect(root.querySelector('[data-unit][data-bit-depth="16bit"]')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /32-BIT/i }));
    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(screen.getAllByText("480×270").length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole("button", { name: /64-BIT/i }));
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(screen.getAllByText("640×360").length).toBeGreaterThanOrEqual(2);
    expect(root.querySelector('[data-scene][data-bit-depth="64bit"]')).not.toBeNull();
    expect(root.querySelector('[data-unit][data-bit-depth="64bit"]')).not.toBeNull();

    // Test 24-hour scrubber syncs time-of-day attribute
    const scrubber = screen.getByLabelText("Thanh kéo giờ 24h");
    fireEvent.change(scrubber, { target: { value: "6.25" } });
    expect(root).toHaveAttribute("data-time", "dawn");
    fireEvent.change(scrubber, { target: { value: "17.75" } });
    expect(root).toHaveAttribute("data-time", "sunset");

    expect(onBitDepthChange).toHaveBeenNthCalledWith(1, "8bit");
    expect(onBitDepthChange).toHaveBeenNthCalledWith(2, "16bit");
    expect(onBitDepthChange).toHaveBeenNthCalledWith(3, "32bit");
    expect(onBitDepthChange).toHaveBeenNthCalledWith(4, "64bit");
  });
});
