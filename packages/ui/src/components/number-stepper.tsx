/**
 * @registry
 * name="number-stepper"
 * type="ui"
 * title="Number Stepper"
 * description="Tactile pixel quantity stepper (- / value / +) with tabular-nums readout, press-and-hold auto-repeat, min/max clamping, and spinbutton keyboard support."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { MinusIcon, PlusIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type NumberStepperSize = "sm" | "md" | "lg";

export interface NumberStepperProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onChange"> {
  /** Controlled numeric value. */
  value?: number;
  /** Uncontrolled initial value. Defaults to 0 (clamped to min/max). */
  defaultValue?: number;
  /** Called whenever the value changes. */
  onValueChange?: (value: number) => void;
  /** Minimum allowed value. Defaults to 0. */
  min?: number;
  /** Maximum allowed value. Defaults to 99. */
  max?: number;
  /** Step increment per click or arrow key. Defaults to 1. */
  step?: number;
  /** Decimal precision for floating-point steps. */
  precision?: number;
  /** Optional compact unit label shown beside the number (e.g. "px", "HP", "%"). */
  unit?: string;
  /** Visual size preset. Defaults to "md". */
  size?: NumberStepperSize;
  /** Disables increment/decrement interaction. */
  disabled?: boolean;
  /** Prevents modification while keeping focusable readout. */
  readOnly?: boolean;
  /** Enables continuous stepping when holding +/- buttons. Defaults to true. */
  holdToRepeat?: boolean;
  /** Plays 8-bit click/error sound cues. Defaults to true. */
  sound?: boolean;
  /** Accessible label for the spinbutton. */
  "aria-label"?: string;
  /** Accessible label for the decrement button. */
  decrementLabel?: string;
  /** Accessible label for the increment button. */
  incrementLabel?: string;
}

const SIZE_STYLES: Record<
  NumberStepperSize,
  { btn: string; value: string; icon: number }
> = {
  sm: { btn: "h-7 w-7 text-xs", value: "min-w-10 px-2 text-xs", icon: 12 },
  md: { btn: "h-9 w-9 text-sm", value: "min-w-14 px-3 text-sm", icon: 14 },
  lg: { btn: "h-11 w-11 text-base", value: "min-w-16 px-4 text-base", icon: 16 },
};

function inferPrecision(step: number, explicit?: number): number {
  if (explicit !== undefined) return Math.max(0, explicit);
  const text = String(step);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
}

function clampAndRound(
  raw: number,
  min: number,
  max: number,
  precision: number,
): number {
  const clamped = Math.min(max, Math.max(min, raw));
  const factor = 10 ** precision;
  return Math.round(clamped * factor) / factor;
}

export function NumberStepper({
  value,
  defaultValue = 0,
  onValueChange,
  min = 0,
  max = 99,
  step = 1,
  precision,
  unit,
  size = "md",
  disabled = false,
  readOnly = false,
  holdToRepeat = true,
  sound = true,
  "aria-label": ariaLabel = "Number stepper",
  decrementLabel = "Decrease value",
  incrementLabel = "Increase value",
  className,
  ref,
  ...props
}: NumberStepperProps) {
  const { playSound } = usePixelSound();
  const decimals = inferPrecision(step, precision);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(() =>
    clampAndRound(defaultValue, min, max, decimals),
  );

  const currentValue = clampAndRound(
    isControlled ? value : internalValue,
    min,
    max,
    decimals,
  );
  const valueRef = React.useRef(currentValue);
  valueRef.current = currentValue;

  const holdTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const stopHold = React.useCallback(() => {
    if (holdTimeoutRef.current !== null) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }, []);

  React.useEffect(() => stopHold, [stopHold]);

  const commit = React.useCallback(
    (nextRaw: number) => {
      if (disabled || readOnly) return;
      const next = clampAndRound(nextRaw, min, max, decimals);
      if (next === valueRef.current) {
        if (sound) playSound("error");
        return;
      }
      valueRef.current = next;
      if (!isControlled) setInternalValue(next);
      if (sound) playSound("click");
      onValueChange?.(next);
    },
    [disabled, readOnly, min, max, decimals, isControlled, sound, playSound, onValueChange],
  );

  const stepBy = React.useCallback(
    (delta: number) => {
      commit(valueRef.current + delta);
    },
    [commit],
  );

  const startHold = (direction: -1 | 1) => {
    if (!holdToRepeat || disabled || readOnly) return;
    stopHold();
    holdTimeoutRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        const next = clampAndRound(
          valueRef.current + direction * step,
          min,
          max,
          decimals,
        );
        if (next === valueRef.current) {
          stopHold();
          return;
        }
        commit(next);
      }, 75);
    }, 380);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || readOnly) return;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      stepBy(step);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepBy(-step);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      stepBy(step * 10);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      stepBy(-step * 10);
    } else if (event.key === "Home") {
      event.preventDefault();
      commit(min);
    } else if (event.key === "End") {
      event.preventDefault();
      commit(max);
    }
  };

  const atMin = currentValue <= min;
  const atMax = currentValue >= max;
  const styles = SIZE_STYLES[size];
  const formatted =
    decimals > 0 ? currentValue.toFixed(decimals) : String(currentValue);

  return (
    <div
      ref={ref}
      data-slot="number-stepper"
      data-size={size}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "nb-surface inline-flex items-stretch bg-[var(--nb-surface)]",
        disabled && "opacity-55",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        aria-label={decrementLabel}
        disabled={disabled || readOnly || atMin}
        onClick={() => stepBy(-step)}
        onPointerDown={(e) => {
          if (e.button === 0) startHold(-1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className={cn(
          "nb-tactile-chip nb-touch-target inline-flex shrink-0 items-center justify-center",
          "nb-stepper-divider border-r-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
          "[@media(hover:hover)]:hover:bg-[var(--nb-accent)] [@media(hover:hover)]:hover:text-[var(--nb-accent-fg)]",
          "disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[var(--nb-surface-alt)] disabled:hover:text-[var(--nb-fg)]",
          styles.btn,
        )}
      >
        <MinusIcon size={styles.icon} />
      </button>

      <div
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-valuenow={currentValue}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={unit ? `${formatted} ${unit}` : formatted}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        onKeyDown={handleKeyDown}
        data-slot="number-stepper-value"
        className={cn(
          "nb-font-mono inline-flex items-center justify-center gap-1 font-bold tabular-nums text-[var(--nb-fg)] select-none",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] focus-visible:-outline-offset-2",
          styles.value,
        )}
      >
        <span>{formatted}</span>
        {unit && (
          <span className="text-[10px] font-semibold uppercase text-[var(--nb-muted)]">
            {unit}
          </span>
        )}
      </div>

      <button
        type="button"
        aria-label={incrementLabel}
        disabled={disabled || readOnly || atMax}
        onClick={() => stepBy(step)}
        onPointerDown={(e) => {
          if (e.button === 0) startHold(1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className={cn(
          "nb-tactile-chip nb-touch-target inline-flex shrink-0 items-center justify-center",
          "nb-stepper-divider border-l-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
          "[@media(hover:hover)]:hover:bg-[var(--nb-accent)] [@media(hover:hover)]:hover:text-[var(--nb-accent-fg)]",
          "disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[var(--nb-surface-alt)] disabled:hover:text-[var(--nb-fg)]",
          styles.btn,
        )}
      >
        <PlusIcon size={styles.icon} />
      </button>
    </div>
  );
}
