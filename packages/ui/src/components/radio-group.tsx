/**
 * @registry
 * name="radio-group"
 * type="ui"
 * title="Radio Group & Segmented Control"
 * description="Accessible Base UI RadioGroup (default & card modes) and keyboard-navigable SegmentedControl in multi-era pixel styling."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/*                                 RadioGroup                                 */
/* -------------------------------------------------------------------------- */

export type RadioGroupVariant = "default" | "card";

interface RadioGroupContextValue {
  variant: RadioGroupVariant;
  sound: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({
  variant: "default",
  sound: true,
});

export interface RadioGroupProps<Value = string>
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseRadioGroup>, "onValueChange"> {
  /** Layout direction of items. Defaults to "vertical". */
  orientation?: "vertical" | "horizontal";
  /** Visual variant inherited by child RadioGroupItem elements. Defaults to "default". */
  variant?: RadioGroupVariant;
  /** Plays 8-bit toggle sound when selection changes. Defaults to true. */
  sound?: boolean;
  /** Called when the selected radio value changes. */
  onValueChange?: (value: Value, eventDetails: Parameters<NonNullable<React.ComponentPropsWithoutRef<typeof BaseRadioGroup>["onValueChange"]>>[1]) => void;
  /** Ref forwarded to the group element. */
  ref?: React.Ref<HTMLDivElement>;
}

export function RadioGroup<Value = string>({
  className,
  orientation = "vertical",
  variant = "default",
  sound = true,
  onValueChange,
  children,
  ref,
  ...props
}: RadioGroupProps<Value>) {
  const { playSound } = usePixelSound();

  const contextValue = React.useMemo<RadioGroupContextValue>(
    () => ({ variant, sound }),
    [variant, sound],
  );

  const handleValueChange: NonNullable<
    React.ComponentPropsWithoutRef<typeof BaseRadioGroup>["onValueChange"]
  > = (nextValue, eventDetails) => {
    if (sound) {
      playSound("toggle");
    }
    onValueChange?.(nextValue as Value, eventDetails);
  };

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <BaseRadioGroup
        ref={ref}
        data-slot="radio-group"
        data-variant={variant}
        data-orientation={orientation}
        onValueChange={handleValueChange}
        className={cn(
          "flex gap-2.5",
          orientation === "vertical" ? "flex-col" : "flex-row flex-wrap",
          className,
        )}
        {...props}
      >
        {children}
      </BaseRadioGroup>
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseRadio.Root>, "children"> {
  /** Primary option label. */
  label?: React.ReactNode;
  /** Secondary helper description shown under the label. */
  description?: React.ReactNode;
  /** Optional leading icon rendered in card mode (or beside label). */
  icon?: React.ReactNode;
  /** Optional badge rendered on the trailing side of the label. */
  badge?: React.ReactNode;
  /** Overrides group visual variant ("default" | "card"). */
  variant?: RadioGroupVariant;
  /** Custom children rendered as label content when label is omitted. */
  children?: React.ReactNode;
  /** Ref forwarded to the radio root element. */
  ref?: React.Ref<HTMLElement>;
}

export function RadioGroupItem({
  label,
  description,
  icon,
  badge,
  variant,
  className,
  children,
  disabled,
  ref,
  ...props
}: RadioGroupItemProps) {
  const ctx = React.useContext(RadioGroupContext);
  const resolvedVariant = variant ?? ctx.variant;
  const content = label ?? children;

  const indicator = (
    <span
      aria-hidden="true"
      className={cn(
        "nb-inset relative inline-flex h-5 w-5 shrink-0 items-center justify-center bg-[var(--nb-surface)]",
        "group-data-[checked]:border-[var(--nb-accent)] group-data-[checked]:bg-[var(--nb-accent)]",
      )}
    >
      <BaseRadio.Indicator className="flex items-center justify-center">
        <span className="block h-2 w-2 bg-[var(--nb-accent-fg)]" />
      </BaseRadio.Indicator>
    </span>
  );

  if (resolvedVariant === "card") {
    return (
      <BaseRadio.Root
        ref={ref}
        disabled={disabled}
        data-slot="radio-group-item"
        data-variant="card"
        className={cn(
          "group nb-frame nb-interactive flex w-full items-start justify-between gap-3 p-3 text-left",
          "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
          "data-[checked]:border-[var(--nb-accent)] data-[checked]:bg-[var(--nb-surface-alt)]",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
          "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
          className,
        )}
        {...props}
      >
        <span className="flex min-w-0 flex-1 items-start gap-2.5">
          {icon && (
            <span className="mt-0.5 inline-flex shrink-0 text-[var(--nb-accent)]">
              {icon}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              {content && (
                <span className="nb-font-display text-sm font-bold leading-tight text-[var(--nb-fg)]">
                  {content}
                </span>
              )}
              {badge && <span className="shrink-0">{badge}</span>}
            </span>
            {description && (
              <span className="text-xs leading-snug text-[var(--nb-muted)]">
                {description}
              </span>
            )}
          </span>
        </span>
        <span className="mt-0.5 shrink-0">{indicator}</span>
      </BaseRadio.Root>
    );
  }

  return (
    <BaseRadio.Root
      ref={ref}
      disabled={disabled}
      data-slot="radio-group-item"
      data-variant="default"
      className={cn(
        "group nb-interactive inline-flex items-start gap-2.5 text-left",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      <span className="mt-0.5 shrink-0">{indicator}</span>
      {(content || description) && (
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-1.5">
            {content && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold leading-snug text-[var(--nb-fg)]">
                {icon}
                {content}
              </span>
            )}
            {badge}
          </span>
          {description && (
            <span className="text-xs leading-snug text-[var(--nb-muted)]">
              {description}
            </span>
          )}
        </span>
      )}
    </BaseRadio.Root>
  );
}

/* -------------------------------------------------------------------------- */
/*                              SegmentedControl                              */
/* -------------------------------------------------------------------------- */

export type SegmentedControlSize = "sm" | "md";

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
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
  ariaLabel?: string;
  /** Extra classes applied to the outer track. */
  className?: string;
}

const SEGMENT_SIZE_CLASSES: Record<SegmentedControlSize, string> = {
  sm: "min-h-7 px-2.5 text-xs",
  md: "min-h-9 px-3.5 text-sm",
};

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  size = "md",
  fullWidth = false,
  disabled = false,
  sound = true,
  ariaLabel = "Segmented control",
  className,
}: SegmentedControlProps) {
  const { playSound } = usePixelSound();
  const isControlled = value !== undefined;
  const firstEnabled = options.find((opt) => !opt.disabled)?.value ?? "";
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? firstEnabled,
  );
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const selectedValue = isControlled ? value : internalValue;

  const selectValue = (nextValue: string, focusIndex?: number) => {
    if (disabled) return;
    if (nextValue !== selectedValue) {
      if (!isControlled) setInternalValue(nextValue);
      if (sound) playSound("toggle");
      onChange?.(nextValue);
    }
    if (focusIndex !== undefined) {
      buttonRefs.current[focusIndex]?.focus();
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLButtonElement>) => {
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
        enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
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

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-slot="segmented-control"
      data-size={size}
      className={cn(
        "nb-inset inline-flex max-w-full flex-wrap items-center gap-1 bg-[var(--nb-surface-alt)]! p-1",
        fullWidth && "flex w-full",
        className,
      )}
    >
      {options.map((option, index) => {
        const isSelected = option.value === selectedValue;
        const isDisabled = disabled || Boolean(option.disabled);
        const tabIndex =
          isDisabled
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
              "nb-interactive nb-font-display inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-bold leading-none select-none",
              "border-2 border-transparent text-[var(--nb-muted)]",
              "hover:text-[var(--nb-fg)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
              SEGMENT_SIZE_CLASSES[size],
              fullWidth && "min-w-0 flex-1",
              isSelected &&
                "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] hover:text-[var(--nb-accent-fg)]",
            )}
          >
            {option.icon && <span className="inline-flex shrink-0">{option.icon}</span>}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
