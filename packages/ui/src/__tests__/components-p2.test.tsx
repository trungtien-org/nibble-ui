import * as React from "react";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import * as soundModule from "../lib/sound";
import { NibbleProvider } from "../provider/NibbleProvider";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPortal,
  SelectPositioner,
  SelectPopup,
  SelectItem,
  SelectGroup,
  SelectGroupLabel,
  Slider,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipPortal,
  TooltipPositioner,
  TooltipPopup,
  SimpleTooltip,
  ToastProvider,
  ToastViewport,
  useToast,
  Avatar,
  AvatarImage,
  AvatarFallback,
  ToggleGroup,
  Toggle,
  Spinner,
  CommandMenu,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
} from "../components";

const COMPONENTS_DIR = path.resolve(__dirname, "../components");

const P2_FILES = [
  { file: "select.tsx", name: "select" },
  { file: "slider.tsx", name: "slider" },
  { file: "accordion.tsx", name: "accordion" },
  { file: "tooltip.tsx", name: "tooltip" },
  { file: "toast.tsx", name: "toast" },
  { file: "avatar.tsx", name: "avatar" },
  { file: "toggle-group.tsx", name: "toggle-group" },
  { file: "spinner.tsx", name: "spinner" },
  { file: "command-menu.tsx", name: "command-menu" },
];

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

function renderWithProvider(
  ui: React.ReactElement,
  options?: { soundEnabled?: boolean; theme?: "8bit" | "gameboy" | "rpg" | "win98" | "neo" },
) {
  return render(
    <NibbleProvider
      target="self"
      defaultTheme={options?.theme ?? "8bit"}
      defaultSoundEnabled={options?.soundEnabled ?? false}
    >
      {ui}
    </NibbleProvider>,
  );
}

describe("Base Components (Phase 2)", () => {
  beforeAll(() => {
    // jsdom 26 polyfills for @base-ui/react interactive primitives (kept local to avoid touching setup.ts).
    if (typeof window !== "undefined") {
      if (typeof window.PointerEvent === "undefined") {
        class PointerEventPolyfill extends window.MouseEvent {
          readonly pointerId: number;
          readonly pointerType: string;
          constructor(type: string, init: PointerEventInit = {}) {
            super(type, init);
            this.pointerId = init.pointerId ?? 0;
            this.pointerType = init.pointerType ?? "mouse";
          }
        }
        Object.defineProperty(window, "PointerEvent", {
          configurable: true,
          writable: true,
          value: PointerEventPolyfill,
        });
      }

      if (typeof window.ResizeObserver === "undefined") {
        class ResizeObserverPolyfill {
          observe() {}
          unobserve() {}
          disconnect() {}
        }
        Object.defineProperty(window, "ResizeObserver", {
          configurable: true,
          writable: true,
          value: ResizeObserverPolyfill,
        });
      }

      if (typeof Element.prototype.scrollIntoView !== "function") {
        Element.prototype.scrollIntoView = () => {};
      }
      if (typeof Element.prototype.hasPointerCapture !== "function") {
        Element.prototype.hasPointerCapture = () => false;
      }
      if (typeof Element.prototype.setPointerCapture !== "function") {
        Element.prototype.setPointerCapture = () => {};
      }
      if (typeof Element.prototype.releasePointerCapture !== "function") {
        Element.prototype.releasePointerCapture = () => {};
      }
    }
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("@registry pragmas", () => {
    it.each(P2_FILES)("$file has a valid @registry ui pragma and no lucide-react", ({ file, name }) => {
      const content = fs.readFileSync(path.join(COMPONENTS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("ui");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toBeDefined();
      expect(pragma?.registryDependencies).toBeDefined();
      expect(content).not.toContain("lucide-react");
    });
  });

  describe("Select", () => {
    it("opens popup, displays grouped items, and updates selected value", async () => {
      const onValueChange = vi.fn();
      const themeItems = [
        { value: "8bit", label: "NES 8-Bit" },
        { value: "gameboy", label: "Game Boy" },
        { value: "rpg", label: "SNES RPG" },
      ];
      renderWithProvider(
        <Select items={themeItems} defaultValue="8bit" onValueChange={onValueChange}>
          <SelectTrigger aria-label="Theme">
            <SelectValue placeholder="Choose theme" />
          </SelectTrigger>
          <SelectPortal>
            <SelectPositioner>
              <SelectPopup>
                <SelectGroup>
                  <SelectGroupLabel>Classic</SelectGroupLabel>
                  <SelectItem value="8bit">NES 8-Bit</SelectItem>
                  <SelectItem value="gameboy">Game Boy</SelectItem>
                  <SelectItem value="rpg">SNES RPG</SelectItem>
                </SelectGroup>
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </Select>,
      );

      const trigger = screen.getByRole("combobox", { name: "Theme" });
      expect(trigger).toHaveTextContent("NES 8-Bit");

      fireEvent.click(trigger);

      const gameboyOption = await screen.findByRole("option", { name: "Game Boy" });
      expect(screen.getByText("Classic")).toBeInTheDocument();

      fireEvent.pointerMove(gameboyOption);
      fireEvent.pointerDown(gameboyOption);
      fireEvent.click(gameboyOption);

      await waitFor(() => {
        expect(onValueChange).toHaveBeenCalled();
        expect(onValueChange.mock.calls[0][0]).toBe("gameboy");
        expect(trigger).toHaveTextContent("Game Boy");
      });
    });
  });

  describe("Slider", () => {
    it("renders label, value readout, segmented cells, and changes via keyboard", () => {
      const onValueChange = vi.fn();
      const { container } = renderWithProvider(
        <Slider
          label="Volume"
          showValue
          segmented
          segments={10}
          min={0}
          max={100}
          step={10}
          defaultValue={50}
          onValueChange={onValueChange}
        />,
      );

      expect(screen.getByText("Volume")).toBeInTheDocument();
      expect(screen.getByText("50")).toBeInTheDocument();

      const segments = container.querySelectorAll("[data-segment]");
      expect(segments).toHaveLength(10);
      expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(5);

      const input = screen.getByRole("slider", { name: "Volume" });
      expect(input).toHaveAttribute("aria-valuenow", "50");

      fireEvent.keyDown(input, { key: "ArrowRight" });
      expect(onValueChange).toHaveBeenCalledWith(60);
      expect(screen.getByText("60")).toBeInTheDocument();
      expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(6);
    });

    it("supports continuous mode and controlled value", () => {
      const { container } = renderWithProvider(
        <Slider label="Brightness" value={25} min={0} max={100} disabled />,
      );
      const root = container.querySelector('[data-segmented="false"]');
      expect(root).toBeInTheDocument();
      const input = screen.getByRole("slider", { name: "Brightness" });
      expect(input).toHaveAttribute("aria-valuenow", "25");
      expect(input).toBeDisabled();
    });
  });

  describe("Accordion", () => {
    it("expands and collapses panels on trigger click", async () => {
      renderWithProvider(
        <Accordion defaultValue={["q1"]}>
          <AccordionItem value="q1">
            <AccordionTrigger>What is Nibble UI?</AccordionTrigger>
            <AccordionContent>A multi-era pixel component library.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="q2">
            <AccordionTrigger>Does it support Dark Mode?</AccordionTrigger>
            <AccordionContent>Yes, all 5 themes support Light & Dark.</AccordionContent>
          </AccordionItem>
        </Accordion>,
      );

      const t1 = screen.getByRole("button", { name: "What is Nibble UI?" });
      const t2 = screen.getByRole("button", { name: "Does it support Dark Mode?" });

      expect(t1).toHaveAttribute("data-panel-open");
      expect(screen.getByText("A multi-era pixel component library.")).toBeVisible();
      expect(t2).not.toHaveAttribute("data-panel-open");

      fireEvent.click(t2);
      await waitFor(() => {
        expect(t2).toHaveAttribute("data-panel-open");
        expect(screen.getByText("Yes, all 5 themes support Light & Dark.")).toBeVisible();
      });

      fireEvent.click(t2);
      await waitFor(() => {
        expect(t2).not.toHaveAttribute("data-panel-open");
      });
    });
  });

  describe("Tooltip", () => {
    it("opens SimpleTooltip popup on focus and renders composable primitives", async () => {
      renderWithProvider(
        <>
          <SimpleTooltip content="Save slot 1" side="bottom" delay={0}>
            <button type="button">Save</button>
          </SimpleTooltip>
          <TooltipProvider delay={0}>
            <Tooltip>
              <TooltipTrigger>Help</TooltipTrigger>
              <TooltipPortal>
                <TooltipPositioner>
                  <TooltipPopup>Press F1</TooltipPopup>
                </TooltipPositioner>
              </TooltipPortal>
            </Tooltip>
          </TooltipProvider>
        </>,
      );

      const saveBtn = screen.getByRole("button", { name: "Save" });
      fireEvent.focus(saveBtn);
      await waitFor(() => {
        expect(screen.getByText("Save slot 1")).toBeInTheDocument();
      });

      const helpBtn = screen.getByRole("button", { name: "Help" });
      fireEvent.focus(helpBtn);
      await waitFor(() => {
        expect(screen.getByText("Press F1")).toBeInTheDocument();
      });
    });
  });

  describe("Toast", () => {
    it("adds, displays, plays sound, and dismisses pixel toasts", async () => {
      const soundSpy = vi.spyOn(soundModule, "playPixelSound").mockImplementation(() => true);

      function Demo() {
        const { toast } = useToast();
        return (
          <div>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: "Saved!",
                  description: "Progress written to cartridge.",
                  variant: "success",
                  duration: 0,
                })
              }
            >
              Notify Success
            </button>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: "Critical Hit!",
                  description: "HP dropped below 20%.",
                  variant: "danger",
                  duration: 0,
                })
              }
            >
              Notify Danger
            </button>
          </div>
        );
      }

      renderWithProvider(
        <ToastProvider>
          <Demo />
          <ToastViewport />
        </ToastProvider>,
        { soundEnabled: true },
      );

      fireEvent.click(screen.getByRole("button", { name: "Notify Success" }));
      expect(await screen.findByText("Saved!")).toBeInTheDocument();
      expect(screen.getByText("Progress written to cartridge.")).toBeInTheDocument();
      expect(soundSpy).toHaveBeenCalledWith("confirm");

      fireEvent.click(screen.getByRole("button", { name: "Notify Danger" }));
      expect(await screen.findByText("Critical Hit!")).toBeInTheDocument();
      expect(soundSpy).toHaveBeenCalledWith("error");

      const closeButtons = screen.getAllByRole("button", { name: "Close notification" });
      expect(closeButtons).toHaveLength(2);
      fireEvent.click(closeButtons[0]);
      await waitFor(() => {
        expect(screen.queryAllByRole("button", { name: "Close notification" })).toHaveLength(1);
      });
    });
  });

  describe("Avatar", () => {
    it("renders fallback initials, sizes, and status dot", () => {
      const { container } = renderWithProvider(
        <>
          <Avatar size="sm" status="online">
            <AvatarImage src="" alt="P1" />
            <AvatarFallback>P1</AvatarFallback>
          </Avatar>
          <Avatar size="md" status="busy">
            <AvatarFallback>P2</AvatarFallback>
          </Avatar>
          <Avatar size="lg" status="offline">
            <AvatarFallback>NP</AvatarFallback>
          </Avatar>
        </>,
      );

      expect(screen.getByText("P1")).toBeInTheDocument();
      expect(screen.getByText("P2")).toBeInTheDocument();
      expect(screen.getByText("NP")).toBeInTheDocument();

      const dots = container.querySelectorAll('[data-testid="nibble-avatar-status"]');
      expect(dots).toHaveLength(3);
      expect(dots[0]).toHaveAttribute("data-status", "online");
      expect(dots[1]).toHaveAttribute("data-status", "busy");
      expect(dots[2]).toHaveAttribute("data-status", "offline");

      expect(screen.getByLabelText("Status: online")).toBeInTheDocument();
      expect(container.querySelector('[data-size="sm"]')).toBeInTheDocument();
      expect(container.querySelector('[data-size="lg"]')).toBeInTheDocument();
    });
  });

  describe("ToggleGroup", () => {
    it("handles single and multiple selection modes and plays toggle sound", () => {
      const soundSpy = vi.spyOn(soundModule, "playPixelSound").mockImplementation(() => true);
      const onSingleChange = vi.fn();
      const onMultiChange = vi.fn();

      renderWithProvider(
        <>
          <ToggleGroup
            aria-label="Alignment"
            size="sm"
            defaultValue={["left"]}
            onValueChange={onSingleChange}
          >
            <Toggle value="left">Left</Toggle>
            <Toggle value="center">Center</Toggle>
          </ToggleGroup>

          <ToggleGroup
            aria-label="Formatting"
            multiple
            defaultValue={["bold"]}
            onValueChange={onMultiChange}
          >
            <Toggle value="bold">Bold</Toggle>
            <Toggle value="italic">Italic</Toggle>
          </ToggleGroup>
        </>,
        { soundEnabled: true },
      );

      const left = screen.getByRole("button", { name: "Left" });
      const center = screen.getByRole("button", { name: "Center" });
      expect(left).toHaveAttribute("aria-pressed", "true");
      expect(center).toHaveAttribute("aria-pressed", "false");

      fireEvent.click(center);
      expect(onSingleChange).toHaveBeenCalled();
      expect(left).toHaveAttribute("aria-pressed", "false");
      expect(center).toHaveAttribute("aria-pressed", "true");
      expect(soundSpy).toHaveBeenCalledWith("toggle");

      const bold = screen.getByRole("button", { name: "Bold" });
      const italic = screen.getByRole("button", { name: "Italic" });
      fireEvent.click(italic);
      expect(bold).toHaveAttribute("aria-pressed", "true");
      expect(italic).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("Spinner", () => {
    it("renders dots, blocks, and orbit variants with role=status and aria-label", () => {
      renderWithProvider(
        <>
          <Spinner variant="dots" size="sm" label="Loading map" />
          <Spinner variant="blocks" size="md" label="Loading assets" />
          <Spinner variant="orbit" size="lg" label="Syncing save" />
        </>,
      );

      const statuses = screen.getAllByRole("status");
      expect(statuses).toHaveLength(3);
      expect(statuses[0]).toHaveAttribute("data-variant", "dots");
      expect(statuses[0]).toHaveAttribute("data-size", "sm");
      expect(statuses[0]).toHaveAttribute("aria-label", "Loading map");

      expect(statuses[1]).toHaveAttribute("data-variant", "blocks");
      expect(statuses[1]).toHaveAttribute("aria-label", "Loading assets");

      expect(statuses[2]).toHaveAttribute("data-variant", "orbit");
      expect(statuses[2]).toHaveAttribute("data-size", "lg");
      expect(statuses[2]).toHaveAttribute("aria-label", "Syncing save");
    });
  });

  describe("CommandMenu", () => {
    it("opens via Ctrl+K, filters items, shows empty state, navigates with arrows, and selects with Enter", async () => {
      const onTheme = vi.fn();
      const onSave = vi.fn();

      function Palette() {
        const [open, setOpen] = React.useState(false);
        return (
          <CommandMenu open={open} onOpenChange={setOpen} shortcut>
            <CommandInput placeholder="Search commands..." />
            <CommandList>
              <CommandEmpty>No commands found.</CommandEmpty>
              <CommandGroup heading="Actions">
                <CommandItem onSelect={onTheme} shortcut="T">
                  Switch Theme
                </CommandItem>
                <CommandSeparator />
                <CommandItem onSelect={onSave} shortcut="S">
                  Save Cartridge
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </CommandMenu>
        );
      }

      renderWithProvider(<Palette />);
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

      fireEvent.keyDown(window, { key: "k", ctrlKey: true });
      const input = await screen.findByRole("combobox");
      expect(input).toBeInTheDocument();

      // Navigate down to Save Cartridge and select via Enter
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "Enter" });

      await waitFor(() => {
        expect(onSave).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      });

      // Reopen via Meta+K, test filtering and empty state
      fireEvent.keyDown(window, { key: "k", metaKey: true });
      const input2 = await screen.findByRole("combobox");

      fireEvent.change(input2, { target: { value: "theme" } });
      expect(screen.getByRole("option", { name: /Switch Theme/i })).toBeInTheDocument();
      expect(screen.queryByRole("option", { name: /Save Cartridge/i })).not.toBeInTheDocument();

      fireEvent.change(input2, { target: { value: "zzzzzz" } });
      expect(screen.getByText("No commands found.")).toBeInTheDocument();

      // Filter back and click item
      fireEvent.change(input2, { target: { value: "switch" } });
      fireEvent.click(screen.getByRole("option", { name: /Switch Theme/i }));
      await waitFor(() => {
        expect(onTheme).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      });
    });

    it("closes when pressing Escape", async () => {
      const onOpenChange = vi.fn();
      renderWithProvider(
        <CommandMenu defaultOpen onOpenChange={onOpenChange}>
          <CommandInput />
          <CommandList>
            <CommandItem>Open Docs</CommandItem>
          </CommandList>
        </CommandMenu>,
      );

      const input = await screen.findByRole("combobox");
      fireEvent.keyDown(input, { key: "Escape" });

      await waitFor(() => {
        expect(onOpenChange).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      });
    });
  });
});
