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
  /** Shows a live character counter (len or len/maxLength) and segmented pixel meter below the textarea. */
  showCount?: boolean;
  /** Alias for `showCount` to display the segmented pixel counter when `maxLength` is set. */
  showCounter?: boolean;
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
  showCounter = false,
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
        "nb-inset min-h-[88px] w-full px-3 py-2 text-base sm:text-sm leading-relaxed font-mono",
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

  const shouldShowCount = showCount || showCounter;

  if (!shouldShowCount) {
    return textareaEl;
  }

  const hasLimit = maxLength !== undefined && maxLength > 0;
  const ratio = hasLimit ? Math.min(1, count / maxLength) : 0;
  const tone: "accent" | "warning" | "danger" =
    ratio >= 0.95 ? "danger" : ratio > 0.8 ? "warning" : "accent";
  const atLimit = hasLimit && count >= maxLength;
  const SEGMENT_COUNT = 16;
  const filledSegments = hasLimit ? Math.ceil(ratio * SEGMENT_COUNT) : 0;

  const toneColor =
    tone === "danger"
      ? "var(--nb-danger)"
      : tone === "warning"
        ? "var(--nb-warning)"
        : "var(--nb-accent)";

  return (
    <div data-slot="textarea-wrapper" className={cn("w-full", wrapperClassName)}>
      {textareaEl}
      <div
        data-slot="textarea-count"
        className={cn(
          "nb-font-mono mt-1.5 flex items-center justify-between gap-2 text-[11px] tabular-nums",
          !hasLimit && "justify-end",
          atLimit
            ? "text-[var(--nb-danger)] font-bold"
            : tone === "warning" && hasLimit
              ? "text-[var(--nb-warning)] font-bold"
              : "text-[var(--nb-muted)]",
        )}
      >
        {hasLimit && (
          <div
            data-slot="textarea-meter"
            role="progressbar"
            aria-label="Character limit"
            aria-valuemin={0}
            aria-valuemax={maxLength}
            aria-valuenow={Math.min(count, maxLength)}
            className="flex flex-wrap items-center gap-1"
          >
            {Array.from({ length: SEGMENT_COUNT }).map((_, i) => {
              const filled = i < filledSegments;
              return (
                <span
                  key={i}
                  data-filled={filled ? "true" : "false"}
                  data-tone={filled ? tone : "empty"}
                  className="inline-block h-2 w-1.5 border border-[var(--nb-border)]"
                  style={{
                    backgroundColor: filled ? toneColor : "var(--nb-surface-alt)",
                  }}
                />
              );
            })}
          </div>
        )}
        <span className="shrink-0">
          {maxLength !== undefined ? `${count}/${maxLength}` : `${count}`}
        </span>
      </div>
    </div>
  );
}
