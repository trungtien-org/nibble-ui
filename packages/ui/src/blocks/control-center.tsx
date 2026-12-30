/**
 * @registry
 * name="control-center"
 * type="block"
 * title="Pixel Control Center & Avatar Group"
 * description="Retro OS Control Center with a 2x2 quick-toggle grid and draggable vertical Brightness/Volume pixel sliders, plus a stacked AvatarGroup with +N overflow and invite."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ActivityIcon,
  BoltIcon,
  LinkIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  WifiIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface ControlCenterToggle {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  active?: boolean;
  defaultActive?: boolean;
  disabled?: boolean;
}

export interface PixelControlCenterProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onVolumeChange"> {
  title?: string;
  toggles?: ControlCenterToggle[];
  onToggleChange?: (id: string, active: boolean) => void;
  brightness?: number;
  defaultBrightness?: number;
  onBrightnessChange?: (value: number) => void;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (value: number) => void;
  className?: string;
}

const DEFAULT_TOGGLES: ControlCenterToggle[] = [
  {
    id: "wifi",
    label: "Wi-Fi",
    description: "5GHz",
    icon: <WifiIcon size={16} />,
    defaultActive: true,
  },
  {
    id: "signal",
    label: "Signal",
    description: "Ready",
    icon: <ActivityIcon size={16} />,
    defaultActive: false,
  },
  {
    id: "hotspot",
    label: "Boost",
    description: "Active",
    icon: <BoltIcon size={16} />,
    defaultActive: true,
  },
  {
    id: "link",
    label: "Sync",
    description: "Linked",
    icon: <LinkIcon size={16} />,
    defaultActive: true,
  },
];

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

interface VerticalPixelSliderProps {
  id: string;
  label: string;
  value: number;
  icon: React.ReactNode;
  onChange: (value: number) => void;
  accent?: boolean;
}

function VerticalPixelSlider({
  id,
  label,
  value,
  icon,
  onChange,
  accent = false,
}: VerticalPixelSliderProps) {
  const { playSound } = usePixelSound();
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const draggingRef = React.useRef(false);
  const pct = clampPercent(value);

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) return;
    const ratio = (rect.bottom - clientY) / rect.height;
    onChange(clampPercent(ratio * 100));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback for environments without pointer capture support (e.g. jsdom).
    }
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors.
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 5;
    let next: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") next = pct + step;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = pct - step;
    else if (e.key === "PageUp") next = pct + 10;
    else if (e.key === "PageDown") next = pct - 10;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;

    if (next !== null) {
      e.preventDefault();
      const clamped = clampPercent(next);
      onChange(clamped);
      playSound("blip");
    }
  };

  const fillColor = accent ? "var(--nb-accent)" : "var(--nb-fg)";
  const iconColor = pct > 22 ? (accent ? "var(--nb-accent-fg)" : "var(--nb-bg)") : "var(--nb-fg)";

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        ref={trackRef}
        data-slot={`slider-${id}`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct}%`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className="nb-inset relative flex h-[132px] w-14 cursor-ns-resize touch-none select-none flex-col justify-end overflow-hidden bg-[var(--nb-surface-alt)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
      >
        {/* Pixel readout at top */}
        <span
          data-slot={`slider-value-${id}`}
          aria-hidden="true"
          className="nb-font-mono pointer-events-none absolute inset-x-0 top-1.5 z-20 text-center text-[10px] font-bold tabular-nums"
          style={{
            color: pct > 82 ? (accent ? "var(--nb-accent-fg)" : "var(--nb-bg)") : "var(--nb-fg)",
          }}
        >
          {pct}%
        </span>

        {/* Segmented level tick guide */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 inset-y-2 z-10 flex flex-col justify-between"
        >
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className="h-[1px] w-full bg-[var(--nb-border)] opacity-15"
            />
          ))}
        </div>

        {/* Rising pixel fill */}
        <div
          aria-hidden="true"
          className="pointer-events-none w-full transition-[height] duration-75"
          style={{
            height: `${pct}%`,
            backgroundColor: fillColor,
            backgroundImage:
              "repeating-linear-gradient(to top, transparent 0px, transparent 5px, rgba(0,0,0,0.12) 5px, rgba(0,0,0,0.12) 6px)",
          }}
        />

        {/* Icon anchored at bottom */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex items-center justify-center"
          style={{ color: iconColor }}
        >
          {icon}
        </span>
      </div>

      <span className="nb-font-display text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
        {label}
      </span>
    </div>
  );
}

/**
 * Retro OS Control Center featuring a 2×2 quick-toggle grid and tactile
 * vertical Brightness and Volume pixel sliders with pointer and keyboard control.
 */
export function PixelControlCenter({
  title = "Control Center",
  toggles,
  onToggleChange,
  brightness: controlledBrightness,
  defaultBrightness = 75,
  onBrightnessChange,
  volume: controlledVolume,
  defaultVolume = 60,
  onVolumeChange,
  className,
  ...rest
}: PixelControlCenterProps) {
  const { playSound } = usePixelSound();
  const resolvedToggles = toggles && toggles.length > 0 ? toggles : DEFAULT_TOGGLES;

  const [internalToggleState, setInternalToggleState] = React.useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(
      resolvedToggles.map((t) => [t.id, t.defaultActive ?? false]),
    ),
  );
  const [internalBrightness, setInternalBrightness] = React.useState(() =>
    clampPercent(defaultBrightness),
  );
  const [internalVolume, setInternalVolume] = React.useState(() =>
    clampPercent(defaultVolume),
  );

  const brightness = clampPercent(
    controlledBrightness !== undefined ? controlledBrightness : internalBrightness,
  );
  const volume = clampPercent(
    controlledVolume !== undefined ? controlledVolume : internalVolume,
  );

  const handleToggle = (toggle: ControlCenterToggle, current: boolean) => {
    if (toggle.disabled) return;
    const next = !current;
    if (toggle.active === undefined) {
      setInternalToggleState((prev) => ({ ...prev, [toggle.id]: next }));
    }
    onToggleChange?.(toggle.id, next);
    playSound("toggle");
  };

  const handleBrightness = (next: number) => {
    if (controlledBrightness === undefined) {
      setInternalBrightness(next);
    }
    onBrightnessChange?.(next);
  };

  const handleVolume = (next: number) => {
    if (controlledVolume === undefined) {
      setInternalVolume(next);
    }
    onVolumeChange?.(next);
  };

  return (
    <div
      data-nibble-block="pixel-control-center"
      className={cn(
        "nb-frame flex w-full max-w-[360px] flex-col gap-3 p-4",
        className,
      )}
      {...rest}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--nb-border)]/25 pb-2">
        <span className="nb-font-display text-xs font-bold uppercase tracking-wider text-[var(--nb-fg)]">
          {title}
        </span>
        <span
          className="inline-flex items-center gap-1"
          aria-hidden="true"
        >
          <span className="h-2 w-2 bg-[var(--nb-success)]" />
          <span className="h-2 w-2 bg-[var(--nb-warning)]" />
          <span className="h-2 w-2 bg-[var(--nb-accent)]" />
        </span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* 2×2 Quick Toggle Grid */}
        <div
          data-slot="toggle-grid"
          className="grid min-w-[172px] flex-1 grid-cols-2 gap-2"
        >
          {resolvedToggles.map((toggle) => {
            const active =
              toggle.active !== undefined
                ? toggle.active
                : (internalToggleState[toggle.id] ?? toggle.defaultActive ?? false);

            return (
              <button
                key={toggle.id}
                type="button"
                aria-pressed={active}
                disabled={toggle.disabled}
                onClick={() => handleToggle(toggle, active)}
                className={cn(
                  "nb-btn flex min-h-[72px] flex-col items-start justify-between gap-1 border-2 border-[var(--nb-border)] p-2 text-left transition-colors",
                  active
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                )}
              >
                <span className="inline-flex w-full items-center justify-between gap-1">
                  <span aria-hidden="true" className="inline-flex shrink-0">
                    {toggle.icon ?? <BoltIcon size={16} />}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2 w-2 border border-current",
                      active ? "bg-current" : "bg-transparent opacity-45",
                    )}
                  />
                </span>
                <span className="w-full min-w-0">
                  <span className="nb-font-display block truncate text-[11px] font-bold uppercase leading-tight">
                    {toggle.label}
                  </span>
                  {toggle.description && (
                    <span className="nb-font-mono block truncate text-[9px] opacity-80">
                      {toggle.description}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2 Vertical Tactile Sliders */}
        <div
          data-slot="vertical-sliders"
          className="flex shrink-0 items-start gap-2.5"
        >
          <VerticalPixelSlider
            id="brightness"
            label="Bright"
            value={brightness}
            icon={<SunIcon size={16} />}
            onChange={handleBrightness}
            accent
          />
          <VerticalPixelSlider
            id="volume"
            label="Volume"
            value={volume}
            icon={volume === 0 ? <VolumeOffIcon size={16} /> : <VolumeOnIcon size={16} />}
            onChange={handleVolume}
          />
        </div>
      </div>
    </div>
  );
}
