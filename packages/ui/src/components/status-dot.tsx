/**
 * @registry
 * name="status-dot"
 * type="ui"
 * title="Status Dot"
 * description="Crisp pixel status indicator (online, idle, busy, error, offline) with reduced-motion-safe stepped pulse and semantic accessible text."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type StatusDotState = "online" | "idle" | "busy" | "error" | "offline";
export type StatusDotSize = "sm" | "md" | "lg";
export type StatusDotShape = "square" | "diamond";

export interface StatusDotProps extends React.ComponentPropsWithRef<"span"> {
  /** Semantic status state. Defaults to "online". */
  status?: StatusDotState;
  /** Optional visible text label paired with the pixel dot. */
  label?: React.ReactNode;
  /** Enables a pixel-stepped pulse ring (auto-disabled under reduced motion). */
  pulse?: boolean;
  /** Dot size preset. Defaults to "md". */
  size?: StatusDotSize;
  /** Pixel dot geometry: crisp square or 45-degree rotated diamond. Defaults to "square". */
  shape?: StatusDotShape;
}

const STATUS_META: Record<
  StatusDotState,
  { colorVar: string; defaultLabel: string; hollow?: boolean }
> = {
  online: { colorVar: "var(--nb-success)", defaultLabel: "Online" },
  idle: { colorVar: "var(--nb-warning)", defaultLabel: "Idle" },
  busy: { colorVar: "var(--nb-accent)", defaultLabel: "Busy" },
  error: { colorVar: "var(--nb-danger)", defaultLabel: "Error" },
  offline: { colorVar: "var(--nb-muted)", defaultLabel: "Offline", hollow: true },
};

const DOT_SIZES: Record<StatusDotSize, { dot: string; text: string }> = {
  sm: { dot: "h-2 w-2", text: "text-xs" },
  md: { dot: "h-2.5 w-2.5", text: "text-xs" },
  lg: { dot: "h-3 w-3", text: "text-sm" },
};

export function StatusDot({
  status = "online",
  label,
  pulse = false,
  size = "md",
  shape = "square",
  className,
  ref,
  ...props
}: StatusDotProps) {
  const meta = STATUS_META[status];
  const sizing = DOT_SIZES[size];
  const shouldPulse = pulse && status !== "offline";

  return (
    <span
      ref={ref}
      role="status"
      data-slot="status-dot"
      data-status={status}
      data-pulse={shouldPulse ? "true" : "false"}
      className={cn(
        "inline-flex items-center gap-2 font-medium leading-none text-[var(--nb-fg)]",
        sizing.text,
        className,
      )}
      {...props}
    >
      <span className="relative inline-flex shrink-0 items-center justify-center">
        {shouldPulse && (
          <span
            aria-hidden="true"
            className={cn(
              "nb-status-pulse motion-reduce:hidden pointer-events-none absolute inset-0",
              shape === "diamond" && "rotate-45",
            )}
            style={{ backgroundColor: meta.colorVar }}
          />
        )}
        <span
          aria-hidden="true"
          className={cn(
            "relative inline-block border border-[var(--nb-border)]",
            sizing.dot,
            shape === "diamond" && "rotate-45",
          )}
          style={
            meta.hollow
              ? {
                  backgroundColor: "var(--nb-surface)",
                  borderColor: meta.colorVar,
                  borderWidth: "2px",
                }
              : { backgroundColor: meta.colorVar }
          }
        />
      </span>
      {label !== undefined ? (
        <span className="min-w-0 truncate">{label}</span>
      ) : (
        <span className="sr-only">{meta.defaultLabel}</span>
      )}
    </span>
  );
}
