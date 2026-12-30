/**
 * @registry
 * name="empty-state"
 * type="ui"
 * title="Empty State"
 * description="Clean single-frame pixel empty state with role='status', pixel icon tile, title, concise guidance line, and primary action slot."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface EmptyStateProps
  extends Omit<React.ComponentPropsWithRef<"div">, "title"> {
  /** Optional pixel icon displayed inside a crisp tonal tile. */
  icon?: React.ReactNode;
  /** Heading summarizing the empty state. */
  title: React.ReactNode;
  /** Concise single-sentence guidance explaining the next step. */
  description?: React.ReactNode;
  /** Primary action button or link. */
  action?: React.ReactNode;
  /** Optional secondary quiet action slot. */
  secondaryAction?: React.ReactNode;
  /** Tighter vertical spacing for inline or table empty states. */
  compact?: boolean;
  /** Renders the dashed outer surface border; set false inside an already bordered card to avoid box-in-box nesting. Defaults to true. */
  bordered?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
  bordered = true,
  className,
  ref,
  ...props
}: EmptyStateProps) {
  return (
    <div
      ref={ref}
      role="status"
      data-slot="empty-state"
      data-compact={compact ? "true" : undefined}
      className={cn(
        "nb-pixel-grid-empty flex w-full min-w-0 flex-col items-center justify-center text-center",
        bordered && "border-2 border-dashed border-[var(--nb-border)]/65 bg-[var(--nb-surface)]",
        compact ? "gap-2 px-4 py-6" : "gap-3 px-6 py-10",
        className,
      )}
      {...props}
    >
      {icon && (
        <div
          aria-hidden="true"
          className={cn(
            "nb-well inline-flex shrink-0 items-center justify-center border-2 border-[var(--nb-border)] text-[var(--nb-accent)]",
            compact ? "h-10 w-10" : "h-12 w-12",
          )}
        >
          {icon}
        </div>
      )}

      <div className="flex max-w-md min-w-0 flex-col gap-1">
        <h3
          className={cn(
            "nb-font-display font-bold leading-snug text-[var(--nb-fg)]",
            compact ? "text-sm" : "text-base sm:text-lg",
          )}
        >
          {title}
        </h3>
        {description && (
          <p className="text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
            {description}
          </p>
        )}
      </div>

      {(action || secondaryAction) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
