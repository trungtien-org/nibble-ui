/**
 * @registry
 * name="avatar-group"
 * type="ui"
 * title="Avatar Group"
 * description="Overlapping pixel avatar stack with +N overflow counter, keyboard/hover name tooltips, status indicators, and optional invite trigger."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { PlusIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type AvatarGroupStatus = "online" | "idle" | "busy" | "offline";
export type AvatarGroupSize = "sm" | "md" | "lg";
export type AvatarGroupSpacing = "tight" | "normal";
export type AvatarGroupTone =
  | "accent"
  | "success"
  | "warning"
  | "info"
  | "danger"
  | "neutral";

export interface AvatarGroupItem {
  /** Optional unique key; falls back to name + index. */
  id?: string;
  /** Person or party member display name (shown in tooltip & aria-label). */
  name: string;
  /** Optional role or subtitle shown alongside the name in the tooltip. */
  role?: string;
  /** Optional image URL rendered with crisp pixel edges. */
  src?: string;
  /** Custom short initials fallback; derived from name if omitted. */
  fallback?: string;
  /** Alias for fallback initials (backwards compatible). */
  initials?: string;
  /** Semantic surface tint when rendering fallback initials. */
  tone?: AvatarGroupTone;
  /** Optional live status dot in the bottom-right corner. */
  status?: AvatarGroupStatus;
}

export interface AvatarGroupProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** Ordered list of members to render in the stack. */
  items: AvatarGroupItem[];
  /** Maximum visible avatars before collapsing into +N chip. Defaults to 4. */
  max?: number;
  /** Size preset for each pixel avatar cell. Defaults to "md". */
  size?: AvatarGroupSize;
  /** Horizontal overlap tightness. Defaults to "normal". */
  spacing?: AvatarGroupSpacing;
  /** Called when clicking the +N overflow counter chip. */
  onOverflowClick?: (hiddenItems: AvatarGroupItem[]) => void;
  /** Optional invite button handler rendered beside the avatar stack. */
  onInvite?: () => void;
  /** Accessible label for the optional invite button. */
  inviteLabel?: string;
  /** Accessible group label. Defaults to "Members (<count>)". */
  "aria-label"?: string;
}

const SIZE_MAP: Record<AvatarGroupSize, { box: string; text: string; dot: string }> = {
  sm: { box: "h-8 w-8", text: "text-[10px]", dot: "h-2 w-2" },
  md: { box: "h-10 w-10", text: "text-xs", dot: "h-2.5 w-2.5" },
  lg: { box: "h-12 w-12", text: "text-sm", dot: "h-3 w-3" },
};

const OVERLAP_MAP: Record<AvatarGroupSize, Record<AvatarGroupSpacing, string>> = {
  sm: { tight: "-ml-1.5", normal: "-ml-1" },
  md: { tight: "-ml-3", normal: "-ml-2" },
  lg: { tight: "-ml-3", normal: "-ml-2" },
};

const TONE_STYLE: Record<AvatarGroupTone, React.CSSProperties> = {
  accent: {
    backgroundColor: "color-mix(in srgb, var(--nb-accent) 22%, var(--nb-surface-alt))",
    color: "var(--nb-fg)",
  },
  success: {
    backgroundColor: "color-mix(in srgb, var(--nb-success) 22%, var(--nb-surface-alt))",
    color: "var(--nb-fg)",
  },
  warning: {
    backgroundColor: "color-mix(in srgb, var(--nb-warning) 22%, var(--nb-surface-alt))",
    color: "var(--nb-fg)",
  },
  info: {
    backgroundColor: "color-mix(in srgb, var(--nb-info) 22%, var(--nb-surface-alt))",
    color: "var(--nb-fg)",
  },
  danger: {
    backgroundColor: "color-mix(in srgb, var(--nb-danger) 22%, var(--nb-surface-alt))",
    color: "var(--nb-fg)",
  },
  neutral: {
    backgroundColor: "var(--nb-surface-alt)",
    color: "var(--nb-fg)",
  },
};

const STATUS_COLOR: Record<AvatarGroupStatus, string> = {
  online: "var(--nb-success)",
  idle: "var(--nb-warning)",
  busy: "var(--nb-danger)",
  offline: "var(--nb-muted)",
};

const DEFAULT_TONES: AvatarGroupTone[] = [
  "accent",
  "info",
  "success",
  "warning",
  "neutral",
];

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function AvatarGroup({
  items,
  max = 4,
  size = "md",
  spacing = "normal",
  onOverflowClick,
  onInvite,
  inviteLabel = "Invite member",
  "aria-label": ariaLabel,
  className,
  ref,
  ...props
}: AvatarGroupProps) {
  const { playSound } = usePixelSound();
  const [activeKey, setActiveKey] = React.useState<string | null>(null);
  const safeMax = Math.max(1, Math.floor(max));
  const visible = items.slice(0, safeMax);
  const hidden = items.slice(safeMax);
  const sizing = SIZE_MAP[size];

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel ?? `Members (${items.length})`}
      data-slot="avatar-group"
      data-nibble-block="avatar-group"
      data-size={size}
      className={cn("inline-flex flex-wrap items-center", className)}
      {...props}
    >
      <div className="inline-flex items-center">
        {visible.map((item, index) => {
          const key = item.id ?? `${item.name}-${index}`;
          const tone = item.tone ?? DEFAULT_TONES[index % DEFAULT_TONES.length]!;
          const isTipOpen = activeKey === key;
          const tooltipLabel = item.role
            ? `${item.name} · ${item.role}`
            : item.status
              ? `${item.name} (${item.status})`
              : item.name;
          const initials = (item.fallback ?? item.initials)?.slice(0, 2).toUpperCase() ?? initialsFromName(item.name);

          return (
            <div
              key={key}
              className={cn("relative inline-flex", index > 0 && OVERLAP_MAP[size][spacing])}
              style={{ zIndex: isTipOpen ? 30 : index + 1 }}
            >
              <button
                type="button"
                data-slot="avatar-item"
                aria-label={tooltipLabel}
                title={tooltipLabel}
                onMouseEnter={() => setActiveKey(key)}
                onMouseLeave={() => setActiveKey((prev) => (prev === key ? null : prev))}
                onFocus={() => setActiveKey(key)}
                onBlur={() => setActiveKey((prev) => (prev === key ? null : prev))}
                className={cn(
                  "nb-font-display relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden font-bold uppercase select-none",
                  "border-2 border-[var(--nb-border)] ring-2 ring-[var(--nb-avatar-ring,var(--nb-surface))]",
                  "transition-transform duration-[var(--nb-dur-fast)] motion-reduce:transition-none hover:z-20",
                  "focus-visible:z-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
                  sizing.box,
                  sizing.text,
                )}
                style={item.src ? undefined : TONE_STYLE[tone]}
              >
                {item.src ? (
                  <img
                    src={item.src}
                    alt={item.name}
                    className="nb-pixelated h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
                {item.status && (
                  <span
                    data-slot="status-dot"
                    data-status={item.status}
                    aria-hidden="true"
                    className={cn(
                      "absolute top-0 right-0 border border-[var(--nb-avatar-ring,var(--nb-surface))]",
                      sizing.dot,
                    )}
                    style={{ backgroundColor: STATUS_COLOR[item.status] }}
                  />
                )}
              </button>

              {isTipOpen && (
                <span
                  role="tooltip"
                  className={cn(
                    "nb-frame pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap px-2 py-1 text-[11px] font-bold text-[var(--nb-fg)]",
                    "bg-[var(--nb-surface)]",
                  )}
                >
                  {tooltipLabel}
                </span>
              )}
            </div>
          );
        })}

        {hidden.length > 0 && (
          <div
            className={cn("relative inline-flex", OVERLAP_MAP[size][spacing])}
            style={{ zIndex: activeKey === "__overflow" ? 30 : visible.length + 1 }}
          >
            <button
              type="button"
              data-slot="overflow-chip"
              aria-label={`${hidden.length} more: ${hidden.map((h) => h.name).join(", ")}`}
              title={hidden.map((h) => h.name).join(", ")}
              onClick={() => onOverflowClick?.(hidden)}
              onMouseEnter={() => setActiveKey("__overflow")}
              onMouseLeave={() =>
                setActiveKey((prev) => (prev === "__overflow" ? null : prev))
              }
              onFocus={() => setActiveKey("__overflow")}
              onBlur={() =>
                setActiveKey((prev) => (prev === "__overflow" ? null : prev))
              }
              className={cn(
                "nb-tactile-chip nb-font-mono inline-flex shrink-0 items-center justify-center font-bold tabular-nums",
                "border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] ring-2 ring-[var(--nb-avatar-ring,var(--nb-surface))]",
                "hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
                sizing.box,
                sizing.text,
              )}
            >
              +{hidden.length}
            </button>

            {activeKey === "__overflow" && (
              <span
                role="tooltip"
                className="nb-frame pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap bg-[var(--nb-surface)] px-2 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
              >
                {hidden.map((h) => h.name).join(", ")}
              </span>
            )}
          </div>
        )}
      </div>

      {onInvite && (
        <button
          type="button"
          aria-label={inviteLabel}
          title={inviteLabel}
          onClick={() => {
            playSound("blip");
            onInvite();
          }}
          className={cn(
            "nb-tactile-chip nb-surface nb-touch-target ml-2 inline-flex shrink-0 items-center justify-center bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]",
            sizing.box,
          )}
        >
          <PlusIcon size={size === "sm" ? 12 : 14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
