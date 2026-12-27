/**
 * @registry
 * name="pixel-liquid"
 * type="block"
 * title="Pixel Liquid Meter"
 * description="Tactile dither-pixel liquid vessel with a pouring pixel faucet, graduated left ruler, checkerboard wave surface, bubbles, and Undo/+1 controls."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { PlusIcon, UndoIcon } from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type PixelLiquidTone = "cyan" | "accent" | "success" | "warning";

export interface PixelLiquidMeterProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  title: string;
  subtitle?: string;
  value?: number;
  defaultValue?: number;
  max?: number;
  unitLabel?: string;
  onChange?: (value: number) => void;
  incrementLabel?: string;
  undoLabel?: string;
  showFaucet?: boolean;
  liquidTone?: PixelLiquidTone;
  className?: string;
}

function getToneColor(tone: PixelLiquidTone): string {
  switch (tone) {
    case "accent":
      return "var(--nb-accent)";
    case "success":
      return "var(--nb-success)";
    case "warning":
      return "var(--nb-warning)";
    case "cyan":
    default:
      return "var(--nb-info)";
  }
}

/**
 * Interactive dither-pixel liquid meter with a pouring pixel faucet,
 * graduated left scale ruler, stepped checkerboard wave layers, and Undo / +1 actions.
 */
export function PixelLiquidMeter({
  title,
  subtitle,
  value: controlledValue,
  defaultValue = 0,
  max = 8,
  unitLabel,
  onChange,
  incrementLabel = "+1",
  undoLabel = "Undo",
  showFaucet = true,
  liquidTone = "cyan",
  className,
  ...rest
}: PixelLiquidMeterProps) {
  const { playSound } = usePixelSound();
  const safeMax = Math.max(1, Math.round(max));
  const clamp = React.useCallback(
    (v: number) => Math.max(0, Math.min(safeMax, Math.round(v))),
    [safeMax],
  );

  const [internalValue, setInternalValue] = React.useState<number>(() =>
    clamp(defaultValue),
  );
  const [isPouring, setIsPouring] = React.useState(false);
  const pourTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const patternId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const currentValue = clamp(
    controlledValue !== undefined ? controlledValue : internalValue,
  );
  const ratio = currentValue / safeMax;
  const isFull = currentValue >= safeMax;
  const isEmpty = currentValue <= 0;
  const toneColor = getToneColor(liquidTone);

  React.useEffect(() => {
    return () => {
      if (pourTimerRef.current !== null) {
        clearTimeout(pourTimerRef.current);
      }
    };
  }, []);

  const commitValue = React.useCallback(
    (nextRaw: number) => {
      const next = clamp(nextRaw);
      if (controlledValue === undefined) {
        setInternalValue(next);
      }
      onChange?.(next);
      return next;
    },
    [clamp, controlledValue, onChange],
  );

  const handleIncrement = () => {
    if (isFull) return;
    const next = commitValue(currentValue + 1);
    playSound(next >= safeMax ? "levelup" : "blip");

    if (showFaucet) {
      setIsPouring(true);
      if (pourTimerRef.current !== null) {
        clearTimeout(pourTimerRef.current);
      }
      pourTimerRef.current = setTimeout(() => {
        setIsPouring(false);
        pourTimerRef.current = null;
      }, 460);
    }
  };

  const handleUndo = () => {
    if (isEmpty) return;
    commitValue(currentValue - 1);
    playSound("blip");
  };

  // Liquid chamber geometry in crisp pixel coordinates
  const chamberW = 120;
  const chamberH = 128;
  const fillH = Math.round(ratio * chamberH);
  const surfaceY = chamberH - fillH;

  // Cap ruler ticks visually at 12 labels for readability when max is large
  const tickCount = Math.min(safeMax, 12);
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const val = Math.round(((tickCount - i) / tickCount) * safeMax);
    const yPct = (i / tickCount) * 100;
    return { val, yPct, active: currentValue >= val && val > 0 };
  });

  const ditherPatternLight = `nb-dither-l-${patternId}`;
  const ditherPatternDark = `nb-dither-d-${patternId}`;

  return (
    <div
      data-nibble-block="pixel-liquid-meter"
      data-tone={liquidTone}
      data-pouring={isPouring ? "true" : "false"}
      data-full={isFull ? "true" : "false"}
      role="meter"
      aria-label={title}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={currentValue}
      aria-valuetext={`${currentValue} / ${safeMax}${unitLabel ? ` ${unitLabel}` : ""}`}
      className={cn(
        "nb-frame flex w-full max-w-[280px] flex-col gap-3 p-4",
        className,
      )}
      {...rest}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="nb-font-display truncate text-sm font-bold uppercase tracking-wider text-[var(--nb-fg)]">
            {title}
          </div>
          {subtitle && (
            <p className="mt-0.5 truncate text-[11px] text-[var(--nb-muted)]">
              {subtitle}
            </p>
          )}
        </div>
        {isFull && (
          <span
            data-slot="full-badge"
            className="nb-font-display shrink-0 border-2 border-[var(--nb-border)] bg-[var(--nb-success)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-accent-fg)]"
          >
            MAX
          </span>
        )}
      </div>

      {/* Vessel with Left Ruler & Top-Right Pixel Faucet */}
      <div className="relative flex items-stretch gap-2 pt-4">
        {/* Top-Right Pixel Faucet */}
        {showFaucet && (
          <div
            data-slot="faucet"
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-0 z-20 flex flex-col items-end"
          >
            <svg
              width="48"
              height="24"
              viewBox="0 0 48 24"
              shapeRendering="crispEdges"
              className="block"
            >
              {/* Valve handle */}
              <rect x="28" y="0" width="12" height="3" fill="var(--nb-accent)" />
              <rect x="32" y="3" width="4" height="4" fill="var(--nb-border)" />
              {/* Pipe body */}
              <rect x="14" y="7" width="34" height="8" fill="var(--nb-border)" />
              <rect x="16" y="9" width="32" height="4" fill="var(--nb-surface)" />
              <rect x="16" y="9" width="32" height="2" fill="var(--nb-bevel-light)" opacity="0.65" />
              {/* Nozzle spout (center x=14 -> 34px from right edge) */}
              <rect x="10" y="9" width="8" height="12" fill="var(--nb-border)" />
              <rect x="12" y="11" width="4" height="8" fill="var(--nb-surface-alt)" />
              <rect x="8" y="19" width="12" height="3" fill="var(--nb-border)" />
            </svg>
          </div>
        )}

        {/* Falling pixel stream aligned directly beneath faucet nozzle */}
        {showFaucet && isPouring && (
          <div
            data-slot="pour-stream"
            aria-hidden="true"
            className="pointer-events-none absolute right-[39px] top-[21px] z-10 flex flex-col items-center"
            style={{
              height: `${Math.max(12, Math.round((1 - ratio) * 144) + 2)}px`,
            }}
          >
            <span
              className="block h-full w-1.5"
              style={{
                backgroundColor: toneColor,
                boxShadow: "inset 1px 0 0 rgba(255,255,255,0.45)",
              }}
            />
            <span className="flex gap-2">
              <span
                className="block h-1 w-1"
                style={{ backgroundColor: toneColor }}
              />
              <span
                className="block h-1 w-1"
                style={{ backgroundColor: toneColor }}
              />
            </span>
          </div>
        )}

        {/* Graduated Left Ruler */}
        <div
          data-slot="ruler"
          aria-hidden="true"
          className="nb-font-mono relative flex w-7 shrink-0 flex-col justify-between py-0.5 text-[10px] font-bold tabular-nums"
        >
          {ticks.map((tick, idx) => (
            <div
              key={`${tick.val}-${idx}`}
              className="flex items-center justify-end gap-1 leading-none"
              style={{
                color: tick.active ? toneColor : "var(--nb-muted)",
              }}
            >
              <span>{tick.val}</span>
              <span
                className="inline-block h-[2px]"
                style={{
                  width: tick.active ? 8 : 5,
                  backgroundColor: tick.active ? toneColor : "var(--nb-border)",
                  opacity: tick.active ? 1 : 0.45,
                }}
              />
            </div>
          ))}
        </div>

        {/* Liquid Chamber */}
        <div className="nb-inset relative min-h-[144px] flex-1 overflow-hidden bg-[var(--nb-surface-alt)]">
          <svg
            viewBox={`0 0 ${chamberW} ${chamberH}`}
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            aria-hidden="true"
            className="block h-[144px] w-full"
          >
            <defs>
              {/* Light checkerboard dither wave foam */}
              <pattern
                id={ditherPatternLight}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <rect x="0" y="0" width="4" height="4" fill={toneColor} opacity="0.55" />
                <rect x="4" y="4" width="4" height="4" fill={toneColor} opacity="0.55" />
                <rect x="4" y="0" width="4" height="4" fill="var(--nb-bevel-light)" opacity="0.35" />
                <rect x="0" y="4" width="4" height="4" fill="var(--nb-bevel-light)" opacity="0.35" />
              </pattern>

              {/* Deep bottom checkerboard dither shadow */}
              <pattern
                id={ditherPatternDark}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <rect x="0" y="0" width="4" height="4" fill="var(--nb-border)" opacity="0.22" />
                <rect x="4" y="4" width="4" height="4" fill="var(--nb-border)" opacity="0.22" />
              </pattern>
            </defs>

            {/* Subtle background pixel grid lines */}
            {Array.from({ length: Math.max(0, tickCount - 1) }, (_, i) => {
              const y = Math.round(((i + 1) / tickCount) * chamberH);
              return (
                <rect
                  key={`grid-${i}`}
                  x={0}
                  y={y}
                  width={chamberW}
                  height={1}
                  fill="var(--nb-border)"
                  opacity="0.14"
                />
              );
            })}

            {/* Liquid body + 2-layer dither waves */}
            {fillH > 0 && (
              <g data-slot="liquid-body">
                {/* Back stepped wave */}
                <rect
                  x={0}
                  y={Math.max(0, surfaceY - 6)}
                  width={chamberW}
                  height={6}
                  fill={`url(#${ditherPatternLight})`}
                />

                {/* Stepped pixel wave crests */}
                {Array.from({ length: 15 }, (_, i) => {
                  const crestX = i * 8;
                  const crestLift = (i + currentValue) % 2 === 0 ? 4 : 2;
                  return (
                    <rect
                      key={`crest-${i}`}
                      x={crestX}
                      y={Math.max(0, surfaceY - crestLift)}
                      width={8}
                      height={crestLift}
                      fill={toneColor}
                      opacity={i % 2 === 0 ? 0.92 : 0.72}
                    />
                  );
                })}

                {/* Main liquid fill */}
                <rect
                  x={0}
                  y={surfaceY}
                  width={chamberW}
                  height={fillH}
                  fill={toneColor}
                />

                {/* Top highlight foam band */}
                <rect
                  x={0}
                  y={surfaceY}
                  width={chamberW}
                  height={Math.min(4, fillH)}
                  fill="var(--nb-bevel-light)"
                  opacity="0.45"
                />

                {/* Bottom dither depth band */}
                <rect
                  x={0}
                  y={Math.max(surfaceY, chamberH - Math.min(28, fillH))}
                  width={chamberW}
                  height={Math.min(28, fillH)}
                  fill={`url(#${ditherPatternDark})`}
                />

                {/* Specular glass reflection strip */}
                <rect
                  x={8}
                  y={surfaceY + 4}
                  width={4}
                  height={Math.max(0, fillH - 12)}
                  fill="var(--nb-bevel-light)"
                  opacity="0.3"
                />

                {/* Crisp pixel bubbles */}
                {fillH >= 18 && (
                  <>
                    <rect x={28} y={surfaceY + Math.round(fillH * 0.35)} width={4} height={4} fill="var(--nb-bevel-light)" opacity="0.7" />
                    <rect x={72} y={surfaceY + Math.round(fillH * 0.58)} width={6} height={6} fill="var(--nb-bevel-light)" opacity="0.55" />
                    <rect x={96} y={surfaceY + Math.round(fillH * 0.25)} width={4} height={4} fill="var(--nb-bevel-light)" opacity="0.65" />
                  </>
                )}
                {fillH >= 48 && (
                  <>
                    <rect x={48} y={surfaceY + Math.round(fillH * 0.72)} width={4} height={4} fill="var(--nb-bevel-light)" opacity="0.6" />
                    <rect x={84} y={surfaceY + Math.round(fillH * 0.42)} width={4} height={4} fill="var(--nb-bevel-light)" opacity="0.5" />
                  </>
                )}
              </g>
            )}
          </svg>

          {/* Big Numeric Counter Overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center px-2">
            <div
              data-slot="counter"
              className="nb-font-display border-2 border-[var(--nb-border)] bg-[var(--nb-surface)]/92 px-2.5 py-0.5 text-lg font-bold tabular-nums leading-tight text-[var(--nb-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
            >
              <span>{currentValue}</span>
              <span className="text-[var(--nb-muted)]"> / {safeMax}</span>
              {unitLabel && (
                <span className="ml-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {unitLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleUndo}
          disabled={isEmpty}
          className="nb-btn nb-surface inline-flex min-h-9 items-center justify-center gap-1.5 bg-[var(--nb-surface-alt)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--nb-fg)]"
        >
          <UndoIcon size={14} aria-hidden="true" />
          <span>{undoLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={isFull}
          className="nb-btn nb-surface inline-flex min-h-9 items-center justify-center gap-1.5 bg-[var(--nb-accent)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--nb-accent-fg)]"
        >
          <PlusIcon size={14} aria-hidden="true" />
          <span>{incrementLabel}</span>
        </button>
      </div>
    </div>
  );
}
