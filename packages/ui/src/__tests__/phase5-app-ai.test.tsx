import * as fs from "node:fs";
import * as path from "node:path";
import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AppShell,
  ApprovalPrompt,
  ChatComposer,
  ContextWindow,
  DecodeText,
  NibbleProvider,
  PixelHeatmap,
  ToolCallCard,
  UptimeBar,
  type AppShellNavGroup,
  type HeatmapDay,
  type UptimeDay,
} from "../index";

const REPO_ROOT = path.resolve(__dirname, "../../../..");

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
      {ui}
    </NibbleProvider>,
  );
}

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

describe("Phase 5 App & AI @registry pragmas & block isolation", () => {
  const blockFiles = [
    { file: "app-shell.tsx", name: "app-shell" },
    { file: "uptime-heatmap.tsx", name: "uptime-heatmap" },
    { file: "ai-agent.tsx", name: "ai-agent" },
    { file: "decode-text.tsx", name: "decode-text" },
  ];

  it.each(blockFiles)(
    "$file has valid @registry block pragma and no ../components imports",
    ({ file, name }) => {
      const content = fs.readFileSync(
        path.join(REPO_ROOT, "packages/ui/src/blocks", file),
        "utf8",
      );
      const pragma = parseRegistryPragma(content);
      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(pragma?.registryDependencies).toContain("pixel-icons");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toMatch(/:\s*any\b/);
    },
  );
});

describe("AppShell", () => {
  const navGroups: AppShellNavGroup[] = [
    {
      label: "Workspace",
      items: [
        { id: "overview", label: "Overview" },
        { id: "agents", label: "Agents", badge: 3 },
      ],
    },
    {
      label: "System",
      items: [{ id: "settings", label: "Settings", href: "#settings" }],
    },
  ];

  it("supports desktop collapse toggle, nav selection, contained mode, and mobile drawer", () => {
    const onSelectNav = vi.fn();
    const onCollapsedChange = vi.fn();

    renderWithProvider(
      <AppShell
        brand={<span>Nibble App</span>}
        navGroups={navGroups}
        defaultActiveId="overview"
        onSelectNav={onSelectNav}
        onCollapsedChange={onCollapsedChange}
        headerRight={<button type="button">Profile</button>}
        sidebarFooter={<div>v1.0</div>}
        contained
      >
        <div>Workspace Content</div>
      </AppShell>,
    );

    const root = screen.getByText("Workspace Content").closest('[data-slot="app-shell"]');
    expect(root).toHaveAttribute("data-contained", "true");
    expect(root).toHaveAttribute("data-collapsed", "false");

    // Select nav item
    fireEvent.click(screen.getByRole("button", { name: /Agents/ }));
    expect(onSelectNav).toHaveBeenCalledWith(
      expect.objectContaining({ id: "agents", label: "Agents" }),
    );
    expect(screen.getByRole("button", { name: /Agents/ })).toHaveAttribute(
      "aria-current",
      "page",
    );

    // Collapse desktop sidebar to icon rail
    fireEvent.click(screen.getByTestId("app-shell-collapse-btn"));
    expect(root).toHaveAttribute("data-collapsed", "true");
    expect(onCollapsedChange).toHaveBeenCalledWith(true);

    // Open mobile drawer and select item (drawer closes automatically)
    fireEvent.click(screen.getByTestId("app-shell-menu-btn"));
    const drawer = screen.getByRole("dialog");
    expect(drawer).toBeInTheDocument();

    fireEvent.click(within(drawer).getByRole("link", { name: "Settings" }));
    expect(onSelectNav).toHaveBeenCalledWith(expect.objectContaining({ id: "settings" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Open mobile drawer and close with Escape
    fireEvent.click(screen.getByTestId("app-shell-menu-btn"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("UptimeBar & PixelHeatmap", () => {
  const days: UptimeDay[] = Array.from({ length: 30 }, (_, idx) => {
    const date = `2026-11-${String(idx + 1).padStart(2, "0")}`;
    if (idx === 10) {
      return { date, status: "degraded", latencyMs: 420, note: "DB replica lag" };
    }
    if (idx === 20) {
      return { date, status: "outage", latencyMs: 0, note: "Gateway timeout" };
    }
    return { date, status: "operational", latencyMs: 45 + (idx % 10) };
  });

  it("auto-computes uptime percentage and inspects day details on hover and click", () => {
    const onSelectDay = vi.fn();
    renderWithProvider(
      <UptimeBar serviceName="API Gateway" days={days} onSelectDay={onSelectDay} />,
    );

    // 28 operational + 0.5 degraded + 0 outage = 28.5 / 30 = 95%
    expect(screen.getByText("API Gateway")).toBeInTheDocument();
    expect(screen.getByText(/95%/)).toBeInTheDocument();

    const degradedBar = screen.getByRole("button", { name: /2026-11-11.*Degraded/ });
    fireEvent.mouseEnter(degradedBar);
    expect(screen.getByText("DB replica lag")).toBeInTheDocument();
    expect(screen.getByText(/420ms/)).toBeInTheDocument();

    const outageBar = screen.getByRole("button", { name: /2026-11-21.*Outage/ });
    fireEvent.mouseLeave(degradedBar);
    fireEvent.click(outageBar);
    expect(onSelectDay).toHaveBeenCalledWith(expect.objectContaining({ date: "2026-11-21" }));
    expect(screen.getByText("Gateway timeout")).toBeInTheDocument();
  });

  it("renders GitHub-style pixel heatmap cells with 5 intensity levels and tooltip interaction", () => {
    const onSelectDay = vi.fn();
    const heatmapData: HeatmapDay[] = Array.from({ length: 28 }, (_, i) => ({
      date: `2026-12-${String(i + 1).padStart(2, "0")}`,
      count: i % 5 === 0 ? 0 : (i % 5) * 3,
      label: `${i % 5 === 0 ? 0 : (i % 5) * 3} commits`,
    }));

    renderWithProvider(
      <PixelHeatmap
        title="Contributions"
        data={heatmapData}
        onSelectDay={onSelectDay}
        legendLabels={{ less: "Ít", more: "Nhiều" }}
      />,
    );

    expect(screen.getByText("Contributions")).toBeInTheDocument();
    expect(screen.getByText("Ít")).toBeInTheDocument();
    expect(screen.getByText("Nhiều")).toBeInTheDocument();

    const peakCell = screen.getByRole("gridcell", { name: /2026-12-05: 12/ });
    expect(peakCell).toHaveAttribute("data-level", "4");

    const emptyCell = screen.getByRole("gridcell", { name: /2026-12-01: 0/ });
    expect(emptyCell).toHaveAttribute("data-level", "0");

    fireEvent.mouseEnter(peakCell);
    const tooltip = screen.getByText("12 commits").closest('[data-slot="heatmap-tooltip"]');
    expect(tooltip).not.toBeNull();

    fireEvent.click(peakCell);
    expect(onSelectDay).toHaveBeenCalledWith(expect.objectContaining({ date: "2026-12-05", count: 12 }));
  });
});

describe("AI Agent Suite", () => {
  it("ChatComposer sends on Enter, preserves newline on Shift+Enter, picks model, inserts quick prompts, and stops streaming", () => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    const onModelChange = vi.fn();

    const { rerender } = renderWithProvider(
      <ChatComposer
        models={[
          { id: "gpt-4o", label: "GPT-4o" },
          { id: "claude-sonnet", label: "Claude Sonnet" },
        ]}
        quickPrompts={["Explain this diff"]}
        onSend={onSend}
        onStop={onStop}
        onModelChange={onModelChange}
        attachments={[{ id: "a1", name: "spec.md", size: "4KB" }]}
      />,
    );

    // Quick prompt inserts text
    fireEvent.click(screen.getByRole("button", { name: "Explain this diff" }));
    const textarea = screen.getByRole("textbox");
    expect(textarea).toHaveValue("Explain this diff");

    // Change model
    fireEvent.change(screen.getByRole("combobox", { name: "Model" }), {
      target: { value: "claude-sonnet" },
    });
    expect(onModelChange).toHaveBeenCalledWith("claude-sonnet");

    // Shift+Enter does NOT send
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();

    // Enter sends
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: false });
    expect(onSend).toHaveBeenCalledWith("Explain this diff", {
      model: "claude-sonnet",
      attachments: [{ id: "a1", name: "spec.md", size: "4KB" }],
    });

    // Streaming mode swaps Send -> Stop
    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
        <ChatComposer streaming onSend={onSend} onStop={onStop} />
      </NibbleProvider>,
    );
    fireEvent.click(screen.getByTestId("chat-stop-btn"));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("ToolCallCard toggles input/output JSON panels", () => {
    renderWithProvider(
      <ToolCallCard
        toolName="read_file"
        status="success"
        durationMs={128}
        input={{ path: "src/index.ts" }}
        output={{ lines: 42 }}
      />,
    );

    expect(screen.getByText("read_file")).toBeInTheDocument();
    expect(screen.getByText("128ms")).toBeInTheDocument();
    expect(screen.queryByText(/src\/index\.ts/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /read_file/ }));
    expect(screen.getByText(/src\/index\.ts/)).toBeInTheDocument();
    expect(screen.getByText(/"lines": 42/)).toBeInTheDocument();
  });

  it("ApprovalPrompt handles uncontrolled approve and deny actions", () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();

    const { rerender } = renderWithProvider(
      <ApprovalPrompt
        title="Run migration"
        description="Apply schema update"
        command="npm run db:migrate"
        risk="high"
        onApprove={onApprove}
        onDeny={onDeny}
      />,
    );

    expect(screen.getByText("HIGH RISK")).toBeInTheDocument();
    expect(screen.getByText(/npm run db:migrate/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Approved")).toBeInTheDocument();

    // Fresh instance tests Deny
    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light" target="self">
        <ApprovalPrompt
          key="deny-case"
          title="Delete cache"
          risk="medium"
          onDeny={onDeny}
        />
      </NibbleProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Denied")).toBeInTheDocument();
  });

  it("ContextWindow shows percentage, warning when >80%, segments legend, and Compact action", () => {
    const onCompact = vi.fn();
    renderWithProvider(
      <ContextWindow
        usedTokens={108000}
        maxTokens={128000}
        segments={[
          { label: "System", tokens: 12000, tone: "info" },
          { label: "Tools", tokens: 24000, tone: "success" },
          { label: "History", tokens: 72000, tone: "warning" },
        ]}
        onCompact={onCompact}
      />,
    );

    expect(screen.getByText("84%")).toBeInTheDocument();
    expect(screen.getByText("Near limit")).toBeInTheDocument();
    expect(screen.getByText("System")).toBeInTheDocument();
    expect(screen.getByText("Tools")).toBeInTheDocument();
    expect(screen.getByText("History")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("context-compact-btn"));
    expect(onCompact).toHaveBeenCalledTimes(1);
  });
});

describe("DecodeText", () => {
  it("resolves scrambled text to final Vietnamese string and supports replay", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const target = "Xin chào Pixel";

    const { container } = renderWithProvider(
      <DecodeText
        text={target}
        speedMs={15}
        trigger="mount"
        replayable
        as="h2"
        onComplete={onComplete}
      />,
    );

    expect(container.querySelector("h2")).not.toBeNull();
    const displayEl = container.querySelector('[data-slot="decode-text-display"]');
    expect(displayEl).not.toBeNull();

    // Advance enough ticks for full decode
    act(() => {
      vi.advanceTimersByTime(15 * (Array.from(target).length * 2 + 4));
    });

    expect(displayEl?.textContent).toBe(target);
    expect(onComplete).toHaveBeenCalledTimes(1);

    // Replay triggers another decode cycle
    fireEvent.click(screen.getByRole("button", { name: "Replay decode" }));
    act(() => {
      vi.advanceTimersByTime(15 * (Array.from(target).length * 2 + 4));
    });
    expect(displayEl?.textContent).toBe(target);
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it("immediately resolves when prefers-reduced-motion is enabled", () => {
    const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    vi.stubGlobal("matchMedia", matchMediaMock);

    const onComplete = vi.fn();
    const { container } = renderWithProvider(
      <DecodeText text="Instant text" onComplete={onComplete} />,
    );

    const displayEl = container.querySelector('[data-slot="decode-text-display"]');
    expect(displayEl?.textContent).toBe("Instant text");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
