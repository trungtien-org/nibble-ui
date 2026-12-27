/**
 * @registry
 * name="textarea"
 * type="ui"
 * title="Textarea"
 * description="Recessed multi-line pixel textarea with error state and configurable resize behavior."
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
}

export function Textarea({
  className,
  error = false,
  resize = "vertical",
  rows = 4,
  ref,
  ...props
}: TextareaProps) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={error || undefined}
      data-error={error ? "true" : undefined}
      className={cn(
        "nb-inset min-h-[88px] w-full px-3 py-2 text-sm leading-relaxed font-mono",
        "placeholder:text-[var(--nb-muted)] placeholder:opacity-80",
        "disabled:cursor-not-allowed disabled:opacity-55",
        resize === "none" ? "resize-none" : "resize-y",
        error && "[--nb-border:var(--nb-danger)] focus-visible:outline-[var(--nb-danger)]",
        className,
      )}
      {...props}
    />
  );
}
