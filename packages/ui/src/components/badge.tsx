/**
 * @registry
 * name="badge"
 * type="ui"
 * title="Badge"
 * description="Crisp pixel status badge supporting semantic variants across all 5 themes in light and dark modes."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

export const badgeVariants = cva(
  [
    "nb-font-display inline-flex items-center gap-1.5 whitespace-nowrap",
    "px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider leading-tight select-none",
  ],
  {
    variants: {
      variant: {
        default: "nb-surface bg-[var(--nb-surface-alt)]! text-[var(--nb-fg)]!",
        accent: "nb-surface bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!",
        success:
          "nb-surface bg-[color-mix(in_srgb,var(--nb-success)_18%,var(--nb-surface))]! text-[var(--nb-fg)]! [--nb-border:var(--nb-success)]",
        warning:
          "nb-surface bg-[color-mix(in_srgb,var(--nb-warning)_20%,var(--nb-surface))]! text-[var(--nb-fg)]! [--nb-border:var(--nb-warning)]",
        danger:
          "nb-surface bg-[var(--nb-danger)]! text-[var(--nb-bg)]! [--nb-border:var(--nb-danger)]",
        outline: "bg-transparent text-[var(--nb-fg)] border-2 border-[var(--nb-border)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.ComponentPropsWithRef<"span">,
    VariantProps<typeof badgeVariants> {}

export function Badge({
  className,
  variant = "default",
  children,
  ref,
  ...props
}: BadgeProps) {
  const showDot = variant === "success" || variant === "warning";

  return (
    <span
      ref={ref}
      data-variant={variant ?? "default"}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className="inline-block h-[6px] w-[6px] shrink-0"
          style={{
            backgroundColor:
              variant === "success" ? "var(--nb-success)" : "var(--nb-warning)",
          }}
        />
      )}
      {children}
    </span>
  );
}
