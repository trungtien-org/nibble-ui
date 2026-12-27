import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NibbleProvider } from "../provider/NibbleProvider";
import { TemplateOsDesktop } from "../blocks/template-os-desktop";
import { TemplateRpgPortfolio } from "../blocks/template-rpg-portfolio";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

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

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="rpg" defaultMode="dark" target="self">
      {ui}
    </NibbleProvider>,
  );
}

describe("Phase 8A world templates — @registry metadata", () => {
  it.each([
    { file: "template-os-desktop.tsx", name: "template-os-desktop" },
    { file: "template-rpg-portfolio.tsx", name: "template-rpg-portfolio" },
  ])("$file has a clean @registry block pragma", ({ file, name }) => {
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
    expect(source).not.toMatch(/:\s*any\b/);
  });
});

describe("TemplateOsDesktop", () => {
  it("renders EN & VI, switches wallpaper scene and lighting hour", () => {
    const { container, rerender } = renderWithProvider(
      <TemplateOsDesktop locale="en" />,
    );

    const root = container.querySelector(
      '[data-nibble-block="template-os-desktop"]',
    );
    expect(root).not.toBeNull();
    expect(root?.getAttribute("data-scene")).toBe("cottage");
    expect(screen.getByText("NIBBLE OS")).toBeTruthy();
    expect(screen.getByText("64-BIT LIVING DESKTOP · COTTAGE")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cybercity" }));
    expect(root?.getAttribute("data-scene")).toBe("cybercity");

    fireEvent.click(screen.getByRole("button", { name: "Night" }));
    expect(root?.getAttribute("data-hour")).toBe("22.0");

    rerender(
      <NibbleProvider defaultTheme="win98" defaultMode="light" target="self">
        <TemplateOsDesktop locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByRole("button", { name: "Nhà gỗ" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hoàng hôn" })).toBeTruthy();
  });

  it("opens, minimizes, and focuses PixelWindow apps from the ArcadeDock", () => {
    const { container } = renderWithProvider(<TemplateOsDesktop locale="en" />);

    const dock = container.querySelector('[data-nibble-block="arcade-dock"]');
    expect(dock).not.toBeNull();

    // Initially terminal & player are open; weather is closed
    expect(
      container.querySelector('[data-slot="os-window"][data-app-id="weather"]'),
    ).toBeNull();

    const weatherDockBtn = dock?.querySelector(
      'button[data-item-id="weather"]',
    ) as HTMLButtonElement;
    fireEvent.click(weatherDockBtn);

    const weatherWin = container.querySelector(
      '[data-slot="os-window"][data-app-id="weather"]',
    );
    expect(weatherWin).not.toBeNull();
    expect(weatherWin?.getAttribute("data-active")).toBe("true");
    expect(weatherWin?.className).not.toContain("hidden");

    // Clicking active dock item minimizes the window while keeping it mounted
    fireEvent.click(weatherDockBtn);
    expect(weatherWin?.className).toContain("hidden");

    // Clicking again restores and focuses
    fireEvent.click(weatherDockBtn);
    expect(weatherWin?.className).not.toContain("hidden");

    // Open Control Center popover via top status bar button
    const headerControls = container.querySelector(
      'header button[aria-label="Controls"]',
    ) as HTMLButtonElement;
    fireEvent.click(headerControls);
    expect(
      container.querySelector('[data-slot="control-center-popover"]'),
    ).not.toBeNull();
  });

  it("executes custom shell commands inside RetroTerminal", () => {
    const { container } = renderWithProvider(<TemplateOsDesktop locale="en" />);
    const root = container.querySelector(
      '[data-nibble-block="template-os-desktop"]',
    );
    const input = screen.getByLabelText("Terminal command input");

    fireEvent.change(input, { target: { value: "scene castle" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(root?.getAttribute("data-scene")).toBe("castle");
    expect(
      screen.getByText("Wallpaper scene switched to 'castle'."),
    ).toBeTruthy();
  });
});

describe("TemplateRpgPortfolio", () => {
  it("renders EN & VI hero, stat bars, inventory, painting, deck, folders, and scenic footer", () => {
    const { container, rerender } = renderWithProvider(
      <TemplateRpgPortfolio locale="en" />,
    );

    expect(screen.getByText("LV.99 PIXEL ARCHITECT")).toBeTruthy();
    expect(screen.getByText("FRONTEND HP")).toBeTruthy();
    expect(screen.getByText("PIXEL ART MP")).toBeTruthy();
    expect(screen.getByText("OPEN SOURCE XP")).toBeTruthy();
    expect(
      container.querySelector('[data-nibble-block="inventory-grid"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[data-slot="pixel-painting"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('[data-nibble-block="pixel-card-deck"]'),
    ).not.toBeNull();
    expect(
      container.querySelectorAll('[data-nibble-block="pixel-folder"]').length,
    ).toBe(2);
    expect(
      container.querySelector('[data-slot="pixel-scenic-footer"]'),
    ).not.toBeNull();

    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="dark" target="self">
        <TemplateRpgPortfolio locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("LV.99 KIẾN TRÚC SƯ PIXEL")).toBeTruthy();
    expect(screen.getByRole("option", { name: "Xem kỹ năng" })).toBeTruthy();
  });

  it("branches RpgDialog nodes and switches PixelPainting scene", () => {
    const { container } = renderWithProvider(
      <TemplateRpgPortfolio locale="vi" />,
    );

    const root = container.querySelector(
      '[data-nibble-block="template-rpg-portfolio"]',
    );
    expect(root?.getAttribute("data-dialog-node")).toBe("intro");

    fireEvent.click(screen.getByRole("option", { name: "Xem kỹ năng" }));
    expect(root?.getAttribute("data-dialog-node")).toBe("skills");
    expect(screen.getByText(/CÂY KỸ NĂNG/)).toBeTruthy();

    fireEvent.click(screen.getByRole("option", { name: "Liên hệ hợp tác" }));
    expect(root?.getAttribute("data-dialog-node")).toBe("contact");
    expect(screen.getByText(/QUẦY HỢP TÁC/)).toBeTruthy();

    // Switch painting scene using PixelPainting's built-in scene switcher
    fireEvent.click(screen.getByRole("button", { name: "Phế Tích Đón Nắng" }));
    expect(root?.getAttribute("data-painting-scene")).toBe("sunlit-ruins");
  });
});
