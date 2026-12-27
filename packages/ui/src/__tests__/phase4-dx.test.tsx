import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Calendar,
  DataFlow,
  DataTable,
  DatePicker,
  NibbleProvider,
  SimpleSelect,
  normalizeDate,
  type DataFlowNode,
  type DataTableColumn,
  type SimpleSelectOption,
} from "../index";

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider target="self" defaultTheme="8bit" defaultSoundEnabled={false}>
      {ui}
    </NibbleProvider>,
  );
}

describe("Phase 4 DX Improvements", () => {
  beforeAll(() => {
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

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("SimpleSelect", () => {
    it("supports one-line option array, groups, disabled options, and onValueChange", async () => {
      const onValueChange = vi.fn();
      const options: SimpleSelectOption[] = [
        { value: "8bit", label: "NES 8-Bit", group: "Classic" },
        { value: "gameboy", label: "Game Boy", group: "Classic" },
        { value: "rpg", label: "SNES RPG", group: "Classic", disabled: true },
        { value: "neo", label: "Neo Pixel", group: "Modern" },
      ];

      renderWithProvider(
        <SimpleSelect
          aria-label="Era theme"
          options={options}
          defaultValue="8bit"
          placeholder="Select theme"
          onValueChange={onValueChange}
        />,
      );

      const trigger = screen.getByRole("combobox", { name: "Era theme" });
      expect(trigger).toHaveTextContent("NES 8-Bit");

      fireEvent.click(trigger);

      await waitFor(() => {
        expect(screen.getByText("Classic")).toBeInTheDocument();
        expect(screen.getByText("Modern")).toBeInTheDocument();
      });

      const rpgOption = screen.getByRole("option", { name: "SNES RPG" });
      expect(rpgOption).toHaveAttribute("aria-disabled", "true");

      const neoOption = screen.getByRole("option", { name: "Neo Pixel" });
      fireEvent.pointerMove(neoOption);
      fireEvent.pointerDown(neoOption);
      fireEvent.click(neoOption);

      await waitFor(() => {
        expect(onValueChange).toHaveBeenCalledWith("neo");
        expect(trigger).toHaveTextContent("Neo Pixel");
      });
    });

    it("works cleanly in controlled mode with ungrouped options", () => {
      const options: SimpleSelectOption[] = [
        { value: "en", label: "English" },
        { value: "vi", label: "Tiếng Việt" },
      ];

      const { rerender } = renderWithProvider(
        <SimpleSelect aria-label="Language" options={options} value="en" />,
      );

      const trigger = screen.getByRole("combobox", { name: "Language" });
      expect(trigger).toHaveTextContent("English");

      rerender(
        <NibbleProvider target="self" defaultTheme="8bit" defaultSoundEnabled={false}>
          <SimpleSelect aria-label="Language" options={options} value="vi" />
        </NibbleProvider>,
      );

      expect(trigger).toHaveTextContent("Tiếng Việt");
    });
  });

  describe("DataTable optional rowKey", () => {
    interface RecordItem {
      id: string;
      code: string;
      name: string;
    }

    const rows: RecordItem[] = [
      { id: "usr-1", code: "ALPHA", name: "Alice" },
      { id: "usr-2", code: "BETA", name: "Bob" },
    ];

    const columns: DataTableColumn<RecordItem>[] = [
      { key: "code", header: "Code" },
      { key: "name", header: "Name" },
    ];

    it("automatically derives keys from row.id when rowKey is omitted", () => {
      const onSelectionChange = vi.fn();
      renderWithProvider(
        <DataTable
          columns={columns}
          data={rows}
          selectable
          searchable={false}
          onSelectionChange={onSelectionChange}
        />,
      );

      fireEvent.click(screen.getByRole("checkbox", { name: "Select row usr-1" }));
      expect(onSelectionChange).toHaveBeenCalledWith(["usr-1"], [rows[0]]);
    });

    it("falls back to row index when rowKey is omitted and rows lack id", () => {
      const onSelectionChange = vi.fn();
      const plainRows = [{ label: "First" }, { label: "Second" }];
      renderWithProvider(
        <DataTable
          columns={[{ key: "label", header: "Label" }]}
          data={plainRows}
          selectable
          searchable={false}
          onSelectionChange={onSelectionChange}
        />,
      );

      fireEvent.click(screen.getByRole("checkbox", { name: "Select row 1" }));
      expect(onSelectionChange).toHaveBeenCalledWith(["1"], [plainRows[1]]);
    });

    it("supports passing a field name string for rowKey", () => {
      const onSelectionChange = vi.fn();
      renderWithProvider(
        <DataTable
          columns={columns}
          data={rows}
          rowKey="code"
          selectable
          searchable={false}
          onSelectionChange={onSelectionChange}
        />,
      );

      fireEvent.click(screen.getByRole("checkbox", { name: "Select row BETA" }));
      expect(onSelectionChange).toHaveBeenCalledWith(["BETA"], [rows[1]]);
    });

    it("preserves backwards compatibility with function rowKey", () => {
      const onSelectionChange = vi.fn();
      renderWithProvider(
        <DataTable
          columns={columns}
          data={rows}
          rowKey={(row, idx) => `${row.id}-${idx}`}
          selectable
          searchable={false}
          onSelectionChange={onSelectionChange}
        />,
      );

      fireEvent.click(screen.getByRole("checkbox", { name: "Select row usr-2-1" }));
      expect(onSelectionChange).toHaveBeenCalledWith(["usr-2-1"], [rows[1]]);
    });
  });

  describe("Calendar & DatePicker string DateInput support", () => {
    it("normalizeDate parses YYYY-MM-DD in local timezone and rejects invalid strings", () => {
      const parsed = normalizeDate("2026-12-27");
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed?.getFullYear()).toBe(2026);
      expect(parsed?.getMonth()).toBe(11);
      expect(parsed?.getDate()).toBe(27);
      expect(parsed?.getHours()).toBe(0);

      expect(normalizeDate("")).toBeNull();
      expect(normalizeDate("2026-02-31")).toBeNull();
      expect(normalizeDate("not-a-date")).toBeNull();
      expect(normalizeDate(null)).toBeNull();
      expect(normalizeDate(undefined)).toBeNull();
    });

    it("Calendar accepts ISO date strings for value, minDate, maxDate and emits Date objects", () => {
      const onChange = vi.fn();
      const { container } = renderWithProvider(
        <Calendar
          value="2026-12-27"
          minDate="2026-12-20"
          maxDate="2026-12-28"
          onChange={onChange}
        />,
      );

      const selectedBtn = container.querySelector('[data-date="2026-12-27"]');
      expect(selectedBtn).toHaveAttribute("data-selected", "true");

      const beforeMin = container.querySelector('[data-date="2026-12-19"]');
      expect(beforeMin).toBeDisabled();

      const afterMax = container.querySelector('[data-date="2026-12-29"]');
      expect(afterMax).toBeDisabled();

      const validDay = container.querySelector('[data-date="2026-12-22"]');
      expect(validDay).not.toBeNull();
      fireEvent.click(validDay!);

      expect(onChange).toHaveBeenCalledTimes(1);
      const emitted = onChange.mock.calls[0][0] as Date;
      expect(emitted).toBeInstanceOf(Date);
      expect(emitted.getFullYear()).toBe(2026);
      expect(emitted.getMonth()).toBe(11);
      expect(emitted.getDate()).toBe(22);
    });

    it("Calendar accepts string endpoints for rangeValue", () => {
      const { container } = renderWithProvider(
        <Calendar
          mode="range"
          rangeValue={{ from: "2026-12-10", to: "2026-12-13" }}
        />,
      );

      expect(container.querySelector('[data-date="2026-12-10"]')).toHaveAttribute(
        "data-selected",
        "true",
      );
      expect(container.querySelector('[data-date="2026-12-11"]')).toHaveAttribute(
        "data-in-range",
        "true",
      );
      expect(container.querySelector('[data-date="2026-12-13"]')).toHaveAttribute(
        "data-selected",
        "true",
      );
    });

    it("DatePicker accepts string defaultValue and formats for EN/VI locales", () => {
      const { rerender } = renderWithProvider(
        <DatePicker defaultValue="2026-12-27" locale="en" />,
      );
      expect(screen.getByRole("button")).toHaveTextContent("2026-12-27");

      rerender(
        <NibbleProvider target="self" defaultTheme="8bit" defaultSoundEnabled={false}>
          <DatePicker value="2026-12-27" locale="vi" />
        </NibbleProvider>,
      );
      expect(screen.getByRole("button")).toHaveTextContent("27/12/2026");

      rerender(
        <NibbleProvider target="self" defaultTheme="8bit" defaultSoundEnabled={false}>
          <DatePicker
            mode="range"
            rangeValue={{ from: "2026-12-01", to: "2026-12-05" }}
            locale="en"
          />
        </NibbleProvider>,
      );
      expect(screen.getByRole("button")).toHaveTextContent("2026-12-01 – 2026-12-05");
    });
  });

  describe("DataFlow live payload transforms", () => {
    const createTransformNodes = (): DataFlowNode[] => [
      {
        id: "ingest",
        label: "Ingest",
        role: "source",
        transform: (input) => {
          const data = input as { items: number[] };
          return { items: data.items.filter((n) => n > 0) };
        },
      },
      {
        id: "double",
        label: "Double",
        role: "map",
        transform: (input) => {
          const data = input as { items: number[] };
          return { items: data.items.map((n) => n * 2) };
        },
      },
      {
        id: "sum",
        label: "Sum",
        role: "sink",
        transform: (input) => {
          const data = input as { items: number[] };
          return { total: data.items.reduce((acc, n) => acc + n, 0) };
        },
      },
    ];

    it("propagates initialPayload through chained transform functions on Step", () => {
      const onRunComplete = vi.fn();
      const { container } = renderWithProvider(
        <DataFlow
          nodes={createTransformNodes()}
          initialPayload={{ items: [-1, 2, 3, 5] }}
          onRunComplete={onRunComplete}
        />,
      );

      const inspector = () => container.querySelector('[data-slot="payload-inspector"]') as HTMLElement;

      fireEvent.click(screen.getByRole("button", { name: "Step" }));
      expect(within(inspector()).getByText(/"items": \[\s*2,\s*3,\s*5\s*\]/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Step" }));
      expect(within(inspector()).getByText(/"items": \[\s*4,\s*6,\s*10\s*\]/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Step" }));
      expect(within(inspector()).getByText(/"total": 20/)).toBeInTheDocument();

      expect(onRunComplete).toHaveBeenCalledTimes(1);
      const result = onRunComplete.mock.calls[0][0];
      expect(result.status).toBe("success");
      expect(result.nodes[0].outputPayload).toEqual({ items: [2, 3, 5] });
      expect(result.nodes[1].outputPayload).toEqual({ items: [4, 6, 10] });
      expect(result.nodes[2].outputPayload).toEqual({ total: 20 });
    });

    it("propagates initialPayload through Run Flow timers and resets cleanly", () => {
      vi.useFakeTimers();
      const onRunComplete = vi.fn();
      const { container } = renderWithProvider(
        <DataFlow
          nodes={createTransformNodes()}
          initialPayload={{ items: [1, 4] }}
          stepDelayMs={50}
          onRunComplete={onRunComplete}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Run Flow" }));

      act(() => {
        vi.advanceTimersByTime(160);
      });

      const inspector = container.querySelector('[data-slot="payload-inspector"]') as HTMLElement;
      expect(within(inspector).getByText(/"total": 10/)).toBeInTheDocument();
      expect(onRunComplete).toHaveBeenCalledTimes(1);
      expect(onRunComplete.mock.calls[0][0].nodes[2].outputPayload).toEqual({ total: 10 });

      fireEvent.click(screen.getByRole("button", { name: "Reset" }));
      expect(within(inspector).queryByText(/"total": 10/)).not.toBeInTheDocument();
    });

    it("halts pipeline and displays error payload if a transform throws", () => {
      const onRunComplete = vi.fn();
      const failingNodes: DataFlowNode[] = [
        {
          id: "ok",
          label: "OK",
          transform: (input) => input,
        },
        {
          id: "boom",
          label: "Boom",
          transform: () => {
            throw new Error("Invalid schema");
          },
        },
        {
          id: "never",
          label: "Never",
          transform: (input) => input,
        },
      ];

      const { container } = renderWithProvider(
        <DataFlow
          nodes={failingNodes}
          initialPayload={{ raw: true }}
          onRunComplete={onRunComplete}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Step" }));
      fireEvent.click(screen.getByRole("button", { name: "Step" }));

      const inspector = container.querySelector('[data-slot="payload-inspector"]') as HTMLElement;
      expect(within(inspector).getByText(/TRANSFORM_FAILURE/)).toBeInTheDocument();
      expect(within(inspector).getByText(/Invalid schema/)).toBeInTheDocument();
      expect(onRunComplete).toHaveBeenCalledWith(
        expect.objectContaining({ status: "error", failedNodeId: "boom" }),
      );
      expect(container.querySelector('[data-node-id="never"]')).toHaveAttribute(
        "data-node-status",
        "idle",
      );
    });
  });
});
