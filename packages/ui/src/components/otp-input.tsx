/**
 * @registry
 * name="otp-input"
 * type="ui"
 * title="OTP Input"
 * description="Multi-slot pixel verification code input with paste distribution, Backspace/Arrow navigation, masked mode, and mobile-safe sizing."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface OtpInputProps {
  /** Number of OTP character slots. Defaults to 6. */
  length?: number;
  /** Controlled OTP string value. */
  value?: string;
  /** Initial OTP string value for uncontrolled usage. */
  defaultValue?: string;
  /** Called whenever the OTP string changes. */
  onChange?: (value: string) => void;
  /** Called when all slots are filled with valid characters. */
  onComplete?: (value: string) => void;
  /** Masks entered characters like a password field. */
  masked?: boolean;
  /** Highlights slots with --nb-danger and sets aria-invalid. */
  error?: boolean;
  /** Disables all input slots. */
  disabled?: boolean;
  /** Focuses the first empty slot on mount when explicitly requested. */
  focusOnMount?: boolean;
  /** Allows letters in addition to digits. Defaults to false (numeric only). */
  alphanumeric?: boolean;
  /** Placeholder character rendered in empty slots. */
  placeholder?: string;
  /** Optional hidden input name for native form submission. */
  name?: string;
  /** Optional id prefix applied to slot inputs. */
  id?: string;
  /** Accessible label for the OTP group. */
  ariaLabel?: string;
  /** Extra classes applied to the outer container. */
  className?: string;
}

function sanitizeOtp(raw: string, alphanumeric: boolean, maxLen: number): string {
  const pattern = alphanumeric ? /[^a-zA-Z0-9]/g : /\D/g;
  return raw.replace(pattern, "").slice(0, maxLen);
}

export function OtpInput({
  length = 6,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  masked = false,
  error = false,
  disabled = false,
  focusOnMount = false,
  alphanumeric = false,
  placeholder = "·",
  name,
  id,
  ariaLabel = "One-time password",
  className,
}: OtpInputProps) {
  const { playSound } = usePixelSound();
  const safeLength = Math.max(1, Math.floor(length));
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(() =>
    sanitizeOtp(defaultValue, alphanumeric, safeLength),
  );
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const lastCompletedRef = React.useRef<string | null>(null);

  const rawValue = isControlled
    ? sanitizeOtp(value, alphanumeric, safeLength)
    : internalValue;

  const slots = React.useMemo(
    () => Array.from({ length: safeLength }, (_, idx) => rawValue[idx] ?? ""),
    [rawValue, safeLength],
  );

  React.useEffect(() => {
    if (!focusOnMount || disabled) return;
    const firstEmpty = slots.findIndex((ch) => ch === "");
    const targetIdx = firstEmpty === -1 ? safeLength - 1 : firstEmpty;
    inputRefs.current[targetIdx]?.focus();
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(safeLength - 1, index));
    const el = inputRefs.current[clamped];
    if (el) {
      el.focus();
      el.select?.();
    }
  };

  const commitValue = (nextChars: string[]) => {
    const joined = nextChars.join("").slice(0, safeLength);
    if (!isControlled) {
      setInternalValue(joined);
    }
    onChange?.(joined);

    const isComplete =
      nextChars.length === safeLength && nextChars.every((ch) => ch.length === 1);
    if (isComplete) {
      if (lastCompletedRef.current !== joined) {
        lastCompletedRef.current = joined;
        playSound("confirm");
        onComplete?.(joined);
      }
    } else {
      lastCompletedRef.current = null;
    }
  };

  const handleChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const cleaned = sanitizeOtp(event.target.value, alphanumeric, safeLength);

    if (!cleaned) {
      const next = [...slots];
      next[index] = "";
      commitValue(next);
      return;
    }

    const next = [...slots];
    if (cleaned.length > 1) {
      const startIndex = cleaned.length >= safeLength ? 0 : index;
      for (let i = 0; i < cleaned.length && startIndex + i < safeLength; i++) {
        next[startIndex + i] = cleaned[i];
      }
      playSound("blip");
      commitValue(next);
      focusSlot(Math.min(startIndex + cleaned.length, safeLength - 1));
      return;
    }

    next[index] = cleaned;
    playSound("blip");
    commitValue(next);
    if (index < safeLength - 1) {
      focusSlot(index + 1);
    }
  };

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    const pasted = sanitizeOtp(
      event.clipboardData.getData("text"),
      alphanumeric,
      safeLength,
    );
    if (!pasted) return;
    event.preventDefault();

    const startIndex = pasted.length >= safeLength ? 0 : index;
    const next = [...slots];
    for (let i = 0; i < pasted.length && startIndex + i < safeLength; i++) {
      next[startIndex + i] = pasted[i];
    }
    playSound("blip");
    commitValue(next);
    focusSlot(Math.min(startIndex + pasted.length, safeLength - 1));
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...slots];
      if (next[index]) {
        next[index] = "";
        commitValue(next);
      } else if (index > 0) {
        next[index - 1] = "";
        commitValue(next);
        focusSlot(index - 1);
      }
      return;
    }

    if (event.key === "Delete") {
      event.preventDefault();
      if (slots[index]) {
        const next = [...slots];
        next[index] = "";
        commitValue(next);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (index > 0) focusSlot(index - 1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (index < safeLength - 1) focusSlot(index + 1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusSlot(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusSlot(safeLength - 1);
    }
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="otp-input"
      data-error={error ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2",
        className,
      )}
    >
      {name && <input type="hidden" name={name} value={rawValue} />}
      {slots.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          id={id ? `${id}-${index}` : undefined}
          type={masked ? "password" : "text"}
          inputMode={alphanumeric ? "text" : "numeric"}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          value={digit}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={`Character ${index + 1} of ${safeLength}`}
          aria-invalid={error || undefined}
          data-slot="otp-slot"
          data-filled={digit ? "true" : undefined}
          onChange={(e) => handleChange(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(
            "nb-inset nb-font-display h-10 w-9 shrink-0 p-0 text-center text-base font-bold tabular-nums",
            "sm:h-12 sm:w-11 sm:text-xl",
            "bg-[var(--nb-surface)] text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)]",
            "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-55",
            digit && "border-[var(--nb-accent)] bg-[var(--nb-surface-alt)]",
            error && "border-[var(--nb-danger)] text-[var(--nb-danger)]",
          )}
        />
      ))}
    </div>
  );
}
