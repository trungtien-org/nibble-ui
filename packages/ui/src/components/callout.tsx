/**
 * @registry
 * name="callout"
 * type="ui"
 * title="Callout"
 * description="Compact retro dialogue / system note callout in 4 semantic tones (info, success, warning, danger) with pixel accent bar and optional dismiss."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import {
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
  WarningIcon,
  XCircleIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export type CalloutTone = "info" | "success" | "warning" | "danger";

export interface CalloutProps
  extends Omit<React.ComponentPropsWithRef<"div">, "title"> {
  /** Semantic tone controlling stripe color and default pixel icon. Defaults to "info". */
  tone?: CalloutTone;
  /** Optional concise heading line. */
  title?: React.ReactNode;
  /** Custom leading pixel icon; pass null to hide the default icon. */
  icon?: React.ReactNode | null;
  /** Optional compact action slot rendered on the trailing side. */
  action?: React.ReactNode;
  /** Shows a crisp dismiss button and hides the callout when clicked. */
  dismissible?: boolean;
  /** Callback fired when dismissed. */
  onDismiss?: () => void;
  /** Accessible label for the dismiss button. */
  dismissLabel?: string;
  /** Tighter spacing preset for inline notices. */
  compact?: boolean;
}

const TONE_META: Record<
  CalloutTone,
  { colorVar: string; role: "note" | "status" | "alert"; label: string }
> = {
  info: { colorVar: "var(--nb-info)", role: "note", label: "Note" },
  success: { colorVar: "var(--nb-success)", role: "status", label: "Success" },
  warning: { colorVar: "var(--nb-warning)", role: "status", label: "Warning" },
  danger: { colorVar: "var(--nb-danger)", role: "alert", label: "Danger" },
};

function DefaultToneIcon({ tone }: { tone: CalloutTone }) {
  switch (tone) {
    case "success":
      return <CheckCircleIcon size={16} />;
    case "warning":
      return <WarningIcon size={16} />;
    case "danger":
      return <XCircleIcon size={16} />;
    case "info":
    default:
      return <InfoIcon size={16} />;
  }
}

export function Callout({
  tone = "info",
  title,
  icon,
  action,
  dismissible = false,
  onDismiss,
  dismissLabel = "Dismiss callout",
  compact = false,
  className,
  children,
  ref,
  ...props
}: CalloutProps) {
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  const meta = TONE_META[tone];
  const renderedIcon =
    icon === null ? null : icon ?? <DefaultToneIcon tone={tone} />;

  return (
    <div
      ref={ref}
      role={meta.role}
      data-slot="callout"
      data-tone={tone}
      className={cn(
        "nb-surface relative flex w-full min-w-0 items-start gap-3 overflow-hidden bg-[var(--nb-surface)]",
        compact ? "py-2 pr-3 pl-4 text-xs" : "py-3 pr-4 pl-5 text-xs sm:text-sm",
        className,
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${meta.colorVar} 10%, var(--nb-surface))`,
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="callout-bar"
        className="pointer-events-none absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: meta.colorVar }}
      />
      {renderedIcon && (
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex shrink-0"
          style={{ color: meta.colorVar }}
        >
          {renderedIcon}
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title ? (
          <div className="nb-font-display font-bold leading-snug text-[var(--nb-fg)]">
            {title}
          </div>
        ) : (
          <span className="nb-font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: meta.colorVar }}>
            {meta.label}
          </span>
        )}
        {children && (
          <div className="min-w-0 leading-relaxed text-[var(--nb-fg)]/90">
            {children}
          </div>
        )}
      </div>

      {action && <div className="shrink-0 self-center">{action}</div>}

      {dismissible && (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={() => {
            setDismissed(true);
            onDismiss?.();
          }}
          className={cn(
            "nb-tactile-chip nb-touch-target -mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center",
            "text-[var(--nb-muted)] hover:bg-[var(--nb-surface-alt)] hover:text-[var(--nb-fg)]",
          )}
        >
          <CloseIcon size={12} />
        </button>
      )}
    </div>
  );
}
