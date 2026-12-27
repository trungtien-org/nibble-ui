/**
 * @registry
 * name="animated-number"
 * type="ui"
 * title="Animated Number & Countdown"
 * description="Odometer-style AnimatedNumber with tabular-nums and reduced-motion support, plus 4-tile mechanical pixel Countdown timer."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cn } from "../lib/cn";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* -------------------------------------------------------------------------- */
/*                               AnimatedNumber                               */
/* -------------------------------------------------------------------------- */

export interface AnimatedNumberProps {
  /** Target numeric value to display and animate toward. */
  value: number;
  /** Optional prefix rendered before the formatted number. */
  prefix?: string;
  /** Optional suffix rendered after the formatted number. */
  suffix?: string;
  /** Number of decimal digits. Defaults to 0. */
  decimals?: number;
  /** Transition duration in milliseconds. Defaults to 450. */
  durationMs?: number;
  /** Custom value formatter overriding locale/decimals formatting. */
  format?: (value: number) => string;
  /** BCP-47 locale tag passed to Intl.NumberFormat. Defaults to "en-US". */
  locale?: string;
  /** Extra classes applied to the span element. */
  className?: string;
}

export function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  durationMs = 450,
  format,
  locale = "en-US",
  className,
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = React.useState(value);
  const currentRef = React.useRef(value);

  React.useEffect(() => {
    const startValue = currentRef.current;
    if (startValue === value) return;

    if (durationMs <= 0 || prefersReducedMotion()) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    const stepMs = 20;
    const totalSteps = Math.max(1, Math.ceil(durationMs / stepMs));
    let step = 0;

    const timer = window.setInterval(() => {
      step += 1;
      const t = Math.min(1, step / totalSteps);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startValue + (value - startValue) * eased;
      currentRef.current = next;
      setDisplayValue(t >= 1 ? value : next);

      if (t >= 1) {
        currentRef.current = value;
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [value, durationMs]);

  const formatted = React.useMemo(() => {
    if (format) return format(displayValue);
    const safeDecimals = Math.max(0, Math.floor(decimals));
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: safeDecimals,
      maximumFractionDigits: safeDecimals,
    }).format(displayValue);
  }, [displayValue, format, locale, decimals]);

  return (
    <span
      data-slot="animated-number"
      className={cn("nb-font-display tabular-nums", className)}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Countdown                                  */
/* -------------------------------------------------------------------------- */

export interface CountdownLabels {
  d?: string;
  h?: string;
  m?: string;
  s?: string;
}

export interface CountdownProps {
  /** Target timestamp (Date or ISO string). Takes precedence over durationSec. */
  targetDate?: Date | string;
  /** Initial countdown length in seconds when targetDate is omitted. */
  durationSec?: number;
  /** Called once when the countdown reaches 0. */
  onComplete?: () => void;
  /** Custom labels beneath the 4 tiles. Defaults to D / H / M / S. */
  labels?: CountdownLabels;
  /** Freezes ticking when true. Defaults to false. */
  paused?: boolean;
  /** Extra classes applied to the outer container. */
  className?: string;
}

function getInitialRemaining(targetDate?: Date | string, durationSec?: number): number {
  if (targetDate !== undefined) {
    const targetMs =
      targetDate instanceof Date
        ? targetDate.getTime()
        : new Date(targetDate).getTime();
    if (Number.isNaN(targetMs)) return 0;
    return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
  }
  return Math.max(0, Math.floor(durationSec ?? 0));
}

function pad2(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0");
}

export function Countdown({
  targetDate,
  durationSec,
  onComplete,
  labels,
  paused = false,
  className,
}: CountdownProps) {
  const [remaining, setRemaining] = React.useState(() =>
    getInitialRemaining(targetDate, durationSec),
  );
  const completedRef = React.useRef(false);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  React.useEffect(() => {
    completedRef.current = false;
    setRemaining(getInitialRemaining(targetDate, durationSec));
  }, [targetDate, durationSec]);

  React.useEffect(() => {
    if (paused) return;
    if (remaining <= 0) {
      if (!completedRef.current && (targetDate !== undefined || (durationSec ?? 0) > 0)) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        const next =
          targetDate !== undefined
            ? getInitialRemaining(targetDate, durationSec)
            : Math.max(0, prev - 1);
        if (next === 0 && !completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
        return next;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [paused, remaining <= 0, targetDate, durationSec]);

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  const segments = [
    { key: "d", value: pad2(days), label: labels?.d ?? "D" },
    { key: "h", value: pad2(hours), label: labels?.h ?? "H" },
    { key: "m", value: pad2(minutes), label: labels?.m ?? "M" },
    { key: "s", value: pad2(seconds), label: labels?.s ?? "S" },
  ];

  return (
    <div
      role="timer"
      aria-live="off"
      data-slot="countdown"
      data-remaining={remaining}
      className={cn(
        "inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2",
        className,
      )}
    >
      {segments.map((seg, idx) => (
        <React.Fragment key={seg.key}>
          <div className="flex flex-col items-center gap-1">
            <div
              data-slot={`countdown-${seg.key}`}
              className="nb-frame nb-font-display flex h-12 min-w-12 items-center justify-center bg-[var(--nb-surface)] px-2 text-xl font-bold leading-none tabular-nums text-[var(--nb-fg)] sm:h-14 sm:min-w-14 sm:text-2xl"
            >
              {seg.value}
            </div>
            <span className="nb-font-display text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
              {seg.label}
            </span>
          </div>
          {idx < segments.length - 1 && (
            <span
              aria-hidden="true"
              className="nb-font-display -mt-4 text-lg font-bold text-[var(--nb-accent)] sm:text-xl"
            >
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
