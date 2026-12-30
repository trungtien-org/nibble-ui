/**
 * @registry
 * name="hover-card"
 * type="ui"
 * title="Hover Card"
 * description="Floating pixel preview card shown on hover or keyboard focus with viewport clamping."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

interface HoverCardContextValue {
  open: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentId: string;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  closeNow: () => void;
  cancelClose: () => void;
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(null);

function useHoverCardContext(component: string): HoverCardContextValue {
  const ctx = React.useContext(HoverCardContext);
  if (!ctx) {
    throw new Error(`<${component}> must be used within <HoverCard>.`);
  }
  return ctx;
}

export interface HoverCardProps {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. Defaults to false. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Delay before opening on pointer enter (ms). Defaults to 180. */
  openDelay?: number;
  /** Delay before closing after pointer leave or blur (ms). Defaults to 140. */
  closeDelay?: number;
  children: React.ReactNode;
}

export function HoverCard({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 180,
  closeDelay = 140,
  children,
}: HoverCardProps) {
  const { playSound } = usePixelSound();
  const contentId = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const openTimerRef = React.useRef<number | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);

  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const open = isControlled ? controlledOpen : internalOpen;

  const clearTimers = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (next === open) return;
      if (!isControlled) {
        setInternalOpen(next);
      }
      if (next) playSound("hover");
      onOpenChange?.(next);
    },
    [open, isControlled, playSound, onOpenChange],
  );

  const scheduleOpen = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (open) return;
    if (openTimerRef.current !== null) return;
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      setOpen(true);
    }, openDelay);
  }, [open, openDelay, setOpen]);

  const scheduleClose = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) return;
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setOpen(false);
    }, closeDelay);
  }, [closeDelay, setOpen]);

  const cancelClose = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeNow = React.useCallback(() => {
    clearTimers();
    setOpen(false);
  }, [clearTimers, setOpen]);

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeNow();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, closeNow]);

  const contextValue = React.useMemo<HoverCardContextValue>(
    () => ({
      open,
      triggerRef,
      contentId,
      scheduleOpen,
      scheduleClose,
      closeNow,
      cancelClose,
    }),
    [open, contentId, scheduleOpen, scheduleClose, closeNow, cancelClose],
  );

  return <HoverCardContext.Provider value={contextValue}>{children}</HoverCardContext.Provider>;
}

export type HoverCardTriggerProps = React.ComponentPropsWithRef<"span">;

export function HoverCardTrigger({
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ref,
  ...props
}: HoverCardTriggerProps) {
  const { open, triggerRef, contentId, scheduleOpen, scheduleClose } =
    useHoverCardContext("HoverCardTrigger");

  const assignRef = (node: HTMLSpanElement | null) => {
    triggerRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref && "current" in ref) {
      (ref as React.MutableRefObject<HTMLSpanElement | null>).current = node;
    }
  };

  return (
    <span
      ref={assignRef}
      data-slot="hover-card-trigger"
      data-state={open ? "open" : "closed"}
      aria-describedby={open ? contentId : undefined}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (!e.defaultPrevented) scheduleOpen();
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (!e.defaultPrevented) scheduleClose();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        if (!e.defaultPrevented) scheduleOpen();
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.defaultPrevented) scheduleClose();
      }}
      className={cn("inline-flex items-center", className)}
      {...props}
    />
  );
}

export interface HoverCardContentProps extends React.ComponentPropsWithRef<"div"> {
  /** Preferred side relative to trigger. Defaults to "bottom". */
  side?: "top" | "bottom";
  /** Horizontal alignment relative to trigger. Defaults to "center". */
  align?: "start" | "center" | "end";
  /** Gap between trigger and card (px). Defaults to 8. */
  sideOffset?: number;
}

const VIEWPORT_PADDING = 8;

export function HoverCardContent({
  side = "bottom",
  align = "center",
  sideOffset = 8,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  children,
  ref,
  ...props
}: HoverCardContentProps) {
  const { open, triggerRef, contentId, cancelClose, scheduleClose } =
    useHoverCardContext("HoverCardContent");
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const [position, setPosition] = React.useState<{ top: number; left: number; side: "top" | "bottom" }>({
    top: 0,
    left: VIEWPORT_PADDING,
    side,
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = React.useCallback(() => {
    const triggerEl = triggerRef.current;
    const cardEl = cardRef.current;
    if (!triggerEl || typeof window === "undefined") return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const cardRect = cardEl?.getBoundingClientRect();
    const cardWidth = cardRect && cardRect.width > 0 ? cardRect.width : 240;
    const cardHeight = cardRect && cardRect.height > 0 ? cardRect.height : 96;

    let rawLeft = triggerRect.left;
    if (align === "center") {
      rawLeft = triggerRect.left + triggerRect.width / 2 - cardWidth / 2;
    } else if (align === "end") {
      rawLeft = triggerRect.right - cardWidth;
    }

    const maxLeft = Math.max(VIEWPORT_PADDING, window.innerWidth - cardWidth - VIEWPORT_PADDING);
    const clampedLeft = Math.min(maxLeft, Math.max(VIEWPORT_PADDING, rawLeft));

    let resolvedSide: "top" | "bottom" = side;
    let rawTop =
      side === "bottom"
        ? triggerRect.bottom + sideOffset
        : triggerRect.top - cardHeight - sideOffset;

    if (side === "bottom" && rawTop + cardHeight > window.innerHeight - VIEWPORT_PADDING) {
      const topCandidate = triggerRect.top - cardHeight - sideOffset;
      if (topCandidate >= VIEWPORT_PADDING) {
        resolvedSide = "top";
        rawTop = topCandidate;
      }
    } else if (side === "top" && rawTop < VIEWPORT_PADDING) {
      const bottomCandidate = triggerRect.bottom + sideOffset;
      if (bottomCandidate + cardHeight <= window.innerHeight - VIEWPORT_PADDING) {
        resolvedSide = "bottom";
        rawTop = bottomCandidate;
      }
    }

    const maxTop = Math.max(VIEWPORT_PADDING, window.innerHeight - cardHeight - VIEWPORT_PADDING);
    const clampedTop = Math.min(maxTop, Math.max(VIEWPORT_PADDING, rawTop));

    setPosition({ top: Math.round(clampedTop), left: Math.round(clampedLeft), side: resolvedSide });
  }, [triggerRef, side, align, sideOffset]);

  React.useLayoutEffect(() => {
    if (!open || !mounted) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, mounted, updatePosition]);

  if (!open || !mounted || typeof document === "undefined") {
    return null;
  }

  const assignRef = (node: HTMLDivElement | null) => {
    cardRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref && "current" in ref) {
      (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  };

  return createPortal(
    <div
      ref={assignRef}
      id={contentId}
      role="tooltip"
      data-slot="hover-card-content"
      data-state="open"
      data-side={position.side}
      data-align={align}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        cancelClose();
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        scheduleClose();
      }}
      className={cn(
        "nb-frame fixed z-50 w-64 max-w-[calc(100vw-16px)] p-3",
        "bg-[var(--nb-surface)] text-xs leading-relaxed text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] sm:text-sm",
        className,
      )}
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>,
    document.body,
  );
}
