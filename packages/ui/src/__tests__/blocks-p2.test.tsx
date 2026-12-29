import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ArcadeDock,
  CHIPTUNE_TRACKS,
  CrtOverlay,
  InventoryGrid,
  NIBBLE_SOUND_KINDS,
  NibbleProvider,
  PixelPlayer,
  createChiptunePlayer,
  playPixelSound,
  resetPixelSoundContext,
  type ArcadeDockItem,
  type InventoryItem,
} from "../index";
import {
  FolderIcon,
  HeartIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  SwordIcon,
  TerminalIcon,
  TrophyIcon,
} from "../icons";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

function installMockAudioContext() {
  const start = vi.fn();
  const stop = vi.fn();
  const disconnect = vi.fn();
  const connect = vi.fn();
  const setValueAtTime = vi.fn();
  const linearRampToValueAtTime = vi.fn();
  const exponentialRampToValueAtTime = vi.fn();

  class MockAudioContext {
    currentTime = 0;
    state = "running";
    destination = {};
    createOscillator() {
      return {
        type: "square",
        frequency: { setValueAtTime, linearRampToValueAtTime },
        connect,
        disconnect,
        start,
        stop,
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime, exponentialRampToValueAtTime },
        connect,
        disconnect,
      };
    }
    resume() {
      return Promise.resolve();
    }
    close() {
      return Promise.resolve();
    }
  }

  vi.stubGlobal("AudioContext", MockAudioContext);
  return { start, stop, disconnect, connect, setValueAtTime, exponentialRampToValueAtTime };
}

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

const SAMPLE_ITEMS: InventoryItem[] = [
  {
    id: "wood-sword",
    name: "Wooden Sword",
    rarity: "common",
    icon: <SwordIcon size={18} />,
    category: "Weapon",
    description: "Reliable starter blade.",
    quantity: 2,
    stats: [{ label: "ATK", value: "+6" }],
  },
  {
    id: "azure-shield",
    name: "Azure Shield",
    rarity: "rare",
    icon: <ShieldIcon size={18} />,
    category: "Armor",
    description: "Tempered cobalt steel.",
    equipped: true,
    stats: [{ label: "DEF", value: "+14" }],
  },
  {
    id: "void-charm",
    name: "Void Charm",
    rarity: "epic",
    icon: <SparklesIcon size={18} />,
    category: "Relic",
    description: "Hums with arcane energy.",
    stats: [
      { label: "MP", value: "+40" },
      { label: "MAG", value: "+12" },
    ],
  },
  {
    id: "sun-crown",
    name: "Sun Crown",
    rarity: "legendary",
    icon: <TrophyIcon size={18} />,
    category: "Helm",
    description: "Relic of the Pixel King.",
    stats: [{ label: "ALL", value: "+20" }],
  },
];

const SAMPLE_DOCK_ITEMS: ArcadeDockItem[] = [
  { id: "home", label: "Home", icon: <HeartIcon size={18} /> },
  { id: "files", label: "Files", icon: <FolderIcon size={18} />, badge: 3 },
  { id: "term", label: "Terminal", icon: <TerminalIcon size={18} /> },
  { id: "settings", label: "Settings", icon: <SettingsIcon size={18} /> },
];

describe("Phase 2 Web Audio 8-bit API & chiptune sequencer", () => {
  afterEach(() => {
    vi.useRealTimers();
    resetPixelSoundContext();
    vi.unstubAllGlobals();
  });

  it("supports all 13 NibbleSoundKind values safely in jsdom and with AudioContext", () => {
    expect(NIBBLE_SOUND_KINDS).toEqual([
      "click",
      "confirm",
      "toggle",
      "error",
      "blip",
      "hover",
      "open",
      "close",
      "window-open",
      "window-close",
      "success",
      "levelup",
      "equip",
    ]);

    // Without AudioContext: safe no-op
    for (const kind of NIBBLE_SOUND_KINDS) {
      expect(() => playPixelSound(kind)).not.toThrow();
      expect(playPixelSound(kind)).toBe(false);
    }

    // With mock AudioContext: plays every kind
    const mock = installMockAudioContext();
    for (const kind of NIBBLE_SOUND_KINDS) {
      expect(playPixelSound(kind)).toBe(true);
    }
    expect(mock.start.mock.calls.length).toBeGreaterThanOrEqual(NIBBLE_SOUND_KINDS.length);
  });

  it("exposes 3 original CHIPTUNE_TRACKS with complete metadata and notes", () => {
    expect(CHIPTUNE_TRACKS).toHaveLength(3);
    expect(CHIPTUNE_TRACKS.map((t) => t.id)).toEqual([
      "pixel-horizon",
      "dungeon-pulse",
      "gameboy-drift",
    ]);

    for (const track of CHIPTUNE_TRACKS) {
      expect(track.title.length).toBeGreaterThan(0);
      expect(track.artist.length).toBeGreaterThan(0);
      expect(track.bpm).toBeGreaterThan(0);
      expect(track.durationSec).toBeGreaterThan(0);
      expect(track.notes.length).toBeGreaterThan(10);
    }
  });

  it("runs createChiptunePlayer safely without AudioContext and advances clock/visualizer", () => {
    vi.useFakeTimers();
    const player = createChiptunePlayer({ bars: 12, volume: 0.7 });

    const initial = player.getState();
    expect(initial.playing).toBe(false);
    expect(initial.track.id).toBe("pixel-horizon");
    expect(initial.levels).toHaveLength(12);

    player.play();
    expect(player.getState().playing).toBe(true);

    vi.advanceTimersByTime(480);
    const mid = player.getState();
    expect(mid.currentTime).toBeGreaterThan(0.3);
    expect(mid.levels).not.toEqual(initial.levels);

    player.seek(2.5);
    expect(player.getState().currentTime).toBe(2.5);

    player.setVolume(0.25);
    expect(player.getState().volume).toBe(0.25);

    player.next();
    expect(player.getState().track.id).toBe("dungeon-pulse");
    expect(player.getState().currentTime).toBe(0);

    player.prev();
    expect(player.getState().track.id).toBe("pixel-horizon");

    player.pause();
    expect(player.getState().playing).toBe(false);

    player.destroy();
  });

  it("schedules real oscillators when AudioContext exists", () => {
    const mock = installMockAudioContext();
    const player = createChiptunePlayer({ volume: 0.5 });

    player.play();
    expect(mock.start.mock.calls.length).toBe(CHIPTUNE_TRACKS[0].notes.length);

    player.pause();
    expect(mock.stop).toHaveBeenCalled();

    player.destroy();
  });
});

describe("PixelPlayer", () => {
  afterEach(() => {
    vi.useRealTimers();
    resetPixelSoundContext();
    vi.unstubAllGlobals();
  });

  it("renders default paused state, 12 visualizer bars, and toggles play/pause & tracks", () => {
    vi.useFakeTimers();
    const onTrackChange = vi.fn();
    render(
      <NibbleProvider target="self">
        <PixelPlayer onTrackChange={onTrackChange} />
      </NibbleProvider>,
    );

    const root = screen.getByRole("region", { name: "PIXEL PLAYER" });
    expect(root).toHaveAttribute("data-playing", "false");
    expect(root).toHaveAttribute("data-track-id", "pixel-horizon");
    expect(screen.getByText("132 BPM")).toBeInTheDocument();

    const bars = root.querySelectorAll('[data-slot="visualizer-bar"]');
    expect(bars).toHaveLength(12);
    const initialLevels = Array.from(bars).map((el) => el.getAttribute("data-level"));

    // Play
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(root).toHaveAttribute("data-playing", "true");
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    const activeLevels = Array.from(
      root.querySelectorAll('[data-slot="visualizer-bar"]'),
    ).map((el) => el.getAttribute("data-level"));
    expect(activeLevels).not.toEqual(initialLevels);

    // Next / Prev
    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    expect(root).toHaveAttribute("data-track-id", "dungeon-pulse");
    expect(onTrackChange).toHaveBeenCalledWith(CHIPTUNE_TRACKS[1], 1);

    fireEvent.click(screen.getByRole("button", { name: "Previous track" }));
    expect(root).toHaveAttribute("data-track-id", "pixel-horizon");

    // Select from playlist
    const trackList = within(root).getByRole("list", { name: "Playlist" });
    fireEvent.click(within(trackList).getByText("Gameboy Drift"));
    expect(root).toHaveAttribute("data-track-id", "gameboy-drift");

    // Seek & Mute / Volume
    const seekInput = screen.getByLabelText("Seek position") as HTMLInputElement;
    fireEvent.change(seekInput, { target: { value: "3" } });
    expect(screen.getByText("00:03")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mute" }));
    expect(screen.getByRole("button", { name: "Unmute" })).toBeInTheDocument();

    const volumeInput = screen.getByLabelText("Volume") as HTMLInputElement;
    fireEvent.change(volumeInput, { target: { value: "0.4" } });
    expect(volumeInput.value).toBe("0.4");
    expect(screen.getByRole("button", { name: "Mute" })).toBeInTheDocument();

    // Pause
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(root).toHaveAttribute("data-playing", "false");
  });

  it("hides track list when showTrackList is false", () => {
    render(<PixelPlayer showTrackList={false} bars={8} />);
    const root = screen.getByRole("region", { name: "PIXEL PLAYER" });
    expect(root.querySelector('[data-slot="track-list"]')).toBeNull();
    expect(root.querySelectorAll('[data-slot="visualizer-bar"]')).toHaveLength(8);
  });
});

describe("InventoryGrid", () => {
  afterEach(() => {
    resetPixelSoundContext();
    vi.unstubAllGlobals();
  });

  it("renders 4 rarities, empty pixel slots, rarity filters, inspector, and equip SFX", () => {
    const mock = installMockAudioContext();
    const onSelect = vi.fn();
    const onEquip = vi.fn();

    render(
      <NibbleProvider target="self" defaultSoundEnabled>
        <InventoryGrid
          items={SAMPLE_ITEMS}
          columns={4}
          totalSlots={8}
          onSelect={onSelect}
          onEquip={onEquip}
        />
      </NibbleProvider>,
    );

    const root = screen.getByRole("region", { name: "INVENTORY" });
    const occupied = root.querySelectorAll('[data-slot="inventory-slot"][data-empty="false"]');
    const empty = root.querySelectorAll('[data-slot="inventory-slot"][data-empty="true"]');
    expect(occupied).toHaveLength(4);
    expect(empty).toHaveLength(4);

    // Check 4 rarity badges/attributes
    const rarities = Array.from(occupied).map((el) => el.getAttribute("data-rarity"));
    expect(rarities).toEqual(["common", "rare", "epic", "legendary"]);

    // Select legendary item & inspect stats
    const crownBtn = screen.getByRole("button", { name: /Sun Crown/i });
    fireEvent.click(crownBtn);
    expect(onSelect).toHaveBeenCalledWith(SAMPLE_ITEMS[3]);
    expect(root.querySelector('[data-slot="detail-name"]')).toHaveTextContent("Sun Crown");
    expect(root.querySelector('[data-slot="detail-rarity"]')).toHaveTextContent("Legendary");
    expect(root.querySelector('[data-slot="detail-stats"]')).toHaveTextContent("+20");

    // Equip plays 'equip' SFX
    const startBeforeEquip = mock.start.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /^Equip$/i }));
    expect(onEquip).toHaveBeenCalledWith(SAMPLE_ITEMS[3]);
    expect(mock.start.mock.calls.length).toBeGreaterThan(startBeforeEquip);

    // Filter to Rare only
    fireEvent.click(screen.getByRole("button", { name: /Rare \(1\)/i }));
    expect(root.querySelectorAll('[data-slot="inventory-slot"][data-empty="false"]')).toHaveLength(1);
    expect(root.querySelector('[data-slot="detail-name"]')).toHaveTextContent("Azure Shield");
    expect(screen.getByRole("button", { name: /^Unequip$/i })).toBeInTheDocument();

    // Reset filter to All
    fireEvent.click(screen.getByRole("button", { name: /All \(4\)/i }));
    expect(root.querySelectorAll('[data-slot="inventory-slot"][data-empty="false"]')).toHaveLength(4);
  });
});

describe("ArcadeDock", () => {
  it("applies stepped magnification, tooltip, active indicator, keyboard nav, and position", () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <NibbleProvider target="self">
        <ArcadeDock
          items={SAMPLE_DOCK_ITEMS}
          defaultActiveId="home"
          onSelect={onSelect}
          magnification
          position="inline"
        />
      </NibbleProvider>,
    );

    const dock = screen.getByRole("navigation", { name: "Arcade dock" });
    expect(dock).toHaveAttribute("data-position", "inline");

    const buttons = within(dock).getAllByRole("button");
    expect(buttons[0]).toHaveAttribute("data-active", "true");
    expect(within(buttons[1]).getByText("3")).toBeInTheDocument();

    // Hover item index 1 -> stepped scale: [1.15, 1.35, 1.15, 1]
    fireEvent.mouseEnter(buttons[1]);
    expect(buttons.map((b) => b.getAttribute("data-scale"))).toEqual([
      "1.15",
      "1.35",
      "1.15",
      "1",
    ]);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Files");

    // Click selects item
    fireEvent.click(buttons[2]);
    expect(onSelect).toHaveBeenCalledWith(SAMPLE_DOCK_ITEMS[2]);
    expect(buttons[2]).toHaveAttribute("data-active", "true");

    // Keyboard navigation
    fireEvent.keyDown(buttons[2], { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[3]);
    fireEvent.keyDown(buttons[3], { key: "Home" });
    expect(document.activeElement).toBe(buttons[0]);
    fireEvent.keyDown(buttons[0], { key: "End" });
    expect(document.activeElement).toBe(buttons[3]);

    // Mouse leave resets scale
    fireEvent.mouseLeave(dock);
    expect(buttons.map((b) => b.getAttribute("data-scale"))).toEqual(["1", "1", "1", "1"]);

    // Disable magnification & bottom position
    rerender(
      <NibbleProvider target="self">
        <ArcadeDock
          items={SAMPLE_DOCK_ITEMS}
          activeId="home"
          magnification={false}
          position="bottom"
        />
      </NibbleProvider>,
    );
    expect(dock).toHaveAttribute("data-position", "bottom");
    expect(dock.className).toContain("fixed");
    fireEvent.mouseEnter(buttons[1]);
    expect(buttons[1]).toHaveAttribute("data-scale", "1");
  });
});

describe("CrtOverlay", () => {
  it("toggles visibility, applies intensity, phosphor, vignette, scope, and remains pointer-events-none", () => {
    const { container, rerender } = render(
      <CrtOverlay enabled intensity="heavy" phosphor="green" vignette scope="container" />,
    );

    const overlay = container.querySelector('[data-nibble-block="crt-overlay"]') as HTMLElement;
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay).toHaveAttribute("data-intensity", "heavy");
    expect(overlay).toHaveAttribute("data-phosphor", "green");
    expect(overlay).toHaveAttribute("data-vignette", "true");
    expect(overlay).toHaveAttribute("data-scope", "container");
    expect(overlay.className).toContain("pointer-events-none");
    expect(overlay.className).toContain("absolute");
    expect(overlay.className).toContain("z-10");
    expect(overlay.className).not.toContain("z-40");

    rerender(
      <CrtOverlay enabled intensity="subtle" phosphor="amber" vignette={false} scope="fullscreen" />,
    );
    expect(overlay).toHaveAttribute("data-intensity", "subtle");
    expect(overlay).toHaveAttribute("data-phosphor", "amber");
    expect(overlay).toHaveAttribute("data-vignette", "false");
    expect(overlay).toHaveAttribute("data-scope", "fullscreen");
    expect(overlay.className).toContain("fixed");

    rerender(<CrtOverlay enabled={false} />);
    expect(container.querySelector('[data-nibble-block="crt-overlay"]')).toBeNull();
  });
});

describe("@registry pragmas for Phase 2 signature blocks", () => {
  const expected = [
    { file: "pixel-player.tsx", name: "pixel-player" },
    { file: "inventory-grid.tsx", name: "inventory-grid" },
    { file: "arcade-dock.tsx", name: "arcade-dock" },
    { file: "crt-overlay.tsx", name: "crt-overlay" },
  ];

  it.each(expected)(
    "$file has valid @registry block pragma and no cross-imports from ../components",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toBeDefined();
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});
