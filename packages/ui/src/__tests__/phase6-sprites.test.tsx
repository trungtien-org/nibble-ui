import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PixelCharacter,
  type PixelBitDepth as CharBitDepth,
  type PixelCharacterAction,
  type PixelCharacterKind,
} from "../blocks/pixel-character";
import {
  PIXEL_FLORA_META,
  PIXEL_FLORA_NAMES,
  PixelFlora,
  PixelTerrarium,
  type PixelBitDepth as FloraBitDepth,
} from "../blocks/pixel-flora";
import { NibbleProvider } from "../provider/NibbleProvider";

const ALL_CHARACTERS: PixelCharacterKind[] = [
  "knight",
  "mage",
  "robot",
  "cat",
  "slime",
  "astronaut",
];

const ALL_ACTIONS: PixelCharacterAction[] = [
  "idle",
  "walk",
  "jump",
  "attack",
  "celebrate",
];

const BIT_DEPTHS: Array<{ depth: CharBitDepth & FloraBitDepth; size: number }> = [
  { depth: "8bit", size: 16 },
  { depth: "16bit", size: 24 },
  { depth: "32bit", size: 32 },
];

afterEach(() => {
  vi.useRealTimers();
});

describe("Phase 6 PixelCharacter multi-resolution sprites", () => {
  it("defaults to 32bit (32x32) with merged <path> layers and crispEdges", () => {
    for (const character of ALL_CHARACTERS) {
      const { container, unmount } = render(
        <PixelCharacter character={character} size={64} animated={false} />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-bit-depth", "32bit");
      const svg = root.querySelector('svg[role="img"]');
      expect(svg).toHaveAttribute("viewBox", "0 0 32 32");
      expect(svg).toHaveAttribute("data-grid-size", "32");
      expect(svg).toHaveAttribute("shape-rendering", "crispEdges");

      const paths = svg?.querySelectorAll("path") ?? [];
      expect(paths.length, `${character} 32bit paths`).toBeGreaterThanOrEqual(8);
      expect(paths.length, `${character} should merge paths per color`).toBeLessThanOrEqual(18);
      expect(svg?.querySelectorAll("rect").length).toBe(0);
      unmount();
    }
  });

  it("renders all 6 characters across 8bit (16x16), 16bit (24x24), and 32bit (32x32) with dynamic accentColor", () => {
    for (const { depth, size } of BIT_DEPTHS) {
      for (const character of ALL_CHARACTERS) {
        const { container, unmount } = render(
          <PixelCharacter
            character={character}
            bitDepth={depth}
            accentColor="#ff00aa"
            size={64}
            animated={false}
          />,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root).toHaveAttribute("data-bit-depth", depth);
        const svg = root.querySelector(`svg[viewBox="0 0 ${size} ${size}"]`);
        expect(svg, `${character} ${depth}`).not.toBeNull();
        expect(svg?.querySelector('path[fill="#ff00aa"]')).not.toBeNull();
        unmount();
      }
    }
  });

  it("supports all 5 actions and animates frames across all 3 bit depths", () => {
    vi.useFakeTimers();
    for (const { depth, size } of BIT_DEPTHS) {
      for (const action of ALL_ACTIONS) {
        const { container, unmount } = render(
          <PixelCharacter
            character="knight"
            bitDepth={depth}
            action={action}
            animated
          />,
        );
        const svg = container.querySelector(`svg[viewBox="0 0 ${size} ${size}"]`);
        expect(svg).not.toBeNull();
        const before = svg?.innerHTML ?? "";
        const stepMs = action === "walk" ? 180 : action === "attack" ? 140 : 420;
        act(() => {
          vi.advanceTimersByTime(stepMs);
        });
        const after = svg?.innerHTML ?? "";
        if (action === "walk" || action === "attack") {
          expect(after, `${depth} ${action} should animate frames`).not.toBe(before);
        }
        unmount();
      }
    }
  });

  it("shows richer path complexity in 32bit than 8bit for every character", () => {
    for (const character of ALL_CHARACTERS) {
      const r8 = render(<PixelCharacter character={character} bitDepth="8bit" animated={false} />);
      const d8 = Array.from(r8.container.querySelectorAll('svg[role="img"] path'))
        .map((p) => p.getAttribute("d") ?? "")
        .join("").length;
      const c8 = r8.container.querySelectorAll('svg[role="img"] path').length;
      r8.unmount();

      const r32 = render(<PixelCharacter character={character} bitDepth="32bit" animated={false} />);
      const d32 = Array.from(r32.container.querySelectorAll('svg[role="img"] path'))
        .map((p) => p.getAttribute("d") ?? "")
        .join("").length;
      const c32 = r32.container.querySelectorAll('svg[role="img"] path').length;
      r32.unmount();

      expect(d32, `${character} 32bit should contain significantly more pixel detail`).toBeGreaterThan(d8);
      expect(c32, `${character} 32bit should have richer shading palette`).toBeGreaterThan(c8);
    }
  });

  it("animates slime squash-and-stretch and unique attack frames at 32bit", () => {
    vi.useFakeTimers();
    const { container } = render(
      <PixelCharacter character="slime" bitDepth="32bit" action="idle" animated />,
    );
    const svg = container.querySelector('svg[role="img"]');
    const frame0 = svg?.innerHTML ?? "";
    act(() => {
      vi.advanceTimersByTime(450);
    });
    const frame1 = svg?.innerHTML ?? "";
    expect(frame1).not.toBe(frame0);

    const atk = render(
      <PixelCharacter character="mage" bitDepth="32bit" action="attack" animated={false} />,
    );
    const idle = render(
      <PixelCharacter character="mage" bitDepth="32bit" action="idle" animated={false} />,
    );
    expect(atk.container.querySelector('svg[role="img"]')?.innerHTML).not.toBe(
      idle.container.querySelector('svg[role="img"]')?.innerHTML,
    );
    atk.unmount();
    idle.unmount();
  });
});

describe("Phase 6 PixelFlora multi-resolution sprites", () => {
  it("renders all 25 flora sprites across 8bit, 16bit (24x24), and 32bit (32x32 default)", () => {
    expect(PIXEL_FLORA_NAMES).toHaveLength(25);
    const start = performance.now();

    for (const name of PIXEL_FLORA_NAMES) {
      const meta = PIXEL_FLORA_META[name];

      const def = render(<PixelFlora name={name} size={48} />);
      const defSvg = def.container.querySelector("svg");
      expect(defSvg, `${name} default`).toHaveAttribute("data-bit-depth", "32bit");
      expect(defSvg).toHaveAttribute("viewBox", "0 0 32 32");
      expect(defSvg).toHaveAttribute("data-grid-size", "32");
      expect(defSvg).toHaveAttribute("shape-rendering", "crispEdges");
      expect(defSvg?.querySelectorAll("path").length).toBeGreaterThanOrEqual(4);
      def.unmount();

      const mid = render(<PixelFlora name={name} bitDepth="16bit" size={48} />);
      const midSvg = mid.container.querySelector("svg");
      expect(midSvg, `${name} 16bit`).toHaveAttribute("data-bit-depth", "16bit");
      expect(midSvg).toHaveAttribute("viewBox", "0 0 24 24");
      expect(midSvg).toHaveAttribute("data-grid-size", "24");
      expect(midSvg?.querySelectorAll("path").length).toBeGreaterThanOrEqual(4);
      mid.unmount();

      const low = render(<PixelFlora name={name} bitDepth="8bit" size={48} />);
      const lowSvg = low.container.querySelector("svg");
      expect(lowSvg, `${name} 8bit`).toHaveAttribute("data-bit-depth", "8bit");
      expect(lowSvg).toHaveAttribute("viewBox", `0 0 ${meta.gridSize} ${meta.gridSize}`);
      low.unmount();
    }

    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(1500);
  });
});

describe("Phase 6 PixelTerrarium bit-depth switcher", () => {
  it("defaults to 32bit, toggles between 8-BIT / 16-BIT / 32-BIT, and updates sprites + animations", () => {
    const onBitDepthChange = vi.fn();
    render(
      <NibbleProvider>
        <PixelTerrarium onBitDepthChange={onBitDepthChange} animated />
      </NibbleProvider>,
    );

    const root = document.querySelector('[data-nibble-block="pixel-terrarium"]') as HTMLElement;
    expect(root).toHaveAttribute("data-bit-depth", "32bit");

    const switcher = screen.getByTestId("terrarium-bit-depth");
    expect(within(switcher).getByRole("button", { name: "32-BIT" })).toHaveAttribute("aria-pressed", "true");

    // Verify planted items & particles at 32bit
    expect(screen.getAllByTestId("terrarium-petal").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId("terrarium-spark").length).toBeGreaterThan(0);
    const lawn = screen.getByTestId("terrarium-lawn");
    expect(lawn.querySelectorAll('svg[data-bit-depth="32bit"]').length).toBeGreaterThan(10);

    // Switch to 16-BIT
    fireEvent.click(within(switcher).getByRole("button", { name: "16-BIT" }));
    expect(root).toHaveAttribute("data-bit-depth", "16bit");
    expect(onBitDepthChange).toHaveBeenCalledWith("16bit");
    expect(lawn.querySelectorAll('svg[viewBox="0 0 24 24"]').length).toBeGreaterThan(10);

    // Switch to 8-BIT
    fireEvent.click(within(switcher).getByRole("button", { name: "8-BIT" }));
    expect(root).toHaveAttribute("data-bit-depth", "8bit");
    expect(onBitDepthChange).toHaveBeenCalledWith("8bit");
    expect(lawn.querySelectorAll('svg[data-bit-depth="8bit"]').length).toBeGreaterThan(10);

    // Switch back to 32-BIT
    fireEvent.click(within(switcher).getByRole("button", { name: "32-BIT" }));
    expect(root).toHaveAttribute("data-bit-depth", "32bit");
    expect(lawn.querySelectorAll('svg[viewBox="0 0 32 32"]').length).toBeGreaterThan(10);

    // Flying critter patrol animation remains intact
    const bird = screen
      .getAllByTestId("terrarium-item")
      .find((el) => el.getAttribute("data-flora") === "bird");
    expect(bird?.className).toContain("nb-flora-patrol-a");
  });

  it("supports controlled bitDepth and Vietnamese aria-label", () => {
    render(
      <NibbleProvider>
        <PixelTerrarium locale="vi" bitDepth="16bit" defaultItems={[]} />
      </NibbleProvider>,
    );

    const root = document.querySelector('[data-nibble-block="pixel-terrarium"]') as HTMLElement;
    expect(root).toHaveAttribute("data-bit-depth", "16bit");
    expect(screen.getByRole("group", { name: "Độ phân giải pixel" })).toBeInTheDocument();
  });
});
