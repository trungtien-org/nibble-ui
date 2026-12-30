/**
 * @registry
 * name="rpg-dialog"
 * type="block"
 * title="RPG Dialog & Menu"
 * description="16-bit JRPG dialogue box and FFVII-inspired RpgMenu with glowing pixel pointing glove cursor, party HP/MP/ATB status gauges, typewriter reveal, and Web Audio SFX."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import { ChevronDownIcon, ChevronRightIcon } from "../icons";

export type RpgCursorVariant = "glove" | "chevron";

export interface RpgGloveCursorProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Original 16x16 crisp-edge pixel pointing glove cursor inspired by classic 16-bit/32-bit JRPG menus.
 */
export function RpgGloveCursor({
  size = 16,
  animated = true,
  className,
}: RpgGloveCursorProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="rpg-glove-cursor"
      className={cn(animated && "nb-rpg-glove", "inline-flex shrink-0 items-center", className)}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Dark pixel outline */}
        <path
          fill="#0b1026"
          d="M1 5h3v1H1zM0 6h1v4H0zM4 4h4v1H4zM8 5h7v1H8zM15 6h1v2h-1zM10 8h5v1h-5zM10 9h2v1h-2zM10 10h2v1h-2zM9 11h2v1H9zM4 12h5v1H4zM1 10h3v1H1zM3 11h1v1H3z"
        />
        {/* Crisp white glove body */}
        <path
          fill="#ffffff"
          d="M4 5h4v1h7v2h-5v1h1v1h-1v1H9v1H4v-1H1V6h3V5z"
        />
        {/* Soft sky-blue shading along lower fingers & cuff */}
        <path
          fill="#cbd5e1"
          d="M1 9h3v1H1zM4 10h5v1H4zM10 7h4v1h-4zM8 9h2v1H8z"
        />
        {/* Gold cuff trim */}
        <path fill="#f5d76e" d="M2 6h1v3H2z" />
      </svg>
    </span>
  );
}

export interface RpgDialogChoice {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface RpgDialogProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  speaker: string;
  text: string;
  portrait?: React.ReactNode;
  portraitEmoji?: string;
  speed?: number;
  choices?: RpgDialogChoice[];
  onSelectChoice?: (choiceId: string) => void;
  onComplete?: () => void;
  onAdvance?: () => void;
  showContinueArrow?: boolean;
  /** Pointer style for active dialogue choices ("glove" or "chevron", default "glove"). */
  cursorVariant?: RpgCursorVariant;
  className?: string;
}

function findFirstEnabledIndex<T extends { disabled?: boolean }>(items?: T[]): number {
  if (!items || items.length === 0) return -1;
  return items.findIndex((c) => !c.disabled);
}

function findNextEnabledIndex<T extends { disabled?: boolean }>(
  items: T[],
  fromIndex: number,
  direction: 1 | -1,
): number {
  if (items.length === 0) return -1;
  for (let step = 1; step <= items.length; step++) {
    const candidate = (fromIndex + direction * step + items.length) % items.length;
    if (!items[candidate]?.disabled) {
      return candidate;
    }
  }
  return fromIndex;
}

/**
 * JRPG dialogue frame with typewriter animation, skip-on-click/Enter/Space, and arrow-key choice menu.
 */
export function RpgDialog({
  speaker,
  text,
  portrait,
  portraitEmoji,
  speed = 24,
  choices,
  onSelectChoice,
  onComplete,
  onAdvance,
  showContinueArrow = true,
  cursorVariant = "glove",
  className,
  onClick,
  onKeyDown,
  ...rest
}: RpgDialogProps) {
  const { playSound } = usePixelSound();
  const [visibleCount, setVisibleCount] = React.useState(() =>
    speed <= 0 ? text.length : 0,
  );
  const [activeChoiceIndex, setActiveChoiceIndex] = React.useState(() =>
    findFirstEnabledIndex(choices),
  );

  const completedTextRef = React.useRef<string | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;
  const playSoundRef = React.useRef(playSound);
  playSoundRef.current = playSound;

  const isComplete = visibleCount >= text.length;
  const hasChoices = Boolean(choices && choices.length > 0);
  const displayedText = text.slice(0, visibleCount);

  React.useEffect(() => {
    completedTextRef.current = null;
    setActiveChoiceIndex(findFirstEnabledIndex(choices));

    if (speed <= 0 || text.length === 0) {
      setVisibleCount(text.length);
      return;
    }

    setVisibleCount(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleCount(current);
      const ch = text[current - 1];
      if (ch && !/\s/.test(ch) && current % 3 === 1) {
        playSoundRef.current("blip");
      }
      if (current >= text.length) {
        window.clearInterval(timer);
      }
    }, speed);

    return () => {
      window.clearInterval(timer);
    };
  }, [text, speed]);

  React.useEffect(() => {
    if (isComplete && completedTextRef.current !== text) {
      completedTextRef.current = text;
      onCompleteRef.current?.();
    }
  }, [isComplete, text]);

  React.useEffect(() => {
    if (!choices || choices.length === 0) {
      setActiveChoiceIndex(-1);
      return;
    }
    setActiveChoiceIndex((prev) => {
      if (prev >= 0 && prev < choices.length && !choices[prev]?.disabled) {
        return prev;
      }
      return findFirstEnabledIndex(choices);
    });
  }, [choices]);

  const skipTypewriter = () => {
    setVisibleCount(text.length);
    playSound("blip");
  };

  const selectChoice = (index: number) => {
    if (!choices) return;
    const choice = choices[index];
    if (!choice || choice.disabled) return;
    setActiveChoiceIndex(index);
    playSound("confirm");
    onSelectChoice?.(choice.id);
  };

  const handleBoxClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    if (!isComplete) {
      skipTypewriter();
      return;
    }

    if (!hasChoices) {
      playSound("confirm");
      onAdvance?.();
    }
  };

  const handleBoxKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const isConfirmKey = event.key === "Enter" || event.key === " ";

    if (!isComplete) {
      if (isConfirmKey) {
        event.preventDefault();
        skipTypewriter();
      }
      return;
    }

    if (hasChoices && choices) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIdx = findNextEnabledIndex(choices, activeChoiceIndex, 1);
        setActiveChoiceIndex(nextIdx);
        playSound("blip");
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevIdx = findNextEnabledIndex(choices, activeChoiceIndex, -1);
        setActiveChoiceIndex(prevIdx);
        playSound("blip");
        return;
      }
      if (isConfirmKey && activeChoiceIndex >= 0) {
        event.preventDefault();
        selectChoice(activeChoiceIndex);
        return;
      }
      return;
    }

    if (isConfirmKey) {
      event.preventDefault();
      playSound("confirm");
      onAdvance?.();
    }
  };

  return (
    <div
      data-nibble-block="rpg-dialog"
      data-complete={isComplete ? "true" : "false"}
      role="region"
      aria-label={`Dialogue from ${speaker}`}
      tabIndex={0}
      onClick={handleBoxClick}
      onKeyDown={handleBoxKeyDown}
      className={cn(
        "relative pt-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
        !hasChoices && "cursor-pointer",
        className,
      )}
      {...rest}
    >
      <div className="nb-frame relative bg-[var(--nb-surface)] px-4 pb-4 pt-5 text-[var(--nb-fg)]">
        <div
          data-slot="speaker"
          className="nb-surface nb-font-display absolute -top-3.5 left-3 inline-flex items-center bg-[var(--nb-accent)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--nb-accent-fg)]"
        >
          {speaker}
        </div>

        <div className="flex items-start gap-3.5">
          {(portrait !== undefined || portraitEmoji !== undefined) && (
            <div
              data-slot="portrait"
              className="nb-inset flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-[var(--nb-surface-alt)]"
              aria-hidden="true"
            >
              {portrait !== undefined ? (
                portrait
              ) : (
                <span className="text-3xl leading-none">{portraitEmoji}</span>
              )}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p
              data-slot="dialog-text"
              className="min-h-[3.25rem] whitespace-pre-wrap break-words text-sm leading-relaxed nb-font-body"
            >
              {displayedText}
              {!isComplete && (
                <span
                  aria-hidden="true"
                  className="nb-blink-cursor ml-0.5 inline-block h-3.5 w-2 align-middle bg-current"
                />
              )}
            </p>

            {isComplete && hasChoices && choices && (
              <div
                role="listbox"
                aria-label="Dialog choices"
                data-slot="choices"
                className="mt-3 flex flex-col gap-1 border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] pt-2.5"
              >
                {choices.map((choice, index) => {
                  const isActive = index === activeChoiceIndex && !choice.disabled;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      disabled={choice.disabled}
                      onMouseEnter={() => {
                        if (!choice.disabled && index !== activeChoiceIndex) {
                          setActiveChoiceIndex(index);
                          playSound("blip");
                        }
                      }}
                      onClick={(event) => {
                        event.stopPropagation();
                        selectChoice(index);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 px-2 py-1 text-left text-sm transition-colors",
                        choice.disabled
                          ? "cursor-not-allowed opacity-45"
                          : "cursor-pointer hover:bg-[var(--nb-surface-alt)]",
                        isActive &&
                          "bg-[var(--nb-surface-alt)] font-bold text-[var(--nb-accent)]",
                      )}
                    >
                      <span
                        className="inline-flex h-4 w-5 shrink-0 items-center justify-center"
                        aria-hidden="true"
                      >
                        {isActive &&
                          (cursorVariant === "glove" ? (
                            <RpgGloveCursor size={16} />
                          ) : (
                            <ChevronRightIcon size={14} className="nb-blink-cursor" />
                          ))}
                      </span>
                      <span className="truncate">{choice.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {isComplete && !hasChoices && showContinueArrow && (
          <div
            data-slot="continue-arrow"
            aria-hidden="true"
            className="nb-blink-cursor pointer-events-none absolute bottom-2 right-3 text-[var(--nb-accent)]"
          >
            <ChevronDownIcon size={16} />
          </div>
        )}
      </div>
    </div>
  );
}

// --- FFVII-inspired RpgMenu with glowing glove cursor & HP/MP/ATB Party Status ---

export interface RpgMenuItem {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  cost?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface RpgPartyMember {
  id: string;
  name: string;
  role?: string;
  level?: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  /** Active Time Battle gauge percentage (0..100). Displays READY glow at 100. */
  atb?: number;
  status?: string;
  avatar?: React.ReactNode;
}

export interface RpgMenuProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  title?: string;
  subtitle?: string;
  items: RpgMenuItem[];
  party?: RpgPartyMember[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  onSelect?: (item: RpgMenuItem) => void;
  onCancel?: () => void;
  showDescription?: boolean;
  cursorVariant?: RpgCursorVariant;
  currencyLabel?: string;
  currencyValue?: number | string;
  location?: string;
  className?: string;
}

function clampPct(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((value / max) * 100)));
}

function MiniGauge({
  label,
  value,
  max,
  tone,
  readyPulse = false,
}: {
  label: string;
  value: number;
  max: number;
  tone: "hp" | "mp" | "atb";
  readyPulse?: boolean;
}) {
  const pct = clampPct(value, max);
  const low = tone === "hp" && pct <= 25;
  const fillColor =
    tone === "hp"
      ? low
        ? "var(--nb-danger)"
        : "var(--nb-success)"
      : tone === "mp"
        ? "var(--nb-info)"
        : pct >= 100
          ? "#facc15"
          : "var(--nb-warning)";

  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] leading-none">
        <span className="font-bold uppercase tracking-wider opacity-85">{label}</span>
        <span className={cn("tabular-nums", low && "font-bold text-[var(--nb-danger)]")}>
          {tone === "atb" ? (pct >= 100 ? "READY" : `${pct}%`) : `${value}/${max}`}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.max(0, Math.min(max, value))}
        className="nb-inset h-2 w-full overflow-hidden bg-[var(--nb-bg)] p-0.5"
      >
        <div
          className={cn(
            "h-full transition-[width] duration-150",
            low && "nb-blink-low",
            readyPulse && pct >= 100 && "nb-atb-ready",
          )}
          style={{
            width: `${pct}%`,
            backgroundColor: fillColor,
            backgroundImage:
              "repeating-linear-gradient(to right, transparent 0px, transparent 5px, rgba(0,0,0,0.22) 5px, rgba(0,0,0,0.22) 6px)",
          }}
        />
      </div>
    </div>
  );
}

/**
 * Classic JRPG command menu inspired by FFVII with a luminous pixel pointing glove cursor,
 * optional party HP/MP/ATB status gauges, command description bar, keyboard navigation, and Web Audio SFX.
 */
export function RpgMenu({
  title = "COMMAND",
  subtitle,
  items,
  party,
  activeId: controlledActiveId,
  defaultActiveId,
  onActiveChange,
  onSelect,
  onCancel,
  showDescription = true,
  cursorVariant = "glove",
  currencyLabel = "GIL",
  currencyValue,
  location,
  className,
  onKeyDown,
  ...rest
}: RpgMenuProps) {
  const { playSound } = usePixelSound();

  const resolveInitialId = (): string => {
    if (defaultActiveId) {
      const found = items.find((item) => item.id === defaultActiveId && !item.disabled);
      if (found) return found.id;
    }
    const firstIdx = findFirstEnabledIndex(items);
    return firstIdx >= 0 ? items[firstIdx].id : "";
  };

  const [internalActiveId, setInternalActiveId] = React.useState<string>(resolveInitialId);
  const activeId = controlledActiveId ?? internalActiveId;

  const activeIndex = React.useMemo(() => {
    const idx = items.findIndex((item) => item.id === activeId && !item.disabled);
    if (idx >= 0) return idx;
    return findFirstEnabledIndex(items);
  }, [items, activeId]);

  const activeItem = activeIndex >= 0 ? items[activeIndex] : undefined;

  const setActive = (nextId: string, sound: boolean) => {
    if (nextId === activeItem?.id) return;
    if (controlledActiveId === undefined) {
      setInternalActiveId(nextId);
    }
    if (sound) {
      playSound("blip");
    }
    onActiveChange?.(nextId);
  };

  const handleSelectItem = (item: RpgMenuItem) => {
    if (item.disabled) {
      playSound("error");
      return;
    }
    setActive(item.id, false);
    playSound("confirm");
    onSelect?.(item);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIdx = findNextEnabledIndex(items, activeIndex, 1);
      if (nextIdx >= 0 && items[nextIdx]) {
        setActive(items[nextIdx].id, true);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIdx = findNextEnabledIndex(items, activeIndex, -1);
      if (prevIdx >= 0 && items[prevIdx]) {
        setActive(items[prevIdx].id, true);
      }
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      const firstIdx = findFirstEnabledIndex(items);
      if (firstIdx >= 0 && items[firstIdx]) {
        setActive(items[firstIdx].id, true);
      }
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i--) {
        if (!items[i].disabled) {
          setActive(items[i].id, true);
          break;
        }
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      if (activeItem) {
        event.preventDefault();
        handleSelectItem(activeItem);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      playSound("close");
      onCancel?.();
    }
  };

  const hasParty = Boolean(party && party.length > 0);
  const hasFooter = currencyValue !== undefined || Boolean(location);

  return (
    <div
      data-nibble-block="rpg-menu"
      role="region"
      aria-label={title}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn("space-y-2.5 outline-none", className)}
      {...rest}
    >
      <div
        className={cn(
          "grid gap-3",
          hasParty ? "grid-cols-1 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)]" : "grid-cols-1",
        )}
      >
        {/* Command List Window */}
        <div className="nb-frame flex flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]">
          <div className="nb-titlebar flex items-center justify-between gap-2 px-3 py-1.5 text-xs uppercase tracking-wider">
            <span className="truncate font-bold">{title}</span>
            {subtitle && (
              <span className="truncate font-mono text-[10px] opacity-85">{subtitle}</span>
            )}
          </div>

          <div
            role="listbox"
            aria-label={`${title} commands`}
            className="flex flex-col gap-0.5 p-2"
          >
            {items.map((item, idx) => {
              const isActive = idx === activeIndex && !item.disabled;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  data-active={isActive ? "true" : "false"}
                  disabled={item.disabled}
                  onMouseEnter={() => {
                    if (!item.disabled) {
                      setActive(item.id, true);
                    }
                  }}
                  onClick={() => handleSelectItem(item)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-sm transition-colors",
                    item.disabled
                      ? "cursor-not-allowed opacity-45"
                      : "cursor-pointer hover:bg-[var(--nb-surface-alt)]/80",
                    isActive &&
                      "bg-[var(--nb-surface-alt)] font-bold text-[var(--nb-accent)]",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="inline-flex h-4 w-5 shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      {isActive &&
                        (cursorVariant === "glove" ? (
                          <RpgGloveCursor size={16} />
                        ) : (
                          <ChevronRightIcon size={14} className="nb-blink-cursor" />
                        ))}
                    </span>
                    {item.icon && (
                      <span className="inline-flex shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                    )}
                    <span className="nb-font-display truncate tracking-wide">{item.label}</span>
                  </span>

                  {(item.cost || item.badge) && (
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
                      {item.cost && (
                        <span className="text-[var(--nb-info)] font-bold">{item.cost}</span>
                      )}
                      {item.badge && (
                        <span className="nb-surface px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                          {item.badge}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Party HP / MP / ATB Status Window */}
        {hasParty && party && (
          <div
            data-slot="party-panel"
            className="nb-frame flex flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]"
          >
            <div className="nb-titlebar flex items-center justify-between gap-2 px-3 py-1.5 text-xs uppercase tracking-wider">
              <span className="font-bold">PARTY STATUS</span>
              <span className="font-mono text-[10px] opacity-85">HP · MP · ATB</span>
            </div>

            <div className="divide-y divide-[var(--nb-border)]/30 p-2.5">
              {party.map((member) => (
                <div
                  key={member.id}
                  data-slot="party-member"
                  className="grid grid-cols-1 gap-2 py-2 first:pt-0.5 last:pb-0.5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {member.avatar && (
                      <div className="nb-inset flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--nb-surface-alt)] text-lg">
                        {member.avatar}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="nb-font-display truncate text-sm font-bold">
                          {member.name}
                        </span>
                        {member.level !== undefined && (
                          <span className="font-mono text-[10px] font-bold text-[var(--nb-accent)]">
                            LV.{member.level}
                          </span>
                        )}
                      </div>
                      {(member.role || member.status) && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--nb-muted)]">
                          {member.role && <span>{member.role}</span>}
                          {member.status && (
                            <span className="nb-surface px-1 py-0 text-[9px] font-bold uppercase text-[var(--nb-warning)]">
                              {member.status}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                    <MiniGauge label="HP" value={member.hp} max={member.maxHp} tone="hp" />
                    <MiniGauge label="MP" value={member.mp} max={member.maxMp} tone="mp" />
                    <MiniGauge
                      label="ATB"
                      value={member.atb ?? 100}
                      max={100}
                      tone="atb"
                      readyPulse
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Command Description & Optional GIL / Location Strip */}
      {(showDescription && activeItem?.description) || hasFooter ? (
        <div className="nb-frame flex flex-wrap items-center justify-between gap-2 bg-[var(--nb-surface)] px-3.5 py-2 text-xs text-[var(--nb-fg)]">
          <div data-slot="rpg-menu-description" className="min-w-0 flex-1 leading-relaxed">
            {showDescription && activeItem?.description ? (
              <span>{activeItem.description}</span>
            ) : (
              <span className="text-[var(--nb-muted)]">↑/↓ Navigate · Enter Confirm · Esc Back</span>
            )}
          </div>
          {hasFooter && (
            <div className="flex shrink-0 flex-wrap items-center gap-3 font-mono text-[11px] font-bold">
              {location && <span className="text-[var(--nb-muted)]">{location}</span>}
              {currencyValue !== undefined && (
                <span className="text-[var(--nb-accent)]">
                  {currencyValue} {currencyLabel}
                </span>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
