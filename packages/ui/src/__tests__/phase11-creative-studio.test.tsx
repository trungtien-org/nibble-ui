import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildAsepriteJson,
  buildPixelSpriteJsx,
  buildSpriteSvg,
  buildSynthJsSnippet,
  createStarterFrames,
  floodFillPixels,
  formatTimerSeconds,
  PixelFocusTimer,
  PixelSoundStudio,
  PixelSpriteEditor,
  playSynthParams,
  SOUND_STUDIO_PRESETS,
  SPRITE_EDITOR_PALETTES,
} from "../blocks";
import { Textarea } from "../components/textarea";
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

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Phase 11 @registry pragmas (self-contained blocks)", () => {
  it.each([
    { file: "pixel-sprite-editor.tsx", name: "pixel-sprite-editor" },
    { file: "pixel-sound-studio.tsx", name: "pixel-sound-studio" },
    { file: "pixel-focus-timer.tsx", name: "pixel-focus-timer" },
  ])("$file has valid @registry pragma and zero ../components or lucide imports", ({ file, name }) => {
    const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
    const pragma = parseRegistryPragma(content);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe(name);
    expect(pragma?.type).toBe("block");
    expect(pragma?.title).toBeTruthy();
    expect(pragma?.description).toBeTruthy();
    expect(pragma?.registryDependencies).toContain("nibble-styles");
    expect(pragma?.registryDependencies).toContain("nibble-provider");
    expect(content).not.toMatch(/from\s+["']\.\.\/components/);
    expect(content).not.toContain("lucide-react");
  });
});

describe("PixelSpriteEditor", () => {
  it("performs BFS flood fill correctly without mutating source", () => {
    const grid = [
      null, null, "#111", null,
      null, "#111", null, null,
      "#111", null, null, null,
      null, null, null, null,
    ];
    const snapshot = [...grid];
    const filled = floodFillPixels(grid, 4, 0, 0, "#ff004d");

    // Top-left connected pocket should be filled
    expect(filled[0]).toBe("#ff004d");
    expect(filled[1]).toBe("#ff004d");
    expect(filled[4]).toBe("#ff004d");
    // Barrier remains untouched
    expect(filled[2]).toBe("#111");
    expect(filled[5]).toBe("#111");
    expect(filled[8]).toBe("#111");
    // Bottom-right pocket stays null
    expect(filled[15]).toBeNull();
    // Original buffer not mutated
    expect(grid).toEqual(snapshot);
  });

  it("exports crisp SVG, PixelSprite JSX, and Aseprite JSON", () => {
    const frames = createStarterFrames("heart", 16);
    expect(frames.length).toBe(2);
    expect(frames[0].length).toBe(256);

    const svg = buildSpriteSvg(frames[0], 16, 128);
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).toContain('viewBox="0 0 16 16"');
    expect(svg).toContain("<rect ");

    const jsx = buildPixelSpriteJsx(frames, 16, 8);
    expect(jsx).toContain("<PixelSprite");
    expect(jsx).toContain("fps={8}");
    expect(jsx).toContain("frames={[");
    expect(jsx).toContain("palette={{");

    const aseprite = JSON.parse(buildAsepriteJson(frames, 16, 6, "heart"));
    expect(aseprite.meta.size).toEqual({ w: 32, h: 16 });
    expect(Object.keys(aseprite.frames)).toHaveLength(2);
    expect(aseprite.meta.frameTags[0]).toMatchObject({ from: 0, to: 1 });
  });

  it("renders editor controls, switches grid size, manages frames, and exports in VI locale", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <NibbleProvider>
        <PixelSpriteEditor locale="vi" />
      </NibbleProvider>,
    );

    expect(screen.getByText("Trình Vẽ Sprite Pixel")).toBeInTheDocument();
    expect(SPRITE_EDITOR_PALETTES.length).toBe(4);

    // Switch grid to 8×8
    fireEvent.click(screen.getByRole("button", { name: "8×8" }));
    expect(screen.getByRole("grid", { name: /8x8/i })).toBeInTheDocument();

    // Add frames up to max 4
    const addBtn = screen.getByRole("button", { name: "+ Frame" });
    fireEvent.click(addBtn);
    fireEvent.click(addBtn);
    expect(screen.getByRole("button", { name: "Frame 4" })).toBeInTheDocument();
    expect(addBtn).toBeDisabled();

    // Delete active frame
    fireEvent.click(screen.getByRole("button", { name: "Xóa" }));
    expect(screen.queryByRole("button", { name: "Frame 4" })).toBeNull();

    // Copy SVG and JSX
    fireEvent.click(screen.getByRole("button", { name: "Copy SVG" }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain('shape-rendering="crispEdges"');

    fireEvent.click(screen.getByRole("button", { name: "Copy JSX" }));
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(writeText.mock.calls[1][0]).toContain("<PixelSprite");
  });
});

describe("PixelSoundStudio", () => {
  it("exposes 8 classic presets and builds standalone JS snippets safely", () => {
    expect(SOUND_STUDIO_PRESETS.map((p) => p.id)).toEqual([
      "jump",
      "coin",
      "laser",
      "explosion",
      "powerup",
      "hit",
      "confirm",
      "blip",
    ]);

    const jumpJs = buildSynthJsSnippet(SOUND_STUDIO_PRESETS[0].params);
    expect(jumpJs).toContain('osc.type = "square"');
    expect(jumpJs).toContain("function playPixelSfx()");

    const noiseJs = buildSynthJsSnippet(
      SOUND_STUDIO_PRESETS.find((p) => p.id === "explosion")!.params,
    );
    expect(noiseJs).toContain("createBuffer");

    // jsdom has no AudioContext by default → graceful false fallback
    expect(playSynthParams(SOUND_STUDIO_PRESETS[0].params)).toBe(false);
  });

  it("switches presets, waveforms, randomizes, and copies JS snippet", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const onChange = vi.fn();
    render(
      <NibbleProvider>
        <PixelSoundStudio locale="en" onChange={onChange} />
      </NibbleProvider>,
    );

    expect(screen.getByText("Pixel Sound Studio")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Oscilloscope/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Laser" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ waveform: "sawtooth", startFreq: 1420 }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Noise" }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ waveform: "noise" }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Randomize" }));
    expect(onChange).toHaveBeenCalledTimes(3);

    fireEvent.click(screen.getByRole("button", { name: "Copy JS" }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain("function playPixelSfx()");
  });
});

describe("PixelFocusTimer", () => {
  it("formats timer seconds accurately", () => {
    expect(formatTimerSeconds(1500)).toBe("25:00");
    expect(formatTimerSeconds(65)).toBe("01:05");
    expect(formatTimerSeconds(-5)).toBe("00:00");
  });

  it("counts down, switches visuals/modes, fires onComplete, and increments sessions", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    const { container } = render(
      <NibbleProvider>
        <PixelFocusTimer
          durations={{ focus: 3, short: 2, long: 5 }}
          onComplete={onComplete}
        />
      </NibbleProvider>,
    );

    const display = () => container.querySelector('[data-slot="focus-timer-display"]');
    expect(display()).toHaveTextContent("00:03");
    expect(screen.getByText("0")).toBeInTheDocument();

    // Switch visual to candle
    fireEvent.click(screen.getByRole("button", { name: "Candle" }));
    const canvas = screen.getByRole("img", { name: /Candle/i });
    expect(canvas).toHaveAttribute("data-visual", "candle");

    // Start countdown to completion
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => {
      vi.advanceTimersByTime(3100);
    });

    expect(display()).toHaveTextContent("00:00");
    expect(screen.getByText("Session complete! Time to recharge.")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledWith("focus", 1);

    // Switch to Short Break and reset
    fireEvent.click(screen.getByRole("button", { name: /Short Break/i }));
    expect(display()).toHaveTextContent("00:02");
  });
});

describe("Textarea segmented pixel counter", () => {
  it("renders 16 pixel segments shifting accent -> warning (>80%) -> danger (>=95%)", () => {
    render(
      <Textarea
        maxLength={100}
        showCount
        defaultValue={"a".repeat(40)}
        placeholder="Notes"
      />,
    );

    const textarea = screen.getByPlaceholderText("Notes");
    const meter = screen.getByRole("progressbar", { name: "Character limit" });
    const segments = meter.querySelectorAll("span");
    expect(segments).toHaveLength(16);
    expect(screen.getByText("40/100")).toBeInTheDocument();
    expect(meter.querySelectorAll('[data-filled="true"]')).toHaveLength(7);
    expect(meter.querySelector('[data-filled="true"]')).toHaveAttribute(
      "data-tone",
      "accent",
    );

    // Warning > 80%
    fireEvent.change(textarea, { target: { value: "a".repeat(85) } });
    expect(screen.getByText("85/100")).toBeInTheDocument();
    expect(meter.querySelector('[data-filled="true"]')).toHaveAttribute(
      "data-tone",
      "warning",
    );

    // Danger >= 95%
    fireEvent.change(textarea, { target: { value: "a".repeat(96) } });
    expect(screen.getByText("96/100")).toBeInTheDocument();
    expect(meter.querySelector('[data-filled="true"]')).toHaveAttribute(
      "data-tone",
      "danger",
    );
  });

  it("supports showCounter alias and stays backwards-compatible when disabled", () => {
    const { rerender } = render(
      <Textarea maxLength={50} placeholder="Plain" />,
    );
    expect(screen.queryByRole("progressbar")).toBeNull();

    rerender(
      <Textarea maxLength={50} showCounter value="hi" onChange={() => {}} placeholder="Plain" />,
    );
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByText("2/50")).toBeInTheDocument();
  });
});
