---
name: nbl-agent-ui-pixel
description: Playbook for designing crisp, scroll-stable Pixel AI Agent interfaces using ChatComposer, ToolCallCard, ApprovalPrompt, ContextWindow, and RetroTerminal.
category: ui-architecture
kind: playbook
updated: 2026-12-27
---

# Pixel AI Agent Interfaces (`nbl-agent-ui-pixel`)

Compose high-signal AI coding and assistant workspaces with Nibble UI's pixel agent primitives while preventing scroll jitter and communicating action risk clearly.

## Core Blocks

| Block | Role | Key UX Rule |
|---|---|---|
| `ChatComposer` | Prompt input, model selector, quick chips, streaming stop | Auto-grow up to capped height; keep Send/Stop hit targets aligned |
| `ToolCallCard` | Collapsible tool input/output inspector | Start long payloads collapsed; show duration (`ms`/`s`) & status badge |
| `ApprovalPrompt` | Human-in-the-loop confirmation gate | Distinguish low/medium/high risk with semantic `--nb-warning` / `--nb-danger` |
| `ContextWindow` | Segmented token budget meter | Surface system, context, output, and free capacity clearly |
| `RetroTerminal` | Interactive CRT command log | Auto-scroll only when already pinned to bottom |

## Real Nibble UI API Usage

```tsx
import {
  ApprovalPrompt,
  ChatComposer,
  ContextWindow,
  RetroTerminal,
  ToolCallCard,
} from "nibble-ui";

export function PixelAgentWorkspace() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <ToolCallCard
          name="generate_pixel_vfx_spec"
          status="success"
          durationMs={42}
          input={{ effect: "fusion-core", seed: 4096 }}
          output={{ frames: 12, frameSize: 48 }}
          defaultOpen={false}
        />

        <ApprovalPrompt
          title="Apply registry patch?"
          description="Updates 2 component files and rebuilds registry JSON."
          risk="medium"
          onApprove={() => {}}
          onReject={() => {}}
        />

        <RetroTerminal
          title="AGENT LOG"
          prompt="nibble@agent:~$"
          crt
          copyable
        />

        <ChatComposer
          placeholder="Ask the pixel agent to build a scene..."
          onSend={() => {}}
        />
      </div>

      <aside className="space-y-4">
        <ContextWindow
          total={200000}
          segments={[
            { label: "System", tokens: 18000 },
            { label: "Code", tokens: 54000 },
            { label: "Output", tokens: 12000 },
          ]}
        />
      </aside>
    </div>
  );
}
```

## Scroll Stability & Hierarchy Checklist

- Give streaming output regions `overflow-anchor: none` and fixed/flex-bounded containers (`min-h-0 flex-1 overflow-y-auto`).
- Reserve `--nb-danger` strictly for destructive approvals (deletes, force pushes, external writes).
- Render tool JSON inside `font-mono text-xs` with `break-words` so narrow mobile viewports never scroll horizontally.
- Always provide a visible Stop control whenever a stream is active.
