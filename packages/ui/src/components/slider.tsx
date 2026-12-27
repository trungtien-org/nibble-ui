/**
 * @registry
 * name="slider"
 * type="ui"
 * title="Slider"
 * description="Accessible pixel slider powered by Base UI with sharp square thumb, optional segmented track, and live value readout."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "../lib/cn";

export interface SliderProps
  extends Omit<
    React.ComponentPropsWithRef<"div">,
    "value" | "defaultValue" | "onChange" | "children"
  > {
  /** Controlled numeric value. */
  value?: number;
  /** Uncontrolled initial numeric value. */
  defaultValue?: number;
  /** Called whenever the slider value changes. */
  onValueChange?: (value: number) => void;
  /** Minimum value. Defaults to 0. */
  min?: number;
  /** Maximum value. Defaults to 100. */
  max?: number;
  /** Step increment. Defaults to 1. */
  step?: number;
  /** Disables interaction. */
  disabled?: boolean;
  /** Optional visible & accessible label rendered above the track. */
  label?: string;
  /** Displays the current numeric value next to the label. */
  showValue?: boolean;
  /** Renders discrete pixel cells inside the track. Defaults to false. */
  segmented?: boolean;
  /** Number of discrete cells when segmented is true. Defaults to 12. */
  segments?: number;
}

export function Slider({
  className,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  label,
  showValue = false,
  segmented = false,
  segments = 12,
  ref,
  ...props
}: SliderProps) {
  const safeMax = Number.isFinite(max) && max > min ? max : min + 100;
  const clampedInitial = Math.min(safeMax, Math.max(min, defaultValue ?? min));
  const [internalValue, setInternalValue] = React.useState<number>(clampedInitial);

  const currentValue =
    value !== undefined
      ? Math.min(safeMax, Math.max(min, value))
      : Math.min(safeMax, Math.max(min, internalValue));

  const ratio = (currentValue - min) / (safeMax - min);
  const safeSegments = Math.max(1, Math.floor(segments));
  const filledSegments =
    currentValue <= min
      ? 0
      : currentValue >= safeMax
        ? safeSegments
        : Math.round(ratio * safeSegments);

  const handleValueChange = (next: number) => {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  };

  return (
    <BaseSlider.Root
      ref={ref}
      value={value !== undefined ? currentValue : undefined}
      defaultValue={value === undefined ? clampedInitial : undefined}
      onValueChange={handleValueChange}
      min={min}
      max={safeMax}
      step={step}
      disabled={disabled}
      data-segmented={segmented ? "true" : "false"}
      className={cn(
        "flex w-full flex-col gap-2 select-none",
        disabled && "opacity-55",
        className,
      )}
      {...props}
    >
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <BaseSlider.Label className="nb-font-display font-bold tracking-wide text-[var(--nb-fg)]">
              {label}
            </BaseSlider.Label>
          ) : (
            <span />
          )}
          {showValue && (
            <BaseSlider.Value className="nb-font-mono font-bold tabular-nums text-[var(--nb-muted)]" />
          )}
        </div>
      )}

      <BaseSlider.Control className="relative flex w-full touch-none items-center py-2">
        <BaseSlider.Track
          className={cn(
            "nb-inset relative h-4 w-full overflow-hidden",
            segmented && "flex items-stretch gap-1 p-0.5",
          )}
        >
          {segmented ? (
            Array.from({ length: safeSegments }, (_, index) => {
              const filled = index < filledSegments;
              return (
                <span
                  key={index}
                  data-segment=""
                  data-filled={filled ? "true" : "false"}
                  className={cn(
                    "h-full flex-1",
                    filled
                      ? "bg-[var(--nb-accent)]"
                      : "bg-[var(--nb-surface-alt)] opacity-35",
                  )}
                />
              );
            })
          ) : (
            <BaseSlider.Indicator className="h-full bg-[var(--nb-accent)]" />
          )}
        </BaseSlider.Track>
        <BaseSlider.Thumb
          aria-label={label}
          className={cn(
            "block h-5 w-5 shrink-0 cursor-pointer",
            "border-2 border-[var(--nb-border)] bg-[var(--nb-surface)]",
            "shadow-[2px_2px_0_0_var(--nb-shadow-color),inset_1px_1px_0_0_var(--nb-bevel-light),inset_-1px_-1px_0_0_var(--nb-bevel-dark)]",
            "data-[dragging]:translate-x-[1px] data-[dragging]:translate-y-[1px]",
            "data-[disabled]:cursor-not-allowed",
            "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
          )}
        />
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
