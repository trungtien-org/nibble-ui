import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BIT_DEPTH_RESOLUTIONS,
  NIBBLE_BIT_DEPTHS,
  NibbleProvider,
  PixelCharacter,
  PixelFlora,
  PixelIsometricWeather,
  PixelLivingCard,
  PixelPainting,
  PixelScene,
  PixelScenicCanvas,
  PixelScenicFooter,
  PixelTerrarium,
  PixelWeather,
  PixelWorld,
  type PixelBitDepth,
  type PixelCharacterAction,
  type PixelCharacterKind,
} from "../index";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Phase 8A: unified 64-BIT PixelBitDepth", () => {
  it("exports all 4 canonical bit-depth presets in NIBBLE_BIT_DEPTHS and BIT_DEPTH_RESOLUTIONS", () => {
    const expected: readonly PixelBitDepth[] = ["8bit", "16bit", "32bit", "64bit"];
    expect(NIBBLE_BIT_DEPTHS).toEqual(expected);
    expect(BIT_DEPTH_RESOLUTIONS).toEqual({
      "8bit": { width: 160, height: 90 },
      "16bit": { width: 320, height: 180 },
      "32bit": { width: 480, height: 270 },
      "64bit": { width: 640, height: 360 },
    });
  });

  it("renders PixelLivingCard at 64bit (320x426)", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(
      <NibbleProvider>
        <PixelLivingCard world="alpine-weather" bitDepth="64bit" defaultHour={10} animated={false} />
      </NibbleProvider>,
    );

    const card = container.querySelector('[data-slot="pixel-living-card"]');
    const canvas = card?.querySelector("canvas");
    expect(card).toHaveAttribute("data-bit-depth", "64bit");
    expect(canvas).toHaveAttribute("width", "320");
    expect(canvas).toHaveAttribute("height", "426");
  });

  it("renders PixelIsometricWeather at 64bit (480x360)", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(
      <NibbleProvider>
        <PixelIsometricWeather condition="sunny" bitDepth="64bit" animated={false} />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-isometric-weather"]');
    const canvas = root?.querySelector("canvas");
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(canvas).toHaveAttribute("width", "480");
    expect(canvas).toHaveAttribute("height", "360");
    expect(screen.getByText("64bit")).toBeInTheDocument();
  });

  it("renders PixelPainting at 64bit (480x300) and supports 64bit switcher button", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(
      <NibbleProvider>
        <PixelPainting scene="sunlit-ruins" animated={false} interactiveSwitcher />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-painting"]');
    const canvas = root?.querySelector("canvas");
    expect(root).toHaveAttribute("data-bit-depth", "32bit");

    const btn64 = screen.getByRole("button", { name: "64bit" });
    fireEvent.click(btn64);
    expect(btn64).toHaveAttribute("aria-pressed", "true");
    expect(root).toHaveAttribute("data-bit-depth", "64bit");
    expect(canvas).toHaveAttribute("width", "480");
    expect(canvas).toHaveAttribute("height", "300");
  });

  it("renders PixelScenicCanvas & PixelScenicFooter at 64bit (640x360) and switches via 64-bit button", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container: canvasContainer } = render(
      <PixelScenicCanvas variant="sakura-pagoda" bitDepth="64bit" animated={false} />,
    );
    const scenicWrapper = canvasContainer.firstElementChild as HTMLElement;
    const scenicCanvas = scenicWrapper.querySelector("canvas");
    expect(scenicWrapper).toHaveAttribute("data-bit-depth", "64bit");
    expect(scenicCanvas).toHaveAttribute("width", "640");
    expect(scenicCanvas).toHaveAttribute("height", "360");

    const { container } = render(
      <NibbleProvider>
        <PixelScenicFooter variant="meadow-sky" bitDepth="32bit" animated={false} interactiveSwitcher />
      </NibbleProvider>,
    );
    const footer = container.querySelector('[data-slot="pixel-scenic-footer"]');
    const footerCanvas = footer?.querySelector("canvas");

    const btn64 = screen.getByRole("button", { name: "64-bit" });
    fireEvent.click(btn64);
    expect(btn64).toHaveAttribute("aria-pressed", "true");
    expect(footer).toHaveAttribute("data-bit-depth", "64bit");
    expect(footerCanvas).toHaveAttribute("width", "640");
    expect(footerCanvas).toHaveAttribute("height", "360");
  });

  it("renders PixelCharacter cleanly at 64bit using high-detail 32x32 sprite paths", () => {
    const characters: readonly PixelCharacterKind[] = [
      "knight",
      "mage",
      "robot",
      "cat",
      "slime",
      "astronaut",
    ];
    const actions: readonly PixelCharacterAction[] = [
      "idle",
      "walk",
      "jump",
      "attack",
      "celebrate",
    ];

    for (const character of characters) {
      const { container, unmount } = render(
        <PixelCharacter
          character={character}
          action={actions[characters.indexOf(character) % actions.length]}
          bitDepth="64bit"
          animated={false}
        />,
      );
      const root = container.firstElementChild as HTMLElement;
      const svg = root.querySelector('svg[data-bit-depth="64bit"]');
      expect(root).toHaveAttribute("data-bit-depth", "64bit");
      expect(svg).toHaveAttribute("viewBox", "0 0 32 32");
      expect(svg?.querySelectorAll("path").length).toBeGreaterThan(0);
      unmount();
    }
  });

  it("renders PixelScene, PixelWeather, PixelWorld, PixelFlora, and PixelTerrarium at 64bit", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    const { container: sceneC } = render(
      <PixelScene scene="meadow" weather="sunny" bitDepth="64bit" animated={false} />,
    );
    expect(sceneC.firstElementChild).toHaveAttribute("data-bit-depth", "64bit");
    expect(sceneC.querySelector("canvas")).toHaveAttribute("width", "640");
    expect(sceneC.querySelector("canvas")).toHaveAttribute("height", "360");

    const { container: weatherC } = render(
      <NibbleProvider>
        <PixelWeather weather="sakura" bitDepth="64bit" animated={false} />
      </NibbleProvider>,
    );
    expect(weatherC.firstElementChild).toHaveAttribute("data-bit-depth", "64bit");
    expect(weatherC.querySelector("canvas")).toHaveAttribute("width", "320");
    expect(weatherC.querySelector("canvas")).toHaveAttribute("height", "170");

    const { container: worldC } = render(
      <NibbleProvider>
        <PixelWorld bitDepth="64bit" />
      </NibbleProvider>,
    );
    expect(worldC.firstElementChild).toHaveAttribute("data-bit-depth", "64bit");
    expect(worldC.querySelector('[data-scene][data-bit-depth="64bit"]')).not.toBeNull();
    expect(worldC.querySelector('[data-character][data-bit-depth="64bit"]')).not.toBeNull();

    const { container: floraC } = render(
      <PixelFlora name="sakura-tree" bitDepth="64bit" animated={false} />,
    );
    expect(floraC.firstElementChild).toHaveAttribute("data-bit-depth", "64bit");

    const { container: terrariumC } = render(
      <NibbleProvider>
        <PixelTerrarium bitDepth="64bit" defaultItems={[]} animated={false} />
      </NibbleProvider>,
    );
    expect(terrariumC.firstElementChild).toHaveAttribute("data-bit-depth", "64bit");
  });
});
