/**
 * @registry
 * name="button"
 * type="ui"
 * title="Button"
 * description="Multi-era pixel button with mechanical press states, loading indicator, and optional 8-bit click FX."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export const buttonVariants = cva(
  [
    "nb-interactive nb-font-display inline-flex items-center justify-center gap-2",
    "whitespace-nowrap font-bold tracking-wide leading-none select-none",
    "disabled:pointer-events-none disabled:opacity-55",
  ],
  {
    variants: {
      variant: {
        primary: "nb-frame bg-none! bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!",
        secondary: "nb-frame bg-none! bg-[var(--nb-surface-alt)]! text-[var(--nb-fg)]!",
        outline: "nb-frame bg-[var(--nb-surface)]! text-[var(--nb-fg)]!",
        ghost:
          "bg-transparent text-[var(--nb-fg)] border-2 border-transparent hover:bg-[var(--nb-surface-alt)] hover:border-[var(--nb-border)]",
        danger:
          "nb-frame bg-none! bg-[var(--nb-danger)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-danger)]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10 p-0 text-sm",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ComponentPropsWithRef<"button">,
    VariantProps<typeof buttonVariants> {
  /** Shows a pixel loading indicator and prevents interaction. */
  loading?: boolean;
  /** Plays the 8-bit click sound when NibbleProvider soundEnabled is true. */
  sound?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  sound = true,
  disabled,
  type = "button",
  onClick,
  children,
  ref,
  ...props
}: ButtonProps) {
  const { playSound } = usePixelSound();
  const isDisabled = Boolean(disabled || loading);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    if (sound) {
      playSound("click");
    }
    onClick?.(event);
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      className={cn(buttonVariants({ variant, size }), className)}
      onClick={handleClick}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          data-testid="nibble-button-spinner"
          className="inline-flex items-center gap-1"
        >
          <span className="nb-blink-cursor inline-block h-[5px] w-[5px] bg-current" />
          <span
            className="nb-blink-cursor inline-block h-[5px] w-[5px] bg-current"
            style={{ animationDelay: "180ms" }}
          />
          <span
            className="nb-blink-cursor inline-block h-[5px] w-[5px] bg-current"
            style={{ animationDelay: "360ms" }}
          />
        </span>
      )}
      {children}
    </button>
  );
}
