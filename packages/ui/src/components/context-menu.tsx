/**
 * @registry
 * name="context-menu"
 * type="ui"
 * title="Context Menu & Menubar"
 * description="Pixel right-click context menu and classic OS menubar (File / Edit / View / Help) powered by Base UI with submenus, checkboxes, radio groups, shortcuts, and destructive actions."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { CheckIcon, ChevronRightIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Shared Menu Styles                                                         */
/* -------------------------------------------------------------------------- */

const POPUP_CLASS =
  "nb-frame min-w-[12.5rem] max-w-[calc(100vw-1.5rem)] max-h-[min(var(--available-height,70dvh),70dvh)] overflow-y-auto overflow-x-hidden p-1 bg-[var(--nb-surface)]! text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]";

const ITEM_CLASS =
  "group relative flex cursor-pointer select-none items-center gap-2 px-2.5 py-2 text-sm leading-snug text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] data-[highlighted]:bg-[var(--nb-accent)]! data-[highlighted]:text-[var(--nb-accent-fg)]! data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50";

const DESTRUCTIVE_ITEM_CLASS =
  "text-[var(--nb-danger)] data-[highlighted]:bg-[var(--nb-danger)]! data-[highlighted]:text-[var(--nb-bg)]!";

const SEPARATOR_CLASS = "my-1 h-[2px] bg-[var(--nb-border)] opacity-35";

const GROUP_LABEL_CLASS =
  "nb-font-display px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]";

const INDICATOR_SLOT_CLASS =
  "inline-flex h-4 w-4 shrink-0 items-center justify-center border border-current/45 bg-[var(--nb-bg)]/40 text-current";

const SHORTCUT_CLASS =
  "nb-font-mono ml-auto shrink-0 pl-4 text-[11px] tracking-wider text-[var(--nb-muted)] group-data-[highlighted]:text-current group-data-[highlighted]:opacity-85";

function RadioDot() {
  return (
    <span
      aria-hidden="true"
      className="block h-2 w-2 bg-current"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* ContextMenu                                                                */
/* -------------------------------------------------------------------------- */

export const ContextMenu = BaseContextMenu.Root;
export const ContextMenuPortal = BaseContextMenu.Portal;
export const ContextMenuGroup = BaseContextMenu.Group;
export const ContextMenuRadioGroup = BaseContextMenu.RadioGroup;
export const ContextMenuSub = BaseContextMenu.SubmenuRoot;

export interface ContextMenuTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Trigger> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuTrigger({
  className,
  onContextMenu,
  ref,
  ...props
}: ContextMenuTriggerProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseContextMenu.Trigger
      ref={ref}
      onContextMenu={(event) => {
        playSound("open");
        onContextMenu?.(event);
      }}
      className={cn("select-none outline-none", className)}
      {...props}
    />
  );
}

export interface ContextMenuPositionerProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Positioner> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuPositioner({
  className,
  ref,
  ...props
}: ContextMenuPositionerProps) {
  return (
    <BaseContextMenu.Positioner
      ref={ref}
      className={cn("z-50 outline-none", className)}
      {...props}
    />
  );
}

export interface ContextMenuPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuPopup({
  className,
  ref,
  ...props
}: ContextMenuPopupProps) {
  return (
    <BaseContextMenu.Popup
      ref={ref}
      className={cn(POPUP_CLASS, className)}
      {...props}
    />
  );
}

export interface ContextMenuItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Item> {
  /** Highlights the item as a destructive action using --nb-danger. */
  destructive?: boolean;
  /** Adds left padding to align with checkbox/radio items. */
  inset?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuItem({
  className,
  destructive = false,
  inset = false,
  onClick,
  ref,
  ...props
}: ContextMenuItemProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseContextMenu.Item
      ref={ref as React.Ref<HTMLElement>}
      data-destructive={destructive ? "true" : undefined}
      onClick={(event) => {
        playSound("click");
        onClick?.(event);
      }}
      className={cn(
        ITEM_CLASS,
        inset && "pl-8",
        destructive && DESTRUCTIVE_ITEM_CLASS,
        className,
      )}
      {...props}
    />
  );
}

export interface ContextMenuCheckboxItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.CheckboxItem> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuCheckboxItem({
  className,
  children,
  onCheckedChange,
  ref,
  ...props
}: ContextMenuCheckboxItemProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseContextMenu.CheckboxItem
      ref={ref as React.Ref<HTMLElement>}
      onCheckedChange={(checked, details) => {
        playSound("toggle");
        onCheckedChange?.(checked, details);
      }}
      className={cn(ITEM_CLASS, className)}
      {...props}
    >
      <span className={INDICATOR_SLOT_CLASS} aria-hidden="true">
        <BaseContextMenu.CheckboxItemIndicator>
          <CheckIcon size={11} />
        </BaseContextMenu.CheckboxItemIndicator>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    </BaseContextMenu.CheckboxItem>
  );
}

export interface ContextMenuRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.RadioItem> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuRadioItem({
  className,
  children,
  onClick,
  ref,
  ...props
}: ContextMenuRadioItemProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseContextMenu.RadioItem
      ref={ref as React.Ref<HTMLElement>}
      onClick={(event) => {
        playSound("toggle");
        onClick?.(event);
      }}
      className={cn(ITEM_CLASS, className)}
      {...props}
    >
      <span className={INDICATOR_SLOT_CLASS} aria-hidden="true">
        <BaseContextMenu.RadioItemIndicator>
          <RadioDot />
        </BaseContextMenu.RadioItemIndicator>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    </BaseContextMenu.RadioItem>
  );
}

export interface ContextMenuSubTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.SubmenuTrigger> {
  inset?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuSubTrigger({
  className,
  inset = false,
  children,
  ref,
  ...props
}: ContextMenuSubTriggerProps) {
  return (
    <BaseContextMenu.SubmenuTrigger
      ref={ref as React.Ref<HTMLElement>}
      className={cn(
        ITEM_CLASS,
        "data-[popup-open]:bg-[var(--nb-surface-alt)] data-[popup-open]:text-[var(--nb-fg)]",
        inset && "pl-8",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <ChevronRightIcon size={12} className="ml-auto shrink-0 opacity-80" />
    </BaseContextMenu.SubmenuTrigger>
  );
}

export interface ContextMenuSeparatorProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.Separator> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuSeparator({
  className,
  ref,
  ...props
}: ContextMenuSeparatorProps) {
  return (
    <BaseContextMenu.Separator
      ref={ref}
      className={cn(SEPARATOR_CLASS, className)}
      {...props}
    />
  );
}

export interface ContextMenuGroupLabelProps
  extends React.ComponentPropsWithoutRef<typeof BaseContextMenu.GroupLabel> {
  ref?: React.Ref<HTMLDivElement>;
}

export function ContextMenuGroupLabel({
  className,
  ref,
  ...props
}: ContextMenuGroupLabelProps) {
  return (
    <BaseContextMenu.GroupLabel
      ref={ref}
      className={cn(GROUP_LABEL_CLASS, className)}
      {...props}
    />
  );
}

export interface ContextMenuShortcutProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  ref?: React.Ref<HTMLSpanElement>;
}

export function ContextMenuShortcut({
  className,
  ref,
  ...props
}: ContextMenuShortcutProps) {
  return (
    <span ref={ref} className={cn(SHORTCUT_CLASS, className)} {...props} />
  );
}

/* -------------------------------------------------------------------------- */
/* Menubar (OS File / Edit / View / Help Bar)                                 */
/* -------------------------------------------------------------------------- */

export interface MenubarProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenubar> {
  ref?: React.Ref<HTMLDivElement>;
}

export function Menubar({ className, ref, ...props }: MenubarProps) {
  return (
    <BaseMenubar
      ref={ref}
      className={cn(
        "nb-surface flex max-w-full flex-wrap items-center gap-0.5 px-1.5 py-1",
        "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...props}
    />
  );
}

export const MenubarMenu = BaseMenu.Root;
export const MenubarPortal = BaseMenu.Portal;
export const MenubarGroup = BaseMenu.Group;
export const MenubarRadioGroup = BaseMenu.RadioGroup;
export const MenubarSub = BaseMenu.SubmenuRoot;

export interface MenubarTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function MenubarTrigger({
  className,
  onClick,
  ref,
  ...props
}: MenubarTriggerProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseMenu.Trigger
      ref={ref}
      onClick={(event) => {
        playSound("open");
        onClick?.(event);
      }}
      className={cn(
        "nb-font-display inline-flex cursor-pointer select-none items-center gap-1.5 px-2.5 py-1.5",
        "text-xs font-bold leading-none tracking-wide text-[var(--nb-fg)] outline-none",
        "hover:bg-[var(--nb-surface-alt)]",
        "data-[popup-open]:bg-[var(--nb-accent)]! data-[popup-open]:text-[var(--nb-accent-fg)]!",
        "data-[highlighted]:bg-[var(--nb-accent)]! data-[highlighted]:text-[var(--nb-accent-fg)]!",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export interface MenubarPositionerProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Positioner> {
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarPositioner({
  className,
  sideOffset = 4,
  align = "start",
  ref,
  ...props
}: MenubarPositionerProps) {
  return (
    <BaseMenu.Positioner
      ref={ref}
      sideOffset={sideOffset}
      align={align}
      className={cn("z-50 outline-none", className)}
      {...props}
    />
  );
}

export interface MenubarPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarPopup({ className, ref, ...props }: MenubarPopupProps) {
  return (
    <BaseMenu.Popup
      ref={ref}
      className={cn(POPUP_CLASS, className)}
      {...props}
    />
  );
}

export interface MenubarItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Item> {
  /** Highlights the item as a destructive action using --nb-danger. */
  destructive?: boolean;
  /** Adds left padding to align with checkbox/radio items. */
  inset?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarItem({
  className,
  destructive = false,
  inset = false,
  onClick,
  ref,
  ...props
}: MenubarItemProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseMenu.Item
      ref={ref as React.Ref<HTMLElement>}
      data-destructive={destructive ? "true" : undefined}
      onClick={(event) => {
        playSound("click");
        onClick?.(event);
      }}
      className={cn(
        ITEM_CLASS,
        inset && "pl-8",
        destructive && DESTRUCTIVE_ITEM_CLASS,
        className,
      )}
      {...props}
    />
  );
}

export interface MenubarCheckboxItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.CheckboxItem> {
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarCheckboxItem({
  className,
  children,
  onCheckedChange,
  ref,
  ...props
}: MenubarCheckboxItemProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseMenu.CheckboxItem
      ref={ref as React.Ref<HTMLElement>}
      onCheckedChange={(checked, details) => {
        playSound("toggle");
        onCheckedChange?.(checked, details);
      }}
      className={cn(ITEM_CLASS, className)}
      {...props}
    >
      <span className={INDICATOR_SLOT_CLASS} aria-hidden="true">
        <BaseMenu.CheckboxItemIndicator>
          <CheckIcon size={11} />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    </BaseMenu.CheckboxItem>
  );
}

export interface MenubarRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.RadioItem> {
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarRadioItem({
  className,
  children,
  onClick,
  ref,
  ...props
}: MenubarRadioItemProps) {
  const { playSound } = usePixelSound();

  return (
    <BaseMenu.RadioItem
      ref={ref as React.Ref<HTMLElement>}
      onClick={(event) => {
        playSound("toggle");
        onClick?.(event);
      }}
      className={cn(ITEM_CLASS, className)}
      {...props}
    >
      <span className={INDICATOR_SLOT_CLASS} aria-hidden="true">
        <BaseMenu.RadioItemIndicator>
          <RadioDot />
        </BaseMenu.RadioItemIndicator>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    </BaseMenu.RadioItem>
  );
}

export interface MenubarSubTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.SubmenuTrigger> {
  inset?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarSubTrigger({
  className,
  inset = false,
  children,
  ref,
  ...props
}: MenubarSubTriggerProps) {
  return (
    <BaseMenu.SubmenuTrigger
      ref={ref as React.Ref<HTMLElement>}
      className={cn(
        ITEM_CLASS,
        "data-[popup-open]:bg-[var(--nb-surface-alt)] data-[popup-open]:text-[var(--nb-fg)]",
        inset && "pl-8",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <ChevronRightIcon size={12} className="ml-auto shrink-0 opacity-80" />
    </BaseMenu.SubmenuTrigger>
  );
}

export interface MenubarSeparatorProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Separator> {
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarSeparator({
  className,
  ref,
  ...props
}: MenubarSeparatorProps) {
  return (
    <BaseMenu.Separator
      ref={ref}
      className={cn(SEPARATOR_CLASS, className)}
      {...props}
    />
  );
}

export interface MenubarGroupLabelProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.GroupLabel> {
  ref?: React.Ref<HTMLDivElement>;
}

export function MenubarGroupLabel({
  className,
  ref,
  ...props
}: MenubarGroupLabelProps) {
  return (
    <BaseMenu.GroupLabel
      ref={ref}
      className={cn(GROUP_LABEL_CLASS, className)}
      {...props}
    />
  );
}

export interface MenubarShortcutProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  ref?: React.Ref<HTMLSpanElement>;
}

export function MenubarShortcut({
  className,
  ref,
  ...props
}: MenubarShortcutProps) {
  return (
    <span ref={ref} className={cn(SHORTCUT_CLASS, className)} {...props} />
  );
}
