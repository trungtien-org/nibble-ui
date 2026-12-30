/**
 * @registry
 * name="dropdown-menu"
 * type="ui"
 * title="Dropdown Menu"
 * description="Keyboard-navigable pixel dropdown menu powered by Base UI with groups, labels, separators, and destructive item support."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "../lib/cn";

export const DropdownMenu = BaseMenu.Root;
export const DropdownMenuPortal = BaseMenu.Portal;
export const DropdownMenuGroup = BaseMenu.Group;

export interface DropdownMenuTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function DropdownMenuTrigger({
  className,
  ref,
  ...props
}: DropdownMenuTriggerProps) {
  return (
    <BaseMenu.Trigger
      ref={ref}
      className={cn(className)}
      {...props}
    />
  );
}

export interface DropdownMenuPositionerProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Positioner> {
  ref?: React.Ref<HTMLDivElement>;
}

export function DropdownMenuPositioner({
  className,
  sideOffset = 6,
  ref,
  ...props
}: DropdownMenuPositionerProps) {
  return (
    <BaseMenu.Positioner
      ref={ref}
      sideOffset={sideOffset}
      className={cn("z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]", className)}
      {...props}
    />
  );
}

export interface DropdownMenuPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function DropdownMenuPopup({
  className,
  ref,
  ...props
}: DropdownMenuPopupProps) {
  return (
    <BaseMenu.Popup
      ref={ref}
      className={cn(
        "nb-frame nb-popover-popup min-w-[12rem] max-w-[calc(100vw-1.5rem)] overflow-hidden p-1",
        "bg-[var(--nb-surface)]! text-[var(--nb-fg)] outline-none",
        className,
      )}
      {...props}
    />
  );
}

export interface DropdownMenuItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Item> {
  /** Highlights the item as a destructive action using --nb-danger. */
  destructive?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function DropdownMenuItem({
  className,
  destructive = false,
  ref,
  ...props
}: DropdownMenuItemProps) {
  return (
    <BaseMenu.Item
      ref={ref as React.Ref<HTMLElement>}
      data-destructive={destructive ? "true" : undefined}
      className={cn(
        "relative flex cursor-pointer select-none items-center gap-2 px-2.5 py-2",
        "text-sm leading-snug text-[var(--nb-fg)] outline-none",
        "data-[highlighted]:bg-[var(--nb-accent)]! data-[highlighted]:text-[var(--nb-accent-fg)]!",
        destructive &&
          "text-[var(--nb-danger)] data-[highlighted]:bg-[var(--nb-danger)]! data-[highlighted]:text-[var(--nb-status-fg)]!",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export interface DropdownMenuSeparatorProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Separator> {
  ref?: React.Ref<HTMLDivElement>;
}

export function DropdownMenuSeparator({
  className,
  ref,
  ...props
}: DropdownMenuSeparatorProps) {
  return (
    <BaseMenu.Separator
      ref={ref}
      className={cn("my-1 h-[2px] bg-[var(--nb-border)] opacity-35", className)}
      {...props}
    />
  );
}

export interface DropdownMenuGroupLabelProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.GroupLabel> {
  ref?: React.Ref<HTMLDivElement>;
}

export function DropdownMenuGroupLabel({
  className,
  ref,
  ...props
}: DropdownMenuGroupLabelProps) {
  return (
    <BaseMenu.GroupLabel
      ref={ref}
      className={cn(
        "nb-font-display px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]",
        className,
      )}
      {...props}
    />
  );
}
