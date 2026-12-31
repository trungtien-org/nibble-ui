import fs from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PixelStampSprite, exportStampTransparentPng } from "../blocks/pixel-stamp-sprite";
import { PIXEL_STAMP_CATALOG } from "../lib/pixel-stamps";

const BLOCK_PATH = path.resolve(__dirname, "../blocks/pixel-stamp-sprite.tsx");

describe("PixelStampSprite", () => {
  it("declares a registry block pragma and stays free of cross-component imports", () => {
    const source = fs.readFileSync(BLOCK_PATH, "utf8");
    expect(source).toContain('name="pixel-stamp-sprite"');
    expect(source).toContain('type="block"');
    expect(source).toContain('title="Pixel Stamp Sprite"');
    expect(source).not.toMatch(/from\s+["']\.\.\/components/);
    expect(source).not.toContain("lucide-react");
  });

  it("renders a transparent canvas sprite for a new mountain and fish stamp", () => {
    const { container } = render(
      <PixelStampSprite id="koi-kohaku" size={96} hour={11} animated={false} checkerboard />,
    );
    const root = container.querySelector('[data-slot="pixel-stamp-sprite"]');
    expect(root).toHaveAttribute("data-stamp", "koi-kohaku");
    expect(root).toHaveAttribute("data-category", "fish");
    expect(root).toHaveAttribute("data-checkerboard", "true");
    const canvas = container.querySelector("canvas");
    expect(canvas).toHaveAttribute("width", "64");
    expect(canvas).toHaveStyle({ imageRendering: "pixelated" });
    expect(PIXEL_STAMP_CATALOG.some((meta) => meta.id === "karst-spire")).toBe(true);
    expect(PIXEL_STAMP_CATALOG.some((meta) => meta.id === "sakura-petal-path")).toBe(true);
  });

  it("exports a transparent PNG data URL when canvas supports toDataURL", () => {
    expect(exportStampTransparentPng("fuji-volcano")).toBeNull();
    const mockCtx = {
      imageSmoothingEnabled: true,
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      createImageData: vi.fn((w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
      })),
      putImageData: vi.fn(),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.toDataURL = vi.fn(() => "data:image/png;base64,FAKE");
    try {
      expect(
        exportStampTransparentPng("koi-kohaku", { scale: 4, hour: 18, resolution: 64 }),
      ).toBe("data:image/png;base64,FAKE");
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      HTMLCanvasElement.prototype.toDataURL = origToDataURL;
    }
  });
});
