/**
 * @registry
 * name="pixel-quest-log"
 * type="block"
 * title="Pixel Quest Log"
 * description="RPG quest log and roadmap tracker with objectives, XP rewards, and claimable completions."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type PixelQuestCategory = "main" | "side";
export type PixelQuestFilter = "all" | "main" | "side" | "completed";
export type PixelQuestLocale = "en" | "vi";

export interface PixelQuestObjective {
  id: string;
  label: string;
  labelVi?: string;
  done: boolean;
}

export interface PixelQuestItem {
  id: string;
  category: PixelQuestCategory;
  priority: "high" | "normal" | "low";
  title: string;
  titleVi?: string;
  summary: string;
  summaryVi?: string;
  xpReward: number;
  badgeReward?: string;
  badgeRewardVi?: string;
  objectives: PixelQuestObjective[];
  claimed: boolean;
}

export interface PixelQuestLogProps {
  /** Controlled quest list. */
  quests?: PixelQuestItem[];
  /** Initial quests when uncontrolled (defaults to `DEFAULT_PIXEL_QUESTS`). */
  defaultQuests?: readonly PixelQuestItem[];
  /** Base hero XP before claiming quests. Defaults to 450. */
  baseXp?: number;
  /** XP required per hero level. Defaults to 500. */
  xpPerLevel?: number;
  /** Called whenever objectives are toggled or a reward is claimed. */
  onQuestsChange?: (quests: PixelQuestItem[]) => void;
  /** Called when a player claims a completed quest's reward. */
  onClaimReward?: (quest: PixelQuestItem, totalXp: number) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: PixelQuestLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Default Quests                                                             */
/* -------------------------------------------------------------------------- */

export const DEFAULT_PIXEL_QUESTS: readonly PixelQuestItem[] = [
  {
    id: "quest-pixel-realm",
    category: "main",
    priority: "high",
    title: "Forge the Five-Era Design System",
    titleVi: "Rèn Bộ Giao Diện Năm Kỷ Nguyên",
    summary: "Unify 8-bit, GameBoy, RPG, Win98, and Neo tokens under a single React API.",
    summaryVi: "Đồng nhất token 8-bit, GameBoy, RPG, Win98 và Neo dưới một API React duy nhất.",
    xpReward: 350,
    badgeReward: "Architect Seal",
    badgeRewardVi: "Ấn Kiến Trúc",
    claimed: false,
    objectives: [
      {
        id: "obj-tokens",
        label: "Verify Light & Dark contrast tokens",
        labelVi: "Kiểm tra tương phản token Sáng & Tối",
        done: true,
      },
      {
        id: "obj-frames",
        label: "Test nb-frame bevels across all themes",
        labelVi: "Thử nghiệm viền nb-frame trên mọi chủ đề",
        done: true,
      },
      {
        id: "obj-mobile",
        label: "Audit 360px viewport layout",
        labelVi: "Rà soát bố cục màn hình 360px",
        done: true,
      },
    ],
  },
  {
    id: "quest-audio-rig",
    category: "main",
    priority: "normal",
    title: "Tune the Chiptune Audio Guild",
    titleVi: "Căn Chỉnh Âm Thanh Chiptune",
    summary: "Bind Web Audio square & triangle synth presets to every interactive block.",
    summaryVi: "Gắn âm synth sóng vuông & tam giác Web Audio vào mọi block tương tác.",
    xpReward: 250,
    badgeReward: "Bard Crest",
    badgeRewardVi: "Huy Hiệu Nhạc Sĩ",
    claimed: false,
    objectives: [
      {
        id: "obj-sound-hook",
        label: "Connect usePixelSound() safely",
        labelVi: "Kết nối an toàn usePixelSound()",
        done: true,
      },
      {
        id: "obj-levelup",
        label: "Trigger levelup fanfare on claim",
        labelVi: "Phát giai điệu lên cấp khi nhận thưởng",
        done: false,
      },
    ],
  },
  {
    id: "quest-sprite-archive",
    category: "side",
    priority: "low",
    title: "Archive Vintage Sprite Sheets",
    titleVi: "Lưu Trữ Sprite Cổ Điển",
    summary: "Collect crisp 16×16 icons and palette ramps for the guild vault.",
    summaryVi: "Thu thập bộ icon 16×16 sắc nét và bảng màu vào kho bang hội.",
    xpReward: 150,
    badgeReward: "Archivist Pin",
    badgeRewardVi: "Ghim Lưu Trữ",
    claimed: true,
    objectives: [
      {
        id: "obj-crisp",
        label: "Enforce crispEdges on SVG sprites",
        labelVi: "Bắt buộc crispEdges trên SVG sprite",
        done: true,
      },
      {
        id: "obj-palette",
        label: "Export GameBoy 4-shade ramp",
        labelVi: "Xuất bảng 4 sắc GameBoy",
        done: true,
      },
    ],
  },
];

function cloneQuests(list: readonly PixelQuestItem[]): PixelQuestItem[] {
  return list.map((q) => ({
    ...q,
    objectives: q.objectives.map((o) => ({ ...o })),
  }));
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy                                                             */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Quest Log",
    subtitle: "Complete objectives and claim XP to level up your hero.",
    heroLevel: "LV.",
    xpLabel: "Hero XP",
    nextLevel: "to next level",
    tabs: {
      all: "All",
      main: "Main",
      side: "Side",
      completed: "Completed",
    },
    categories: {
      main: "MAIN",
      side: "SIDE",
    },
    priorities: {
      high: "HIGH",
      normal: "STD",
      low: "LOW",
    },
    claim: "Claim Reward",
    claimed: "CLAIMED",
    objectivesLabel: "Objectives",
    rewardsLabel: "Rewards",
    empty: "No quests match this filter yet.",
    claimedToast: (xp: number, name: string) => `Claimed +${xp} XP from "${name}"!`,
  },
  vi: {
    title: "Nhật Ký Nhiệm Vụ",
    subtitle: "Hoàn thành mục tiêu và nhận XP để thăng cấp anh hùng.",
    heroLevel: "LV.",
    xpLabel: "XP Anh Hùng",
    nextLevel: "để lên cấp",
    tabs: {
      all: "Tất cả",
      main: "Chính",
      side: "Phụ",
      completed: "Hoàn tất",
    },
    categories: {
      main: "CHÍNH",
      side: "PHỤ",
    },
    priorities: {
      high: "CAO",
      normal: "THƯỜNG",
      low: "THẤP",
    },
    claim: "Nhận thưởng",
    claimed: "ĐÃ NHẬN",
    objectivesLabel: "Mục tiêu",
    rewardsLabel: "Phần thưởng",
    empty: "Chưa có nhiệm vụ nào trong mục này.",
    claimedToast: (xp: number, name: string) => `Đã nhận +${xp} XP từ "${name}"!`,
  },
} as const;

const FILTER_ORDER: readonly PixelQuestFilter[] = ["all", "main", "side", "completed"];

function QuestBadgeIcon({ category }: { category: PixelQuestCategory }) {
  return (
    <svg
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0 nb-pixelated"
      fill="currentColor"
    >
      {category === "main" ? (
        <>
          <rect x="4" y="1" width="2" height="2" />
          <rect x="3" y="3" width="4" height="2" />
          <rect x="1" y="4" width="8" height="2" />
          <rect x="3" y="6" width="4" height="2" />
          <rect x="2" y="8" width="2" height="1" />
          <rect x="6" y="8" width="2" height="1" />
        </>
      ) : (
        <>
          <rect x="2" y="1" width="6" height="2" />
          <rect x="2" y="3" width="6" height="5" opacity="0.7" />
          <rect x="1" y="3" width="1" height="4" />
          <rect x="8" y="3" width="1" height="4" />
          <rect x="3" y="8" width="4" height="1" />
        </>
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelQuestLog({
  quests: controlledQuests,
  defaultQuests = DEFAULT_PIXEL_QUESTS,
  baseXp = 450,
  xpPerLevel = 500,
  onQuestsChange,
  onClaimReward,
  locale = "en",
  className,
}: PixelQuestLogProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [internalQuests, setInternalQuests] = React.useState<PixelQuestItem[]>(() =>
    cloneQuests(defaultQuests),
  );
  const [filter, setFilter] = React.useState<PixelQuestFilter>("all");
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>(() => {
    const first = defaultQuests[0]?.id;
    return first ? { [first]: true } : {};
  });
  const [statusMessage, setStatusMessage] = React.useState("");

  const quests = controlledQuests ?? internalQuests;

  const claimedXp = quests.reduce(
    (sum, q) => sum + (q.claimed ? q.xpReward : 0),
    0,
  );
  const totalXp = baseXp + claimedXp;
  const heroLevel = Math.floor(totalXp / xpPerLevel) + 1;
  const levelProgressXp = totalXp % xpPerLevel;
  const SEGMENT_COUNT = 16;
  const filledXpSegments = Math.round((levelProgressXp / xpPerLevel) * SEGMENT_COUNT);

  const commitQuests = (next: PixelQuestItem[]) => {
    if (controlledQuests === undefined) {
      setInternalQuests(next);
    }
    onQuestsChange?.(next);
  };

  const isQuestReady = (q: PixelQuestItem) =>
    q.objectives.length > 0 && q.objectives.every((o) => o.done);

  const handleToggleObjective = (questId: string, objectiveId: string) => {
    const next = quests.map((q) => {
      if (q.id !== questId) return q;
      return {
        ...q,
        objectives: q.objectives.map((o) =>
          o.id === objectiveId ? { ...o, done: !o.done } : o,
        ),
      };
    });
    const updated = next.find((q) => q.id === questId);
    commitQuests(next);
    if (updated && isQuestReady(updated) && !updated.claimed) {
      playSound("success");
    } else {
      playSound("click");
    }
  };

  const handleClaim = (questId: string) => {
    const target = quests.find((q) => q.id === questId);
    if (!target || target.claimed || !isQuestReady(target)) return;
    const claimedQuest: PixelQuestItem = { ...target, claimed: true };
    const next = quests.map((q) => (q.id === questId ? claimedQuest : q));
    const nextTotalXp = totalXp + target.xpReward;
    commitQuests(next);
    onClaimReward?.(claimedQuest, nextTotalXp);
    const label = locale === "vi" && target.titleVi ? target.titleVi : target.title;
    setStatusMessage(t.claimedToast(target.xpReward, label));
    playSound("levelup");
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    playSound("blip");
  };

  const counts: Record<PixelQuestFilter, number> = {
    all: quests.length,
    main: quests.filter((q) => q.category === "main").length,
    side: quests.filter((q) => q.category === "side").length,
    completed: quests.filter((q) => q.claimed || isQuestReady(q)).length,
  };

  const visibleQuests = quests.filter((q) => {
    if (filter === "all") return true;
    if (filter === "main") return q.category === "main";
    if (filter === "side") return q.category === "side";
    return q.claimed || isQuestReady(q);
  });

  return (
    <section
      data-slot="pixel-quest-log"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] sm:p-4",
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <h3 className="nb-font-display text-base font-bold leading-snug tracking-wide sm:text-lg">
            {t.title}
          </h3>
          <p className="nb-font-mono mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>

        <span
          data-slot="hero-level-badge"
          className="nb-font-mono shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-fg)] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--nb-surface)]"
        >
          {t.heroLevel} {heroLevel}
        </span>
      </div>

      {/* Hero XP Segmented Bar */}
      <div className="nb-surface mb-3 bg-[var(--nb-bg)] p-2.5">
        <div className="nb-font-mono mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
          <span data-slot="hero-total-xp">
            {t.xpLabel}: {totalXp} XP
          </span>
          <span className="text-[var(--nb-muted)]">
            {xpPerLevel - levelProgressXp} XP {t.nextLevel}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={t.xpLabel}
          aria-valuemin={0}
          aria-valuemax={xpPerLevel}
          aria-valuenow={levelProgressXp}
          className="grid grid-cols-16 gap-[3px]"
        >
          {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
            <span
              key={i}
              data-filled={i < filledXpSegments ? "true" : "false"}
              className={cn(
                "h-3 border border-[var(--nb-border)]",
                i < filledXpSegments
                  ? "bg-[var(--nb-accent)]"
                  : "bg-[var(--nb-surface-alt)]",
              )}
            />
          ))}
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="nb-font-mono mb-3 border border-[var(--nb-success)] bg-[var(--nb-surface-alt)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--nb-success)]"
        >
          {statusMessage}
        </div>
      )}

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Quest filter"
        className="mb-3 flex flex-wrap items-center gap-1.5"
      >
        {FILTER_ORDER.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            onClick={() => {
              setFilter(key);
              playSound("blip");
            }}
            className={cn(
              "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
              filter === key
                ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
            )}
          >
            {t.tabs[key]} ({counts[key]})
          </button>
        ))}
      </div>

      {/* Quest Cards */}
      <div className="flex flex-col gap-2.5">
        {visibleQuests.length === 0 ? (
          <div className="nb-font-mono border border-dashed border-[var(--nb-border)]/60 bg-[var(--nb-bg)] px-3 py-5 text-center text-xs text-[var(--nb-muted)]">
            {t.empty}
          </div>
        ) : (
          visibleQuests.map((quest) => {
            const expanded = Boolean(expandedIds[quest.id]);
            const doneObj = quest.objectives.filter((o) => o.done).length;
            const totalObj = quest.objectives.length;
            const ready = isQuestReady(quest);
            const miniSegments = 8;
            const filledMini =
              totalObj === 0 ? 0 : Math.round((doneObj / totalObj) * miniSegments);
            const title = locale === "vi" && quest.titleVi ? quest.titleVi : quest.title;
            const summary =
              locale === "vi" && quest.summaryVi ? quest.summaryVi : quest.summary;
            const badge =
              locale === "vi" && quest.badgeRewardVi
                ? quest.badgeRewardVi
                : quest.badgeReward;

            return (
              <article
                key={quest.id}
                data-slot="quest-card"
                data-quest-id={quest.id}
                data-claimed={quest.claimed ? "true" : "false"}
                className={cn(
                  "nb-surface min-w-0 overflow-hidden",
                  quest.claimed
                    ? "bg-[var(--nb-bg)] opacity-85"
                    : "bg-[var(--nb-surface-alt)]",
                )}
              >
                {/* Card Header */}
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => toggleExpand(quest.id)}
                  className="flex w-full min-w-0 items-start justify-between gap-2 p-2.5 text-left sm:p-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "nb-font-mono inline-flex items-center gap-1 border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold uppercase",
                          quest.category === "main"
                            ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                            : "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
                        )}
                      >
                        <QuestBadgeIcon category={quest.category} />
                        {t.categories[quest.category]}
                      </span>
                      <span
                        className={cn(
                          "nb-font-mono border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold",
                          quest.priority === "high"
                            ? "bg-[var(--nb-danger)]/20 text-[var(--nb-fg)]"
                            : "bg-[var(--nb-bg)] text-[var(--nb-muted)]",
                        )}
                      >
                        {t.priorities[quest.priority]}
                      </span>
                      {quest.claimed && (
                        <span className="nb-font-mono border border-[var(--nb-success)] bg-[var(--nb-success)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-success)]">
                          {t.claimed}
                        </span>
                      )}
                    </div>

                    <h4 className="nb-font-display text-sm font-bold leading-snug sm:text-base">
                      {title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <div className="grid w-24 grid-cols-8 gap-[2px]" aria-hidden="true">
                        {Array.from({ length: miniSegments }).map((_, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              "h-2 border border-[var(--nb-border)]",
                              idx < filledMini
                                ? ready
                                  ? "bg-[var(--nb-success)]"
                                  : "bg-[var(--nb-accent)]"
                                : "bg-[var(--nb-bg)]",
                            )}
                          />
                        ))}
                      </div>
                      <span className="nb-font-mono text-[10px] font-bold tabular-nums text-[var(--nb-muted)]">
                        {doneObj}/{totalObj}
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="nb-font-mono shrink-0 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-xs font-bold"
                  >
                    {expanded ? "▼" : "▶"}
                  </span>
                </button>

                {/* Expandable Body */}
                {expanded && (
                  <div className="space-y-2.5 border-t border-[var(--nb-border)]/50 bg-[var(--nb-bg)] p-2.5 sm:p-3">
                    <p className="nb-font-mono text-[11px] leading-relaxed text-[var(--nb-muted)]">
                      {summary}
                    </p>

                    <div>
                      <div className="nb-font-mono mb-1.5 text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                        {t.objectivesLabel}
                      </div>
                      <ul className="flex flex-col gap-1.5">
                        {quest.objectives.map((obj) => {
                          const objLabel =
                            locale === "vi" && obj.labelVi ? obj.labelVi : obj.label;
                          return (
                            <li key={obj.id} className="flex min-w-0 items-center gap-2">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={obj.done}
                                disabled={quest.claimed}
                                aria-label={objLabel}
                                onClick={() => handleToggleObjective(quest.id, obj.id)}
                                className={cn(
                                  "nb-interactive flex h-5 w-5 shrink-0 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] text-[11px] font-bold disabled:opacity-60",
                                  obj.done
                                    ? "bg-[var(--nb-success)] text-white"
                                    : "bg-[var(--nb-surface)] text-transparent",
                                )}
                              >
                                ✓
                              </button>
                              <span
                                className={cn(
                                  "nb-font-mono min-w-0 flex-1 text-xs leading-snug",
                                  obj.done && "line-through text-[var(--nb-muted)]",
                                )}
                              >
                                {objLabel}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Rewards & Claim Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nb-border)]/40 pt-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="nb-font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                          {t.rewardsLabel}:
                        </span>
                        <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[var(--nb-accent)]">
                          +{quest.xpReward} XP
                        </span>
                        {badge && (
                          <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[10px] font-bold">
                            {badge}
                          </span>
                        )}
                      </div>

                      {!quest.claimed && (
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => handleClaim(quest.id)}
                          className={cn(
                            "nb-interactive nb-font-mono shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-3 py-1 text-[11px] font-bold uppercase",
                            ready
                              ? "bg-[var(--nb-success)] text-white"
                              : "cursor-not-allowed bg-[var(--nb-surface-alt)] text-[var(--nb-muted)] opacity-60",
                          )}
                        >
                          {t.claim}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
