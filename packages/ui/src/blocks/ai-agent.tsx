/**
 * @registry
 * name="ai-agent"
 * type="block"
 * title="AI Agent Suite"
 * description="Pixel AI agent blocks: ChatComposer with auto-grow, model picker, quick prompts & streaming stop; collapsible ToolCallCard; RPG ApprovalPrompt; and segmented ContextWindow meter."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  BoltIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
  FileTextIcon,
  LayersIcon,
  LinkIcon,
  RefreshIcon,
  SendIcon,
  ShieldIcon,
  SparklesIcon,
  TerminalIcon,
  WarningIcon,
  XCircleIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Shared Helpers                                                             */
/* ========================================================================== */

function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1000) {
    const k = tokens / 1000;
    return k >= 100 ? `${Math.round(k)}k` : `${k.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(tokens);
}

function formatDurationMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2).replace(/\.?0+$/, "")}s`;
  return `${Math.round(ms)}ms`;
}

function safeStringify(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

function StopSquareIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="10" height="10" />
    </svg>
  );
}

/* ========================================================================== */
/* ChatComposer                                                               */
/* ========================================================================== */

export interface ChatAttachment {
  id: string;
  name: string;
  size?: string | number;
}

export interface ChatModelOption {
  id: string;
  label: string;
}

export interface ChatComposerSendMeta {
  model?: string;
  attachments: ChatAttachment[];
}

export interface ChatComposerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSend: (text: string, meta: ChatComposerSendMeta) => void;
  onStop?: () => void;
  streaming?: boolean;
  models?: Array<ChatModelOption | string>;
  selectedModel?: string;
  defaultModel?: string;
  onModelChange?: (modelId: string) => void;
  attachments?: ChatAttachment[];
  onAttach?: (files: File[]) => void;
  onRemoveAttachment?: (id: string) => void;
  quickPrompts?: string[];
  placeholder?: string;
  disabled?: boolean;
  maxRows?: number;
  sendLabel?: string;
  stopLabel?: string;
  attachLabel?: string;
  modelLabel?: string;
  hintText?: string;
}

function normalizeModel(option: ChatModelOption | string): ChatModelOption {
  return typeof option === "string" ? { id: option, label: option } : option;
}

export function ChatComposer({
  value: controlledValue,
  defaultValue = "",
  onChange,
  onSend,
  onStop,
  streaming = false,
  models,
  selectedModel: controlledModel,
  defaultModel,
  onModelChange,
  attachments: controlledAttachments,
  onAttach,
  onRemoveAttachment,
  quickPrompts,
  placeholder = "Ask the pixel agent...",
  disabled = false,
  maxRows = 6,
  sendLabel = "Send",
  stopLabel = "Stop",
  attachLabel = "Attach file",
  modelLabel = "Model",
  hintText = "Enter to send · Shift+Enter for newline",
  className,
  ...rest
}: ChatComposerProps) {
  const { playSound } = usePixelSound();
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const normalizedModels = React.useMemo(
    () => (models ?? []).map(normalizeModel),
    [models],
  );

  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [internalModel, setInternalModel] = React.useState<string>(
    defaultModel ?? normalizedModels[0]?.id ?? "",
  );
  const [internalAttachments, setInternalAttachments] = React.useState<ChatAttachment[]>(
    [],
  );

  const textValue = controlledValue !== undefined ? controlledValue : internalValue;
  const activeModel =
    controlledModel !== undefined
      ? controlledModel
      : internalModel || normalizedModels[0]?.id || "";
  const activeAttachments =
    controlledAttachments !== undefined ? controlledAttachments : internalAttachments;

  const setText = React.useCallback(
    (next: string) => {
      if (controlledValue === undefined) setInternalValue(next);
      onChange?.(next);
    },
    [controlledValue, onChange],
  );

  // Auto-grow textarea height
  React.useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const lineHeight = 20;
    const maxHeight = Math.max(1, maxRows) * lineHeight + 16;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [textValue, maxRows]);

  const canSend =
    !disabled &&
    !streaming &&
    (textValue.trim().length > 0 || activeAttachments.length > 0);

  const handleSend = React.useCallback(() => {
    if (!canSend) return;
    const trimmed = textValue.trim();
    playSound("confirm");
    onSend(trimmed, {
      model: activeModel || undefined,
      attachments: activeAttachments,
    });
    if (controlledValue === undefined) setInternalValue("");
    if (controlledAttachments === undefined) setInternalAttachments([]);
    textareaRef.current?.focus();
  }, [
    activeAttachments,
    activeModel,
    canSend,
    controlledAttachments,
    controlledValue,
    onSend,
    playSound,
    textValue,
  ]);

  const handleStop = React.useCallback(() => {
    playSound("error");
    onStop?.();
  }, [onStop, playSound]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (streaming) return;
      handleSend();
    }
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    playSound("toggle");
    if (controlledModel === undefined) setInternalModel(next);
    onModelChange?.(next);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    playSound("blip");
    if (controlledAttachments === undefined) {
      setInternalAttachments((prev) => [
        ...prev,
        ...files.map((f, idx) => ({
          id: `${f.name}-${Date.now()}-${idx}`,
          name: f.name,
          size: `${Math.max(1, Math.round(f.size / 1024))}KB`,
        })),
      ]);
    }
    onAttach?.(files);
    e.target.value = "";
  };

  const handleRemove = (id: string) => {
    playSound("close");
    if (controlledAttachments === undefined) {
      setInternalAttachments((prev) => prev.filter((item) => item.id !== id));
    }
    onRemoveAttachment?.(id);
  };

  const handleQuickPrompt = (prompt: string) => {
    playSound("blip");
    setText(prompt);
    textareaRef.current?.focus();
  };

  return (
    <div
      data-slot="chat-composer"
      className={cn("nb-frame p-3 space-y-2.5 min-w-0", className)}
      {...rest}
    >
      {/* Quick Prompts */}
      {quickPrompts && quickPrompts.length > 0 ? (
        <div
          data-slot="chat-quick-prompts"
          className="flex flex-wrap gap-1.5"
        >
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={disabled}
              onClick={() => handleQuickPrompt(prompt)}
              className="nb-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]"
            >
              <SparklesIcon size={11} className="shrink-0" />
              <span className="truncate max-w-[220px]">{prompt}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Attachments */}
      {activeAttachments.length > 0 ? (
        <div
          data-slot="chat-attachments"
          className="flex flex-wrap gap-1.5"
        >
          {activeAttachments.map((file) => (
            <span
              key={file.id}
              className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-mono border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] max-w-full"
            >
              <FileTextIcon size={12} className="shrink-0 text-[var(--nb-accent)]" />
              <span className="truncate max-w-[160px]">{file.name}</span>
              {file.size !== undefined ? (
                <span className="text-[var(--nb-muted)] text-[10px] shrink-0">
                  {file.size}
                </span>
              ) : null}
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => handleRemove(file.id)}
                className="nb-btn inline-flex items-center justify-center w-4 h-4 p-0 border-0 bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-danger)]"
              >
                <CloseIcon size={10} />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {/* Input Area */}
      <div className="nb-inset p-2">
        <textarea
          ref={textareaRef}
          rows={1}
          value={textValue}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={placeholder}
          className="w-full resize-none border-0 bg-transparent text-base sm:text-sm leading-5 text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)] focus-visible:outline-none font-mono"
        />
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            tabIndex={-1}
            onChange={handleFilePick}
          />
          <button
            type="button"
            disabled={disabled}
            aria-label={attachLabel}
            title={attachLabel}
            onClick={() => fileInputRef.current?.click()}
            className="nb-btn inline-flex items-center justify-center w-8 h-8 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] shrink-0"
          >
            <LinkIcon size={14} />
          </button>

          {normalizedModels.length > 0 ? (
            <select
              aria-label={modelLabel}
              value={activeModel}
              disabled={disabled}
              onChange={handleModelChange}
              className="h-8 px-2 text-base sm:text-sm font-mono font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] rounded-none cursor-pointer max-w-[180px]"
            >
              {normalizedModels.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.label}
                </option>
              ))}
            </select>
          ) : null}

          <span className="hidden sm:inline text-[10px] font-mono text-[var(--nb-muted)] truncate">
            {hintText}
          </span>
        </div>

        {streaming ? (
          <button
            type="button"
            onClick={handleStop}
            data-testid="chat-stop-btn"
            className="nb-btn inline-flex items-center gap-1.5 h-8 px-3 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-danger)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
          >
            <StopSquareIcon size={12} />
            {stopLabel}
          </button>
        ) : (
          <button
            type="button"
            disabled={!canSend}
            onClick={handleSend}
            data-testid="chat-send-btn"
            className="nb-btn inline-flex items-center gap-1.5 h-8 px-3 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
          >
            <SendIcon size={12} />
            {sendLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* ToolCallCard                                                               */
/* ========================================================================== */

export type ToolCallStatus = "pending" | "running" | "success" | "error";

export interface ToolCallCardProps extends React.HTMLAttributes<HTMLDivElement> {
  toolName: string;
  status: ToolCallStatus;
  durationMs?: number;
  input?: unknown;
  output?: unknown;
  error?: string;
  summary?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const TOOL_STATUS_COLOR: Record<ToolCallStatus, string> = {
  pending: "var(--nb-muted)",
  running: "var(--nb-info)",
  success: "var(--nb-success)",
  error: "var(--nb-danger)",
};

const TOOL_STATUS_LABEL: Record<ToolCallStatus, string> = {
  pending: "PENDING",
  running: "RUNNING",
  success: "OK",
  error: "ERROR",
};

function PixelSpinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-grid grid-cols-2 gap-0.5 w-3.5 h-3.5 shrink-0 nb-blink-low"
    >
      <span className="bg-[var(--nb-info)]" />
      <span className="bg-[var(--nb-accent)]" />
      <span className="bg-[var(--nb-accent)]" />
      <span className="bg-[var(--nb-info)]" />
    </span>
  );
}

function ToolStatusIcon({ status }: { status: ToolCallStatus }) {
  switch (status) {
    case "running":
      return <PixelSpinner />;
    case "success":
      return <CheckCircleIcon size={14} className="shrink-0 text-[var(--nb-success)]" />;
    case "error":
      return <XCircleIcon size={14} className="shrink-0 text-[var(--nb-danger)]" />;
    case "pending":
    default:
      return <ClockIcon size={14} className="shrink-0 text-[var(--nb-muted)]" />;
  }
}

export function ToolCallCard({
  toolName,
  status,
  durationMs,
  input,
  output,
  error,
  summary,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  className,
  ...rest
}: ToolCallCardProps) {
  const { playSound } = usePixelSound();
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const isOpen = controlledOpen ?? internalOpen;

  const hasBody =
    input !== undefined || output !== undefined || error !== undefined;

  const toggle = () => {
    playSound("toggle");
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div
      data-slot="tool-call-card"
      data-status={status}
      className={cn("nb-surface min-w-0", className)}
      style={{
        borderLeftWidth: "4px",
        borderLeftColor: TOOL_STATUS_COLOR[status],
      }}
      {...rest}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-transparent border-0 text-left text-xs text-[var(--nb-fg)] cursor-pointer hover:bg-[var(--nb-surface-alt)] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <ToolStatusIcon status={status} />
          <TerminalIcon size={13} className="shrink-0 text-[var(--nb-muted)]" />
          <code className="font-mono font-bold truncate">{toolName}</code>
          {summary ? (
            <span className="hidden sm:inline text-[var(--nb-muted)] truncate">
              {summary}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {durationMs !== undefined ? (
            <span className="font-mono text-[10px] text-[var(--nb-muted)] tabular-nums">
              {formatDurationMs(durationMs)}
            </span>
          ) : null}
          <span
            style={{ color: TOOL_STATUS_COLOR[status] }}
            className="px-1.5 py-0.5 text-[10px] font-bold font-mono leading-none border border-[var(--nb-border)] bg-[var(--nb-surface-alt)]"
          >
            {TOOL_STATUS_LABEL[status]}
          </span>
          {isOpen ? (
            <ChevronDownIcon size={13} className="shrink-0 text-[var(--nb-muted)]" />
          ) : (
            <ChevronRightIcon size={13} className="shrink-0 text-[var(--nb-muted)]" />
          )}
        </div>
      </button>

      {isOpen ? (
        <div
          data-slot="tool-call-body"
          className="border-t-2 border-[var(--nb-border)] p-3 space-y-2.5 bg-[var(--nb-bg)]"
        >
          {input !== undefined ? (
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                Input
              </div>
              <pre className="nb-inset m-0 p-2 text-[11px] font-mono overflow-x-auto max-h-52 leading-relaxed">
                {safeStringify(input)}
              </pre>
            </div>
          ) : null}

          {output !== undefined ? (
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                Output
              </div>
              <pre className="nb-inset m-0 p-2 text-[11px] font-mono overflow-x-auto max-h-52 leading-relaxed">
                {safeStringify(output)}
              </pre>
            </div>
          ) : null}

          {error ? (
            <div className="p-2 border-2 border-[var(--nb-danger)] bg-[var(--nb-surface)] text-[11px] font-mono text-[var(--nb-danger)]">
              {error}
            </div>
          ) : null}

          {!hasBody ? (
            <div className="text-[11px] font-mono text-[var(--nb-muted)]">
              No payload recorded.
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ========================================================================== */
/* ApprovalPrompt                                                             */
/* ========================================================================== */

export type ApprovalRisk = "low" | "medium" | "high";
export type ApprovalStatus = "pending" | "approved" | "denied";

export interface ApprovalPromptRiskLabels {
  low?: string;
  medium?: string;
  high?: string;
}

export interface ApprovalPromptProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  command?: string;
  risk?: ApprovalRisk;
  status?: ApprovalStatus;
  defaultStatus?: ApprovalStatus;
  onApprove?: () => void;
  onDeny?: () => void;
  approveLabel?: string;
  denyLabel?: string;
  approvedLabel?: string;
  deniedLabel?: string;
  riskLabels?: ApprovalPromptRiskLabels;
}

const RISK_COLOR: Record<ApprovalRisk, string> = {
  low: "var(--nb-info)",
  medium: "var(--nb-warning)",
  high: "var(--nb-danger)",
};

const DEFAULT_RISK_LABELS: Required<ApprovalPromptRiskLabels> = {
  low: "LOW RISK",
  medium: "MEDIUM RISK",
  high: "HIGH RISK",
};

export function ApprovalPrompt({
  title,
  description,
  command,
  risk = "medium",
  status: controlledStatus,
  defaultStatus = "pending",
  onApprove,
  onDeny,
  approveLabel = "Approve",
  denyLabel = "Deny",
  approvedLabel = "Approved",
  deniedLabel = "Denied",
  riskLabels,
  className,
  ...rest
}: ApprovalPromptProps) {
  const { playSound } = usePixelSound();
  const [internalStatus, setInternalStatus] = React.useState<ApprovalStatus>(defaultStatus);
  const currentStatus = controlledStatus ?? internalStatus;
  const mergedRiskLabels = { ...DEFAULT_RISK_LABELS, ...riskLabels };

  const handleApprove = () => {
    playSound("confirm");
    if (controlledStatus === undefined) setInternalStatus("approved");
    onApprove?.();
  };

  const handleDeny = () => {
    playSound("error");
    if (controlledStatus === undefined) setInternalStatus("denied");
    onDeny?.();
  };

  return (
    <div
      data-slot="approval-prompt"
      data-status={currentStatus}
      data-risk={risk}
      role="region"
      aria-label={title}
      className={cn("nb-frame overflow-hidden min-w-0", className)}
      {...rest}
    >
      {/* Header Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]"
        style={{
          borderTopWidth: "3px",
          borderTopColor: RISK_COLOR[risk],
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {risk === "high" ? (
            <WarningIcon size={15} className="shrink-0 text-[var(--nb-danger)]" />
          ) : (
            <ShieldIcon
              size={15}
              className="shrink-0"
              style={{ color: RISK_COLOR[risk] }}
            />
          )}
          <span className="text-xs sm:text-sm font-bold nb-font-display truncate">
            {title}
          </span>
        </div>

        <span
          style={{ color: RISK_COLOR[risk] }}
          className="px-1.5 py-0.5 text-[10px] font-bold font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] shrink-0"
        >
          {mergedRiskLabels[risk]}
        </span>
      </div>

      {/* Body */}
      <div className="p-3 sm:p-4 space-y-3">
        {description ? (
          <p className="m-0 text-xs text-[var(--nb-fg)] leading-relaxed">
            {description}
          </p>
        ) : null}

        {command ? (
          <pre className="nb-inset m-0 px-3 py-2 text-xs font-mono overflow-x-auto text-[var(--nb-fg)]">
            <code>$ {command}</code>
          </pre>
        ) : null}

        {/* Actions / Resolved Status */}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {currentStatus === "pending" ? (
            <>
              <button
                type="button"
                onClick={handleDeny}
                className="nb-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
              >
                <XCircleIcon size={13} />
                {denyLabel}
              </button>
              <button
                type="button"
                onClick={handleApprove}
                className="nb-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
              >
                <CheckCircleIcon size={13} />
                {approveLabel}
              </button>
            </>
          ) : (
            <div
              data-slot="approval-status"
              style={{
                color:
                  currentStatus === "approved"
                    ? "var(--nb-success)"
                    : "var(--nb-danger)",
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]"
            >
              {currentStatus === "approved" ? (
                <CheckCircleIcon size={14} />
              ) : (
                <XCircleIcon size={14} />
              )}
              {currentStatus === "approved" ? approvedLabel : deniedLabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* ContextWindow                                                              */
/* ========================================================================== */

export type ContextSegmentTone = "accent" | "info" | "success" | "warning";

export interface ContextSegment {
  label: string;
  tokens: number;
  tone?: ContextSegmentTone;
  color?: ContextSegmentTone;
}

export interface ContextWindowProps extends React.HTMLAttributes<HTMLDivElement> {
  usedTokens: number;
  maxTokens: number;
  segments?: ContextSegment[];
  title?: string;
  onCompact?: () => void;
  compactLabel?: string;
  compacting?: boolean;
  warningThreshold?: number;
  cellCount?: number;
  warningLabel?: string;
}

const SEGMENT_TONE_VAR: Record<ContextSegmentTone, string> = {
  accent: "var(--nb-accent)",
  info: "var(--nb-info)",
  success: "var(--nb-success)",
  warning: "var(--nb-warning)",
};

export function ContextWindow({
  usedTokens,
  maxTokens,
  segments,
  title = "Context Window",
  onCompact,
  compactLabel = "Compact",
  compacting = false,
  warningThreshold = 80,
  cellCount = 24,
  warningLabel = "Near limit",
  className,
  ...rest
}: ContextWindowProps) {
  const { playSound } = usePixelSound();
  const safeMax = Math.max(1, maxTokens);
  const safeUsed = Math.max(0, usedTokens);
  const rawPercent = (safeUsed / safeMax) * 100;
  const usedPercent = Math.min(100, Math.round(rawPercent));
  const isWarning = rawPercent > warningThreshold;

  const totalCells = Math.max(8, cellCount);
  const cellTones = React.useMemo(() => {
    const out: Array<string | null> = [];
    if (segments && segments.length > 0) {
      for (const seg of segments) {
        const tone = seg.tone ?? seg.color ?? "accent";
        const count =
          seg.tokens > 0
            ? Math.max(1, Math.round((seg.tokens / safeMax) * totalCells))
            : 0;
        for (let i = 0; i < count && out.length < totalCells; i++) {
          out.push(SEGMENT_TONE_VAR[tone]);
        }
      }
      // Match total filled cells if segments were fewer than usedTokens
      const targetFilled = Math.min(
        totalCells,
        Math.round((safeUsed / safeMax) * totalCells),
      );
      while (out.length < targetFilled) {
        out.push(isWarning ? "var(--nb-warning)" : "var(--nb-accent)");
      }
    } else {
      const filled = Math.min(
        totalCells,
        Math.round((safeUsed / safeMax) * totalCells),
      );
      const fillColor = isWarning ? "var(--nb-danger)" : "var(--nb-accent)";
      for (let i = 0; i < filled; i++) out.push(fillColor);
    }

    while (out.length < totalCells) {
      out.push(null);
    }
    return out;
  }, [isWarning, safeMax, safeUsed, segments, totalCells]);

  const handleCompact = () => {
    playSound("confirm");
    onCompact?.();
  };

  return (
    <div
      data-slot="context-window"
      data-warning={isWarning ? "true" : "false"}
      className={cn("nb-frame p-3 sm:p-4 space-y-3 min-w-0", className)}
      {...rest}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <LayersIcon size={15} className="shrink-0 text-[var(--nb-accent)]" />
          <span className="text-xs sm:text-sm font-bold nb-font-display truncate">
            {title}
          </span>
          {isWarning ? (
            <span
              data-slot="context-warning"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold font-mono border border-[var(--nb-danger)] text-[var(--nb-danger)] bg-[var(--nb-surface-alt)] nb-blink-low shrink-0"
            >
              <BoltIcon size={10} />
              {warningLabel}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono tabular-nums">
            <strong>{formatTokenCount(safeUsed)}</strong>
            <span className="text-[var(--nb-muted)]">
              {" "}
              / {formatTokenCount(safeMax)}
            </span>
          </span>
          <span
            className={cn(
              "px-1.5 py-0.5 text-[10px] font-bold font-mono border border-[var(--nb-border)] tabular-nums",
              isWarning
                ? "bg-[var(--nb-danger)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
            )}
          >
            {usedPercent}%
          </span>
        </div>
      </div>

      {/* Segmented Pixel Cells */}
      <div
        role="progressbar"
        aria-label={title}
        aria-valuenow={usedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="nb-inset p-1.5 flex gap-1 w-full"
      >
        {cellTones.map((color, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              backgroundColor: color ?? "var(--nb-surface-alt)",
            }}
            className="flex-1 h-4 min-w-[4px] border border-[var(--nb-border)]"
          />
        ))}
      </div>

      {/* Legend + Compact Action */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {segments && segments.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono min-w-0">
            {segments.map((seg) => {
              const tone = seg.tone ?? seg.color ?? "accent";
              return (
                <span key={seg.label} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: SEGMENT_TONE_VAR[tone] }}
                    className="inline-block w-2.5 h-2.5 border border-[var(--nb-border)] shrink-0"
                  />
                  <span className="text-[var(--nb-muted)]">{seg.label}</span>
                  <strong className="tabular-nums">
                    {formatTokenCount(seg.tokens)}
                  </strong>
                </span>
              );
            })}
          </div>
        ) : (
          <span />
        )}

        {onCompact ? (
          <button
            type="button"
            disabled={compacting}
            onClick={handleCompact}
            data-testid="context-compact-btn"
            className="nb-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)] shrink-0"
          >
            <RefreshIcon size={12} />
            {compactLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
