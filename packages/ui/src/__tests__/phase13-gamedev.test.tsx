import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildTilemapJson,
  computeAutoTileMask,
  generatePixelIslandMap,
  PixelTilemapEditor,
  TILEMAP_TERRAINS,
  type TilemapTerrainId,
} from "../blocks/pixel-tilemap-editor";
import {
  buildTurntableAsepriteJson,
  drawTurntableCharacterFrame,
  PixelSpriteTurntable,
  TURNTABLE_ANIMATIONS,
  TURNTABLE_CLASSES,
  TURNTABLE_DIRECTION_DEGREES,
  TURNTABLE_DIRECTIONS,
  TURNTABLE_PALETTES,
  TURNTABLE_WEAPONS,
} from "../blocks/pixel-sprite-turntable";
import * as soundLib from "../lib/sound";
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

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  return writeText;
}

function createMockCanvasContext() {
  const ops: { x: number; y: number; w: number; h: number; fillStyle: string }[] = [];
  const state = {
    imageSmoothingEnabled: true,
    fillStyle: "#000000",
    fillRect(x: number, y: number, w: number, h: number) {
      ops.push({ x, y, w, h, fillStyle: String(state.fillStyle) });
    },
    clearRect: vi.fn(),
  };
  return { ctx: state as unknown as CanvasRenderingContext2D, ops };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Phase 13A @registry pragmas (Game-Dev Pixel Studios)", () => {
  it.each([
    { file: "pixel-tilemap-editor.tsx", name: "pixel-tilemap-editor" },
    { file: "pixel-sprite-turntable.tsx", name: "pixel-sprite-turntable" },
  ])(
    "$file has valid @registry pragma with registryDependencies and zero ../components or lucide imports",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toBe("clsx,tailwind-merge");
      expect(pragma?.registryDependencies).toBe("nibble-styles,nibble-provider");
      expect(pragma?.registryDeps).toBeUndefined();
      expect(content).not.toContain("registryDeps=");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});

describe("PixelTilemapEditor pure helpers", () => {
  it("exposes all 5 terrain definitions with bilingual labels", () => {
    expect(TILEMAP_TERRAINS.map((t) => t.id)).toEqual([
      "water",
      "sand",
      "grass",
      "path",
      "cliff",
    ]);
    for (const t of TILEMAP_TERRAINS) {
      expect(t.label.topdown.en).toBeTruthy();
      expect(t.label.topdown.vi).toBeTruthy();
      expect(t.label.sidescroller.en).toBeTruthy();
      expect(t.label.sidescroller.vi).toBeTruthy();
    }
  });

  it("computes accurate 4-bit Wang cardinal auto-tile masks", () => {
    const grid: TilemapTerrainId[][] = [
      ["water", "grass", "water"],
      ["grass", "grass", "grass"],
      ["water", "grass", "water"],
    ];
    // Center grass connected on all 4 cardinal sides -> 1+2+4+8 = 15
    expect(computeAutoTileMask(grid, 1, 1)).toBe(15);
    // North grass only connects South -> 4
    expect(computeAutoTileMask(grid, 1, 0)).toBe(4);
    // East grass only connects West -> 8
    expect(computeAutoTileMask(grid, 2, 1)).toBe(8);
    // Isolated single grass tile -> 0
    const isolated: TilemapTerrainId[][] = [
      ["water", "water", "water"],
      ["water", "grass", "water"],
      ["water", "water", "water"],
    ];
    expect(computeAutoTileMask(isolated, 1, 1)).toBe(0);

    // Corner grass with N+E neighbors -> 1 | 2 = 3
    const corner: TilemapTerrainId[][] = [
      ["water", "grass", "water"],
      ["water", "grass", "grass"],
      ["water", "water", "water"],
    ];
    expect(computeAutoTileMask(corner, 1, 1)).toBe(3);

    // Grass stays connected under adjacent path and cliff
    const layered: TilemapTerrainId[][] = [
      ["water", "cliff", "water"],
      ["path", "grass", "water"],
      ["water", "water", "water"],
    ];
    expect(computeAutoTileMask(layered, 1, 1)).toBe(1 | 8);
    // Path only connects to path
    expect(computeAutoTileMask(layered, 0, 1)).toBe(0);
    // Water out-of-bounds connects seamlessly
    expect(computeAutoTileMask(layered, 2, 0)).toBe(1 | 2 | 4);
  });

  it("generates deterministic island and sidescroller maps per seed", () => {
    const a = generatePixelIslandMap(16, 10, 101, "topdown");
    const b = generatePixelIslandMap(16, 10, 101, "topdown");
    const c = generatePixelIslandMap(16, 10, 202, "topdown");

    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a).toHaveLength(10);
    expect(a[0]).toHaveLength(16);

    const flatTop = new Set(a.flat());
    expect(flatTop.has("water")).toBe(true);
    expect(flatTop.has("grass")).toBe(true);
    expect(flatTop.has("cliff")).toBe(true);

    const side = generatePixelIslandMap(16, 10, 42, "sidescroller");
    const flatSide = new Set(side.flat());
    expect(flatSide.has("water")).toBe(true); // sky
    expect(flatSide.has("grass")).toBe(true); // turf
    expect(flatSide.has("path")).toBe(true); // bridge
    expect(flatSide.has("cliff")).toBe(true); // stone
  });

  it("serializes grid & auto-tile masks with buildTilemapJson", () => {
    const map = generatePixelIslandMap(8, 6, 7, "topdown");
    const json = buildTilemapJson(map, "topdown", 7);

    expect(json.version).toBe(1);
    expect(json.format).toBe("nibble-tilemap-v1");
    expect(json.width).toBe(8);
    expect(json.height).toBe(6);
    expect(json.tileSize).toBe(16);
    expect(json.seed).toBe(7);
    expect(json.tiles).toHaveLength(6);
    expect(json.autoTileMasks).toHaveLength(6);
    expect(json.autoTileMasks[0]).toHaveLength(8);
  });
});

describe("PixelTilemapEditor component", () => {
  it("supports mode switching, painting, flood fill, undo, seed generation, grid toggle, and exports", async () => {
    const writeText = mockClipboard();
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockImplementation(() => true);
    const onChange = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <PixelTilemapEditor
          width={8}
          height={6}
          defaultSeed={42}
          onChange={onChange}
        />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-tilemap-editor"]')!;
    const canvas = container.querySelector('[data-slot="tilemap-canvas"]') as HTMLCanvasElement;
    expect(root).toHaveAttribute("data-view-mode", "topdown");
    expect(canvas.width).toBe(8 * 16);
    expect(canvas.height).toBe(6 * 16);

    // Mock canvas bounding rect so pointer coordinates map accurately
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 160,
      height: 120,
      right: 160,
      bottom: 120,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    // Hover displays Wang mask readout
    fireEvent.pointerMove(canvas, { clientX: 5, clientY: 5 });
    expect(container.querySelector('[data-slot="tilemap-mask-readout"]')).toHaveTextContent(
      "(0,0)",
    );

    // Select Cliff and paint cell (0,0) (guaranteed water on 8x6 island)
    fireEvent.click(screen.getByRole("button", { name: "Cliff" }));
    fireEvent.pointerDown(canvas, { clientX: 5, clientY: 5 });
    fireEvent.pointerUp(canvas);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0][0][0]).toBe("cliff");
    expect(screen.getByRole("button", { name: /Undo \(1\)/i })).toBeEnabled();

    // Undo restores previous map
    fireEvent.click(screen.getByRole("button", { name: /Undo \(1\)/i }));
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][0][0][0]).toBe("water");
    expect(screen.getByRole("button", { name: /Undo \(0\)/i })).toBeDisabled();

    // Flood fill corner water with sand
    fireEvent.click(screen.getByRole("button", { name: "Fill" }));
    fireEvent.click(screen.getByRole("button", { name: "Sand" }));
    fireEvent.pointerDown(canvas, { clientX: 5, clientY: 5 });
    expect(onChange.mock.calls[2][0][0][0]).toBe("sand");

    // Eraser selects cleanly and clears tile back to water
    fireEvent.click(screen.getByRole("button", { name: "Eraser" }));
    fireEvent.pointerDown(canvas, { clientX: 5, clientY: 5 });
    fireEvent.pointerUp(canvas);
    expect(onChange.mock.calls[3][0][0][0]).toBe("water");

    // Toggle grid overlay
    const gridBtn = screen.getByRole("button", { name: "Grid" });
    expect(gridBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(gridBtn);
    expect(gridBtn).toHaveAttribute("aria-pressed", "true");

    // Switch to Sidescroller mode
    fireEvent.click(screen.getByRole("button", { name: "Sidescroller" }));
    expect(root).toHaveAttribute("data-view-mode", "sidescroller");

    // Generate new island seed
    fireEvent.click(screen.getByRole("button", { name: "Generate Island" }));
    expect(root.getAttribute("data-seed")).not.toBe("42");
    expect(screen.getByRole("status")).toHaveTextContent(/Generated seed #/i);

    // Copy JSON
    fireEvent.click(screen.getByRole("button", { name: "Copy JSON" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const parsed = JSON.parse(writeText.mock.calls[0][0]);
    expect(parsed.format).toBe("nibble-tilemap-v1");
    expect(parsed.autoTileMasks).toHaveLength(6);
    expect(await screen.findByRole("status")).toHaveTextContent("Copied tilemap JSON!");

    // Download PNG feedback
    fireEvent.click(screen.getByRole("button", { name: "Download PNG" }));
    expect(screen.getByRole("status")).toHaveTextContent("Downloaded PNG map!");
    expect(soundSpy).toHaveBeenCalled();
  });

  it("renders Vietnamese labels when locale='vi'", () => {
    render(<PixelTilemapEditor locale="vi" />);
    expect(screen.getByText("Trình Vẽ Bản Đồ Pixel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Từ trên" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đi cảnh" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tạo đảo ngẫu nhiên" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tải PNG" })).toBeInTheDocument();
  });
});

describe("PixelSpriteTurntable pure helpers", () => {
  it("exports 8 directions with degrees, 4 animations, 3 classes, 4 palettes, and 3 weapons", () => {
    expect(TURNTABLE_DIRECTIONS).toEqual(["S", "SW", "W", "NW", "N", "NE", "E", "SE"]);
    expect(TURNTABLE_DIRECTION_DEGREES.S).toBe(0);
    expect(TURNTABLE_DIRECTION_DEGREES.N).toBe(180);
    expect(TURNTABLE_DIRECTION_DEGREES.SE).toBe(315);
    expect(TURNTABLE_ANIMATIONS).toEqual(["idle", "walk", "run", "attack"]);
    expect(TURNTABLE_CLASSES).toEqual(["knight", "mage", "ranger"]);
    expect(TURNTABLE_PALETTES.map((p) => p.id)).toEqual([
      "crimson-guard",
      "emerald-sage",
      "cobalt-drift",
      "gold-paladin",
    ]);
    expect(TURNTABLE_WEAPONS).toEqual(["blade", "staff", "blaster"]);
  });

  it("draws distinct pixel frames across all 8 directions, animations, classes, palettes & weapons", () => {
    const snapshots = new Set<string>();

    for (const direction of TURNTABLE_DIRECTIONS) {
      const { ctx, ops } = createMockCanvasContext();
      drawTurntableCharacterFrame(ctx, {
        direction,
        animation: "idle",
        frame: 0,
        characterClass: "knight",
        palette: "crimson-guard",
        weapon: "blade",
      });
      expect(ops.length).toBeGreaterThan(20);
      snapshots.add(JSON.stringify(ops));
    }
    // Every direction yields distinct pixel output
    expect(snapshots.size).toBe(8);

    // Smoke-test all animations × frames × classes × weapons
    for (const characterClass of TURNTABLE_CLASSES) {
      for (const weapon of TURNTABLE_WEAPONS) {
        for (const animation of TURNTABLE_ANIMATIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const { ctx, ops } = createMockCanvasContext();
            drawTurntableCharacterFrame(ctx, {
              direction: "SE",
              animation,
              frame,
              characterClass,
              palette: "cobalt-drift",
              weapon,
              scale: 2,
            });
            expect(ops.length).toBeGreaterThan(15);
          }
        }
      }
    }
  });

  it("builds valid Aseprite JSON covering all 8 directions × 4 frames", () => {
    const manifest = buildTurntableAsepriteJson({
      characterClass: "mage",
      palette: "emerald-sage",
      weapon: "staff",
      animation: "attack",
      fps: 8,
    });

    expect(Object.keys(manifest.frames)).toHaveLength(32);
    expect(manifest.meta.format).toBe("RGBA8888");
    expect(manifest.meta.size).toEqual({ w: 256, h: 128 });
    expect(manifest.meta.frameTags).toHaveLength(8);
    expect(manifest.meta.frameTags[0]).toEqual({
      name: "attack_S",
      from: 0,
      to: 3,
      direction: "forward",
    });
    expect(manifest.frames["mage-S-attack-0.png"].duration).toBe(125);
    expect(manifest.frames["mage-SE-attack-3.png"].frame).toEqual({
      x: 7 * 32,
      y: 3 * 32,
      w: 32,
      h: 32,
    });
  });
});

describe("PixelSpriteTurntable component", () => {
  it("supports compass & Prev/Next rotation, outfit/palette/weapon/anim swaps, auto-rotate, and exports", async () => {
    const writeText = mockClipboard();
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockImplementation(() => true);
    const onConfigChange = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <PixelSpriteTurntable
          defaultDirection="S"
          defaultPlaying={false}
          onConfigChange={onConfigChange}
        />
      </NibbleProvider>,
    );

    const root = container.querySelector('[data-slot="pixel-sprite-turntable"]')!;
    const badge = container.querySelector('[data-slot="turntable-angle-badge"]')!;
    const stage = container.querySelector('[data-slot="turntable-stage-canvas"]')!;
    expect(root).toHaveAttribute("data-direction", "S");
    expect(badge).toHaveTextContent("S · 0°");
    expect(stage).toHaveAttribute("data-anim-active", "false");

    // Prev wraps from S (0°) to SE (315°)
    fireEvent.click(screen.getByRole("button", { name: /Prev/i }));
    expect(root).toHaveAttribute("data-direction", "SE");
    expect(badge).toHaveTextContent("SE · 315°");

    // Next wraps back to S (0°)
    fireEvent.click(screen.getByRole("button", { name: /Next/i }));
    expect(root).toHaveAttribute("data-direction", "S");

    // Select N from clickable 8-angle strip
    fireEvent.click(screen.getAllByRole("button", { name: "N 180°" })[1] ?? screen.getAllByRole("button", { name: "N 180°" })[0]);
    expect(root).toHaveAttribute("data-direction", "N");
    expect(badge).toHaveTextContent("N · 180°");

    // Toggle Auto-Rotate on -> viewport loop activates
    const autoBtn = screen.getByRole("button", { name: "Auto" });
    fireEvent.click(autoBtn);
    expect(autoBtn).toHaveAttribute("aria-pressed", "true");
    expect(stage).toHaveAttribute("data-anim-active", "true");

    // Outfit / Palette / Weapon / Animation swaps
    fireEvent.click(screen.getByRole("button", { name: "Mage" }));
    expect(root).toHaveAttribute("data-class", "mage");

    fireEvent.click(screen.getByRole("button", { name: "Staff" }));
    expect(root).toHaveAttribute("data-weapon", "staff");

    fireEvent.click(screen.getByRole("button", { name: /Gold Paladin/i }));
    expect(root).toHaveAttribute("data-palette", "gold-paladin");

    fireEvent.click(screen.getByRole("button", { name: "Attack" }));
    expect(root).toHaveAttribute("data-animation", "attack");

    fireEvent.click(screen.getByRole("button", { name: "12" }));

    expect(onConfigChange).toHaveBeenCalled();

    // Copy Aseprite JSON
    fireEvent.click(screen.getByRole("button", { name: "Copy Aseprite JSON" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const json = JSON.parse(writeText.mock.calls[0][0]);
    expect(Object.keys(json.frames)).toHaveLength(32);
    expect(json.meta.metaInfo.characterClass).toBe("mage");
    expect(json.meta.metaInfo.palette).toBe("gold-paladin");
    expect(json.meta.metaInfo.weapon).toBe("staff");
    expect(json.meta.metaInfo.animation).toBe("attack");
    expect(await screen.findByRole("status")).toHaveTextContent("Copied Aseprite JSON!");

    // Download Sprite Sheet PNG feedback
    fireEvent.click(screen.getByRole("button", { name: "Download Sprite Sheet PNG" }));
    expect(screen.getByRole("status")).toHaveTextContent("Downloaded 8×4 sprite sheet!");
    expect(soundSpy).toHaveBeenCalled();
  });

  it("renders Vietnamese labels when locale='vi'", () => {
    render(<PixelSpriteTurntable locale="vi" />);
    expect(screen.getByText("Bàn Xoay Sprite 8 Hướng")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hiệp sĩ" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pháp sư" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tải Sprite Sheet PNG" })).toBeInTheDocument();
  });
});
