/**
 * @registry
 * name="pixel-project-checklist"
 * type="block"
 * title="Pixel Project Checklist"
 * description="Track a pixel art or UI build from sketch and palette to animation, QA, and export."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type ChecklistStage = "sketch" | "palette" | "animate" | "export";
export type PixelChecklistLocale = "en" | "vi";

export interface PixelChecklistItem {
  id: string;
  stage: ChecklistStage;
  title: string;
  titleVi?: string;
  done: boolean;
}

export interface PixelProjectChecklistProps {
  /** Controlled checklist items. */
  items?: PixelChecklistItem[];
  /** Called whenever items are toggled, added, removed, or reset. */
  onItemsChange?: (items: PixelChecklistItem[]) => void;
  /** Initial items when uncontrolled (defaults to `DEFAULT_PIXEL_CHECKLIST`). */
  defaultItems?: PixelChecklistItem[];
  /** UI language (`en | vi`, default `en`). */
  locale?: PixelChecklistLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Default Checklist & Constants                                              */
/* -------------------------------------------------------------------------- */

const STAGES: readonly ChecklistStage[] = ["sketch", "palette", "animate", "export"];

export const DEFAULT_PIXEL_CHECKLIST: readonly PixelChecklistItem[] = [
  {
    id: "chk-silhouette",
    stage: "sketch",
    title: "Block out readable silhouette at 1× zoom",
    titleVi: "Phác thảo hình bóng rõ nét ở tỉ lệ 1×",
    done: true,
  },
  {
    id: "chk-grid-snap",
    stage: "sketch",
    title: "Snap proportions cleanly to 16/32px grid",
    titleVi: "Căn chỉnh tỉ lệ chuẩn trên lưới 16/32px",
    done: true,
  },
  {
    id: "chk-hue-ramp",
    stage: "palette",
    title: "Lock 5-color hue-shifted ramp (ink → accent)",
    titleVi: "Chốt dải 5 màu chuyển sắc (viền → điểm nhấn)",
    done: false,
  },
  {
    id: "chk-contrast",
    stage: "palette",
    title: "Check figure-ground contrast in Light & Dark",
    titleVi: "Kiểm tra độ tương phản ở chế độ Sáng & Tối",
    done: false,
  },
  {
    id: "chk-idle-loop",
    stage: "animate",
    title: "Author seamless 4-frame idle breathing loop",
    titleVi: "Vẽ chu kỳ thở 4 frame mượt mà khi đứng yên",
    done: false,
  },
  {
    id: "chk-reduced-motion",
    stage: "animate",
    title: "Verify prefers-reduced-motion static fallback",
    titleVi: "Kiểm tra trạng thái tĩnh cho prefers-reduced-motion",
    done: false,
  },
  {
    id: "chk-mobile-qa",
    stage: "export",
    title: "Audit crisp rendering at 360px & 1440px",
    titleVi: "Rà soát hiển thị sắc nét ở 360px & 1440px",
    done: false,
  },
  {
    id: "chk-export-pack",
    stage: "export",
    title: "Export PNG/SVG/GPL bundle with nearest-neighbor",
    titleVi: "Xuất gói PNG/SVG/GPL giữ nét nearest-neighbor",
    done: false,
  },
];

function cloneDefaultChecklist(): PixelChecklistItem[] {
  return DEFAULT_PIXEL_CHECKLIST.map((item) => ({ ...item }));
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy (EN / VI)                                                   */
/* -------------------------------------------------------------------------- */

const COPY = {
  en: {
    title: "Pixel Project Checklist",
    subtitle: "Track your pixel build from silhouette sketch to final export.",
    all: "All",
    doneSuffix: "DONE",
    reset: "Reset",
    addPlaceholder: "Add a checklist task...",
    addButton: "Add Task",
    removeAria: (name: string) => `Remove ${name}`,
    emptyStage: "No tasks in this stage yet.",
    completeBanner: "Quest Complete! 100% ready to ship.",
    stages: {
      sketch: "Sketch",
      palette: "Palette",
      animate: "Animate",
      export: "Export",
    },
  },
  vi: {
    title: "Danh Sách Kiểm Tra Dự Án",
    subtitle: "Theo dõi tiến độ pixel từ bản phác thảo đến bước xuất tệp cuối.",
    all: "Tất cả",
    doneSuffix: "HOÀN TẤT",
    reset: "Đặt lại",
    addPlaceholder: "Thêm đầu việc mới...",
    addButton: "Thêm việc",
    removeAria: (name: string) => `Xóa ${name}`,
    emptyStage: "Chưa có đầu việc nào ở giai đoạn này.",
    completeBanner: "Hoàn thành 100%! Sẵn sàng phát hành.",
    stages: {
      sketch: "Phác thảo",
      palette: "Bảng màu",
      animate: "Hoạt ảnh",
      export: "Xuất tệp",
    },
  },
} as const;

const STAGE_BADGE_STYLE: Record<ChecklistStage, string> = {
  sketch: "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
  palette: "bg-[var(--nb-warning)]/20 text-[var(--nb-fg)]",
  animate: "bg-[var(--nb-info)]/20 text-[var(--nb-fg)]",
  export: "bg-[var(--nb-success)]/20 text-[var(--nb-fg)]",
};

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelProjectChecklist({
  items: controlledItems,
  onItemsChange,
  defaultItems,
  locale = "en",
  className,
}: PixelProjectChecklistProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [internalItems, setInternalItems] = React.useState<PixelChecklistItem[]>(() =>
    defaultItems ? defaultItems.map((i) => ({ ...i })) : cloneDefaultChecklist(),
  );
  const [filter, setFilter] = React.useState<"all" | ChecklistStage>("all");
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftStage, setDraftStage] = React.useState<ChecklistStage>("sketch");

  const items = controlledItems ?? internalItems;
  const totalCount = items.length;
  const doneCount = items.filter((i) => i.done).length;
  const percent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
  const SEGMENT_COUNT = 16;
  const filledSegments =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * SEGMENT_COUNT);
  const isComplete = totalCount > 0 && doneCount === totalCount;

  const commitItems = (next: PixelChecklistItem[]) => {
    if (controlledItems === undefined) {
      setInternalItems(next);
    }
    onItemsChange?.(next);
  };

  const handleToggle = (id: string) => {
    const prevDone = doneCount;
    const next = items.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item,
    );
    const nextDone = next.filter((i) => i.done).length;
    commitItems(next);

    if (next.length > 0 && nextDone === next.length && prevDone < next.length) {
      playSound("levelup");
    } else {
      playSound("click");
    }
  };

  const handleRemove = (id: string) => {
    const next = items.filter((item) => item.id !== id);
    commitItems(next);
    playSound("blip");
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftTitle.trim();
    if (!cleaned) return;
    const newItem: PixelChecklistItem = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stage: draftStage,
      title: cleaned,
      titleVi: cleaned,
      done: false,
    };
    commitItems([...items, newItem]);
    setDraftTitle("");
    playSound("confirm");
  };

  const handleReset = () => {
    commitItems(
      defaultItems ? defaultItems.map((i) => ({ ...i })) : cloneDefaultChecklist(),
    );
    playSound("blip");
  };

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.stage === filter);

  return (
    <section
      data-slot="pixel-project-checklist"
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

        <button
          type="button"
          onClick={handleReset}
          className="nb-interactive nb-font-mono shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[11px] font-bold"
        >
          {t.reset}
        </button>
      </div>

      {/* Segmented Pixel XP Progress Bar */}
      <div className="nb-surface mb-3 bg-[var(--nb-bg)] p-2.5">
        <div className="nb-font-mono mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
          <span data-slot="checklist-progress-label">
            {doneCount} / {totalCount} {t.doneSuffix}
          </span>
          <span
            className={cn(
              isComplete ? "text-[var(--nb-success)]" : "text-[var(--nb-accent)]",
            )}
          >
            {percent}% XP
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="grid grid-cols-16 gap-1"
        >
          {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
            <span
              key={i}
              data-filled={i < filledSegments ? "true" : "false"}
              className={cn(
                "h-3 border border-[var(--nb-border)]",
                i < filledSegments
                  ? isComplete
                    ? "bg-[var(--nb-success)]"
                    : "bg-[var(--nb-accent)]"
                  : "bg-[var(--nb-surface-alt)]",
              )}
            />
          ))}
        </div>

        {isComplete && (
          <div
            role="status"
            className="nb-font-mono mt-2 border border-[var(--nb-success)] bg-[var(--nb-surface-alt)] px-2 py-1 text-center text-[11px] font-bold text-[var(--nb-success)]"
          >
            {t.completeBanner}
          </div>
        )}
      </div>

      {/* Stage Filter Tabs */}
      <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Checklist stage filter">
        <button
          type="button"
          onClick={() => {
            setFilter("all");
            playSound("blip");
          }}
          aria-pressed={filter === "all"}
          className={cn(
            "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
            filter === "all"
              ? "bg-[var(--nb-fg)] text-[var(--nb-surface)]"
              : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
          )}
        >
          {t.all} ({totalCount})
        </button>
        {STAGES.map((stage) => {
          const count = items.filter((i) => i.stage === stage).length;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => {
                setFilter(stage);
                playSound("blip");
              }}
              aria-pressed={filter === stage}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[11px] font-bold",
                filter === stage
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {t.stages[stage]} ({count})
            </button>
          );
        })}
      </div>

      {/* Checklist Items */}
      <ul className="mb-3 flex flex-col gap-1.5">
        {visibleItems.length === 0 ? (
          <li className="nb-font-mono border border-dashed border-[var(--nb-border)]/60 bg-[var(--nb-bg)] px-3 py-4 text-center text-[11px] text-[var(--nb-muted)]">
            {t.emptyStage}
          </li>
        ) : (
          visibleItems.map((item) => {
            const label =
              locale === "vi" && item.titleVi ? item.titleVi : item.title;
            return (
              <li
                key={item.id}
                className={cn(
                  "nb-surface flex min-w-0 items-center gap-2 p-2 transition-colors",
                  item.done
                    ? "bg-[var(--nb-bg)] opacity-80"
                    : "bg-[var(--nb-surface-alt)]",
                )}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  onClick={() => handleToggle(item.id)}
                  className={cn(
                    "nb-interactive flex h-5 w-5 shrink-0 items-center justify-center border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] text-[11px] font-bold",
                    item.done
                      ? "bg-[var(--nb-success)] text-white"
                      : "bg-[var(--nb-surface)] text-transparent",
                  )}
                  aria-label={label}
                >
                  ✓
                </button>

                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  className={cn(
                    "nb-font-mono min-w-0 flex-1 text-left text-xs leading-snug",
                    item.done && "line-through text-[var(--nb-muted)]",
                  )}
                >
                  {label}
                </button>

                <span
                  className={cn(
                    "nb-font-mono hidden shrink-0 border border-[var(--nb-border)] px-1.5 py-0.5 text-[10px] font-bold uppercase sm:inline-block",
                    STAGE_BADGE_STYLE[item.stage],
                  )}
                >
                  {t.stages[item.stage]}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label={t.removeAria(label)}
                  className="nb-interactive nb-font-mono shrink-0 border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--nb-muted)] hover:text-[var(--nb-danger)]"
                >
                  ×
                </button>
              </li>
            );
          })
        )}
      </ul>

      {/* Inline Add Task Form */}
      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-1.5 border-t border-[var(--nb-border)]/40 pt-2.5 sm:flex-row"
      >
        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder={t.addPlaceholder}
          aria-label={t.addPlaceholder}
          className="nb-inset nb-font-mono min-w-0 flex-1 bg-[var(--nb-bg)] px-2.5 py-1.5 text-base sm:text-xs text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
        />
        <div className="flex gap-1.5">
          <select
            value={draftStage}
            onChange={(e) => setDraftStage(e.target.value as ChecklistStage)}
            aria-label="Task stage"
            className="nb-inset nb-font-mono flex-1 bg-[var(--nb-surface-alt)] px-2 py-1.5 text-xs font-bold text-[var(--nb-fg)] sm:flex-none"
          >
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {t.stages[stage]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!draftTitle.trim()}
            className="nb-interactive nb-font-mono shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-1.5 text-xs font-bold uppercase text-[var(--nb-accent-fg)]"
          >
            {t.addButton}
          </button>
        </div>
      </form>
    </section>
  );
}
