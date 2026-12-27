import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ActionButton,
  AnimatedNumber,
  AnnouncementBar,
  CodeBlock,
  Combobox,
  Countdown,
  EmptyState,
  HoldButton,
  JsonInspector,
  NibbleProvider,
  OtpInput,
  RadioGroup,
  RadioGroupItem,
  SecretField,
  SegmentedControl,
  Skeleton,
} from "../index";

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
      {ui}
    </NibbleProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("OtpInput", () => {
  it("handles typing, paste distribution, backspace navigation, and onComplete", () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    renderWithProvider(
      <OtpInput length={6} onChange={onChange} onComplete={onComplete} />,
    );

    const slots = screen.getAllByRole("textbox") as HTMLInputElement[];
    expect(slots).toHaveLength(6);

    fireEvent.change(slots[0], { target: { value: "1" } });
    expect(slots[0].value).toBe("1");
    expect(document.activeElement).toBe(slots[1]);

    // Backspace on empty slot 1 clears slot 0 and focuses slot 0
    fireEvent.keyDown(slots[1], { key: "Backspace" });
    expect(slots[0].value).toBe("");
    expect(document.activeElement).toBe(slots[0]);

    // Arrow navigation
    fireEvent.keyDown(slots[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(slots[1]);
    fireEvent.keyDown(slots[1], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(slots[0]);

    // Paste full 6-digit code with non-digit separators from slot 2
    fireEvent.paste(slots[2], {
      clipboardData: { getData: () => "12-34-56" },
    });
    expect(slots.map((s) => s.value).join("")).toBe("123456");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("123456");
  });

  it("supports masked, error, and disabled props", () => {
    const { container } = renderWithProvider(
      <OtpInput length={4} defaultValue="12" masked error disabled />,
    );
    const group = container.querySelector('[data-slot="otp-input"]');
    expect(group).toHaveAttribute("data-error", "true");
    expect(group).toHaveAttribute("data-disabled", "true");

    const inputs = container.querySelectorAll("input");
    expect(inputs).toHaveLength(4);
    inputs.forEach((input) => {
      expect(input).toHaveAttribute("type", "password");
      expect(input).toBeDisabled();
      expect(input).toHaveAttribute("aria-invalid", "true");
    });
  });
});

describe("RadioGroup & SegmentedControl", () => {
  it("switches RadioGroup card selection", () => {
    const onValueChange = vi.fn();
    renderWithProvider(
      <RadioGroup
        defaultValue="basic"
        variant="card"
        onValueChange={onValueChange}
      >
        <RadioGroupItem value="basic" label="Basic" description="Starter tier" />
        <RadioGroupItem value="pro" label="Pro" description="Team tier" />
      </RadioGroup>,
    );

    const proRadio = screen.getByRole("radio", { name: /Pro/i });
    fireEvent.click(proRadio);
    expect(onValueChange).toHaveBeenCalledWith("pro", expect.anything());
    expect(proRadio).toHaveAttribute("aria-checked", "true");
  });

  it("supports SegmentedControl click and keyboard arrows skipping disabled options", () => {
    const onChange = vi.fn();
    renderWithProvider(
      <SegmentedControl
        defaultValue="day"
        size="sm"
        onChange={onChange}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week", disabled: true },
          { value: "month", label: "Month" },
        ]}
      />,
    );

    const dayBtn = screen.getByRole("radio", { name: "Day" });
    const monthBtn = screen.getByRole("radio", { name: "Month" });
    const weekBtn = screen.getByRole("radio", { name: "Week" });
    expect(weekBtn).toBeDisabled();

    dayBtn.focus();
    fireEvent.keyDown(dayBtn, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("month");
    expect(monthBtn).toHaveAttribute("aria-checked", "true");
    expect(document.activeElement).toBe(monthBtn);

    fireEvent.keyDown(monthBtn, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenCalledWith("day");
    expect(dayBtn).toHaveAttribute("aria-checked", "true");
  });
});

describe("Combobox", () => {
  const OPTIONS = [
    { value: "nes", label: "8-Bit NES", group: "Consoles", description: "Classic 8-bit" },
    { value: "gb", label: "Game Boy", group: "Consoles", description: "Green dot-matrix" },
    { value: "win98", label: "Windows 98", group: "Desktop", description: "Classic bevel" },
    { value: "disabled", label: "Locked Era", group: "Desktop", disabled: true },
  ];

  it("filters, navigates with keyboard, selects single option, and clears", () => {
    const onChange = vi.fn();
    renderWithProvider(
      <Combobox
        options={OPTIONS}
        placeholder="Pick era..."
        emptyText="Nothing here"
        clearable
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("combobox"));
    const search = screen.getByPlaceholderText("Search...");
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(screen.getByText("Nothing here")).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "game" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("gb");
    expect(screen.getByText("Game Boy")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Clear selection"));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByText("Pick era...")).toBeInTheDocument();
  });

  it("renders and removes chips in multiple mode", () => {
    const onChange = vi.fn();
    renderWithProvider(
      <Combobox
        multiple
        options={OPTIONS}
        defaultValue={["nes"]}
        onChange={onChange}
      />,
    );

    expect(screen.getByText("8-Bit NES")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: /Windows 98/i }));
    expect(onChange).toHaveBeenLastCalledWith(["nes", "win98"]);

    fireEvent.click(screen.getByLabelText("Remove 8-Bit NES"));
    expect(onChange).toHaveBeenLastCalledWith(["win98"]);
  });
});

describe("ActionButton & HoldButton", () => {
  it("morphs ActionButton through loading -> success -> idle", async () => {
    vi.useFakeTimers();
    let resolveFn: () => void = () => {};
    const onAction = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveFn = resolve;
        }),
    );

    renderWithProvider(
      <ActionButton
        onAction={onAction}
        loadingText="Saving..."
        successText="Saved!"
        resetDelayMs={1000}
      >
        Save
      </ActionButton>,
    );

    const btn = screen.getByRole("button", { name: "Save" });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("data-status", "loading");
    expect(screen.getByText("Saving...")).toBeInTheDocument();

    await act(async () => {
      resolveFn();
      await Promise.resolve();
    });
    expect(btn).toHaveAttribute("data-status", "success");
    expect(screen.getByText("Saved!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(btn).toHaveAttribute("data-status", "idle");
    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  it("morphs ActionButton to error on rejection and supports controlled status", async () => {
    vi.useFakeTimers();
    const onAction = vi.fn(() => Promise.reject(new Error("boom")));

    const { rerender } = renderWithProvider(
      <ActionButton
        onAction={onAction}
        errorText="Retry!"
        resetDelayMs={800}
      >
        Deploy
      </ActionButton>,
    );

    const btn = screen.getByRole("button", { name: "Deploy" });
    await act(async () => {
      fireEvent.click(btn);
      await Promise.resolve();
    });
    expect(btn).toHaveAttribute("data-status", "error");
    expect(screen.getByText("Retry!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(btn).toHaveAttribute("data-status", "idle");

    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
        <ActionButton status="loading" loadingText="Syncing">
          Deploy
        </ActionButton>
      </NibbleProvider>,
    );
    expect(screen.getByTestId("nibble-action-dots")).toBeInTheDocument();
  });

  it("requires full hold duration on HoldButton and resets on early release", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    renderWithProvider(
      <HoldButton
        durationMs={1000}
        onConfirm={onConfirm}
        holdText="Keep holding..."
        confirmedText="Deleted!"
        resetDelayMs={500}
      >
        Hold to Delete
      </HoldButton>,
    );

    const btn = screen.getByRole("button", { name: "Hold to Delete" });

    // Early release cancels progress
    fireEvent.pointerDown(btn);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(Number(btn.getAttribute("data-progress"))).toBeGreaterThan(0);
    fireEvent.pointerUp(btn);
    expect(Number(btn.getAttribute("data-progress"))).toBe(0);
    expect(onConfirm).not.toHaveBeenCalled();

    // Full keyboard Space hold confirms
    fireEvent.keyDown(btn, { key: " " });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Deleted!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText("Hold to Delete")).toBeInTheDocument();
  });

  it("cleans up HoldButton timer safely on unmount", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    const { unmount } = renderWithProvider(
      <HoldButton durationMs={600} onConfirm={onConfirm}>
        Hold
      </HoldButton>,
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Hold" }));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe("SecretField", () => {
  it("masks by default, toggles visibility, copies, and rotates", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const onRotate = vi.fn(() => Promise.resolve());
    renderWithProvider(
      <SecretField
        label="API Key"
        value="nbl_live_supersecret123"
        onRotate={onRotate}
      />,
    );

    const codeEl = document.querySelector('[data-slot="secret-field-value"]');
    expect(codeEl?.textContent).not.toContain("supersecret123");

    fireEvent.click(screen.getByLabelText("Show secret"));
    expect(codeEl?.textContent).toBe("nbl_live_supersecret123");

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Copy"));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith("nbl_live_supersecret123");
    expect(screen.getByText("Copied!")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Rotate"));
      await Promise.resolve();
    });
    expect(onRotate).toHaveBeenCalledTimes(1);
  });
});

describe("Skeleton & EmptyState", () => {
  it("renders all Skeleton variants and EmptyState content", () => {
    const { container } = renderWithProvider(
      <div>
        <Skeleton variant="rect" />
        <Skeleton variant="text" lines={4} />
        <Skeleton variant="avatar" />
        <Skeleton variant="card" />
        <EmptyState
          title="No quests yet"
          description="Create your first mission."
          action={<button type="button">New Quest</button>}
          compact
        />
      </div>,
    );

    expect(container.querySelector('[data-variant="rect"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="skeleton-line"]')).toHaveLength(4);
    expect(container.querySelector('[data-variant="avatar"]')).toBeInTheDocument();
    expect(container.querySelector('[data-variant="card"]')).toBeInTheDocument();
    expect(screen.getByText("No quests yet")).toBeInTheDocument();
    expect(screen.getByText("Create your first mission.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Quest" })).toBeInTheDocument();
  });
});

describe("AnimatedNumber & Countdown", () => {
  it("animates AnimatedNumber cleanly and renders tabular-nums", () => {
    vi.useFakeTimers();
    const { rerender } = renderWithProvider(
      <AnimatedNumber value={10} prefix="$" suffix=" USD" decimals={2} durationMs={200} />,
    );

    expect(screen.getByText("$10.00 USD")).toBeInTheDocument();

    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
        <AnimatedNumber value={100} prefix="$" suffix=" USD" decimals={2} durationMs={200} />
      </NibbleProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText("$100.00 USD")).toBeInTheDocument();
  });

  it("counts down and fires onComplete once at zero", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    renderWithProvider(
      <Countdown
        durationSec={3}
        labels={{ d: "Ngày", h: "Giờ", m: "Phút", s: "Giây" }}
        onComplete={onComplete}
      />,
    );

    const timer = screen.getByRole("timer");
    expect(within(timer).getByText("03")).toBeInTheDocument();
    expect(within(timer).getByText("Ngày")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(within(timer).getAllByText("00")).toHaveLength(4);
    expect(onComplete).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe("CodeBlock & JsonInspector", () => {
  it("renders CodeBlock with highlights, collapse toggle, maxLines expand, and copy", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const sample = ["const a = 1;", "const b = 2;", "const c = 3;", "export { a, b, c };"].join("\n");
    renderWithProvider(
      <CodeBlock
        code={sample}
        filename="demo.ts"
        language="ts"
        highlightLines={[2]}
        maxLines={2}
        collapsible
      />,
    );

    expect(document.querySelectorAll('[data-slot="code-line"]')).toHaveLength(2);
    expect(
      document.querySelector('[data-highlighted="true"]')?.textContent,
    ).toContain("const b = 2;");

    fireEvent.click(screen.getByText("Show all 4 lines"));
    expect(document.querySelectorAll('[data-slot="code-line"]')).toHaveLength(4);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Copy code"));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(sample);
    expect(screen.getByText("Copied!")).toBeInTheDocument();

    fireEvent.click(screen.getByText("demo.ts"));
    expect(document.querySelectorAll('[data-slot="code-line"]')).toHaveLength(0);
  });

  it("renders JsonInspector tree, handles circular data, and copies paths", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const data: Record<string, unknown> = {
      user: { name: "Nibble", scores: [10, 20] },
      active: true,
      empty: null,
    };
    data.self = data;

    renderWithProvider(
      <JsonInspector data={data} defaultExpandedDepth={3} title="Payload" />,
    );

    expect(screen.getByText("Payload")).toBeInTheDocument();
    expect(screen.getByText("[Circular]")).toBeInTheDocument();
    expect(screen.getByText('"Nibble"')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Copy path user.scores[0]"));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith("user.scores[0]");
  });
});

describe("AnnouncementBar", () => {
  it("renders variants, ticks countdown, triggers action, and persists dismiss", () => {
    vi.useFakeTimers();
    const onAction = vi.fn();
    const onDismiss = vi.fn();

    const { unmount } = renderWithProvider(
      <AnnouncementBar
        id="launch-v5"
        variant="info"
        message="Phase 5 is live!"
        actionLabel="Explore"
        countdownSec={125}
        persistDismiss
        onAction={onAction}
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByText("Phase 5 is live!")).toBeInTheDocument();
    expect(screen.getByText("02:05")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("02:00")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Explore"));
    expect(onAction).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByLabelText("Dismiss announcement"));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Phase 5 is live!")).not.toBeInTheDocument();
    unmount();

    // Remount with same id stays dismissed
    renderWithProvider(
      <AnnouncementBar
        id="launch-v5"
        message="Phase 5 is live!"
        persistDismiss
      />,
    );
    expect(screen.queryByText("Phase 5 is live!")).not.toBeInTheDocument();
  });
});
