import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_CHAT_ROOMS,
  ExecutionTrace,
  MessageAttachment,
  MessageScroller,
  PixelFullChat,
  PixelQuestionnaire,
  SpeechBubble,
  type ExecutionTraceStep,
  type MessageAttachmentItem,
} from "../blocks/phase12-chat";
import { NibbleProvider } from "../provider/NibbleProvider";

const BLOCKS_DIR = path.resolve(__dirname, "../blocks");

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

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <NibbleProvider defaultTheme="8bit" defaultMode="light">
      {ui}
    </NibbleProvider>,
  );
}

describe("Phase 12C @registry pragmas and naming invariants", () => {
  it.each([
    { file: "pixel-speech-bubble.tsx", name: "pixel-speech-bubble" },
    { file: "pixel-questionnaire.tsx", name: "pixel-questionnaire" },
    { file: "pixel-execution-trace.tsx", name: "pixel-execution-trace" },
    { file: "pixel-full-chat.tsx", name: "pixel-full-chat" },
  ])(
    "$file has valid @registry pragma, no ../components or lucide imports, and no ChatAttachment export",
    ({ file, name }) => {
      const content = fs.readFileSync(path.join(BLOCKS_DIR, file), "utf8");
      const pragma = parseRegistryPragma(content);

      expect(pragma).not.toBeNull();
      expect(pragma?.name).toBe(name);
      expect(pragma?.type).toBe("block");
      expect(pragma?.title).toBeTruthy();
      expect(pragma?.description).toBeTruthy();
      expect(pragma?.registryDependencies).toContain("nibble-styles");
      expect(pragma?.registryDependencies).toContain("nibble-provider");
      expect(content).not.toMatch(/from\s+["']\.\.\/components/);
      expect(content).not.toContain("lucide-react");
      expect(content).not.toMatch(/export\s+(interface|type|const|function)\s+ChatAttachment\b/);
    },
  );

  it("pixel-full-chat declares sibling block registryDependencies", () => {
    const content = fs.readFileSync(
      path.join(BLOCKS_DIR, "pixel-full-chat.tsx"),
      "utf8",
    );
    const pragma = parseRegistryPragma(content);
    expect(pragma?.registryDependencies).toContain("pixel-speech-bubble");
    expect(pragma?.registryDependencies).toContain("pixel-questionnaire");
    expect(pragma?.registryDependencies).toContain("pixel-execution-trace");
  });
});

describe("SpeechBubble", () => {
  it("renders incoming, outgoing, and system variants with status and reactions", () => {
    const onReaction = vi.fn();
    renderWithProvider(
      <div>
        <SpeechBubble
          variant="system"
          timestamp="09:00"
        >
          Channel created
        </SpeechBubble>
        <SpeechBubble
          variant="incoming"
          sender="Kira Bot"
          timestamp="09:01"
          reactions={[{ id: "r1", emoji: "★", count: 2, active: true }]}
          onReactionClick={onReaction}
        >
          Hello pixel studio!
        </SpeechBubble>
        <SpeechBubble
          variant="outgoing"
          sender="You"
          timestamp="09:02"
          status="read"
          locale="vi"
        >
          Xin chào thế giới pixel!
        </SpeechBubble>
      </div>,
    );

    expect(screen.getByText("Channel created")).toBeInTheDocument();
    expect(screen.getByText("Hello pixel studio!")).toBeInTheDocument();
    expect(screen.getByText("Xin chào thế giới pixel!")).toBeInTheDocument();
    expect(screen.getByLabelText("Đã đọc")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /★\s*2/ }));
    expect(onReaction).toHaveBeenCalledWith(
      expect.objectContaining({ id: "r1", emoji: "★", count: 2, active: true }),
    );
  });

  it("renders sending and sent delivery states in EN", () => {
    renderWithProvider(
      <div>
        <SpeechBubble variant="outgoing" status="sending">
          One
        </SpeechBubble>
        <SpeechBubble variant="outgoing" status="sent">
          Two
        </SpeechBubble>
      </div>,
    );

    expect(screen.getByLabelText("Sending")).toBeInTheDocument();
    expect(screen.getByLabelText("Sent")).toBeInTheDocument();
  });
});

describe("MessageAttachment", () => {
  it.each([
    ["sprite.png", "PNG"],
    ["icon.svg", "SVG"],
    ["tokens.json", "JSON"],
    ["pack.zip", "ZIP"],
    ["notes.txt", "TXT"],
    ["coin.wav", "AUDIO"],
  ])("infers %s badge as %s", (filename, expectedKind) => {
    const item: MessageAttachmentItem = {
      id: filename,
      name: filename,
      size: 2048,
    };
    const { container } = renderWithProvider(
      <MessageAttachment item={item} />,
    );
    const root = container.querySelector('[data-slot="message-attachment"]');
    expect(root).toHaveAttribute("data-kind", expectedKind);
    expect(screen.getByText("2 KB")).toBeInTheDocument();
  });

  it("fires download, preview, and remove callbacks", () => {
    const onDownload = vi.fn();
    const onPreview = vi.fn();
    const onRemove = vi.fn();
    const item: MessageAttachmentItem = {
      id: "a1",
      name: "boss-sheet.png",
      size: "64 KB",
      kind: "PNG",
    };

    renderWithProvider(
      <MessageAttachment
        item={item}
        onDownload={onDownload}
        onPreview={onPreview}
        onRemove={onRemove}
        locale="vi"
      />,
    );

    fireEvent.click(screen.getByLabelText("Xem trước boss-sheet.png"));
    fireEvent.click(screen.getByLabelText("Tải xuống boss-sheet.png"));
    fireEvent.click(screen.getByLabelText("Gỡ bỏ boss-sheet.png"));

    expect(onPreview).toHaveBeenCalledWith(item);
    expect(onDownload).toHaveBeenCalledWith(item);
    expect(onRemove).toHaveBeenCalledWith("a1");
  });
});

describe("MessageScroller", () => {
  it("does not force-jump when user scrolled up and reveals unread button", () => {
    const onJump = vi.fn();
    const { rerender, container } = renderWithProvider(
      <MessageScroller maxHeight={200} locale="vi" onJumpToBottom={onJump}>
        <div key="1">Msg 1</div>
        <div key="2">Msg 2</div>
      </MessageScroller>,
    );

    const viewport = container.querySelector(
      '[data-slot="message-scroller-viewport"]',
    ) as HTMLDivElement;

    Object.defineProperty(viewport, "scrollHeight", {
      value: 1000,
      configurable: true,
    });
    Object.defineProperty(viewport, "clientHeight", {
      value: 200,
      configurable: true,
    });
    Object.defineProperty(viewport, "scrollTop", {
      value: 100,
      writable: true,
      configurable: true,
    });

    fireEvent.scroll(viewport);

    expect(screen.getByText("Tin mới")).toBeInTheDocument();

    // New message arrives while user is reading older messages
    rerender(
      <NibbleProvider defaultTheme="8bit" defaultMode="light">
        <MessageScroller maxHeight={200} locale="vi" onJumpToBottom={onJump}>
          <div key="1">Msg 1</div>
          <div key="2">Msg 2</div>
          <div key="3">Msg 3</div>
        </MessageScroller>
      </NibbleProvider>,
    );

    // Must NOT force-jump scrollTop back to 1000
    expect(viewport.scrollTop).toBe(100);
    expect(container.querySelector('[data-slot="message-scroller-unread"]')?.textContent).toBe("1");

    // Clicking floating button scrolls to bottom and clears badge
    fireEvent.click(container.querySelector('[data-slot="message-scroller-jump"]')!);
    expect(viewport.scrollTop).toBe(1000);
    expect(onJump).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-slot="message-scroller-unread"]')).toBeNull();
  });
});

describe("PixelQuestionnaire", () => {
  it("supports keyboard shortcuts 1..9, submit summary, and Change button", () => {
    const onSubmit = vi.fn();
    const { container } = renderWithProvider(
      <PixelQuestionnaire
        question="Pick a starter theme"
        options={[
          { id: "8bit", label: "8-bit Arcade" },
          { id: "gameboy", label: "GameBoy DMG" },
          { id: "win98", label: "Win98 OS" },
        ]}
        onSubmit={onSubmit}
      />,
    );

    const card = container.querySelector('[data-slot="pixel-questionnaire"]')!;
    const submitBtn = container.querySelector('[data-slot="questionnaire-submit"]')!;
    expect(submitBtn).toBeDisabled();

    fireEvent.keyDown(card, { key: "2" });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);
    expect(onSubmit).toHaveBeenCalledWith({
      selectedIds: ["gameboy"],
      isOtherSelected: false,
      otherText: undefined,
    });
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("GameBoy DMG")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(card).toHaveAttribute("data-submitted", "false");
  });

  it("supports multi-select and allowOther free text validation", () => {
    const onSubmit = vi.fn();
    renderWithProvider(
      <PixelQuestionnaire
        question="Select targets"
        mode="multiple"
        allowOther
        locale="vi"
        options={[
          { id: "web", label: "Docs" },
          { id: "cli", label: "CLI" },
        ]}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: /Docs/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Khác/ }));
    fireEvent.change(screen.getByPlaceholderText("Nhập câu trả lời khác..."), {
      target: { value: "Discord bot" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));
    expect(onSubmit).toHaveBeenCalledWith({
      selectedIds: ["web"],
      isOtherSelected: true,
      otherText: "Discord bot",
    });
    expect(screen.getByText("Đã xác nhận")).toBeInTheDocument();
    expect(screen.getByText("Discord bot")).toBeInTheDocument();
  });
});

describe("ExecutionTrace", () => {
  const sampleSteps: ExecutionTraceStep[] = [
    {
      id: "s1",
      title: "Parse request",
      status: "success",
      durationMs: 220,
      input: { room: "pixel-studio" },
    },
    {
      id: "s2",
      title: "Check tokens",
      status: "warning",
      durationMs: 1200,
      detail: "1 contrast note on muted label",
    },
    {
      id: "s3",
      title: "Upload bundle",
      status: "running",
      output: { bytes: 1024 },
    },
  ];

  it("shows step counter, elapsed time, expands/collapses all, and copies payload", () => {
    const onCopy = vi.fn();
    const { container } = renderWithProvider(
      <ExecutionTrace
        title="Build agent"
        steps={sampleSteps}
        onCopyPayload={onCopy}
      />,
    );

    expect(
      container.querySelector('[data-slot="trace-step-counter"]')?.textContent,
    ).toBe("2/3");
    expect(
      container.querySelector('[data-slot="trace-total-duration"]')?.textContent,
    ).toBe("1.42s");

    // Expand all
    fireEvent.click(container.querySelector('[data-slot="trace-toggle-all"]')!);
    expect(screen.getByText("1 contrast note on muted label")).toBeInTheDocument();

    // Copy payload from first expanded step
    const firstStep = container.querySelectorAll('[data-slot="trace-step"]')[0];
    fireEvent.click(within(firstStep as HTMLElement).getByRole("button", { name: /Copy payload/i }));
    expect(onCopy).toHaveBeenCalledWith("s1", expect.stringContaining('"room": "pixel-studio"'));

    // Collapse all
    fireEvent.click(container.querySelector('[data-slot="trace-toggle-all"]')!);
    expect(screen.queryByText("1 contrast note on muted label")).toBeNull();
  });
});

describe("PixelFullChat", () => {
  it("renders 3 starter rooms and preserves drafts independently per room", () => {
    expect(DEFAULT_CHAT_ROOMS.length).toBe(3);
    const { container } = renderWithProvider(<PixelFullChat />);

    const input = container.querySelector(
      '[data-slot="chat-composer-input"]',
    ) as HTMLTextAreaElement;

    // Type draft in #pixel-studio
    fireEvent.change(input, { target: { value: "Keep this sprite draft" } });
    expect(input.value).toBe("Keep this sprite draft");

    // Switch to #agent-pipeline
    const agentRoomBtn = container.querySelector('[data-room-id="agent-pipeline"]')!;
    fireEvent.click(agentRoomBtn);
    expect(input.value).toBe("");

    // #pixel-studio should show [draft] badge in sidebar
    const studioRoomBtn = container.querySelector('[data-room-id="pixel-studio"]')!;
    expect(within(studioRoomBtn as HTMLElement).getByText("[draft]")).toBeInTheDocument();

    // Embedded ExecutionTrace should be visible in #agent-pipeline
    expect(screen.getByText("Registry bundle · phase12-chat")).toBeInTheDocument();

    // Switch back to #pixel-studio and confirm exact draft restored
    fireEvent.click(studioRoomBtn);
    expect(input.value).toBe("Keep this sprite draft");
  });

  it("supports quick-attach sample chip, remove chip, Enter to send, and mobile rooms toggle", () => {
    const onSend = vi.fn();
    const { container } = renderWithProvider(
      <PixelFullChat locale="vi" onSendMessage={onSend} />,
    );

    // Toggle mobile rooms sidebar button
    const mobileToggle = container.querySelector(
      '[data-slot="chat-mobile-rooms-toggle"]',
    )!;
    expect(mobileToggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(mobileToggle);
    expect(mobileToggle).toHaveAttribute("aria-expanded", "true");

    // Attach sample chip twice, remove first
    const attachBtn = container.querySelector('[data-slot="chat-sample-attach"]')!;
    fireEvent.click(attachBtn);
    fireEvent.click(attachBtn);

    const draftAttachments = container.querySelector(
      '[data-slot="chat-draft-attachments"]',
    )!;
    expect(draftAttachments.querySelectorAll('[data-slot="message-attachment"]').length).toBe(2);

    const firstRemove = draftAttachments.querySelector('button[aria-label^="Gỡ bỏ"]')!;
    fireEvent.click(firstRemove);
    expect(draftAttachments.querySelectorAll('[data-slot="message-attachment"]').length).toBe(1);

    // Type message; Shift+Enter should NOT send
    const input = container.querySelector(
      '[data-slot="chat-composer-input"]',
    ) as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "Ship phase 12C!" } });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();

    // Enter sends and clears draft & attachments
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith(
      "pixel-studio",
      expect.objectContaining({
        variant: "outgoing",
        text: "Ship phase 12C!",
      }),
      expect.arrayContaining([
        expect.objectContaining({ name: "palette-tokens.json" }),
      ]),
    );
    expect(input.value).toBe("");
    expect(container.querySelector('[data-slot="chat-draft-attachments"]')).toBeNull();
    expect(screen.getByText("Ship phase 12C!")).toBeInTheDocument();
  });
});
