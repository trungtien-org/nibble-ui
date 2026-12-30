/**
 * @registry
 * name="action-button"
 * type="ui"
 * title="Action & Hold Buttons"
 * description="Stateful ActionButton (idle → loading → success/error → idle) and tactile press-and-hold HoldButton with pixel progress fill."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CheckIcon, CloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/*                                ActionButton                                */
/* -------------------------------------------------------------------------- */

export type ActionStatus = "idle" | "loading" | "success" | "error";

export interface ActionButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "onClick"> {
  /** Controlled status override. */
  status?: ActionStatus;
  /** Sync or async action executed when clicked. Automatically manages loading/success/error morphing. */
  onAction?: () => Promise<void> | void;
  /** Optional raw click handler called alongside onAction. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Label shown while loading. */
  loadingText?: React.ReactNode;
  /** Label shown on success. Defaults to "Done!". */
  successText?: React.ReactNode;
  /** Label shown on error. Defaults to "Failed". */
  errorText?: React.ReactNode;
  /** Delay in ms before automatically returning to idle after success/error. Defaults to 1600. */
  resetDelayMs?: number;
  /** Visual style preset in idle state. Defaults to "primary". */
  variant?: "primary" | "secondary" | "outline" | "danger";
  /** Size preset. Defaults to "md". */
  size?: "sm" | "md" | "lg";
  /** Plays 8-bit FX when actions fire/complete. Defaults to true. */
  sound?: boolean;
}

const ACTION_SIZE_CLASSES: Record<NonNullable<ActionButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

const ACTION_VARIANT_CLASSES: Record<
  NonNullable<ActionButtonProps["variant"]>,
  string
> = {
  primary: "bg-none! bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!",
  secondary: "bg-none! bg-[var(--nb-surface-alt)]! text-[var(--nb-fg)]!",
  outline: "bg-[var(--nb-surface)]! text-[var(--nb-fg)]!",
  danger:
    "bg-none! bg-[var(--nb-danger)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-danger)]",
};

export function ActionButton({
  status: controlledStatus,
  onAction,
  onClick,
  loadingText,
  successText = "Done!",
  errorText = "Failed",
  resetDelayMs = 1600,
  variant = "primary",
  size = "md",
  sound = true,
  disabled,
  type = "button",
  className,
  children,
  ref,
  ...props
}: ActionButtonProps) {
  const { playSound } = usePixelSound();
  const [internalStatus, setInternalStatus] = React.useState<ActionStatus>("idle");
  const resetTimerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);

  const status = controlledStatus ?? internalStatus;

  const clearResetTimer = React.useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearResetTimer();
    };
  }, [clearResetTimer]);

  const scheduleReset = React.useCallback(() => {
    if (resetDelayMs <= 0) return;
    clearResetTimer();
    resetTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setInternalStatus("idle");
      }
    }, resetDelayMs);
  }, [clearResetTimer, resetDelayMs]);

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || status === "loading") {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (!onAction) return;

    if (sound) playSound("click");
    clearResetTimer();
    if (controlledStatus === undefined) setInternalStatus("loading");

    try {
      await onAction();
      if (!mountedRef.current) return;
      if (sound) playSound("success");
      if (controlledStatus === undefined) {
        setInternalStatus("success");
        scheduleReset();
      }
    } catch {
      if (!mountedRef.current) return;
      if (sound) playSound("error");
      if (controlledStatus === undefined) {
        setInternalStatus("error");
        scheduleReset();
      }
    }
  };

  const statusClass =
    status === "success"
      ? "bg-none! bg-[var(--nb-success)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-success)]"
      : status === "error"
        ? "bg-none! bg-[var(--nb-danger)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-danger)]"
        : ACTION_VARIANT_CLASSES[variant];

  return (
    <button
      ref={ref}
      type={type}
      disabled={Boolean(disabled || status === "loading")}
      aria-busy={status === "loading" || undefined}
      data-slot="action-button"
      data-status={status}
      onClick={handleClick}
      className={cn(
        "nb-frame nb-interactive nb-font-display inline-grid place-items-center",
        "whitespace-nowrap font-bold tracking-wide leading-none select-none",
        "disabled:pointer-events-none disabled:opacity-70",
        ACTION_SIZE_CLASSES[size],
        statusClass,
        className,
      )}
      {...props}
    >
      {/* Keep idle label width reserved in the grid cell to prevent horizontal jump */}
      <span
        aria-hidden={status !== "idle" || undefined}
        className={cn(
          "col-start-1 row-start-1 inline-flex items-center justify-center gap-2",
          status !== "idle" && "invisible",
        )}
      >
        {children}
      </span>
      {status !== "idle" && (
        <span className="col-start-1 row-start-1 inline-flex items-center justify-center gap-2">
          {status === "loading" && (
            <>
              <span
                aria-hidden="true"
                data-testid="nibble-action-dots"
                className="inline-flex items-center gap-1"
              >
                <span className="nb-blink-cursor inline-block h-[5px] w-[5px] bg-current" />
                <span
                  className="nb-blink-cursor inline-block h-[5px] w-[5px] bg-current"
                  style={{ animationDelay: "160ms" }}
                />
                <span
                  className="nb-blink-cursor inline-block h-[5px] w-[5px] bg-current"
                  style={{ animationDelay: "320ms" }}
                />
              </span>
              <span>{loadingText ?? children}</span>
            </>
          )}
          {status === "success" && (
            <>
              <CheckIcon size={14} className="shrink-0" />
              <span>{successText}</span>
            </>
          )}
          {status === "error" && (
            <>
              <CloseIcon size={14} className="shrink-0" />
              <span>{errorText}</span>
            </>
          )}
        </span>
      )}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 HoldButton                                 */
/* -------------------------------------------------------------------------- */

export type HoldButtonVariant = "danger" | "primary";

export interface HoldButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "onClick"> {
  /** Hold duration in milliseconds required to confirm. Defaults to 1200. */
  durationMs?: number;
  /** Called once when the hold completes. */
  onConfirm: () => void;
  /** Visual variant. Defaults to "danger". */
  variant?: HoldButtonVariant;
  /** Size preset. Defaults to "md". */
  size?: "sm" | "md" | "lg";
  /** Text displayed while actively holding. */
  holdText?: React.ReactNode;
  /** Text displayed briefly after confirmation. Defaults to "Confirmed!". */
  confirmedText?: React.ReactNode;
  /** Delay before resetting from confirmed state. Defaults to 1200. */
  resetDelayMs?: number;
  /** Plays 8-bit FX on hold/confirm. Defaults to true. */
  sound?: boolean;
}

const TICK_MS = 25;

export function HoldButton({
  durationMs = 1200,
  onConfirm,
  variant = "danger",
  size = "md",
  holdText,
  confirmedText = "Confirmed!",
  resetDelayMs = 1200,
  sound = true,
  disabled,
  type = "button",
  className,
  children,
  ref,
  ...props
}: HoldButtonProps) {
  const { playSound } = usePixelSound();
  const [holding, setHolding] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const intervalRef = React.useRef<number | null>(null);
  const resetTimerRef = React.useRef<number | null>(null);
  const elapsedRef = React.useRef(0);
  const onConfirmRef = React.useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const stopHolding = React.useCallback((resetProgress = true) => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setHolding(false);
    elapsedRef.current = 0;
    if (resetProgress) {
      setProgress(0);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      stopHolding(false);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, [stopHolding]);

  const startHolding = () => {
    if (disabled || confirmed || intervalRef.current !== null) return;
    const safeDuration = Math.max(100, durationMs);
    if (sound) playSound("blip");
    setHolding(true);
    elapsedRef.current = 0;
    setProgress(0);

    intervalRef.current = window.setInterval(() => {
      elapsedRef.current += TICK_MS;
      const ratio = Math.min(1, elapsedRef.current / safeDuration);
      setProgress(ratio);

      if (ratio >= 1) {
        stopHolding(false);
        setProgress(1);
        setConfirmed(true);
        if (sound) playSound("confirm");
        onConfirmRef.current();

        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
        }
        if (resetDelayMs > 0) {
          resetTimerRef.current = window.setTimeout(() => {
            setConfirmed(false);
            setProgress(0);
          }, resetDelayMs);
        }
      }
    }, TICK_MS);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === " " || event.key === "Enter") && !event.repeat) {
      event.preventDefault();
      startHolding();
    }
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!confirmed) stopHolding(true);
    }
  };

  const progressPercent = Math.round(progress * 100);
  const fillClass =
    variant === "danger"
      ? "bg-[var(--nb-danger)]"
      : "bg-[var(--nb-accent)]";
  const textClass =
    confirmed || progress > 0.55
      ? variant === "danger"
        ? "text-[var(--nb-status-fg)]"
        : "text-[var(--nb-accent-fg)]"
      : "text-[var(--nb-fg)]";

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      role="button"
      aria-valuenow={progressPercent}
      data-slot="hold-button"
      data-variant={variant}
      data-holding={holding ? "true" : undefined}
      data-confirmed={confirmed ? "true" : undefined}
      data-progress={progressPercent}
      onPointerDown={startHolding}
      onPointerUp={() => {
        if (!confirmed) stopHolding(true);
      }}
      onPointerLeave={() => {
        if (!confirmed) stopHolding(true);
      }}
      onPointerCancel={() => {
        if (!confirmed) stopHolding(true);
      }}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={() => {
        if (!confirmed) stopHolding(true);
      }}
      className={cn(
        "nb-frame nb-font-display relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden",
        "whitespace-nowrap bg-[var(--nb-surface)]! font-bold tracking-wide leading-none select-none touch-none",
        "disabled:cursor-not-allowed disabled:opacity-55",
        variant === "danger" && "[--nb-border:var(--nb-danger)]",
        confirmed && "bg-[var(--nb-success)]! text-[var(--nb-status-fg)]! [--nb-border:var(--nb-success)]",
        ACTION_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {!confirmed && (
        <span
          aria-hidden="true"
          data-slot="hold-button-fill"
          className={cn("pointer-events-none absolute inset-y-0 left-0", fillClass)}
          style={{ width: `${progressPercent}%` }}
        />
      )}
      <span
        className={cn(
          "relative z-10 inline-flex items-center gap-1.5",
          confirmed ? "text-[var(--nb-status-fg)]" : textClass,
        )}
      >
        {confirmed ? (
          <>
            <CheckIcon size={14} className="shrink-0" />
            <span>{confirmedText}</span>
          </>
        ) : holding ? (
          (holdText ?? children)
        ) : (
          children
        )}
      </span>
    </button>
  );
}
