/**
 * @registry
 * name="pixel-window"
 * type="block"
 * title="Pixel Window"
 * description="Retro OS window frame with minimize, maximize/restore, close/reopen, optional menuBar, statusBar, and authentic OS 95/98 Web Audio open/close cues across all 5 pixel themes."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  FolderIcon,
  WindowCloseIcon,
  WindowMaxIcon,
  WindowMinIcon,
} from "../icons";

export interface PixelWindowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  icon?: React.ReactNode;
  minimizable?: boolean;
  maximizable?: boolean;
  closable?: boolean;
  defaultMinimized?: boolean;
  defaultMaximized?: boolean;
  /** Play the retro OS 95/98 window-open Web Audio cue on initial mount (default false). */
  playOpenSound?: boolean;
  onClose?: () => void;
  /** Optional pointer-down handler on the titlebar (ignores clicks on window control buttons). */
  onTitleBarPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  /** Enables grab cursor and touch-none drag behavior on the titlebar when not maximized. */
  draggableTitleBar?: boolean;
  statusBar?: React.ReactNode;
  menuBar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Multi-era pixel window with interactive minimize, maximize/restore, and close/reopen controls.
 */
export function PixelWindow({
  title,
  icon,
  minimizable = true,
  maximizable = true,
  closable = true,
  defaultMinimized = false,
  defaultMaximized = false,
  playOpenSound = false,
  onClose,
  onTitleBarPointerDown,
  draggableTitleBar = false,
  statusBar,
  menuBar,
  children,
  className,
  ...rest
}: PixelWindowProps) {
  const { playSound } = usePixelSound();
  const [minimized, setMinimized] = React.useState(defaultMinimized);
  const [maximized, setMaximized] = React.useState(
    defaultMinimized ? false : defaultMaximized,
  );
  const [closed, setClosed] = React.useState(false);

  React.useEffect(() => {
    if (playOpenSound) {
      playSound("window-open");
    }
    // Only fire once on initial mount when opted in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleMinimize = () => {
    playSound("toggle");
    setMinimized((prev) => {
      const next = !prev;
      if (next) {
        setMaximized(false);
      }
      return next;
    });
  };

  const handleToggleMaximize = () => {
    playSound("toggle");
    setMinimized(false);
    setMaximized((prev) => !prev);
  };

  const handleClose = () => {
    playSound("window-close");
    if (onClose) {
      onClose();
      return;
    }
    setMaximized(false);
    setClosed(true);
  };

  const handleReopen = () => {
    playSound("window-open");
    setClosed(false);
    setMinimized(false);
  };

  const handleTitleBarPointerDown: React.PointerEventHandler<HTMLDivElement> = (
    event,
  ) => {
    if (!onTitleBarPointerDown) return;
    const target = event.target as HTMLElement | null;
    if (
      target?.closest(
        "button, a, input, select, textarea, [role='button']",
      )
    ) {
      return;
    }
    onTitleBarPointerDown(event);
  };

  if (closed) {
    return (
      <div
        data-nibble-block="pixel-window"
        data-closed="true"
        className={cn("inline-flex items-center", className)}
        {...rest}
      >
        <button
          type="button"
          onClick={handleReopen}
          className="nb-surface nb-interactive inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium nb-font-display"
        >
          <span className="inline-flex shrink-0" aria-hidden="true">
            {icon === undefined ? <FolderIcon size={14} /> : icon}
          </span>
          <span>Reopen {title}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-nibble-block="pixel-window"
      data-minimized={minimized ? "true" : "false"}
      data-maximized={maximized ? "true" : "false"}
      role="region"
      aria-label={title}
      className={cn(
        "nb-frame flex flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        maximized && "fixed inset-4 z-50 max-h-[calc(100dvh-2rem)]",
        className,
      )}
      {...rest}
    >
      <div
        data-slot="window-titlebar"
        onPointerDown={handleTitleBarPointerDown}
        className={cn(
          "nb-titlebar min-h-[2.25rem] select-none",
          draggableTitleBar &&
            !maximized &&
            "cursor-grab active:cursor-grabbing touch-none",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {icon !== null && (
            <span className="inline-flex shrink-0" aria-hidden="true">
              {icon === undefined ? <FolderIcon size={14} /> : icon}
            </span>
          )}
          <span className="truncate text-sm leading-tight">{title}</span>
        </div>

        {(minimizable || maximizable || closable) && (
          <div className="flex shrink-0 items-center gap-1">
            {minimizable && (
              <button
                type="button"
                aria-label={minimized ? `Restore ${title}` : `Minimize ${title}`}
                aria-pressed={minimized}
                title={minimized ? "Restore" : "Minimize"}
                onClick={handleToggleMinimize}
                className="nb-surface nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--nb-surface)] p-0 text-[var(--nb-fg)]"
              >
                <WindowMinIcon size={12} />
              </button>
            )}
            {maximizable && (
              <button
                type="button"
                aria-label={
                  maximized ? `Restore size of ${title}` : `Maximize ${title}`
                }
                aria-pressed={maximized}
                title={maximized ? "Restore" : "Maximize"}
                onClick={handleToggleMaximize}
                className="nb-surface nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--nb-surface)] p-0 text-[var(--nb-fg)]"
              >
                <WindowMaxIcon size={12} />
              </button>
            )}
            {closable && (
              <button
                type="button"
                aria-label={`Close ${title}`}
                title="Close"
                onClick={handleClose}
                className="nb-surface nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--nb-surface)] p-0 text-[var(--nb-fg)] hover:bg-[var(--nb-danger)] hover:text-white"
              >
                <WindowCloseIcon size={12} />
              </button>
            )}
          </div>
        )}
      </div>

      {!minimized && (
        <>
          {menuBar !== undefined && menuBar !== null && (
            <div
              data-slot="menu-bar"
              className="flex flex-wrap items-center gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-xs text-[var(--nb-fg)]"
            >
              {menuBar}
            </div>
          )}

          <div
            data-slot="window-body"
            className={cn(
              "p-3 text-sm",
              maximized && "flex-1 overflow-auto",
            )}
          >
            {children}
          </div>

          {statusBar !== undefined && statusBar !== null && (
            <div
              data-slot="status-bar"
              className="flex flex-wrap items-center justify-between gap-2 border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-xs text-[var(--nb-muted)]"
            >
              {statusBar}
            </div>
          )}
        </>
      )}
    </div>
  );
}
