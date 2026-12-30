/**
 * @registry
 * name="sheet"
 * type="ui"
 * title="Sheet"
 * description="Slide-in pixel drawer panel powered by Base UI Dialog with left, right, and bottom sheet orientations."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { WindowCloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export const Sheet = BaseDialog.Root;
export const SheetPortal = BaseDialog.Portal;

export type SheetSide = "left" | "right" | "bottom";

export interface SheetTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function SheetTrigger({ className, ref, ...props }: SheetTriggerProps) {
  return (
    <BaseDialog.Trigger ref={ref} className={cn(className)} {...props} />
  );
}

export interface SheetBackdropProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Backdrop> {
  ref?: React.Ref<HTMLDivElement>;
}

export function SheetBackdrop({
  className,
  ref,
  ...props
}: SheetBackdropProps) {
  return (
    <BaseDialog.Backdrop
      ref={ref}
      className={cn(
        "fixed inset-0 z-50 bg-black/60 transition-opacity duration-100",
        className,
      )}
      {...props}
    />
  );
}

export interface SheetPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  /** Edge of the viewport where the sheet slides in. Defaults to "right". */
  side?: SheetSide;
  ref?: React.Ref<HTMLDivElement>;
}

const SIDE_VIEWPORT_CLASSES: Record<SheetSide, string> = {
  right: "items-stretch justify-end",
  left: "items-stretch justify-start",
  bottom: "items-end justify-stretch",
};

const SIDE_POPUP_CLASSES: Record<SheetSide, string> = {
  right: "h-full w-full max-w-md border-l-2 border-t-0 border-r-0 border-b-0",
  left: "h-full w-full max-w-md border-r-2 border-t-0 border-l-0 border-b-0",
  bottom: "w-full max-h-[85dvh] border-t-2 border-l-0 border-r-0 border-b-0",
};

export function SheetPopup({
  side = "right",
  className,
  children,
  ref,
  ...props
}: SheetPopupProps) {
  return (
    <BaseDialog.Viewport
      className={cn("fixed inset-0 z-50 flex", SIDE_VIEWPORT_CLASSES[side])}
    >
      <BaseDialog.Popup
        ref={ref}
        data-slot="sheet-popup"
        data-side={side}
        className={cn(
          "nb-surface nb-sheet-popup relative flex flex-col overflow-hidden",
          "bg-[var(--nb-surface)] text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
          "shadow-[0_0_0_2px_var(--nb-border)]",
          SIDE_POPUP_CLASSES[side],
          className,
        )}
        {...props}
      >
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Viewport>
  );
}

export interface SheetHeaderProps extends React.ComponentPropsWithRef<"div"> {
  /** Renders the compact pixel close button on the right edge of the header. */
  showClose?: boolean;
  /** Accessible label for the close button. */
  closeLabel?: string;
}

export function SheetHeader({
  className,
  showClose = true,
  closeLabel = "Close",
  children,
  ref,
  ...props
}: SheetHeaderProps) {
  return (
    <div
      ref={ref}
      data-slot="sheet-header"
      data-nb-header=""
      className={cn(
        "nb-titlebar group/nb-header flex items-center justify-between gap-3 px-4 py-2.5",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      {showClose && (
        <BaseDialog.Close
          aria-label={closeLabel}
          className={cn(
            "nb-interactive nb-touch-target inline-flex h-6 w-6 shrink-0 items-center justify-center",
            "border-2 border-current bg-transparent text-current hover:opacity-80",
          )}
        >
          <WindowCloseIcon size={12} />
        </BaseDialog.Close>
      )}
    </div>
  );
}

export interface SheetTitleProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Title> {
  ref?: React.Ref<HTMLHeadingElement>;
}

export function SheetTitle({ className, ref, ...props }: SheetTitleProps) {
  return (
    <BaseDialog.Title
      ref={ref}
      className={cn(
        "nb-font-display text-base font-bold leading-tight tracking-wide",
        className,
      )}
      {...props}
    />
  );
}

export interface SheetDescriptionProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Description> {
  ref?: React.Ref<HTMLParagraphElement>;
}

export function SheetDescription({
  className,
  ref,
  ...props
}: SheetDescriptionProps) {
  return (
    <BaseDialog.Description
      ref={ref}
      className={cn(
        "text-xs sm:text-sm leading-relaxed text-[var(--nb-muted)]",
        "group-data-[nb-header]/nb-header:text-inherit group-data-[nb-header]/nb-header:opacity-90",
        className,
      )}
      {...props}
    />
  );
}

export type SheetBodyProps = React.ComponentPropsWithRef<"div">;

export function SheetBody({ className, ref, ...props }: SheetBodyProps) {
  return (
    <div
      ref={ref}
      data-slot="sheet-body"
      className={cn("flex-1 overflow-y-auto p-4", className)}
      {...props}
    />
  );
}

export type SheetFooterProps = React.ComponentPropsWithRef<"div">;

export function SheetFooter({ className, ref, ...props }: SheetFooterProps) {
  return (
    <div
      ref={ref}
      data-slot="sheet-footer"
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 px-4 py-3",
        "border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    />
  );
}

export interface SheetCloseProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Close> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function SheetClose({ className, ref, ...props }: SheetCloseProps) {
  return (
    <BaseDialog.Close ref={ref} className={cn(className)} {...props} />
  );
}
