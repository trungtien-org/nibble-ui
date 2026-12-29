import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CrtOverlay,
  NibbleProvider,
  PixelWindow,
  RpgDialog,
  RpgMenu,
  playPixelSound,
  resetPixelSoundContext,
  useNibble,
} from "../index";
import * as soundLib from "../lib/sound";

afterEach(() => {
  vi.restoreAllMocks();
  resetPixelSoundContext();
  document.documentElement.removeAttribute("data-nibble-reduced-motion");
});

function ReducedMotionProbe() {
  const { reducedMotion } = useNibble();
  return <span data-testid="rm-value">{String(reducedMotion)}</span>;
}

describe("v0.14.0 NibbleProvider prefers-reduced-motion sync", () => {
  it("exposes reducedMotion and syncs data-nibble-reduced-motion on root and scoped self", () => {
    const { container } = render(
      <NibbleProvider reducedMotion={true}>
        <ReducedMotionProbe />
        <NibbleProvider target="self" reducedMotion={false} className="nested-stage">
          <span>inner</span>
        </NibbleProvider>
      </NibbleProvider>,
    );

    expect(screen.getByTestId("rm-value")).toHaveTextContent("true");
    expect(document.documentElement).toHaveAttribute("data-nibble-reduced-motion", "true");
    const stage = container.querySelector(".nested-stage");
    expect(stage).toHaveAttribute("data-nibble-reduced-motion", "false");
  });

  it("reads OS prefers-reduced-motion media query automatically", () => {
    const matchMediaSpy = vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("prefers-reduced-motion"),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    render(
      <NibbleProvider>
        <ReducedMotionProbe />
      </NibbleProvider>,
    );

    expect(matchMediaSpy).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
    expect(screen.getByTestId("rm-value")).toHaveTextContent("true");
    expect(document.documentElement).toHaveAttribute("data-nibble-reduced-motion", "true");
  });
});

describe("v0.14.0 RpgMenu & upgraded RpgDialog", () => {
  const ITEMS = [
    { id: "attack", label: "Attack", description: "Strike with Buster Pixel Blade." },
    { id: "magic", label: "Magic", cost: "12 MP", description: "Cast Bolt2 across all targets." },
    { id: "summon", label: "Summon", disabled: true, description: "Requires Materia equipped." },
    { id: "item", label: "Item", badge: "x4", description: "Use Hi-Potion or Ether." },
  ];

  const PARTY = [
    {
      id: "cloud",
      name: "Kael",
      role: "SOLDIER",
      level: 28,
      hp: 820,
      maxHp: 980,
      mp: 110,
      maxMp: 160,
      atb: 100,
    },
    {
      id: "aeris",
      name: "Lina",
      role: "White Mage",
      level: 26,
      hp: 140,
      maxHp: 720,
      mp: 240,
      maxMp: 260,
      atb: 65,
      status: "HASTE",
    },
  ];

  it("renders glove cursor, party HP/MP/ATB bars, and navigates skipping disabled items", () => {
    const onSelect = vi.fn();
    const onCancel = vi.fn();

    render(
      <NibbleProvider target="self" defaultTheme="rpg" defaultMode="dark">
        <RpgMenu
          title="BATTLE COMMAND"
          subtitle="SECTOR 7"
          items={ITEMS}
          party={PARTY}
          currencyValue="4,820"
          location="Midgar Plate"
          onSelect={onSelect}
          onCancel={onCancel}
        />
      </NibbleProvider>,
    );

    const menu = screen.getByRole("region", { name: "BATTLE COMMAND" });
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    expect(menu.querySelector('[data-slot="rpg-glove-cursor"]')).not.toBeNull();
    expect(screen.getByText("Strike with Buster Pixel Blade.")).toBeInTheDocument();
    expect(screen.getByText("READY")).toBeInTheDocument();
    expect(screen.getByText("4,820 GIL")).toBeInTheDocument();

    // ArrowDown -> Magic
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Cast Bolt2 across all targets.")).toBeInTheDocument();

    // ArrowDown skips disabled Summon -> lands on Item
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(options[3]).toHaveAttribute("aria-selected", "true");

    // Enter selects Item
    fireEvent.keyDown(menu, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "item" }));

    // Escape triggers cancel
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("renders RpgGloveCursor inside RpgDialog choices by default", () => {
    render(
      <RpgDialog
        speaker="Elder"
        text="Ready?"
        speed={0}
        choices={[
          { id: "yes", label: "Yes, let us go" },
          { id: "no", label: "Not yet" },
        ]}
      />,
    );

    const dialog = screen.getByRole("region", { name: "Dialogue from Elder" });
    expect(dialog.querySelector('[data-slot="rpg-glove-cursor"]')).not.toBeNull();
  });
});

describe("v0.14.0 CrtOverlay curvature & OS 95/98 PixelWindow sounds", () => {
  it("supports curvature, apertureGrille, and disables flicker under reducedMotion", () => {
    const { container } = render(
      <NibbleProvider target="self" reducedMotion={true}>
        <CrtOverlay enabled curvature apertureGrille phosphor="amber" intensity="medium" />
      </NibbleProvider>,
    );

    const overlay = container.querySelector('[data-nibble-block="crt-overlay"]');
    expect(overlay).not.toBeNull();
    expect(overlay).toHaveAttribute("data-curvature", "true");
    expect(overlay).toHaveAttribute("data-aperture-grille", "true");
    expect(overlay).toHaveAttribute("data-flicker", "false");
    expect(overlay?.className).toContain("nb-crt-curvature");
    expect(overlay?.className).not.toContain("nb-crt-flicker");
  });

  it("plays window-close and window-open Web Audio cues on PixelWindow close/reopen", () => {
    const soundSpy = vi.spyOn(soundLib, "playPixelSound").mockReturnValue(true);

    render(
      <NibbleProvider target="self" defaultTheme="win98" defaultSoundEnabled={true}>
        <PixelWindow title="System Properties">
          <p>Windows 98 Pixel Edition</p>
        </PixelWindow>
      </NibbleProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close System Properties" }));
    expect(soundSpy).toHaveBeenCalledWith("window-close");

    fireEvent.click(screen.getByRole("button", { name: /Reopen System Properties/i }));
    expect(soundSpy).toHaveBeenCalledWith("window-open");

    // Verify new sound kinds are safe no-ops in jsdom without AudioContext
    soundSpy.mockRestore();
    expect(playPixelSound("window-open")).toBe(false);
    expect(playPixelSound("window-close")).toBe(false);
  });
});
