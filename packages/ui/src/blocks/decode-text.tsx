/**
 * @registry
 * name="decode-text"
 * type="block"
 * title="Decode Text"
 * description="Pixel glyph scramble-to-resolve text animation with zero layout shift, Unicode/Vietnamese safety, mount/hover/manual triggers, and reduced-motion support."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { RefreshIcon } from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type DecodeTextTrigger = "mount" | "hover" | "manual";
export type DecodeTextTag = "span" | "p" | "h1" | "h2" | "h3";

export interface DecodeTextProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  text: string;
  speedMs?: number;
  trigger?: DecodeTextTrigger;
  replayable?: boolean;
  playKey?: string | number;
  charset?: string;
  as?: DecodeTextTag;
  onComplete?: () => void;
  replayLabel?: string;
}

const DEFAULT_CHARSET = "#$%&*+=-/<>[]{}0123456789ABCDEFGHKMNPRSTWXYZ░▒▓█";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isWhitespace(ch: string): boolean {
  return /\s/.test(ch);
}

function pickScrambleChar(pool: string[]): string {
  return pool[Math.floor(Math.random() * pool.length)] ?? "#";
}

export function DecodeText({
  text,
  speedMs = 28,
  trigger = "mount",
  replayable = false,
  playKey,
  charset = DEFAULT_CHARSET,
  as = "span",
  onComplete,
  replayLabel = "Replay decode",
  className,
  onMouseEnter,
  onFocus,
  ...rest
}: DecodeTextProps) {
  const { playSound } = usePixelSound();
  const targetChars = React.useMemo(() => Array.from(text), [text]);
  const pool = React.useMemo(() => {
    const arr = Array.from(charset);
    return arr.length > 0 ? arr : Array.from(DEFAULT_CHARSET);
  }, [charset]);

  const [displayText, setDisplayText] = React.useState<string>(text);

  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  const stopAnimation = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const runDecode = React.useCallback(() => {
    stopAnimation();
    if (prefersReducedMotion() || targetChars.length === 0) {
      setDisplayText(text);
      onCompleteRef.current?.();
      return;
    }

    let iteration = 0;
    const stepMs = Math.max(8, speedMs);

    setDisplayText(
      targetChars
        .map((ch) => (isWhitespace(ch) ? ch : pickScrambleChar(pool)))
        .join(""),
    );

    timerRef.current = setInterval(() => {
      iteration += 1;
      const resolvedCount = Math.floor(iteration / 2);

      if (resolvedCount >= targetChars.length) {
        stopAnimation();
        setDisplayText(text);
        onCompleteRef.current?.();
        return;
      }

      const next = targetChars
        .map((ch, idx) => {
          if (idx < resolvedCount || isWhitespace(ch)) return ch;
          return pickScrambleChar(pool);
        })
        .join("");

      setDisplayText(next);
    }, stepMs);
  }, [pool, speedMs, stopAnimation, targetChars, text]);

  // Mount trigger (and re-run when text changes under mount trigger)
  React.useEffect(() => {
    if (trigger === "mount") {
      runDecode();
    } else {
      stopAnimation();
      setDisplayText(text);
    }
    return stopAnimation;
  }, [trigger, text, runDecode, stopAnimation]);

  // Manual trigger via playKey
  const prevPlayKeyRef = React.useRef(playKey);
  React.useEffect(() => {
    if (trigger === "manual" && playKey !== undefined && playKey !== prevPlayKeyRef.current) {
      prevPlayKeyRef.current = playKey;
      runDecode();
    }
  }, [trigger, playKey, runDecode]);

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (trigger === "hover") {
      runDecode();
    }
    onMouseEnter?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    if (trigger === "hover") {
      runDecode();
    }
    onFocus?.(e);
  };

  const handleReplay = () => {
    playSound("blip");
    runDecode();
  };

  const Tag = as;

  const content = (
    <span className="inline-grid align-baseline max-w-full">
      {/* Reserves final box width/height to guarantee zero layout shift */}
      <span className="col-start-1 row-start-1 invisible select-none whitespace-pre-wrap break-words">
        {text}
      </span>
      <span
        aria-hidden="true"
        data-slot="decode-text-display"
        className="col-start-1 row-start-1 whitespace-pre-wrap break-words"
      >
        {displayText}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );

  if (replayable) {
    return (
      <span
        data-slot="decode-text-wrapper"
        className="inline-flex items-center gap-2 max-w-full"
      >
        <Tag
          data-slot="decode-text"
          onMouseEnter={handleMouseEnter}
          onFocus={handleFocus}
          tabIndex={trigger === "hover" ? 0 : undefined}
          className={cn("m-0 inline-block max-w-full", className)}
          {...rest}
        >
          {content}
        </Tag>
        <button
          type="button"
          onClick={handleReplay}
          aria-label={replayLabel}
          title={replayLabel}
          className="nb-btn inline-flex items-center justify-center w-6 h-6 shrink-0 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
        >
          <RefreshIcon size={12} />
        </button>
      </span>
    );
  }

  return (
    <Tag
      data-slot="decode-text"
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      tabIndex={trigger === "hover" ? 0 : undefined}
      className={cn("m-0 inline-block max-w-full", className)}
      {...rest}
    >
      {content}
    </Tag>
  );
}
