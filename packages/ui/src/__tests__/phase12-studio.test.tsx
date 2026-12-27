import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildCssPaletteVars,
  buildExportManifest,
  buildGplPalette,
  composePixelPrompt,
  DEFAULT_PIXEL_CHECKLIST,
  PIXEL_PROMPT_TEMPLATES,
  PIXEL_STUDIO_PALETTES,
  PixelExportPanel,
  PixelPalettePicker,
  PixelProjectChecklist,
  PixelPromptLibrary,
} from "../blocks/phase12-studio";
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

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Phase 12B @registry pragmas (self-contained studio blocks)", () => {
  it.each([
    { file: "pixel-palette-picker.tsx", name: "pixel-palette-picker" },
    { file: "pixel-export-panel.tsx", name: "pixel-export-panel" },
    { file: "pixel-project-checklist.tsx", name: "pixel-project-checklist" },
    { file: "pixel-prompt-library.tsx", name: "pixel-prompt-library" },
  ])(
    "$file has valid @registry pragma and zero ../components or lucide imports",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toContain("clsx");
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});

describe("PixelPalettePicker", () => {
  it("provides 6 curated 5-color palettes and formats GPL/CSS exports", () => {
    expect(PIXEL_STUDIO_PALETTES.map((p) => p.id)).toEqual([
      "gameboy-dmg",
      "pico-8-sunset",
      "sakura-dusk",
      "cyber-neon",
      "alpine-dawn",
      "cozy-paper",
    ]);
    for (const preset of PIXEL_STUDIO_PALETTES) {
      expect(preset.colors).toHaveLength(5);
    }

    const gpl = buildGplPalette(["#0f380f", "#306230", "#618c3c", "#9bbc0f", "#e0f8cf"], "DMG");
    expect(gpl).toContain("GIMP Palette");
    expect(gpl).toContain("Name: DMG");
    expect(gpl).toContain("Columns: 5");
    expect(gpl).toContain(" 15  56  15\tink");
    expect(gpl).toContain("224 248 207\taccent");

    const css = buildCssPaletteVars(["#111111", "#222222", "#333333", "#444444", "#555555"], "--demo");
    expect(css).toContain(":root {");
    expect(css).toContain("--demo-ink: #111111;");
    expect(css).toContain("--demo-accent: #555555;");
  });

  it("recolors live sprite SVG on preset & swatch change, switches sprites, and copies CSS/JSON", async () => {
    const writeText = mockClipboard();
    const onColorsChange = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <PixelPalettePicker
          defaultPreset="gameboy-dmg"
          onColorsChange={onColorsChange}
        />
      </NibbleProvider>,
    );

    const svg = () => container.querySelector('[data-slot="palette-sprite-svg"]')!;
    expect(svg()).toHaveAttribute("data-sprite", "slime-hero");
    expect(svg().innerHTML.toLowerCase()).toContain("#0f380f");

    // Switch sprite
    fireEvent.click(screen.getByRole("button", { name: "Star" }));
    expect(svg()).toHaveAttribute("data-sprite", "star-lantern");

    fireEvent.click(screen.getByRole("button", { name: "Mini" }));
    expect(svg()).toHaveAttribute("data-sprite", "mini-pagoda");

    // Switch preset -> live SVG updates
    fireEvent.click(screen.getByRole("button", { name: /Cyber Neon/i }));
    expect(onColorsChange).toHaveBeenCalledWith(PIXEL_STUDIO_PALETTES[3].colors);
    expect(svg().innerHTML.toLowerCase()).toContain("#ff2a85");

    // Edit swatch color directly
    const accentInput = screen.getByLabelText("Accent color");
    fireEvent.change(accentInput, { target: { value: "#00ffaa" } });
    expect(svg().innerHTML.toLowerCase()).toContain("#00ffaa");
    expect(screen.getByText("Custom")).toBeInTheDocument();

    // Reset preset restores Cyber Neon
    fireEvent.click(screen.getByRole("button", { name: "Reset Preset" }));
    expect(svg().innerHTML.toLowerCase()).toContain("#ff2a85");

    // Copy CSS and JSON
    fireEvent.click(screen.getByRole("button", { name: "Copy CSS" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(writeText.mock.calls[0][0]).toContain("--nb-pal-ink:");
    expect(await screen.findByRole("status")).toHaveTextContent("Copied CSS vars!");

    fireEvent.click(screen.getByRole("button", { name: "Copy JSON" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(2);
    });
    expect(JSON.parse(writeText.mock.calls[1][0]).colors).toHaveLength(5);
    expect(await screen.findByRole("status")).toHaveTextContent("Copied JSON palette!");

    // Download .gpl feedback
    fireEvent.click(screen.getByRole("button", { name: "Download .gpl" }));
    expect(screen.getByRole("status")).toHaveTextContent("Downloaded .gpl!");
  });

  it("supports controlled colors and Vietnamese locale", () => {
    const onColorsChange = vi.fn();
    render(
      <NibbleProvider>
        <PixelPalettePicker
          locale="vi"
          colors={["#000000", "#333333", "#666666", "#999999", "#ff0000"]}
          onColorsChange={onColorsChange}
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("Bộ Phối Bảng Màu Pixel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tải .gpl" })).toBeInTheDocument();
    expect(screen.getByText("#FF0000")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Viền đậm color"), {
      target: { value: "#121212" },
    });
    expect(onColorsChange).toHaveBeenCalledWith([
      "#121212",
      "#333333",
      "#666666",
      "#999999",
      "#ff0000",
    ]);
  });
});

describe("PixelExportPanel", () => {
  it("builds valid manifests for PNG, SVG, CSS, and JSON", () => {
    const base = {
      filename: "hero.png",
      scale: 4 as const,
      baseWidth: 32,
      baseHeight: 32,
      transparent: true,
      crispEdges: true,
      bayerDither: true,
      includeMetadata: true,
    };

    const png = JSON.parse(buildExportManifest({ ...base, format: "png" }));
    expect(png.dimensions).toBe("128x128");
    expect(png.resampling).toBe("nearest-neighbor");
    expect(png.dither).toBe("bayer-4x4");

    const svg = buildExportManifest({ ...base, format: "svg" });
    expect(svg).toContain('width="128"');
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).toContain("<metadata>");

    const css = buildExportManifest({ ...base, format: "css" });
    expect(css).toContain("image-rendering: pixelated;");
    expect(css).toContain("Bayer 4x4");

    const json = JSON.parse(buildExportManifest({ ...base, format: "json" }));
    expect(json.outputSize).toEqual({ w: 128, h: 128 });
    expect(json.meta.app).toBe("nibble-ui");
  });

  it("updates dimensions, auto-updates extension, toggles options, copies, and fires onExport", async () => {
    const writeText = mockClipboard();
    const onExport = vi.fn();

    render(
      <NibbleProvider>
        <PixelExportPanel baseWidth={32} baseHeight={32} onExport={onExport} />
      </NibbleProvider>,
    );

    expect(screen.getByText(/32×32 → 128×128 px/)).toBeInTheDocument();

    // Scale 8x -> 256×256 px
    fireEvent.click(screen.getByRole("button", { name: "8x" }));
    expect(screen.getByText(/32×32 → 256×256 px/)).toBeInTheDocument();

    // Switch format to SVG -> extension updates
    fireEvent.click(screen.getByRole("button", { name: "svg" }));
    const filenameInput = screen.getByDisplayValue("sprite-hero.svg");
    expect(filenameInput).toBeInTheDocument();

    // Toggle Bayer dither hint
    const ditherCheckbox = screen.getByRole("checkbox", { name: /Bayer 4×4/i });
    fireEvent.click(ditherCheckbox);
    expect(ditherCheckbox).toHaveAttribute("aria-checked", "true");

    // Copy config
    fireEvent.click(screen.getByRole("button", { name: "Copy Config" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(writeText.mock.calls[0][0]).toContain("<svg");
    expect(await screen.findByRole("status")).toHaveTextContent("Copied!");

    // Export callback
    fireEvent.click(screen.getByRole("button", { name: /Export \.svg/i }));
    expect(onExport).toHaveBeenCalledWith(
      expect.objectContaining({
        filename: "sprite-hero.svg",
        format: "svg",
        scale: 8,
        bayerDither: true,
      }),
    );
  });

  it("renders Vietnamese labels cleanly", () => {
    render(
      <NibbleProvider>
        <PixelExportPanel locale="vi" />
      </NibbleProvider>,
    );

    expect(screen.getByText("Bảng Xuất Tệp Pixel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sao chép cấu hình" })).toBeInTheDocument();
  });
});

describe("PixelProjectChecklist", () => {
  it("filters by stage, toggles items, adds/removes tasks, resets, and celebrates 100% completion", () => {
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockReturnValue(true);

    render(
      <NibbleProvider defaultSoundEnabled>
        <PixelProjectChecklist
          defaultItems={[
            { id: "a", stage: "sketch", title: "Draft outline", done: true },
            { id: "b", stage: "export", title: "Export sheet", done: false },
          ]}
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("1 / 2 DONE")).toBeInTheDocument();
    expect(screen.getByText("50% XP")).toBeInTheDocument();

    // Filter to export stage
    fireEvent.click(screen.getByRole("button", { name: "Export (1)" }));
    expect(screen.queryByText("Draft outline")).toBeNull();
    expect(screen.getByText("Export sheet")).toBeInTheDocument();

    // Complete final item -> 100% + levelup sound!
    fireEvent.click(screen.getByRole("checkbox", { name: "Export sheet" }));
    expect(screen.getByText("2 / 2 DONE")).toBeInTheDocument();
    expect(screen.getByText("100% XP")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Quest Complete!");
    expect(soundSpy).toHaveBeenCalledWith("levelup");

    // Switch back to All and add a task
    fireEvent.click(screen.getByRole("button", { name: "All (2)" }));
    const input = screen.getByPlaceholderText("Add a checklist task...");
    fireEvent.change(input, { target: { value: "Verify palette ramp" } });
    fireEvent.change(screen.getByLabelText("Task stage"), {
      target: { value: "palette" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Task" }));
    expect(screen.getByText("Verify palette ramp")).toBeInTheDocument();
    expect(screen.getByText("2 / 3 DONE")).toBeInTheDocument();

    // Remove the newly added item
    fireEvent.click(screen.getByRole("button", { name: "Remove Verify palette ramp" }));
    expect(screen.queryByText("Verify palette ramp")).toBeNull();

    // Reset restores defaults passed in defaultItems
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText("1 / 2 DONE")).toBeInTheDocument();
  });

  it("exposes default checklist items across all 4 stages and supports VI locale", () => {
    expect(DEFAULT_PIXEL_CHECKLIST.length).toBeGreaterThanOrEqual(8);
    expect(new Set(DEFAULT_PIXEL_CHECKLIST.map((i) => i.stage))).toEqual(
      new Set(["sketch", "palette", "animate", "export"]),
    );

    const onItemsChange = vi.fn();
    render(
      <NibbleProvider>
        <PixelProjectChecklist
          locale="vi"
          items={[{ id: "1", stage: "sketch", title: "Draft", titleVi: "Phác thảo", done: false }]}
          onItemsChange={onItemsChange}
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("Danh Sách Kiểm Tra Dự Án")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Phác thảo" }));
    expect(onItemsChange).toHaveBeenCalledWith([
      expect.objectContaining({ id: "1", done: true }),
    ]);
  });
});

describe("PixelPromptLibrary", () => {
  it("contains 8 templates across 4 categories with skill slugs and composes prompts", () => {
    expect(PIXEL_PROMPT_TEMPLATES).toHaveLength(8);
    expect(new Set(PIXEL_PROMPT_TEMPLATES.map((t) => t.category))).toEqual(
      new Set(["landscape", "sprite", "lighting", "ui"]),
    );
    for (const tpl of PIXEL_PROMPT_TEMPLATES) {
      expect(tpl.skillSlug).toMatch(/^nbl-/);
    }

    const promptEn = composePixelPrompt(PIXEL_PROMPT_TEMPLATES[0], {
      bitDepth: "32-bit",
      lighting: "midnight",
      dithering: "bayer-4x4",
      palette: "neon-tokyo",
    });
    expect(promptEn).toContain("32-BIT");
    expect(promptEn).toContain("nbl-pixel-dither");
    expect(promptEn).toContain("Bayer 4×4");
    expect(promptEn).toContain("Neon Tokyo");

    const promptVi = composePixelPrompt(
      PIXEL_PROMPT_TEMPLATES[0],
      {
        bitDepth: "16-bit",
        lighting: "dawn",
        dithering: "clean-cel",
        palette: "sakura",
      },
      "vi",
    );
    expect(promptVi).toContain("ánh sáng:");
    expect(promptVi).toContain("Sakura");
  });

  it("filters by category & search, updates modifiers, allows editing, and copies prompt", async () => {
    const writeText = mockClipboard();
    const onSelectPrompt = vi.fn();

    render(
      <NibbleProvider>
        <PixelPromptLibrary onSelectPrompt={onSelectPrompt} />
      </NibbleProvider>,
    );

    const textarea = screen.getByLabelText("Composed Prompt") as HTMLTextAreaElement;
    expect(textarea.value).toContain("16-BIT");

    // Change modifiers
    fireEvent.click(screen.getByRole("button", { name: "64-bit" }));
    fireEvent.click(screen.getByRole("button", { name: "Midnight" }));
    fireEvent.click(screen.getByRole("button", { name: "GameBoy" }));
    expect(textarea.value).toContain("64-BIT");
    expect(textarea.value).toContain("midnight");
    expect(textarea.value).toContain("GameBoy");

    // Filter by category
    fireEvent.click(screen.getByRole("button", { name: "UI" }));
    expect(screen.getByText("Quest HUD Window")).toBeInTheDocument();
    expect(screen.queryByText("Cloud Ridge Shrine")).toBeNull();

    // Search filter
    const searchInput = screen.getByPlaceholderText("Search templates or skill slug...");
    fireEvent.change(searchInput, { target: { value: "terminal" } });
    expect(screen.getByText("Agent Terminal Card")).toBeInTheDocument();
    expect(screen.queryByText("Quest HUD Window")).toBeNull();

    // Select filtered template
    fireEvent.click(screen.getByText("Agent Terminal Card"));
    expect(textarea.value).toContain("nbl-agent-ui-pixel");

    // Manual edit + sync back
    fireEvent.change(textarea, { target: { value: "Custom edited prompt" } });
    expect(textarea.value).toBe("Custom edited prompt");

    // Copy prompt fires clipboard + callback
    fireEvent.click(screen.getByRole("button", { name: "Copy Prompt" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("Custom edited prompt");
      expect(onSelectPrompt).toHaveBeenCalledWith(
        "Custom edited prompt",
        expect.objectContaining({ id: "agent-terminal-card" }),
      );
    });
    expect(await screen.findByRole("status")).toHaveTextContent("Prompt copied!");

    // Sync from controls resets manual override
    fireEvent.click(screen.getByRole("button", { name: "Sync from controls" }));
    expect(textarea.value).toContain("nbl-agent-ui-pixel");
  });

  it("renders Vietnamese UI locale", () => {
    render(
      <NibbleProvider>
        <PixelPromptLibrary locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("Thư Viện Prompt Pixel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sao chép Prompt" })).toBeInTheDocument();
  });
});
