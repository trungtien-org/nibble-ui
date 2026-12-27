import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ActivityFeed,
  DataFlow,
  DataTable,
  NIBBLE_MODES,
  NIBBLE_THEMES,
  NibbleProvider,
  PixelChart,
  Stepper,
  resetPixelSoundContext,
  type ActivityFeedItem,
  type DataFlowNode,
  type DataTableColumn,
  type PixelChartPoint,
  type StepperStep,
} from "../index";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

const PHASE4_BLOCKS = [
  { file: "data-table.tsx", name: "data-table" },
  { file: "data-flow.tsx", name: "data-flow" },
  { file: "timeline.tsx", name: "timeline" },
  { file: "pixel-chart.tsx", name: "pixel-chart" },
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

function installMockAudioContext() {
  const start = vi.fn();
  const stop = vi.fn();
  const connect = vi.fn();
  const disconnect = vi.fn();
  const setValueAtTime = vi.fn();
  const linearRampToValueAtTime = vi.fn();
  const exponentialRampToValueAtTime = vi.fn();

  class MockAudioContext {
    currentTime = 0;
    state = "running";
    destination = {};
    createOscillator() {
      return {
        type: "square",
        frequency: { setValueAtTime, linearRampToValueAtTime },
        connect,
        disconnect,
        start,
        stop,
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime, exponentialRampToValueAtTime },
        connect,
        disconnect,
      };
    }
    resume() {
      return Promise.resolve();
    }
    close() {
      return Promise.resolve();
    }
  }

  vi.stubGlobal("AudioContext", MockAudioContext);
  return { start, stop };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetPixelSoundContext();
});

describe("@registry pragmas for Phase 4 data-flow blocks", () => {
  it.each(PHASE4_BLOCKS)(
    "$file has valid @registry block pragma and no imports from ../components",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.dependencies).toContain("clsx");
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(pragma?.registryDependencies).toContain("pixel-icons");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
    },
  );
});

interface PlayerRow {
  id: string;
  name: string;
  classType: string;
  score: number;
}

const TABLE_ROWS: PlayerRow[] = [
  { id: "p1", name: "Ada", classType: "Mage", score: 120 },
  { id: "p2", name: "Ben", classType: "Knight", score: 450 },
  { id: "p3", name: "Cleo", classType: "Rogue", score: 300 },
  { id: "p4", name: "Dan", classType: "Mage", score: 90 },
  { id: "p5", name: "Eli", classType: "Knight", score: 510 },
  { id: "p6", name: "Faye", classType: "Archer", score: 260 },
  { id: "p7", name: "Gus", classType: "Rogue", score: 180 },
  { id: "p8", name: "Hana", classType: "Mage", score: 620 },
];

const TABLE_COLUMNS: DataTableColumn<PlayerRow>[] = [
  { key: "name", header: "Player", sortable: true },
  { key: "classType", header: "Class", sortable: true },
  {
    key: "score",
    header: "Score",
    sortable: true,
    align: "right",
    render: (row) => `${row.score} pts`,
  },
];

describe("DataTable", () => {
  it("paginates rows and displays X–Y / Total range", () => {
    render(
      <DataTable
        title="Leaderboard"
        columns={TABLE_COLUMNS}
        data={TABLE_ROWS}
        rowKey={(r) => r.id}
        pageSize={5}
      />,
    );

    expect(screen.getByText("Leaderboard")).toBeInTheDocument();
    expect(screen.getByText("1–5 / 8")).toBeInTheDocument();
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.queryByText("Faye")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("6–8 / 8")).toBeInTheDocument();
    expect(screen.getByText("Faye")).toBeInTheDocument();
    expect(screen.queryByText("Ada")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("filters instantly, resets to page 1, and clears search", () => {
    render(
      <DataTable
        columns={TABLE_COLUMNS}
        data={TABLE_ROWS}
        rowKey={(r) => r.id}
        pageSize={5}
        emptyMessage="No heroes found"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("6–8 / 8")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Search records...");
    fireEvent.change(searchInput, { target: { value: "mage" } });

    expect(screen.getByText("1–3 / 3")).toBeInTheDocument();
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("Dan")).toBeInTheDocument();
    expect(screen.getByText("Hana")).toBeInTheDocument();
    expect(screen.queryByText("Ben")).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "zzzz-missing" } });
    expect(screen.getByText("0–0 / 0")).toBeInTheDocument();
    expect(screen.getByText("No heroes found")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("1–5 / 8")).toBeInTheDocument();
  });

  it("sorts ascending, descending, and clears sort on third click", () => {
    render(
      <DataTable
        columns={TABLE_COLUMNS}
        data={TABLE_ROWS}
        rowKey={(r) => r.id}
        pageSize={10}
      />,
    );

    const scoreBtn = screen.getByRole("button", { name: /score/i });
    const scoreHeader = scoreBtn.closest("th")!;
    expect(scoreHeader).toHaveAttribute("aria-sort", "none");

    const getFirstRowName = () => {
      const rows = screen.getAllByRole("row");
      return within(rows[1]).getAllByRole("cell")[0].textContent;
    };

    fireEvent.click(scoreBtn);
    expect(scoreHeader).toHaveAttribute("aria-sort", "ascending");
    expect(getFirstRowName()).toBe("Dan"); // 90

    fireEvent.click(scoreBtn);
    expect(scoreHeader).toHaveAttribute("aria-sort", "descending");
    expect(getFirstRowName()).toBe("Hana"); // 620

    fireEvent.click(scoreBtn);
    expect(scoreHeader).toHaveAttribute("aria-sort", "none");
    expect(getFirstRowName()).toBe("Ada"); // original order
  });

  it("supports row selection, select-all on current page, bulk actions, and row click guard", () => {
    const onSelectionChange = vi.fn();
    const onRowClick = vi.fn();
    const onBulkExport = vi.fn();

    render(
      <DataTable
        columns={TABLE_COLUMNS}
        data={TABLE_ROWS}
        rowKey={(r) => r.id}
        pageSize={3}
        selectable
        onSelectionChange={onSelectionChange}
        onRowClick={onRowClick}
        bulkActions={(rows) => (
          <button type="button" onClick={() => onBulkExport(rows)}>
            Export ({rows.length})
          </button>
        )}
      />,
    );

    // Click row text triggers onRowClick
    fireEvent.click(screen.getByText("Ada"));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(TABLE_ROWS[0], 0);

    // Checkbox click does NOT trigger onRowClick
    fireEvent.click(screen.getByLabelText("Select row p1"));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["p1"], [TABLE_ROWS[0]]);

    // Select all on current page selects p1, p2, p3 only
    fireEvent.click(screen.getByLabelText("Select all rows on current page"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(
      ["p1", "p2", "p3"],
      TABLE_ROWS.slice(0, 3),
    );

    const bulkBar = screen.getByRole("region", { name: "Bulk actions" });
    expect(within(bulkBar).getByText("3")).toBeInTheDocument();
    fireEvent.click(within(bulkBar).getByRole("button", { name: "Export (3)" }));
    expect(onBulkExport).toHaveBeenCalledWith(TABLE_ROWS.slice(0, 3));

    fireEvent.click(within(bulkBar).getByRole("button", { name: "Clear" }));
    expect(screen.queryByRole("region", { name: "Bulk actions" })).not.toBeInTheDocument();
  });
});

const FLOW_NODES: DataFlowNode[] = [
  {
    id: "ingest",
    label: "Ingest",
    role: "source",
    latencyMs: 18,
    description: "Accept raw webhook event.",
    inputPayload: { event: "order.created" },
    outputPayload: { rawId: "evt_01" },
  },
  {
    id: "transform",
    label: "Transform",
    role: "worker",
    latencyMs: 42,
    description: "Normalize schema and enrich currency.",
    inputPayload: { rawId: "evt_01" },
    outputPayload: { amountUsd: 129 },
  },
  {
    id: "sink",
    label: "Persist",
    role: "db",
    latencyMs: 25,
    description: "Commit row to ledger.",
    inputPayload: { amountUsd: 129 },
    outputPayload: { committed: true },
  },
];

describe("DataFlow", () => {
  it("runs pipeline sequentially, triggers SFX, and reports completion", () => {
    vi.useFakeTimers();
    const audio = installMockAudioContext();
    const onRunComplete = vi.fn();

    const { container } = render(
      <NibbleProvider defaultSoundEnabled>
        <DataFlow
          title="Order Pipeline"
          nodes={FLOW_NODES}
          stepDelayMs={100}
          onRunComplete={onRunComplete}
        />
      </NibbleProvider>,
    );

    expect(screen.getByText("Order Pipeline")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="flow-status-badge"]')).toHaveTextContent(
      "idle",
    );

    fireEvent.click(screen.getByRole("button", { name: /run flow/i }));
    expect(container.querySelector('[data-node-id="ingest"]')).toHaveAttribute(
      "data-node-status",
      "running",
    );

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(container.querySelector('[data-node-id="ingest"]')).toHaveAttribute(
      "data-node-status",
      "success",
    );
    expect(container.querySelector('[data-node-id="transform"]')).toHaveAttribute(
      "data-node-status",
      "running",
    );

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(onRunComplete).toHaveBeenCalledTimes(1);
    expect(onRunComplete.mock.calls[0][0].status).toBe("success");
    expect(container.querySelector('[data-node-id="sink"]')).toHaveAttribute(
      "data-node-status",
      "success",
    );
    expect(audio.start).toHaveBeenCalled();
  });

  it("supports Step, Simulate Error, Reset, and JSON payload inspector", () => {
    const onNodeSelect = vi.fn();
    const onRunComplete = vi.fn();

    const { container } = render(
      <DataFlow
        nodes={FLOW_NODES}
        onNodeSelect={onNodeSelect}
        onRunComplete={onRunComplete}
      />,
    );

    // Click node to inspect JSON payload
    fireEvent.click(container.querySelector('[data-node-id="transform"]')!);
    expect(onNodeSelect).toHaveBeenCalledWith(FLOW_NODES[1]);
    const inspector = container.querySelector('[data-slot="payload-inspector"]')!;
    expect(inspector).toHaveTextContent('"amountUsd": 129');
    expect(inspector).toHaveTextContent("42ms");

    // Step advances one node at a time
    fireEvent.click(screen.getByRole("button", { name: /^step$/i }));
    expect(container.querySelector('[data-node-id="ingest"]')).toHaveAttribute(
      "data-node-status",
      "success",
    );
    expect(container.querySelector('[data-node-id="transform"]')).toHaveAttribute(
      "data-node-status",
      "idle",
    );

    // Simulate Error halts mid-pipeline
    fireEvent.click(screen.getByRole("button", { name: /simulate error/i }));
    expect(container.querySelector('[data-node-id="ingest"]')).toHaveAttribute(
      "data-node-status",
      "success",
    );
    expect(container.querySelector('[data-node-id="transform"]')).toHaveAttribute(
      "data-node-status",
      "error",
    );
    expect(container.querySelector('[data-node-id="sink"]')).toHaveAttribute(
      "data-node-status",
      "idle",
    );
    expect(screen.getByRole("button", { name: /^step$/i })).toBeDisabled();
    expect(inspector).toHaveTextContent("SIMULATED_NODE_FAILURE");
    expect(onRunComplete).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: "error", failedNodeId: "transform" }),
    );

    // Reset restores idle state
    fireEvent.click(screen.getByRole("button", { name: /reset/i }));
    expect(container.querySelector('[data-node-id="transform"]')).toHaveAttribute(
      "data-node-status",
      "idle",
    );
    expect(screen.getByRole("button", { name: /^step$/i })).toBeEnabled();
  });

  it("auto-runs when autoRun is true", () => {
    vi.useFakeTimers();
    const onRunComplete = vi.fn();

    render(
      <DataFlow
        nodes={FLOW_NODES}
        autoRun
        stepDelayMs={50}
        onRunComplete={onRunComplete}
      />,
    );

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onRunComplete).toHaveBeenCalledWith(
      expect.objectContaining({ status: "success" }),
    );
  });
});

const STEPS: StepperStep[] = [
  { id: "plan", title: "Plan", description: "Lock scope" },
  { id: "build", title: "Build", description: "Write code" },
  { id: "ship", title: "Ship", description: "Deploy live" },
];

const FEED_ITEMS: ActivityFeedItem[] = [
  { id: "a1", title: "Build passed", timestamp: "10:01", actor: "ci", kind: "success" },
  { id: "a2", title: "Cache miss", timestamp: "10:02", actor: "cdn", kind: "warning" },
  { id: "a3", title: "Webhook timeout", timestamp: "10:03", actor: "api", kind: "error" },
  { id: "a4", title: "Docs updated", timestamp: "10:04", actor: "dev", kind: "info" },
];

describe("Stepper & ActivityFeed", () => {
  it("switches active step on click and supports vertical orientation", () => {
    const onStepChange = vi.fn();
    const { container } = render(
      <Stepper
        steps={STEPS}
        defaultActiveStep={0}
        onStepChange={onStepChange}
        orientation="vertical"
      />,
    );

    expect(container.querySelector('[data-slot="stepper"]')).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
    expect(screen.getByRole("button", { name: "1. Plan" })).toHaveAttribute(
      "aria-current",
      "step",
    );

    fireEvent.click(screen.getByRole("button", { name: "3. Ship" }));
    expect(onStepChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole("button", { name: "3. Ship" })).toHaveAttribute(
      "aria-current",
      "step",
    );
  });

  it("filters activity feed items by kind and enforces maxVisible toggle", () => {
    render(
      <ActivityFeed
        title="System Log"
        items={FEED_ITEMS}
        filterable
        maxVisible={2}
        emptyText="Nothing here"
      />,
    );

    expect(screen.getByText("Build passed")).toBeInTheDocument();
    expect(screen.getByText("Cache miss")).toBeInTheDocument();
    expect(screen.queryByText("Webhook timeout")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show all (4)" }));
    expect(screen.getByText("Webhook timeout")).toBeInTheDocument();
    expect(screen.getByText("Docs updated")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.queryByText("Docs updated")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /error/i }));
    expect(screen.getByText("Webhook timeout")).toBeInTheDocument();
    expect(screen.queryByText("Build passed")).not.toBeInTheDocument();
  });
});

const CHART_DATA: PixelChartPoint[] = [
  { label: "Mon", value: 40, secondaryValue: 30, meta: "Warmup" },
  { label: "Tue", value: 75, secondaryValue: 50, meta: "Peak launch" },
  { label: "Wed", value: 60, secondaryValue: 65, meta: "Steady" },
];

describe("PixelChart", () => {
  it("renders crispEdges SVG, toggles Bar/Line, and displays tooltip on hover/focus/click", () => {
    const { container } = render(
      <PixelChart
        title="Daily Requests"
        subtitle="Last 3 days"
        unit="k"
        data={CHART_DATA}
        type="bar"
        allowToggleType
        interactive
      />,
    );

    const chart = container.querySelector('[data-slot="pixel-chart"]')!;
    expect(chart).toHaveAttribute("data-chart-type", "bar");
    expect(container.querySelector("svg")).toHaveAttribute("shape-rendering", "crispEdges");

    // Toggle to line
    fireEvent.click(screen.getByRole("button", { name: /^line$/i }));
    expect(chart).toHaveAttribute("data-chart-type", "line");

    // Toggle back to bar
    fireEvent.click(screen.getByRole("button", { name: /^bar$/i }));
    expect(chart).toHaveAttribute("data-chart-type", "bar");

    // Hover shows tooltip with value + unit + delta + meta
    const tuePoint = screen.getByRole("button", { name: "Tue: 75k" });
    fireEvent.mouseEnter(tuePoint);
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Tue");
    expect(tooltip).toHaveTextContent("75k");
    expect(tooltip).toHaveTextContent("+35k");
    expect(tooltip).toHaveTextContent("Peak launch");

    // Focus another point updates tooltip
    const wedPoint = screen.getByRole("button", { name: "Wed: 60k" });
    fireEvent.focus(wedPoint);
    expect(screen.getByRole("tooltip")).toHaveTextContent("-15k");
  });

  it("handles empty data and allowToggleType=false", () => {
    render(
      <PixelChart title="Empty" data={[]} allowToggleType={false} />,
    );
    expect(screen.getByText("No chart data available.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^bar$/i })).not.toBeInTheDocument();
  });
});

describe("Theme compatibility matrix", () => {
  it("renders all 4 Phase 4 blocks across 5 themes × 2 modes without error", () => {
    for (const theme of NIBBLE_THEMES) {
      for (const mode of NIBBLE_MODES) {
        const { unmount } = render(
          <NibbleProvider theme={theme} mode={mode} target="self">
            <DataTable columns={TABLE_COLUMNS} data={TABLE_ROWS} rowKey={(r) => r.id} />
            <DataFlow nodes={FLOW_NODES} />
            <Stepper steps={STEPS} />
            <ActivityFeed items={FEED_ITEMS} />
            <PixelChart data={CHART_DATA} title="Stats" />
          </NibbleProvider>,
        );
        unmount();
      }
    }
  });
});
