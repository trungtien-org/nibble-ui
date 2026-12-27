/**
 * @registry
 * name="notification-center"
 * type="block"
 * title="Notification Center"
 * description="Pixel notification bell popup and inline inbox with unread badge, All/Unread filters, category indicators, mark-as-read, dismiss, and clear all."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CheckIcon, CloseIcon, InfoIcon, WarningIcon } from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type NotificationKind = "info" | "success" | "warning" | "error";

export interface NotificationItem {
  id: string;
  title: string;
  message?: string;
  timestamp?: string;
  kind?: NotificationKind;
  read?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

export interface NotificationCenterProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  notifications: NotificationItem[];
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  onClearAll?: () => void;
  title?: string;
  inline?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  emptyText?: string;
  emptyUnreadText?: string;
  buttonLabel?: string;
  allLabel?: string;
  unreadLabel?: string;
  markAllReadLabel?: string;
  clearAllLabel?: string;
  markReadLabel?: string;
  dismissLabel?: string;
  align?: "left" | "right";
}

/** Crisp inline 16x16 pixel bell icon (independent of Phase 4 icon branch). */
function BellPixelIcon({ size = 16, className }: { size?: number; className?: string }) {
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
      <path d="M7 1h2v1h-2zM5 2h6v1h-6zM4 3h2v3h-2zM10 3h2v3h-2zM3 6h2v4h-2zM11 6h2v4h-2zM2 10h12v2h-12zM6 13h4v1h-4zM7 14h2v1h-2z" />
    </svg>
  );
}

/** Crisp inline 16x16 pixel error octagon icon. */
function ErrorPixelIcon({ size = 14, className }: { size?: number; className?: string }) {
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

const KIND_ACCENT: Record<NotificationKind, string> = {
  info: "border-l-[var(--nb-info)]",
  success: "border-l-[var(--nb-success)]",
  warning: "border-l-[var(--nb-warning)]",
  error: "border-l-[var(--nb-danger)]",
};

const KIND_ICON_COLOR: Record<NotificationKind, string> = {
  info: "text-[var(--nb-info)]",
  success: "text-[var(--nb-success)]",
  warning: "text-[var(--nb-warning)]",
  error: "text-[var(--nb-danger)]",
};

function renderKindIcon(kind: NotificationKind): React.ReactNode {
  switch (kind) {
    case "success":
      return <CheckIcon size={14} />;
    case "warning":
      return <WarningIcon size={14} />;
    case "error":
      return <ErrorPixelIcon size={14} />;
    case "info":
    default:
      return <InfoIcon size={14} />;
  }
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const VIEWPORT_MARGIN = 8;
const POPUP_MAX_WIDTH = 352; // 22rem

export function NotificationCenter({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  onClearAll,
  title = "Notifications",
  inline = false,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  emptyText = "No notifications yet.",
  emptyUnreadText = "You are all caught up.",
  buttonLabel = "Notifications",
  allLabel = "All",
  unreadLabel = "Unread",
  markAllReadLabel = "Mark all read",
  clearAllLabel = "Clear all",
  markReadLabel = "Mark read",
  dismissLabel = "Dismiss notification",
  align = "right",
  className,
  ...rest
}: NotificationCenterProps) {
  const { playSound } = usePixelSound();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const isOpen = inline ? true : isControlled ? controlledOpen : internalOpen;

  const [filter, setFilter] = React.useState<"all" | "unread">("all");
  const [panelOffset, setPanelOffset] = React.useState<number | null>(null);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  // Clamp popup horizontally inside viewport when open
  useIsomorphicLayoutEffect(() => {
    if (inline || !isOpen) {
      setPanelOffset(null);
      return;
    }

    const updatePosition = () => {
      const rootEl = rootRef.current;
      if (!rootEl || typeof window === "undefined") return;

      const viewportWidth = window.innerWidth;
      const triggerRect = rootEl.getBoundingClientRect();
      const measuredWidth =
        panelRef.current?.getBoundingClientRect().width ||
        panelRef.current?.offsetWidth ||
        0;
      const panelWidth =
        measuredWidth > 0
          ? measuredWidth
          : Math.min(POPUP_MAX_WIDTH, Math.max(0, viewportWidth - VIEWPORT_MARGIN * 2));

      const desiredLeft =
        align === "left" ? triggerRect.left : triggerRect.right - panelWidth;
      const maxLeft = Math.max(VIEWPORT_MARGIN, viewportWidth - panelWidth - VIEWPORT_MARGIN);
      const clampedLeft = Math.max(VIEWPORT_MARGIN, Math.min(desiredLeft, maxLeft));
      const nextOffset = Math.round(clampedLeft - triggerRect.left);

      setPanelOffset((prev) => (prev === nextOffset ? prev : nextOffset));
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [inline, isOpen, align]);

  // Close popup on outside click or Escape key
  React.useEffect(() => {
    if (inline || !isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        playSound("close");
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [inline, isOpen, playSound, setOpen]);

  const unreadCount = notifications.reduce((acc, item) => (item.read ? acc : acc + 1), 0);
  const visibleItems =
    filter === "unread" ? notifications.filter((item) => !item.read) : notifications;

  const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  const handleToggleOpen = () => {
    const next = !isOpen;
    playSound(next ? "open" : "close");
    setOpen(next);
  };

  const panelContent = (
    <div
      ref={panelRef}
      role={inline ? "region" : "dialog"}
      aria-label={title}
      data-slot="notification-panel"
      className={cn(
        "nb-frame flex w-full flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        !inline && "w-[min(22rem,calc(100vw-1rem))]",
      )}
    >
      <div className="nb-titlebar min-h-[2.25rem]">
        <div className="flex min-w-0 items-center gap-2">
          <BellPixelIcon size={14} className="shrink-0" />
          <span className="truncate text-sm">{title}</span>
          {unreadCount > 0 && (
            <span
              data-testid="nibble-unread-pill"
              className="border border-current bg-black/20 px-1.5 py-0.5 text-[10px] leading-none font-bold"
            >
              {badgeText}
            </span>
          )}
        </div>

        {!inline && (
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={() => {
              playSound("close");
              setOpen(false);
            }}
            className="nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center border-2 border-current bg-transparent text-current"
          >
            <CloseIcon size={12} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2">
        <div role="tablist" aria-label="Filter notifications" className="flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => {
              playSound("toggle");
              setFilter("all");
            }}
            className={cn(
              "nb-interactive nb-font-display border-2 px-2 py-0.5 text-xs font-bold",
              filter === "all"
                ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "border-transparent bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
            )}
          >
            {allLabel} ({notifications.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "unread"}
            onClick={() => {
              playSound("toggle");
              setFilter("unread");
            }}
            className={cn(
              "nb-interactive nb-font-display border-2 px-2 py-0.5 text-xs font-bold",
              filter === "unread"
                ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "border-transparent bg-transparent text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
            )}
          >
            {unreadLabel} ({unreadCount})
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px]">
          {onMarkAllRead && (
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={() => {
                playSound("confirm");
                onMarkAllRead();
              }}
              className="nb-interactive font-bold text-[var(--nb-accent)] underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
            >
              {markAllReadLabel}
            </button>
          )}
          {onMarkAllRead && onClearAll && (
            <span aria-hidden="true" className="text-[var(--nb-muted)]">
              ·
            </span>
          )}
          {onClearAll && (
            <button
              type="button"
              disabled={notifications.length === 0}
              onClick={() => {
                playSound("click");
                onClearAll();
              }}
              className="nb-interactive font-bold text-[var(--nb-muted)] hover:text-[var(--nb-danger)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {clearAllLabel}
            </button>
          )}
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center text-xs text-[var(--nb-muted)]">
            <BellPixelIcon size={20} className="opacity-45" />
            <span>{filter === "unread" ? emptyUnreadText : emptyText}</span>
          </div>
        ) : (
          <ul className="divide-y-2 divide-[var(--nb-border)]">
            {visibleItems.map((item) => {
              const kind: NotificationKind = item.kind ?? "info";
              const isUnread = !item.read;

              return (
                <li
                  key={item.id}
                  data-read={item.read ? "true" : "false"}
                  data-kind={kind}
                  className={cn(
                    "relative flex items-start gap-2.5 border-l-4 px-3 py-2.5 text-xs transition-colors",
                    KIND_ACCENT[kind],
                    isUnread
                      ? "bg-[color-mix(in_srgb,var(--nb-accent)_8%,var(--nb-surface))]"
                      : "bg-[var(--nb-surface)] opacity-80",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("mt-0.5 inline-flex shrink-0", KIND_ICON_COLOR[kind])}
                  >
                    {renderKindIcon(kind)}
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {isUnread && (
                          <span
                            aria-label="Unread"
                            className="inline-block h-2 w-2 shrink-0 bg-[var(--nb-accent)]"
                          />
                        )}
                        <span className="nb-font-display truncate text-xs font-bold text-[var(--nb-fg)]">
                          {item.title}
                        </span>
                      </div>

                      {item.timestamp && (
                        <span className="shrink-0 text-[10px] text-[var(--nb-muted)]">
                          {item.timestamp}
                        </span>
                      )}
                    </div>

                    {item.message && (
                      <p className="leading-relaxed text-[var(--nb-muted)]">{item.message}</p>
                    )}

                    {(item.actionLabel || (isUnread && onMarkRead)) && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        {item.actionLabel && item.onAction && (
                          <button
                            type="button"
                            onClick={() => {
                              playSound("click");
                              item.onAction?.();
                            }}
                            className="nb-interactive border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--nb-fg)]"
                          >
                            {item.actionLabel}
                          </button>
                        )}
                        {isUnread && onMarkRead && (
                          <button
                            type="button"
                            onClick={() => {
                              playSound("confirm");
                              onMarkRead(item.id);
                            }}
                            className="nb-interactive text-[10px] font-bold text-[var(--nb-accent)] hover:underline"
                          >
                            {markReadLabel}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {onDismiss && (
                    <button
                      type="button"
                      aria-label={`${dismissLabel}: ${item.title}`}
                      onClick={() => {
                        playSound("click");
                        onDismiss(item.id);
                      }}
                      className="nb-interactive inline-flex h-5 w-5 shrink-0 items-center justify-center border border-transparent text-[var(--nb-muted)] hover:border-[var(--nb-border)] hover:text-[var(--nb-fg)]"
                    >
                      <CloseIcon size={10} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  if (inline) {
    return (
      <div
        ref={rootRef}
        data-nibble-block="notification-center"
        data-inline="true"
        className={cn("w-full", className)}
        {...rest}
      >
        {panelContent}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-nibble-block="notification-center"
      data-inline="false"
      className={cn("relative inline-flex", className)}
      {...rest}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={
          unreadCount > 0 ? `${buttonLabel} (${unreadCount} unread)` : buttonLabel
        }
        onClick={handleToggleOpen}
        className="nb-frame nb-interactive relative inline-flex h-10 w-10 items-center justify-center bg-[var(--nb-surface)] text-[var(--nb-fg)]"
      >
        <BellPixelIcon size={18} />
        {unreadCount > 0 && (
          <span
            data-testid="nibble-notification-badge"
            className="absolute -top-2 -right-2 inline-flex min-w-[1.25rem] items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-danger)] px-1 py-0.5 nb-font-display text-[10px] leading-none font-bold text-[var(--nb-bg)]"
          >
            {badgeText}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          data-slot="notification-popover"
          style={
            panelOffset !== null
              ? { left: `${panelOffset}px`, right: "auto" }
              : undefined
          }
          className={cn(
            "absolute top-full z-50 mt-2",
            panelOffset === null && (align === "left" ? "left-0" : "right-0"),
          )}
        >
          {panelContent}
        </div>
      )}
    </div>
  );
}
