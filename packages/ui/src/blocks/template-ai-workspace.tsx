/**
 * @registry
 * name="template-ai-workspace"
 * type="block"
 * title="Pixel AI Workspace Template"
 * description="Complete interactive pixel AI agent command center combining ChatComposer, ToolCallCard, ApprovalPrompt, ContextWindow, RetroTerminal, NotificationCenter, and CodeBlock."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,badge,button,code-block,ai-agent,retro-terminal,notification-center"
 */

import * as React from "react";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { CodeBlock, JsonInspector } from "../components/code-block";
import {
  CheckCircleIcon,
  CodeIcon,
  CpuIcon,
  LayersIcon,
  RefreshIcon,
  SparklesIcon,
  TerminalIcon,
  UserIcon,
} from "../icons";
import { cn } from "../lib/cn";
import {
  ApprovalPrompt,
  ChatComposer,
  ContextWindow,
  ToolCallCard,
  type ApprovalStatus,
  type ChatComposerSendMeta,
  type ContextSegment,
  type ToolCallStatus,
} from "./ai-agent";
import {
  NotificationCenter,
  type NotificationItem,
} from "./notification-center";
import {
  RetroTerminal,
  type RetroTerminalLine,
} from "./retro-terminal";

export interface TemplateAiWorkspaceProps
  extends React.HTMLAttributes<HTMLDivElement> {
  locale?: "en" | "vi";
  className?: string;
}

interface WorkspaceToolCall {
  id: string;
  toolName: string;
  status: ToolCallStatus;
  durationMs?: number;
  summary: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  defaultOpen?: boolean;
}

interface WorkspaceMessage {
  id: string;
  role: "user" | "agent";
  timestamp: string;
  content: string;
  toolCalls?: WorkspaceToolCall[];
}

interface TokenUsage {
  system: number;
  files: number;
  tools: number;
  replies: number;
}

const MAX_TOKENS = 128_000;

const MODELS = [
  { id: "gemini-helium", label: "gemini-helium" },
  { id: "claude-sonnet-4", label: "claude-sonnet-4" },
  { id: "gpt-5-codex", label: "gpt-5-codex" },
];

const COPY = {
  en: {
    brand: "NIBBLE AGENT STUDIO",
    subtitle: "Command Center · Live Session",
    online: "ONLINE",
    reset: "Reset Session",
    streamTitle: "Execution Stream",
    messagesLabel: "messages",
    userRole: "USER",
    agentRole: "AGENT",
    approvalTitle: "Deploy Docs to GitHub Pages",
    approvalDesc:
      "Publish the v0.8 registry manifest (82 items) and updated static showcase bundle to production Pages.",
    approve: "Approve",
    deny: "Deny",
    approved: "Approved",
    denied: "Denied",
    riskLabels: {
      low: "LOW RISK",
      medium: "MEDIUM RISK",
      high: "HIGH RISK",
    },
    composerPlaceholder: "Ask the pixel agent to inspect, build, or audit...",
    send: "Send",
    stop: "Stop",
    attach: "Attach",
    model: "Model",
    hint: "Enter to send · Shift+Enter for newline",
    quickPrompts: [
      "Audit 360px mobile",
      "Generate Fusion Core VFX",
      "Inspect MCP tools",
    ],
    contextTitle: "Context Window",
    compact: "Compact",
    nearLimit: "Near limit",
    segLabels: {
      system: "System",
      files: "Files",
      tools: "Tools",
      replies: "Replies",
    },
    terminalTitle: "AGENT TELEMETRY LOG",
    inspectorTitle: "Latest Tool Payload",
    viewTree: "Tree",
    viewRaw: "JSON",
    notificationsTitle: "Agent Activity",
    emptyNotif: "No agent notifications yet.",
    emptyUnread: "All caught up!",
    all: "All",
    unread: "Unread",
    markAllRead: "Mark all read",
    clearAll: "Clear",
    markRead: "Mark read",
    dismiss: "Dismiss",
    initUser:
      "Audit the Phase 8 registry build, verify 5-era CSS tokens, and prepare the GitHub Pages release.",
    initAgent:
      "Scanned registry pragmas and compiled 82 JSON items. Playwright visual QA is awaiting your approval before deploying docs.",
    initSummaries: {
      readFile: "Loaded registry manifest & theme tokens",
      buildRegistry: "Emitted 82 shadcn-compatible items",
      playwrightQa: "Ready to run desktop + 390px captures",
    },
    approvedReply:
      "Approval granted. Playwright QA passed all 5 themes × Light/Dark with 0 overflow, and the v0.8 Pages release is live.",
    deniedReply:
      "Deployment rejected by operator. Holding the build artifact in staging until you approve or revise the command.",
    compactNotifTitle: "Context compacted",
    compactNotifMsg: "Trimmed stale tool payloads to free token headroom.",
    approvedNotifTitle: "Release approved",
    approvedNotifMsg: "run_playwright_qa succeeded · Pages deploy queued.",
    deniedNotifTitle: "Release denied",
    deniedNotifMsg: "Operator aborted gh-pages publish step.",
    resetNotifTitle: "Session reset",
    resetNotifMsg: "Restored initial seeded workspace state.",
    simReplyPrefix: "Executed",
    simReplySuffix: "Inspector updated with the latest JSON payload.",
    simAuditText:
      "Audited 360px & 390px viewports across all 5 pixel themes: 0 horizontal overflow, touch targets >= 36px.",
    simVfxText:
      "Synthesized Fusion Core VFX spritesheet (32×32, 8 frames, 12fps) with CRT neon dithering enabled.",
    simMcpText:
      "Discovered 4 connected MCP tools with valid JSON schemas and zero permission warnings.",
    simGenericText:
      "Completed workspace analysis using the active model. Tool output recorded in the telemetry stream.",
  },
  vi: {
    brand: "NIBBLE AGENT STUDIO",
    subtitle: "Trung tâm điều khiển · Phiên trực tiếp",
    online: "TRỰC TUYẾN",
    reset: "Đặt lại phiên",
    streamTitle: "Luồng thực thi",
    messagesLabel: "tin nhắn",
    userRole: "BẠN",
    agentRole: "AGENT",
    approvalTitle: "Triển khai Docs lên GitHub Pages",
    approvalDesc:
      "Xuất bản manifest registry v0.8 (82 mục) và bản demo tĩnh đã cập nhật lên GitHub Pages production.",
    approve: "Phê duyệt",
    deny: "Từ chối",
    approved: "Đã duyệt",
    denied: "Đã từ chối",
    riskLabels: {
      low: "RỦI RO THẤP",
      medium: "RỦI RO VỪA",
      high: "RỦI RO CAO",
    },
    composerPlaceholder: "Nhập lệnh cho pixel agent kiểm tra, build hoặc audit...",
    send: "Gửi",
    stop: "Dừng",
    attach: "Đính kèm",
    model: "Mô hình",
    hint: "Enter để gửi · Shift+Enter xuống dòng",
    quickPrompts: [
      "Audit 360px mobile",
      "Generate Fusion Core VFX",
      "Inspect MCP tools",
    ],
    contextTitle: "Cửa sổ ngữ cảnh",
    compact: "Nén gọn",
    nearLimit: "Sắp đầy",
    segLabels: {
      system: "Hệ thống",
      files: "Tệp",
      tools: "Công cụ",
      replies: "Phản hồi",
    },
    terminalTitle: "NHẬT KÝ AGENT",
    inspectorTitle: "Payload tool mới nhất",
    viewTree: "Cây",
    viewRaw: "JSON",
    notificationsTitle: "Hoạt động Agent",
    emptyNotif: "Chưa có thông báo mới.",
    emptyUnread: "Đã đọc tất cả!",
    all: "Tất cả",
    unread: "Chưa đọc",
    markAllRead: "Đọc hết",
    clearAll: "Xóa",
    markRead: "Đã đọc",
    dismiss: "Ẩn",
    initUser:
      "Kiểm tra bản build registry Phase 8, đối chiếu token 5 thời đại và chuẩn bị phát hành GitHub Pages.",
    initAgent:
      "Đã quét pragma registry và xuất 82 mục JSON. Bước Playwright Visual QA đang chờ bạn duyệt trước khi triển khai docs.",
    initSummaries: {
      readFile: "Đã nạp manifest registry & token theme",
      buildRegistry: "Đã xuất 82 mục tương thích shadcn",
      playwrightQa: "Sẵn sàng chụp desktop + mobile 390px",
    },
    approvedReply:
      "Đã nhận phê duyệt. Playwright QA vượt qua cả 5 theme × Sáng/Tối với 0 tràn ngang, bản phát hành v0.8 đã sẵn sàng.",
    deniedReply:
      "Đã ghi nhận từ chối triển khai. Giữ nguyên bản build ở staging chờ bạn xác nhận hoặc sửa lệnh.",
    compactNotifTitle: "Đã nén ngữ cảnh",
    compactNotifMsg: "Đã cắt gọn payload tool cũ để giải phóng token.",
    approvedNotifTitle: "Đã duyệt phát hành",
    approvedNotifMsg: "run_playwright_qa thành công · Đã xếp hàng deploy.",
    deniedNotifTitle: "Đã từ chối phát hành",
    deniedNotifMsg: "Người vận hành đã hủy bước gh-pages.",
    resetNotifTitle: "Đã đặt lại phiên",
    resetNotifMsg: "Đã khôi phục trạng thái mẫu ban đầu.",
    simReplyPrefix: "Đã thực thi",
    simReplySuffix: "Inspector đã cập nhật payload JSON mới nhất.",
    simAuditText:
      "Đã kiểm tra khung hình 360px & 390px trên 5 theme pixel: 0 tràn ngang, nút bấm đủ vùng chạm.",
    simVfxText:
      "Đã tạo spritesheet Fusion Core VFX (32×32, 8 frame, 12fps) kèm dither CRT.",
    simMcpText:
      "Đã quét 4 công cụ MCP đang kết nối với schema JSON hợp lệ, không có cảnh báo quyền.",
    simGenericText:
      "Đã hoàn tất phân tích workspace bằng mô hình hiện tại. Kết quả đã ghi vào luồng nhật ký.",
  },
} as const;

const INITIAL_TOKENS: TokenUsage = {
  system: 8_400,
  files: 19_200,
  tools: 14_600,
  replies: 6_800,
};

const DEPLOY_COMMAND = "npm run build:registry && npx gh-pages -d apps/web/dist";

function makeTimestamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function buildInitialMessages(locale: "en" | "vi"): WorkspaceMessage[] {
  const t = COPY[locale];
  return [
    {
      id: "msg-user-1",
      role: "user",
      timestamp: "10:14",
      content: t.initUser,
    },
    {
      id: "msg-agent-1",
      role: "agent",
      timestamp: "10:15",
      content: t.initAgent,
      toolCalls: [
        {
          id: "tc-read-file",
          toolName: "read_file",
          status: "success",
          durationMs: 42,
          summary: t.initSummaries.readFile,
          defaultOpen: true,
          input: {
            path: "apps/web/public/r/registry.json",
            themes: ["8bit", "gameboy", "rpg", "win98", "neo"],
          },
          output: {
            items: 82,
            modes: ["light", "dark"],
            schemaValid: true,
          },
        },
        {
          id: "tc-build-registry",
          toolName: "build_registry",
          status: "success",
          durationMs: 318,
          summary: t.initSummaries.buildRegistry,
          input: {
            script: "scripts/build-registry.mjs",
            strictDeps: true,
          },
          output: {
            emitted: 82,
            unresolvedImports: 0,
            llmsTxtUpdated: true,
          },
        },
        {
          id: "tc-playwright-qa",
          toolName: "run_playwright_qa",
          status: "running",
          summary: t.initSummaries.playwrightQa,
          input: {
            viewports: ["1440x900", "390x844"],
            locales: ["en", "vi"],
            themes: ["8bit", "gameboy", "rpg", "win98", "neo"],
          },
        },
      ],
    },
  ];
}

function buildInitialLogs(locale: "en" | "vi"): RetroTerminalLine[] {
  return [
    {
      id: "log-1",
      type: "system",
      text:
        locale === "vi"
          ? "[boot] Nibble Agent Studio v0.8 sẵn sàng."
          : "[boot] Nibble Agent Studio v0.8 ready.",
    },
    {
      id: "log-2",
      type: "output",
      text: "ok  read_file apps/web/public/r/registry.json (42ms)",
    },
    {
      id: "log-3",
      type: "output",
      text: "ok  build_registry -> 82 items, 0 unresolved (318ms)",
    },
    {
      id: "log-4",
      type: "system",
      text:
        locale === "vi"
          ? "wait ApprovalPrompt: chờ duyệt deploy docs..."
          : "wait ApprovalPrompt: awaiting docs deploy approval...",
    },
  ];
}

function buildInitialNotifications(locale: "en" | "vi"): NotificationItem[] {
  return [
    {
      id: "n-1",
      title: locale === "vi" ? "build_registry hoàn tất" : "build_registry complete",
      message:
        locale === "vi"
          ? "Đã xuất 82 mục JSON không có lỗi import."
          : "Emitted 82 JSON items with 0 import errors.",
      timestamp: "10:15",
      kind: "success",
      read: false,
    },
    {
      id: "n-2",
      title: locale === "vi" ? "Cần phê duyệt" : "Approval required",
      message:
        locale === "vi"
          ? "Xác nhận deploy Docs lên GitHub Pages."
          : "Confirm Docs deploy to GitHub Pages.",
      timestamp: "10:15",
      kind: "warning",
      read: false,
    },
  ];
}

function buildSimulatedToolCall(
  promptText: string,
  seq: number,
  locale: "en" | "vi",
  model: string,
): { toolCall: WorkspaceToolCall; reply: string; deltaTokens: { tools: number; replies: number } } {
  const lower = promptText.toLowerCase();
  const t = COPY[locale];

  if (lower.includes("360") || lower.includes("mobile") || lower.includes("audit")) {
    return {
      toolCall: {
        id: `tc-sim-${seq}`,
        toolName: "audit_viewport_360",
        status: "success",
        durationMs: 184,
        summary: "0 horizontal overflow across 5 themes",
        defaultOpen: true,
        input: { widths: [360, 390, 1440], themes: 5, model },
        output: {
          overflowX: 0,
          clippedButtons: 0,
          minTouchTargetPx: 36,
          status: "PASS",
        },
      },
      reply: `${t.simReplyPrefix} audit_viewport_360. ${t.simAuditText} ${t.simReplySuffix}`,
      deltaTokens: { tools: 2_800, replies: 1_400 },
    };
  }

  if (lower.includes("vfx") || lower.includes("fusion") || lower.includes("core")) {
    return {
      toolCall: {
        id: `tc-sim-${seq}`,
        toolName: "render_vfx_preset",
        status: "success",
        durationMs: 264,
        summary: "Fusion Core 32×32 · 8 frames @ 12fps",
        defaultOpen: true,
        input: { effect: "fusion-core", size: 32, frames: 8, fps: 12, model },
        output: {
          palette: "plasma-cyan",
          atlasBytes: 14_280,
          ditherMode: "bayer-4x4",
          exported: "spritesheet.png",
        },
      },
      reply: `${t.simReplyPrefix} render_vfx_preset. ${t.simVfxText} ${t.simReplySuffix}`,
      deltaTokens: { tools: 3_600, replies: 1_650 },
    };
  }

  if (lower.includes("mcp") || lower.includes("tool") || lower.includes("inspect")) {
    return {
      toolCall: {
        id: `tc-sim-${seq}`,
        toolName: "list_mcp_tools",
        status: "success",
        durationMs: 92,
        summary: "4 tools active · schemas verified",
        defaultOpen: true,
        input: { server: "nibble-registry-mcp", includeSchemas: true, model },
        output: {
          tools: [
            "search_components",
            "get_registry_item",
            "validate_theme_tokens",
            "capture_preview_png",
          ],
          warnings: 0,
        },
      },
      reply: `${t.simReplyPrefix} list_mcp_tools. ${t.simMcpText} ${t.simReplySuffix}`,
      deltaTokens: { tools: 2_400, replies: 1_250 },
    };
  }

  return {
    toolCall: {
      id: `tc-sim-${seq}`,
      toolName: "run_agent_task",
      status: "success",
      durationMs: 146,
      summary: promptText.slice(0, 48),
      defaultOpen: true,
      input: { prompt: promptText, model, locale },
      output: {
        status: "completed",
        confidence: 0.96,
        checksPassed: ["typecheck", "registry", "a11y"],
      },
    },
    reply: `${t.simReplyPrefix} run_agent_task. ${t.simGenericText} ${t.simReplySuffix}`,
    deltaTokens: { tools: 2_100, replies: 1_100 },
  };
}

/**
 * Full-app interactive pixel AI Agent Workspace template combining ChatComposer,
 * ToolCallCard, ApprovalPrompt, ContextWindow, RetroTerminal, NotificationCenter,
 * JsonInspector, and CodeBlock.
 */
export function TemplateAiWorkspace({
  locale = "en",
  className,
  ...rest
}: TemplateAiWorkspaceProps) {
  const t = COPY[locale];
  const seqRef = React.useRef(1);

  const [selectedModel, setSelectedModel] = React.useState(MODELS[0].id);
  const [messages, setMessages] = React.useState<WorkspaceMessage[]>(() =>
    buildInitialMessages(locale),
  );
  const [approvalStatus, setApprovalStatus] =
    React.useState<ApprovalStatus>("pending");
  const [tokens, setTokens] = React.useState<TokenUsage>(INITIAL_TOKENS);
  const [terminalLines, setTerminalLines] = React.useState<RetroTerminalLine[]>(
    () => buildInitialLogs(locale),
  );
  const [logRevision, setLogRevision] = React.useState(0);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    () => buildInitialNotifications(locale),
  );
  const [inspectorMode, setInspectorMode] = React.useState<"tree" | "raw">(
    "tree",
  );
  const [lastPayload, setLastPayload] = React.useState<Record<string, unknown>>(
    () => ({
      tool: "read_file",
      status: "success",
      items: 82,
      themes: ["8bit", "gameboy", "rpg", "win98", "neo"],
      modes: ["light", "dark"],
    }),
  );

  // Sync seeded copy when locale toggles without breaking user-added messages
  React.useEffect(() => {
    setMessages(buildInitialMessages(locale));
    setTerminalLines(buildInitialLogs(locale));
    setNotifications(buildInitialNotifications(locale));
    setApprovalStatus("pending");
    setTokens(INITIAL_TOKENS);
    setLogRevision((r) => r + 1);
  }, [locale]);

  const appendLogs = React.useCallback(
    (entries: Array<Omit<RetroTerminalLine, "id">>) => {
      setTerminalLines((prev) => [
        ...prev,
        ...entries.map((entry) => ({
          ...entry,
          id: `log-${++seqRef.current}`,
        })),
      ]);
      setLogRevision((r) => r + 1);
    },
    [],
  );

  const pushNotification = React.useCallback(
    (item: Omit<NotificationItem, "id" | "timestamp" | "read">) => {
      setNotifications((prev) => [
        {
          ...item,
          id: `notif-${++seqRef.current}`,
          timestamp: makeTimestamp(),
          read: false,
        },
        ...prev,
      ]);
    },
    [],
  );

  const updatePlaywrightToolStatus = React.useCallback(
    (status: ToolCallStatus, output?: Record<string, unknown>, error?: string) => {
      setMessages((prev) =>
        prev.map((msg) => {
          if (!msg.toolCalls) return msg;
          return {
            ...msg,
            toolCalls: msg.toolCalls.map((tc) =>
              tc.id === "tc-playwright-qa"
                ? {
                    ...tc,
                    status,
                    durationMs: status === "success" ? 842 : 120,
                    output,
                    error,
                    defaultOpen: true,
                  }
                : tc,
            ),
          };
        }),
      );
    },
    [],
  );

  const handleApprove = () => {
    if (approvalStatus !== "pending") return;
    const output = {
      deployUrl: "https://trungtien-org.github.io/nibble-ui/",
      themesVerified: 5,
      modesVerified: 2,
      horizontalOverflow: 0,
      status: "published",
    };
    setApprovalStatus("approved");
    updatePlaywrightToolStatus("success", output);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-approve-${++seqRef.current}`,
        role: "agent",
        timestamp: makeTimestamp(),
        content: t.approvedReply,
      },
    ]);
    setTokens((prev) => ({
      ...prev,
      tools: Math.min(MAX_TOKENS, prev.tools + 4_200),
      replies: Math.min(MAX_TOKENS, prev.replies + 1_800),
    }));
    setLastPayload({
      tool: "run_playwright_qa",
      decision: "approved",
      ...output,
    });
    appendLogs([
      { type: "input", text: DEPLOY_COMMAND },
      {
        type: "output",
        text: "ok  run_playwright_qa (842ms) — 5 themes x 2 modes PASS",
      },
      { type: "output", text: "ok  published v0.8 docs manifest" },
    ]);
    pushNotification({
      title: t.approvedNotifTitle,
      message: t.approvedNotifMsg,
      kind: "success",
    });
  };

  const handleDeny = () => {
    if (approvalStatus !== "pending") return;
    const errorMsg =
      locale === "vi"
        ? "Người vận hành đã từ chối triển khai."
        : "Deployment rejected by operator.";
    setApprovalStatus("denied");
    updatePlaywrightToolStatus("error", undefined, errorMsg);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-deny-${++seqRef.current}`,
        role: "agent",
        timestamp: makeTimestamp(),
        content: t.deniedReply,
      },
    ]);
    setLastPayload({
      tool: "run_playwright_qa",
      decision: "denied",
      error: errorMsg,
    });
    appendLogs([
      { type: "error", text: `deny ${DEPLOY_COMMAND}` },
      { type: "system", text: "hold artifact retained in staging" },
    ]);
    pushNotification({
      title: t.deniedNotifTitle,
      message: t.deniedNotifMsg,
      kind: "warning",
    });
  };

  const handleSend = (text: string, meta: ChatComposerSendMeta) => {
    const cleanText = text.trim();
    if (!cleanText && meta.attachments.length === 0) return;
    const model = meta.model ?? selectedModel;
    if (meta.model) setSelectedModel(meta.model);

    const promptDisplay =
      cleanText ||
      meta.attachments.map((file) => `[file: ${file.name}]`).join(", ");
    const seq = ++seqRef.current;
    const sim = buildSimulatedToolCall(promptDisplay, seq, locale, model);
    const stamp = makeTimestamp();

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-u-${seq}`,
        role: "user",
        timestamp: stamp,
        content: promptDisplay,
      },
      {
        id: `msg-a-${seq}`,
        role: "agent",
        timestamp: stamp,
        content: sim.reply,
        toolCalls: [sim.toolCall],
      },
    ]);

    setTokens((prev) => ({
      ...prev,
      tools: prev.tools + sim.deltaTokens.tools,
      replies: prev.replies + sim.deltaTokens.replies,
    }));

    setLastPayload({
      tool: sim.toolCall.toolName,
      model,
      input: sim.toolCall.input,
      output: sim.toolCall.output,
    });

    appendLogs([
      { type: "input", text: `prompt "${promptDisplay.slice(0, 46)}"` },
      {
        type: "output",
        text: `ok  ${sim.toolCall.toolName} (${sim.toolCall.durationMs ?? 120}ms)`,
      },
    ]);

    pushNotification({
      title: `${sim.toolCall.toolName}`,
      message: sim.toolCall.summary,
      kind: "info",
    });
  };

  const handleCompact = () => {
    setTokens((prev) => ({
      ...prev,
      tools: Math.max(4_000, Math.round(prev.tools * 0.45)),
      replies: Math.max(2_400, Math.round(prev.replies * 0.55)),
    }));
    appendLogs([
      {
        type: "system",
        text: "compact trimmed stale tool outputs (context headroom restored)",
      },
    ]);
    pushNotification({
      title: t.compactNotifTitle,
      message: t.compactNotifMsg,
      kind: "info",
    });
  };

  const handleResetSession = () => {
    setSelectedModel(MODELS[0].id);
    setMessages(buildInitialMessages(locale));
    setApprovalStatus("pending");
    setTokens(INITIAL_TOKENS);
    setTerminalLines(buildInitialLogs(locale));
    setLogRevision((r) => r + 1);
    setNotifications([
      {
        id: `notif-reset-${++seqRef.current}`,
        title: t.resetNotifTitle,
        message: t.resetNotifMsg,
        timestamp: makeTimestamp(),
        kind: "info",
        read: false,
      },
      ...buildInitialNotifications(locale),
    ]);
    setLastPayload({
      tool: "read_file",
      status: "success",
      items: 82,
      themes: ["8bit", "gameboy", "rpg", "win98", "neo"],
      modes: ["light", "dark"],
    });
  };

  const usedTokens =
    tokens.system + tokens.files + tokens.tools + tokens.replies;
  const contextSegments: ContextSegment[] = [
    { label: t.segLabels.system, tokens: tokens.system, tone: "info" },
    { label: t.segLabels.files, tokens: tokens.files, tone: "success" },
    { label: t.segLabels.tools, tokens: tokens.tools, tone: "accent" },
    { label: t.segLabels.replies, tokens: tokens.replies, tone: "warning" },
  ];

  const jsonString = React.useMemo(
    () => JSON.stringify(lastPayload, null, 2),
    [lastPayload],
  );

  return (
    <div
      data-slot="template-ai-workspace"
      data-locale={locale}
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col overflow-hidden bg-[var(--nb-bg)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
            >
              <SparklesIcon size={16} />
            </span>
            <div className="min-w-0">
              <h2 className="nb-font-display m-0 truncate text-sm font-bold tracking-wide sm:text-base">
                {t.brand}
              </h2>
              <p className="m-0 truncate font-mono text-[10px] text-[var(--nb-muted)]">
                {t.subtitle}
              </p>
            </div>
          </div>

          <Badge variant="success" className="text-[10px]">
            {t.online}
          </Badge>
          <Badge variant="accent" className="font-mono text-[10px] lowercase">
            {selectedModel}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <NotificationCenter
            notifications={notifications}
            title={t.notificationsTitle}
            emptyText={t.emptyNotif}
            emptyUnreadText={t.emptyUnread}
            allLabel={t.all}
            unreadLabel={t.unread}
            markAllReadLabel={t.markAllRead}
            clearAllLabel={t.clearAll}
            markReadLabel={t.markRead}
            dismissLabel={t.dismiss}
            align="right"
            onMarkRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
              )
            }
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onDismiss={(id) =>
              setNotifications((prev) => prev.filter((n) => n.id !== id))
            }
            onClearAll={() => setNotifications([])}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetSession}
            className="gap-1.5"
          >
            <RefreshIcon size={13} />
            <span>{t.reset}</span>
          </Button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="grid min-w-0 grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Primary Column: Agent Conversation & Execution Stream */}
        <section
          aria-label={t.streamTitle}
          className="flex min-w-0 flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)] pb-2">
            <div className="flex items-center gap-2">
              <TerminalIcon size={14} className="text-[var(--nb-accent)]" />
              <span className="nb-font-display text-xs font-bold uppercase tracking-wider">
                {t.streamTitle}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[var(--nb-muted)] tabular-nums">
              {messages.length} {t.messagesLabel}
            </span>
          </div>

          <div
            data-slot="ai-message-stream"
            className="flex min-w-0 flex-col gap-3"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <article
                  key={msg.id}
                  data-role={msg.role}
                  className={cn(
                    "nb-surface flex min-w-0 flex-col gap-2.5 p-3",
                    isUser
                      ? "border-l-4 border-l-[var(--nb-info)] bg-[var(--nb-surface-alt)]"
                      : "border-l-4 border-l-[var(--nb-accent)] bg-[var(--nb-surface)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[var(--nb-border)]",
                          isUser
                            ? "bg-[var(--nb-info)] text-[var(--nb-bg)]"
                            : "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]",
                        )}
                      >
                        {isUser ? (
                          <UserIcon size={12} />
                        ) : (
                          <CpuIcon size={12} />
                        )}
                      </span>
                      <span className="nb-font-display text-xs font-bold tracking-wider">
                        {isUser ? t.userRole : t.agentRole}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--nb-muted)] tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>

                  <p className="m-0 text-xs leading-relaxed text-[var(--nb-fg)] sm:text-[13px]">
                    {msg.content}
                  </p>

                  {msg.toolCalls && msg.toolCalls.length > 0 ? (
                    <div className="flex min-w-0 flex-col gap-2 pt-1">
                      {msg.toolCalls.map((tc) => (
                        <ToolCallCard
                          key={tc.id}
                          toolName={tc.toolName}
                          status={tc.status}
                          durationMs={tc.durationMs}
                          summary={tc.summary}
                          input={tc.input}
                          output={tc.output}
                          error={tc.error}
                          defaultOpen={tc.defaultOpen}
                        />
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Interactive Approval Prompt */}
          <ApprovalPrompt
            title={t.approvalTitle}
            description={t.approvalDesc}
            command={DEPLOY_COMMAND}
            risk="high"
            status={approvalStatus}
            onApprove={handleApprove}
            onDeny={handleDeny}
            approveLabel={t.approve}
            denyLabel={t.deny}
            approvedLabel={t.approved}
            deniedLabel={t.denied}
            riskLabels={t.riskLabels}
          />

          {/* Interactive Chat Composer */}
          <ChatComposer
            models={MODELS}
            selectedModel={selectedModel}
            onModelChange={(m) => {
              setSelectedModel(m);
              appendLogs([{ type: "system", text: `model switched -> ${m}` }]);
            }}
            onSend={handleSend}
            quickPrompts={[...t.quickPrompts]}
            placeholder={t.composerPlaceholder}
            sendLabel={t.send}
            stopLabel={t.stop}
            attachLabel={t.attach}
            modelLabel={t.model}
            hintText={t.hint}
          />
        </section>

        {/* Secondary Column: Telemetry & Inspector (collapses cleanly beneath on mobile) */}
        <aside
          aria-label="Telemetry and Inspector"
          className="flex min-w-0 flex-col gap-4"
        >
          <ContextWindow
            title={t.contextTitle}
            usedTokens={usedTokens}
            maxTokens={MAX_TOKENS}
            segments={contextSegments}
            onCompact={handleCompact}
            compactLabel={t.compact}
            warningLabel={t.nearLimit}
            cellCount={20}
          />

          <RetroTerminal
            key={logRevision}
            title={t.terminalTitle}
            prompt="agent@nibble:~$"
            initialLines={terminalLines}
            interactive
            copyable
            crt
            className="min-w-0"
          />

          {/* Payload Inspector with Tree (JsonInspector) / Raw (CodeBlock) toggle */}
          <div className="nb-frame flex min-w-0 flex-col overflow-hidden bg-[var(--nb-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <CodeIcon size={13} className="shrink-0 text-[var(--nb-accent)]" />
                <span className="nb-font-display truncate text-xs font-bold">
                  {t.inspectorTitle}
                </span>
              </div>
              <div className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-bg)] p-0.5">
                <button
                  type="button"
                  onClick={() => setInspectorMode("tree")}
                  className={cn(
                    "nb-font-display cursor-pointer border-0 px-2 py-0.5 text-[10px] font-bold uppercase",
                    inspectorMode === "tree"
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
                  )}
                >
                  {t.viewTree}
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorMode("raw")}
                  className={cn(
                    "nb-font-display cursor-pointer border-0 px-2 py-0.5 text-[10px] font-bold uppercase",
                    inspectorMode === "raw"
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
                  )}
                >
                  {t.viewRaw}
                </button>
              </div>
            </div>

            <div className="min-w-0 p-2.5">
              {inspectorMode === "tree" ? (
                <JsonInspector
                  data={lastPayload}
                  title="payload.json"
                  defaultExpandedDepth={2}
                />
              ) : (
                <CodeBlock
                  code={jsonString}
                  language="json"
                  filename="payload.json"
                  showLineNumbers
                  copyable
                />
              )}
            </div>
          </div>

          <div className="nb-inset flex items-center justify-between gap-2 px-3 py-2 text-[11px] font-mono text-[var(--nb-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <LayersIcon size={12} className="text-[var(--nb-accent)]" />
              <span>v0.8.0 · 5 eras</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--nb-success)] font-bold">
              <CheckCircleIcon size={12} />
              <span>SYNC</span>
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
