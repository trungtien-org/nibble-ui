import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  buildComposedSceneJsx,
  COMPOSER_BACKDROPS,
  COMPOSER_PRESETS,
  COMPOSER_WEATHERS,
  exportComposedScenePng,
  PixelComposedScene,
  PixelSceneComposer,
} from "../blocks/pixel-scene-composer";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-scene-composer.tsx");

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

function createMockCanvas2d() {
  const fillRect = vi.fn();
  const drawImage = vi.fn();
  const putImageData = vi.fn();
  const clearRect = vi.fn();
  const save = vi.fn();
  const restore = vi.fn();
  const translate = vi.fn();
  const scale = vi.fn();
  return {
    imageSmoothingEnabled: true,
    fillStyle: "",
    fillRect,
    drawImage,
    putImageData,
    clearRect,
    save,
    restore,
    translate,
    scale,
    createImageData: vi.fn((w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    })),
  };
}

describe("PixelSceneComposer pragma, presets & helpers", () => {
  it("declares a valid self-contained @registry block pragma with no cross-component imports or any types", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe("pixel-scene-composer");
    expect(pragma?.type).toBe("block");
    expect(pragma?.title).toBe("Pixel Scene Composer");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
    expect(source).not.toMatch(/:\s*any\b/);
  });

  it("defines 6 curated presets, 4 backdrops, and 5 weather modes with valid bounds", () => {
    expect(COMPOSER_PRESETS.map((p) => p.id)).toEqual([
      "alpine-cabin",
      "sakura-shrine",
      "starry-lighthouse",
      "sunlit-garden",
      "koi-karst-garden",
      "coastal-lantern-lane",
    ]);
    expect(COMPOSER_BACKDROPS.map((b) => b.id)).toEqual([
      "alpine-lake",
      "sakura-meadow",
      "starry-sea",
      "forest-valley",
    ]);
    expect(COMPOSER_WEATHERS.map((w) => w.id)).toEqual([
      "clear",
      "rain",
      "snow",
      "sakura",
      "fireflies",
    ]);

    for (const preset of COMPOSER_PRESETS) {
      expect(preset.items.length).toBeGreaterThanOrEqual(8);
      for (const item of preset.items) {
        expect(item.x).toBeGreaterThanOrEqual(0);
        expect(item.x).toBeLessThanOrEqual(100);
        expect(item.y).toBeGreaterThanOrEqual(0);
        expect(item.y).toBeLessThanOrEqual(100);
        expect(item.scale).toBeGreaterThanOrEqual(0.4);
        expect(item.scale).toBeLessThanOrEqual(2.5);
      }
    }
  });

  it("formats clean copy-pasteable React JSX via buildComposedSceneJsx", () => {
    const jsx = buildComposedSceneJsx({
      backdrop: "starry-sea",
      hour: 22.0,
      weather: "snow",
      resolution: 32,
      items: [
        { uid: "b", stamp: "coastal-lighthouse", x: 75.23, y: 78.0, scale: 1.5, flipX: true, zIndex: 2 },
        { uid: "a", stamp: "aurora-ribbon", x: 46, y: 36, scale: 2.1, zIndex: 1 },
      ],
    });
    expect(jsx).toContain("<PixelComposedScene");
    expect(jsx).toContain('backdrop="starry-sea"');
    expect(jsx).toContain("hour={22}");
    expect(jsx).toContain('weather="snow"');
    expect(jsx).toContain("resolution={32}");
    expect(jsx).toContain("flipX: true");
    // Sorted back-to-front by zIndex
    expect(jsx.indexOf("aurora-ribbon")).toBeLessThan(jsx.indexOf("coastal-lighthouse"));
  });

  it("handles exportComposedScenePng safely in jsdom and returns data URL with mocked canvas", () => {
    expect(
      exportComposedScenePng({
        items: COMPOSER_PRESETS[0].items,
        backdrop: "alpine-lake",
      }),
    ).toBeNull();

    const mockCtx = createMockCanvas2d();
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.toDataURL = vi.fn(
      () => "data:image/png;base64,SCENE",
    );

    try {
      const url = exportComposedScenePng({
        items: COMPOSER_PRESETS[0].items,
        backdrop: "alpine-lake",
        hour: 17.5,
        weather: "fireflies",
        resolution: 64,
      });
      expect(url).toBe("data:image/png;base64,SCENE");
      expect(mockCtx.drawImage).toHaveBeenCalled();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      HTMLCanvasElement.prototype.toDataURL = origToDataURL;
    }
  });
});

describe("PixelComposedScene", () => {
  it("renders safely with null canvas context and shows selection overlay when selectedUid matches", () => {
    const { container } = render(
      <PixelComposedScene
        items={COMPOSER_PRESETS[0].items}
        backdrop="alpine-lake"
        hour={17.5}
        weather="fireflies"
        resolution={64}
        selectedUid="ac-cabin"
        animated={false}
      />,
    );
    const root = container.querySelector('[data-slot="pixel-composed-scene"]');
    expect(root).toHaveAttribute("data-backdrop", "alpine-lake");
    expect(root).toHaveAttribute("data-weather", "fireflies");
    expect(root).toHaveAttribute("data-resolution", "64");
    expect(root).toHaveAttribute("data-item-count", String(COMPOSER_PRESETS[0].items.length));

    const canvas = container.querySelector("canvas");
    expect(canvas).toHaveAttribute("width", "640");
    expect(canvas).toHaveAttribute("height", "360");
    expect(container.querySelector('[data-slot="scene-selection-box"]')).toBeInTheDocument();
  });

  it("cancels requestAnimationFrame on unmount when animating", () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(77);
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const mockCtx = createMockCanvas2d();
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { unmount } = render(
        <PixelComposedScene
          items={COMPOSER_PRESETS[1].items}
          backdrop="sakura-meadow"
          hour={6.2}
          weather="sakura"
          resolution={32}
          animated
        />,
      );
      expect(rafSpy).toHaveBeenCalled();
      expect(mockCtx.drawImage).toHaveBeenCalled();
      unmount();
      expect(cancelSpy).toHaveBeenCalledWith(77);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      rafSpy.mockRestore();
      cancelSpy.mockRestore();
    }
  });
});

describe("PixelSceneComposer interactive studio", () => {
  it("switches presets, backdrop, weather, lighting, and resolution cleanly in Vietnamese locale", () => {
    const { container } = render(
      <PixelSceneComposer locale="vi" defaultPreset="alpine-cabin" animated={false} />,
    );
    const root = container.querySelector('[data-slot="pixel-scene-composer"]');
    expect(screen.getByText("Xưởng Ghép Tranh Pixel Sống")).toBeInTheDocument();
    expect(root).toHaveAttribute("data-backdrop", "alpine-lake");
    expect(root).toHaveAttribute("data-weather", "fireflies");

    // Switch to Sakura Shrine preset
    fireEvent.click(screen.getByRole("button", { name: "Chùa anh đào" }));
    expect(root).toHaveAttribute("data-backdrop", "sakura-meadow");
    expect(root).toHaveAttribute("data-weather", "sakura");

    // Switch to Starry Lighthouse preset
    fireEvent.click(screen.getByRole("button", { name: "Hải đăng cực quang" }));
    expect(root).toHaveAttribute("data-backdrop", "starry-sea");
    expect(screen.getAllByText("22:00").length).toBeGreaterThanOrEqual(1);

    // Switch to Sunlit Garden preset
    fireEvent.click(screen.getByRole("button", { name: "Vườn hoa nắng trưa" }));
    expect(root).toHaveAttribute("data-backdrop", "forest-valley");

    // Override backdrop & weather manually
    fireEvent.click(screen.getByRole("button", { name: "Biển đêm" }));
    fireEvent.click(screen.getByRole("button", { name: "Mưa" }));
    expect(root).toHaveAttribute("data-backdrop", "starry-sea");
    expect(root).toHaveAttribute("data-weather", "rain");

    // Toggle resolution to 32PX
    fireEvent.click(screen.getByRole("button", { name: "32PX" }));
    expect(root).toHaveAttribute("data-resolution", "32");
  });

  it("supports click-to-place from palette, flip, scale, layer order, duplicate, delete, undo, and clear", () => {
    const { container } = render(
      <PixelSceneComposer locale="en" defaultPreset="alpine-cabin" animated={false} />,
    );
    const initialCount = COMPOSER_PRESETS[0].items.length;
    const sceneEl = () => container.querySelector('[data-slot="pixel-composed-scene"]')!;
    expect(sceneEl()).toHaveAttribute("data-item-count", String(initialCount));

    // Arm a stamp from the palette and click the canvas stage to place it
    const campfireBtn = container.querySelector('[data-stamp-item="campfire"]')!;
    fireEvent.click(campfireBtn);
    expect(screen.getByText(/Click anywhere on the canvas to place/i)).toBeInTheDocument();

    const stage = container.querySelector('[data-slot="composer-stage"]')!;
    vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 360,
      right: 640,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(stage, { clientX: 320, clientY: 250, pointerId: 1 });
    expect(sceneEl()).toHaveAttribute("data-item-count", String(initialCount + 1));

    // Flip X toggle
    const flipBtn = screen.getByRole("button", { name: "Flip X" });
    fireEvent.click(flipBtn);
    expect(flipBtn).toHaveAttribute("aria-pressed", "true");

    // Scale slider
    const scaleSlider = screen.getByRole("slider", { name: "Scale" });
    fireEvent.change(scaleSlider, { target: { value: "1.6" } });
    expect(scaleSlider).toHaveValue("1.6");

    // Duplicate
    fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
    expect(sceneEl()).toHaveAttribute("data-item-count", String(initialCount + 2));

    // Layer Back & Front
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Front" }));

    // Delete selected
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(sceneEl()).toHaveAttribute("data-item-count", String(initialCount + 1));

    // Undo restores deleted item
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(sceneEl()).toHaveAttribute("data-item-count", String(initialCount + 2));

    // Clear empties scene, Undo brings items back
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(sceneEl()).toHaveAttribute("data-item-count", "0");
    expect(screen.getByText("Canvas is empty")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(sceneEl()).toHaveAttribute("data-item-count", String(initialCount + 2));
  });

  it("supports HTML5 drag-and-drop onto canvas and Copy JSX button", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = render(
      <PixelSceneComposer locale="en" defaultPreset="alpine-cabin" animated={false} />,
    );
    const initialCount = COMPOSER_PRESETS[0].items.length;
    const stage = container.querySelector('[data-slot="composer-stage"]')!;
    vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 360,
      right: 640,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.dragOver(stage, {
      dataTransfer: { dropEffect: "copy" },
    });
    fireEvent.drop(stage, {
      clientX: 200,
      clientY: 220,
      dataTransfer: {
        getData: (mime: string) =>
          mime === "application/x-nibble-stamp" ? "rainbow-arc" : "",
      },
    });

    expect(container.querySelector('[data-slot="pixel-composed-scene"]')).toHaveAttribute(
      "data-item-count",
      String(initialCount + 1),
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy JSX" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("rainbow-arc"));
    expect(await screen.findByText("Copied!")).toBeInTheDocument();
  });

  it("filters palette categories and deletes selected stamp on Delete key", () => {
    const { container } = render(
      <PixelSceneComposer locale="en" defaultPreset="alpine-cabin" animated={false} />,
    );
    const initialCount = COMPOSER_PRESETS[0].items.length;
    expect(container.querySelectorAll("[data-stamp-item]").length).toBe(62);

    fireEvent.click(screen.getByRole("tab", { name: "Buildings" }));
    expect(container.querySelectorAll("[data-stamp-item]").length).toBe(13);

    const root = container.querySelector('[data-slot="pixel-scene-composer"]')!;
    fireEvent.keyDown(root, { key: "Delete" });
    expect(container.querySelector('[data-slot="pixel-composed-scene"]')).toHaveAttribute(
      "data-item-count",
      String(initialCount - 1),
    );
  });

  it("drags placed stamps smoothly with touch-none, ignores secondary pointers, and records undo", () => {
    const { container } = render(
      <PixelSceneComposer locale="en" defaultPreset="alpine-cabin" animated={false} />,
    );
    const stage = container.querySelector('[data-slot="composer-stage"]')!;
    expect(stage.className).toContain("touch-none");
    expect(stage.className).toContain("select-none");

    vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 360,
      right: 640,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Alpine cabin item sits at (33%, 85%) -> (~211px, 306px); grab slightly above bottom anchor
    const startX = 211;
    const startY = 270;
    fireEvent.pointerDown(stage, {
      clientX: startX,
      clientY: startY,
      pointerId: 1,
      button: 0,
      pointerType: "touch",
    });
    expect(stage.getAttribute("data-dragging")).toBe("true");

    // Stray second touch pointer must be ignored
    fireEvent.pointerMove(stage, {
      clientX: 500,
      clientY: 100,
      pointerId: 2,
      pointerType: "touch",
    });
    expect(screen.getByText(/33%, 85%/)).toBeInTheDocument();

    // Primary touch drag moves the stamp
    fireEvent.pointerMove(stage, {
      clientX: startX + 128, // +20%
      clientY: startY - 36,  // -10%
      pointerId: 1,
      pointerType: "touch",
    });
    fireEvent.pointerUp(stage, { pointerId: 1, pointerType: "touch" });
    expect(stage.getAttribute("data-dragging")).toBe("false");
    expect(screen.getByText(/53%, 75%/)).toBeInTheDocument();

    // Undo restores previous coordinates
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByText(/33%, 85%/)).toBeInTheDocument();
  });
});
