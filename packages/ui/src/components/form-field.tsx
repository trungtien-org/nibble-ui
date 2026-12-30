/**
 * @registry
 * name="form-field"
 * type="ui"
 * title="Form Field & Inputs"
 * description="Real-app form essentials: FormField wrapper with accessible error/description wiring, PasswordInput, SearchInput, and stepper NumberInput."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons,input"
 */

import * as React from "react";
import {
  EyeIcon,
  EyeOffIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import { Input, inputWrapperVariants, type InputProps } from "./input";

/* -------------------------------------------------------------------------- */
/*                                 FormField                                  */
/* -------------------------------------------------------------------------- */

export interface FormFieldProps extends React.ComponentPropsWithRef<"div"> {
  /** Field label text. */
  label?: React.ReactNode;
  /** ID of the associated input element. */
  htmlFor?: string;
  /** Helper description displayed beneath the control. */
  description?: React.ReactNode;
  /** Validation error message displayed in --nb-danger. */
  error?: React.ReactNode;
  /** Shows a required asterisk next to the label. */
  required?: boolean;
}

export function FormField({
  label,
  htmlFor,
  description,
  error,
  required = false,
  className,
  children,
  ref,
  ...props
}: FormFieldProps) {
  const autoId = React.useId();
  const descId = description ? `${autoId}-desc` : undefined;
  const errId = error ? `${autoId}-err` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;

  const enhancedChildren = React.isValidElement<Record<string, unknown>>(children)
    ? React.cloneElement(children, {
        ...(describedBy && !children.props["aria-describedby"]
          ? { "aria-describedby": describedBy }
          : {}),
        ...(error && children.props["aria-invalid"] === undefined
          ? { "aria-invalid": true }
          : {}),
      })
    : children;

  return (
    <div
      ref={ref}
      data-slot="form-field"
      data-error={error ? "true" : undefined}
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {label && (
        <label
          htmlFor={htmlFor}
          className="nb-font-display inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[var(--nb-fg)]"
        >
          <span>{label}</span>
          {required && (
            <span aria-hidden="true" className="text-[var(--nb-danger)]">
              *
            </span>
          )}
        </label>
      )}
      {enhancedChildren}
      {description && !error && (
        <p
          id={descId}
          data-slot="form-field-description"
          className="text-xs leading-snug text-[var(--nb-muted)]"
        >
          {description}
        </p>
      )}
      {error && (
        <p
          id={errId}
          role="alert"
          data-slot="form-field-error"
          className="text-xs font-bold leading-snug text-[var(--nb-danger)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               PasswordInput                                */
/* -------------------------------------------------------------------------- */

export interface PasswordInputProps extends Omit<InputProps, "type" | "trailing"> {
  /** Accessible label for toggling visibility on. */
  showPasswordLabel?: string;
  /** Accessible label for toggling visibility off. */
  hidePasswordLabel?: string;
}

export function PasswordInput({
  showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password",
  disabled,
  ...props
}: PasswordInputProps) {
  const { playSound } = usePixelSound();
  const [visible, setVisible] = React.useState(false);

  return (
    <Input
      type={visible ? "text" : "password"}
      disabled={disabled}
      trailing={
        <button
          type="button"
          disabled={disabled}
          aria-label={visible ? hidePasswordLabel : showPasswordLabel}
          aria-pressed={visible}
          data-slot="password-toggle"
          onClick={() => {
            playSound("toggle");
            setVisible((v) => !v);
          }}
          className={cn(
            "nb-interactive inline-flex h-6 w-6 items-center justify-center",
            "border border-transparent text-[var(--nb-muted)]",
            "hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)] hover:text-[var(--nb-fg)]",
            "disabled:pointer-events-none disabled:opacity-50",
          )}
        >
          {visible ? <EyeOffIcon size={14} /> : <EyeIcon size={14} />}
        </button>
      }
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                SearchInput                                 */
/* -------------------------------------------------------------------------- */

export type SearchInputProps = Omit<InputProps, "type" | "leading">;

export function SearchInput({
  clearable = true,
  onClear,
  onKeyDown,
  value,
  onChange,
  placeholder = "Search...",
  ...props
}: SearchInputProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      const target = event.currentTarget;
      const currentVal =
        value !== undefined ? String(value) : target.value;
      if (currentVal.length > 0) {
        event.preventDefault();
        if (onClear) {
          onClear();
        } else if (value === undefined) {
          const setter = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
          )?.set;
          setter?.call(target, "");
          target.dispatchEvent(new Event("input", { bubbles: true }));
        } else if (onChange) {
          const setter = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
          )?.set;
          setter?.call(target, "");
          target.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    }
    onKeyDown?.(event);
  };

  return (
    <Input
      type="search"
      leading={<SearchIcon size={14} />}
      clearable={clearable}
      onClear={onClear}
      value={value}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                NumberInput                                 */
/* -------------------------------------------------------------------------- */

export interface NumberInputProps {
  /** Controlled numeric value. */
  value?: number;
  /** Initial numeric value for uncontrolled usage. */
  defaultValue?: number;
  /** Called whenever the numeric value changes via typing, arrows, or steppers. */
  onValueChange?: (value: number) => void;
  /** Minimum allowed value. */
  min?: number;
  /** Maximum allowed value. */
  max?: number;
  /** Increment/decrement step. Defaults to 1. */
  step?: number;
  /** Visual size preset. Defaults to "md". */
  size?: "sm" | "md" | "lg";
  /** Marks the field as invalid. */
  error?: boolean;
  /** Disables the input and stepper buttons. */
  disabled?: boolean;
  /** Input placeholder text. */
  placeholder?: string;
  /** Native input id. */
  id?: string;
  /** Native input name. */
  name?: string;
  /** Accessible label for the numeric input. */
  "aria-label"?: string;
  /** Accessible id of describing text. */
  "aria-describedby"?: string;
  /** Extra classes applied to the outer wrapper. */
  className?: string;
}

function clampAndRound(val: number, min?: number, max?: number, step = 1): number {
  let next = val;
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  const decimals = (String(step).split(".")[1] || "").length;
  return decimals > 0 ? Number(next.toFixed(decimals)) : next;
}

export function NumberInput({
  value,
  defaultValue = 0,
  onValueChange,
  min,
  max,
  step = 1,
  size = "md",
  error = false,
  disabled = false,
  placeholder,
  id,
  name,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  className,
}: NumberInputProps) {
  const { playSound } = usePixelSound();
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState<number>(() =>
    clampAndRound(defaultValue, min, max, step),
  );
  const current = isControlled ? value : internalValue;
  const [draft, setDraft] = React.useState<string>(() => String(current));

  React.useEffect(() => {
    setDraft(String(current));
  }, [current]);

  const commit = (nextRaw: number) => {
    const next = clampAndRound(nextRaw, min, max, step);
    if (!isControlled) {
      setInternalValue(next);
    }
    setDraft(String(next));
    onValueChange?.(next);
  };

  const canDecrement = !disabled && (min === undefined || current - step >= min - 1e-9);
  const canIncrement = !disabled && (max === undefined || current + step <= max + 1e-9);

  const decrement = () => {
    if (!canDecrement) return;
    playSound("blip");
    commit(current - step);
  };

  const increment = () => {
    if (!canIncrement) return;
    playSound("blip");
    commit(current + step);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      increment();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      decrement();
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setDraft(raw);
    const parsed = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(parsed)) {
      const clamped = clampAndRound(parsed, min, max, step);
      if (!isControlled) setInternalValue(clamped);
      onValueChange?.(clamped);
    }
  };

  const handleBlur = () => {
    const parsed = Number(draft);
    if (draft.trim() === "" || !Number.isFinite(parsed)) {
      setDraft(String(current));
    } else {
      commit(parsed);
    }
  };

  const stepBtnClass = cn(
    "nb-interactive inline-flex h-full shrink-0 items-center justify-center px-2.5",
    "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
    "hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]",
    "disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[var(--nb-surface-alt)] disabled:hover:text-[var(--nb-fg)]",
  );

  return (
    <div
      data-slot="number-input"
      data-error={error ? "true" : undefined}
      className={cn(
        inputWrapperVariants({ size, error }),
        "gap-0 overflow-hidden p-0!",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease"
        data-slot="number-decrement"
        disabled={!canDecrement}
        onClick={decrement}
        className={cn(stepBtnClass, "border-r-2 border-[var(--nb-border)]")}
      >
        <MinusIcon size={12} />
      </button>

      <input
        id={id}
        name={name}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-valuenow={current}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-invalid={error || undefined}
        disabled={disabled}
        placeholder={placeholder}
        value={draft}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          "h-full w-full min-w-0 bg-transparent px-2 text-center font-mono tabular-nums",
          "focus-visible:outline-none! disabled:cursor-not-allowed",
        )}
      />

      <button
        type="button"
        aria-label="Increase"
        data-slot="number-increment"
        disabled={!canIncrement}
        onClick={increment}
        className={cn(stepBtnClass, "border-l-2 border-[var(--nb-border)]")}
      >
        <PlusIcon size={12} />
      </button>
    </div>
  );
}
