/**
 * @registry
 * name="scroll-area"
 * type="ui"
 * title="Scroll Area"
 * description="Scrollable pixel container with a segmented scrollbar track and draggable pixel thumb."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends React.ComponentPropsWithRef<"div"> {
  /** Allowed scroll axes. Defaults to "vertical". */
  orientation?: ScrollAreaOrientation;
  /** Optional max-height applied to the inner scrollable viewport. */
  maxHeight?: number | string;
  /** Displays the custom segmented pixel scrollbar rail & thumb. Defaults to true. */
  showTrack?: boolean;
  /** Extra classes applied to the inner scrollable viewport element. */
  viewportClassName?: string;
}

interface ScrollMetrics {
  hasV: boolean;
  hasH: boolean;
  vThumbPct: number;
  vOffsetPct: number;
  hThumbPct: number;
  hOffsetPct: number;
}

const EMPTY_METRICS: ScrollMetrics = {
  hasV: false,
  hasH: false,
  vThumbPct: 100,
  vOffsetPct: 0,
  hThumbPct: 100,
  hOffsetPct: 0,
};

function computeMetrics(el: HTMLDivElement | null, orientation: ScrollAreaOrientation): ScrollMetrics {
  if (!el) return EMPTY_METRICS;

  const canV = orientation === "vertical" || orientation === "both";
  const canH = orientation === "horizontal" || orientation === "both";

  const hasV = canV && el.scrollHeight > el.clientHeight + 1;
  const hasH = canH && el.scrollWidth > el.clientWidth + 1;

  const vThumbPct = hasV ? Math.max(12, Math.min(100, (el.clientHeight / el.scrollHeight) * 100)) : 100;
  const vMaxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
  const vOffsetPct = hasV ? (el.scrollTop / vMaxScroll) * (100 - vThumbPct) : 0;

  const hThumbPct = hasH ? Math.max(12, Math.min(100, (el.clientWidth / el.scrollWidth) * 100)) : 100;
  const hMaxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
  const hOffsetPct = hasH ? (el.scrollLeft / hMaxScroll) * (100 - hThumbPct) : 0;

  return { hasV, hasH, vThumbPct, vOffsetPct, hThumbPct, hOffsetPct };
}

function scrollViewport(el: HTMLDivElement, options: { top?: number; left?: number }) {
  if (typeof el.scrollTo === "function") {
    el.scrollTo({ ...options, behavior: "smooth" });
  } else {
    if (options.top !== undefined) el.scrollTop = options.top;
    if (options.left !== undefined) el.scrollLeft = options.left;
  }
}

export function ScrollArea({
  orientation = "vertical",
  maxHeight,
  showTrack = true,
  viewportClassName,
  className,
  children,
  ref,
  ...props
}: ScrollAreaProps) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const trackYRef = React.useRef<HTMLDivElement | null>(null);
  const trackXRef = React.useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = React.useState<ScrollMetrics>(EMPTY_METRICS);
  const dragCleanupRef = React.useRef<(() => void) | null>(null);

  const syncMetrics = React.useCallback(() => {
    setMetrics(computeMetrics(viewportRef.current, orientation));
  }, [orientation]);

  React.useEffect(() => {
    syncMetrics();
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => syncMetrics());
    ro.observe(el);
    if (el.firstElementChild) {
      ro.observe(el.firstElementChild);
    }
    return () => ro.disconnect();
  }, [syncMetrics, children]);

  React.useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const handleTrackYClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).dataset.slot === "scroll-area-thumb-y") return;
    const viewport = viewportRef.current;
    const track = trackYRef.current;
    if (!viewport || !track) return;

    const rect = track.getBoundingClientRect();
    const ratio = rect.height > 0 ? Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) : 0;
    const maxScroll = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    scrollViewport(viewport, { top: ratio * maxScroll });
  };

  const handleTrackXClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).dataset.slot === "scroll-area-thumb-x") return;
    const viewport = viewportRef.current;
    const track = trackXRef.current;
    if (!viewport || !track) return;

    const rect = track.getBoundingClientRect();
    const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) : 0;
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    scrollViewport(viewport, { left: ratio * maxScroll });
  };

  const startThumbDrag = (axis: "y" | "x") => (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const viewport = viewportRef.current;
    const track = axis === "y" ? trackYRef.current : trackXRef.current;
    if (!viewport || !track) return;

    const trackRect = track.getBoundingClientRect();
    const startPos = axis === "y" ? event.clientY : event.clientX;
    const startScroll = axis === "y" ? viewport.scrollTop : viewport.scrollLeft;
    const trackLen = axis === "y" ? trackRect.height : trackRect.width;
    const contentLen = axis === "y" ? viewport.scrollHeight : viewport.scrollWidth;
    const viewLen = axis === "y" ? viewport.clientHeight : viewport.clientWidth;
    const maxScroll = Math.max(1, contentLen - viewLen);
    const thumbLen = Math.max(trackLen * 0.12, (viewLen / Math.max(1, contentLen)) * trackLen);
    const scrollableTrack = Math.max(1, trackLen - thumbLen);

    const handleMove = (moveEvent: PointerEvent) => {
      const currentPos = axis === "y" ? moveEvent.clientY : moveEvent.clientX;
      const delta = currentPos - startPos;
      const nextScroll = Math.max(0, Math.min(maxScroll, startScroll + (delta / scrollableTrack) * maxScroll));
      if (axis === "y") {
        viewport.scrollTop = nextScroll;
      } else {
        viewport.scrollLeft = nextScroll;
      }
      syncMetrics();
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      dragCleanupRef.current = null;
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  };

  const overflowClass =
    orientation === "both"
      ? "overflow-auto"
      : orientation === "horizontal"
        ? "overflow-x-auto overflow-y-hidden"
        : "overflow-y-auto overflow-x-hidden";

  const resolvedMaxHeight =
    maxHeight === undefined ? undefined : typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;

  return (
    <div
      ref={ref}
      data-slot="scroll-area"
      data-orientation={orientation}
      className={cn(
        "relative w-full max-w-full overflow-hidden",
        "border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)]",
        className,
      )}
      {...props}
    >
      <div
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        onScroll={syncMetrics}
        className={cn(
          "h-full w-full [&::-webkit-scrollbar]:hidden",
          overflowClass,
          showTrack && metrics.hasV && "pr-3.5",
          showTrack && metrics.hasH && "pb-3.5",
          viewportClassName,
        )}
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          maxHeight: resolvedMaxHeight,
        }}
      >
        {children}
      </div>

      {showTrack && metrics.hasV && (
        <div
          ref={trackYRef}
          data-slot="scroll-area-track-y"
          onMouseDown={handleTrackYClick}
          className={cn(
            "absolute right-0 top-0 z-10 w-3 cursor-pointer border-l-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
            metrics.hasH ? "bottom-3" : "bottom-0",
          )}
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent 0px, transparent 5px, color-mix(in srgb, var(--nb-border) 22%, transparent) 5px, color-mix(in srgb, var(--nb-border) 22%, transparent) 6px)",
          }}
        >
          <div
            data-slot="scroll-area-thumb-y"
            onPointerDown={startThumbDrag("y")}
            className="absolute inset-x-[1px] cursor-grab touch-none border border-[var(--nb-border)] bg-[var(--nb-muted)] transition-colors hover:bg-[var(--nb-accent)] active:cursor-grabbing active:bg-[var(--nb-accent)]"
            style={{
              height: `${metrics.vThumbPct}%`,
              top: `${metrics.vOffsetPct}%`,
            }}
          />
        </div>
      )}

      {showTrack && metrics.hasH && (
        <div
          ref={trackXRef}
          data-slot="scroll-area-track-x"
          onMouseDown={handleTrackXClick}
          className={cn(
            "absolute bottom-0 left-0 z-10 h-3 cursor-pointer border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
            metrics.hasV ? "right-3" : "right-0",
          )}
          style={{
            backgroundImage:
              "repeating-linear-gradient(to right, transparent 0px, transparent 5px, color-mix(in srgb, var(--nb-border) 22%, transparent) 5px, color-mix(in srgb, var(--nb-border) 22%, transparent) 6px)",
          }}
        >
          <div
            data-slot="scroll-area-thumb-x"
            onPointerDown={startThumbDrag("x")}
            className="absolute inset-y-[1px] cursor-grab touch-none border border-[var(--nb-border)] bg-[var(--nb-muted)] transition-colors hover:bg-[var(--nb-accent)] active:cursor-grabbing active:bg-[var(--nb-accent)]"
            style={{
              width: `${metrics.hThumbPct}%`,
              left: `${metrics.hOffsetPct}%`,
            }}
          />
        </div>
      )}

      {showTrack && metrics.hasV && metrics.hasH && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 z-10 h-3 w-3 border-l-[length:var(--nb-border-width)] border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)]"
        />
      )}
    </div>
  );
}
