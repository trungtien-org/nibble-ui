/**
 * @registry
 * name="data-flow"
 * type="block"
 * title="Data Flow"
 * description="Interactive pixel data pipeline diagram with animated pixel packets, Run/Step/Simulate Error/Reset controls, and JSON payload inspector."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  BoltIcon,
  CheckIcon,
  PlayIcon,
  TerminalIcon,
  WarningIcon,
} from "../icons";

export type DataFlowNodeStatus = "idle" | "running" | "success" | "error";

export interface DataFlowNode {
  id: string;
  label: string;
  role?: string;
  status?: DataFlowNodeStatus;
  latencyMs?: number;
  inputPayload?: unknown;
  outputPayload?: unknown;
  description?: string;
  icon?: React.ReactNode;
}

export interface DataFlowRunResult {
  status: "success" | "error";
  failedNodeId?: string;
  nodes: Array<DataFlowNode & { runtimeStatus: DataFlowNodeStatus }>;
}

export interface DataFlowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  nodes: DataFlowNode[];
  title?: string;
  autoRun?: boolean;
  stepDelayMs?: number;
  onRunComplete?: (result: DataFlowRunResult) => void;
  onNodeSelect?: (node: DataFlowNode) => void;
  interactive?: boolean;
  className?: string;
}

function StepIcon() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="2" height="10" />
      <rect x="5" y="5" width="2" height="6" />
      <rect x="7" y="7" width="2" height="2" />
      <rect x="11" y="3" width="2" height="10" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="8" height="2" />
      <rect x="2" y="5" width="2" height="6" />
      <rect x="4" y="11" width="8" height="2" />
      <rect x="12" y="7" width="2" height="4" />
      <rect x="10" y="2" width="2" height="4" />
      <rect x="12" y="4" width="2" height="2" />
    </svg>
  );
}

function formatPayload(payload: unknown): string {
  if (payload === undefined) return "null";
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(payload);
  }
}

function getStatusColor(status: DataFlowNodeStatus): string {
  switch (status) {
    case "success":
      return "var(--nb-success)";
    case "error":
      return "var(--nb-danger)";
    case "running":
      return "var(--nb-accent)";
    case "idle":
    default:
      return "var(--nb-muted)";
  }
}

function getStatusLabel(status: DataFlowNodeStatus): string {
  switch (status) {
    case "success":
      return "OK";
    case "error":
      return "ERROR";
    case "running":
      return "RUN";
    case "idle":
    default:
      return "IDLE";
  }
}

function buildInitialStatuses(nodes: DataFlowNode[]): Record<string, DataFlowNodeStatus> {
  const map: Record<string, DataFlowNodeStatus> = {};
  for (const node of nodes) {
    map[node.id] = node.status ?? "idle";
  }
  return map;
}

/**
 * Interactive pixel data pipeline visualizer with animated packets and JSON payload inspector.
 */
export function DataFlow({
  nodes,
  title = "DATA FLOW",
  autoRun = false,
  stepDelayMs = 450,
  onRunComplete,
  onNodeSelect,
  interactive = true,
  className,
  ...rest
}: DataFlowProps) {
  const { playSound } = usePixelSound();

  const [statuses, setStatuses] = React.useState<Record<string, DataFlowNodeStatus>>(
    () => buildInitialStatuses(nodes),
  );
  const [selectedId, setSelectedId] = React.useState<string | null>(
    () => nodes[0]?.id ?? null,
  );
  const [isRunning, setIsRunning] = React.useState(false);
  const [stepCursor, setStepCursor] = React.useState(0);
  const [pipelineState, setPipelineState] = React.useState<
    "idle" | "running" | "success" | "error"
  >("idle");
  const [failedNodeId, setFailedNodeId] = React.useState<string | null>(null);

  const timersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const onRunCompleteRef = React.useRef(onRunComplete);
  onRunCompleteRef.current = onRunComplete;
  const nodesRef = React.useRef(nodes);
  nodesRef.current = nodes;

  const nodesKey = nodes.map((n) => n.id).join("|");

  const clearTimers = React.useCallback(() => {
    for (const timer of timersRef.current) {
      clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  React.useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  React.useEffect(() => {
    clearTimers();
    setStatuses(buildInitialStatuses(nodesRef.current));
    setStepCursor(0);
    setIsRunning(false);
    setPipelineState("idle");
    setFailedNodeId(null);
    setSelectedId((prev) =>
      prev && nodesRef.current.some((n) => n.id === prev)
        ? prev
        : (nodesRef.current[0]?.id ?? null),
    );
  }, [nodesKey, clearTimers]);

  const buildResultSnapshot = (
    statusMap: Record<string, DataFlowNodeStatus>,
    outcome: "success" | "error",
    errorId?: string,
  ): DataFlowRunResult => ({
    status: outcome,
    failedNodeId: errorId,
    nodes: nodesRef.current.map((n) => ({
      ...n,
      runtimeStatus: statusMap[n.id] ?? "idle",
    })),
  });

  const handleReset = React.useCallback(() => {
    clearTimers();
    playSound("toggle");
    setStatuses(buildInitialStatuses(nodesRef.current));
    setIsRunning(false);
    setStepCursor(0);
    setPipelineState("idle");
    setFailedNodeId(null);
  }, [clearTimers, playSound]);

  const handleRunFlow = React.useCallback(() => {
    const list = nodesRef.current;
    if (list.length === 0) return;

    clearTimers();
    playSound("confirm");

    const idleMap: Record<string, DataFlowNodeStatus> = {};
    for (const n of list) idleMap[n.id] = "idle";
    idleMap[list[0].id] = "running";

    setStatuses(idleMap);
    setSelectedId(list[0].id);
    setFailedNodeId(null);
    setPipelineState("running");
    setIsRunning(true);
    setStepCursor(0);

    const delay = Math.max(40, stepDelayMs);
    const snapshot: Record<string, DataFlowNodeStatus> = { ...idleMap };

    list.forEach((node, idx) => {
      const timer = setTimeout(() => {
        snapshot[node.id] = "success";
        if (idx + 1 < list.length) {
          const nextNode = list[idx + 1];
          snapshot[nextNode.id] = "running";
          setStatuses({ ...snapshot });
          setSelectedId(nextNode.id);
          setStepCursor(idx + 1);
          playSound("blip");
        } else {
          setStatuses({ ...snapshot });
          setSelectedId(node.id);
          setStepCursor(list.length);
          setIsRunning(false);
          setPipelineState("success");
          playSound("success");
          onRunCompleteRef.current?.(buildResultSnapshot(snapshot, "success"));
        }
      }, delay * (idx + 1));

      timersRef.current.push(timer);
    });
  }, [clearTimers, playSound, stepDelayMs]);

  const handleStep = React.useCallback(() => {
    const list = nodesRef.current;
    if (list.length === 0 || isRunning) return;

    clearTimers();

    // If pipeline was errored, do nothing until Reset
    if (pipelineState === "error") return;

    // If finished, restart from step 0
    const startIdx = stepCursor >= list.length ? 0 : stepCursor;
    const nextMap: Record<string, DataFlowNodeStatus> =
      startIdx === 0
        ? Object.fromEntries(list.map((n) => [n.id, "idle" as DataFlowNodeStatus]))
        : { ...statuses };

    const target = list[startIdx];
    nextMap[target.id] = "success";

    const nextCursor = startIdx + 1;
    setStatuses(nextMap);
    setSelectedId(target.id);
    setFailedNodeId(null);
    setStepCursor(nextCursor);

    if (nextCursor >= list.length) {
      setPipelineState("success");
      playSound("success");
      onRunCompleteRef.current?.(buildResultSnapshot(nextMap, "success"));
    } else {
      setPipelineState("running");
      playSound("blip");
    }
  }, [clearTimers, isRunning, pipelineState, playSound, statuses, stepCursor]);

  const handleSimulateError = React.useCallback(() => {
    const list = nodesRef.current;
    if (list.length === 0) return;

    clearTimers();
    setIsRunning(false);

    const errIndex =
      list.length >= 3 ? Math.floor(list.length / 2) : Math.max(0, list.length - 1);
    const errNode = list[errIndex];

    const nextMap: Record<string, DataFlowNodeStatus> = {};
    list.forEach((n, idx) => {
      if (idx < errIndex) nextMap[n.id] = "success";
      else if (idx === errIndex) nextMap[n.id] = "error";
      else nextMap[n.id] = "idle";
    });

    setStatuses(nextMap);
    setSelectedId(errNode.id);
    setFailedNodeId(errNode.id);
    setStepCursor(errIndex);
    setPipelineState("error");
    playSound("error");

    onRunCompleteRef.current?.(
      buildResultSnapshot(nextMap, "error", errNode.id),
    );
  }, [clearTimers, playSound]);

  // Optional autoRun once on mount
  const autoRanRef = React.useRef(false);
  React.useEffect(() => {
    if (autoRun && !autoRanRef.current && nodes.length > 0) {
      autoRanRef.current = true;
      handleRunFlow();
    }
  }, [autoRun, handleRunFlow, nodes.length]);

  const selectedNode = React.useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? nodes[0] ?? null,
    [nodes, selectedId],
  );
  const selectedStatus: DataFlowNodeStatus = selectedNode
    ? (statuses[selectedNode.id] ?? selectedNode.status ?? "idle")
    : "idle";

  const handleSelectNode = (node: DataFlowNode) => {
    playSound("blip");
    setSelectedId(node.id);
    onNodeSelect?.(node);
  };

  return (
    <div
      className={cn("nb-frame flex flex-col overflow-hidden", className)}
      data-slot="data-flow"
      data-state={pipelineState}
      {...rest}
    >
      {/* Titlebar / Controls */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
        style={{
          backgroundColor: "var(--nb-surface-alt)",
          borderBottom: "var(--nb-border-width) solid var(--nb-border)",
        }}
      >
        <div className="flex items-center gap-2">
          <TerminalIcon size={14} style={{ color: "var(--nb-accent)" }} />
          <span
            className="nb-font-display text-sm font-bold tracking-wide uppercase"
            style={{ color: "var(--nb-fg)" }}
          >
            {title}
          </span>
          <span
            className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={{
              backgroundColor:
                pipelineState === "idle"
                  ? "var(--nb-surface)"
                  : getStatusColor(pipelineState),
              color:
                pipelineState === "idle" ? "var(--nb-muted)" : "#ffffff",
              border: "1px solid var(--nb-border)",
            }}
            data-slot="flow-status-badge"
          >
            {pipelineState}
          </span>
        </div>

        {interactive && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isRunning || nodes.length === 0}
              onClick={handleRunFlow}
              className="nb-interactive inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase"
              style={{
                backgroundColor: "var(--nb-accent)",
                color: "var(--nb-accent-fg)",
                border: "var(--nb-border-width) solid var(--nb-border)",
              }}
            >
              <PlayIcon size={12} />
              <span>Run Flow</span>
            </button>

            <button
              type="button"
              disabled={isRunning || pipelineState === "error" || nodes.length === 0}
              onClick={handleStep}
              className="nb-surface nb-interactive inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase"
              style={{ color: "var(--nb-fg)" }}
            >
              <StepIcon />
              <span>Step</span>
            </button>

            <button
              type="button"
              disabled={nodes.length === 0}
              onClick={handleSimulateError}
              className="nb-interactive inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase"
              style={{
                backgroundColor: "var(--nb-danger)",
                color: "#ffffff",
                border: "var(--nb-border-width) solid var(--nb-border)",
              }}
            >
              <WarningIcon size={12} />
              <span>Simulate Error</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="nb-surface nb-interactive inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase"
              style={{ color: "var(--nb-fg)" }}
            >
              <ResetIcon />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>

      {/* Pipeline canvas */}
      <div
        className="nb-pixel-grid-empty flex flex-col items-stretch justify-center gap-0 overflow-x-auto p-4 md:flex-row md:items-center"
        style={{ backgroundColor: "var(--nb-bg)" }}
      >
        {nodes.length === 0 ? (
          <div className="py-6 text-center text-xs" style={{ color: "var(--nb-muted)" }}>
            No pipeline nodes configured.
          </div>
        ) : (
          nodes.map((node, index) => {
            const status: DataFlowNodeStatus =
              statuses[node.id] ?? node.status ?? "idle";
            const isSelected = selectedNode?.id === node.id;
            const statusColor = getStatusColor(status);

            const nextNode = nodes[index + 1];
            const nextStatus: DataFlowNodeStatus | null = nextNode
              ? (statuses[nextNode.id] ?? nextNode.status ?? "idle")
              : null;
            const pipeActive =
              status === "success" &&
              (nextStatus === "running" ||
                nextStatus === "success" ||
                nextStatus === "error");
            const pipeError = nextStatus === "error";

            return (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  onClick={() => handleSelectNode(node)}
                  aria-pressed={isSelected}
                  data-node-id={node.id}
                  data-node-status={status}
                  className={cn(
                    "nb-surface nb-interactive relative flex min-w-[140px] flex-col gap-1.5 p-3 text-left md:w-[156px] md:shrink-0",
                  )}
                  style={{
                    borderColor: isSelected
                      ? "var(--nb-accent)"
                      : status === "error"
                        ? "var(--nb-danger)"
                        : status === "success"
                          ? "var(--nb-success)"
                          : "var(--nb-border)",
                    boxShadow: isSelected
                      ? "0 0 0 2px var(--nb-accent), var(--nb-shadow-offset) var(--nb-shadow-offset) 0 0 var(--nb-shadow-color)"
                      : status === "error"
                        ? "0 0 0 1px var(--nb-danger), var(--nb-shadow-offset) var(--nb-shadow-offset) 0 0 var(--nb-shadow-color)"
                        : "var(--nb-shadow-offset) var(--nb-shadow-offset) 0 0 var(--nb-shadow-color)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center"
                      style={{
                        backgroundColor: "var(--nb-surface-alt)",
                        border: "1px solid var(--nb-border)",
                        color: statusColor,
                      }}
                    >
                      {node.icon ? (
                        node.icon
                      ) : status === "success" ? (
                        <CheckIcon size={14} />
                      ) : status === "error" ? (
                        <WarningIcon size={14} />
                      ) : (
                        <BoltIcon size={14} />
                      )}
                    </span>

                    <span
                      className={cn(
                        "px-1 py-0.5 text-[9px] font-bold uppercase leading-none",
                        status === "running" && "nb-blink-low",
                      )}
                      style={{
                        backgroundColor:
                          status === "idle" ? "var(--nb-surface-alt)" : statusColor,
                        color: status === "idle" ? "var(--nb-muted)" : "#ffffff",
                        border: "1px solid var(--nb-border)",
                      }}
                    >
                      {getStatusLabel(status)}
                    </span>
                  </div>

                  <div
                    className="nb-font-display text-xs font-bold leading-tight"
                    style={{ color: "var(--nb-fg)" }}
                  >
                    {node.label}
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span style={{ color: "var(--nb-muted)" }}>
                      {node.role ?? "stage"}
                    </span>
                    {node.latencyMs !== undefined && (
                      <span
                        className="nb-font-mono tabular-nums"
                        style={{ color: statusColor }}
                      >
                        {node.latencyMs}ms
                      </span>
                    )}
                  </div>
                </button>

                {/* Pixel pipe connector */}
                {index < nodes.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="relative flex h-8 w-full shrink-0 items-center justify-center md:h-6 md:w-10"
                  >
                    {/* Vertical track (mobile) */}
                    <div
                      className="relative h-full w-1 overflow-hidden md:hidden"
                      style={{
                        backgroundColor: pipeError
                          ? "var(--nb-danger)"
                          : pipeActive
                            ? "var(--nb-success)"
                            : "color-mix(in srgb, var(--nb-border) 45%, transparent)",
                      }}
                    >
                      {(pipeActive || status === "running") && (
                        <span
                          className={cn(
                            "nb-flow-packet nb-flow-packet--vertical -left-[2px]",
                            pipeError && "nb-flow-packet--error",
                            pipeActive && !pipeError && "nb-flow-packet--success",
                          )}
                        />
                      )}
                    </div>

                    {/* Horizontal track (desktop) */}
                    <div
                      className="relative hidden h-1.5 w-full overflow-hidden md:block"
                      style={{
                        backgroundColor: pipeError
                          ? "var(--nb-danger)"
                          : pipeActive
                            ? "var(--nb-success)"
                            : "color-mix(in srgb, var(--nb-border) 45%, transparent)",
                      }}
                    >
                      {(pipeActive || status === "running") && (
                        <span
                          className={cn(
                            "nb-flow-packet -top-[1px]",
                            pipeError && "nb-flow-packet--error",
                            pipeActive && !pipeError && "nb-flow-packet--success",
                          )}
                        />
                      )}
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* JSON Payload Inspector */}
      {selectedNode && (
        <div
          className="flex flex-col gap-3 p-3"
          data-slot="payload-inspector"
          style={{
            backgroundColor: "var(--nb-surface)",
            borderTop: "var(--nb-border-width) solid var(--nb-border)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="nb-font-display font-bold uppercase"
                style={{ color: "var(--nb-fg)" }}
              >
                Inspector: {selectedNode.label}
              </span>
              {selectedNode.role && (
                <span
                  className="px-1.5 py-0.5 text-[10px]"
                  style={{
                    backgroundColor: "var(--nb-surface-alt)",
                    border: "1px solid var(--nb-border)",
                    color: "var(--nb-muted)",
                  }}
                >
                  {selectedNode.role}
                </span>
              )}
              <span
                className="px-1.5 py-0.5 text-[10px] font-bold uppercase"
                style={{
                  backgroundColor:
                    selectedStatus === "idle"
                      ? "var(--nb-surface-alt)"
                      : getStatusColor(selectedStatus),
                  color: selectedStatus === "idle" ? "var(--nb-muted)" : "#ffffff",
                  border: "1px solid var(--nb-border)",
                }}
              >
                {selectedStatus}
              </span>
            </div>

            {selectedNode.latencyMs !== undefined && (
              <span
                className="nb-font-mono text-[11px] tabular-nums"
                style={{ color: "var(--nb-muted)" }}
              >
                latency: <strong style={{ color: "var(--nb-fg)" }}>{selectedNode.latencyMs}ms</strong>
              </span>
            )}
          </div>

          {selectedNode.description && (
            <p className="text-[11px]" style={{ color: "var(--nb-muted)" }}>
              {selectedNode.description}
            </p>
          )}

          <div className="grid gap-2 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--nb-muted)" }}
              >
                Input Payload
              </span>
              <pre
                className="nb-inset nb-font-mono max-h-40 overflow-auto p-2 text-[11px] leading-snug"
                style={{ color: "var(--nb-fg)" }}
              >
                {formatPayload(selectedNode.inputPayload)}
              </pre>
            </div>

            <div className="flex flex-col gap-1">
              <span
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{
                  color:
                    selectedStatus === "error"
                      ? "var(--nb-danger)"
                      : "var(--nb-muted)",
                }}
              >
                Output Payload
              </span>
              <pre
                className="nb-inset nb-font-mono max-h-40 overflow-auto p-2 text-[11px] leading-snug"
                style={{
                  color:
                    selectedStatus === "error"
                      ? "var(--nb-danger)"
                      : "var(--nb-fg)",
                }}
              >
                {formatPayload(
                  selectedStatus === "error" && failedNodeId === selectedNode.id
                    ? {
                        error: "SIMULATED_NODE_FAILURE",
                        nodeId: selectedNode.id,
                        message: `Pipeline halted at "${selectedNode.label}".`,
                      }
                    : selectedNode.outputPayload,
                )}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
