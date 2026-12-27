import * as React from "react";
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import * as soundModule from "../lib/sound";
import { NibbleProvider } from "../provider/NibbleProvider";
import {
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Input,
  Textarea,
  Checkbox,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Progress,
  Kbd,
} from "../components";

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

describe("Base Components (Phase 1)", () => {
  beforeAll(() => {
    // jsdom 26 does not provide PointerEvent, which @base-ui/react uses to forward clicks to hidden inputs.
    if (typeof window !== "undefined" && typeof window.PointerEvent === "undefined") {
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
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Button", () => {
    it("renders variants and sizes with expected data attributes", () => {
      render(
        <>
          <Button variant="primary" size="sm">
            Start
          </Button>
          <Button variant="secondary" size="md">
            Options
          </Button>
          <Button variant="outline" size="lg">
            Load
          </Button>
          <Button variant="ghost" size="icon" aria-label="Menu">
            =
          </Button>
          <Button variant="danger">Delete</Button>
        </>,
      );

      expect(screen.getByRole("button", { name: "Start" })).toHaveAttribute(
        "data-variant",
        "primary",
      );
      expect(screen.getByRole("button", { name: "Start" })).toHaveAttribute(
        "data-size",
        "sm",
      );
      expect(screen.getByRole("button", { name: "Options" })).toHaveAttribute(
        "data-variant",
        "secondary",
      );
      expect(screen.getByRole("button", { name: "Load" })).toHaveAttribute(
        "data-variant",
        "outline",
      );
      expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute(
        "data-size",
        "icon",
      );
      expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute(
        "data-variant",
        "danger",
      );
    });

    it("handles loading and disabled states", () => {
      const onClick = vi.fn();
      render(
        <Button loading onClick={onClick}>
          Saving
        </Button>,
      );

      const btn = screen.getByRole("button", { name: "Saving" });
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute("aria-busy", "true");
      expect(screen.getByTestId("nibble-button-spinner")).toBeInTheDocument();

      fireEvent.click(btn);
      expect(onClick).not.toHaveBeenCalled();
    });

    it("plays click sound only when soundEnabled and sound prop are true", () => {
      const spy = vi.spyOn(soundModule, "playPixelSound").mockImplementation(() => true);
      const { unmount } = renderWithProvider(
        <>
          <Button>With Sound</Button>
          <Button sound={false}>Silent</Button>
        </>,
        { soundEnabled: true },
      );

      fireEvent.click(screen.getByRole("button", { name: "With Sound" }));
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith("click");

      fireEvent.click(screen.getByRole("button", { name: "Silent" }));
      expect(spy).toHaveBeenCalledTimes(1);

      unmount();
      renderWithProvider(<Button>Muted Provider</Button>, {
        soundEnabled: false,
      });
      fireEvent.click(screen.getByRole("button", { name: "Muted Provider" }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe("Badge", () => {
    it("renders all 6 variants", () => {
      const variants = [
        "default",
        "accent",
        "success",
        "warning",
        "danger",
        "outline",
      ] as const;

      render(
        <div>
          {variants.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
        </div>,
      );

      for (const variant of variants) {
        expect(screen.getByText(variant)).toHaveAttribute("data-variant", variant);
      }
    });
  });

  describe("Card", () => {
    it("renders card variants and compound slots", () => {
      render(
        <Card variant="elevated" data-testid="card">
          <CardHeader>
            <CardTitle>Save Slot 1</CardTitle>
            <CardDescription>Last played 5m ago</CardDescription>
          </CardHeader>
          <CardContent>Castle Floor 3</CardContent>
          <CardFooter>
            <Button size="sm">Continue</Button>
          </CardFooter>
        </Card>,
      );

      expect(screen.getByTestId("card")).toHaveAttribute("data-variant", "elevated");
      expect(screen.getByTestId("card")).toHaveClass("nb-frame");
      expect(
        screen.getByRole("heading", { name: "Save Slot 1" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Last played 5m ago")).toBeInTheDocument();
      expect(screen.getByText("Castle Floor 3")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();
    });
  });

  describe("Input", () => {
    it("renders leading/trailing slots, sizes, error state, and supports input", () => {
      const onChange = vi.fn();
      render(
        <Input
          size="lg"
          error
          placeholder="Hero name"
          leading={<span>@</span>}
          trailing={<span>MAX</span>}
          onChange={onChange}
        />,
      );

      const input = screen.getByPlaceholderText("Hero name");
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input.closest("[data-slot='input-wrapper']")).toHaveAttribute(
        "data-size",
        "lg",
      );
      expect(input.closest("[data-slot='input-wrapper']")).toHaveAttribute(
        "data-error",
        "true",
      );
      expect(screen.getByText("@")).toBeInTheDocument();
      expect(screen.getByText("MAX")).toBeInTheDocument();

      fireEvent.change(input, { target: { value: "Link" } });
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(input).toHaveValue("Link");
    });
  });

  describe("Textarea", () => {
    it("supports error state, resize option, and text changes", () => {
      render(
        <Textarea
          error
          resize="none"
          placeholder="Quest notes"
        />,
      );

      const textarea = screen.getByPlaceholderText("Quest notes");
      expect(textarea).toHaveAttribute("aria-invalid", "true");
      expect(textarea).toHaveAttribute("data-error", "true");
      expect(textarea).toHaveClass("resize-none");

      fireEvent.change(textarea, { target: { value: "Bring potions" } });
      expect(textarea).toHaveValue("Bring potions");
    });
  });

  describe("Checkbox", () => {
    it("toggles state on click and label click, and respects sound & disabled", () => {
      const spy = vi.spyOn(soundModule, "playPixelSound").mockImplementation(() => true);
      const onCheckedChange = vi.fn();

      renderWithProvider(
        <>
          <Checkbox
            label="Enable CRT scanlines"
            onCheckedChange={onCheckedChange}
          />
          <Checkbox label="Locked option" disabled defaultChecked />
        </>,
        { soundEnabled: true },
      );

      const checkbox = screen.getByRole("checkbox", {
        name: "Enable CRT scanlines",
      });
      expect(checkbox).toHaveAttribute("aria-checked", "false");

      fireEvent.click(checkbox);
      expect(checkbox).toHaveAttribute("aria-checked", "true");
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(onCheckedChange.mock.calls[0]?.[0]).toBe(true);
      expect(spy).toHaveBeenCalledWith("toggle");

      fireEvent.click(screen.getByText("Enable CRT scanlines"));
      expect(checkbox).toHaveAttribute("aria-checked", "false");

      const disabledCheckbox = screen.getByRole("checkbox", {
        name: "Locked option",
      });
      expect(disabledCheckbox).toHaveAttribute("aria-disabled", "true");
      expect(disabledCheckbox).toHaveAttribute("aria-checked", "true");
    });

    it("renders indeterminate state", () => {
      render(<Checkbox label="Select all" indeterminate />);
      const checkbox = screen.getByRole("checkbox", { name: "Select all" });
      expect(checkbox).toHaveAttribute("aria-checked", "mixed");
    });
  });

  describe("Switch", () => {
    it("toggles state, supports sizes, sound, and disabled", () => {
      const spy = vi.spyOn(soundModule, "playPixelSound").mockImplementation(() => true);
      const onCheckedChange = vi.fn();

      renderWithProvider(
        <>
          <Switch
            size="sm"
            label="Sound FX"
            onCheckedChange={onCheckedChange}
          />
          <Switch label="Hard mode" disabled />
        </>,
        { soundEnabled: true },
      );

      const toggle = screen.getByRole("switch", { name: "Sound FX" });
      expect(toggle).toHaveAttribute("aria-checked", "false");
      expect(toggle).toHaveAttribute("data-size", "sm");

      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute("aria-checked", "true");
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(onCheckedChange.mock.calls[0]?.[0]).toBe(true);
      expect(spy).toHaveBeenCalledWith("toggle");

      fireEvent.click(screen.getByText("Sound FX"));
      expect(toggle).toHaveAttribute("aria-checked", "false");

      const disabledSwitch = screen.getByRole("switch", { name: "Hard mode" });
      expect(disabledSwitch).toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("Tabs", () => {
    it("switches panels when clicking triggers and ignores disabled tabs", () => {
      render(
        <Tabs defaultValue="stats">
          <TabsList>
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="gear">Gear</TabsTrigger>
            <TabsTrigger value="locked" disabled>
              Locked
            </TabsTrigger>
          </TabsList>
          <TabsContent value="stats">Attack: 42</TabsContent>
          <TabsContent value="gear">Pixel Sword</TabsContent>
          <TabsContent value="locked">Secret</TabsContent>
        </Tabs>,
      );

      expect(screen.getByText("Attack: 42")).toBeVisible();
      expect(screen.queryByText("Pixel Sword")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("tab", { name: "Gear" }));
      expect(screen.getByText("Pixel Sword")).toBeVisible();
      expect(screen.queryByText("Attack: 42")).not.toBeInTheDocument();
      expect(screen.getByRole("tab", { name: "Gear" })).toHaveAttribute(
        "aria-selected",
        "true",
      );

      fireEvent.click(screen.getByRole("tab", { name: "Locked" }));
      expect(screen.getByText("Pixel Sword")).toBeVisible();
    });
  });

  describe("Dialog", () => {
    it("opens via trigger, labels dialog correctly, and closes via button", async () => {
      render(
        <Dialog>
          <DialogTrigger render={<Button>Open Quest</Button>} />
          <DialogPortal>
            <DialogBackdrop />
            <DialogPopup>
              <DialogHeader>
                <DialogTitle>Confirm Restart</DialogTitle>
                <DialogDescription>
                  Unsaved progress will be lost.
                </DialogDescription>
              </DialogHeader>
              <div className="p-4">Are you sure?</div>
              <DialogFooter>
                <DialogClose render={<Button variant="outline">Cancel</Button>} />
              </DialogFooter>
            </DialogPopup>
          </DialogPortal>
        </Dialog>,
      );

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Open Quest" }));
      const dialog = await screen.findByRole("dialog");
      expect(dialog).toBeInTheDocument();
      expect(screen.getByText("Confirm Restart")).toBeInTheDocument();
      expect(
        screen.getByText("Unsaved progress will be lost."),
      ).toBeInTheDocument();
      expect(screen.getByText("Are you sure?")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      // Re-open and close using the header pixel close button
      fireEvent.click(screen.getByRole("button", { name: "Open Quest" }));
      await screen.findByRole("dialog");
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
    });
  });

  describe("Progress", () => {
    it("renders segmented pixel progress with clamped ARIA values", () => {
      const { container } = render(
        <Progress
          label="Download"
          value={75}
          max={100}
          segments={12}
          variant="success"
          showValue
        />,
      );

      const bar = screen.getByRole("progressbar", { name: "Download" });
      expect(bar).toHaveAttribute("aria-valuemin", "0");
      expect(bar).toHaveAttribute("aria-valuemax", "100");
      expect(bar).toHaveAttribute("aria-valuenow", "75");
      expect(bar).toHaveAttribute("data-segmented", "true");
      expect(bar).toHaveAttribute("data-variant", "success");
      expect(screen.getByText("75%")).toBeInTheDocument();

      const allSegments = container.querySelectorAll("[data-segment]");
      const filledSegments = container.querySelectorAll(
        "[data-segment][data-filled='true']",
      );
      expect(allSegments).toHaveLength(12);
      expect(filledSegments).toHaveLength(9);
    });

    it("clamps out-of-range values and supports continuous mode", () => {
      const { container } = render(
        <Progress value={150} max={100} segmented={false} variant="danger" />,
      );

      const bar = screen.getByRole("progressbar");
      expect(bar).toHaveAttribute("aria-valuenow", "100");
      expect(bar).toHaveAttribute("data-segmented", "false");
      const fill = container.querySelector("[data-progress-fill]");
      expect(fill).toHaveStyle({ width: "100%" });
    });
  });

  describe("Kbd", () => {
    it("renders keycap element with size variants", () => {
      render(
        <>
          <Kbd size="sm">Esc</Kbd>
          <Kbd size="md">Enter</Kbd>
        </>,
      );

      const esc = screen.getByText("Esc");
      const enter = screen.getByText("Enter");
      expect(esc.tagName).toBe("KBD");
      expect(esc).toHaveAttribute("data-size", "sm");
      expect(enter).toHaveAttribute("data-size", "md");
    });
  });
});
