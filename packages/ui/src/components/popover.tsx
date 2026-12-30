/**
 * @registry
 * name="popover"
 * type="ui"
 * title="Popover"
 * description="Anchored pixel popover overlay powered by Base UI with stepped frames and crisp close control."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "../lib/cn";

export const Popover = BasePopover.Root;
export const PopoverPortal = BasePopover.Portal;

export type PopoverTriggerProps = React.ComponentPropsWithoutRef<
  typeof BasePopover.Trigger
> & {
  ref?: React.Ref<HTMLButtonElement>;
};

export function PopoverTrigger({
  className,
  ref,
  ...props
}: PopoverTriggerProps) {
  return (
    <BasePopover.Trigger
      ref={ref}
      className={cn(className)}
      {...props}
    />
  );
}

export interface PopoverPositionerProps
  extends React.ComponentPropsWithoutRef<typeof BasePopover.Positioner> {
  ref?: React.Ref<HTMLDivElement>;
}

export function PopoverPositioner({
  className,
  sideOffset = 6,
  ref,
  ...props
}: PopoverPositionerProps) {
  return (
    <BasePopover.Positioner
      ref={ref}
      sideOffset={sideOffset}
      className={cn("z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]", className)}
      {...props}
    />
  );
}

export interface PopoverPopupProps
  extends React.ComponentPropsWithoutRef<typeof BasePopover.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function PopoverPopup({
  className,
  ref,
  ...props
}: PopoverPopupProps) {
  return (
    <BasePopover.Popup
      ref={ref}
      className={cn(
        "nb-frame nb-popover-popup z-50 min-w-[12rem] max-w-[calc(100vw-1.5rem)] p-3",
        "bg-[var(--nb-surface)]! text-[var(--nb-fg)] outline-none",
        className,
      )}
      {...props}
    />
  );
}

export interface PopoverCloseProps
  extends React.ComponentPropsWithoutRef<typeof BasePopover.Close> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function PopoverClose({
  className,
  ref,
  ...props
}: PopoverCloseProps) {
  return (
    <BasePopover.Close ref={ref} className={cn(className)} {...props} />
  );
}
