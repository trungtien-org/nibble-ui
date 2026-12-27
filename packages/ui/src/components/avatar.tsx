/**
 * @registry
 * name="avatar"
 * type="ui"
 * title="Avatar"
 * description="Sharp square pixel avatar powered by Base UI with fallback initials and optional online/busy/offline status dot."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cn } from "../lib/cn";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarStatus = "online" | "busy" | "offline";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

const STATUS_DOT_CLASSES: Record<AvatarSize, string> = {
  sm: "h-2.5 w-2.5 -right-0.5 -bottom-0.5",
  md: "h-3 w-3 -right-1 -bottom-1",
  lg: "h-3.5 w-3.5 -right-1 -bottom-1",
};

const STATUS_COLOR_VARS: Record<AvatarStatus, string> = {
  online: "var(--nb-success)",
  busy: "var(--nb-danger)",
  offline: "var(--nb-muted)",
};

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof BaseAvatar.Root> {
  /** Size preset for the square pixel frame. Defaults to "md". */
  size?: AvatarSize;
  /** Optional presence indicator rendered in the bottom-right corner. */
  status?: AvatarStatus;
  /** Ref forwarded to the Avatar root element. */
  ref?: React.Ref<HTMLSpanElement>;
}

export function Avatar({
  className,
  size = "md",
  status,
  children,
  ref,
  ...props
}: AvatarProps) {
  return (
    <span className="relative inline-flex shrink-0 align-middle">
      <BaseAvatar.Root
        ref={ref}
        data-size={size}
        data-status={status}
        className={cn(
          "nb-frame relative inline-flex shrink-0 items-center justify-center overflow-hidden p-0 select-none",
          "bg-[var(--nb-surface-alt)]!",
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {children}
      </BaseAvatar.Root>
      {status && (
        <span
          data-testid="nibble-avatar-status"
          data-status={status}
          aria-label={`Status: ${status}`}
          className={cn(
            "absolute border-2 border-[var(--nb-surface)]",
            STATUS_DOT_CLASSES[size],
          )}
          style={{ backgroundColor: STATUS_COLOR_VARS[status] }}
        />
      )}
    </span>
  );
}

export interface AvatarImageProps
  extends React.ComponentPropsWithoutRef<typeof BaseAvatar.Image> {
  ref?: React.Ref<HTMLImageElement>;
}

export function AvatarImage({
  className,
  ref,
  ...props
}: AvatarImageProps) {
  return (
    <BaseAvatar.Image
      ref={ref}
      className={cn("nb-pixelated h-full w-full object-cover", className)}
      {...props}
    />
  );
}

export interface AvatarFallbackProps
  extends React.ComponentPropsWithoutRef<typeof BaseAvatar.Fallback> {
  ref?: React.Ref<HTMLSpanElement>;
}

export function AvatarFallback({
  className,
  ref,
  ...props
}: AvatarFallbackProps) {
  return (
    <BaseAvatar.Fallback
      ref={ref}
      className={cn(
        "nb-font-display flex h-full w-full items-center justify-center font-bold uppercase tracking-wider",
        "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
        className,
      )}
      {...props}
    />
  );
}
