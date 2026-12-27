import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  Menubar,
  MenubarCheckboxItem,
  MenubarGroup,
  MenubarGroupLabel,
  MenubarItem,
  MenubarMenu,
  MenubarPopup,
  MenubarPortal,
  MenubarPositioner,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "../components/context-menu";
import {
  PIXEL_FLORA_GRIDS,
  PIXEL_FLORA_META,
  PIXEL_FLORA_NAMES,
  PixelFlora,
  PixelTerrarium,
} from "../blocks/pixel-flora";
import { NibbleProvider } from "../provider/NibbleProvider";

const SRC_ROOT = path.resolve(__dirname, "..");

const REQUIRED_FLORA_NAMES = [
  "pine-tree",
  "oak-tree",
  "sakura-tree",
  "palm-tree",
  "tulip",
  "sunflower",
  "rose",
  "daisy",
  "mushroom",
  "grass-tuft",
  "bush",
  "cloud",
  "sun",
  "moon",
  "campfire",
  "lantern",
  "cottage",
  "pond",
  "rock",
  "butterfly",
  "bird",
  "bee",
  "firefly",
  "frog",
  "duck",
] as const;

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

describe("Phase 5 @registry pragmas and isolation", () => {
  it("context-menu.tsx declares valid ui pragma and pixel-flora.tsx declares standalone block pragma", () => {
    const contextSrc = fs.readFileSync(
      path.join(SRC_ROOT, "components/context-menu.tsx"),
      "utf8",
    );
    const contextPragma = parseRegistryPragma(contextSrc);
    expect(contextPragma?.name).toBe("context-menu");
    expect(contextPragma?.type).toBe("ui");
    expect(contextPragma?.dependencies).toContain("@base-ui/react");
    expect(contextPragma?.registryDependencies).toContain("pixel-icons");
    expect(contextSrc).not.toMatch(/from\s+["']\.\/(?!index)/);

    const floraSrc = fs.readFileSync(
      path.join(SRC_ROOT, "blocks/pixel-flora.tsx"),
      "utf8",
    );
    const floraPragma = parseRegistryPragma(floraSrc);
    expect(floraPragma?.name).toBe("pixel-flora");
    expect(floraPragma?.type).toBe("block");
    expect(floraPragma?.registryDependencies).toContain("nibble-provider");
    expect(floraSrc).not.toMatch(/from\s+["']\.\.\/components/);
  });
});

describe("ContextMenu", () => {
  it("opens on right click and fires item, checkbox, and radio actions", async () => {
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();
    const onGridChange = vi.fn();
    const onZoomChange = vi.fn();

    render(
      <NibbleProvider>
        <ContextMenu>
          <ContextMenuTrigger data-testid="ctx-zone">
            Right click me
          </ContextMenuTrigger>
          <ContextMenuPortal>
            <ContextMenuPositioner>
              <ContextMenuPopup>
                <ContextMenuGroup>
                  <ContextMenuGroupLabel>Canvas</ContextMenuGroupLabel>
                  <ContextMenuItem onClick={onDuplicate}>
                    Duplicate
                    <ContextMenuShortcut>Ctrl+D</ContextMenuShortcut>
                  </ContextMenuItem>
                  <ContextMenuCheckboxItem
                    defaultChecked
                    onCheckedChange={onGridChange}
                  >
                    Show Grid
                  </ContextMenuCheckboxItem>
                </ContextMenuGroup>
                <ContextMenuSeparator />
                <ContextMenuRadioGroup
                  defaultValue="1x"
                  onValueChange={onZoomChange}
                >
                  <ContextMenuRadioItem value="1x">1x Zoom</ContextMenuRadioItem>
                  <ContextMenuRadioItem value="2x">2x Zoom</ContextMenuRadioItem>
                </ContextMenuRadioGroup>
                <ContextMenuSeparator />
                <ContextMenuItem destructive onClick={onDelete}>
                  Delete
                </ContextMenuItem>
              </ContextMenuPopup>
            </ContextMenuPositioner>
          </ContextMenuPortal>
        </ContextMenu>
      </NibbleProvider>,
    );

    const zone = screen.getByTestId("ctx-zone");
    fireEvent.contextMenu(zone, { clientX: 40, clientY: 40 });

    const duplicateItem = await screen.findByRole("menuitem", {
      name: /Duplicate/,
    });
    expect(screen.getByText("Ctrl+D")).toBeInTheDocument();

    const gridItem = screen.getByRole("menuitemcheckbox", {
      name: /Show Grid/,
    });
    fireEvent.click(gridItem);
    expect(onGridChange).toHaveBeenCalledWith(false, expect.anything());

    const zoom2x = screen.getByRole("menuitemradio", { name: /2x Zoom/ });
    fireEvent.click(zoom2x);
    expect(onZoomChange).toHaveBeenCalledWith("2x", expect.anything());

    fireEvent.click(duplicateItem);
    expect(onDuplicate).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: /Delete/ })).toBeNull();
    });

    fireEvent.contextMenu(zone, { clientX: 40, clientY: 40 });
    const deleteItem = await screen.findByRole("menuitem", { name: "Delete" });
    expect(deleteItem).toHaveAttribute("data-destructive", "true");
    fireEvent.click(deleteItem);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});

describe("Menubar", () => {
  it("opens File/View menus and triggers menu item & checkbox handlers", async () => {
    const onNew = vi.fn();
    const onToggleCrt = vi.fn();

    render(
      <NibbleProvider>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarPortal>
              <MenubarPositioner>
                <MenubarPopup>
                  <MenubarGroup>
                    <MenubarGroupLabel>Project</MenubarGroupLabel>
                    <MenubarItem onClick={onNew}>
                      New Sprite
                      <MenubarShortcut>Ctrl+N</MenubarShortcut>
                    </MenubarItem>
                  </MenubarGroup>
                  <MenubarSeparator />
                  <MenubarItem destructive>Close</MenubarItem>
                </MenubarPopup>
              </MenubarPositioner>
            </MenubarPortal>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarPortal>
              <MenubarPositioner>
                <MenubarPopup>
                  <MenubarCheckboxItem onCheckedChange={onToggleCrt}>
                    Scanlines
                  </MenubarCheckboxItem>
                </MenubarPopup>
              </MenubarPositioner>
            </MenubarPortal>
          </MenubarMenu>
        </Menubar>
      </NibbleProvider>,
    );

    expect(screen.getByRole("menubar")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "File" }));

    const newItem = await screen.findByRole("menuitem", {
      name: /New Sprite/,
    });
    expect(screen.getByText("Ctrl+N")).toBeInTheDocument();
    fireEvent.click(newItem);
    expect(onNew).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: /New Sprite/ })).toBeNull();
    });

    fireEvent.click(screen.getByRole("menuitem", { name: "View" }));
    const scanlines = await screen.findByRole("menuitemcheckbox", {
      name: /Scanlines/,
    });
    fireEvent.click(scanlines);
    await waitFor(() => {
      expect(onToggleCrt).toHaveBeenCalledWith(true, expect.anything());
    });
  });
});

describe("PixelFlora", () => {
  it("exports all 25 required multicolor pixel flora & critter sprites with exact rectangular grids", () => {
    expect(PIXEL_FLORA_NAMES).toHaveLength(25);
    for (const name of REQUIRED_FLORA_NAMES) {
      expect(PIXEL_FLORA_NAMES).toContain(name);
      expect(PIXEL_FLORA_META[name]).toBeDefined();

      const grid = PIXEL_FLORA_GRIDS[name];
      expect(grid.rows.length, `${name} row count`).toBe(grid.size);
      grid.rows.forEach((row, y) => {
        expect(row.length, `${name} row ${y} length`).toBe(grid.size);
      });
    }
  });

  it("renders every flora sprite with crispEdges, multicolor paths, size, and optional animation", () => {
    for (const name of PIXEL_FLORA_NAMES) {
      const meta = PIXEL_FLORA_META[name];
      const { container } = render(
        <PixelFlora name={name} size={48} animated />,
      );
      const svg = container.querySelector("svg");
      expect(svg, `${name} svg`).not.toBeNull();
      expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
      expect(svg).toHaveAttribute("data-bit-depth", "32bit");
      expect(svg).toHaveAttribute("viewBox", "0 0 32 32");
      expect(svg).toHaveAttribute("width", "48");
      expect(svg).toHaveAttribute("height", "48");
      expect(svg?.getAttribute("class")).toContain(
        `nb-flora-anim-${meta.animation}`,
      );

      const paths = svg?.querySelectorAll("path") ?? [];
      expect(paths.length, `${name} should be multicolor`).toBeGreaterThanOrEqual(
        3,
      );

      const legacy = render(
        <PixelFlora name={name} bitDepth="8bit" size={48} animated />,
      );
      const legacySvg = legacy.container.querySelector("svg");
      expect(legacySvg).toHaveAttribute("data-bit-depth", "8bit");
      expect(legacySvg).toHaveAttribute(
        "viewBox",
        `0 0 ${meta.gridSize} ${meta.gridSize}`,
      );
      legacy.unmount();
    }

    const { container } = render(<PixelFlora name="tulip" animated={false} />);
    expect(container.querySelector("svg")?.getAttribute("class")).not.toContain(
      "nb-flora-anim-",
    );
  });
});

describe("PixelTerrarium", () => {
  it("supports planting, erasing, day/night toggle, rain toggle, randomize, and clear", () => {
    render(
      <NibbleProvider>
        <PixelTerrarium defaultSelectedFlora="tulip" />
      </NibbleProvider>,
    );

    const root = document.querySelector('[data-nibble-block="pixel-terrarium"]');
    expect(root).toHaveAttribute("data-time-of-day", "day");
    expect(root).toHaveAttribute("data-raining", "false");

    const initialCount = screen.getAllByTestId("terrarium-item").length;
    expect(initialCount).toBeGreaterThan(0);

    // Filter to props, pick campfire, and plant on the lawn
    fireEvent.click(screen.getByRole("button", { name: "Props" }));
    const palette = screen.getByTestId("terrarium-palette");
    fireEvent.click(within(palette).getByRole("button", { name: "Campfire" }));
    const lawn = screen.getByTestId("terrarium-lawn");
    fireEvent.click(lawn, { clientX: 120, clientY: 120 });

    expect(screen.getAllByTestId("terrarium-item")).toHaveLength(
      initialCount + 1,
    );

    // Toggle 64-BIT mode in PixelTerrarium
    fireEvent.click(screen.getByRole("button", { name: "64-BIT" }));
    expect(root).toHaveAttribute("data-bit-depth", "64bit");

    // Toggle night & rain
    fireEvent.click(screen.getByRole("button", { name: "Day" }));
    expect(root).toHaveAttribute("data-time-of-day", "night");
    expect(screen.getByRole("button", { name: "Night" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Rain" }));
    expect(root).toHaveAttribute("data-raining", "true");
    expect(screen.getByTestId("terrarium-rain")).toBeInTheDocument();

    // Erase one item
    fireEvent.click(screen.getByRole("button", { name: "Erase" }));
    const itemsBeforeErase = screen.getAllByTestId("terrarium-item");
    fireEvent.click(itemsBeforeErase[0]);
    expect(screen.getAllByTestId("terrarium-item")).toHaveLength(
      itemsBeforeErase.length - 1,
    );

    // Clear all
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.queryAllByTestId("terrarium-item")).toHaveLength(0);
    expect(screen.getByTestId("terrarium-count")).toHaveTextContent("0 items");

    // Randomize repopulates the garden
    fireEvent.click(screen.getByRole("button", { name: "Randomize" }));
    expect(screen.getAllByTestId("terrarium-item").length).toBeGreaterThan(5);
  });

  it("renders living particles, flying patrol classes, night firefly glow, and respects animated=false", () => {
    const { rerender } = render(
      <NibbleProvider>
        <PixelTerrarium defaultTimeOfDay="night" animated />
      </NibbleProvider>,
    );

    expect(screen.getAllByTestId("terrarium-petal").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId("terrarium-spark").length).toBeGreaterThan(0);

    const birdBtn = screen
      .getAllByTestId("terrarium-item")
      .find((el) => el.getAttribute("data-flora") === "bird");
    expect(birdBtn?.className).toContain("nb-flora-patrol-a");

    const butterflyBtn = screen
      .getAllByTestId("terrarium-item")
      .find((el) => el.getAttribute("data-flora") === "butterfly");
    expect(butterflyBtn?.className).toContain("nb-flora-patrol-b");

    const fireflyBtn = screen
      .getAllByTestId("terrarium-item")
      .find((el) => el.getAttribute("data-flora") === "firefly");
    expect(fireflyBtn?.className).toContain("nb-flora-patrol-c");
    expect(fireflyBtn?.className).toContain("nb-flora-night-glow");

    // Critters category filter shows all 6 critters
    fireEvent.click(screen.getByRole("button", { name: "Critters" }));
    const palette = screen.getByTestId("terrarium-palette");
    expect(within(palette).getAllByRole("button")).toHaveLength(6);

    // Turning animated=false disables patrol classes and ambient particles
    rerender(
      <NibbleProvider>
        <PixelTerrarium defaultTimeOfDay="night" animated={false} />
      </NibbleProvider>,
    );
    expect(screen.queryAllByTestId("terrarium-petal")).toHaveLength(0);
    expect(screen.queryAllByTestId("terrarium-spark")).toHaveLength(0);
    const staticBird = screen
      .getAllByTestId("terrarium-item")
      .find((el) => el.getAttribute("data-flora") === "bird");
    expect(staticBird?.className).not.toContain("nb-flora-patrol-");
  });

  it("renders Vietnamese labels cleanly when locale='vi'", () => {
    render(
      <NibbleProvider>
        <PixelTerrarium locale="vi" defaultItems={[]} />
      </NibbleProvider>,
    );

    expect(screen.getByText("Hồ Cạn Pixel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ngẫu nhiên" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xóa hết" })).toBeInTheDocument();
    expect(screen.getByTestId("terrarium-count")).toHaveTextContent("0 vật phẩm");
  });
});
