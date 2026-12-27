import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BAYER_2X2,
  BAYER_4X4,
  NIBBLE_DENSITIES,
  NibbleProvider,
  PixelDither,
  PixelFrame,
  PixelSprite,
  ditherMatrixAt,
  generateDitherSvgDataUri,
  mergePixelLayers,
  parsePixelGrid,
  pixelsToSvgPaths,
  useNibble,
} from "../index";

const UI_SRC = path.resolve(__dirname, "..");

function DensityProbe({ prefix = "" }: { prefix?: string }) {
  const { density, setDensity } = useNibble();
  return (
    <div>
      <span data-testid={`${prefix}density`}>{density}</span>
      {NIBBLE_DENSITIES.map((d) => (
        <button key={d} type="button" onClick={() => setDensity(d)}>
          {`${prefix}set-${d}`}
        </button>
      ))}
    </div>
  );
}

describe("Phase 5 — NibbleProvider density & micro-pixel CSS tokens", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-nibble-theme");
    document.documentElement.removeAttribute("data-nibble-mode");
    document.documentElement.removeAttribute("data-nibble-density");
    document.documentElement.removeAttribute("data-nibble-crt");
  });

  it("defaults to crisp density on root and switches across all 4 presets", () => {
    render(
      <NibbleProvider>
        <DensityProbe />
      </NibbleProvider>,
    );

    expect(screen.getByTestId("density")).toHaveTextContent("crisp");
    expect(document.documentElement).toHaveAttribute("data-nibble-density", "crisp");

    for (const preset of ["micro", "classic", "chunky", "crisp"] as const) {
      fireEvent.click(screen.getByText(`set-${preset}`));
      expect(screen.getByTestId("density")).toHaveTextContent(preset);
      expect(document.documentElement).toHaveAttribute("data-nibble-density", preset);
    }
  });

  it("supports isolated target='self' density without mutating root", () => {
    const { container } = render(
      <NibbleProvider defaultDensity="crisp">
        <DensityProbe prefix="root-" />
        <NibbleProvider target="self" defaultDensity="micro" className="micro-stage">
          <DensityProbe prefix="stage-" />
        </NibbleProvider>
      </NibbleProvider>,
    );

    const stage = container.querySelector(".micro-stage");
    expect(stage).toHaveAttribute("data-nibble-density", "micro");
    expect(document.documentElement).toHaveAttribute("data-nibble-density", "crisp");

    fireEvent.click(screen.getByText("stage-set-chunky"));
    expect(stage).toHaveAttribute("data-nibble-density", "chunky");
    expect(document.documentElement).toHaveAttribute("data-nibble-density", "crisp");
  });

  it("supports controlled density, onDensityChange, storageKey persistence, and safe fallback", () => {
    const onDensityChange = vi.fn();
    const { rerender, unmount } = render(
      <NibbleProvider
        density="micro"
        onDensityChange={onDensityChange}
        storageKey="nibble-density-test"
      >
        <DensityProbe />
      </NibbleProvider>,
    );

    expect(document.documentElement).toHaveAttribute("data-nibble-density", "micro");
    fireEvent.click(screen.getByText("set-classic"));
    expect(onDensityChange).toHaveBeenCalledWith("classic");
    expect(document.documentElement).toHaveAttribute("data-nibble-density", "micro");

    rerender(
      <NibbleProvider
        density="classic"
        onDensityChange={onDensityChange}
        storageKey="nibble-density-test"
      >
        <DensityProbe />
      </NibbleProvider>,
    );

    expect(document.documentElement).toHaveAttribute("data-nibble-density", "classic");
    expect(window.localStorage.getItem("nibble-density-test")).toContain('"density":"classic"');
    unmount();

    // Uncontrolled provider restores persisted density from storageKey
    document.documentElement.removeAttribute("data-nibble-density");
    render(
      <NibbleProvider storageKey="nibble-density-test">
        <DensityProbe prefix="restored-" />
      </NibbleProvider>,
    );
    expect(screen.getByTestId("restored-density")).toHaveTextContent("classic");
    expect(document.documentElement).toHaveAttribute("data-nibble-density", "classic");
  });

  it("returns crisp fallback density outside a provider", () => {
    render(<DensityProbe />);
    expect(screen.getByTestId("density")).toHaveTextContent("crisp");
  });

  it("defines crisp default tokens and all density selectors without theme overrides", () => {
    const tokens = fs.readFileSync(path.join(UI_SRC, "styles/tokens.css"), "utf8");
    expect(tokens).toMatch(/--nb-unit:\s*2px/);
    expect(tokens).toMatch(/--nb-px:\s*1px/);
    for (const preset of NIBBLE_DENSITIES) {
      expect(tokens).toContain(`[data-nibble-density="${preset}"]`);
    }

    for (const theme of ["8bit", "gameboy", "rpg", "win98", "neo"]) {
      const css = fs.readFileSync(path.join(UI_SRC, `styles/themes/${theme}.css`), "utf8");
      // Themes must inherit --nb-unit, --nb-px, and --nb-border-width from :root/[data-nibble-density]
      expect(css).not.toMatch(/--nb-unit\s*:/);
      expect(css).not.toMatch(/--nb-px\s*:/);
      expect(css).not.toMatch(/--nb-border-width\s*:/);
    }
  });
});

describe("Phase 5 — pixel-engine pure utilities", () => {
  it("run-length encodes ASCII grids into optimized spans", () => {
    const grid = [".## .", "###o", "x?."];
    const parsed = parsePixelGrid(grid, {
      "#": "#ff0000",
      o: "#00ff00",
      x: "transparent",
    });

    expect(parsed.width).toBe(5);
    expect(parsed.height).toBe(3);
    expect(parsed.runs).toEqual([
      { x: 1, y: 0, width: 2, color: "#ff0000" },
      { x: 0, y: 1, width: 3, color: "#ff0000" },
      { x: 3, y: 1, width: 1, color: "#00ff00" },
    ]);
  });

  it("composites multiple sprite layers with offsets and symbol deduplication", () => {
    const body = {
      grid: [".##.", "####"],
      palette: { "#": "#3366ff" },
    };
    const hat = {
      grid: ["##"],
      palette: { "#": "#ff3300" },
      offsetX: 1,
      offsetY: -1,
    };
    const sparkle = {
      grid: ["*"],
      palette: { "*": "#ffff00" },
      offsetX: 4,
      offsetY: 0,
    };

    const merged = mergePixelLayers([body, hat, sparkle]);
    expect(merged.width).toBe(5);
    expect(merged.height).toBe(3);

    const parsed = parsePixelGrid(merged.grid, merged.palette);
    const colors = new Set(parsed.runs.map((r) => r.color));
    expect(colors).toEqual(new Set(["#3366ff", "#ff3300", "#ffff00"]));
    // Hat sits at top row (y=0, x=1..2) after negative offset normalization
    expect(parsed.runs).toContainEqual({ x: 1, y: 0, width: 2, color: "#ff3300" });
    // Sparkle sits at y=1, x=4
    expect(parsed.runs).toContainEqual({ x: 4, y: 1, width: 1, color: "#ffff00" });
  });

  it("returns empty sprite for empty layers", () => {
    expect(mergePixelLayers([])).toEqual({ grid: [], palette: {}, width: 0, height: 0 });
  });

  it("groups pixel runs into one SVG path per unique color", () => {
    const result = pixelsToSvgPaths(["RR.BB", "R.R.B"], {
      R: "#d93025",
      B: "#1565c0",
    });

    expect(result.width).toBe(5);
    expect(result.height).toBe(2);
    expect(result.paths).toHaveLength(2);
    expect(result.paths).toContainEqual({
      color: "#d93025",
      d: "M0 0h2v1h-2zM0 1h1v1h-1zM2 1h1v1h-1z",
    });
    expect(result.paths).toContainEqual({
      color: "#1565c0",
      d: "M3 0h2v1h-2zM4 1h1v1h-1z",
    });
  });

  it("evaluates Bayer 2x2 and 4x4 matrices safely across bounds and negative coordinates", () => {
    expect(BAYER_2X2).toHaveLength(2);
    expect(BAYER_4X4).toHaveLength(4);
    expect(ditherMatrixAt(0, 0, 0)).toBe(false);
    expect(ditherMatrixAt(3, 3, 1)).toBe(true);
    expect(ditherMatrixAt(-1, -1, 0.5)).toBe(ditherMatrixAt(3, 3, 0.5));

    let active = 0;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (ditherMatrixAt(x, y, 0.5, "bayer4x4")) active++;
      }
    }
    expect(active).toBe(8);
  });

  it("generates crisp SVG data URIs for all 6 dither patterns", () => {
    for (const pattern of [
      "bayer4x4",
      "bayer2x2",
      "checker",
      "stipple",
      "diagonal",
      "scanline",
    ] as const) {
      const uri = generateDitherSvgDataUri(pattern, "#112233", 2, 0.5);
      expect(uri.startsWith("data:image/svg+xml,")).toBe(true);
      const decoded = decodeURIComponent(uri.slice("data:image/svg+xml,".length));
      expect(decoded).toContain('shape-rendering="crispEdges"');
      expect(decoded).toContain('fill="#112233"');
      expect(decoded).toContain('fill-opacity="0.5"');
    }
  });
});

describe("Phase 5 — PixelSprite, PixelDither, PixelFrame primitives", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders PixelSprite with crispEdges, pixelSize, flipX, and accessible label", () => {
    const { container } = render(
      <PixelSprite
        grid={[".#.", "###"]}
        palette={{ "#": "#ff0000" }}
        pixelSize={3}
        flipX
        label="Red ship"
      />,
    );

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "Red ship");
    expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
    expect(svg).toHaveAttribute("width", "9");
    expect(svg).toHaveAttribute("height", "6");
    expect(svg).toHaveAttribute("viewBox", "0 0 3 2");
    expect(svg?.querySelector("g")).toHaveAttribute("transform", "translate(3 0) scale(-1 1)");
    expect(svg?.querySelectorAll("path")).toHaveLength(1);
  });

  it("animates PixelSprite frames and respects prefers-reduced-motion", () => {
    vi.useFakeTimers();

    const frames = [
      ["#."],
      [".#"],
    ];

    const { container, unmount } = render(
      <PixelSprite frames={frames} palette={{ "#": "#00ff00" }} fps={4} />,
    );

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-nb-sprite-frame", "0");

    act(() => {
      vi.advanceTimersByTime(260);
    });
    expect(svg).toHaveAttribute("data-nb-sprite-frame", "1");
    unmount();

    // Respect prefers-reduced-motion: reduce -> stays pinned at frame 0
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    const reduced = render(
      <PixelSprite frames={frames} palette={{ "#": "#00ff00" }} fps={10} />,
    );
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(reduced.container.querySelector("svg")).toHaveAttribute("data-nb-sprite-frame", "0");
    vi.unstubAllGlobals();
  });

  it("renders multi-layer PixelSprite and returns null for empty grid", () => {
    const { container } = render(
      <PixelSprite
        layers={[
          { grid: ["##", "##"], palette: { "#": "#111111" } },
          { grid: ["*"], palette: { "*": "#ff00aa" }, offsetX: 1, offsetY: 1 },
        ]}
        pixelSize={2}
      />,
    );
    expect(container.querySelectorAll("path")).toHaveLength(2);

    const empty = render(<PixelSprite grid={[]} palette={{}} />);
    expect(empty.container.querySelector("svg")).toBeNull();
  });

  it("renders PixelDither with pattern, tone, opacity, fade, and pointer-events-none", () => {
    const { container } = render(
      <PixelDither pattern="stipple" tone="accent" opacity={0.25} scale={2} fade="radial" />,
    );

    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveAttribute("data-nb-dither", "stipple");
    expect(el).toHaveAttribute("data-nb-dither-tone", "accent");
    expect(el).toHaveAttribute("data-nb-dither-fade", "radial");
    expect(el).toHaveClass("pointer-events-none");
    expect(el.style.maskImage).toContain("radial-gradient");

    const inner = el.firstElementChild as HTMLElement;
    expect(inner.style.backgroundColor).toBe("var(--nb-accent)");
    expect(inner.style.opacity).toBe("0.25");
  });

  it("renders PixelFrame across all 5 variants, ditherBg, brackets, and crt scanlines", () => {
    for (const variant of ["notched", "bevel", "double", "brackets", "crt"] as const) {
      const { container, unmount } = render(
        <PixelFrame variant={variant} step={2} padding="sm" ditherBg={variant === "notched"}>
          <span>Inside {variant}</span>
        </PixelFrame>,
      );

      const frame = container.firstElementChild as HTMLElement;
      expect(frame).toHaveAttribute("data-nb-frame", variant);
      expect(frame).toHaveAttribute("data-nb-frame-step", "2");
      expect(frame).toHaveAttribute("data-nb-frame-padding", "sm");
      expect(screen.getByText(`Inside ${variant}`)).toBeInTheDocument();

      if (variant === "notched") {
        expect(frame.querySelector('[data-nb-dither="bayer4x4"]')).not.toBeNull();
      }
      if (variant === "crt") {
        expect(frame.querySelector('[data-nb-dither="scanline"]')).not.toBeNull();
      }
      if (variant === "brackets") {
        expect(frame.querySelectorAll("span[aria-hidden='true']")).toHaveLength(4);
      }

      unmount();
    }
  });

  it("carries a valid @registry pragma in pixel-art.tsx", () => {
    const source = fs.readFileSync(path.join(UI_SRC, "components/pixel-art.tsx"), "utf8");
    expect(source).toContain("@registry");
    expect(source).toContain('name="pixel-art"');
    expect(source).toContain('type="ui"');
    expect(source).toContain('registryDependencies="nibble-styles,nibble-provider"');
  });
});
