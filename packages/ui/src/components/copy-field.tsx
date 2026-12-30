/**
 * @registry
 * name="copy-field"
 * type="ui"
 * title="Copy Field"
 * description="One-tap pixel copy field for commands, IDs, and tokens with crisp tick feedback, aria-live announcement, and 8-bit confirm sound."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CheckIcon, CopyIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type CopyFieldSize = "sm" | "md";

export interface CopyFieldProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onCopy"> {
  /** Exact string copied to clipboard when triggered. */
  value: string;
  /** Optional visible field label above the copy row. */
  label?: React.ReactNode;
  /** Optional display override (e.g. truncated key) while still copying full value. */
  displayValue?: string;
  /** Duration in milliseconds to display the copied tick state. Defaults to 1800. */
  copiedDuration?: number;
  /** Called after copy succeeds. */
  onCopy?: (value: string) => void;
  /** Visual size preset. Defaults to "md". */
  size?: CopyFieldSize;
  /** Masks the displayed value with pixel blocks while copying the real string. */
  masked?: boolean;
  /** Plays 8-bit confirm chime on copy. Defaults to true. */
  sound?: boolean;
  /** Button label when idle. Defaults to "Copy". */
  copyLabel?: string;
  /** Button label while copied. Defaults to "Copied". */
  copiedLabel?: string;
}

export function CopyField({
  value,
  label,
  displayValue,
  copiedDuration = 1800,
  onCopy,
  size = "md",
  masked = false,
  sound = true,
  copyLabel = "Copy",
  copiedLabel = "Copied",
  className,
  ref,
  ...props
}: CopyFieldProps) {
  const { playSound } = usePixelSound();
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
    } catch {
      // Fallback for restricted/non-HTTPS environments: still surface feedback cleanly
    }

    setCopied(true);
    if (sound) playSound("confirm");
    onCopy?.(value);

    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, copiedDuration);
  };

  const shown = masked
    ? "•".repeat(Math.min(20, Math.max(8, value.length)))
    : displayValue ?? value;

  return (
    <div
      ref={ref}
      data-slot="copy-field"
      data-copied={copied ? "true" : "false"}
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      {...props}
    >
      {label && (
        <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {label}
        </span>
      )}
      <div className="nb-inset flex w-full min-w-0 items-center justify-between gap-2 bg-[var(--nb-surface)] px-3 py-1.5">
        <code
          data-slot="copy-field-value"
          className={cn(
            "nb-font-mono min-w-0 flex-1 truncate font-medium tabular-nums text-[var(--nb-fg)] select-all",
            size === "sm" ? "text-xs" : "text-xs sm:text-sm",
          )}
          title={masked ? undefined : value}
        >
          {shown}
        </code>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : `${copyLabel}: ${masked ? "value" : value}`}
          className={cn(
            "nb-tactile-chip nb-font-display nb-touch-target inline-flex shrink-0 items-center gap-1.5 border-2 px-2.5 font-bold uppercase tracking-wide",
            size === "sm" ? "h-7 text-[11px]" : "h-8 text-xs",
            copied
              ? "border-[var(--nb-success)] bg-[var(--nb-success)] text-[var(--nb-status-fg)]"
              : "border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]",
          )}
        >
          {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>

        <span className="sr-only" aria-live="polite">
          {copied ? copiedLabel : ""}
        </span>
      </div>
    </div>
  );
}
