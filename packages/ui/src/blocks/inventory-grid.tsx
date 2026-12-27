/**
 * @registry
 * name="inventory-grid"
 * type="block"
 * title="Inventory Grid"
 * description="RPG equipment inventory grid with 4 rarity tiers (common, rare, epic, legendary), rarity filter bar, empty pixel slots, item detail inspector panel, and equip SFX."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import {
  BoltIcon,
  CheckIcon,
  CoinIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  SwordIcon,
  TrophyIcon,
} from "../icons";

export type ItemRarity = "common" | "rare" | "epic" | "legendary";

export interface InventoryItemStat {
  label: string;
  value: string | number;
}

export interface InventoryItem {
  id: string;
  name: string;
  rarity: ItemRarity;
  icon?: React.ReactNode;
  description?: string;
  category?: string;
  quantity?: number;
  equipped?: boolean;
  stats?: InventoryItemStat[];
}

export interface InventoryGridProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: InventoryItem[];
  columns?: number;
  totalSlots?: number;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (item: InventoryItem) => void;
  onEquip?: (item: InventoryItem) => void;
  filterable?: boolean;
  title?: string;
  className?: string;
}

const RARITY_ORDER: readonly ItemRarity[] = ["common", "rare", "epic", "legendary"];

const RARITY_META: Record<
  ItemRarity,
  {
    label: string;
    borderColor: string;
    badgeBg: string;
    badgeFg: string;
    glowClass?: string;
  }
> = {
  common: {
    label: "Common",
    borderColor: "var(--nb-muted)",
    badgeBg: "var(--nb-surface-alt)",
    badgeFg: "var(--nb-fg)",
  },
  rare: {
    label: "Rare",
    borderColor: "var(--nb-info)",
    badgeBg: "var(--nb-info)",
    badgeFg: "#ffffff",
  },
  epic: {
    label: "Epic",
    borderColor: "#9333ea",
    badgeBg: "#9333ea",
    badgeFg: "#ffffff",
  },
  legendary: {
    label: "Legendary",
    borderColor: "#f59e0b",
    badgeBg: "#d97706",
    badgeFg: "#ffffff",
    glowClass: "nb-rarity-shimmer",
  },
};

function getFallbackItemIcon(rarity: ItemRarity): React.ReactNode {
  switch (rarity) {
    case "legendary":
      return <TrophyIcon size={20} />;
    case "epic":
      return <SparklesIcon size={20} />;
    case "rare":
      return <ShieldIcon size={20} />;
    case "common":
    default:
      return <SwordIcon size={20} />;
  }
}

/**
 * Interactive RPG inventory grid with 4 rarity tiers, filtering, empty slots, and detail inspector.
 */
export function InventoryGrid({
  items,
  columns = 4,
  totalSlots,
  selectedId: controlledSelectedId,
  defaultSelectedId,
  onSelect,
  onEquip,
  filterable = true,
  title = "INVENTORY",
  className,
  ...rest
}: InventoryGridProps) {
  const { playSound } = usePixelSound();
  const safeColumns = Math.max(1, Math.round(columns));

  const [rarityFilter, setRarityFilter] = React.useState<"all" | ItemRarity>("all");
  const [internalSelectedId, setInternalSelectedId] = React.useState<string | undefined>(
    defaultSelectedId ?? items[0]?.id,
  );
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const activeSelectedId = controlledSelectedId ?? internalSelectedId;

  const filteredItems = React.useMemo(() => {
    if (rarityFilter === "all") return items;
    return items.filter((item) => item.rarity === rarityFilter);
  }, [items, rarityFilter]);

  const resolvedSlots =
    totalSlots !== undefined
      ? Math.max(filteredItems.length, Math.round(totalSlots))
      : Math.max(
          safeColumns * 2,
          Math.ceil(Math.max(1, filteredItems.length) / safeColumns) * safeColumns,
        );

  const emptySlotCount = Math.max(0, resolvedSlots - filteredItems.length);

  const inspectedItem =
    (hoveredId ? filteredItems.find((i) => i.id === hoveredId) : undefined) ??
    filteredItems.find((i) => i.id === activeSelectedId) ??
    filteredItems[0] ??
    null;

  const rarityCounts = React.useMemo(() => {
    const counts: Record<ItemRarity, number> = {
      common: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    };
    for (const item of items) {
      counts[item.rarity] = (counts[item.rarity] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const handleSelectItem = (item: InventoryItem) => {
    playSound("click");
    if (controlledSelectedId === undefined) {
      setInternalSelectedId(item.id);
    }
    onSelect?.(item);
  };

  const handleFilterClick = (next: "all" | ItemRarity) => {
    playSound("toggle");
    setRarityFilter(next);
  };

  const handleEquipClick = (item: InventoryItem) => {
    playSound("equip");
    onEquip?.(item);
  };

  return (
    <div
      data-nibble-block="inventory-grid"
      role="region"
      aria-label={title}
      className={cn(
        "nb-frame flex w-full flex-col overflow-hidden bg-[var(--nb-surface)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Titlebar */}
      <div className="nb-titlebar min-h-[2.125rem] select-none">
        <div className="flex min-w-0 items-center gap-2">
          <CoinIcon size={14} className="shrink-0" />
          <span className="truncate text-xs tracking-wider uppercase">{title}</span>
        </div>
        <span className="nb-font-mono text-[11px] tabular-nums opacity-90">
          {filteredItems.length}/{resolvedSlots} SLOTS
        </span>
      </div>

      {/* Filter Bar */}
      {filterable && (
        <div
          data-slot="rarity-filters"
          role="group"
          aria-label="Filter items by rarity"
          className="flex flex-wrap items-center gap-1.5 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2"
        >
          <button
            type="button"
            data-filter="all"
            aria-pressed={rarityFilter === "all"}
            onClick={() => handleFilterClick("all")}
            className={cn(
              "nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold uppercase nb-font-display",
              rarityFilter === "all"
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            )}
          >
            All ({items.length})
          </button>
          {RARITY_ORDER.map((rarity) => {
            const meta = RARITY_META[rarity];
            const active = rarityFilter === rarity;
            return (
              <button
                key={rarity}
                type="button"
                data-filter={rarity}
                aria-pressed={active}
                onClick={() => handleFilterClick(rarity)}
                className={cn(
                  "nb-surface nb-interactive px-2 py-0.5 text-[11px] font-bold uppercase nb-font-display",
                  !active && "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                )}
                style={
                  active
                    ? {
                        backgroundColor: meta.badgeBg,
                        color: meta.badgeFg,
                        borderColor: meta.borderColor,
                      }
                    : { borderColor: meta.borderColor }
                }
              >
                {meta.label} ({rarityCounts[rarity]})
              </button>
            );
          })}
        </div>
      )}

      {/* Main layout: Grid + Inspector */}
      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-[1fr_14.5rem]">
        {/* Slots Grid */}
        <div
          data-slot="slots-grid"
          className="grid gap-2 content-start"
          style={{
            gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))`,
          }}
        >
          {filteredItems.map((item) => {
            const meta = RARITY_META[item.rarity];
            const selected = activeSelectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-slot="inventory-slot"
                data-empty="false"
                data-rarity={item.rarity}
                data-selected={selected ? "true" : "false"}
                data-equipped={item.equipped ? "true" : "false"}
                aria-pressed={selected}
                aria-label={`${item.name} (${meta.label})${item.equipped ? ", equipped" : ""}`}
                onClick={() => handleSelectItem(item)}
                onMouseEnter={() => {
                  setHoveredId(item.id);
                  playSound("hover");
                }}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                className={cn(
                  "nb-interactive relative flex aspect-square flex-col items-center justify-center border-[length:var(--nb-border-width)] bg-[var(--nb-bg)] p-2 text-[var(--nb-fg)]",
                  selected && "ring-2 ring-[var(--nb-accent)] ring-offset-1 ring-offset-[var(--nb-surface)]",
                  meta.glowClass,
                )}
                style={{ borderColor: meta.borderColor }}
              >
                {/* Equipped Marker */}
                {item.equipped && (
                  <span
                    data-slot="equipped-badge"
                    className="absolute top-1 left-1 inline-flex h-4 w-4 items-center justify-center bg-[var(--nb-success)] text-[9px] font-bold text-white"
                    title="Equipped"
                    aria-hidden="true"
                  >
                    <CheckIcon size={10} />
                  </span>
                )}

                {/* Quantity */}
                {item.quantity !== undefined && item.quantity > 1 && (
                  <span
                    data-slot="item-quantity"
                    className="nb-font-mono absolute right-1 bottom-2 text-[10px] font-bold leading-none tabular-nums text-[var(--nb-fg)]"
                  >
                    ×{item.quantity}
                  </span>
                )}

                {/* Icon */}
                <span
                  className="inline-flex items-center justify-center"
                  style={{ color: item.rarity === "common" ? "var(--nb-fg)" : meta.borderColor }}
                  aria-hidden="true"
                >
                  {item.icon ?? getFallbackItemIcon(item.rarity)}
                </span>

                {/* Rarity Accent Bar */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1"
                  style={{ backgroundColor: meta.borderColor }}
                />
              </button>
            );
          })}

          {Array.from({ length: emptySlotCount }, (_, idx) => (
            <div
              key={`empty-${idx}`}
              data-slot="inventory-slot"
              data-empty="true"
              aria-hidden="true"
              className="nb-pixel-grid-empty aspect-square border border-dashed border-[var(--nb-border)]/35 bg-[var(--nb-surface-alt)]/45"
            />
          ))}
        </div>

        {/* Item Detail Inspector */}
        <div
          data-slot="item-detail"
          className="nb-inset flex flex-col justify-between gap-3 bg-[var(--nb-surface-alt)] p-3"
        >
          {inspectedItem ? (
            <>
              <div className="flex flex-col gap-2">
                <div className="flex items-start gap-2.5">
                  <div
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center border-[length:var(--nb-border-width)] bg-[var(--nb-bg)]",
                      RARITY_META[inspectedItem.rarity].glowClass,
                    )}
                    style={{
                      borderColor: RARITY_META[inspectedItem.rarity].borderColor,
                      color:
                        inspectedItem.rarity === "common"
                          ? "var(--nb-fg)"
                          : RARITY_META[inspectedItem.rarity].borderColor,
                    }}
                    aria-hidden="true"
                  >
                    {inspectedItem.icon ?? getFallbackItemIcon(inspectedItem.rarity)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      data-slot="detail-name"
                      className="nb-font-display text-sm font-bold leading-snug text-[var(--nb-fg)]"
                    >
                      {inspectedItem.name}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      <span
                        data-slot="detail-rarity"
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none nb-font-display"
                        style={{
                          backgroundColor: RARITY_META[inspectedItem.rarity].badgeBg,
                          color: RARITY_META[inspectedItem.rarity].badgeFg,
                        }}
                      >
                        <StarIcon size={9} />
                        {RARITY_META[inspectedItem.rarity].label}
                      </span>
                      {inspectedItem.category && (
                        <span className="border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--nb-muted)]">
                          {inspectedItem.category}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {inspectedItem.description && (
                  <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                    {inspectedItem.description}
                  </p>
                )}

                {inspectedItem.stats && inspectedItem.stats.length > 0 && (
                  <dl
                    data-slot="detail-stats"
                    className="flex flex-col gap-1 border-t border-[var(--nb-border)]/25 pt-2 text-xs"
                  >
                    {inspectedItem.stats.map((stat, idx) => (
                      <div key={`${stat.label}-${idx}`} className="flex items-center justify-between gap-2">
                        <dt className="flex items-center gap-1 text-[var(--nb-muted)]">
                          <BoltIcon size={10} aria-hidden="true" />
                          <span>{stat.label}</span>
                        </dt>
                        <dd className="nb-font-mono font-bold tabular-nums text-[var(--nb-fg)]">
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              {onEquip && (
                <button
                  type="button"
                  data-slot="equip-button"
                  onClick={() => handleEquipClick(inspectedItem)}
                  className={cn(
                    "nb-surface nb-interactive inline-flex w-full items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider nb-font-display",
                    inspectedItem.equipped
                      ? "bg-[var(--nb-surface)] text-[var(--nb-fg)]"
                      : "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]",
                  )}
                >
                  {inspectedItem.equipped ? (
                    <>
                      <CheckIcon size={12} />
                      <span>Unequip</span>
                    </>
                  ) : (
                    <>
                      <SwordIcon size={12} />
                      <span>Equip</span>
                    </>
                  )}
                </button>
              )}
            </>
          ) : (
            <div className="flex h-full min-h-[7rem] items-center justify-center text-center text-xs text-[var(--nb-muted)]">
              No items in this rarity.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
