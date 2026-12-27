/**
 * @registry
 * name="timeline"
 * type="block"
 * title="Stepper & Activity Feed"
 * description="Multi-era pixel workflow Stepper (horizontal/vertical) and filterable ActivityFeed timeline with semantic pixel markers."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  CheckIcon,
  InfoIcon,
  WarningIcon,
} from "../icons";

export type StepperStepStatus = "completed" | "active" | "upcoming" | "error";

export interface StepperStep {
  id: string;
  title: string;
  description?: string;
  status?: StepperStepStatus;
}

export interface StepperProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  steps: StepperStep[];
  activeStep?: number;
  defaultActiveStep?: number;
  onStepChange?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

function getStepColors(status: StepperStepStatus): {
  bg: string;
  fg: string;
  border: string;
  line: string;
} {
  switch (status) {
    case "completed":
      return {
        bg: "var(--nb-success)",
        fg: "#ffffff",
        border: "var(--nb-border)",
        line: "var(--nb-success)",
      };
    case "active":
      return {
        bg: "var(--nb-accent)",
        fg: "var(--nb-accent-fg)",
        border: "var(--nb-border)",
        line: "var(--nb-accent)",
      };
    case "error":
      return {
        bg: "var(--nb-danger)",
        fg: "#ffffff",
        border: "var(--nb-border)",
        line: "var(--nb-danger)",
      };
    case "upcoming":
    default:
      return {
        bg: "var(--nb-surface-alt)",
        fg: "var(--nb-muted)",
        border: "var(--nb-border)",
        line: "color-mix(in srgb, var(--nb-border) 35%, transparent)",
      };
  }
}

/**
 * Interactive pixel stepper supporting horizontal and vertical layouts.
 */
export function Stepper({
  steps,
  activeStep: controlledActiveStep,
  defaultActiveStep = 0,
  onStepChange,
  orientation = "horizontal",
  className,
  ...rest
}: StepperProps) {
  const { playSound } = usePixelSound();
  const [internalActive, setInternalActive] = React.useState(defaultActiveStep);
  const currentStep = controlledActiveStep ?? internalActive;

  const isVertical = orientation === "vertical";

  const handleSelect = (index: number) => {
    playSound("blip");
    if (controlledActiveStep === undefined) {
      setInternalActive(index);
    }
    onStepChange?.(index);
  };

  return (
    <div
      data-slot="stepper"
      data-orientation={orientation}
      className={cn(
        "nb-frame p-3",
        isVertical ? "flex flex-col gap-0" : "flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-0",
        className,
      )}
      {...rest}
    >
      {steps.map((step, index) => {
        const derivedStatus: StepperStepStatus =
          index < currentStep
            ? "completed"
            : index === currentStep
              ? "active"
              : "upcoming";
        const status: StepperStepStatus = step.status ?? derivedStatus;
        const colors = getStepColors(status);
        const isLast = index === steps.length - 1;
        const isCurrent = index === currentStep;

        return (
          <div
            key={step.id}
            data-step-status={status}
            className={cn(
              "flex",
              isVertical
                ? "flex-row items-stretch gap-3"
                : "flex-1 flex-row items-center gap-2 sm:flex-col sm:items-stretch sm:gap-1.5",
            )}
          >
            {/* Marker + connector row/column */}
            <div
              className={cn(
                "flex items-center",
                isVertical ? "flex-col" : "sm:w-full sm:flex-row",
              )}
            >
              <button
                type="button"
                onClick={() => handleSelect(index)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`${index + 1}. ${step.title}`}
                className="nb-interactive inline-flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold tabular-nums"
                style={{
                  backgroundColor: colors.bg,
                  color: colors.fg,
                  border: `var(--nb-border-width) solid ${colors.border}`,
                  boxShadow: isCurrent
                    ? "2px 2px 0 0 var(--nb-shadow-color)"
                    : "none",
                }}
              >
                {status === "completed" ? (
                  <CheckIcon size={14} />
                ) : status === "error" ? (
                  <WarningIcon size={14} />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </button>

              {!isLast && (
                <div
                  aria-hidden="true"
                  className={cn(
                    isVertical
                      ? "my-1 min-h-[24px] w-1 flex-1"
                      : "hidden h-1 flex-1 sm:mx-1 sm:block",
                  )}
                  style={{
                    backgroundColor:
                      status === "completed"
                        ? "var(--nb-success)"
                        : status === "error"
                          ? "var(--nb-danger)"
                          : "color-mix(in srgb, var(--nb-border) 35%, transparent)",
                  }}
                />
              )}
            </div>

            {/* Label / Description */}
            <button
              type="button"
              onClick={() => handleSelect(index)}
              className={cn(
                "nb-interactive flex flex-col gap-0.5 text-left",
                isVertical && !isLast ? "pb-4" : "pb-0",
                !isVertical && "pr-2",
              )}
            >
              <span
                className="nb-font-display text-xs font-bold leading-tight"
                style={{
                  color:
                    status === "upcoming" ? "var(--nb-muted)" : "var(--nb-fg)",
                }}
              >
                {step.title}
              </span>
              {step.description && (
                <span
                  className="text-[11px] leading-snug"
                  style={{ color: "var(--nb-muted)" }}
                >
                  {step.description}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export type ActivityFeedKind = "info" | "success" | "warning" | "error";

export interface ActivityFeedItem {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  actor?: string;
  kind?: ActivityFeedKind;
  meta?: React.ReactNode;
}

export interface ActivityFeedProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  items: ActivityFeedItem[];
  filterable?: boolean;
  maxVisible?: number;
  emptyText?: React.ReactNode;
  title?: React.ReactNode;
  className?: string;
}

const FEED_FILTERS: ReadonlyArray<"all" | ActivityFeedKind> = [
  "all",
  "info",
  "success",
  "warning",
  "error",
];

function getKindColor(kind: ActivityFeedKind): string {
  switch (kind) {
    case "success":
      return "var(--nb-success)";
    case "warning":
      return "var(--nb-warning)";
    case "error":
      return "var(--nb-danger)";
    case "info":
    default:
      return "var(--nb-info)";
  }
}

function getKindIcon(kind: ActivityFeedKind): React.ReactNode {
  switch (kind) {
    case "success":
      return <CheckIcon size={12} />;
    case "warning":
    case "error":
      return <WarningIcon size={12} />;
    case "info":
    default:
      return <InfoIcon size={12} />;
  }
}

/**
 * Filterable pixel activity feed timeline with semantic event markers.
 */
export function ActivityFeed({
  items,
  filterable = true,
  maxVisible,
  emptyText = "No activity recorded.",
  title,
  className,
  ...rest
}: ActivityFeedProps) {
  const { playSound } = usePixelSound();
  const [filter, setFilter] = React.useState<"all" | ActivityFeedKind>("all");
  const [expanded, setExpanded] = React.useState(false);

  const counts = React.useMemo(() => {
    const map: Record<"all" | ActivityFeedKind, number> = {
      all: items.length,
      info: 0,
      success: 0,
      warning: 0,
      error: 0,
    };
    for (const item of items) {
      const k = item.kind ?? "info";
      map[k] += 1;
    }
    return map;
  }, [items]);

  const filteredItems = React.useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => (item.kind ?? "info") === filter);
  }, [items, filter]);

  const hasOverflow =
    typeof maxVisible === "number" &&
    maxVisible > 0 &&
    filteredItems.length > maxVisible;

  const visibleItems =
    hasOverflow && !expanded
      ? filteredItems.slice(0, maxVisible)
      : filteredItems;

  return (
    <div
      data-slot="activity-feed"
      className={cn("nb-frame flex flex-col overflow-hidden", className)}
      {...rest}
    >
      {(title || filterable) && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          style={{
            backgroundColor: "var(--nb-surface-alt)",
            borderBottom: "var(--nb-border-width) solid var(--nb-border)",
          }}
        >
          {title ? (
            <span
              className="nb-font-display text-sm font-bold uppercase tracking-wide"
              style={{ color: "var(--nb-fg)" }}
            >
              {title}
            </span>
          ) : (
            <div />
          )}

          {filterable && (
            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label="Filter activity"
            >
              {FEED_FILTERS.map((kind) => {
                const active = filter === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      playSound("blip");
                      setFilter(kind);
                      setExpanded(false);
                    }}
                    className="nb-interactive inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: active
                        ? "var(--nb-accent)"
                        : "var(--nb-surface)",
                      color: active ? "var(--nb-accent-fg)" : "var(--nb-fg)",
                      border: "1px solid var(--nb-border)",
                    }}
                  >
                    <span>{kind}</span>
                    <span className="nb-font-mono opacity-80">
                      {counts[kind]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col p-3">
        {visibleItems.length === 0 ? (
          <div
            className="py-6 text-center text-xs"
            style={{ color: "var(--nb-muted)" }}
          >
            {emptyText}
          </div>
        ) : (
          <ol className="flex flex-col">
            {visibleItems.map((item, idx) => {
              const kind: ActivityFeedKind = item.kind ?? "info";
              const color = getKindColor(kind);
              const isLast = idx === visibleItems.length - 1;
              return (
                <li
                  key={item.id}
                  data-activity-kind={kind}
                  className="flex items-stretch gap-3"
                >
                  {/* Pixel marker + rail */}
                  <div className="flex flex-col items-center">
                    <span
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center"
                      style={{
                        backgroundColor: color,
                        color: "#ffffff",
                        border: "1px solid var(--nb-border)",
                      }}
                    >
                      {getKindIcon(kind)}
                    </span>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="my-1 min-h-[16px] w-0.5 flex-1"
                        style={{
                          backgroundColor:
                            "color-mix(in srgb, var(--nb-border) 35%, transparent)",
                        }}
                      />
                    )}
                  </div>

                  {/* Body */}
                  <div
                    className={cn(
                      "flex min-w-0 flex-1 flex-col gap-0.5",
                      !isLast && "pb-3",
                    )}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span
                        className="text-xs font-bold leading-snug"
                        style={{ color: "var(--nb-fg)" }}
                      >
                        {item.title}
                      </span>
                      <span
                        className="nb-font-mono text-[10px] tabular-nums"
                        style={{ color: "var(--nb-muted)" }}
                      >
                        {item.timestamp}
                      </span>
                    </div>

                    {item.description && (
                      <p
                        className="text-[11px] leading-snug"
                        style={{ color: "var(--nb-muted)" }}
                      >
                        {item.description}
                      </p>
                    )}

                    {(item.actor || item.meta) && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px]">
                        {item.actor && (
                          <span
                            className="px-1.5 py-0.5 font-bold"
                            style={{
                              backgroundColor: "var(--nb-surface-alt)",
                              border: "1px solid var(--nb-border)",
                              color: "var(--nb-fg)",
                            }}
                          >
                            @{item.actor}
                          </span>
                        )}
                        {item.meta && (
                          <span
                            className="nb-font-mono"
                            style={{ color: "var(--nb-muted)" }}
                          >
                            {item.meta}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {hasOverflow && (
          <button
            type="button"
            onClick={() => {
              playSound("blip");
              setExpanded((prev) => !prev);
            }}
            className="nb-surface nb-interactive mt-2 self-start px-2.5 py-1 text-[11px] font-bold uppercase"
            style={{ color: "var(--nb-fg)" }}
          >
            {expanded
              ? "Show less"
              : `Show all (${filteredItems.length})`}
          </button>
        )}
      </div>
    </div>
  );
}
