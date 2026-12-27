/**
 * @registry
 * name="arcade-dock"
 * type="block"
 * title="Arcade Dock"
 * description="Pixel icon launcher dock with stepped magnification (1x / 1.15x / 1.35x), crisp pixel tooltip labels, active dot indicator, keyboard navigation, and inline/bottom placement."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface ArcadeDockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface ArcadeDockProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onSelect"> {
  items: ArcadeDockItem[];
  activeId?: string;
  defaultActiveId?: string;
  onSelect?: (item: ArcadeDockItem) => void;
  magnification?: boolean;
  position?: "inline" | "bottom";
  ariaLabel?: string;
  className?: string;
}

function getSteppedScale(
  index: number,
  hoveredIndex: number | null,
  enabled: boolean,
): number {
  if (!enabled || hoveredIndex === null) return 1;
  const dist = Math.abs(index - hoveredIndex);
  if (dist === 0) return 1.35;
  if (dist === 1) return 1.15;
  return 1;
}

/**
 * Stepped-magnification pixel dock with tooltip labels, active indicator, and keyboard navigation.
 */
export function ArcadeDock({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  onSelect,
  magnification = true,
  position = "inline",
  ariaLabel = "Arcade dock",
  className,
  ...rest
}: ArcadeDockProps) {
  const { playSound } = usePixelSound();
  const [internalActiveId, setInternalActiveId] = React.useState<string | undefined>(
    defaultActiveId ?? items[0]?.id,
  );
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const activeId = controlledActiveId ?? internalActiveId;

  const handleSelect = (item: ArcadeDockItem) => {
    if (item.disabled) return;
    playSound("click");
    if (controlledActiveId === undefined) {
      setInternalActiveId(item.id);
    }
    onSelect?.(item);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = items.length;
    if (count === 0) return;

    let targetIndex: number | null = null;
    if (event.key === "ArrowRight") {
      targetIndex = (index + 1) % count;
    } else if (event.key === "ArrowLeft") {
      targetIndex = (index - 1 + count) % count;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = count - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      buttonRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <nav
      data-nibble-block="arcade-dock"
      data-position={position}
      data-magnification={magnification ? "true" : "false"}
      aria-label={ariaLabel}
      onMouseLeave={() => setHoveredIndex(null)}
      className={cn(
        "nb-frame inline-flex items-end gap-2 bg-[var(--nb-surface)] px-3 pt-2.5 pb-2 text-[var(--nb-fg)]",
        position === "bottom" && "fixed bottom-4 left-1/2 z-40 -translate-x-1/2",
        className,
      )}
      {...rest}
    >
      {items.map((item, idx) => {
        const isActive = activeId === item.id;
        const isHovered = hoveredIndex === idx;
        const scale = getSteppedScale(idx, hoveredIndex, magnification);

        return (
          <div
            key={item.id}
            className="relative flex flex-col items-center gap-1"
          >
            {/* Pixel Tooltip */}
            {isHovered && (
              <div
                data-slot="dock-tooltip"
                role="tooltip"
                className="nb-surface nb-font-display pointer-events-none absolute -top-9 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap bg-[var(--nb-fg)] px-2 py-0.5 text-[11px] font-bold leading-tight text-[var(--nb-bg)]"
              >
                {item.label}
              </div>
            )}

            {/* Icon Button */}
            <button
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              disabled={item.disabled}
              data-slot="dock-item"
              data-item-id={item.id}
              data-active={isActive ? "true" : "false"}
              data-scale={String(scale)}
              aria-label={item.label}
              aria-current={isActive ? "true" : undefined}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => {
                if (!item.disabled) {
                  setHoveredIndex(idx);
                  playSound("hover");
                }
              }}
              onFocus={() => {
                if (!item.disabled) {
                  setHoveredIndex(idx);
                }
              }}
              onBlur={() => setHoveredIndex(null)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "nb-surface nb-interactive relative inline-flex h-11 w-11 origin-bottom items-center justify-center p-0 transition-transform duration-100",
                isActive
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]",
              )}
              style={{
                transform: `scale(${scale})`,
                transitionTimingFunction: "steps(2, end)",
              }}
            >
              <span className="inline-flex items-center justify-center" aria-hidden="true">
                {item.icon}
              </span>

              {item.badge !== undefined && (
                <span
                  data-slot="dock-badge"
                  className="nb-font-mono absolute -top-1.5 -right-1.5 inline-flex min-w-[1.1rem] items-center justify-center border border-[var(--nb-border)] bg-[var(--nb-danger)] px-1 text-[9px] font-bold leading-tight text-white tabular-nums"
                >
                  {item.badge}
                </span>
              )}
            </button>

            {/* Active Pixel Indicator */}
            <span
              data-slot="dock-indicator"
              aria-hidden="true"
              className={cn(
                "h-1 w-2 transition-opacity",
                isActive
                  ? "bg-[var(--nb-accent)] opacity-100"
                  : "bg-[var(--nb-muted)] opacity-0",
              )}
            />
          </div>
        );
      })}
    </nav>
  );
}
