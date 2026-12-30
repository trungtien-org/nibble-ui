/**
 * @registry
 * name="switch"
 * type="ui"
 * title="Switch"
 * description="Accessible mechanical pixel toggle switch powered by Base UI with stepped thumb motion and optional 8-bit toggle FX."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface SwitchProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseSwitch.Root>, "children"> {
  /** Track and thumb size preset. */
  size?: "sm" | "md";
  /** Optional text or element label rendered beside the switch. */
  label?: React.ReactNode;
  /** Plays the 8-bit toggle sound when NibbleProvider soundEnabled is true. */
  sound?: boolean;
  /** Extra classes applied to the outer label wrapper when label is present. */
  wrapperClassName?: string;
  /** Ref forwarded to the switch root element. */
  ref?: React.Ref<HTMLElement>;
}

export function Switch({
  className,
  wrapperClassName,
  size = "md",
  label,
  sound = true,
  disabled = false,
  onCheckedChange,
  ref,
  ...props
}: SwitchProps) {
  const { playSound } = usePixelSound();

  const handleCheckedChange: NonNullable<typeof onCheckedChange> = (
    checked,
    eventDetails,
  ) => {
    if (sound && !disabled) {
      playSound("toggle");
    }
    onCheckedChange?.(checked, eventDetails);
  };

  const trackSize = size === "sm" ? "h-5 w-9" : "h-6 w-12";
  const thumbSize =
    size === "sm"
      ? "h-3 w-3 data-[checked]:translate-x-4"
      : "h-4 w-4 data-[checked]:translate-x-6";

  const control = (
    <BaseSwitch.Root
      ref={ref}
      disabled={disabled}
      data-size={size}
      onCheckedChange={handleCheckedChange}
      className={cn(
        "nb-inset nb-touch-target relative inline-flex shrink-0 cursor-pointer items-center p-[2px]",
        "transition-colors duration-[var(--nb-dur-fast)] motion-reduce:transition-none",
        "data-[checked]:bg-[var(--nb-accent)]!",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        trackSize,
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb
        className={cn(
          "block border-2 border-[var(--nb-border)] bg-[var(--nb-surface)]",
          "shadow-[inset_1px_1px_0_0_var(--nb-bevel-light),inset_-1px_-1px_0_0_var(--nb-bevel-dark)]",
          "transition-transform duration-[var(--nb-dur-fast)] [transition-timing-function:steps(3,end)] motion-reduce:transition-none",
          "data-[checked]:bg-[var(--nb-accent-fg)]",
          thumbSize,
        )}
      />
    </BaseSwitch.Root>
  );

  if (!label) {
    return control;
  }

  return (
    <label
      className={cn(
        "inline-flex items-center gap-2.5 text-sm leading-snug text-[var(--nb-fg)] select-none",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        wrapperClassName,
      )}
    >
      {control}
      <span>{label}</span>
    </label>
  );
}
