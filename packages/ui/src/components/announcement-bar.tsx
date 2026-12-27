/**
 * @registry
 * name="announcement-bar"
 * type="ui"
 * title="Announcement Bar"
 * description="Responsive pixel announcement banner with variants, optional ticking countdown badge, CTA link/button, and persistent dismiss."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  InfoIcon,
  SparklesIcon,
  WarningIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type AnnouncementVariant = "accent" | "info" | "warning" | "success";

export interface AnnouncementBarProps {
  /** Optional unique ID used for persistent dismissal in localStorage. */
  id?: string;
  /** Announcement message text or node. */
  message: React.ReactNode;
  /** Visual semantic style. Defaults to "accent". */
  variant?: AnnouncementVariant;
  /** Optional call-to-action button/link label. */
  actionLabel?: React.ReactNode;
  /** Optional href rendering the CTA as an anchor element. */
  actionHref?: string;
  /** Optional click handler for the CTA button/link. */
  onAction?: () => void;
  /** Optional live countdown duration in seconds shown as a badge. */
  countdownSec?: number;
  /** Allows dismissing the announcement bar. Defaults to true. */
  dismissible?: boolean;
  /** Persists dismissal state across reloads using localStorage (requires id). Defaults to false. */
  persistDismiss?: boolean;
  /** Called when dismissed. */
  onDismiss?: () => void;
  /** Optional custom icon overriding the variant icon. */
  icon?: React.ReactNode;
  /** Extra classes applied to the banner container. */
  className?: string;
}

const VARIANT_CLASSES: Record<AnnouncementVariant, string> = {
  accent:
    "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-border)]",
  info: "bg-[var(--nb-info)] text-[var(--nb-bg)] border-[var(--nb-border)]",
  warning:
    "bg-[var(--nb-warning)] text-[var(--nb-bg)] border-[var(--nb-border)]",
  success:
    "bg-[var(--nb-success)] text-[var(--nb-bg)] border-[var(--nb-border)]",
};

function getStorageKey(id: string): string {
  return `nibble-announcement-dismissed:${id}`;
}

function readDismissed(id?: string, persist?: boolean): boolean {
  if (!persist || !id || typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(getStorageKey(id)) === "1";
  } catch {
    return false;
  }
}

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function DefaultIcon({ variant }: { variant: AnnouncementVariant }) {
  switch (variant) {
    case "info":
      return <InfoIcon size={14} />;
    case "warning":
      return <WarningIcon size={14} />;
    case "success":
      return <CheckCircleIcon size={14} />;
    case "accent":
    default:
      return <SparklesIcon size={14} />;
  }
}

export function AnnouncementBar({
  id,
  message,
  variant = "accent",
  actionLabel,
  actionHref,
  onAction,
  countdownSec,
  dismissible = true,
  persistDismiss = false,
  onDismiss,
  icon,
  className,
}: AnnouncementBarProps) {
  const { playSound } = usePixelSound();
  const [dismissed, setDismissed] = React.useState(() =>
    readDismissed(id, persistDismiss),
  );
  const [remaining, setRemaining] = React.useState<number | null>(
    countdownSec !== undefined ? Math.max(0, Math.floor(countdownSec)) : null,
  );

  React.useEffect(() => {
    setDismissed(readDismissed(id, persistDismiss));
  }, [id, persistDismiss]);

  React.useEffect(() => {
    if (countdownSec === undefined) {
      setRemaining(null);
      return;
    }
    setRemaining(Math.max(0, Math.floor(countdownSec)));
  }, [countdownSec]);

  React.useEffect(() => {
    if (remaining === null || remaining <= 0 || dismissed) return;
    const timer = window.setInterval(() => {
      setRemaining((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [remaining !== null && remaining > 0, dismissed]);

  if (dismissed) return null;

  const handleDismiss = () => {
    playSound("close");
    if (persistDismiss && id && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(getStorageKey(id), "1");
      } catch {
        // Ignore storage errors (private browsing / quota).
      }
    }
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div
      id={id}
      role="region"
      aria-label="Announcement"
      data-slot="announcement-bar"
      data-variant={variant}
      className={cn(
        "flex w-full max-w-full flex-wrap items-center justify-between gap-2 border-[length:var(--nb-border-width)] px-3 py-2 text-xs sm:px-4 sm:text-sm",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <span aria-hidden="true" className="inline-flex shrink-0">
          {icon ?? <DefaultIcon variant={variant} />}
        </span>
        <span className="min-w-0 font-bold leading-snug">{message}</span>
        {remaining !== null && (
          <span
            data-slot="announcement-countdown"
            className="nb-font-display inline-flex shrink-0 items-center gap-1 border border-current/50 bg-black/20 px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums"
          >
            <ClockIcon size={10} />
            <span>{formatCountdown(remaining)}</span>
          </span>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {actionLabel && actionHref && (
          <a
            href={actionHref}
            onClick={() => {
              playSound("click");
              onAction?.();
            }}
            data-slot="announcement-action"
            className="nb-interactive nb-font-display inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-xs font-bold leading-none text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
          >
            <span>{actionLabel}</span>
            <ArrowRightIcon size={10} />
          </a>
        )}
        {actionLabel && !actionHref && (
          <button
            type="button"
            onClick={() => {
              playSound("click");
              onAction?.();
            }}
            data-slot="announcement-action"
            className="nb-interactive nb-font-display inline-flex items-center gap-1 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-xs font-bold leading-none text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
          >
            <span>{actionLabel}</span>
            <ArrowRightIcon size={10} />
          </button>
        )}
        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss announcement"
            data-slot="announcement-dismiss"
            className="nb-interactive inline-flex h-7 w-7 items-center justify-center border border-current/50 bg-transparent hover:bg-black/15"
          >
            <CloseIcon size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
