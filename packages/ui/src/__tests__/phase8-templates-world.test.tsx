import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NibbleProvider } from "../provider/NibbleProvider";
import { PixelWindow } from "../blocks/pixel-window";
import { TemplateOsDesktop } from "../blocks/template-os-desktop";
import {
  RPG_PORTFOLIO_EDITIONS,
  TemplateLunarPortfolio,
  TemplateRpgPortfolio,
  TemplateSaturnPortfolio,
  TemplateSkyIslandPortfolio,
  TemplateWorldTreePortfolio,
} from "../blocks/template-rpg-portfolio";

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

  it("supports PixelWindow optional draggableTitleBar and ignores control button pointerDown", () => {
    const onTitleBarPointerDown = vi.fn();
    const { container } = renderWithProvider(
      <PixelWindow
        title="DRAG.EXE"
        draggableTitleBar
        onTitleBarPointerDown={onTitleBarPointerDown}
      >
        <div>Body</div>
      </PixelWindow>,
    );

    const titlebar = container.querySelector('[data-slot="window-titlebar"]')!;
    expect(titlebar.className).toContain("cursor-grab");
    expect(titlebar.className).toContain("touch-none");
    expect(titlebar.className).toContain("select-none");

    // Clicking titlebar triggers handler
    fireEvent.pointerDown(titlebar, { button: 0, pointerId: 1 });
    expect(onTitleBarPointerDown).toHaveBeenCalledTimes(1);

    // Clicking minimize / maximize / close buttons must NOT trigger drag
    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Minimize DRAG.EXE" }),
      { button: 0, pointerId: 1 },
    );
    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Maximize DRAG.EXE" }),
      { button: 0, pointerId: 1 },
    );
    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Close DRAG.EXE" }),
      { button: 0, pointerId: 1 },
    );
    expect(onTitleBarPointerDown).toHaveBeenCalledTimes(1);
  });

  it("drags windows freely with clamping, updates z-order, and resets layout", () => {
    const mockRect = (left: number, top: number, width: number, height: number): DOMRect =>
      ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect;

    const { container } = renderWithProvider(<TemplateOsDesktop locale="en" />);
    const desktop = container.querySelector('[data-slot="os-desktop-canvas"]')!;
    const area = container.querySelector('[data-slot="os-windows-area"]')!;
    const termWin = container.querySelector(
      '[data-slot="os-window"][data-app-id="terminal"]',
    ) as HTMLElement;
    const playerWin = container.querySelector(
      '[data-slot="os-window"][data-app-id="player"]',
    ) as HTMLElement;
    const termTitlebar = termWin.querySelector('[data-slot="window-titlebar"]')!;
    const playerTitlebar = playerWin.querySelector(
      '[data-slot="window-titlebar"]',
    )!;

    vi.spyOn(desktop, "getBoundingClientRect").mockReturnValue(
      mockRect(0, 0, 1200, 680),
    );
    vi.spyOn(area, "getBoundingClientRect").mockReturnValue(
      mockRect(0, 28, 1200, 580),
    );
    vi.spyOn(termWin, "getBoundingClientRect").mockReturnValue(
      mockRect(96, 48, 500, 380),
    );
    vi.spyOn(termTitlebar, "getBoundingClientRect").mockReturnValue(
      mockRect(96, 48, 500, 36),
    );
    vi.spyOn(playerWin, "getBoundingClientRect").mockReturnValue(
      mockRect(794, 52, 390, 380),
    );
    vi.spyOn(playerTitlebar, "getBoundingClientRect").mockReturnValue(
      mockRect(794, 52, 390, 36),
    );

    // Terminal starts on top because initialOpenApps[0] === "terminal"
    const initialTermZ = Number(termWin.getAttribute("data-z-index"));
    const initialPlayerZ = Number(playerWin.getAttribute("data-z-index"));
    expect(initialTermZ).toBeGreaterThan(initialPlayerZ);

    // Drag terminal by (+180, +90)
    fireEvent.pointerDown(termTitlebar, {
      clientX: 200,
      clientY: 60,
      button: 0,
      pointerId: 10,
      pointerType: "mouse",
    });
    expect(termWin.getAttribute("data-dragging")).toBe("true");

    fireEvent.pointerMove(window, {
      clientX: 380,
      clientY: 150,
      pointerId: 10,
    });
    expect(termWin.getAttribute("data-pos-x")).toBe("276");
    expect(termWin.getAttribute("data-pos-y")).toBe("110");
    expect(termWin.style.getPropertyValue("--os-win-x")).toBe("276px");
    expect(termWin.style.getPropertyValue("--os-win-y")).toBe("110px");

    // Drag way outside top-left to verify clamping keeps window inside desktop
    fireEvent.pointerMove(window, {
      clientX: -500,
      clientY: -500,
      pointerId: 10,
    });
    expect(termWin.getAttribute("data-pos-x")).toBe("0");
    expect(termWin.getAttribute("data-pos-y")).toBe("0");

    // Drag way outside bottom-right to verify right edge & titlebar remain inside desktop
    fireEvent.pointerMove(window, {
      clientX: 2000,
      clientY: 2000,
      pointerId: 10,
    });
    expect(termWin.getAttribute("data-pos-x")).toBe("700");
    expect(termWin.getAttribute("data-pos-y")).toBe("608");

    fireEvent.pointerUp(window, { pointerId: 10 });
    expect(termWin.getAttribute("data-dragging")).toBe("false");

    // Dragging/focusing player raises it above terminal
    fireEvent.pointerDown(playerTitlebar, {
      clientX: 850,
      clientY: 65,
      button: 0,
      pointerId: 11,
      pointerType: "mouse",
    });
    fireEvent.pointerUp(window, { pointerId: 11 });
    expect(Number(playerWin.getAttribute("data-z-index"))).toBeGreaterThan(
      Number(termWin.getAttribute("data-z-index")),
    );

    // Reset Layout restores default unpositioned slots
    fireEvent.click(screen.getByRole("button", { name: "Reset Layout" }));
    expect(termWin.getAttribute("data-pos-x")).toBeNull();
    expect(termWin.getAttribute("data-pos-y")).toBeNull();
    expect(termWin.style.getPropertyValue("--os-win-x")).toBe("");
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

  it("switches across all 5 cosmic & mythic editions in EN & VI and resets dialog + painting", () => {
    const onEditionChange = vi.fn();
    const { container, rerender } = renderWithProvider(
      <TemplateRpgPortfolio locale="en" onEditionChange={onEditionChange} />,
    );

    const root = container.querySelector(
      '[data-nibble-block="template-rpg-portfolio"]',
    )!;
    const footer = () => container.querySelector('[data-slot="pixel-scenic-footer"]');
    const painting = () => container.querySelector('[data-slot="pixel-painting"]');

    expect(RPG_PORTFOLIO_EDITIONS).toEqual([
      "sakura-forge",
      "saturn-observatory",
      "world-tree-cosmos",
      "sky-island-citadel",
      "lunar-sanctum",
    ]);
    expect(root.getAttribute("data-edition")).toBe("sakura-forge");
    expect(root.getAttribute("data-painting-scene")).toBe("solar-cosmos");
    expect(painting()?.getAttribute("data-bit-depth")).toBe("64bit");
    expect(footer()?.getAttribute("data-variant")).toBe("sakura-pagoda");

    // Advance dialog before switching realms to verify reset to "intro"
    fireEvent.click(screen.getByRole("option", { name: "View Skills & Craft" }));
    expect(root.getAttribute("data-dialog-node")).toBe("skills");

    // 2. Saturn Observatory
    fireEvent.click(
      container.querySelector('[data-edition-option="saturn-observatory"]')!,
    );
    expect(onEditionChange).toHaveBeenCalledWith("saturn-observatory");
    expect(root.getAttribute("data-edition")).toBe("saturn-observatory");
    expect(root.getAttribute("data-dialog-node")).toBe("intro");
    expect(root.getAttribute("data-painting-scene")).toBe("saturn-rings");
    expect(footer()?.getAttribute("data-variant")).toBe("night-cottage");
    expect(screen.getByText("LV.99 ASTRO CARTOGRAPHER")).toBeTruthy();
    expect(screen.getByText("ORBITAL MATH")).toBeTruthy();
    expect(screen.getByText("Cassini Lens")).toBeTruthy();

    // 3. World Tree Cosmos
    fireEvent.click(
      container.querySelector('[data-edition-option="world-tree-cosmos"]')!,
    );
    expect(root.getAttribute("data-edition")).toBe("world-tree-cosmos");
    expect(root.getAttribute("data-painting-scene")).toBe("world-tree-star");
    expect(footer()?.getAttribute("data-variant")).toBe("sakura-pagoda");
    expect(screen.getByText("LV.99 WORLD TREE KEEPER")).toBeTruthy();
    expect(screen.getByText("STAR ROOTS")).toBeTruthy();
    expect(screen.getByText("Star-Embracing Root")).toBeTruthy();

    // 4. Sky Island Citadel
    fireEvent.click(
      container.querySelector('[data-edition-option="sky-island-citadel"]')!,
    );
    expect(root.getAttribute("data-edition")).toBe("sky-island-citadel");
    expect(root.getAttribute("data-painting-scene")).toBe("sky-island");
    expect(footer()?.getAttribute("data-variant")).toBe("meadow-sky");
    expect(screen.getByText("LV.99 SKY CITADEL NAVIGATOR")).toBeTruthy();
    expect(screen.getByText("CLOUD LIFT")).toBeTruthy();
    expect(screen.getByText("Levitation Crystal")).toBeTruthy();

    // 5. Lunar & Eclipse Sanctum
    fireEvent.click(
      container.querySelector('[data-edition-option="lunar-sanctum"]')!,
    );
    expect(root.getAttribute("data-edition")).toBe("lunar-sanctum");
    expect(root.getAttribute("data-painting-scene")).toBe("lunar-orbit");
    expect(footer()?.getAttribute("data-variant")).toBe("night-cottage");
    expect(screen.getByText("LV.99 LUNAR & ECLIPSE MAGE")).toBeTruthy();
    expect(screen.getByText("LUNAR PHASE")).toBeTruthy();
    expect(screen.getByText("Lunar Astrolabe")).toBeTruthy();

    // Switch to Vietnamese and verify Lunar copy + switcher labels
    rerender(
      <NibbleProvider defaultTheme="rpg" defaultMode="dark" target="self">
        <TemplateRpgPortfolio locale="vi" onEditionChange={onEditionChange} />
      </NibbleProvider>,
    );
    expect(screen.getByText("LV.99 PHÁP SƯ TRĂNG & NHẬT THỰC")).toBeTruthy();
    expect(
      container.querySelector('[data-edition-option="sky-island-citadel"]')
        ?.textContent,
    ).toContain("Đảo Thiên Không");

    // Verify viewer can click straight to Eclipse Citadel inside Lunar Sanctum
    fireEvent.click(screen.getByRole("button", { name: "Tháp Nhật Thực" }));
    expect(root.getAttribute("data-painting-scene")).toBe("eclipse-citadel");

    // Verify Vietnamese copy on Saturn Observatory
    fireEvent.click(
      container.querySelector('[data-edition-option="saturn-observatory"]')!,
    );
    expect(screen.getByText("LV.99 NHÀ THIÊN VĂN PIXEL")).toBeTruthy();
  });

  it("renders all 4 convenience preset wrappers and respects showEditionSwitcher=false", () => {
    const { container, rerender } = renderWithProvider(
      <TemplateSaturnPortfolio
        key="saturn"
        locale="en"
        showEditionSwitcher={false}
      />,
    );
    const root = () =>
      container.querySelector('[data-nibble-block="template-rpg-portfolio"]');
    expect(root()?.getAttribute("data-edition")).toBe("saturn-observatory");
    expect(root()?.getAttribute("data-painting-scene")).toBe("saturn-rings");
    expect(container.querySelector('[data-slot="rpg-edition-switcher"]')).toBeNull();

    rerender(
      <NibbleProvider defaultTheme="rpg" defaultMode="dark" target="self">
        <TemplateWorldTreePortfolio key="world-tree" locale="vi" />
      </NibbleProvider>,
    );
    expect(root()?.getAttribute("data-edition")).toBe("world-tree-cosmos");
    expect(root()?.getAttribute("data-painting-scene")).toBe("world-tree-star");
    expect(screen.getByText("LV.99 NGƯỜI GÁC CÂY THẾ GIỚI")).toBeTruthy();

    rerender(
      <NibbleProvider defaultTheme="win98" defaultMode="light" target="self">
        <TemplateSkyIslandPortfolio key="sky-island" locale="vi" />
      </NibbleProvider>,
    );
    expect(root()?.getAttribute("data-edition")).toBe("sky-island-citadel");
    expect(root()?.getAttribute("data-painting-scene")).toBe("sky-island");
    expect(screen.getByText("LV.99 THỦY THỦ ĐẢO THIÊN KHÔNG")).toBeTruthy();

    rerender(
      <NibbleProvider defaultTheme="rpg" defaultMode="dark" target="self">
        <TemplateLunarPortfolio key="lunar" locale="en" />
      </NibbleProvider>,
    );
    expect(root()?.getAttribute("data-edition")).toBe("lunar-sanctum");
    expect(root()?.getAttribute("data-painting-scene")).toBe("lunar-orbit");
    expect(screen.getByText("LV.99 LUNAR & ECLIPSE MAGE")).toBeTruthy();
  });
});
