/**
 * @registry
 * name="input"
 * type="ui"
 * title="Input"
 * description="Recessed pixel text input with leading/trailing slots, size variants, and error state styling."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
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
        sm: "h-8 px-2.5 text-xs",
        md: "h-10 px-3 text-sm",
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
  /** Extra classes applied to the recessed outer wrapper. */
  wrapperClassName?: string;
}

export function Input({
  className,
  wrapperClassName,
  size = "md",
  error = false,
  leading,
  trailing,
  disabled,
  type = "text",
  ref,
  ...props
}: InputProps) {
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
        ref={ref}
        type={type}
        disabled={disabled}
        aria-invalid={error || undefined}
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-inherit",
          "font-mono placeholder:text-[var(--nb-muted)] placeholder:opacity-80",
          "outline-none! disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      />
      {trailing && (
        <span className="inline-flex shrink-0 items-center text-[var(--nb-muted)]">
          {trailing}
        </span>
      )}
    </div>
  );
}
