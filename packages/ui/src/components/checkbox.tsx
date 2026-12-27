/**
 * @registry
 * name="checkbox"
 * type="ui"
 * title="Checkbox"
 * description="Accessible pixel checkbox powered by Base UI with crisp CheckIcon mark, indeterminate state, and optional 8-bit toggle FX."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface CheckboxProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseCheckbox.Root>, "children"> {
  /** Optional text or element label rendered beside the checkbox. */
  label?: React.ReactNode;
  /** Plays the 8-bit toggle sound when NibbleProvider soundEnabled is true. */
  sound?: boolean;
  /** Extra classes applied to the outer label wrapper when label is present. */
  wrapperClassName?: string;
  /** Ref forwarded to the checkbox root element. */
  ref?: React.Ref<HTMLElement>;
}

export function Checkbox({
  className,
  wrapperClassName,
  label,
  sound = true,
  disabled = false,
  indeterminate = false,
  onCheckedChange,
  ref,
  ...props
}: CheckboxProps) {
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

  const control = (
    <BaseCheckbox.Root
      ref={ref}
      disabled={disabled}
      indeterminate={indeterminate}
      onCheckedChange={handleCheckedChange}
      className={cn(
        "nb-inset nb-interactive inline-flex h-5 w-5 shrink-0 items-center justify-center p-0",
        "text-[var(--nb-accent-fg)]",
        "data-[checked]:bg-[var(--nb-accent)]! data-[checked]:text-[var(--nb-accent-fg)]!",
        "data-[indeterminate]:bg-[var(--nb-accent)]! data-[indeterminate]:text-[var(--nb-accent-fg)]!",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator className="flex items-center justify-center text-current">
        {indeterminate ? (
          <span
            aria-hidden="true"
            className="inline-block h-[3px] w-2.5 bg-current"
          />
        ) : (
          <CheckIcon size={12} />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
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
