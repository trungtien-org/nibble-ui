import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NibbleProvider,
  PixelWindow,
  RetroTerminal,
  RpgDialog,
  StatBar,
  useNibble,
} from "../index";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("PixelWindow", () => {
  it("renders title, menuBar, body, and statusBar", () => {
    render(
      <PixelWindow
        title="Quest Log"
        menuBar={<span>File Edit</span>}
        statusBar={<span>Ready</span>}
      >
        <p>Slime Cave</p>
      </PixelWindow>,
    );

    expect(screen.getByText("Quest Log")).toBeInTheDocument();
    expect(screen.getByText("File Edit")).toBeInTheDocument();
    expect(screen.getByText("Slime Cave")).toBeInTheDocument();
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it("toggles minimize and restores content", () => {
    render(
      <PixelWindow title="Notes" menuBar={<span>Menu</span>} statusBar={<span>Status</span>}>
        <p>Secret map</p>
      </PixelWindow>,
    );

    const win = screen.getByRole("region", { name: "Notes" });
    expect(win).toHaveAttribute("data-minimized", "false");

    fireEvent.click(screen.getByRole("button", { name: "Minimize Notes" }));
    expect(win).toHaveAttribute("data-minimized", "true");
    expect(screen.queryByText("Secret map")).not.toBeInTheDocument();
    expect(screen.queryByText("Menu")).not.toBeInTheDocument();
    expect(screen.queryByText("Status")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Restore Notes" }));
    expect(win).toHaveAttribute("data-minimized", "false");
    expect(screen.getByText("Secret map")).toBeInTheDocument();
  });

  it("toggles maximize/restore and un-minimizes when maximized", () => {
    render(
      <PixelWindow title="Paint" defaultMinimized>
        <p>Canvas</p>
      </PixelWindow>,
    );

    const win = screen.getByRole("region", { name: "Paint" });
    expect(win).toHaveAttribute("data-minimized", "true");

    fireEvent.click(screen.getByRole("button", { name: "Maximize Paint" }));
    expect(win).toHaveAttribute("data-minimized", "false");
    expect(win).toHaveAttribute("data-maximized", "true");
    expect(win.className).toContain("fixed");
    expect(screen.getByText("Canvas")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Restore size of Paint" }));
    expect(win).toHaveAttribute("data-maximized", "false");
  });

  it("calls onClose when provided", () => {
    const onClose = vi.fn();
    render(
      <PixelWindow title="Alert" onClose={onClose}>
        <p>Body</p>
      </PixelWindow>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close Alert" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("hides and shows Reopen button when closed without onClose", () => {
    render(
      <PixelWindow title="Inventory">
        <p>Potion x3</p>
      </PixelWindow>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close Inventory" }));
    expect(screen.queryByText("Potion x3")).not.toBeInTheDocument();

    const reopenBtn = screen.getByRole("button", { name: /Reopen Inventory/i });
    expect(reopenBtn).toBeInTheDocument();

    fireEvent.click(reopenBtn);
    expect(screen.getByText("Potion x3")).toBeInTheDocument();
  });
});

describe("RpgDialog", () => {
  it("reveals text via typewriter and calls onComplete once", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(
      <RpgDialog
        speaker="Hero"
        text="Hi!"
        portraitEmoji="🗡️"
        speed={20}
        onComplete={onComplete}
      />,
    );

    const dialog = screen.getByRole("region", { name: "Dialogue from Hero" });
    expect(screen.getByText("Hero")).toBeInTheDocument();
    expect(screen.getByText("🗡️")).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-complete", "false");

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(screen.getByText("H")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(screen.getByText("Hi!")).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-complete", "true");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("skips typewriter on click and advances on subsequent click", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const onAdvance = vi.fn();
    render(
      <RpgDialog
        speaker="NPC"
        text="Welcome traveler."
        speed={50}
        onComplete={onComplete}
        onAdvance={onAdvance}
      />,
    );

    const dialog = screen.getByRole("region", { name: "Dialogue from NPC" });
    fireEvent.click(dialog);
    expect(screen.getByText("Welcome traveler.")).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-complete", "true");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onAdvance).not.toHaveBeenCalled();

    fireEvent.click(dialog);
    expect(onAdvance).toHaveBeenCalledTimes(1);
  });

  it("skips typewriter on Enter and navigates choices skipping disabled options", () => {
    vi.useFakeTimers();
    const onSelectChoice = vi.fn();
    const onAdvance = vi.fn();
    render(
      <RpgDialog
        speaker="Elder"
        text="Choose your path."
        speed={50}
        choices={[
          { id: "sword", label: "Sword" },
          { id: "locked", label: "Forbidden", disabled: true },
          { id: "shield", label: "Shield" },
        ]}
        onSelectChoice={onSelectChoice}
        onAdvance={onAdvance}
      />,
    );

    const dialog = screen.getByRole("region", { name: "Dialogue from Elder" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "Enter" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    // ArrowDown skips disabled index 1 and lands on index 2 ("Shield")
    fireEvent.keyDown(dialog, { key: "ArrowDown" });
    expect(options[2]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(dialog, { key: "Enter" });
    expect(onSelectChoice).toHaveBeenCalledWith("shield");
    expect(onAdvance).not.toHaveBeenCalled();

    fireEvent.click(options[0]);
    expect(onSelectChoice).toHaveBeenCalledWith("sword");
    expect(onAdvance).not.toHaveBeenCalled();
  });
});

describe("StatBar", () => {
  it("renders segmented meter with proper ARIA and clamped values", () => {
    render(<StatBar label="HP" value={70} max={100} kind="hp" segments={10} />);

    const meter = screen.getByRole("meter", { name: "HP" });
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(meter).toHaveAttribute("aria-valuenow", "70");
    expect(meter).toHaveAttribute("data-low", "false");
    expect(screen.getByText("70/100")).toBeInTheDocument();

    const segments = meter.querySelectorAll('[data-slot="segment"]');
    expect(segments).toHaveLength(10);
    const filled = meter.querySelectorAll('[data-slot="segment"][data-filled="true"]');
    expect(filled).toHaveLength(7);
  });

  it("activates warning blink when ratio <= lowThreshold for hp/mp but not xp", () => {
    const { rerender } = render(
      <StatBar label="HP" value={20} max={100} kind="hp" segments={10} />,
    );

    let meter = screen.getByRole("meter", { name: "HP" });
    expect(meter).toHaveAttribute("data-low", "true");
    const hpFilled = meter.querySelector('[data-slot="segment"][data-filled="true"]');
    expect(hpFilled?.className).toContain("nb-blink-low");

    rerender(
      <StatBar label="XP" value={10} max={100} kind="xp" segments={10} showNumbers={false} />,
    );
    meter = screen.getByRole("meter", { name: "XP" });
    expect(meter).toHaveAttribute("data-low", "false");
    expect(screen.queryByText("10/100")).not.toBeInTheDocument();
  });

  it("clamps negative and overflow values", () => {
    const { rerender } = render(<StatBar label="MP" value={-10} max={50} kind="mp" />);
    let meter = screen.getByRole("meter", { name: "MP" });
    expect(meter).toHaveAttribute("aria-valuenow", "0");
    expect(meter.querySelectorAll('[data-filled="true"]')).toHaveLength(0);

    rerender(<StatBar label="MP" value={999} max={50} kind="mp" segments={5} />);
    meter = screen.getByRole("meter", { name: "MP" });
    expect(meter).toHaveAttribute("aria-valuenow", "50");
    expect(meter.querySelectorAll('[data-filled="true"]')).toHaveLength(5);
  });
});

function ThemeProbe() {
  const { theme } = useNibble();
  return <span data-testid="active-theme">{theme}</span>;
}

describe("RetroTerminal", () => {
  it("runs built-in commands including help, theme switch, whoami, and clear", () => {
    render(
      <NibbleProvider defaultTheme="8bit" target="self">
        <ThemeProbe />
        <RetroTerminal />
      </NibbleProvider>,
    );

    const input = screen.getByRole("textbox", { name: "Terminal command input" });

    fireEvent.change(input, { target: { value: "help" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText(/Available commands:/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "whoami" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("player1@nibble-ui")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "theme gameboy" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByTestId("active-theme")).toHaveTextContent("gameboy");
    expect(screen.getByText("Switched theme to 'gameboy'.")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "clear" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByText("player1@nibble-ui")).not.toBeInTheDocument();
  });

  it("supports custom onCommand and arrow-key command history", () => {
    const onCommand = vi.fn((cmd: string) =>
      cmd === "ping" ? "pong" : ["line-1", "line-2"],
    );

    render(<RetroTerminal onCommand={onCommand} initialLines={[]} />);
    const input = screen.getByRole("textbox", { name: "Terminal command input" });

    fireEvent.change(input, { target: { value: "ping" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("pong")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "multi" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("line-1")).toBeInTheDocument();
    expect(screen.getByText("line-2")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "draft" } });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input).toHaveValue("multi");

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input).toHaveValue("ping");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveValue("multi");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveValue("draft");
  });

  it("copies terminal log and displays Copied! feedback", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <RetroTerminal
        prompt=">"
        initialLines={[
          { type: "system", text: "boot ok" },
          { type: "input", text: "ls" },
          { type: "output", text: "README.md" },
        ]}
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy terminal log" }));
    });

    expect(writeText).toHaveBeenCalledWith("boot ok\n> ls\nREADME.md");
    expect(screen.getByText("Copied!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(screen.getByText("Copy")).toBeInTheDocument();
  });

  it("respects crt=false and interactive=false", () => {
    render(<RetroTerminal crt={false} interactive={false} />);

    const terminal = screen.getByRole("region", { name: "NIBBLE TERMINAL" });
    expect(terminal).toHaveAttribute("data-crt", "false");
    expect(
      screen.queryByRole("textbox", { name: "Terminal command input" }),
    ).not.toBeInTheDocument();
  });
});
