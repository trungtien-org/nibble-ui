/**
 * @registry
 * name="textarea"
 * type="ui"
 * title="Textarea"
 * description="Recessed multi-line pixel textarea with error state, configurable resize, character counter, and auto-resize support."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface TextareaProps extends React.ComponentPropsWithRef<"textarea"> {
  /** Marks the textarea as invalid and highlights the pixel border with --nb-danger. */
  error?: boolean;
  /** Controls whether the user may resize the textarea vertically. */
  resize?: "none" | "vertical";
  /** Shows a live character counter (len or len/maxLength) below the textarea. */
  showCount?: boolean;
  /** Automatically grows textarea height to fit its content. */
  autoResize?: boolean;
  /** Extra classes applied to the outer wrapper when showCount is enabled. */
  wrapperClassName?: string;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && "current" in ref) {
    (ref as React.MutableRefObject<T | null>).current = value;
  }
}

export function Textarea({
  className,
  wrapperClassName,
  error = false,
  resize = "vertical",
  showCount = false,
  autoResize = false,
  rows = 4,
  value,
  defaultValue,
  maxLength,
  onChange,
  ref,
  ...props
}: TextareaProps) {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
  const isControlled = value !== undefined;
  const [internalLength, setInternalLength] = React.useState<number>(() =>
    defaultValue !== undefined ? String(defaultValue).length : 0,
  );

  const count = isControlled ? String(value ?? "").length : internalLength;

  const syncHeight = React.useCallback(() => {
    const el = innerRef.current;
    if (!el || !autoResize) return;
    el.style.height = "auto";
    if (el.scrollHeight > 0) {
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [autoResize]);

  React.useEffect(() => {
    syncHeight();
  }, [syncHeight, value]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isControlled) {
      setInternalLength(event.target.value.length);
    }
    syncHeight();
    onChange?.(event);
  };

  const textareaEl = (
    <textarea
      ref={(node) => {
        innerRef.current = node;
        assignRef(ref, node);
      }}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      maxLength={maxLength}
      onChange={handleChange}
      aria-invalid={error || undefined}
      data-error={error ? "true" : undefined}
      className={cn(
        "nb-inset min-h-[88px] w-full px-3 py-2 text-sm leading-relaxed font-mono",
        "placeholder:text-[var(--nb-muted)] placeholder:opacity-80",
        "disabled:cursor-not-allowed disabled:opacity-55",
        resize === "none" || autoResize ? "resize-none" : "resize-y",
        autoResize && "overflow-hidden",
        error && "[--nb-border:var(--nb-danger)] focus-visible:outline-[var(--nb-danger)]",
        className,
      )}
      {...props}
    />
  );

  if (!showCount) {
    return textareaEl;
  }

  const atLimit = maxLength !== undefined && count >= maxLength;

  return (
    <div data-slot="textarea-wrapper" className={cn("w-full", wrapperClassName)}>
      {textareaEl}
      <div
        data-slot="textarea-count"
        className={cn(
          "nb-font-mono mt-1 flex justify-end text-[11px] tabular-nums",
          atLimit ? "text-[var(--nb-danger)] font-bold" : "text-[var(--nb-muted)]",
        )}
      >
        {maxLength !== undefined ? `${count}/${maxLength}` : `${count}`}
      </div>
    </div>
  );
}
