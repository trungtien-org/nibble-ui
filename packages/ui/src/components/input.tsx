/**
 * @registry
 * name="input"
 * type="ui"
 * title="Input"
 * description="Recessed pixel text input with leading/trailing slots, optional clear button, size variants, and error state styling."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export const inputWrapperVariants = cva(
  [
    "nb-inset flex w-full items-center gap-2 transition-colors",
    "has-[:focus-visible]:outline has-[:focus-visible]:outline-[length:var(--nb-unit)] has-[:focus-visible]:outline-[var(--nb-accent)] has-[:focus-visible]:outline-offset-2",
    "has-[:disabled]:opacity-55 has-[:disabled]:cursor-not-allowed",
  ],
  {
    variants: {
      size: {
        sm: "h-9 sm:h-8 px-2.5 text-base sm:text-xs",
        md: "h-10 px-3 text-base sm:text-sm",
        lg: "h-12 px-3.5 text-base",
      },
      error: {
        true: "[--nb-border:var(--nb-danger)] has-[:focus-visible]:outline-[var(--nb-danger)]",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      error: false,
    },
  },
);

export interface InputProps
  extends Omit<React.ComponentPropsWithRef<"input">, "size">,
    VariantProps<typeof inputWrapperVariants> {
  /** Visual size preset for the input container. */
  size?: "sm" | "md" | "lg";
  /** Marks the field as invalid and highlights the pixel border with --nb-danger. */
  error?: boolean;
  /** Optional icon or prefix rendered before the native input. */
  leading?: React.ReactNode;
  /** Optional icon, badge, or action rendered after the native input. */
  trailing?: React.ReactNode;
  /** Shows a compact pixel clear button when the input has a value. */
  clearable?: boolean;
  /** Callback fired when the clear button is pressed. */
  onClear?: () => void;
  /** Accessible label for the clear button. */
  clearLabel?: string;
  /** Extra classes applied to the recessed outer wrapper. */
  wrapperClassName?: string;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && "current" in ref) {
    (ref as React.MutableRefObject<T | null>).current = value;
  }
}

export function Input({
  className,
  wrapperClassName,
  size = "md",
  error = false,
  leading,
  trailing,
  clearable = false,
  onClear,
  clearLabel = "Clear",
  disabled,
  readOnly,
  type = "text",
  value,
  defaultValue,
  onChange,
  ref,
  ...props
}: InputProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState<string>(() =>
    defaultValue !== undefined ? String(defaultValue) : "",
  );

  const currentLength = isControlled
    ? String(value ?? "").length
    : internalValue.length;
  const showClear = clearable && !disabled && !readOnly && currentLength > 0;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setInternalValue(event.target.value);
    }
    onChange?.(event);
  };

  const handleClear = () => {
    const el = inputRef.current;
    if (!isControlled) {
      setInternalValue("");
      if (el) {
        el.value = "";
      }
    }
    if (el && isControlled && !onClear && onChange) {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    onClear?.();
    el?.focus();
  };

  return (
    <div
      data-slot="input-wrapper"
      data-size={size}
      data-error={error ? "true" : undefined}
      className={cn(inputWrapperVariants({ size, error }), wrapperClassName)}
    >
      {leading && (
        <span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center text-[var(--nb-muted)]"
        >
          {leading}
        </span>
      )}
      <input
        ref={(node) => {
          inputRef.current = node;
          assignRef(ref, node);
        }}
        type={type}
        disabled={disabled}
        readOnly={readOnly}
        value={isControlled ? value : internalValue}
        onChange={handleChange}
        aria-invalid={error || undefined}
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-inherit",
          "font-mono placeholder:text-[var(--nb-muted)] placeholder:opacity-80",
          "outline-none! disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      />
      {showClear && (
        <button
          type="button"
          onClick={handleClear}
          aria-label={clearLabel}
          data-slot="input-clear"
          className={cn(
            "nb-interactive nb-touch-target inline-flex h-6 w-6 shrink-0 items-center justify-center",
            "border border-transparent text-[var(--nb-muted)]",
            "hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)] hover:text-[var(--nb-fg)]",
          )}
        >
          <CloseIcon size={10} />
        </button>
      )}
      {trailing && (
        <span className="inline-flex shrink-0 items-center text-[var(--nb-muted)]">
          {trailing}
        </span>
      )}
    </div>
  );
}
