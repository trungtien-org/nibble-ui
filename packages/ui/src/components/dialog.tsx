/**
 * @registry
 * name="dialog"
 * type="ui"
 * title="Dialog"
 * description="Accessible modal dialog powered by Base UI using Nibble pixel frames, themed titlebar, and crisp close button."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { WindowCloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export const Dialog = BaseDialog.Root;
export const DialogPortal = BaseDialog.Portal;

export interface DialogTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function DialogTrigger({ className, ref, ...props }: DialogTriggerProps) {
  return (
    <BaseDialog.Trigger ref={ref} className={cn(className)} {...props} />
  );
}

export interface DialogBackdropProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Backdrop> {
  ref?: React.Ref<HTMLDivElement>;
}

export function DialogBackdrop({ className, ref, ...props }: DialogBackdropProps) {
  return (
    <BaseDialog.Backdrop
      ref={ref}
      className={cn(
        "nb-dialog-backdrop fixed inset-0 z-50 bg-black/60",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function DialogPopup({ className, children, ref, ...props }: DialogPopupProps) {
  return (
    <BaseDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <BaseDialog.Popup
        ref={ref}
        className={cn(
          "nb-frame nb-dialog-popup relative flex w-full max-w-lg max-h-[85dvh] flex-col overflow-y-auto",
          "text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
          className,
        )}
        {...props}
      >
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Viewport>
  );
}

export interface DialogHeaderProps extends React.ComponentPropsWithRef<"div"> {
  /** Renders the compact pixel close button on the right edge of the titlebar. */
  showClose?: boolean;
  /** Accessible label for the built-in close button. */
  closeLabel?: string;
}

export function DialogHeader({
  className,
  showClose = true,
  closeLabel = "Close",
  children,
  ref,
  ...props
}: DialogHeaderProps) {
  return (
    <div
      ref={ref}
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

export interface DialogTitleProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Title> {
  ref?: React.Ref<HTMLHeadingElement>;
}

export function DialogTitle({ className, ref, ...props }: DialogTitleProps) {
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

export interface DialogDescriptionProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Description> {
  ref?: React.Ref<HTMLParagraphElement>;
}

export function DialogDescription({
  className,
  ref,
  ...props
}: DialogDescriptionProps) {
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

export type DialogFooterProps = React.ComponentPropsWithRef<"div">;

export function DialogFooter({ className, ref, ...props }: DialogFooterProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 px-4 py-3",
        "border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogCloseProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialog.Close> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function DialogClose({ className, ref, ...props }: DialogCloseProps) {
  return (
    <BaseDialog.Close ref={ref} className={cn(className)} {...props} />
  );
}
