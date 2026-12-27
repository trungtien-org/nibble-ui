/**
 * @registry
 * name="alert"
 * type="ui"
 * title="Alert"
 * description="Multi-era pixel inline alert and full-width banner with 5 semantic variants, action slot, custom icon, and dismissible state."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CheckIcon, CloseIcon, InfoIcon, WarningIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type AlertVariant = "info" | "success" | "warning" | "danger" | "neutral";

/** Crisp inline 16x16 pixel octagon-cross icon for danger alerts. */
function DangerPixelIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM13 3h1v2h-1zM1 5h1v6h-1zM14 5h1v6h-1zM2 11h1v2h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z" />
      <path d="M5 5h2v1h-2zM9 5h2v1h-2zM6 6h4v1h-4zM7 7h2v2h-2zM6 9h4v1h-4zM5 10h2v1h-2zM9 10h2v1h-2z" />
    </svg>
  );
}

export const alertVariants = cva(
  [
    "relative flex w-full items-start gap-3 px-4 py-3 text-[var(--nb-fg)]",
    "border-2 border-l-4 transition-colors",
  ],
  {
    variants: {
      variant: {
        info: [
          "bg-[color-mix(in_srgb,var(--nb-info)_14%,var(--nb-surface))]",
          "border-[var(--nb-info)] [--nb-border:var(--nb-info)]",
        ],
        success: [
          "bg-[color-mix(in_srgb,var(--nb-success)_14%,var(--nb-surface))]",
          "border-[var(--nb-success)] [--nb-border:var(--nb-success)]",
        ],
        warning: [
          "bg-[color-mix(in_srgb,var(--nb-warning)_16%,var(--nb-surface))]",
          "border-[var(--nb-warning)] [--nb-border:var(--nb-warning)]",
        ],
        danger: [
          "bg-[color-mix(in_srgb,var(--nb-danger)_16%,var(--nb-surface))]",
          "border-[var(--nb-danger)] [--nb-border:var(--nb-danger)]",
        ],
        neutral: [
          "bg-[var(--nb-surface-alt)]",
          "border-[var(--nb-border)] border-l-[var(--nb-muted)]",
        ],
      },
      banner: {
        false: "nb-frame",
        true: "rounded-none border-x-0 border-y-2 border-l-0 shadow-none px-4 sm:px-6",
      },
    },
    defaultVariants: {
      variant: "info",
      banner: false,
    },
  },
);

const ICON_COLOR: Record<AlertVariant, string> = {
  info: "text-[var(--nb-info)]",
  success: "text-[var(--nb-success)]",
  warning: "text-[var(--nb-warning)]",
  danger: "text-[var(--nb-danger)]",
  neutral: "text-[var(--nb-muted)]",
};

function renderDefaultIcon(variant: AlertVariant): React.ReactNode {
  switch (variant) {
    case "success":
      return <CheckIcon size={16} />;
    case "warning":
      return <WarningIcon size={16} />;
    case "danger":
      return <DangerPixelIcon size={16} />;
    case "info":
    case "neutral":
    default:
      return <InfoIcon size={16} />;
  }
}

export interface AlertProps
  extends React.ComponentPropsWithRef<"div">,
    VariantProps<typeof alertVariants> {
  /** Semantic notification style. Defaults to "info". */
  variant?: AlertVariant;
  /** Renders a dismiss button and hides the alert when dismissed. */
  dismissible?: boolean;
  /** Callback fired when the alert is dismissed. */
  onDismiss?: () => void;
  /** Renders as a full-width edge-to-edge notification banner. */
  banner?: boolean;
  /** Optional action control placed on the right edge (or inline below on narrow viewports). */
  action?: React.ReactNode;
  /** Custom icon override; pass null to hide the icon completely. */
  icon?: React.ReactNode | null;
  /** Accessible role for screen readers. Defaults to "alert" for warning/danger, "status" otherwise. */
  role?: "alert" | "status";
  /** Accessible label for the dismiss button. */
  dismissLabel?: string;
  /** Plays a pixel click sound on dismiss when provider sound is enabled. */
  sound?: boolean;
}

export function Alert({
  className,
  variant = "info",
  dismissible = false,
  onDismiss,
  banner = false,
  action,
  icon,
  role,
  dismissLabel = "Dismiss alert",
  sound = true,
  children,
  ref,
  ...props
}: AlertProps) {
  const { playSound } = usePixelSound();
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) {
    return null;
  }

  const resolvedVariant: AlertVariant = variant ?? "info";
  const resolvedRole =
    role ?? (resolvedVariant === "warning" || resolvedVariant === "danger" ? "alert" : "status");

  const handleDismiss = () => {
    if (sound) {
      playSound("click");
    }
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div
      ref={ref}
      role={resolvedRole}
      data-nibble-component="alert"
      data-variant={resolvedVariant}
      data-banner={banner ? "true" : "false"}
      className={cn(alertVariants({ variant: resolvedVariant, banner }), className)}
      {...props}
    >
      {icon !== null && (
        <span
          aria-hidden="true"
          className={cn("mt-0.5 inline-flex shrink-0", ICON_COLOR[resolvedVariant])}
        >
          {icon === undefined ? renderDefaultIcon(resolvedVariant) : icon}
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
        {action && <div className="mt-1.5 flex shrink-0 items-center gap-2 sm:mt-0">{action}</div>}
      </div>

      {dismissible && (
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={dismissLabel}
          className={cn(
            "nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center",
            "border-2 border-current bg-transparent text-current opacity-80 hover:opacity-100",
          )}
        >
          <CloseIcon size={12} />
        </button>
      )}
    </div>
  );
}

export type AlertTitleProps = React.ComponentPropsWithRef<"h5">;

export function AlertTitle({ className, ref, ...props }: AlertTitleProps) {
  return (
    <h5
      ref={ref}
      className={cn(
        "nb-font-display text-sm font-bold leading-tight tracking-wide text-[var(--nb-fg)]",
        className,
      )}
      {...props}
    />
  );
}

export type AlertDescriptionProps = React.ComponentPropsWithRef<"div">;

export function AlertDescription({ className, ref, ...props }: AlertDescriptionProps) {
  return (
    <div
      ref={ref}
      className={cn("text-xs leading-relaxed text-[var(--nb-fg)] opacity-90 sm:text-sm", className)}
      {...props}
    />
  );
}
