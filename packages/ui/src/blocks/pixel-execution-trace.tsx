/**
 * @registry
 * name="pixel-execution-trace"
 * type="block"
 * title="Pixel Execution Trace"
 * description="Inspect every step, timing, status, and expandable payload of an agent or build task."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  WarningIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Localization                                                               */
/* ========================================================================== */

type TraceLocale = "en" | "vi";

const TRACE_COPY: Record<
  TraceLocale,
  {
    expandAll: string;
    collapseAll: string;
    copyPayload: string;
    copied: string;
    detail: string;
    input: string;
    output: string;
    error: string;
    noPayload: string;
    statuses: Record<ExecutionStepStatus, string>;
  }
> = {
  en: {
    expandAll: "Expand all",
    collapseAll: "Collapse all",
    copyPayload: "Copy payload",
    copied: "Copied",
    detail: "Detail",
    input: "Input",
    output: "Output",
    error: "Error",
    noPayload: "No payload recorded for this step.",
    statuses: {
      queued: "QUEUED",
      running: "RUNNING",
      success: "DONE",
      warning: "WARN",
      error: "ERROR",
    },
  },
  vi: {
    expandAll: "Mở tất cả",
    collapseAll: "Thu gọn",
    copyPayload: "Sao chép",
    copied: "Đã chép",
    detail: "Chi tiết",
    input: "Đầu vào",
    output: "Đầu ra",
    error: "Lỗi",
    noPayload: "Không có dữ liệu chi tiết cho bước này.",
    statuses: {
      queued: "CHỜ",
      running: "ĐANG CHẠY",
      success: "XONG",
      warning: "CẢNH BÁO",
      error: "LỖI",
    },
  },
};

/* ========================================================================== */
/* Types                                                                      */
/* ========================================================================== */

export type ExecutionStepStatus =
  | "queued"
  | "running"
  | "success"
  | "warning"
  | "error";

export interface ExecutionTraceStep {
  id: string;
  title: string;
  status: ExecutionStepStatus;
  durationMs?: number;
  summary?: string;
  detail?: string;
  input?: unknown;
  output?: unknown;
  error?: string;
  timestamp?: string;
}

export interface ExecutionTraceProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  steps: ExecutionTraceStep[];
  totalDurationMs?: number;
  status?: ExecutionStepStatus;
  defaultExpandedIds?: string[];
  defaultExpandAll?: boolean;
  onStepToggle?: (stepId: string, expanded: boolean) => void;
  onCopyPayload?: (stepId: string, payload: string) => void;
  locale?: TraceLocale;
}

/* ========================================================================== */
/* Helpers                                                                    */
/* ========================================================================== */

function formatTraceDuration(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2).replace(/\.?0+$/, "")}s`;
  }
  return `${Math.round(ms)}ms`;
}

function serializePayload(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

function deriveOverallStatus(steps: ExecutionTraceStep[]): ExecutionStepStatus {
  if (steps.some((s) => s.status === "error")) return "error";
  if (steps.some((s) => s.status === "running")) return "running";
  if (steps.some((s) => s.status === "warning")) return "warning";
  if (steps.length > 0 && steps.every((s) => s.status === "success")) return "success";
  return "queued";
}

function buildCopyText(step: ExecutionTraceStep): string {
  const sections: string[] = [];
  if (step.detail) sections.push(step.detail);
  if (step.input !== undefined) sections.push(`INPUT:\n${serializePayload(step.input)}`);
  if (step.output !== undefined) sections.push(`OUTPUT:\n${serializePayload(step.output)}`);
  if (step.error) sections.push(`ERROR:\n${step.error}`);
  return sections.join("\n\n");
}

const STEP_STATUS_COLOR: Record<ExecutionStepStatus, string> = {
  queued: "var(--nb-muted)",
  running: "var(--nb-info)",
  success: "var(--nb-success)",
  warning: "var(--nb-warning)",
  error: "var(--nb-danger)",
};

function StepStatusNode({ status }: { status: ExecutionStepStatus }) {
  const color = STEP_STATUS_COLOR[status];
  return (
    <span
      data-slot="trace-step-node"
      data-status={status}
      style={{ borderColor: color }}
      className={cn(
        "relative z-10 inline-flex items-center justify-center w-6 h-6 shrink-0 border-2 bg-[var(--nb-surface)] shadow-[1px_1px_0_0_var(--nb-shadow-color)]",
      )}
    >
      {status === "running" ? (
        <span
          aria-hidden="true"
          style={{ backgroundColor: color }}
          className="w-2.5 h-2.5 nb-blink-low"
        />
      ) : status === "success" ? (
        <CheckIcon size={12} style={{ color }} />
      ) : status === "error" ? (
        <CloseIcon size={12} style={{ color }} />
      ) : status === "warning" ? (
        <WarningIcon size={12} style={{ color }} />
      ) : (
        <span
          aria-hidden="true"
          style={{ backgroundColor: color }}
          className="w-2 h-2 opacity-60"
        />
      )}
    </span>
  );
}

/* ========================================================================== */
/* Component                                                                  */
/* ========================================================================== */

export function ExecutionTrace({
  title,
  steps,
  totalDurationMs,
  status: explicitStatus,
  defaultExpandedIds = [],
  defaultExpandAll = false,
  onStepToggle,
  onCopyPayload,
  locale = "en",
  className,
  ...rest
}: ExecutionTraceProps) {
  const { playSound } = usePixelSound();
  const copy = TRACE_COPY[locale];

  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(() =>
    defaultExpandAll
      ? new Set(steps.map((s) => s.id))
      : new Set(defaultExpandedIds),
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const overallStatus = explicitStatus ?? deriveOverallStatus(steps);
  const completedCount = steps.filter(
    (s) => s.status === "success" || s.status === "warning" || s.status === "error",
  ).length;
  const elapsedMs =
    totalDurationMs ??
    steps.reduce((sum, step) => sum + (step.durationMs ?? 0), 0);

  const allExpanded =
    steps.length > 0 && steps.every((step) => expandedIds.has(step.id));

  const toggleAll = () => {
    playSound("toggle");
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(steps.map((s) => s.id)));
    }
  };

  const toggleStep = (stepId: string) => {
    playSound("click");
    setExpandedIds((prev) => {
      const next = new Set(prev);
      const willExpand = !next.has(stepId);
      if (willExpand) next.add(stepId);
      else next.delete(stepId);
      onStepToggle?.(stepId, willExpand);
      return next;
    });
  };

  const handleCopy = (step: ExecutionTraceStep) => {
    const payload = buildCopyText(step);
    if (!payload) return;
    playSound("confirm");

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard.writeText(payload).catch(() => {});
    }

    onCopyPayload?.(step.id, payload);
    setCopiedId(step.id);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div
      data-slot="execution-trace"
      data-status={overallStatus}
      className={cn("nb-frame overflow-hidden min-w-0", className)}
      {...rest}
    >
      {/* Header Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            style={{ backgroundColor: STEP_STATUS_COLOR[overallStatus] }}
            className={cn(
              "w-2.5 h-2.5 shrink-0 border border-[var(--nb-border)]",
              overallStatus === "running" && "nb-blink-low",
            )}
          />
          <span className="text-xs sm:text-sm font-bold nb-font-display text-[var(--nb-fg)] truncate max-w-full">
            {title}
          </span>
          <span
            data-slot="trace-step-counter"
            className="px-1.5 py-0.5 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] tabular-nums shrink-0"
          >
            {completedCount}/{steps.length}
          </span>
          <span
            data-slot="trace-total-duration"
            className="text-[10px] font-mono text-[var(--nb-muted)] tabular-nums shrink-0"
          >
            {formatTraceDuration(elapsedMs)}
          </span>
          <span
            style={{ color: STEP_STATUS_COLOR[overallStatus] }}
            className="px-1.5 py-0.5 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] shrink-0"
          >
            {copy.statuses[overallStatus]}
          </span>
        </div>

        <button
          type="button"
          data-slot="trace-toggle-all"
          onClick={toggleAll}
          className="nb-btn inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold font-mono border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] shrink-0"
        >
          {allExpanded ? (
            <ChevronDownIcon size={11} />
          ) : (
            <ChevronRightIcon size={11} />
          )}
          {allExpanded ? copy.collapseAll : copy.expandAll}
        </button>
      </div>

      {/* Stepped Connector Spine & Step List */}
      <div className="p-3 bg-[var(--nb-surface)]">
        <ol className="list-none m-0 p-0 space-y-0">
          {steps.map((step, index) => {
            const isExpanded = expandedIds.has(step.id);
            const isLast = index === steps.length - 1;
            const payloadText = buildCopyText(step);
            const hasPayload = payloadText.length > 0;

            return (
              <li
                key={step.id}
                data-slot="trace-step"
                data-status={step.status}
                className="relative flex items-stretch gap-2.5 min-w-0"
              >
                {/* Connector spine column */}
                <div className="flex flex-col items-center shrink-0 w-6">
                  <StepStatusNode status={step.status} />
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="flex-1 w-[2px] min-h-[14px] my-0.5 bg-[var(--nb-border)] opacity-65"
                    />
                  ) : null}
                </div>

                {/* Step content column */}
                <div
                  className={cn(
                    "flex-1 min-w-0",
                    !isLast && "pb-2.5",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleStep(step.id)}
                    className={cn(
                      "nb-btn w-full flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-2.5 py-1.5 text-left border-2 border-[var(--nb-border)] bg-[var(--nb-bg)] hover:bg-[var(--nb-surface-alt)] min-w-0",
                      isExpanded && "bg-[var(--nb-surface-alt)]",
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="text-xs font-mono font-bold text-[var(--nb-fg)] truncate">
                        {step.title}
                      </span>
                      {step.summary ? (
                        <span className="hidden sm:inline text-[11px] font-mono text-[var(--nb-muted)] truncate">
                          {step.summary}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {step.durationMs !== undefined ? (
                        <span className="text-[10px] font-mono text-[var(--nb-muted)] tabular-nums">
                          {formatTraceDuration(step.durationMs)}
                        </span>
                      ) : null}
                      <span
                        style={{ color: STEP_STATUS_COLOR[step.status] }}
                        className="text-[9px] font-mono font-bold"
                      >
                        {copy.statuses[step.status]}
                      </span>
                      {isExpanded ? (
                        <ChevronDownIcon
                          size={12}
                          className="shrink-0 text-[var(--nb-muted)]"
                        />
                      ) : (
                        <ChevronRightIcon
                          size={12}
                          className="shrink-0 text-[var(--nb-muted)]"
                        />
                      )}
                    </div>
                  </button>

                  {isExpanded ? (
                    <div
                      data-slot="trace-step-body"
                      className="mt-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-bg)] p-2.5 space-y-2 min-w-0"
                    >
                      {hasPayload ? (
                        <>
                          <div className="flex items-center justify-end">
                            <button
                              type="button"
                              data-slot="trace-copy-payload"
                              onClick={() => handleCopy(step)}
                              className="nb-btn inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                            >
                              {copiedId === step.id ? (
                                <CheckIcon size={10} />
                              ) : (
                                <CopyIcon size={10} />
                              )}
                              {copiedId === step.id
                                ? copy.copied
                                : copy.copyPayload}
                            </button>
                          </div>

                          {step.detail ? (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold font-mono uppercase text-[var(--nb-muted)]">
                                {copy.detail}
                              </div>
                              <p className="m-0 text-[11px] font-mono text-[var(--nb-fg)] leading-relaxed break-words">
                                {step.detail}
                              </p>
                            </div>
                          ) : null}

                          {step.input !== undefined ? (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold font-mono uppercase text-[var(--nb-muted)]">
                                {copy.input}
                              </div>
                              <pre className="nb-inset m-0 p-2 text-[11px] font-mono overflow-x-auto max-h-48 leading-relaxed">
                                {serializePayload(step.input)}
                              </pre>
                            </div>
                          ) : null}

                          {step.output !== undefined ? (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold font-mono uppercase text-[var(--nb-muted)]">
                                {copy.output}
                              </div>
                              <pre className="nb-inset m-0 p-2 text-[11px] font-mono overflow-x-auto max-h-48 leading-relaxed">
                                {serializePayload(step.output)}
                              </pre>
                            </div>
                          ) : null}

                          {step.error ? (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold font-mono uppercase text-[var(--nb-danger)]">
                                {copy.error}
                              </div>
                              <pre className="m-0 p-2 border-2 border-[var(--nb-danger)] bg-[var(--nb-surface)] text-[11px] font-mono text-[var(--nb-danger)] overflow-x-auto">
                                {step.error}
                              </pre>
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <div className="text-[11px] font-mono text-[var(--nb-muted)]">
                          {copy.noPayload}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
