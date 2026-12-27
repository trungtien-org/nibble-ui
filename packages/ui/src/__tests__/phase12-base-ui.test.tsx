import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AspectRatio,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Divider,
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  NibbleProvider,
  PixelMarker,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
} from "../index";

const COMPONENTS_DIR = path.resolve(__dirname, "../components");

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

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Phase 12A @registry pragmas", () => {
  const files = [
    { file: "resizable.tsx", name: "resizable" },
    { file: "carousel.tsx", name: "carousel" },
    { file: "drawer.tsx", name: "drawer" },
    { file: "hover-card.tsx", name: "hover-card" },
    { file: "scroll-area.tsx", name: "scroll-area" },
    { file: "collapsible.tsx", name: "collapsible" },
    { file: "input-group.tsx", name: "input-group" },
    { file: "layout-primitives.tsx", name: "layout-primitives" },
  ];

  it.each(files)("$file declares valid ui @registry metadata", ({ file, name }) => {
    const source = fs.readFileSync(path.join(COMPONENTS_DIR, file), "utf8");
    const pragma = parseRegistryPragma(source);

    expect(pragma).not.toBeNull();
    expect(pragma?.name).toBe(name);
    expect(pragma?.type).toBe("ui");
    expect(pragma?.title).toBeTruthy();
    expect(pragma?.description).toBeTruthy();
    expect(pragma?.dependencies).toBeTruthy();
    expect(pragma?.registryDependencies).toContain("nibble-provider");
  });
});

describe("ResizablePanelGroup / ResizablePanel / ResizableHandle", () => {
  it("applies defaultLayout, renders pixel grip dots, and resizes via keyboard", () => {
    const onLayoutChange = vi.fn();
    render(
      <NibbleProvider>
        <ResizablePanelGroup defaultLayout={[40, 60]} onLayoutChange={onLayoutChange}>
          <ResizablePanel minSize={20} maxSize={80}>Left</ResizablePanel>
          <ResizableHandle />
          <ResizablePanel minSize={20} maxSize={80}>Right</ResizablePanel>
        </ResizablePanelGroup>
      </NibbleProvider>,
    );

    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("aria-orientation", "vertical");
    expect(handle).toHaveAttribute("aria-valuenow", "40");
    expect(handle).toHaveAttribute("tabindex", "0");
    expect(handle.querySelector("[data-slot='resizable-grip']")?.children).toHaveLength(6);

    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(handle).toHaveAttribute("aria-valuenow", "45");
    expect(onLayoutChange).toHaveBeenLastCalledWith([45, 55]);

    fireEvent.keyDown(handle, { key: "Home" });
    expect(handle).toHaveAttribute("aria-valuenow", "20");

    fireEvent.keyDown(handle, { key: "End" });
    expect(handle).toHaveAttribute("aria-valuenow", "80");
  });

  it("supports vertical orientation and pointer dragging", () => {
    const onLayoutChange = vi.fn();
    const { container } = render(
      <ResizablePanelGroup direction="vertical" defaultLayout={[50, 50]} onLayoutChange={onLayoutChange}>
        <ResizablePanel>Top</ResizablePanel>
        <ResizableHandle withHandle={false} />
        <ResizablePanel>Bottom</ResizablePanel>
      </ResizablePanelGroup>,
    );

    const group = container.querySelector("[data-slot='resizable-panel-group']") as HTMLDivElement;
    vi.spyOn(group, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 300,
      bottom: 400,
      width: 300,
      height: 400,
      toJSON: () => ({}),
    });

    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    expect(handle.querySelector("[data-slot='resizable-grip']")).toBeNull();

    fireEvent.pointerDown(handle, { clientY: 200, button: 0, pointerId: 1 });
    fireEvent.pointerMove(window, { clientY: 240, pointerId: 1 });
    fireEvent.pointerUp(window, { clientY: 240, pointerId: 1 });

    expect(handle).toHaveAttribute("aria-valuenow", "60");
    expect(onLayoutChange).toHaveBeenLastCalledWith([60, 40]);

    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(handle).toHaveAttribute("aria-valuenow", "55");
  });
});

describe("Carousel", () => {
  it("navigates via buttons, pixel dots, keyboard, and swipe gesture", () => {
    const onIndexChange = vi.fn();
    render(
      <NibbleProvider>
        <Carousel onIndexChange={onIndexChange}>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
            <CarouselItem>Slide 2</CarouselItem>
            <CarouselItem>Slide 3</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
          <CarouselDots />
        </Carousel>
      </NibbleProvider>,
    );

    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0].className).toContain("w-6");
    expect(tabs[1].className).toContain("w-2.5");

    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");

    fireEvent.click(tabs[2]);
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    // Loop wraps forward to slide 0
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    // Keyboard ArrowLeft wraps backward to slide 2
    const region = screen.getByRole("region");
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    // Swipe right (>= 36px) moves to previous slide
    const viewport = document.querySelector("[data-slot='carousel-viewport']") as HTMLDivElement;
    fireEvent.pointerDown(viewport, { clientX: 100, button: 0, pointerId: 2 });
    fireEvent.pointerUp(viewport, { clientX: 150, pointerId: 2 });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    // Short swipe (< 36px) does not change slide
    fireEvent.pointerDown(viewport, { clientX: 100, button: 0, pointerId: 3 });
    fireEvent.pointerUp(viewport, { clientX: 120, pointerId: 3 });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it("disables prev/next at boundaries when loop is false", () => {
    render(
      <Carousel loop={false} defaultIndex={0}>
        <CarouselContent>
          <CarouselItem>First</CarouselItem>
          <CarouselItem>Second</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>,
    );

    expect(screen.getByRole("button", { name: "Previous slide" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next slide" })).not.toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled();
  });
});

describe("Drawer", () => {
  it("opens in portal, renders 5-block handle, and dismisses via Escape, backdrop, and swipe", () => {
    render(
      <NibbleProvider>
        <Drawer>
          <DrawerTrigger>Open Drawer</DrawerTrigger>
          <DrawerPortal>
            <DrawerBackdrop />
            <DrawerPopup>
              <DrawerHandle />
              <DrawerHeader>
                <DrawerTitle>Quest Log</DrawerTitle>
                <DrawerDescription>Active tasks</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>Find the emerald key</DrawerBody>
              <DrawerFooter>
                <DrawerClose>Done</DrawerClose>
              </DrawerFooter>
            </DrawerPopup>
          </DrawerPortal>
        </Drawer>
      </NibbleProvider>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open Drawer" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.parentElement).toBe(document.body);
    expect(screen.getByText("Quest Log")).toBeInTheDocument();

    const handle = document.querySelector("[data-slot='drawer-handle']") as HTMLDivElement;
    expect(handle.children).toHaveLength(5);

    // Small drag (< 72px) snaps back and keeps drawer open
    fireEvent.pointerDown(handle, { clientY: 100, button: 0, pointerId: 1 });
    fireEvent.pointerMove(window, { clientY: 140, pointerId: 1 });
    fireEvent.pointerUp(window, { clientY: 140, pointerId: 1 });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Large drag (> 72px) closes drawer
    fireEvent.pointerDown(handle, { clientY: 100, button: 0, pointerId: 2 });
    fireEvent.pointerMove(window, { clientY: 200, pointerId: 2 });
    fireEvent.pointerUp(window, { clientY: 200, pointerId: 2 });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Reopen and close via Escape
    fireEvent.click(screen.getByRole("button", { name: "Open Drawer" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Reopen and close via backdrop click
    fireEvent.click(screen.getByRole("button", { name: "Open Drawer" }));
    fireEvent.click(document.querySelector("[data-slot='drawer-backdrop']") as HTMLElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("HoverCard", () => {
  it("opens after delay on hover/focus, stays open on content hover, and clamps to viewport", () => {
    vi.useFakeTimers();
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 640 });

    render(
      <NibbleProvider>
        <HoverCard openDelay={180} closeDelay={140}>
          <HoverCardTrigger>
            <button type="button">Inspect hero</button>
          </HoverCardTrigger>
          <HoverCardContent align="end">
            Level 42 Pixel Knight
          </HoverCardContent>
        </HoverCard>
      </NibbleProvider>,
    );

    const trigger = document.querySelector("[data-slot='hover-card-trigger']") as HTMLElement;
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      x: 330,
      y: 120,
      top: 120,
      left: 330,
      right: 358,
      bottom: 150,
      width: 28,
      height: 30,
      toJSON: () => ({}),
    });

    fireEvent.pointerEnter(trigger);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(180);
    });
    const content = screen.getByRole("tooltip");
    expect(content).toHaveTextContent("Level 42 Pixel Knight");

    const leftPx = Number.parseFloat(content.style.left);
    expect(leftPx).toBeGreaterThanOrEqual(8);
    expect(leftPx).toBeLessThanOrEqual(360 - 240 - 8);

    // Moving pointer from trigger into content cancels close timer
    fireEvent.pointerLeave(trigger);
    act(() => {
      vi.advanceTimersByTime(80);
    });
    fireEvent.pointerEnter(content);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    // Escape closes immediately
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});

describe("ScrollArea", () => {
  it("hides native scrollbar and shows synced custom pixel track when overflowing", () => {
    const { container } = render(
      <ScrollArea maxHeight={120} orientation="vertical">
        <div style={{ height: 400 }}>Tall content</div>
      </ScrollArea>,
    );

    const viewport = container.querySelector("[data-slot='scroll-area-viewport']") as HTMLDivElement;
    expect(viewport.style.scrollbarWidth).toBe("none");
    expect(viewport.style.maxHeight).toBe("120px");

    Object.defineProperty(viewport, "clientHeight", { configurable: true, value: 120 });
    Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: 480 });
    Object.defineProperty(viewport, "scrollTop", { configurable: true, writable: true, value: 180 });

    fireEvent.scroll(viewport);

    const track = container.querySelector("[data-slot='scroll-area-track-y']") as HTMLDivElement;
    const thumb = container.querySelector("[data-slot='scroll-area-thumb-y']") as HTMLDivElement;
    expect(track).toBeInTheDocument();
    expect(thumb).toBeInTheDocument();
    expect(thumb.style.height).toBe("25%");
    expect(thumb.style.top).toBe("37.5%");
  });
});

describe("Collapsible", () => {
  it("toggles open/closed state with proper ARIA attributes and respects disabled", () => {
    render(
      <NibbleProvider>
        <Collapsible>
          <CollapsibleTrigger>Show details</CollapsibleTrigger>
          <CollapsibleContent>Secret pixel lore</CollapsibleContent>
        </Collapsible>
      </NibbleProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Show details" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Secret pixel lore")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Secret pixel lore")).toBeVisible();
    const controlsId = trigger.getAttribute("aria-controls");
    expect(document.getElementById(controlsId!)).toHaveAttribute("data-state", "open");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("blocks toggling when disabled", () => {
    render(
      <Collapsible disabled>
        <CollapsibleTrigger>Locked</CollapsibleTrigger>
        <CollapsibleContent>Hidden</CollapsibleContent>
      </Collapsible>,
    );

    const trigger = screen.getByRole("button", { name: "Locked" });
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

describe("InputGroup", () => {
  it("combines addons, input, text, and button inside a unified frame", () => {
    const onAction = vi.fn();
    const { container } = render(
      <InputGroup size="lg" invalid>
        <InputGroupAddon align="start">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Domain" placeholder="nibble.ui" />
        <InputGroupAddon align="end">
          <InputGroupButton variant="accent" onClick={onAction}>
            Go
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );

    const group = container.querySelector("[data-slot='input-group']")!;
    expect(group).toHaveAttribute("data-size", "lg");
    expect(group).toHaveAttribute("data-invalid", "true");

    const input = screen.getByRole("textbox", { name: "Domain" });
    expect(input).toHaveAttribute("aria-invalid", "true");

    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("propagates disabled state to input and button", () => {
    render(
      <InputGroup disabled>
        <InputGroupInput aria-label="Code" />
        <InputGroupButton>Copy</InputGroupButton>
      </InputGroup>,
    );

    expect(screen.getByRole("textbox", { name: "Code" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Copy" })).toBeDisabled();
  });
});

describe("Layout primitives", () => {
  it("renders AspectRatio, Divider variants with label, and PixelMarker tones", () => {
    render(
      <div>
        <AspectRatio ratio={4 / 3}>
          <span>Canvas</span>
        </AspectRatio>
        <Divider variant="pixel" label="Chapter 2" />
        <Divider orientation="vertical" variant="dashed" />
        <p>
          Try <PixelMarker tone="success" variant="underline">dotted highlight</PixelMarker>{" "}
          and <PixelMarker tone="warning" variant="badge">NEW</PixelMarker>{" "}
          and <PixelMarker tone="danger" variant="highlight">alert</PixelMarker>
        </p>
      </div>,
    );

    const ratio = document.querySelector("[data-slot='aspect-ratio']") as HTMLElement;
    expect(ratio.style.aspectRatio).toBe(String(4 / 3));

    const separators = screen.getAllByRole("separator");
    expect(separators).toHaveLength(2);
    expect(separators[0]).toHaveAttribute("aria-orientation", "horizontal");
    expect(separators[0]).toHaveAttribute("data-variant", "pixel");
    expect(screen.getByText("Chapter 2")).toBeInTheDocument();
    expect(separators[1]).toHaveAttribute("aria-orientation", "vertical");

    const markers = document.querySelectorAll("[data-slot='pixel-marker']");
    expect(markers).toHaveLength(3);
    expect(markers[0]).toHaveAttribute("data-tone", "success");
    expect(markers[0]).toHaveAttribute("data-variant", "underline");
    expect(markers[1]).toHaveAttribute("data-tone", "warning");
    expect(markers[1]).toHaveAttribute("data-variant", "badge");
    expect(markers[2]).toHaveAttribute("data-tone", "danger");
    expect(markers[2]).toHaveAttribute("data-variant", "highlight");
  });
});
