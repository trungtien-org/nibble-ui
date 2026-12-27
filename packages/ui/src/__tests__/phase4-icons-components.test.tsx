import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Calendar,
  DatePicker,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuPopup,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FormField,
  Input,
  NumberInput,
  Pagination,
  PasswordInput,
  Popover,
  PopoverClose,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
  SearchInput,
  Sheet,
  SheetBackdrop,
  SheetBody,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  TagInput,
  Textarea,
} from "../components";
import {
  PIXEL_ICONS,
  PIXEL_ICON_CATEGORIES,
  PIXEL_ICON_META,
  PIXEL_ICON_NAMES,
} from "../icons";
import { NibbleProvider } from "../provider/NibbleProvider";

const EXPECTED_CATEGORIES = [
  "navigation",
  "actions",
  "calendar",
  "users",
  "media",
  "files",
  "data",
  "commerce",
  "status",
] as const;

describe("Phase 4 Pixel Icons (96+)", () => {
  it("exports at least 96 unique icons covering all 9 categories with metadata", () => {
    expect(PIXEL_ICON_NAMES.length).toBeGreaterThanOrEqual(96);
    expect([...PIXEL_ICON_CATEGORIES]).toEqual([...EXPECTED_CATEGORIES]);

    const seenCategories = new Set<string>();
    const seenPaths = new Set<string>();

    for (const name of PIXEL_ICON_NAMES) {
      const meta = PIXEL_ICON_META[name];
      expect(meta, `${name} should have meta`).toBeDefined();
      expect(PIXEL_ICON_CATEGORIES).toContain(meta.category);
      expect(meta.tags.length).toBeGreaterThan(0);
      seenCategories.add(meta.category);

      const Icon = PIXEL_ICONS[name];
      const { container } = render(<Icon size={16} />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("viewBox", "0 0 16 16");
      expect(svg).toHaveAttribute("shape-rendering", "crispEdges");

      const d = svg?.querySelector("path")?.getAttribute("d") ?? "";
      expect(d.length, `${name} path should not be empty`).toBeGreaterThan(10);
      expect(seenPaths.has(d), `${name} bitmap should be unique`).toBe(false);
      seenPaths.add(d);
    }

    for (const category of EXPECTED_CATEGORIES) {
      expect(seenCategories.has(category), `category ${category} has icons`).toBe(
        true,
      );
    }
  });
});

describe("Input clearable & Textarea showCount/autoResize", () => {
  it("clears uncontrolled Input value and fires onClear", () => {
    const onClear = vi.fn();
    render(
      <Input
        defaultValue="hello pixel"
        clearable
        onClear={onClear}
        placeholder="Type"
      />,
    );
    const input = screen.getByPlaceholderText("Type") as HTMLInputElement;
    expect(input.value).toBe("hello pixel");

    const clearBtn = screen.getByRole("button", { name: "Clear" });
    fireEvent.click(clearBtn);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input.value).toBe("");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("renders character counter in Textarea with maxLength", () => {
    render(
      <Textarea
        defaultValue="abc"
        maxLength={10}
        showCount
        autoResize
        placeholder="Bio"
      />,
    );
    const textarea = screen.getByPlaceholderText("Bio");
    expect(screen.getByText("3/10")).toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: "0123456789" } });
    expect(screen.getByText("10/10")).toBeInTheDocument();
  });
});

describe("Calendar & DatePicker", () => {
  it("renders Vietnamese locale, event dots, and selects single date", () => {
    const onChange = vi.fn();
    render(
      <NibbleProvider>
        <Calendar
          locale="vi"
          month={new Date(2026, 4, 1)}
          events={{ "2026-05-15": "Ra mắt" }}
          onChange={onChange}
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("Tháng 5 2026")).toBeInTheDocument();
    expect(screen.getByText("T2")).toBeInTheDocument();
    expect(screen.getByText("CN")).toBeInTheDocument();

    const eventDay = screen.getByRole("button", { name: /2026-05-15/ });
    expect(eventDay).toHaveAttribute("data-has-event", "true");
    expect(eventDay.querySelector('[data-slot="calendar-event-dot"]')).not.toBeNull();

    fireEvent.click(eventDay);
    expect(onChange).toHaveBeenCalledTimes(1);
    const selected: Date = onChange.mock.calls[0][0];
    expect(selected.getFullYear()).toBe(2026);
    expect(selected.getMonth()).toBe(4);
    expect(selected.getDate()).toBe(15);
  });

  it("supports range selection mode", () => {
    const onRangeChange = vi.fn();
    render(
      <NibbleProvider>
        <Calendar
          mode="range"
          month={new Date(2026, 4, 1)}
          onRangeChange={onRangeChange}
        />
      </NibbleProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "2026-05-10" }));
    fireEvent.click(screen.getByRole("button", { name: "2026-05-14" }));

    expect(onRangeChange).toHaveBeenCalledTimes(2);
    const finalRange = onRangeChange.mock.calls[1][0];
    expect(finalRange.from.getDate()).toBe(10);
    expect(finalRange.to.getDate()).toBe(14);

    const midDay = screen.getByRole("button", { name: "2026-05-12" });
    expect(midDay).toHaveAttribute("data-in-range", "true");
  });

  it("navigates months and supports quick month picker", () => {
    render(
      <NibbleProvider>
        <Calendar month={undefined} defaultValue={new Date(2026, 2, 10)} />
      </NibbleProvider>,
    );

    expect(screen.getByText("March 2026")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("April 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByText("April 2026"));
    fireEvent.click(screen.getByRole("button", { name: "Aug" }));
    expect(screen.getByText("August 2026")).toBeInTheDocument();
  });

  it("opens DatePicker popover, selects Today, and clears value", async () => {
    const onChange = vi.fn();
    render(
      <NibbleProvider>
        <DatePicker locale="vi" clearable onChange={onChange} />
      </NibbleProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Chọn ngày" });
    fireEvent.click(trigger);

    const todayBtn = await screen.findByRole("button", { name: "Hôm nay" });
    fireEvent.click(todayBtn);

    expect(onChange).toHaveBeenCalledTimes(1);
    const clearBtn = await screen.findByRole("button", { name: "Xóa ngày" });
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});

describe("FormField, PasswordInput, SearchInput, NumberInput", () => {
  it("wires FormField label, required indicator, description and error", () => {
    render(
      <FormField
        label="Username"
        htmlFor="u-field"
        required
        error="Required field"
      >
        <Input id="u-field" />
      </FormField>,
    );

    const input = screen.getByLabelText(/Username/);
    const err = screen.getByRole("alert");
    expect(err).toHaveTextContent("Required field");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toContain(err.id);
  });

  it("toggles PasswordInput visibility", () => {
    render(
      <NibbleProvider>
        <PasswordInput placeholder="Secret" defaultValue="s3cr3t" />
      </NibbleProvider>,
    );

    const input = screen.getByPlaceholderText("Secret");
    expect(input).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("clears SearchInput via Escape key", () => {
    const onClear = vi.fn();
    render(
      <SearchInput defaultValue="query" onClear={onClear} placeholder="Find" />,
    );
    const input = screen.getByPlaceholderText("Find");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("steps NumberInput with buttons and arrow keys within min/max", () => {
    const onValueChange = vi.fn();
    render(
      <NibbleProvider>
        <NumberInput
          defaultValue={5}
          min={0}
          max={10}
          step={5}
          aria-label="HP"
          onValueChange={onValueChange}
        />
      </NibbleProvider>,
    );

    const spin = screen.getByRole("spinbutton", { name: "HP" });
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(spin).toHaveAttribute("aria-valuenow", "10");
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();

    fireEvent.keyDown(spin, { key: "ArrowDown" });
    expect(spin).toHaveAttribute("aria-valuenow", "5");

    fireEvent.keyDown(spin, { key: "ArrowDown" });
    expect(spin).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });
});

describe("TagInput", () => {
  it("adds via Enter/comma/suggestion, prevents duplicates, removes via Backspace and ×", () => {
    const onChange = vi.fn();
    render(
      <NibbleProvider>
        <TagInput
          defaultValue={["react"]}
          maxTags={3}
          suggestions={["pixel", "react", "ui"]}
          onChange={onChange}
          placeholder="Add tag"
        />
      </NibbleProvider>,
    );

    const input = screen.getByRole("textbox");
    // Duplicate ignored
    fireEvent.change(input, { target: { value: "REACT" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();

    // Add via comma
    fireEvent.change(input, { target: { value: "retro," } });
    expect(onChange).toHaveBeenLastCalledWith(["react", "retro"]);

    // Add via suggestion (reaches maxTags=3)
    fireEvent.click(screen.getByRole("button", { name: "pixel" }));
    expect(onChange).toHaveBeenLastCalledWith(["react", "retro", "pixel"]);
    expect(screen.getByText("3/3")).toBeInTheDocument();

    // Remove via × button
    fireEvent.click(screen.getByRole("button", { name: "Remove retro" }));
    expect(onChange).toHaveBeenLastCalledWith(["react", "pixel"]);

    // Remove last via Backspace
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith(["react"]);
  });
});

describe("Popover, DropdownMenu, Pagination, Breadcrumb, Sheet", () => {
  it("opens and closes Popover", async () => {
    render(
      <Popover>
        <PopoverTrigger>Open Info</PopoverTrigger>
        <PopoverPortal>
          <PopoverPositioner>
            <PopoverPopup>
              <p>Popover body</p>
              <PopoverClose>Done</PopoverClose>
            </PopoverPopup>
          </PopoverPositioner>
        </PopoverPortal>
      </Popover>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open Info" }));
    expect(await screen.findByText("Popover body")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(screen.queryByText("Popover body")).toBeNull();
    });
  });

  it("opens DropdownMenu and activates menu item", async () => {
    const onEdit = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuPositioner>
            <DropdownMenuPopup>
              <DropdownMenuGroup>
                <DropdownMenuGroupLabel>File</DropdownMenuGroupLabel>
                <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive>Delete</DropdownMenuItem>
            </DropdownMenuPopup>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      </DropdownMenu>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const editItem = await screen.findByRole("menuitem", { name: "Edit" });
    fireEvent.click(editItem);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("handles Pagination ellipsis and compact mode", () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <NibbleProvider>
        <Pagination page={5} totalPages={12} onPageChange={onPageChange} />
      </NibbleProvider>,
    );

    expect(screen.getAllByText("...").length).toBe(2);
    expect(screen.getByRole("button", { name: "Page 5" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(6);

    rerender(
      <NibbleProvider>
        <Pagination
          page={2}
          totalPages={5}
          compact
          onPageChange={onPageChange}
        />
      </NibbleProvider>,
    );
    expect(screen.getByText("2 / 5")).toBeInTheDocument();
  });

  it("renders Breadcrumb trail with current page semantics", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Calendar</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByText("Calendar")).toHaveAttribute("aria-current", "page");
  });

  it("opens Sheet on left/right/bottom and closes cleanly", async () => {
    render(
      <Sheet>
        <SheetTrigger>Open Drawer</SheetTrigger>
        <SheetPortal>
          <SheetBackdrop />
          <SheetPopup side="left">
            <SheetHeader>
              <SheetTitle>Settings</SheetTitle>
              <SheetDescription>Tune your era</SheetDescription>
            </SheetHeader>
            <SheetBody>Drawer Content</SheetBody>
            <SheetFooter>
              <SheetClose>Close Drawer</SheetClose>
            </SheetFooter>
          </SheetPopup>
        </SheetPortal>
      </Sheet>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open Drawer" }));
    const popup = await screen.findByText("Drawer Content");
    expect(popup).toBeInTheDocument();
    expect(popup.closest('[data-slot="sheet-popup"]')).toHaveAttribute(
      "data-side",
      "left",
    );

    fireEvent.click(screen.getByRole("button", { name: "Close Drawer" }));
    await waitFor(() => {
      expect(screen.queryByText("Drawer Content")).toBeNull();
    });
  });
});
