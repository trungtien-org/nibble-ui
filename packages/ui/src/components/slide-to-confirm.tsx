/**
 * @registry
 * name="slide-to-confirm"
 * type="ui"
 * title="Slide to Confirm"
 * description="High-stakes 1:1 pointer slide confirmation control committing at >= 82% track progress with glide spring-back, full keyboard fallback, and reduced-motion parity."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { ArrowRightIcon, CheckIcon, RefreshIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { useNibble, usePixelSound } from "../provider/NibbleProvider";

export type SlideToConfirmTone = "accent" | "danger" | "success";

export interface SlideToConfirmProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onChange"> {
  /** Prompt shown inside the slide track before confirmation. */
  label?: string;
  /** Label shown once committed. */
  confirmedLabel?: string;
  /** Callback fired once the slider crosses the confirm threshold or is confirmed via keyboard. */
  onConfirm?: () => void;
  /** Controlled confirmed state. */
  confirmed?: boolean;
  /** Uncontrolled initial confirmed state. */
  defaultConfirmed?: boolean;
  /** Commit ratio threshold in (0.5..1]. Defaults to 0.82 (82%). */
  threshold?: number;
  /** Visual accent tone. Defaults to "accent". */
  tone?: SlideToConfirmTone;
  /** Disables interaction. */
  disabled?: boolean;
  /** Renders a compact reset button after confirmation for demos/re-arming. */
  resettable?: boolean;
  /** Called when reset is triggered. */
  onReset?: () => void;
  /** Plays 8-bit confirm sound when committed. Defaults to true. */
  sound?: boolean;
}

const TONE_COLOR: Record<SlideToConfirmTone, string> = {
  accent: "var(--nb-accent)",
  danger: "var(--nb-danger)",
  success: "var(--nb-success)",
};

export function SlideToConfirm({
  label = "Slide to confirm",
  confirmedLabel = "Confirmed!",
  onConfirm,
  confirmed: controlledConfirmed,
  defaultConfirmed = false,
  threshold = 0.82,
  tone = "accent",
  disabled = false,
  resettable = false,
  onReset,
  sound = true,
  className,
  ref,
  ...props
}: SlideToConfirmProps) {
  const { playSound } = usePixelSound();
  const { reducedMotion } = useNibble();
  const isControlled = controlledConfirmed !== undefined;
  const [internalConfirmed, setInternalConfirmed] =
    React.useState(defaultConfirmed);
  const isConfirmed = isControlled ? controlledConfirmed : internalConfirmed;

  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const thumbRef = React.useRef<HTMLButtonElement | null>(null);
  const [progress, setProgress] = React.useState(isConfirmed ? 1 : 0);
  const [dragging, setDragging] = React.useState(false);
  const [trackTravelPx, setTrackTravelPx] = React.useState(0);

  const dragStartXRef = React.useRef(0);
  const dragStartProgressRef = React.useRef(0);
  const lastMoveRef = React.useRef<{ x: number; t: number }>({ x: 0, t: 0 });
  const velocityRef = React.useRef(0);

  const measureTravel = React.useCallback(() => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return 0;
    const travel = Math.max(0, track.clientWidth - thumb.offsetWidth - 8);
    setTrackTravelPx(travel);
    return travel;
  }, []);

  React.useLayoutEffect(() => {
    measureTravel();
  }, [measureTravel]);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver(() => measureTravel());
    obs.observe(track);
    return () => obs.disconnect();
  }, [measureTravel]);

  React.useEffect(() => {
    setProgress(isConfirmed ? 1 : 0);
  }, [isConfirmed]);

  const safeThreshold = Math.min(1, Math.max(0.5, threshold));

  const commitConfirm = React.useCallback(() => {
    if (disabled || isConfirmed) return;
    if (!isControlled) setInternalConfirmed(true);
    setProgress(1);
    setDragging(false);
    if (sound) playSound("confirm");
    onConfirm?.();
  }, [disabled, isConfirmed, isControlled, sound, playSound, onConfirm]);

  const handleReset = () => {
    if (!isControlled) setInternalConfirmed(false);
    setProgress(0);
    setDragging(false);
    if (sound) playSound("toggle");
    onReset?.();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || isConfirmed || event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    measureTravel();
    dragStartXRef.current = event.clientX;
    dragStartProgressRef.current = progress;
    lastMoveRef.current = { x: event.clientX, t: performance.now() };
    velocityRef.current = 0;
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging || disabled || isConfirmed) return;
    const travel = trackTravelPx || measureTravel();
    if (travel <= 0) return;
    const now = performance.now();
    const dt = Math.max(1, now - lastMoveRef.current.t);
    velocityRef.current = (event.clientX - lastMoveRef.current.x) / dt;
    lastMoveRef.current = { x: event.clientX, t: now };

    const deltaRatio = (event.clientX - dragStartXRef.current) / travel;
    const nextProgress = Math.min(
      1,
      Math.max(0, dragStartProgressRef.current + deltaRatio),
    );
    setProgress(nextProgress);

    if (nextProgress >= safeThreshold) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      commitConfirm();
    }
  };

  const finishDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    // Commit at >= 82% or past 65% with decisive flick velocity
    if (progress >= safeThreshold || (progress >= 0.65 && velocityRef.current > 0.75)) {
      commitConfirm();
    } else {
      setProgress(0);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || isConfirmed) return;
    if (event.key === "Enter" || event.key === " " || event.key === "End") {
      event.preventDefault();
      commitConfirm();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = Math.min(1, progress + 0.25);
      if (next >= safeThreshold) {
        commitConfirm();
      } else {
        setProgress(next);
      }
    } else if (event.key === "ArrowLeft" || event.key === "Home") {
      event.preventDefault();
      setProgress(0);
    }
  };

  const toneColor = isConfirmed ? "var(--nb-success)" : TONE_COLOR[tone];
  const thumbOffset = Math.round(progress * trackTravelPx);
  const transitionCss =
    dragging || reducedMotion
      ? "none"
      : "transform var(--nb-dur-glide) var(--nb-ease-glide)";

  return (
    <div
      ref={ref}
      data-slot="slide-to-confirm"
      data-confirmed={isConfirmed ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
      className={cn("flex w-full min-w-0 items-center gap-2", className)}
      {...props}
    >
      <div
        ref={trackRef}
        className={cn(
          "nb-inset relative flex h-12 w-full min-w-0 items-center overflow-hidden bg-[var(--nb-surface-alt)]! p-1 select-none",
          disabled && "opacity-55",
        )}
      >
        {/* Linear 1:1 fill bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-left motion-reduce:transition-none"
          style={{
            backgroundColor: `color-mix(in srgb, ${toneColor} ${isConfirmed ? 28 : 22}%, transparent)`,
            transform: `scaleX(${progress})`,
            transition: transitionCss,
          }}
        />

        {/* Track label */}
        <span
          className={cn(
            "nb-font-display pointer-events-none absolute inset-0 z-10 flex items-center justify-center truncate px-12 text-center text-xs font-bold uppercase tracking-wider",
            isConfirmed ? "text-[var(--nb-fg)]" : "text-[var(--nb-muted)]",
          )}
        >
          {isConfirmed ? confirmedLabel : label}
        </span>

        {/* Draggable & keyboard-operable pixel thumb */}
        <button
          ref={thumbRef}
          type="button"
          role="slider"
          aria-label={isConfirmed ? confirmedLabel : `${label} (press Enter or slide right)`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuetext={isConfirmed ? confirmedLabel : `${Math.round(progress * 100)}%`}
          disabled={disabled || isConfirmed}
          data-slot="slide-to-confirm-thumb"
          data-dragging={dragging ? "true" : "false"}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={handleKeyDown}
          className={cn(
            "nb-tactile-handle nb-touch-target relative z-20 inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[var(--nb-border)]",
            "touch-none shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
            isConfirmed ? "cursor-default" : "cursor-grab active:cursor-grabbing",
          )}
          style={{
            backgroundColor: toneColor,
            color:
              tone === "danger" || isConfirmed
                ? "var(--nb-status-fg)"
                : "var(--nb-accent-fg)",
            transform: `translate3d(${thumbOffset}px, 0, 0)`,
            transition: transitionCss,
          }}
        >
          {isConfirmed ? <CheckIcon size={16} /> : <ArrowRightIcon size={16} />}
        </button>

        <span className="sr-only" aria-live="polite">
          {isConfirmed ? confirmedLabel : ""}
        </span>
      </div>

      {resettable && isConfirmed && (
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset confirmation"
          className="nb-tactile-chip nb-touch-target inline-flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
        >
          <RefreshIcon size={14} />
        </button>
      )}
    </div>
  );
}
