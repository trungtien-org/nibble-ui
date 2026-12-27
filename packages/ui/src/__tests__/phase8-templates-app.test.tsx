import * as fs from "node:fs";
import * as path from "node:path";
import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  NibbleProvider,
  TemplateAiWorkspace,
  TemplateOpsDashboard,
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

describe("Phase 8A app templates @registry pragmas", () => {
  it.each([
    { file: "template-ai-workspace.tsx", name: "template-ai-workspace" },
    { file: "template-ops-dashboard.tsx", name: "template-ops-dashboard" },
  ])("$file has a valid block @registry pragma", ({ file, name }) => {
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
    expect(content).not.toMatch(/:\s*any\b/);
  });
});

describe("TemplateAiWorkspace", () => {
  it("renders EN and VI copy cleanly", () => {
    const { rerender } = renderWithProvider(<TemplateAiWorkspace locale="en" />);
    expect(screen.getByText("NIBBLE AGENT STUDIO")).toBeInTheDocument();
    expect(screen.getByText("Deploy Docs to GitHub Pages")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Reset Session/i })).toBeInTheDocument();

    rerender(
      <NibbleProvider defaultTheme="neo" defaultMode="dark" target="self">
        <TemplateAiWorkspace locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("Triển khai Docs lên GitHub Pages")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Đặt lại phiên/i })).toBeInTheDocument();
  });

  it("handles Approve flow updating ToolCallCard, ContextWindow, RetroTerminal, and Notifications", () => {
    renderWithProvider(<TemplateAiWorkspace locale="en" />);

    const qaCard = screen
      .getByText("run_playwright_qa")
      .closest('[data-slot="tool-call-card"]');
    expect(qaCard).toHaveAttribute("data-status", "running");

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));

    expect(qaCard).toHaveAttribute("data-status", "success");
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.getByText(/published v0\.8 docs manifest/i)).toBeInTheDocument();

    // Verify notification badge updated to include new unread approval item
    fireEvent.click(screen.getByRole("button", { name: /notification/i }));
    expect(screen.getByText("Release approved")).toBeInTheDocument();
  });

  it("handles Deny flow marking run_playwright_qa as error", () => {
    renderWithProvider(<TemplateAiWorkspace locale="en" />);

    fireEvent.click(screen.getByRole("button", { name: "Deny" }));

    const qaCard = screen
      .getByText("run_playwright_qa")
      .closest('[data-slot="tool-call-card"]');
    expect(qaCard).toHaveAttribute("data-status", "error");
    expect(screen.getByText("Denied")).toBeInTheDocument();
    fireEvent.click(within(qaCard as HTMLElement).getByRole("button"));
    expect(
      within(qaCard as HTMLElement).getByText(/Deployment rejected by operator/i),
    ).toBeInTheDocument();
  });

  it("sends chat prompt & quick prompt creating new messages and tool calls", () => {
    renderWithProvider(<TemplateAiWorkspace locale="en" />);

    // Quick prompt click populates composer and we can send immediately
    const quickBtn = screen.getByRole("button", { name: /Audit 360px mobile/i });
    fireEvent.click(quickBtn);

    const textarea = screen.getByPlaceholderText(/Ask the pixel agent/i);
    if ((textarea as HTMLTextAreaElement).value.trim().length > 0) {
      fireEvent.click(screen.getByRole("button", { name: /^Send$/i }));
    }

    expect(screen.getAllByText(/audit_viewport_360/i).length).toBeGreaterThan(0);

    // Custom typed message
    fireEvent.change(textarea, { target: { value: "Inspect MCP tools" } });
    fireEvent.click(screen.getByRole("button", { name: /^Send$/i }));
    expect(screen.getAllByText(/list_mcp_tools/i).length).toBeGreaterThan(0);

    // Switch payload inspector between Tree and Raw JSON
    fireEvent.click(screen.getByRole("button", { name: /^JSON$/i }));
    expect(screen.getByText("payload.json")).toBeInTheDocument();

    // Reset session restores initial state
    fireEvent.click(screen.getByRole("button", { name: /Reset Session/i }));
    expect(screen.queryAllByText(/list_mcp_tools/i)).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
  });
});

describe("TemplateOpsDashboard", () => {
  it("renders EN and VI copy cleanly", () => {
    const { rerender } = renderWithProvider(<TemplateOpsDashboard locale="en" />);
    expect(screen.getByText("NIBBLE OPS CENTER")).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("90-Day Deployment Cadence")).toBeInTheDocument();

    rerender(
      <NibbleProvider defaultTheme="rpg" defaultMode="dark" target="self">
        <TemplateOpsDashboard locale="vi" />
      </NibbleProvider>,
    );
    expect(screen.getByText("Tổng quan")).toBeInTheDocument();
    expect(screen.getByText("Tần suất triển khai 90 ngày")).toBeInTheDocument();
  });

  it("triggers deploy updating KPIs, feed, data table, and switches across all 4 tabs", () => {
    renderWithProvider(<TemplateOpsDashboard locale="en" />);

    // Timeframe toggle
    fireEvent.click(screen.getByRole("button", { name: "7D" }));
    expect(screen.getByText("Traffic Throughput (7D)")).toBeInTheDocument();

    // Trigger Deploy
    fireEvent.click(screen.getByRole("button", { name: /Trigger Deploy/i }));
    expect(
      screen.getByText(/Production release pushed \(v0\.8\.1\)/i),
    ).toBeInTheDocument();

    // Tab 2: Deployments & Data
    fireEvent.click(screen.getByRole("tab", { name: /Deployments & Data/i }));
    expect(screen.getByText("Release History")).toBeInTheDocument();
    expect(screen.getByText("v0.8.1")).toBeInTheDocument();

    // Tab 3: Sprint Board (Kanban)
    fireEvent.click(screen.getByRole("tab", { name: /Sprint Board/i }));
    expect(screen.getByText("Backlog")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Shipped")).toBeInTheDocument();

    // Tab 4: API Keys (Mock demo keys)
    fireEvent.click(screen.getByRole("tab", { name: /API Keys/i }));
    expect(
      screen.getByText(/DEMO KEYS ONLY — NOT REAL CREDENTIALS/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Public Showcase Key (mock)")).toBeInTheDocument();

    // Rotate first mock key
    const firstKeyCard = screen
      .getByText("Public Showcase Key (mock)")
      .closest(".nb-frame") as HTMLElement;
    fireEvent.click(within(firstKeyCard).getByRole("button", { name: /Rotate/i }));

    // Notification center records deploy & rotation
    fireEvent.click(screen.getByRole("button", { name: /notification/i }));
    expect(screen.getByText("Deploy triggered: v0.8.1")).toBeInTheDocument();
    expect(screen.getByText("Demo key rotated")).toBeInTheDocument();
  });
});
