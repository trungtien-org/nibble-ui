/**
 * @registry
 * name="pagination"
 * type="ui"
 * title="Pagination"
 * description="Pixel pagination control with previous/next buttons, smart ellipsis collapsing, and compact mode."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface PaginationProps
  extends Omit<React.ComponentPropsWithRef<"nav">, "onChange"> {
  /** Current 1-indexed active page. */
  page: number;
  /** Total number of pages (>= 1). */
  totalPages: number;
  /** Called whenever the user selects a new page. */
  onPageChange: (page: number) => void;
  /** Number of sibling pages shown on each side of the active page. */
  siblingCount?: number;
  /** Renders a compact Prev / "page / total" / Next layout. */
  compact?: boolean;
  /** Accessible label for the previous button. */
  prevLabel?: string;
  /** Accessible label for the next button. */
  nextLabel?: string;
}

type PageItem = number | "ellipsis-left" | "ellipsis-right";

function buildPageRange(
  current: number,
  total: number,
  siblingCount: number,
): PageItem[] {
  const safeTotal = Math.max(1, total);
  const totalNumbers = siblingCount * 2 + 5;
  if (safeTotal <= totalNumbers) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, safeTotal);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < safeTotal - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis-right", safeTotal];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightCount },
      (_, i) => safeTotal - rightCount + 1 + i,
    );
    return [1, "ellipsis-left", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i,
  );
  return [1, "ellipsis-left", ...middleRange, "ellipsis-right", safeTotal];
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblingCount = 1,
  compact = false,
  prevLabel = "Previous page",
  nextLabel = "Next page",
  className,
  ref,
  ...props
}: PaginationProps) {
  const { playSound } = usePixelSound();
  const safeTotal = Math.max(1, totalPages);
  const current = Math.min(Math.max(1, page), safeTotal);
  const items = React.useMemo(
    () => buildPageRange(current, safeTotal, siblingCount),
    [current, safeTotal, siblingCount],
  );

  const goTo = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), safeTotal);
    if (clamped === current) return;
    playSound("click");
    onPageChange(clamped);
  };

  const navBtnClass = cn(
    "nb-surface nb-interactive nb-font-display inline-flex h-8 min-w-8 items-center justify-center px-2 text-xs font-bold tabular-nums",
    "hover:bg-[var(--nb-surface-alt)]",
    "disabled:cursor-not-allowed disabled:opacity-45",
  );

  return (
    <nav
      ref={ref}
      aria-label="Pagination"
      data-slot="pagination"
      data-compact={compact ? "true" : undefined}
      className={cn("inline-flex flex-wrap items-center gap-1.5", className)}
      {...props}
    >
      <button
        type="button"
        onClick={() => goTo(current - 1)}
        disabled={current <= 1}
        aria-label={prevLabel}
        className={navBtnClass}
      >
        <ChevronLeftIcon size={12} />
      </button>

      {compact ? (
        <span
          data-slot="pagination-status"
          className="nb-font-mono px-2 text-xs font-bold tabular-nums text-[var(--nb-fg)]"
        >
          {current} / {safeTotal}
        </span>
      ) : (
        items.map((item) => {
          if (item === "ellipsis-left" || item === "ellipsis-right") {
            return (
              <span
                key={item}
                aria-hidden="true"
                className="nb-font-mono inline-flex h-8 min-w-6 items-center justify-center px-1 text-xs text-[var(--nb-muted)]"
              >
                ...
              </span>
            );
          }

          const isActive = item === current;
          return (
            <button
              key={item}
              type="button"
              onClick={() => goTo(item)}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Page ${item}`}
              className={cn(
                navBtnClass,
                isActive &&
                  "nb-frame bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]! hover:bg-[var(--nb-accent)]!",
              )}
            >
              {item}
            </button>
          );
        })
      )}

      <button
        type="button"
        onClick={() => goTo(current + 1)}
        disabled={current >= safeTotal}
        aria-label={nextLabel}
        className={navBtnClass}
      >
        <ChevronRightIcon size={12} />
      </button>
    </nav>
  );
}
