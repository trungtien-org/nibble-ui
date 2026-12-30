/**
 * @registry
 * name="pixel-folder-deck"
 * type="block"
 * title="Pixel Folder & Card Deck"
 * description="Interactive pixel folder that fans out peeking cards on hover, focus, or click, paired with a tactile stacked card deck supporting clicks and arrow-key flipping."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LockIcon,
  PlusIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface PixelFolderCardItem {
  id: string;
  title: string;
  subtitle?: string;
  accent?: string;
}

export interface PixelFolderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  title: string;
  subtitle?: string;
  itemCount?: number;
  locked?: boolean;
  cards?: PixelFolderCardItem[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpen?: () => void;
  onAdd?: () => void;
  className?: string;
}

const DEFAULT_FOLDER_CARDS: PixelFolderCardItem[] = [
  { id: "c1", title: "Spec.md", subtitle: "v4" },
  { id: "c2", title: "Sprites.png", subtitle: "16px" },
  { id: "c3", title: "Theme.css", subtitle: "5 eras" },
];

/**
 * Interactive pixel folder with a top-left tab, up to 3 peeking inner cards
 * that fan upward on hover, focus, or click, optional lock state, and add action.
 */
export function PixelFolder({
  title,
  subtitle,
  itemCount,
  locked = false,
  cards,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  onOpen,
  onAdd,
  className,
  ...rest
}: PixelFolderProps) {
  const { playSound } = usePixelSound();
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [hovered, setHovered] = React.useState(false);

  const isOpen = !locked && (controlledOpen !== undefined ? controlledOpen : internalOpen);
  const fanned = !locked && (isOpen || hovered);
  const previewCards = (cards && cards.length > 0 ? cards : DEFAULT_FOLDER_CARDS).slice(0, 3);
  const resolvedCount = itemCount ?? cards?.length ?? previewCards.length;

  const toggleOpen = () => {
    if (locked) {
      playSound("error");
      return;
    }
    const next = !isOpen;
    if (controlledOpen === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
    if (next) {
      onOpen?.();
      playSound("open");
    } else {
      playSound("close");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleOpen();
    }
  };

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    playSound("blip");
    onAdd?.();
  };

  const fanTransforms = [
    {
      closed: "translate(-8px, 14px) rotate(-3deg)",
      open: "translate(-22px, -18px) rotate(-8deg)",
      z: 1,
    },
    {
      closed: "translate(0px, 10px) rotate(0deg)",
      open: "translate(0px, -28px) rotate(0deg)",
      z: 2,
    },
    {
      closed: "translate(8px, 14px) rotate(3deg)",
      open: "translate(22px, -16px) rotate(8deg)",
      z: 3,
    },
  ];

  return (
    <div
      data-nibble-block="pixel-folder"
      data-open={isOpen ? "true" : "false"}
      data-fanned={fanned ? "true" : "false"}
      data-locked={locked ? "true" : "false"}
      className={cn(
        "relative w-full max-w-[260px] select-none pt-10",
        className,
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...rest}
    >
      {/* Folder Top-Left Tab + Backplate */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute -top-4 left-0 z-0 h-5 w-24 border-2 border-b-0 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]"
        >
          <div className="mt-1.5 ml-2 h-1 w-10 bg-[var(--nb-border)]/25" />
        </div>

        {/* Backplate */}
        <div
          aria-hidden="true"
          className="h-32 w-full border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] shadow-[4px_4px_0_0_var(--nb-shadow-color)]"
        />

        {/* 3 Peeking Inner Cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-28"
        >
          {previewCards.map((card, idx) => {
            const pose = fanTransforms[idx] ?? fanTransforms[1];
            const accentColor = card.accent ?? (idx === 1 ? "var(--nb-accent)" : "var(--nb-info)");
            return (
              <div
                key={card.id}
                data-slot="peek-card"
                className="absolute inset-x-2 top-0 flex h-24 flex-col gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-2 shadow-[2px_2px_0_0_var(--nb-shadow-color)] transition-transform duration-150 ease-out"
                style={{
                  transform: fanned ? pose.open : pose.closed,
                  zIndex: pose.z,
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 shrink-0"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span className="nb-font-display truncate text-[10px] font-bold uppercase text-[var(--nb-fg)]">
                    {card.title}
                  </span>
                </div>
                {card.subtitle && (
                  <span className="nb-font-mono text-[9px] text-[var(--nb-muted)]">
                    {card.subtitle}
                  </span>
                )}
                <div className="mt-auto flex flex-col gap-1 opacity-30">
                  <span className="h-1 w-full bg-[var(--nb-border)]" />
                  <span className="h-1 w-2/3 bg-[var(--nb-border)]" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Front Folder Pocket */}
        <div
          role="button"
          tabIndex={0}
          aria-expanded={locked ? undefined : isOpen}
          aria-disabled={locked || undefined}
          aria-label={locked ? `${title} (locked)` : title}
          onClick={toggleOpen}
          onKeyDown={handleKeyDown}
          className={cn(
            "nb-frame absolute inset-x-0 bottom-0 z-10 flex h-[92px] cursor-pointer flex-col justify-between p-3 text-left transition-transform duration-150",
            locked && "opacity-85",
            !locked && fanned && "translate-y-0.5",
          )}
        >
          {/* Decorative pixel lip highlight */}
          <div
            aria-hidden="true"
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-[var(--nb-accent)]" />
              <span className="h-1.5 w-1.5 bg-[var(--nb-border)] opacity-35" />
              <span className="h-1.5 w-1.5 bg-[var(--nb-border)] opacity-20" />
            </div>

            <div className="flex items-center gap-1.5">
              {locked && (
                <span
                  data-slot="lock-indicator"
                  className="inline-flex items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1 py-0.5 text-[9px] font-bold uppercase text-[var(--nb-warning)]"
                >
                  <LockIcon size={11} />
                </span>
              )}
              <span
                data-slot="item-count"
                className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[var(--nb-fg)]"
              >
                {resolvedCount}
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="nb-font-display truncate text-sm font-bold text-[var(--nb-fg)]">
                {title}
              </div>
              {subtitle && (
                <div className="truncate text-[11px] text-[var(--nb-muted)]">
                  {subtitle}
                </div>
              )}
            </div>

            {onAdd && (
              <button
                type="button"
                aria-label={`Add to ${title}`}
                onClick={handleAddClick}
                className="nb-btn inline-flex h-7 w-7 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
              >
                <PlusIcon size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface PixelCardDeckItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  content: React.ReactNode;
}

export interface PixelCardDeckProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  cards: PixelCardDeckItem[];
  defaultIndex?: number;
  index?: number;
  onIndexChange?: (index: number) => void;
  loop?: boolean;
  className?: string;
}

function formatDeckNumber(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Stacked fan-style card deck with click-to-advance, prev/next buttons,
 * keyboard arrow navigation, and zero-padded `01 / 07` counter.
 */
export function PixelCardDeck({
  cards,
  defaultIndex = 0,
  index: controlledIndex,
  onIndexChange,
  loop = true,
  className,
  ...rest
}: PixelCardDeckProps) {
  const { playSound } = usePixelSound();
  const total = cards.length;
  const clampIndex = React.useCallback(
    (raw: number) => {
      if (total === 0) return 0;
      if (loop) return ((raw % total) + total) % total;
      return Math.max(0, Math.min(total - 1, raw));
    },
    [total, loop],
  );

  const [internalIndex, setInternalIndex] = React.useState(() =>
    clampIndex(defaultIndex),
  );
  const activeIndex = clampIndex(
    controlledIndex !== undefined ? controlledIndex : internalIndex,
  );

  const goTo = React.useCallback(
    (raw: number) => {
      if (total === 0) return;
      const next = clampIndex(raw);
      if (next === activeIndex && !loop) return;
      if (controlledIndex === undefined) {
        setInternalIndex(next);
      }
      onIndexChange?.(next);
      playSound("blip");
    },
    [activeIndex, clampIndex, controlledIndex, loop, onIndexChange, playSound, total],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1);
    }
  };

  if (total === 0) {
    return (
      <div
        data-nibble-block="pixel-card-deck"
        className={cn(
          "nb-inset flex min-h-40 w-full items-center justify-center p-4 text-xs text-[var(--nb-muted)]",
          className,
        )}
        {...rest}
      >
        No cards in deck
      </div>
    );
  }

  const activeCard = cards[activeIndex];
  const visibleLayers = Math.min(3, total);
  const layerOffsets = [
    { x: 0, y: 0, rotate: 0, z: 30, opacity: 1 },
    { x: 10, y: 8, rotate: 1.5, z: 20, opacity: 0.92 },
    { x: 20, y: 16, rotate: 3, z: 10, opacity: 0.8 },
  ];

  const canPrev = loop ? total > 1 : activeIndex > 0;
  const canNext = loop ? total > 1 : activeIndex < total - 1;

  return (
    <div
      data-nibble-block="pixel-card-deck"
      data-index={activeIndex}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Card deck: ${activeCard.title}`}
      onKeyDown={handleKeyDown}
      className={cn(
        "flex w-full max-w-[360px] flex-col gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
        className,
      )}
      {...rest}
    >
      {/* Stacked Deck Stage */}
      <div className="relative pb-5 pr-5">
        <div className="relative min-h-[190px] w-full">
          {Array.from({ length: visibleLayers }, (_, offset) => {
            const cardIdx = (activeIndex + offset) % total;
            const card = cards[cardIdx];
            const pose = layerOffsets[offset] ?? layerOffsets[2];
            const isFront = offset === 0;

            const activateCard = () => {
              if (!isFront) {
                goTo(cardIdx);
              } else if (total > 1) {
                goTo(activeIndex + 1);
              }
            };
            const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activateCard();
              }
            };

            return (
              <div
                key={`${card.id}-${offset}`}
                role="button"
                tabIndex={isFront ? 0 : -1}
                data-slot={isFront ? "deck-card-active" : "deck-card-back"}
                aria-hidden={!isFront}
                onClick={activateCard}
                onKeyDown={handleCardKeyDown}
                className={cn(
                  "nb-frame flex min-h-[190px] w-full flex-col gap-3 p-4 transition-[transform,opacity] duration-150 ease-out motion-reduce:transition-none",
                  isFront ? "relative cursor-pointer" : "absolute inset-0 cursor-pointer",
                )}
                style={{
                  transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.rotate}deg)`,
                  zIndex: pose.z,
                  opacity: pose.opacity,
                }}
              >
                <div className="flex items-start justify-between gap-2 border-b border-[var(--nb-border)]/25 pb-2">
                  <div className="min-w-0">
                    <div className="nb-font-display truncate text-sm font-bold text-[var(--nb-fg)]">
                      {card.title}
                    </div>
                    {card.subtitle && (
                      <div className="truncate text-[11px] text-[var(--nb-muted)]">
                        {card.subtitle}
                      </div>
                    )}
                  </div>
                  {card.badge && (
                    <span className="nb-font-display shrink-0 border border-[var(--nb-border)] bg-[var(--nb-accent)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--nb-accent-fg)]">
                      {card.badge}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 text-xs text-[var(--nb-fg)]">
                  {card.content}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation & Counter Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div
            data-slot="active-title"
            className="nb-font-display truncate text-xs font-bold uppercase tracking-wider text-[var(--nb-fg)]"
          >
            {activeCard.title}
          </div>
          {activeCard.subtitle && (
            <div className="truncate text-[11px] text-[var(--nb-muted)]">
              {activeCard.subtitle}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous card"
            disabled={!canPrev}
            onClick={() => goTo(activeIndex - 1)}
            className="nb-btn nb-surface inline-flex h-8 w-8 items-center justify-center bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
          >
            <ChevronLeftIcon size={14} aria-hidden="true" />
          </button>

          <span
            data-slot="counter"
            className="nb-font-mono min-w-[66px] border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2 py-1 text-center text-xs font-bold tabular-nums text-[var(--nb-fg)]"
          >
            {formatDeckNumber(activeIndex + 1)} / {formatDeckNumber(total)}
          </span>

          <button
            type="button"
            aria-label="Next card"
            disabled={!canNext}
            onClick={() => goTo(activeIndex + 1)}
            className="nb-btn nb-surface inline-flex h-8 w-8 items-center justify-center bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
          >
            <ChevronRightIcon size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
