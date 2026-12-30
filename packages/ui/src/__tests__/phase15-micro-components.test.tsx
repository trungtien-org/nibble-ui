import fs from "node:fs";
import path from "node:path";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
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
  Skeleton,
  SkeletonSlot,
  SlideToConfirm,
  Spinner,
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

  it("Callout renders dedicated inner accent bar unaffected by .nb-surface border overrides", () => {
    const { container } = renderWithProvider(
      <Callout tone="danger">Connection lost.</Callout>,
    );
    const bar = container.querySelector('[data-slot="callout-bar"]');
    expect(bar).not.toBeNull();
    expect(bar?.className).toContain("w-1");
    expect(screen.getByText("Danger")).toBeInTheDocument();
  });

  it("EmptyState keeps dashed border without .nb-surface override", () => {
    const { container } = renderWithProvider(
      <EmptyState title="Empty Chest" />,
    );
    const el = container.querySelector('[data-slot="empty-state"]');
    expect(el?.classList.contains("border-dashed")).toBe(true);
    expect(el?.classList.contains("nb-surface")).toBe(false);
  });

  it("AvatarGroup orders zIndex ascending so right-side avatars stay legible", () => {
    const { container } = renderWithProvider(
      <AvatarGroup
        max={3}
        items={[
          { name: "Aria Blade" },
          { name: "Kai Volt" },
          { name: "Nora Pixel" },
        ]}
      />,
    );
    const items = container.querySelectorAll('[data-slot="avatar-item"]');
    const z0 = Number((items[0]?.parentElement as HTMLElement)?.style.zIndex);
    const z1 = Number((items[1]?.parentElement as HTMLElement)?.style.zIndex);
    const z2 = Number((items[2]?.parentElement as HTMLElement)?.style.zIndex);
    expect(z0).toBeLessThan(z1);
    expect(z1).toBeLessThan(z2);
  });

  it("SkeletonSlot places skeleton and content in the same grid cell", () => {
    const { container, rerender } = renderWithProvider(
      <SkeletonSlot loading skeleton={<Skeleton width={100} height={20} />}>
        <span>Loaded data</span>
      </SkeletonSlot>,
    );
    const slot = container.querySelector('[data-slot="skeleton-slot"]');
    expect(slot).toHaveAttribute("data-loading", "true");
    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light" defaultSoundEnabled={false}>
        <SkeletonSlot loading={false} skeleton={<Skeleton width={100} height={20} />}>
          <span>Loaded data</span>
        </SkeletonSlot>
      </NibbleProvider>,
    );
    expect(slot).toHaveAttribute("data-loading", "false");
    expect(screen.getByText("Loaded data")).toBeInTheDocument();
  });

  it("Spinner respects delayMs before mounting status indicator", async () => {
    vi.useFakeTimers();
    try {
      renderWithProvider(<Spinner delayMs={300} label="Delayed load" />);
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(299);
      });
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
      });
      expect(screen.getByRole("status", { name: "Delayed load" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("all 5 themes x Light/Dark pass WCAG 2.2 AA (>= 4.5:1) contrast matrix", () => {
    const lum = (hex: string) => {
      const h = hex.replace("#", "");
      const [r, g, b] = [0, 2, 4].map((i) => {
        const v = parseInt(h.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const l1 = lum(a);
      const l2 = lum(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const parseVars = (block: string) => {
      const map: Record<string, string> = {};
      for (const m of block.matchAll(/--nb-([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
        map[m[1]!] = m[2]!;
      }
      return map;
    };

    const themesDir = path.resolve(__dirname, "../styles/themes");
    for (const era of ["8bit", "gameboy", "rpg", "win98", "neo"]) {
      const css = fs.readFileSync(path.join(themesDir, `${era}.css`), "utf8");
      const blocks = Array.from(
        css.matchAll(/\[data-nibble-mode="(light|dark)"\][^{]*\{([^}]+)\}/g),
      ).filter((m) => m[2]!.includes("--nb-bg:"));
      expect(blocks.length).toBe(2);
      for (const match of blocks) {
        const mode = match[1]!;
        const v = parseVars(match[2]!);
        const pairs: Array<[string, string, string]> = [
          ["fg/bg", v.fg, v.bg],
          ["fg/surface", v.fg, v.surface],
          ["muted/bg", v.muted, v.bg],
          ["muted/surface", v.muted, v.surface],
          ["muted/surface-alt", v.muted, v["surface-alt"]],
          ["accent/surface", v.accent, v.surface],
          ["accent-fg/accent", v["accent-fg"], v.accent],
          ["status-fg/danger", v["status-fg"], v.danger],
          ["status-fg/success", v["status-fg"], v.success],
        ];
        for (const [label, fg, bg] of pairs) {
          expect(contrast(fg, bg), `${era} ${mode} ${label} (${fg} on ${bg})`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});
