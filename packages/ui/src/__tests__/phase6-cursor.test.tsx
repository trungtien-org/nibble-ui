import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NIBBLE_CURSORS, type NibbleCursor } from "../lib/types";
import { NibbleProvider, useNibble } from "../provider/NibbleProvider";

function CursorProbe({ prefix = "" }: { prefix?: string }) {
  const { cursor, setCursor } = useNibble();
  return (
    <div>
      <span data-testid={`${prefix}cursor`}>{cursor}</span>
      <button type="button" onClick={() => setCursor("pixel")}>
        {prefix}enable-pixel
      </button>
      <button type="button" onClick={() => setCursor("native")}>
        {prefix}enable-native
      </button>
    </div>
  );
}

describe("PixelCursor & NibbleProvider cursor state", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-nibble-cursor");
    document.documentElement.removeAttribute("data-nibble-theme");
    document.documentElement.removeAttribute("data-nibble-mode");
    document.documentElement.removeAttribute("data-nibble-density");
    document.documentElement.removeAttribute("data-nibble-crt");
  });

  it("exports NIBBLE_CURSORS with native and pixel modes", () => {
    expect(NIBBLE_CURSORS).toEqual(["native", "pixel"]);
  });

  it("defaults to native cursor and toggles data-nibble-cursor on document root", () => {
    render(
      <NibbleProvider>
        <CursorProbe />
      </NibbleProvider>,
    );

    expect(screen.getByTestId("cursor")).toHaveTextContent("native");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "native");

    fireEvent.click(screen.getByText("enable-pixel"));
    expect(screen.getByTestId("cursor")).toHaveTextContent("pixel");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "pixel");

    fireEvent.click(screen.getByText("enable-native"));
    expect(screen.getByTestId("cursor")).toHaveTextContent("native");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "native");
  });

  it("supports defaultCursor='pixel' and scoped target='self' isolation", () => {
    const { container } = render(
      <NibbleProvider defaultCursor="native">
        <CursorProbe prefix="root-" />
        <NibbleProvider target="self" defaultCursor="pixel" className="pixel-stage">
          <CursorProbe prefix="stage-" />
        </NibbleProvider>
      </NibbleProvider>,
    );

    const stage = container.querySelector(".pixel-stage");
    expect(stage).not.toBeNull();
    expect(stage).toHaveAttribute("data-nibble-cursor", "pixel");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "native");

    fireEvent.click(screen.getByText("stage-enable-native"));
    expect(stage).toHaveAttribute("data-nibble-cursor", "native");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "native");

    fireEvent.click(screen.getByText("stage-enable-pixel"));
    expect(stage).toHaveAttribute("data-nibble-cursor", "pixel");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "native");
  });

  it("supports controlled cursor prop and onCursorChange callback", () => {
    const onCursorChange = vi.fn();
    const { rerender } = render(
      <NibbleProvider cursor="native" onCursorChange={onCursorChange}>
        <CursorProbe />
      </NibbleProvider>,
    );

    fireEvent.click(screen.getByText("enable-pixel"));
    expect(onCursorChange).toHaveBeenCalledWith("pixel");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "native");

    const next: NibbleCursor = "pixel";
    rerender(
      <NibbleProvider cursor={next} onCursorChange={onCursorChange}>
        <CursorProbe />
      </NibbleProvider>,
    );

    expect(screen.getByTestId("cursor")).toHaveTextContent("pixel");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "pixel");
  });

  it("persists cursor preference in localStorage and ignores invalid stored values", () => {
    const key = "nibble-cursor-test";
    const { unmount } = render(
      <NibbleProvider storageKey={key}>
        <CursorProbe />
      </NibbleProvider>,
    );

    fireEvent.click(screen.getByText("enable-pixel"));
    const saved = JSON.parse(window.localStorage.getItem(key) ?? "{}") as {
      cursor?: string;
    };
    expect(saved.cursor).toBe("pixel");
    unmount();

    // Reload with valid persisted cursor
    const second = render(
      <NibbleProvider storageKey={key}>
        <CursorProbe />
      </NibbleProvider>,
    );
    expect(screen.getByTestId("cursor")).toHaveTextContent("pixel");
    expect(document.documentElement).toHaveAttribute("data-nibble-cursor", "pixel");
    second.unmount();

    // Corrupt cursor value falls back to defaultCursor
    window.localStorage.setItem(key, JSON.stringify({ cursor: "invalid-mode" }));
    render(
      <NibbleProvider storageKey={key} defaultCursor="native">
        <CursorProbe />
      </NibbleProvider>,
    );
    expect(screen.getByTestId("cursor")).toHaveTextContent("native");
  });

  it("provides a safe native cursor fallback outside NibbleProvider", () => {
    render(<CursorProbe />);
    expect(screen.getByTestId("cursor")).toHaveTextContent("native");
    expect(() => fireEvent.click(screen.getByText("enable-pixel"))).not.toThrow();
  });

  it("defines crisp SVG pixel cursor rules in tokens.css for all 6 states", () => {
    const cssPath = path.resolve(__dirname, "../styles/tokens.css");
    const css = fs.readFileSync(cssPath, "utf8");

    expect(css).toContain('[data-nibble-cursor="pixel"]');
    expect(css).toContain("--nb-cursor-default:");
    expect(css).toContain("--nb-cursor-pointer:");
    expect(css).toContain("--nb-cursor-text:");
    expect(css).toContain("--nb-cursor-wait:");
    expect(css).toContain("--nb-cursor-crosshair:");
    expect(css).toContain("--nb-cursor-not-allowed:");
    expect(css).toContain("shape-rendering%3D%22crispEdges%22");
    expect(css).toContain('[aria-busy="true"]');
    expect(css).toContain('[data-loading="true"]');
    expect(css).toContain('[aria-disabled="true"]');
    expect(css).toContain("data-nibble-cursor-type=\"crosshair\"");
  });
});
