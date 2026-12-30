/**
 * @registry
 * name="pixel-save-slots"
 * type="block"
 * title="Pixel Save Slots & Game Menu"
 * description="Retro RPG save/load slot manager with pixel thumbnails plus classic Main/Pause/Game Over menu overlay."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type SaveSlotScene = "meadow" | "castle" | "cosmos";
export type SaveSlotsLocale = "en" | "vi";

export interface PixelSaveSlot {
  id: string;
  slotIndex: number;
  empty: boolean;
  heroName?: string;
  level?: number;
  location?: string;
  locationVi?: string;
  playtime?: string;
  timestamp?: string;
  scene?: SaveSlotScene;
}

export interface PixelSaveSlotsProps {
  /** Controlled save slot list. */
  slots?: PixelSaveSlot[];
  /** Initial slots when uncontrolled (defaults to `DEFAULT_SAVE_SLOTS`). */
  defaultSlots?: readonly PixelSaveSlot[];
  /** Called when slots are created, overwritten, or deleted. */
  onSlotsChange?: (slots: PixelSaveSlot[]) => void;
  /** Called when the player loads a populated slot. */
  onLoad?: (slot: PixelSaveSlot) => void;
  /** Called when the player creates or overwrites a slot. */
  onSave?: (slot: PixelSaveSlot) => void;
  /** Called when the player deletes a slot. */
  onDelete?: (slot: PixelSaveSlot) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: SaveSlotsLocale;
  /** Optional className for the root container. */
  className?: string;
}

export type GameMenuMode = "main" | "pause" | "gameover";
export type GameMenuAction =
  | "start"
  | "continue"
  | "resume"
  | "restart"
  | "save"
  | "settings"
  | "quit";

export interface GameMenuOverlayProps {
  /** Active menu screen mode. */
  mode?: GameMenuMode;
  /** Game title displayed on main screen. */
  title?: string;
  /** Optional subtitle / tagline. */
  subtitle?: string;
  /** Optional numeric score displayed in pause/gameover summary. */
  score?: number;
  /** Optional high score displayed in summary. */
  highScore?: number;
  /** Optional current stage label (e.g., "WORLD 3-2"). */
  stage?: string;
  /** Called when the user activates a menu option. */
  onAction?: (action: GameMenuAction) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: SaveSlotsLocale;
  /** Optional className for the overlay container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Default Save Slots (3 populated + 1 empty)                                 */
/* -------------------------------------------------------------------------- */

export const DEFAULT_SAVE_SLOTS: readonly PixelSaveSlot[] = [
  {
    id: "slot-1",
    slotIndex: 1,
    empty: false,
    heroName: "ARIEL",
    level: 24,
    location: "Emerald Meadow",
    locationVi: "Đồng Cỏ Ngọc",
    playtime: "14:28",
    timestamp: "2026-12-26 21:14",
    scene: "meadow",
  },
  {
    id: "slot-2",
    slotIndex: 2,
    empty: false,
    heroName: "KAIRO",
    level: 41,
    location: "Obsidian Keep",
    locationVi: "Pháo Đài Hắc Diện",
    playtime: "32:05",
    timestamp: "2026-12-27 10:42",
    scene: "castle",
  },
  {
    id: "slot-3",
    slotIndex: 3,
    empty: false,
    heroName: "LYRA",
    level: 60,
    location: "Starlight Rift",
    locationVi: "Khe Nứt Ánh Sao",
    playtime: "58:51",
    timestamp: "2026-12-27 19:03",
    scene: "cosmos",
  },
  {
    id: "slot-4",
    slotIndex: 4,
    empty: true,
  },
];

/* -------------------------------------------------------------------------- */
/* Miniature Pixel Scene Thumbnails (48×32 viewBox)                           */
/* -------------------------------------------------------------------------- */

function PixelSceneThumb({
  scene,
  empty,
}: {
  scene?: SaveSlotScene;
  empty: boolean;
}) {
  if (empty) {
    return (
      <svg
        viewBox="0 0 48 32"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="h-14 w-[84px] shrink-0 border-[length:var(--nb-border-width)] border-dashed border-[var(--nb-border)]/70 bg-[var(--nb-bg)] nb-pixelated"
      >
        <rect x="16" y="8" width="16" height="16" fill="var(--nb-surface-alt)" />
        <rect x="23" y="12" width="2" height="8" fill="var(--nb-muted)" />
        <rect x="20" y="15" width="8" height="2" fill="var(--nb-muted)" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 48 32"
      shapeRendering="crispEdges"
      aria-hidden="true"
      data-scene={scene}
      className="h-14 w-[84px] shrink-0 border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] nb-pixelated"
    >
      {scene === "meadow" && (
        <>
          <rect x="0" y="0" width="48" height="32" fill="#7dd3fc" />
          <rect x="34" y="4" width="6" height="6" fill="#fef08a" />
          <rect x="6" y="5" width="10" height="3" fill="#ffffff" />
          <rect x="8" y="4" width="6" height="2" fill="#ffffff" />
          <rect x="0" y="18" width="48" height="14" fill="#22c55e" />
          <rect x="0" y="23" width="48" height="9" fill="#15803d" />
          <rect x="8" y="13" width="2" height="6" fill="#78350f" />
          <rect x="5" y="9" width="8" height="5" fill="#166534" />
          <rect x="20" y="20" width="2" height="2" fill="#facc15" />
          <rect x="28" y="22" width="2" height="2" fill="#f472b6" />
        </>
      )}
      {scene === "castle" && (
        <>
          <rect x="0" y="0" width="48" height="32" fill="#312e81" />
          <rect x="6" y="4" width="5" height="5" fill="#e0e7ff" />
          <rect x="38" y="5" width="1" height="1" fill="#ffffff" />
          <rect x="28" y="3" width="1" height="1" fill="#ffffff" />
          <rect x="0" y="22" width="48" height="10" fill="#1e293b" />
          <rect x="14" y="10" width="20" height="14" fill="#475569" />
          <rect x="12" y="7" width="4" height="17" fill="#64748b" />
          <rect x="32" y="7" width="4" height="17" fill="#64748b" />
          <rect x="12" y="5" width="2" height="2" fill="#64748b" />
          <rect x="34" y="5" width="2" height="2" fill="#64748b" />
          <rect x="22" y="18" width="4" height="6" fill="#0f172a" />
          <rect x="18" y="13" width="2" height="3" fill="#fbbf24" />
          <rect x="28" y="13" width="2" height="3" fill="#fbbf24" />
        </>
      )}
      {scene === "cosmos" && (
        <>
          <rect x="0" y="0" width="48" height="32" fill="#0f172a" />
          <rect x="4" y="4" width="2" height="2" fill="#fef08a" />
          <rect x="14" y="8" width="1" height="1" fill="#e2e8f0" />
          <rect x="38" y="5" width="2" height="2" fill="#38bdf8" />
          <rect x="28" y="20" width="1" height="1" fill="#f472b6" />
          <rect x="19" y="10" width="10" height="10" fill="#7c3aed" />
          <rect x="21" y="12" width="6" height="6" fill="#a78bfa" />
          <rect x="12" y="14" width="24" height="2" fill="#38bdf8" opacity="0.85" />
          <rect x="0" y="26" width="48" height="6" fill="#1e1b4b" />
        </>
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Bilingual Copy                                                             */
/* -------------------------------------------------------------------------- */

const SLOTS_COPY = {
  en: {
    title: "Save Slots",
    subtitle: "Manage RPG memory card data across 4 classic slots.",
    slotPrefix: "SLOT",
    emptyTitle: "Empty Slot",
    emptyHint: "No adventure recorded yet.",
    levelPrefix: "LV.",
    timeLabel: "TIME",
    load: "Load",
    overwrite: "Overwrite",
    newSave: "New Save",
    delete: "Delete",
    confirmDelete: "Confirm",
    cancel: "Cancel",
    loadedToast: (idx: number) => `Loaded SLOT 0${idx}.`,
    savedToast: (idx: number) => `Saved data to SLOT 0${idx}.`,
    deletedToast: (idx: number) => `Deleted SLOT 0${idx}.`,
  },
  vi: {
    title: "Ô Lưu Trò Chơi",
    subtitle: "Quản lý dữ liệu thẻ nhớ RPG trên 4 ô lưu cổ điển.",
    slotPrefix: "Ô LƯU",
    emptyTitle: "Ô Trống",
    emptyHint: "Chưa có dữ liệu hành trình.",
    levelPrefix: "LV.",
    timeLabel: "GIỜ",
    load: "Tải",
    overwrite: "Ghi đè",
    newSave: "Lưu mới",
    delete: "Xóa",
    confirmDelete: "Xác nhận",
    cancel: "Hủy",
    loadedToast: (idx: number) => `Đã tải Ô LƯU 0${idx}.`,
    savedToast: (idx: number) => `Đã lưu dữ liệu vào Ô LƯU 0${idx}.`,
    deletedToast: (idx: number) => `Đã xóa Ô LƯU 0${idx}.`,
  },
} as const;

const SCENES: readonly SaveSlotScene[] = ["meadow", "castle", "cosmos"];

function formatSlotNumber(num: number): string {
  return String(num).padStart(2, "0");
}

/* -------------------------------------------------------------------------- */
/* PixelSaveSlots                                                             */
/* -------------------------------------------------------------------------- */

export function PixelSaveSlots({
  slots: controlledSlots,
  defaultSlots = DEFAULT_SAVE_SLOTS,
  onSlotsChange,
  onLoad,
  onSave,
  onDelete,
  locale = "en",
  className,
}: PixelSaveSlotsProps) {
  const t = SLOTS_COPY[locale];
  const { playSound } = usePixelSound();

  const [internalSlots, setInternalSlots] = React.useState<PixelSaveSlot[]>(() =>
    defaultSlots.map((s) => ({ ...s })),
  );
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState("");

  const slots = controlledSlots ?? internalSlots;

  const commitSlots = (next: PixelSaveSlot[]) => {
    if (controlledSlots === undefined) {
      setInternalSlots(next);
    }
    onSlotsChange?.(next);
  };

  const handleLoad = (slot: PixelSaveSlot) => {
    if (slot.empty) return;
    setConfirmDeleteId(null);
    onLoad?.(slot);
    setStatusMessage(t.loadedToast(slot.slotIndex));
    playSound("confirm");
  };

  const handleSave = (slot: PixelSaveSlot) => {
    setConfirmDeleteId(null);
    const nowLabel = new Date().toISOString().slice(0, 16).replace("T", " ");
    const saved: PixelSaveSlot = {
      id: slot.id,
      slotIndex: slot.slotIndex,
      empty: false,
      heroName: slot.heroName ?? `HERO-${slot.slotIndex}`,
      level: slot.empty ? 1 : (slot.level ?? 1) + 1,
      location: slot.location ?? "Starter Village",
      locationVi: slot.locationVi ?? "Làng Khởi Đầu",
      playtime: slot.empty ? "00:01" : slot.playtime ?? "01:00",
      timestamp: nowLabel,
      scene: slot.scene ?? SCENES[(slot.slotIndex - 1) % SCENES.length],
    };
    const next = slots.map((s) => (s.id === slot.id ? saved : s));
    commitSlots(next);
    onSave?.(saved);
    setStatusMessage(t.savedToast(slot.slotIndex));
    playSound("equip");
  };

  const handleDeleteConfirm = (slot: PixelSaveSlot) => {
    const cleared: PixelSaveSlot = {
      id: slot.id,
      slotIndex: slot.slotIndex,
      empty: true,
    };
    const next = slots.map((s) => (s.id === slot.id ? cleared : s));
    commitSlots(next);
    setConfirmDeleteId(null);
    onDelete?.(slot);
    setStatusMessage(t.deletedToast(slot.slotIndex));
    playSound("error");
  };

  return (
    <section
      data-slot="pixel-save-slots"
      className={cn(
        "nb-frame w-full min-w-0 max-w-full overflow-hidden bg-[var(--nb-surface)] p-3 text-[var(--nb-fg)] sm:p-4",
        className,
      )}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] pb-3">
        <div className="min-w-0">
          <h3 className="nb-font-display text-base font-bold leading-snug tracking-wide sm:text-lg">
            {t.title}
          </h3>
          <p className="nb-font-mono mt-0.5 text-[11px] leading-snug text-[var(--nb-muted)]">
            {t.subtitle}
          </p>
        </div>
        <span className="nb-font-mono shrink-0 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2 py-0.5 text-[10px] font-bold tabular-nums">
          {slots.filter((s) => !s.empty).length}/{slots.length}
        </span>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="nb-font-mono mb-3 border border-[var(--nb-accent)] bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)]"
        >
          {statusMessage}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {slots.map((slot) => {
          const isConfirming = confirmDeleteId === slot.id;
          const loc =
            locale === "vi" && slot.locationVi ? slot.locationVi : slot.location;

          return (
            <div
              key={slot.id}
              data-slot="save-slot-card"
              data-empty={slot.empty ? "true" : "false"}
              className={cn(
                "nb-surface flex flex-col gap-2.5 p-2.5 sm:flex-row sm:items-center sm:justify-between",
                slot.empty
                  ? "bg-[var(--nb-bg)]"
                  : "bg-[var(--nb-surface-alt)]",
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <PixelSceneThumb scene={slot.scene} empty={slot.empty} />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="nb-font-mono border border-[var(--nb-border)] bg-[var(--nb-surface)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                      {t.slotPrefix} {formatSlotNumber(slot.slotIndex)}
                    </span>
                    {!slot.empty && (
                      <span className="nb-font-mono text-[10px] font-bold tabular-nums text-[var(--nb-accent)]">
                        {t.levelPrefix} {slot.level}
                      </span>
                    )}
                  </div>

                  {slot.empty ? (
                    <>
                      <div className="nb-font-display text-sm font-bold text-[var(--nb-muted)]">
                        {t.emptyTitle}
                      </div>
                      <div className="nb-font-mono text-[10px] text-[var(--nb-muted)]">
                        {t.emptyHint}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="nb-font-display truncate text-sm font-bold leading-snug">
                        {slot.heroName} — {loc}
                      </div>
                      <div className="nb-font-mono flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] tabular-nums text-[var(--nb-muted)]">
                        <span>
                          {t.timeLabel}: {slot.playtime}
                        </span>
                        <span>{slot.timestamp}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                {slot.empty ? (
                  <button
                    type="button"
                    onClick={() => handleSave(slot)}
                    className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-3 py-1 text-[11px] font-bold uppercase text-[var(--nb-accent-fg)]"
                  >
                    {t.newSave}
                  </button>
                ) : isConfirming ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(slot)}
                      className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-danger)] px-2.5 py-1 text-[11px] font-bold uppercase text-white"
                    >
                      {t.confirmDelete}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        playSound("blip");
                      }}
                      className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-[11px] font-bold uppercase"
                    >
                      {t.cancel}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleLoad(slot)}
                      className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-accent)] px-2.5 py-1 text-[11px] font-bold uppercase text-[var(--nb-accent-fg)]"
                    >
                      {t.load}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave(slot)}
                      className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 text-[11px] font-bold uppercase"
                    >
                      {t.overwrite}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(slot.id);
                        playSound("blip");
                      }}
                      className="nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] bg-[var(--nb-bg)] px-2.5 py-1 text-[11px] font-bold uppercase text-[var(--nb-danger)]"
                    >
                      {t.delete}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* GameMenuOverlay                                                            */
/* -------------------------------------------------------------------------- */

const MENU_ITEMS: Record<
  GameMenuMode,
  readonly { action: GameMenuAction; en: string; vi: string }[]
> = {
  main: [
    { action: "start", en: "Press Start", vi: "Bắt đầu chơi" },
    { action: "continue", en: "Continue", vi: "Tiếp tục" },
    { action: "settings", en: "Options", vi: "Tùy chọn" },
  ],
  pause: [
    { action: "resume", en: "Resume", vi: "Chơi tiếp" },
    { action: "save", en: "Save Game", vi: "Lưu game" },
    { action: "restart", en: "Restart", vi: "Chơi lại" },
    { action: "quit", en: "Title Screen", vi: "Màn hình chính" },
  ],
  gameover: [
    { action: "restart", en: "Continue?", vi: "Chơi tiếp?" },
    { action: "quit", en: "Quit to Title", vi: "Về màn hình chính" },
  ],
};

const MENU_HEADERS: Record<GameMenuMode, { en: string; vi: string; subEn: string; subVi: string }> = {
  main: {
    en: "STARLIGHT CHRONICLES",
    vi: "BIÊN NIÊN ÁNH SAO",
    subEn: "PRESS START",
    subVi: "NHẤN BẮT ĐẦU",
  },
  pause: {
    en: "PAUSED",
    vi: "TẠM DỪNG",
    subEn: "Take a breath, adventurer.",
    subVi: "Nghỉ tay một nhịp nhé.",
  },
  gameover: {
    en: "GAME OVER",
    vi: "KẾT THÚC",
    subEn: "GAME OVER — CONTINUE?",
    subVi: "HẾT LƯỢT — THỬ LẠI?",
  },
};

export function GameMenuOverlay({
  mode = "main",
  title,
  subtitle,
  score = 12450,
  highScore = 24800,
  stage = "WORLD 2-4",
  onAction,
  locale = "en",
  className,
}: GameMenuOverlayProps) {
  const { playSound } = usePixelSound();
  const options = MENU_ITEMS[mode];
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [mode]);

  const triggerAction = (action: GameMenuAction) => {
    playSound(action === "quit" ? "close" : "confirm");
    onAction?.(action);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
      playSound("hover");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      playSound("hover");
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const current = options[activeIndex];
      if (current) triggerAction(current.action);
    } else if (e.key === "Escape" && mode === "pause") {
      e.preventDefault();
      triggerAction("resume");
    }
  };

  const headerMeta = MENU_HEADERS[mode];
  const heading = title ?? (locale === "vi" ? headerMeta.vi : headerMeta.en);
  const sub = subtitle ?? (locale === "vi" ? headerMeta.subVi : headerMeta.subEn);

  return (
    <div
      role="menu"
      tabIndex={0}
      aria-label={heading}
      data-slot="game-menu-overlay"
      data-mode={mode}
      onKeyDown={handleKeyDown}
      className={cn(
        "nb-frame flex w-full min-w-0 max-w-md flex-col items-center justify-center gap-4 bg-[var(--nb-screen-bg)] p-5 text-center text-[var(--nb-screen-fg)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)] sm:p-6",
        className,
      )}
    >
      {/* Mode Title */}
      <div className="space-y-1">
        <h3
          className={cn(
            "nb-font-display text-xl font-bold tracking-widest sm:text-2xl",
            mode === "gameover"
              ? "text-[var(--nb-screen-red)]"
              : mode === "pause"
                ? "text-[var(--nb-screen-amber)]"
                : "text-[var(--nb-screen-fg)]",
          )}
        >
          {heading}
        </h3>
        <p className="nb-font-mono text-[11px] uppercase tracking-wider text-[var(--nb-screen-fg)]">
          {sub}
        </p>
      </div>

      {/* Stage & Score Summary */}
      <div className="grid w-full grid-cols-3 gap-2 border-y border-[var(--nb-screen-border)] py-2.5 nb-font-mono text-[10px] tabular-nums">
        <div>
          <div className="text-[var(--nb-screen-muted)]">{locale === "vi" ? "MÀN" : "STAGE"}</div>
          <div className="font-bold text-[var(--nb-screen-fg)]">{stage}</div>
        </div>
        <div>
          <div className="text-[var(--nb-screen-muted)]">{locale === "vi" ? "ĐIỂM" : "SCORE"}</div>
          <div className="font-bold text-[var(--nb-screen-amber)]">{score.toLocaleString("en-US")}</div>
        </div>
        <div>
          <div className="text-[var(--nb-screen-muted)]">{locale === "vi" ? "KỶ LỤC" : "BEST"}</div>
          <div className="font-bold text-[var(--nb-screen-cyan)]">{highScore.toLocaleString("en-US")}</div>
        </div>
      </div>

      {/* Menu Options */}
      <div className="flex w-full max-w-[240px] flex-col gap-1.5">
        {options.map((opt, idx) => {
          const isSelected = idx === activeIndex;
          const label = locale === "vi" ? opt.vi : opt.en;
          return (
            <button
              key={opt.action}
              type="button"
              role="menuitem"
              data-selected={isSelected ? "true" : "false"}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => triggerAction(opt.action)}
              className={cn(
                "nb-font-mono flex w-full items-center justify-between border-2 px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
                isSelected
                  ? "border-[var(--nb-screen-amber)] bg-[var(--nb-screen-amber)]/15 text-[var(--nb-screen-amber)]"
                  : "border-[var(--nb-screen-border)] bg-[var(--nb-screen-elevated)] text-[var(--nb-screen-fg)]",
              )}
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block w-3 text-left",
                    isSelected ? "opacity-100 animate-pulse" : "opacity-0",
                  )}
                >
                  ▶
                </span>
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Keyboard Hint */}
      <div className="nb-font-mono text-[10px] text-[var(--nb-screen-muted)]">
        {locale === "vi"
          ? "↑/↓ Chọn · Enter Xác nhận"
          : "↑/↓ Select · Enter Confirm"}
      </div>
    </div>
  );
}
