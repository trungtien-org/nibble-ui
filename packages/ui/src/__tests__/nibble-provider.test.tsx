import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NibbleProvider, useNibble, usePixelSound } from "../provider/NibbleProvider";
import { resetPixelSoundContext } from "../lib/sound";

function ThemeProbe({ testIdPrefix = "" }: { testIdPrefix?: string }) {
  const {
    theme,
    setTheme,
    mode,
    toggleMode,
    soundEnabled,
    setSoundEnabled,
    crtEnabled,
    setCrtEnabled,
    playSound,
  } = useNibble();
  const sound = usePixelSound();

  return (
    <div>
      <span data-testid={`${testIdPrefix}state`}>
        {theme}|{mode}|sound:{String(soundEnabled)}|crt:{String(crtEnabled)}|hookSound:
        {String(sound.soundEnabled)}
      </span>
      <button type="button" onClick={() => setTheme("win98")}>
        {testIdPrefix}set-win98
      </button>
      <button type="button" onClick={() => setTheme("gameboy")}>
        {testIdPrefix}set-gameboy
      </button>
      <button type="button" onClick={toggleMode}>
        {testIdPrefix}toggle-mode
      </button>
      <button type="button" onClick={() => setSoundEnabled(!soundEnabled)}>
        {testIdPrefix}toggle-sound
      </button>
      <button type="button" onClick={() => setCrtEnabled(!crtEnabled)}>
        {testIdPrefix}toggle-crt
      </button>
      <button type="button" onClick={() => playSound("click")}>
        {testIdPrefix}play
      </button>
    </div>
  );
}

describe("NibbleProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetPixelSoundContext();
    document.documentElement.removeAttribute("data-nibble-theme");
    document.documentElement.removeAttribute("data-nibble-mode");
    document.documentElement.removeAttribute("data-nibble-crt");
  });

  it("defaults to 8bit/light with sound and CRT disabled on root", () => {
    render(
      <NibbleProvider>
        <ThemeProbe />
      </NibbleProvider>,
    );

    expect(screen.getByTestId("state")).toHaveTextContent(
      "8bit|light|sound:false|crt:false|hookSound:false",
    );
    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "8bit");
    expect(document.documentElement).toHaveAttribute("data-nibble-mode", "light");
    expect(document.documentElement).toHaveAttribute("data-nibble-crt", "false");

    fireEvent.click(screen.getByText("set-win98"));
    fireEvent.click(screen.getByText("toggle-mode"));
    fireEvent.click(screen.getByText("toggle-crt"));
    fireEvent.click(screen.getByText("toggle-sound"));

    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "win98");
    expect(document.documentElement).toHaveAttribute("data-nibble-mode", "dark");
    expect(document.documentElement).toHaveAttribute("data-nibble-crt", "true");
    expect(screen.getByTestId("state")).toHaveTextContent(
      "win98|dark|sound:true|crt:true|hookSound:true",
    );
  });

  it("supports isolated nested target='self' preview stages without mutating root", () => {
    const { container } = render(
      <NibbleProvider defaultTheme="8bit" defaultMode="light">
        <ThemeProbe testIdPrefix="root-" />
        <NibbleProvider
          target="self"
          defaultTheme="rpg"
          defaultMode="dark"
          defaultCrtEnabled={true}
          className="stage-box"
        >
          <ThemeProbe testIdPrefix="stage-" />
        </NibbleProvider>
      </NibbleProvider>,
    );

    const stage = container.querySelector(".stage-box");
    expect(stage).not.toBeNull();
    expect(stage).toHaveAttribute("data-nibble-theme", "rpg");
    expect(stage).toHaveAttribute("data-nibble-mode", "dark");
    expect(stage).toHaveAttribute("data-nibble-crt", "true");
    expect(stage).toHaveClass("nb-root");

    // Root stays untouched
    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "8bit");
    expect(document.documentElement).toHaveAttribute("data-nibble-mode", "light");

    fireEvent.click(screen.getByText("stage-set-gameboy"));
    expect(stage).toHaveAttribute("data-nibble-theme", "gameboy");
    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "8bit");
  });

  it("supports controlled theme/mode and storageKey persistence", () => {
    const onThemeChange = vi.fn();
    const { rerender } = render(
      <NibbleProvider
        theme="neo"
        mode="dark"
        onThemeChange={onThemeChange}
        storageKey="nibble-test-key"
      >
        <ThemeProbe />
      </NibbleProvider>,
    );

    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "neo");
    expect(document.documentElement).toHaveAttribute("data-nibble-mode", "dark");

    fireEvent.click(screen.getByText("set-win98"));
    expect(onThemeChange).toHaveBeenCalledWith("win98");
    // Remains controlled until parent updates prop
    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "neo");

    rerender(
      <NibbleProvider
        theme="win98"
        mode="dark"
        onThemeChange={onThemeChange}
        storageKey="nibble-test-key"
      >
        <ThemeProbe />
      </NibbleProvider>,
    );

    expect(document.documentElement).toHaveAttribute("data-nibble-theme", "win98");
    expect(window.localStorage.getItem("nibble-test-key")).toContain('"theme":"win98"');
  });

  it("provides a safe fallback outside a provider", () => {
    render(<ThemeProbe />);
    expect(screen.getByTestId("state")).toHaveTextContent("8bit|light|sound:false|crt:false");
    expect(() => fireEvent.click(screen.getByText("play"))).not.toThrow();
  });
});
