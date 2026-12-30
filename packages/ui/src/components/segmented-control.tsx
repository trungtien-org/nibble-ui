/**
 * @registry
 * name="segmented-control"
 * type="ui"
 * title="Segmented Control"
 * description="Multi-era pixel segmented control with a transform-driven sliding indicator (no mount slide), arrow-key roving focus, and reduced-motion support."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useNibble, usePixelSound } from "../provider/NibbleProvider";

export type SegmentedControlSize = "sm" | "md" | "lg";

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  /** Selectable options rendered as pixel segments. */
  options: SegmentedControlOption[];
  /** Controlled active option value. */
  value?: string;
  /** Initial active value for uncontrolled usage. */
  defaultValue?: string;
  /** Called when the selected segment changes. */
  onValueChange?: (value: string) => void;
  /** Backwards-compatible alias for onValueChange. */
  onChange?: (value: string) => void;
  /** Visual density preset. Defaults to "md". */
  size?: SegmentedControlSize;
  /** Expands segments to share container width equally. */
  fullWidth?: boolean;
  /** Disables the entire control. */
  disabled?: boolean;
  /** Plays 8-bit toggle sound on selection. Defaults to true. */
  sound?: boolean;
  /** Accessible label for the segmented radiogroup. */
  "aria-label"?: string;
  /** Backwards-compatible alias for aria-label. */
  ariaLabel?: string;
  /** Extra classes applied to the outer track. */
  className?: string;
}

const SEGMENT_SIZE_CLASSES: Record<SegmentedControlSize, string> = {
  sm: "min-h-7 px-2.5 text-xs",
  md: "min-h-9 px-3.5 text-sm",
  lg: "min-h-11 px-4 text-sm",
};

interface IndicatorRect {
  x: number;
  width: number;
  height: number;
  y: number;
  ready: boolean;
}

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  onChange,
  size = "md",
  fullWidth = false,
  disabled = false,
  sound = true,
  "aria-label": ariaLabelProp,
  ariaLabel,
  className,
}: SegmentedControlProps) {
  const { playSound } = usePixelSound();
  const { reducedMotion } = useNibble();
  const isControlled = value !== undefined;
  const firstEnabled = options.find((opt) => !opt.disabled)?.value ?? "";
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? firstEnabled,
  );
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const hasMountedRef = React.useRef(false);
  const [animateIndicator, setAnimateIndicator] = React.useState(false);
  const [indicator, setIndicator] = React.useState<IndicatorRect>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const selectedValue = isControlled ? value : internalValue;
  const activeIndex = options.findIndex((opt) => opt.value === selectedValue);

  const measureIndicator = React.useCallback((shouldAnimate: boolean) => {
    const activeBtn = activeIndex >= 0 ? buttonRefs.current[activeIndex] : null;
    if (!activeBtn) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    const nextWidth = activeBtn.offsetWidth;
    const nextHeight = activeBtn.offsetHeight;
    if (nextWidth <= 0 || nextHeight <= 0) {
      return;
    }

    setAnimateIndicator(shouldAnimate && !reducedMotion);
    setIndicator({
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      width: nextWidth,
      height: nextHeight,
      ready: true,
    });
  }, [activeIndex, reducedMotion]);

  React.useLayoutEffect(() => {
    const shouldAnimate = hasMountedRef.current;
    measureIndicator(shouldAnimate);
    hasMountedRef.current = true;
  }, [measureIndicator, options.length, size, fullWidth]);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      measureIndicator(false);
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureIndicator]);

  const selectValue = (nextValue: string, focusIndex?: number) => {
    if (disabled) return;
    if (nextValue !== selectedValue) {
      if (!isControlled) setInternalValue(nextValue);
      if (sound) playSound("toggle");
      onValueChange?.(nextValue);
      onChange?.(nextValue);
    }
    if (focusIndex !== undefined) {
      buttonRefs.current[focusIndex]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (disabled) return;
    const enabledIndices = options
      .map((opt, i) => (opt.disabled ? -1 : i))
      .filter((i) => i !== -1);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let targetIndex: number | undefined;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      targetIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      targetIndex =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (event.key === "Home") {
      event.preventDefault();
      targetIndex = enabledIndices[0];
    } else if (event.key === "End") {
      event.preventDefault();
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex !== undefined) {
      selectValue(options[targetIndex].value, targetIndex);
    }
  };

  const activeTabIndex = options.findIndex(
    (opt) => opt.value === selectedValue && !opt.disabled,
  );
  const fallbackTabIndex = options.findIndex((opt) => !opt.disabled);
  const resolvedAriaLabel = ariaLabelProp ?? ariaLabel ?? "Segmented control";

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={resolvedAriaLabel}
      data-slot="segmented-control"
      data-size={size}
      className={cn(
        "nb-inset relative inline-flex max-w-full flex-wrap items-center gap-1 bg-[var(--nb-surface-alt)]! p-1",
        fullWidth && "flex w-full",
        className,
      )}
    >
      {indicator.ready && (
        <span
          aria-hidden="true"
          data-slot="segmented-control-indicator"
          data-animated={animateIndicator ? "true" : "false"}
          className={cn(
            "nb-seg-indicator pointer-events-none absolute top-0 left-0 z-0 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
            "motion-reduce:transition-none",
          )}
          style={{
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
            transition: animateIndicator
              ? "transform var(--nb-dur-glide) var(--nb-ease-glide), width var(--nb-dur-glide) var(--nb-ease-glide)"
              : "none",
          }}
        />
      )}

      {options.map((option, index) => {
        const isSelected = option.value === selectedValue;
        const isDisabled = disabled || Boolean(option.disabled);
        const tabIndex = isDisabled
          ? -1
          : activeTabIndex >= 0
            ? index === activeTabIndex
              ? 0
              : -1
            : index === fallbackTabIndex
              ? 0
              : -1;

        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isDisabled}
            tabIndex={tabIndex}
            data-slot="segmented-control-option"
            data-state={isSelected ? "active" : "inactive"}
            onClick={() => selectValue(option.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={cn(
              "nb-font-display nb-touch-target relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-bold leading-none select-none",
              "border-2 border-transparent transition-colors duration-[var(--nb-dur-fast)] motion-reduce:transition-none",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
              SEGMENT_SIZE_CLASSES[size],
              fullWidth && "min-w-0 flex-1",
              isSelected
                ? indicator.ready
                  ? "text-[var(--nb-accent-fg)]"
                  : "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                : "text-[var(--nb-muted)] hover:text-[var(--nb-fg)]",
            )}
          >
            {option.icon && (
              <span className="inline-flex shrink-0" aria-hidden="true">
                {option.icon}
              </span>
            )}
            <span className="truncate">{option.label}</span>
            {option.badge && (
              <span className="nb-font-mono shrink-0 text-[10px] tabular-nums opacity-85">
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
