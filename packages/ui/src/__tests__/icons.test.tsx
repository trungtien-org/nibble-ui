import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  PIXEL_ICONS,
  PIXEL_ICON_CATEGORIES,
  PIXEL_ICON_META,
  PIXEL_ICON_NAMES,
} from "../icons";

const REQUIRED_ICON_NAMES = [
  "HeartIcon",
  "StarIcon",
  "SwordIcon",
  "ShieldIcon",
  "CoinIcon",
  "TerminalIcon",
  "WindowMinIcon",
  "WindowMaxIcon",
  "WindowCloseIcon",
  "CheckIcon",
  "CloseIcon",
  "ChevronDownIcon",
  "ChevronRightIcon",
  "SearchIcon",
  "SunIcon",
  "MoonIcon",
  "VolumeOnIcon",
  "VolumeOffIcon",
  "CopyIcon",
  "SparklesIcon",
  "FolderIcon",
  "FileIcon",
  "GlobeIcon",
  "GithubIcon",
  "PlayIcon",
  "PauseIcon",
  "SettingsIcon",
  "MenuIcon",
  "InfoIcon",
  "WarningIcon",
  "BoltIcon",
  "TrophyIcon",
] as const;

describe("Pixel Icons (16x16)", () => {
  it("exports all 32 Phase 1 icons and at least 96 total icons with categories and metadata", () => {
    expect(PIXEL_ICON_NAMES.length).toBeGreaterThanOrEqual(96);
    expect(PIXEL_ICON_CATEGORIES.length).toBe(9);
    for (const name of REQUIRED_ICON_NAMES) {
      expect(PIXEL_ICON_NAMES).toContain(name);
      expect(PIXEL_ICONS[name]).toBeTypeOf("function");
      expect(PIXEL_ICON_META[name]).toBeDefined();
    }
  });

  it("renders every icon with crisp 16x16 viewBox, non-empty path, and custom size", () => {
    for (const name of PIXEL_ICON_NAMES) {
      const Icon = PIXEL_ICONS[name];
      const { container } = render(<Icon size={24} data-testid={name} />);
      const svg = container.querySelector("svg");

      expect(svg, `${name} should render <svg>`).not.toBeNull();
      expect(svg).toHaveAttribute("viewBox", "0 0 16 16");
      expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
      expect(svg).toHaveAttribute("fill", "currentColor");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("width", "24");
      expect(svg).toHaveAttribute("height", "24");

      const path = svg?.querySelector("path");
      expect(path, `${name} should render <path>`).not.toBeNull();
      const d = path?.getAttribute("d") ?? "";
      expect(d.length, `${name} path should not be empty`).toBeGreaterThan(10);
    }
  });
});
