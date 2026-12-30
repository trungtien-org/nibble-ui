import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DOT_MATRIX_FONT,
  DotMatrixCard,
  DotMatrixDisplay,
  PixelCardDeck,
  PixelControlCenter,
  PixelFolder,
  PixelLiquidMeter,
} from "../blocks";
import { AvatarGroup } from "../components/avatar-group";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

const PHASE5_DELIGHT_BLOCKS = [
  { file: "dot-matrix.tsx", name: "dot-matrix" },
  { file: "pixel-liquid.tsx", name: "pixel-liquid" },
  { file: "pixel-folder-deck.tsx", name: "pixel-folder-deck" },
  { file: "control-center.tsx", name: "control-center" },
];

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
});

describe("@registry pragmas for Phase 5 delight blocks", () => {
  it.each(PHASE5_DELIGHT_BLOCKS)(
    "$file has valid @registry block pragma and does not import ../components",
    ({ file, name }) => {
      const source = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(source);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(pragma?.registryDependencies).toContain("pixel-icons");
      expect(source).not.toMatch(/from\s+["']\.\.\/components/);
      expect(source).not.toContain("lucide-react");
    },
  );
});

describe("DotMatrixDisplay & DotMatrixCard", () => {
  it("encodes 0-9, A-Z, and core symbols in 5x7 bitmaps", () => {
    const required = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:.%°+-/ ";
    for (const ch of required) {
      const glyph = DOT_MATRIX_FONT[ch];
      expect(glyph, `Missing glyph for "${ch}"`).toBeDefined();
      expect(glyph).toHaveLength(7);
      for (const row of glyph) {
        expect(row).toHaveLength(5);
      }
    }
  });

  it("renders crisp SVG LED dots with lit and dim rects and accessible label", () => {
    const { container } = render(
      <DotMatrixDisplay value="16:42" aria-label="Time 16:42" dotSize={5} gap={2} accent />,
    );

    const svg = screen.getByRole("img", { name: "Time 16:42" });
    expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
    expect(svg).toHaveAttribute("data-value", "16:42");

    const litDots = container.querySelectorAll('rect[data-dot="on"]');
    const dimDots = container.querySelectorAll('rect[data-dot="off"]');
    expect(litDots.length).toBeGreaterThan(0);
    expect(dimDots.length).toBeGreaterThan(0);
    expect(litDots[0]).toHaveAttribute("fill", "var(--nb-accent)");
    expect(dimDots[0]).toHaveAttribute("opacity", "0.14");
  });

  it("handles lowercase, degree, percent, and unknown characters safely", () => {
    const { container } = render(<DotMatrixDisplay value="234°c / 64%?" />);
    expect(screen.getByRole("img", { name: "234°c / 64%?" })).toBeInTheDocument();
    expect(container.querySelectorAll("rect")).toHaveLength(12 * 35);
  });

  it("renders DotMatrixCard across bars, wave, and grid chart types", () => {
    const { rerender, container } = render(
      <DotMatrixCard
        title="CPU Temp"
        subtitle="Sensor A1"
        value="234°"
        unit="C"
        chartType="bars"
        bars={[20, 45, 70, 90]}
        footerLeft="Peak: 240°C"
        footerRight="NOMINAL"
      />,
    );

    expect(screen.getByText("CPU Temp")).toBeInTheDocument();
    expect(screen.getByText("Sensor A1")).toBeInTheDocument();
    expect(screen.getByText("C")).toBeInTheDocument();
    expect(screen.getByText("Peak: 240°C")).toBeInTheDocument();
    expect(screen.getByText("NOMINAL")).toBeInTheDocument();
    expect(container.querySelector('[data-chart-type="bars"]')).toBeInTheDocument();

    rerender(
      <DotMatrixCard title="Audio Wave" value="131" chartType="wave" />,
    );
    expect(container.querySelector('[data-slot="chart"]')).toHaveAttribute(
      "data-chart-type",
      "wave",
    );

    rerender(
      <DotMatrixCard title="Load Matrix" value="64%" chartType="grid" />,
    );
    expect(container.querySelector('[data-slot="chart"]')).toHaveAttribute(
      "data-chart-type",
      "grid",
    );
  });
});

describe("PixelLiquidMeter", () => {
  it("increments with pouring stream, undoes, and clamps within [0, max]", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();

    const { container } = render(
      <NibbleProvider defaultTheme="8bit" defaultMode="light">
        <PixelLiquidMeter
          title="Hydration"
          subtitle="Daily goal"
          defaultValue={7}
          max={8}
          unitLabel="cups"
          incrementLabel="+1 cup"
          onChange={onChange}
        />
      </NibbleProvider>,
    );

    const meter = screen.getByRole("meter", { name: "Hydration" });
    expect(meter).toHaveAttribute("aria-valuenow", "7");
    expect(meter).toHaveAttribute("aria-valuemax", "8");
    expect(container.querySelector('[data-slot="faucet"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="ruler"]')).toBeInTheDocument();

    const addBtn = screen.getByRole("button", { name: "+1 cup" });
    const undoBtn = screen.getByRole("button", { name: "Undo" });

    // Increment to max (8) -> shows pouring stream & MAX badge, disables +1
    fireEvent.click(addBtn);
    expect(onChange).toHaveBeenLastCalledWith(8);
    expect(meter).toHaveAttribute("aria-valuenow", "8");
    expect(meter).toHaveAttribute("data-pouring", "true");
    expect(container.querySelector('[data-slot="pour-stream"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="full-badge"]')).toHaveTextContent("MAX");
    expect(addBtn).toBeDisabled();

    // Pour stream stops after timeout
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(meter).toHaveAttribute("data-pouring", "false");
    expect(container.querySelector('[data-slot="pour-stream"]')).not.toBeInTheDocument();

    // Undo decrements
    fireEvent.click(undoBtn);
    expect(onChange).toHaveBeenLastCalledWith(7);
    expect(meter).toHaveAttribute("aria-valuenow", "7");
    expect(addBtn).not.toBeDisabled();
  });

  it("disables Undo at 0 and respects controlled value", () => {
    const onChange = vi.fn();
    render(
      <PixelLiquidMeter title="Mana Tank" value={0} max={5} onChange={onChange} />,
    );

    const undoBtn = screen.getByRole("button", { name: "Undo" });
    expect(undoBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "+1" }));
    expect(onChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("meter", { name: "Mana Tank" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  });
});

describe("PixelFolder & PixelCardDeck", () => {
  it("toggles open on click/hover, fires onAdd without toggling, and respects locked state", () => {
    const onOpen = vi.fn();
    const onAdd = vi.fn();

    const { container, rerender } = render(
      <PixelFolder
        title="Assets"
        subtitle="Pixel packs"
        itemCount={12}
        onOpen={onOpen}
        onAdd={onAdd}
      />,
    );

    const folder = container.querySelector('[data-nibble-block="pixel-folder"]')!;
    const trigger = screen.getByRole("button", { name: "Assets" });
    expect(container.querySelectorAll('[data-slot="peek-card"]')).toHaveLength(3);
    expect(container.querySelector('[data-slot="item-count"]')).toHaveTextContent("12");
    expect(folder).toHaveAttribute("data-fanned", "false");

    // Hover fans out cards
    fireEvent.mouseEnter(folder);
    expect(folder).toHaveAttribute("data-fanned", "true");
    fireEvent.mouseLeave(folder);
    expect(folder).toHaveAttribute("data-fanned", "false");

    // Click toggles open
    fireEvent.click(trigger);
    expect(folder).toHaveAttribute("data-open", "true");
    expect(folder).toHaveAttribute("data-fanned", "true");
    expect(onOpen).toHaveBeenCalledTimes(1);

    // Add button calls onAdd without collapsing folder
    fireEvent.click(screen.getByRole("button", { name: "Add to Assets" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(folder).toHaveAttribute("data-open", "true");

    // Locked folder renders lock badge and blocks opening
    rerender(
      <PixelFolder title="Vault" locked defaultOpen={false} onOpen={onOpen} />,
    );
    const lockedFolder = container.querySelector('[data-nibble-block="pixel-folder"]')!;
    expect(lockedFolder).toHaveAttribute("data-locked", "true");
    expect(container.querySelector('[data-slot="lock-indicator"]')).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Vault (locked)" }));
    expect(lockedFolder).toHaveAttribute("data-open", "false");
    expect(lockedFolder).toHaveAttribute("data-fanned", "false");
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("navigates PixelCardDeck via buttons, clicking back cards, and arrow keys", () => {
    const cards = Array.from({ length: 7 }, (_, i) => ({
      id: `card-${i + 1}`,
      title: `Card ${i + 1}`,
      subtitle: `Sub ${i + 1}`,
      badge: i === 0 ? "NEW" : undefined,
      content: <div>Body {i + 1}</div>,
    }));
    const onIndexChange = vi.fn();

    const { container } = render(
      <PixelCardDeck cards={cards} onIndexChange={onIndexChange} />,
    );

    const deck = screen.getByRole("region", { name: /Card deck/i });
    const counter = container.querySelector('[data-slot="counter"]')!;
    expect(counter).toHaveTextContent("01 / 07");
    expect(screen.getByText("Body 1")).toBeInTheDocument();

    // Next button
    fireEvent.click(screen.getByRole("button", { name: "Next card" }));
    expect(counter).toHaveTextContent("02 / 07");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    // Previous button wraps backward from 01 to 07
    fireEvent.click(screen.getByRole("button", { name: "Previous card" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous card" }));
    expect(counter).toHaveTextContent("07 / 07");
    expect(onIndexChange).toHaveBeenLastCalledWith(6);

    // Keyboard navigation
    fireEvent.keyDown(deck, { key: "ArrowRight" });
    expect(counter).toHaveTextContent("01 / 07");
    fireEvent.keyDown(deck, { key: "End" });
    expect(counter).toHaveTextContent("07 / 07");
    fireEvent.keyDown(deck, { key: "Home" });
    expect(counter).toHaveTextContent("01 / 07");

    // Clicking peeking back card jumps to it
    const backCards = container.querySelectorAll('[data-slot="deck-card-back"]');
    expect(backCards.length).toBe(2);
    fireEvent.click(backCards[0]);
    expect(counter).toHaveTextContent("02 / 07");
  });

  it("renders empty fallback when PixelCardDeck receives no cards", () => {
    render(<PixelCardDeck cards={[]} />);
    expect(screen.getByText("No cards in deck")).toBeInTheDocument();
  });
});

describe("PixelControlCenter & AvatarGroup", () => {
  it("toggles 2x2 quick buttons and adjusts vertical sliders with keyboard and pointer drag", () => {
    const onToggleChange = vi.fn();
    const onBrightnessChange = vi.fn();
    const onVolumeChange = vi.fn();

    render(
      <PixelControlCenter
        defaultBrightness={75}
        defaultVolume={60}
        onToggleChange={onToggleChange}
        onBrightnessChange={onBrightnessChange}
        onVolumeChange={onVolumeChange}
      />,
    );

    const wifiBtn = screen.getByRole("button", { name: /Wi-Fi/i });
    expect(wifiBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(wifiBtn);
    expect(wifiBtn).toHaveAttribute("aria-pressed", "false");
    expect(onToggleChange).toHaveBeenCalledWith("wifi", false);

    const brightSlider = screen.getByRole("slider", { name: "Bright" });
    const volSlider = screen.getByRole("slider", { name: "Volume" });
    expect(brightSlider).toHaveAttribute("aria-valuenow", "75");
    expect(volSlider).toHaveAttribute("aria-valuenow", "60");

    // Keyboard adjustments
    fireEvent.keyDown(brightSlider, { key: "ArrowUp" });
    expect(brightSlider).toHaveAttribute("aria-valuenow", "80");
    expect(onBrightnessChange).toHaveBeenLastCalledWith(80);

    fireEvent.keyDown(volSlider, { key: "PageDown" });
    expect(volSlider).toHaveAttribute("aria-valuenow", "50");
    expect(onVolumeChange).toHaveBeenLastCalledWith(50);

    fireEvent.keyDown(volSlider, { key: "Home" });
    expect(volSlider).toHaveAttribute("aria-valuenow", "0");
    expect(onVolumeChange).toHaveBeenLastCalledWith(0);

    // Pointer drag with mocked bounding rect
    vi.spyOn(brightSlider, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 100,
      top: 100,
      bottom: 200,
      left: 0,
      right: 56,
      width: 56,
      height: 100,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(brightSlider, { clientY: 160, pointerId: 1 });
    expect(brightSlider).toHaveAttribute("aria-valuenow", "40");
    expect(onBrightnessChange).toHaveBeenLastCalledWith(40);

    fireEvent.pointerMove(brightSlider, { clientY: 120, pointerId: 1 });
    expect(brightSlider).toHaveAttribute("aria-valuenow", "80");
    fireEvent.pointerUp(brightSlider, { clientY: 120, pointerId: 1 });
    expect(onBrightnessChange).toHaveBeenLastCalledWith(80);
  });

  it("renders stacked AvatarGroup with status dots, +N overflow chip, and invite button", () => {
    const onInvite = vi.fn();
    const members = [
      { id: "1", name: "Alice Chen", status: "online" as const },
      { id: "2", name: "Bob Tran", status: "busy" as const },
      { id: "3", name: "Cara Lee", status: "offline" as const },
      { id: "4", name: "Duc Pham" },
      { id: "5", name: "Elena Vo" },
    ];

    const { container } = render(
      <AvatarGroup items={members} max={3} size="lg" onInvite={onInvite} />,
    );

    const avatarItems = container.querySelectorAll('[data-slot="avatar-item"]');
    expect(avatarItems).toHaveLength(3);
    expect(avatarItems[0]).toHaveTextContent("AC");
    expect(avatarItems[0]).toHaveAttribute("title", "Alice Chen (online)");
    expect(container.querySelector('[data-status="busy"]')).toBeInTheDocument();
    expect(container.querySelector('[data-status="offline"]')).toBeInTheDocument();

    const overflow = container.querySelector('[data-slot="overflow-chip"]');
    expect(overflow).toHaveTextContent("+2");
    expect(overflow).toHaveAttribute("title", "Duc Pham, Elena Vo");

    const inviteBtn = screen.getByRole("button", { name: "Invite member" });
    fireEvent.click(inviteBtn);
    expect(onInvite).toHaveBeenCalledTimes(1);
  });
});
