/**
 * @registry
 * name="toast"
 * type="ui"
 * title="Toast"
 * description="Accessible pixel toast notifications powered by Base UI with semantic variants, close button, and optional 8-bit sound FX."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { CloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type ToastVariant = "default" | "success" | "warning" | "danger";

export interface ToastData {
  variant?: ToastVariant;
}

export interface ToastOptions {
  /** Primary heading displayed inside the toast. */
  title?: React.ReactNode;
  /** Supporting message displayed below the title. */
  description?: React.ReactNode;
  /** Semantic color variant. Defaults to "default". */
  variant?: ToastVariant;
  /** Auto-dismiss delay in milliseconds (0 disables auto-dismiss). */
  duration?: number;
  /** Optional unique ID to update an existing toast in place. */
  id?: string;
}

export interface ToastProviderProps
  extends React.ComponentPropsWithoutRef<typeof BaseToast.Provider> {}

export function ToastProvider({
  timeout = 4500,
  limit = 4,
  ...props
}: ToastProviderProps) {
  return <BaseToast.Provider timeout={timeout} limit={limit} {...props} />;
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  default: "bg-[var(--nb-surface)]! text-[var(--nb-fg)]!",
  success:
    "bg-[color-mix(in_srgb,var(--nb-success)_14%,var(--nb-surface))]! text-[var(--nb-fg)]! [--nb-border:var(--nb-success)]",
  warning:
    "bg-[color-mix(in_srgb,var(--nb-warning)_16%,var(--nb-surface))]! text-[var(--nb-fg)]! [--nb-border:var(--nb-warning)]",
  danger:
    "bg-[var(--nb-danger)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-danger)]",
};

const VARIANT_ACCENT: Record<ToastVariant, string> = {
  default: "var(--nb-accent)",
  success: "var(--nb-success)",
  warning: "var(--nb-warning)",
  danger: "var(--nb-status-fg)",
};

function isToastVariant(value: unknown): value is ToastVariant {
  return (
    value === "default" ||
    value === "success" ||
    value === "warning" ||
    value === "danger"
  );
}

export interface ToastViewportProps
  extends React.ComponentPropsWithoutRef<typeof BaseToast.Viewport> {
  /** Accessible label for the close button rendered on each toast. */
  closeLabel?: string;
  /** Ref forwarded to the viewport container. */
  ref?: React.Ref<HTMLDivElement>;
}

export function ToastViewport({
  className,
  closeLabel = "Close notification",
  ref,
  ...props
}: ToastViewportProps) {
  const { toasts } = BaseToast.useToastManager<ToastData>();

  return (
    <BaseToast.Portal>
      <BaseToast.Viewport
        ref={ref}
        aria-live="polite"
        className={cn(
          "fixed right-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
          className,
        )}
        {...props}
      >
        {toasts.map((item) => {
          const variant: ToastVariant = isToastVariant(item.data?.variant)
            ? item.data.variant
            : isToastVariant(item.type)
              ? item.type
              : "default";

          return (
            <BaseToast.Root
              key={item.id}
              toast={item}
              data-variant={variant}
              className={cn(
                "nb-frame nb-popover-popup relative flex w-full items-start gap-3 p-3.5 outline-none",
                VARIANT_STYLES[variant],
              )}
            >
              <span
                aria-hidden="true"
                className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0"
                style={{ backgroundColor: VARIANT_ACCENT[variant] }}
              />
              <BaseToast.Content className="flex min-w-0 flex-1 flex-col gap-0.5">
                {item.title && (
                  <BaseToast.Title className="nb-font-display text-sm font-bold leading-tight tracking-wide">
                    {item.title}
                  </BaseToast.Title>
                )}
                {item.description && (
                  <BaseToast.Description
                    className={cn(
                      "text-xs leading-relaxed",
                      variant === "danger"
                        ? "text-current opacity-95"
                        : "text-[var(--nb-muted)]",
                    )}
                  >
                    {item.description}
                  </BaseToast.Description>
                )}
              </BaseToast.Content>
              <BaseToast.Close
                aria-hidden={false}
                aria-label={closeLabel}
                className={cn(
                  "nb-interactive inline-flex h-6 w-6 shrink-0 items-center justify-center",
                  "border-2 border-current bg-transparent text-current hover:opacity-80",
                )}
              >
                <CloseIcon size={12} />
              </BaseToast.Close>
            </BaseToast.Root>
          );
        })}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
}

export function useToast() {
  const manager = BaseToast.useToastManager<ToastData>();
  const { playSound } = usePixelSound();

  const toast = React.useCallback(
    ({
      title,
      description,
      variant = "default",
      duration,
      id,
    }: ToastOptions): string => {
      playSound(variant === "danger" ? "error" : "confirm");
      return manager.add({
        id,
        title,
        description,
        type: variant,
        timeout: duration,
        data: { variant },
      });
    },
    [manager, playSound],
  );

  return React.useMemo(
    () => ({
      toast,
      dismiss: manager.close,
      update: manager.update,
      promise: manager.promise,
      toasts: manager.toasts,
    }),
    [toast, manager.close, manager.update, manager.promise, manager.toasts],
  );
}
