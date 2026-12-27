/**
 * @registry
 * name="secret-field"
 * type="ui"
 * title="Secret Field"
 * description="API key and token display field with mask toggle, clipboard copy feedback, and optional async rotate action."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  CheckIcon,
  CopyIcon,
  EyeIcon,
  EyeOffIcon,
  RefreshIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface SecretFieldProps {
  /** The secret string value (API key, token, webhook secret). */
  value: string;
  /** Optional label rendered above the field. */
  label?: React.ReactNode;
  /** Optional helper text rendered below the field. */
  description?: React.ReactNode;
  /** Masks the secret value initially. Defaults to true. */
  maskedByDefault?: boolean;
  /** Shows the copy-to-clipboard button. Defaults to true. */
  copyable?: boolean;
  /** Optional rotate handler (sync or async). Renders a Rotate button when provided. */
  onRotate?: () => Promise<void> | void;
  /** Number of leading characters kept visible while masked. Defaults to 0. */
  showPrefix?: number;
  /** Character used to mask hidden glyphs. Defaults to "•". */
  maskChar?: string;
  /** Maximum number of mask characters rendered. Defaults to 24. */
  maxMaskLength?: number;
  /** Accessible label for the copy button. */
  copyLabel?: string;
  /** Feedback label shown briefly after copying. */
  copiedLabel?: string;
  /** Label for the rotate button. */
  rotateLabel?: string;
  /** Optional element id. */
  id?: string;
  /** Extra classes applied to the outer container. */
  className?: string;
}

export function SecretField({
  value,
  label,
  description,
  maskedByDefault = true,
  copyable = true,
  onRotate,
  showPrefix = 0,
  maskChar = "•",
  maxMaskLength = 24,
  copyLabel = "Copy",
  copiedLabel = "Copied!",
  rotateLabel = "Rotate",
  id,
  className,
}: SecretFieldProps) {
  const { playSound } = usePixelSound();
  const [revealed, setRevealed] = React.useState(!maskedByDefault);
  const [copied, setCopied] = React.useState(false);
  const [rotating, setRotating] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const displayValue = React.useMemo(() => {
    if (revealed) return value;
    const prefixLen = Math.max(0, Math.min(showPrefix, value.length));
    const prefix = value.slice(0, prefixLen);
    const hiddenLen = Math.min(
      Math.max(value.length - prefixLen, 6),
      maxMaskLength,
    );
    return `${prefix}${maskChar.repeat(hiddenLen)}`;
  }, [revealed, value, showPrefix, maskChar, maxMaskLength]);

  const handleToggleReveal = () => {
    playSound("toggle");
    setRevealed((prev) => !prev);
  };

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts; still surface feedback.
    }
    if (!mountedRef.current) return;
    playSound("confirm");
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setCopied(false);
    }, 1600);
  };

  const handleRotate = async () => {
    if (!onRotate || rotating) return;
    playSound("click");
    setRotating(true);
    try {
      await onRotate();
      if (mountedRef.current) playSound("success");
    } catch {
      if (mountedRef.current) playSound("error");
    } finally {
      if (mountedRef.current) setRotating(false);
    }
  };

  return (
    <div
      data-slot="secret-field"
      data-revealed={revealed ? "true" : "false"}
      className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}
    >
      {label && (
        <label
          htmlFor={id}
          className="nb-font-display text-xs font-bold uppercase tracking-wide text-[var(--nb-fg)]"
        >
          {label}
        </label>
      )}
      <div className="nb-inset flex min-w-0 flex-wrap items-center gap-1.5 bg-[var(--nb-surface)] px-2.5 py-1.5 sm:flex-nowrap">
        <code
          id={id}
          data-slot="secret-field-value"
          className="nb-font-mono min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1 text-xs font-bold text-[var(--nb-fg)] sm:text-sm"
        >
          {displayValue}
        </code>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleToggleReveal}
            aria-label={revealed ? "Hide secret" : "Show secret"}
            aria-pressed={revealed}
            data-slot="secret-field-toggle"
            className="nb-interactive inline-flex h-8 w-8 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]"
          >
            {revealed ? <EyeOffIcon size={14} /> : <EyeIcon size={14} />}
          </button>

          {copyable && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? copiedLabel : copyLabel}
              data-slot="secret-field-copy"
              className={cn(
                "nb-interactive nb-font-display inline-flex h-8 items-center justify-center gap-1.5 border-2 border-[var(--nb-border)] px-2.5 text-xs font-bold",
                copied
                  ? "border-[var(--nb-success)] bg-[var(--nb-success)] text-[var(--nb-bg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
              )}
            >
              {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              <span>{copied ? copiedLabel : copyLabel}</span>
            </button>
          )}

          {onRotate && (
            <button
              type="button"
              onClick={handleRotate}
              disabled={rotating}
              aria-busy={rotating || undefined}
              aria-label={rotateLabel}
              data-slot="secret-field-rotate"
              className="nb-interactive nb-font-display inline-flex h-8 items-center justify-center gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 text-xs font-bold text-[var(--nb-accent-fg)] disabled:opacity-60"
            >
              <RefreshIcon
                size={12}
                className={cn(rotating && "animate-spin motion-reduce:animate-none")}
              />
              <span>{rotateLabel}</span>
            </button>
          )}
        </div>
      </div>
      {description && (
        <p className="text-xs leading-snug text-[var(--nb-muted)]">{description}</p>
      )}
    </div>
  );
}
