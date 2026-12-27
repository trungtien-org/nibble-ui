/**
 * @registry
 * name="select"
 * type="ui"
 * title="Select"
 * description="Accessible pixel dropdown select powered by Base UI with stepped frames, grouped options, and crisp pixel icons."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export const Select = BaseSelect.Root;
export const SelectPortal = BaseSelect.Portal;
export const SelectGroup = BaseSelect.Group;

export interface SelectTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseSelect.Trigger> {
  /** Ref forwarded to the trigger button element. */
  ref?: React.Ref<HTMLButtonElement>;
}

export function SelectTrigger({
  className,
  children,
  ref,
  ...props
}: SelectTriggerProps) {
  return (
    <BaseSelect.Trigger
      ref={ref}
      className={cn(
        "nb-inset nb-interactive inline-flex h-10 w-full items-center justify-between gap-2 px-3",
        "text-left text-sm leading-none text-[var(--nb-fg)]",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
        "data-[popup-open]:border-[var(--nb-accent)]",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <BaseSelect.Icon className="inline-flex shrink-0 items-center justify-center text-[var(--nb-muted)] transition-transform duration-100 data-[popup-open]:rotate-180">
        <ChevronDownIcon size={14} />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export interface SelectValueProps
  extends React.ComponentPropsWithoutRef<typeof BaseSelect.Value> {
  ref?: React.Ref<HTMLSpanElement>;
}

export function SelectValue({ className, ref, ...props }: SelectValueProps) {
  return (
    <BaseSelect.Value
      ref={ref}
      className={cn(
        "block truncate data-[placeholder]:text-[var(--nb-muted)]",
        className,
      )}
      {...props}
    />
  );
}

export interface SelectPositionerProps
  extends React.ComponentPropsWithoutRef<typeof BaseSelect.Positioner> {
  ref?: React.Ref<HTMLDivElement>;
}

export function SelectPositioner({
  className,
  sideOffset = 4,
  alignItemWithTrigger = false,
  ref,
  ...props
}: SelectPositionerProps) {
  return (
    <BaseSelect.Positioner
      ref={ref}
      sideOffset={sideOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      className={cn("z-50 outline-none", className)}
      {...props}
    />
  );
}

export interface SelectPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseSelect.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function SelectPopup({
  className,
  children,
  ref,
  ...props
}: SelectPopupProps) {
  return (
    <BaseSelect.Popup
      ref={ref}
      className={cn(
        "nb-frame min-w-[var(--anchor-width)] max-h-[min(20rem,var(--available-height))] overflow-hidden",
        "bg-[var(--nb-surface)]! text-[var(--nb-fg)] outline-none",
        className,
      )}
      {...props}
    >
      <BaseSelect.List className="max-h-[inherit] overflow-y-auto p-1">
        {children}
      </BaseSelect.List>
    </BaseSelect.Popup>
  );
}

export interface SelectItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseSelect.Item> {
  ref?: React.Ref<HTMLElement>;
}

export function SelectItem({
  className,
  children,
  ref,
  ...props
}: SelectItemProps) {
  return (
    <BaseSelect.Item
      ref={ref}
      className={cn(
        "relative flex cursor-pointer select-none items-center justify-between gap-2 px-2.5 py-2",
        "text-sm leading-snug text-[var(--nb-fg)] outline-none",
        "data-[highlighted]:bg-[var(--nb-accent)]! data-[highlighted]:text-[var(--nb-accent-fg)]!",
        "data-[selected]:font-bold",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <BaseSelect.ItemText className="min-w-0 flex-1 truncate">
        {children}
      </BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="inline-flex shrink-0 items-center justify-center text-current">
        <CheckIcon size={12} />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export interface SelectGroupLabelProps
  extends React.ComponentPropsWithoutRef<typeof BaseSelect.GroupLabel> {
  ref?: React.Ref<HTMLDivElement>;
}

export function SelectGroupLabel({
  className,
  ref,
  ...props
}: SelectGroupLabelProps) {
  return (
    <BaseSelect.GroupLabel
      ref={ref}
      className={cn(
        "nb-font-display px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]",
        className,
      )}
      {...props}
    />
  );
}
