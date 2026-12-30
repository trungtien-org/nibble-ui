/**
 * @registry
 * name="alert-dialog"
 * type="ui"
 * title="Alert Dialog"
 * description="Accessible modal alert and confirmation dialog powered by Base UI with 4 semantic tones and optional 8-bit sound FX."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { CheckIcon, InfoIcon, WarningIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type AlertDialogTone = "info" | "success" | "warning" | "danger";

const AlertDialogToneContext = React.createContext<AlertDialogTone>("info");

/** Crisp inline 16x16 pixel octagon-cross icon for danger alert dialogs. */
function DangerToneIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM13 3h1v2h-1zM1 5h1v6h-1zM14 5h1v6h-1zM2 11h1v2h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z" />
      <path d="M5 5h2v1h-2zM9 5h2v1h-2zM6 6h4v1h-4zM7 7h2v2h-2zM6 9h4v1h-4zM5 10h2v1h-2zM9 10h2v1h-2z" />
    </svg>
  );
}

function renderToneIcon(tone: AlertDialogTone): React.ReactNode {
  switch (tone) {
    case "success":
      return <CheckIcon size={16} />;
    case "warning":
      return <WarningIcon size={16} />;
    case "danger":
      return <DangerToneIcon size={16} />;
    case "info":
    default:
      return <InfoIcon size={16} />;
  }
}

export interface AlertDialogProps<Payload = unknown>
  extends BaseAlertDialog.Root.Props<Payload> {
  /** Plays 8-bit SFX when the alert dialog opens (when provider sound is enabled). */
  sound?: boolean;
}

export function AlertDialog<Payload = unknown>({
  sound = true,
  onOpenChange,
  ...props
}: AlertDialogProps<Payload>) {
  const { playSound } = usePixelSound();

  const handleOpenChange: BaseAlertDialog.Root.Props<Payload>["onOpenChange"] = (
    open,
    eventDetails,
  ) => {
    if (sound && open) {
      playSound("open");
    }
    onOpenChange?.(open, eventDetails);
  };

  return <BaseAlertDialog.Root onOpenChange={handleOpenChange} {...props} />;
}

export const AlertDialogPortal = BaseAlertDialog.Portal;

export interface AlertDialogTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function AlertDialogTrigger({ className, ref, ...props }: AlertDialogTriggerProps) {
  return <BaseAlertDialog.Trigger ref={ref} className={cn(className)} {...props} />;
}

export interface AlertDialogBackdropProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Backdrop> {
  ref?: React.Ref<HTMLDivElement>;
}

export function AlertDialogBackdrop({ className, ref, ...props }: AlertDialogBackdropProps) {
  return (
    <BaseAlertDialog.Backdrop
      ref={ref}
      className={cn(
        "fixed inset-0 z-50 bg-black/65 transition-opacity duration-100",
        className,
      )}
      {...props}
    />
  );
}

const POPUP_BORDER_TONE: Record<AlertDialogTone, string> = {
  info: "",
  success: "[--nb-border:var(--nb-success)]",
  warning: "[--nb-border:var(--nb-warning)]",
  danger: "[--nb-border:var(--nb-danger)]",
};

export interface AlertDialogPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Popup> {
  /** Semantic tone applied to header icon, border accent, and default action button. */
  tone?: AlertDialogTone;
  ref?: React.Ref<HTMLDivElement>;
}

export function AlertDialogPopup({
  className,
  tone = "info",
  children,
  ref,
  ...props
}: AlertDialogPopupProps) {
  return (
    <AlertDialogToneContext.Provider value={tone}>
      <BaseAlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <BaseAlertDialog.Popup
          ref={ref}
          data-nibble-component="alert-dialog"
          data-tone={tone}
          className={cn(
            "nb-frame nb-dialog-popup relative flex w-full max-w-md max-h-[85dvh] flex-col overflow-hidden",
            "bg-[var(--nb-surface)] text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
            POPUP_BORDER_TONE[tone],
            className,
          )}
          {...props}
        >
          {children}
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Viewport>
    </AlertDialogToneContext.Provider>
  );
}

const HEADER_TONE_STYLES: Record<AlertDialogTone, string> = {
  info: "nb-titlebar",
  success:
    "flex items-center gap-3 border-b-2 border-[var(--nb-success)] bg-[color-mix(in_srgb,var(--nb-success)_20%,var(--nb-surface))] text-[var(--nb-fg)]",
  warning:
    "flex items-center gap-3 border-b-2 border-[var(--nb-warning)] bg-[color-mix(in_srgb,var(--nb-warning)_22%,var(--nb-surface))] text-[var(--nb-fg)]",
  danger:
    "flex items-center gap-3 border-b-2 border-[var(--nb-border)] bg-[var(--nb-danger)] text-[var(--nb-status-fg)]",
};

const HEADER_ICON_TONE: Record<AlertDialogTone, string> = {
  info: "text-current",
  success: "text-[var(--nb-success)]",
  warning: "text-[var(--nb-warning)]",
  danger: "text-current",
};

export interface AlertDialogHeaderProps extends React.ComponentPropsWithRef<"div"> {
  /** Overrides the tone icon; pass null to hide the icon. */
  icon?: React.ReactNode | null;
  /** Optional tone override for this header. */
  tone?: AlertDialogTone;
}

export function AlertDialogHeader({
  className,
  icon,
  tone: toneProp,
  children,
  ref,
  ...props
}: AlertDialogHeaderProps) {
  const contextTone = React.useContext(AlertDialogToneContext);
  const tone = toneProp ?? contextTone;

  return (
    <div
      ref={ref}
      data-nb-alert-header=""
      data-tone={tone}
      className={cn(
        "group/nb-alert-header flex items-start gap-3 px-4 py-3",
        HEADER_TONE_STYLES[tone],
        className,
      )}
      {...props}
    >
      {icon !== null && (
        <span
          aria-hidden="true"
          className={cn("mt-0.5 inline-flex shrink-0", HEADER_ICON_TONE[tone])}
        >
          {icon === undefined ? renderToneIcon(tone) : icon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
    </div>
  );
}

export interface AlertDialogTitleProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Title> {
  ref?: React.Ref<HTMLHeadingElement>;
}

export function AlertDialogTitle({ className, ref, ...props }: AlertDialogTitleProps) {
  return (
    <BaseAlertDialog.Title
      ref={ref}
      className={cn(
        "nb-font-display text-base font-bold leading-tight tracking-wide",
        className,
      )}
      {...props}
    />
  );
}

export interface AlertDialogDescriptionProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Description> {
  ref?: React.Ref<HTMLParagraphElement>;
}

export function AlertDialogDescription({
  className,
  ref,
  ...props
}: AlertDialogDescriptionProps) {
  return (
    <BaseAlertDialog.Description
      ref={ref}
      className={cn(
        "px-4 py-3 text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm",
        "group-data-[nb-alert-header]/nb-alert-header:px-0 group-data-[nb-alert-header]/nb-alert-header:py-0",
        "group-data-[nb-alert-header]/nb-alert-header:text-inherit group-data-[nb-alert-header]/nb-alert-header:opacity-90",
        className,
      )}
      {...props}
    />
  );
}

export type AlertDialogFooterProps = React.ComponentPropsWithRef<"div">;

export function AlertDialogFooter({ className, ref, ...props }: AlertDialogFooterProps) {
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

const ACTION_TONE_STYLES: Record<AlertDialogTone, string> = {
  info: "bg-none! bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!",
  success:
    "bg-none! bg-[var(--nb-success)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-success)]",
  warning:
    "bg-none! bg-[var(--nb-warning)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-warning)]",
  danger:
    "bg-none! bg-[var(--nb-danger)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-danger)]",
};

export interface AlertDialogActionProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Close> {
  /** Optional tone override for the confirm action button. */
  tone?: AlertDialogTone;
  /** Plays confirm/error SFX when provider sound is enabled. */
  sound?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

export function AlertDialogAction({
  className,
  tone: toneProp,
  sound = true,
  onClick,
  ref,
  ...props
}: AlertDialogActionProps) {
  const contextTone = React.useContext(AlertDialogToneContext);
  const tone = toneProp ?? contextTone;
  const { playSound } = usePixelSound();

  const handleClick: NonNullable<AlertDialogActionProps["onClick"]> = (event) => {
    if (sound) {
      playSound(tone === "danger" ? "error" : "confirm");
    }
    onClick?.(event);
  };

  return (
    <BaseAlertDialog.Close
      ref={ref}
      data-tone={tone}
      onClick={handleClick}
      className={cn(
        "nb-frame nb-interactive nb-font-display inline-flex h-9 items-center justify-center gap-2 px-4 text-sm font-bold tracking-wide",
        "disabled:pointer-events-none disabled:opacity-55",
        ACTION_TONE_STYLES[tone],
        className,
      )}
      {...props}
    />
  );
}

export interface AlertDialogCancelProps
  extends React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Close> {
  /** Plays click SFX when provider sound is enabled. */
  sound?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

export function AlertDialogCancel({
  className,
  sound = true,
  onClick,
  ref,
  ...props
}: AlertDialogCancelProps) {
  const { playSound } = usePixelSound();

  const handleClick: NonNullable<AlertDialogCancelProps["onClick"]> = (event) => {
    if (sound) {
      playSound("click");
    }
    onClick?.(event);
  };

  return (
    <BaseAlertDialog.Close
      ref={ref}
      onClick={handleClick}
      className={cn(
        "nb-frame nb-interactive nb-font-display inline-flex h-9 items-center justify-center gap-2 px-4 text-sm font-bold tracking-wide",
        "bg-[var(--nb-surface)]! text-[var(--nb-fg)]!",
        "disabled:pointer-events-none disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}
