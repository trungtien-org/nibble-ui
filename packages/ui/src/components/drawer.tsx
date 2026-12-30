/**
 * @registry
 * name="drawer"
 * type="ui"
 * title="Drawer"
 * description="Bottom pull-up drawer with a segmented pixel handle, swipe-to-dismiss, and backdrop."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { WindowCloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

interface DrawerContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  hasDescription: boolean;
  setHasTitle: (value: boolean) => void;
  setHasDescription: (value: boolean) => void;
  dragOffsetY: number;
  setDragOffsetY: (offset: number) => void;
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

function useDrawerContext(component: string): DrawerContextValue {
  const ctx = React.useContext(DrawerContext);
  if (!ctx) {
    throw new Error(`<${component}> must be used within <Drawer>.`);
  }
  return ctx;
}

export interface DrawerProps {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled starting open state. Defaults to false. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function Drawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DrawerProps) {
  const { playSound } = usePixelSound();
  const titleId = React.useId();
  const descriptionId = React.useId();
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const [dragOffsetY, setDragOffsetY] = React.useState(0);

  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (next === open) return;
      if (!isControlled) {
        setInternalOpen(next);
      }
      if (!next) {
        setDragOffsetY(0);
      }
      playSound(next ? "open" : "close");
      onOpenChange?.(next);
    },
    [open, isControlled, playSound, onOpenChange],
  );

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  const contextValue = React.useMemo<DrawerContextValue>(
    () => ({
      open,
      setOpen,
      titleId,
      descriptionId,
      hasTitle,
      hasDescription,
      setHasTitle,
      setHasDescription,
      dragOffsetY,
      setDragOffsetY,
    }),
    [open, setOpen, titleId, descriptionId, hasTitle, hasDescription, dragOffsetY],
  );

  return <DrawerContext.Provider value={contextValue}>{children}</DrawerContext.Provider>;
}

export type DrawerTriggerProps = React.ComponentPropsWithRef<"button">;

export function DrawerTrigger({
  type = "button",
  onClick,
  className,
  ref,
  ...props
}: DrawerTriggerProps) {
  const { open, setOpen } = useDrawerContext("DrawerTrigger");

  return (
    <button
      ref={ref}
      type={type}
      aria-expanded={open}
      data-slot="drawer-trigger"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(true);
      }}
      className={cn(className)}
      {...props}
    />
  );
}

export interface DrawerPortalProps {
  children: React.ReactNode;
}

export function DrawerPortal({ children }: DrawerPortalProps) {
  const { open } = useDrawerContext("DrawerPortal");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(children, document.body);
}

export type DrawerBackdropProps = React.ComponentPropsWithRef<"button">;

export function DrawerBackdrop({
  className,
  onClick,
  ref,
  ...props
}: DrawerBackdropProps) {
  const { setOpen } = useDrawerContext("DrawerBackdrop");

  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      data-slot="drawer-backdrop"
      aria-label="Close drawer"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(false);
      }}
      className={cn(
        "nb-dialog-backdrop fixed inset-0 z-50 border-0 bg-black/60 p-0",
        className,
      )}
      {...props}
    />
  );
}

export type DrawerPopupProps = React.ComponentPropsWithRef<"div">;

export function DrawerPopup({
  className,
  style,
  children,
  ref,
  ...props
}: DrawerPopupProps) {
  const { titleId, descriptionId, hasTitle, hasDescription, dragOffsetY } =
    useDrawerContext("DrawerPopup");

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      data-slot="drawer-popup"
      data-state="open"
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] w-full flex-col overflow-hidden",
        "border-t-[length:var(--nb-border-width)] border-x-[length:var(--nb-border-width)] border-[var(--nb-border)]",
        "bg-[var(--nb-surface)] text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
        "shadow-[0_calc(var(--nb-shadow-offset)*-1)_0_0_var(--nb-shadow-color)]",
        "sm:max-w-2xl",
        className,
      )}
      style={{
        transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface DrawerHandleProps extends React.ComponentPropsWithRef<"div"> {
  /** Vertical drag distance (px) required to dismiss. Defaults to 72. */
  dismissThreshold?: number;
}

export function DrawerHandle({
  dismissThreshold = 72,
  className,
  onPointerDown,
  ref,
  ...props
}: DrawerHandleProps) {
  const { setOpen, setDragOffsetY } = useDrawerContext("DrawerHandle");
  const cleanupRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;

    const startY = event.clientY;
    let latestDelta = 0;

    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Safe fallback when pointer capture is unavailable.
    }

    const handleMove = (moveEvent: PointerEvent) => {
      latestDelta = Math.max(0, moveEvent.clientY - startY);
      setDragOffsetY(latestDelta);
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
      cleanupRef.current = null;
    };

    const handleUp = () => {
      cleanup();
      if (latestDelta > dismissThreshold) {
        setOpen(false);
      } else {
        setDragOffsetY(0);
      }
    };

    const handleCancel = () => {
      cleanup();
      setDragOffsetY(0);
    };

    cleanupRef.current?.();
    cleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
  };

  return (
    <div
      ref={ref}
      data-slot="drawer-handle"
      aria-label="Drag down to close"
      onPointerDown={handlePointerDown}
      className={cn(
        "flex w-full shrink-0 cursor-grab items-center justify-center gap-1 py-2.5",
        "touch-none select-none active:cursor-grabbing",
        "bg-[var(--nb-surface)] hover:bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={cn(
            "h-1.5 border border-[var(--nb-border)]",
            idx === 2 ? "w-4 bg-[var(--nb-accent)]" : "w-2.5 bg-[var(--nb-muted)]",
          )}
        />
      ))}
    </div>
  );
}

export interface DrawerHeaderProps extends React.ComponentPropsWithRef<"div"> {
  /** Renders the compact pixel close button on the right edge. Defaults to true. */
  showClose?: boolean;
  /** Accessible label for the close button. */
  closeLabel?: string;
}

export function DrawerHeader({
  showClose = true,
  closeLabel = "Close drawer",
  className,
  children,
  ref,
  ...props
}: DrawerHeaderProps) {
  const { setOpen } = useDrawerContext("DrawerHeader");

  return (
    <div
      ref={ref}
      data-slot="drawer-header"
      className={cn(
        "flex items-start justify-between gap-3 px-4 py-2.5",
        "border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      {showClose && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={() => setOpen(false)}
          className={cn(
            "nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center",
            "border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            "hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]",
          )}
        >
          <WindowCloseIcon size={12} />
        </button>
      )}
    </div>
  );
}

export type DrawerTitleProps = React.ComponentPropsWithRef<"h2">;

export function DrawerTitle({ className, ref, ...props }: DrawerTitleProps) {
  const { titleId, setHasTitle } = useDrawerContext("DrawerTitle");

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      ref={ref}
      id={titleId}
      data-slot="drawer-title"
      className={cn("nb-font-display text-base font-bold leading-tight tracking-wide", className)}
      {...props}
    />
  );
}

export type DrawerDescriptionProps = React.ComponentPropsWithRef<"p">;

export function DrawerDescription({ className, ref, ...props }: DrawerDescriptionProps) {
  const { descriptionId, setHasDescription } = useDrawerContext("DrawerDescription");

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      ref={ref}
      id={descriptionId}
      data-slot="drawer-description"
      className={cn("text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm", className)}
      {...props}
    />
  );
}

export type DrawerBodyProps = React.ComponentPropsWithRef<"div">;

export function DrawerBody({ className, ref, ...props }: DrawerBodyProps) {
  return (
    <div
      ref={ref}
      data-slot="drawer-body"
      className={cn("flex-1 overflow-y-auto px-4 py-3 text-sm", className)}
      {...props}
    />
  );
}

export type DrawerFooterProps = React.ComponentPropsWithRef<"div">;

export function DrawerFooter({ className, ref, ...props }: DrawerFooterProps) {
  return (
    <div
      ref={ref}
      data-slot="drawer-footer"
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 px-4 py-3",
        "border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    />
  );
}

export type DrawerCloseProps = React.ComponentPropsWithRef<"button">;

export function DrawerClose({
  type = "button",
  onClick,
  className,
  ref,
  ...props
}: DrawerCloseProps) {
  const { setOpen } = useDrawerContext("DrawerClose");

  return (
    <button
      ref={ref}
      type={type}
      data-slot="drawer-close"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(false);
      }}
      className={cn(className)}
      {...props}
    />
  );
}
