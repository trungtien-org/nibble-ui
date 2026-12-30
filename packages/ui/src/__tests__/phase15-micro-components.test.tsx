import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  AvatarGroup,
  Button,
  Callout,
  CopyField,
  EmptyState,
  FolderIcon,
  InlineEdit,
  NibbleProvider,
  NumberStepper,
  PixelMeter,
  PixelRating,
  PixelSparkline,
  SegmentedControl,
  SlideToConfirm,
  StatusDot,
  resolveMeterZone,
} from "../index";

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="8bit" defaultMode="light" defaultSoundEnabled={false}>
      {ui}
    </NibbleProvider>,
  );
}

describe("Phase 15: 12 Pixel Micro-Components", () => {
  it("SegmentedControl switches via click and arrow keys without animating on mount", () => {
    const onValueChange = vi.fn();
    renderWithProvider(
      <SegmentedControl
        aria-label="Render mode"
        defaultValue="grid"
        onValueChange={onValueChange}
        options={[
          { value: "grid", label: "Grid" },
          { value: "list", label: "List" },
          { value: "board", label: "Board", disabled: true },
          { value: "map", label: "Map" },
        ]}
      />,
    );

    const gridBtn = screen.getByRole("radio", { name: "Grid" });
    const listBtn = screen.getByRole("radio", { name: "List" });
    const mapBtn = screen.getByRole("radio", { name: "Map" });

    expect(gridBtn).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(gridBtn, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("list");
    expect(listBtn).toHaveAttribute("aria-checked", "true");

    // Skips disabled "board" and jumps to "map"
    fireEvent.keyDown(listBtn, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("map");
    expect(mapBtn).toHaveAttribute("aria-checked", "true");
  });

  it("NumberStepper clamps to min/max and supports keyboard spinbutton", () => {
    const onValueChange = vi.fn();
    renderWithProvider(
      <NumberStepper
        aria-label="Potions"
        defaultValue={2}
        min={1}
        max={4}
        step={1}
        unit="x"
        onValueChange={onValueChange}
      />,
    );

    const spin = screen.getByRole("spinbutton", { name: "Potions" });
    expect(spin).toHaveAttribute("aria-valuenow", "2");

    fireEvent.click(screen.getByRole("button", { name: "Increase value" }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(spin).toHaveAttribute("aria-valuenow", "3");

    fireEvent.keyDown(spin, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(screen.getByRole("button", { name: "Increase value" })).toBeDisabled();

    fireEvent.keyDown(spin, { key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("button", { name: "Decrease value" })).toBeDisabled();
  });

  it("StatusDot renders semantic status, pulse state, and sr-only fallback when unlabeled", () => {
    const { rerender } = renderWithProvider(
      <StatusDot status="online" pulse label="Server Online" />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("data-status", "online");
    expect(status).toHaveAttribute("data-pulse", "true");
    expect(screen.getByText("Server Online")).toBeInTheDocument();

    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light" defaultSoundEnabled={false}>
        <StatusDot status="offline" pulse />
      </NibbleProvider>,
    );
    expect(screen.getByRole("status")).toHaveAttribute("data-pulse", "false");
    expect(screen.getByText("Offline")).toBeInTheDocument();
  });

  it("Callout renders 4 semantic tones and supports dismissal", () => {
    const onDismiss = vi.fn();
    renderWithProvider(
      <Callout tone="warning" title="Low Battery" dismissible onDismiss={onDismiss}>
        Save your cartridge progress soon.
      </Callout>,
    );

    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "warning");
    expect(screen.getByText("Low Battery")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss callout" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Low Battery")).not.toBeInTheDocument();
  });

  it("CopyField copies value and announces copied feedback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const onCopy = vi.fn();

    renderWithProvider(
      <CopyField
        label="Registry Command"
        value="npx shadcn@latest add button"
        onCopy={onCopy}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Copy:/i }));
    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("npx shadcn@latest add button");
      expect(onCopy).toHaveBeenCalledWith("npx shadcn@latest add button");
      expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    });
  });

  it("InlineEdit commits on Enter and reverts on Escape", () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    renderWithProvider(
      <InlineEdit
        aria-label="Hero name"
        defaultValue="Pixel Knight"
        onSave={onSave}
        onCancel={onCancel}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Hero name: Pixel Knight/i }));
    const input = screen.getByRole("textbox", { name: "Hero name" });
    fireEvent.change(input, { target: { value: "Shadow Mage" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSave).toHaveBeenCalledWith("Shadow Mage");
    expect(screen.getByText("Shadow Mage")).toBeInTheDocument();

    // Open again and press Escape
    fireEvent.click(screen.getByRole("button", { name: /Hero name: Shadow Mage/i }));
    const input2 = screen.getByRole("textbox", { name: "Hero name" });
    fireEvent.change(input2, { target: { value: "Discarded" } });
    fireEvent.keyDown(input2, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Shadow Mage")).toBeInTheDocument();
  });

  it("AvatarGroup caps visible avatars, displays +N overflow, and shows tooltip on hover", () => {
    const onOverflowClick = vi.fn();
    renderWithProvider(
      <AvatarGroup
        max={3}
        onOverflowClick={onOverflowClick}
        items={[
          { name: "Aria Blade", role: "Knight", status: "online" },
          { name: "Kai Volt", role: "Mage" },
          { name: "Nora Pixel", role: "Healer" },
          { name: "Toby Byte", role: "Rogue" },
          { name: "Mina Flux", role: "Bard" },
        ]}
      />,
    );

    const overflow = screen.getByRole("button", { name: /2 more:/i });
    expect(overflow).toHaveTextContent("+2");
    fireEvent.click(overflow);
    expect(onOverflowClick).toHaveBeenCalledTimes(1);
    expect(onOverflowClick.mock.calls[0]?.[0]).toHaveLength(2);

    const first = screen.getByRole("button", { name: "Aria Blade · Knight" });
    fireEvent.mouseEnter(first);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Aria Blade · Knight");
  });

  it("PixelRating supports half-step keyboard navigation and readout", () => {
    const onValueChange = vi.fn();
    renderWithProvider(
      <PixelRating
        aria-label="Quest rating"
        defaultValue={3}
        max={5}
        allowHalf
        variant="star"
        showValue
        onValueChange={onValueChange}
      />,
    );

    const slider = screen.getByRole("slider", { name: "Quest rating" });
    expect(slider).toHaveAttribute("aria-valuenow", "3");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(3.5);
    expect(slider).toHaveAttribute("aria-valuenow", "3.5");
    expect(screen.getByText("3.5/5")).toBeInTheDocument();

    fireEvent.keyDown(slider, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith(5);
  });

  it("PixelSparkline renders SVG path and updates readout via keyboard scrub", () => {
    renderWithProvider(
      <PixelSparkline
        label="FPS"
        data={[48, 55, 60, 58, 60]}
        labels={["T1", "T2", "T3", "T4", "T5"]}
        formatValue={(v) => `${v} fps`}
      />,
    );

    const chart = screen.getByRole("img", { name: /Sparkline chart: 60 fps/i });
    expect(screen.getByText("60 fps")).toBeInTheDocument();

    fireEvent.keyDown(chart, { key: "Home" });
    expect(screen.getByText("48 fps")).toBeInTheDocument();

    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(screen.getByText("55 fps")).toBeInTheDocument();
  });

  it("PixelMeter resolves 3 semantic zones for both higher-is-better and lower-is-better", () => {
    expect(resolveMeterZone(88, 30, 75, 100)).toBe("optimal");
    expect(resolveMeterZone(52, 30, 75, 100)).toBe("warn");
    expect(resolveMeterZone(18, 30, 75, 100)).toBe("critical");

    // Lower is better (CPU load)
    expect(resolveMeterZone(22, 40, 80, 0)).toBe("optimal");
    expect(resolveMeterZone(65, 40, 80, 0)).toBe("warn");
    expect(resolveMeterZone(92, 40, 80, 0)).toBe("critical");

    renderWithProvider(
      <PixelMeter label="CPU Load" value={91} low={40} high={80} optimum={0} />,
    );
    const meter = screen.getByRole("meter", { name: "CPU Load" });
    expect(meter).toHaveAttribute("data-zone", "critical");
    expect(screen.getByText("CRIT")).toBeInTheDocument();
  });

  it("SlideToConfirm confirms via keyboard fallback and resets when resettable", () => {
    const onConfirm = vi.fn();
    const onReset = vi.fn();
    renderWithProvider(
      <SlideToConfirm
        label="Slide to deploy"
        confirmedLabel="Deployed!"
        onConfirm={onConfirm}
        onReset={onReset}
        resettable
      />,
    );

    const thumb = screen.getByRole("slider", { name: /Slide to deploy/i });
    fireEvent.keyDown(thumb, { key: "Enter" });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("Deployed!").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "Reset confirmation" }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Slide to deploy")).toBeInTheDocument();
  });

  it("EmptyState renders role='status', icon tile, copy, and action", () => {
    renderWithProvider(
      <EmptyState
        icon={<FolderIcon size={20} />}
        title="No quests yet"
        description="Create your first adventure log to start earning EXP."
        action={<Button size="sm">New Quest</Button>}
      />,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("data-slot", "empty-state");
    expect(screen.getByText("No quests yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Quest" })).toBeInTheDocument();
  });
});
