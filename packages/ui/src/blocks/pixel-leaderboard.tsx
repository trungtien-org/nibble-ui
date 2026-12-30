/**
 * @registry
 * name="pixel-leaderboard"
 * type="block"
 * title="Pixel Leaderboard"
 * description="Arcade and RPG leaderboard with pixel medals, rank deltas, season filters, and score meters."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* -------------------------------------------------------------------------- */
/* Public Types                                                               */
/* -------------------------------------------------------------------------- */

export type LeaderboardPeriod = "weekly" | "season" | "all-time";
export type LeaderboardLocale = "en" | "vi";

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  role: string;
  roleVi?: string;
  scores: Record<LeaderboardPeriod, number>;
  deltas: Record<LeaderboardPeriod, number>;
  isCurrentUser?: boolean;
}

export interface PixelLeaderboardProps {
  /** Leaderboard entries (defaults to `DEFAULT_LEADERBOARD_ENTRIES`). */
  entries?: readonly LeaderboardEntry[];
  /** Controlled active period. */
  period?: LeaderboardPeriod;
  /** Default period when uncontrolled. Defaults to `"weekly"`. */
  defaultPeriod?: LeaderboardPeriod;
  /** Called when the period tab changes. */
  onPeriodChange?: (period: LeaderboardPeriod) => void;
  /** Optional click callback when selecting a player row or podium card. */
  onSelectEntry?: (entry: LeaderboardEntry) => void;
  /** UI language (`en | vi`, default `en`). */
  locale?: LeaderboardLocale;
  /** Optional className for the root container. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Default Entries                                                            */
/* -------------------------------------------------------------------------- */

export const DEFAULT_LEADERBOARD_ENTRIES: readonly LeaderboardEntry[] = [
  {
    id: "ply-kira",
    name: "Kira Byte",
    initials: "KB",
    role: "Sprite Mage",
    roleVi: "Pháp Sư Sprite",
    scores: { weekly: 9420, season: 38200, "all-time": 148500 },
    deltas: { weekly: 2, season: 1, "all-time": 0 },
  },
  {
    id: "ply-sora",
    name: "Sora Minh",
    initials: "SM",
    role: "Shader Knight",
    roleVi: "Hiệp Sĩ Shader",
    scores: { weekly: 8890, season: 36950, "all-time": 142100 },
    deltas: { weekly: -1, season: 2, "all-time": 1 },
  },
  {
    id: "ply-ren",
    name: "Ren Takahashi",
    initials: "RT",
    role: "Chiptune Bard",
    roleVi: "Nhạc Sĩ 8-Bit",
    scores: { weekly: 8340, season: 34120, "all-time": 135800 },
    deltas: { weekly: 1, season: 0, "all-time": -1 },
  },
  {
    id: "ply-linh",
    name: "Linh Tran",
    initials: "LT",
    role: "Palette Ranger",
    roleVi: "Cung Thủ Màu",
    scores: { weekly: 7910, season: 32840, "all-time": 124600 },
    deltas: { weekly: 3, season: 4, "all-time": 2 },
    isCurrentUser: true,
  },
  {
    id: "ply-vex",
    name: "Vex Calder",
    initials: "VC",
    role: "Voxel Smith",
    roleVi: "Thợ Rèn Voxel",
    scores: { weekly: 7250, season: 29900, "all-time": 119300 },
    deltas: { weekly: -2, season: -1, "all-time": 0 },
  },
  {
    id: "ply-nora",
    name: "Nora Lin",
    initials: "NL",
    role: "Grid Tactician",
    roleVi: "Chiến Thuật Gia",
    scores: { weekly: 6810, season: 28100, "all-time": 112400 },
    deltas: { weekly: 0, season: -2, "all-time": 1 },
  },
];

/* -------------------------------------------------------------------------- */
/* Bilingual Copy                                                             */
/* -------------------------------------------------------------------------- */

const PERIODS: readonly LeaderboardPeriod[] = ["weekly", "season", "all-time"];

const COPY = {
  en: {
    title: "Leaderboard",
    subtitle: "Top arcade & RPG builders ranked by verified score.",
    periods: {
      weekly: "Weekly",
      season: "Season",
      "all-time": "All-Time",
    },
    searchPlaceholder: "Search player or class...",
    searchAria: "Search leaderboard players",
    youBadge: "YOU",
    pts: "PTS",
    empty: "No matching heroes found.",
    rankPrefix: "#",
  },
  vi: {
    title: "Bảng Xếp Hạng",
    subtitle: "Vinh danh những chiến binh pixel dẫn đầu bảng điểm.",
    periods: {
      weekly: "Tuần",
      season: "Mùa",
      "all-time": "Mọi thời đại",
    },
    searchPlaceholder: "Tìm người chơi hoặc hệ phái...",
    searchAria: "Tìm người chơi trên bảng xếp hạng",
    youBadge: "BẠN",
    pts: "ĐIỂM",
    empty: "Không tìm thấy người chơi phù hợp.",
    rankPrefix: "#",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Crisp SVG Pixel Trophy / Crown Medals                                      */
/* -------------------------------------------------------------------------- */

function PixelMedal({ rank }: { rank: 1 | 2 | 3 }) {
  const color =
    rank === 1 ? "#eab308" : rank === 2 ? "#94a3b8" : "#c2703a";
  return (
    <svg
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="h-5 w-5 shrink-0 nb-pixelated"
    >
      {rank === 1 ? (
        <>
          <rect x="1" y="3" width="2" height="5" fill={color} />
          <rect x="5" y="1" width="2" height="7" fill={color} />
          <rect x="9" y="3" width="2" height="5" fill={color} />
          <rect x="2" y="6" width="8" height="3" fill={color} />
          <rect x="1" y="9" width="10" height="2" fill="#92400e" />
          <rect x="5" y="4" width="2" height="2" fill="#fef08a" />
        </>
      ) : (
        <>
          <rect x="2" y="1" width="8" height="2" fill={color} />
          <rect x="1" y="2" width="1" height="4" fill={color} />
          <rect x="10" y="2" width="1" height="4" fill={color} />
          <rect x="2" y="3" width="8" height="4" fill={color} />
          <rect x="4" y="7" width="4" height="2" fill={color} />
          <rect x="3" y="9" width="6" height="2" fill="#475569" />
          <rect x="4" y="3" width="2" height="2" fill="#ffffff" opacity="0.65" />
        </>
      )}
    </svg>
  );
}

function formatDelta(delta: number): { text: string; tone: string } {
  if (delta > 0) return { text: `▲ +${delta}`, tone: "text-[var(--nb-success)]" };
  if (delta < 0) return { text: `▼ ${delta}`, tone: "text-[var(--nb-danger)]" };
  return { text: "—", tone: "text-[var(--nb-muted)]" };
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function PixelLeaderboard({
  entries = DEFAULT_LEADERBOARD_ENTRIES,
  period: controlledPeriod,
  defaultPeriod = "weekly",
  onPeriodChange,
  onSelectEntry,
  locale = "en",
  className,
}: PixelLeaderboardProps) {
  const t = COPY[locale];
  const { playSound } = usePixelSound();

  const [internalPeriod, setInternalPeriod] = React.useState<LeaderboardPeriod>(defaultPeriod);
  const [query, setQuery] = React.useState("");

  const activePeriod = controlledPeriod ?? internalPeriod;

  const ranked = React.useMemo(() => {
    return [...entries]
      .sort((a, b) => b.scores[activePeriod] - a.scores[activePeriod])
      .map((entry, idx) => ({
        entry,
        rank: idx + 1,
        score: entry.scores[activePeriod],
        delta: entry.deltas[activePeriod],
      }));
  }, [entries, activePeriod]);

  const maxScore = Math.max(1, ranked[0]?.score ?? 1);
  const podium = ranked.slice(0, 3);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ranked;
    return ranked.filter(({ entry }) => {
      const role = locale === "vi" && entry.roleVi ? entry.roleVi : entry.role;
      return (
        entry.name.toLowerCase().includes(q) ||
        role.toLowerCase().includes(q) ||
        entry.initials.toLowerCase().includes(q)
      );
    });
  }, [ranked, query, locale]);

  const handlePeriod = (next: LeaderboardPeriod) => {
    if (controlledPeriod === undefined) {
      setInternalPeriod(next);
    }
    onPeriodChange?.(next);
    playSound("blip");
  };

  return (
    <section
      data-slot="pixel-leaderboard"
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

        {/* Period Tabs */}
        <div
          role="tablist"
          aria-label="Leaderboard period"
          className="flex flex-wrap items-center gap-1"
        >
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={activePeriod === p}
              onClick={() => handlePeriod(p)}
              className={cn(
                "nb-interactive nb-font-mono border-[length:var(--nb-border-width)] border-solid border-[var(--nb-border)] px-2 py-1 text-[10px] font-bold uppercase sm:text-[11px]",
                activePeriod === p
                  ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              {t.periods[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      {podium.length > 0 && (
        <div
          data-slot="leaderboard-podium"
          className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {podium.map(({ entry, rank, score }) => {
            const role = locale === "vi" && entry.roleVi ? entry.roleVi : entry.role;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectEntry?.(entry);
                  playSound("click");
                }}
                className={cn(
                  "nb-interactive nb-surface flex min-w-0 items-center gap-2.5 p-2.5 text-left sm:flex-col sm:items-center sm:text-center",
                  rank === 1
                    ? "border-[var(--nb-warning)] bg-[var(--nb-surface-alt)]"
                    : "bg-[var(--nb-bg)]",
                  entry.isCurrentUser && "outline outline-2 outline-[var(--nb-accent)]",
                )}
              >
                <div className="flex shrink-0 items-center gap-1.5">
                  <PixelMedal rank={rank as 1 | 2 | 3} />
                  <span className="nb-font-mono text-xs font-bold tabular-nums">
                    {t.rankPrefix}
                    {rank}
                  </span>
                </div>
                <div className="min-w-0 flex-1 sm:w-full">
                  <div className="nb-font-display truncate text-sm font-bold leading-tight">
                    {entry.name}
                  </div>
                  <div className="nb-font-mono truncate text-[10px] text-[var(--nb-muted)]">
                    {role}
                  </div>
                </div>
                <div className="nb-font-mono shrink-0 text-xs font-bold tabular-nums text-[var(--nb-accent)]">
                  {score.toLocaleString("en-US")} {t.pts}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-2.5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchAria}
          className="nb-inset nb-font-mono w-full bg-[var(--nb-bg)] px-2.5 py-1.5 text-base sm:text-xs text-[var(--nb-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
        />
      </div>

      {/* Full Ranking List */}
      <ul className="flex flex-col gap-1.5">
        {filtered.length === 0 ? (
          <li className="nb-font-mono border border-dashed border-[var(--nb-border)]/60 bg-[var(--nb-bg)] px-3 py-4 text-center text-xs text-[var(--nb-muted)]">
            {t.empty}
          </li>
        ) : (
          filtered.map(({ entry, rank, score, delta }) => {
            const role = locale === "vi" && entry.roleVi ? entry.roleVi : entry.role;
            const d = formatDelta(delta);
            const pct = Math.max(4, Math.round((score / maxScore) * 100));

            return (
              <li key={entry.id}>
                <button
                  type="button"
                  data-slot="leaderboard-row"
                  data-current-user={entry.isCurrentUser ? "true" : "false"}
                  onClick={() => {
                    onSelectEntry?.(entry);
                    playSound("click");
                  }}
                  className={cn(
                    "nb-interactive nb-surface flex w-full min-w-0 items-center gap-2 p-2 text-left",
                    entry.isCurrentUser
                      ? "border-[var(--nb-accent)] bg-[var(--nb-accent)]/12"
                      : "bg-[var(--nb-bg)]",
                  )}
                >
                  {/* Rank Badge */}
                  <span
                    className={cn(
                      "nb-font-mono flex h-6 w-7 shrink-0 items-center justify-center border border-[var(--nb-border)] text-[11px] font-bold tabular-nums",
                      rank <= 3
                        ? "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                        : "bg-[var(--nb-surface)] text-[var(--nb-muted)]",
                    )}
                  >
                    {rank}
                  </span>

                  {/* Pixel Initials Avatar */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "nb-font-display flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--nb-border)] text-[10px] font-bold",
                      entry.isCurrentUser
                        ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                        : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                    )}
                  >
                    {entry.initials}
                  </span>

                  {/* Name, Role, Meter */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="nb-font-display truncate text-xs font-bold leading-none sm:text-sm">
                        {entry.name}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="nb-font-mono shrink-0 border border-[var(--nb-accent)] bg-[var(--nb-accent)] px-1 py-0.5 text-[9px] font-bold leading-none text-[var(--nb-accent-fg)]">
                          {t.youBadge}
                        </span>
                      )}
                      <span className="nb-font-mono hidden truncate text-[10px] text-[var(--nb-muted)] sm:inline">
                        {role}
                      </span>
                    </div>

                    <div
                      className="h-2 w-full overflow-hidden border border-[var(--nb-border)] bg-[var(--nb-surface)]"
                      aria-hidden="true"
                    >
                      <div
                        className={cn(
                          "h-full",
                          entry.isCurrentUser
                            ? "bg-[var(--nb-accent)]"
                            : "bg-[var(--nb-fg)]/75",
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Delta & Score */}
                  <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                    <span className="nb-font-mono text-xs font-bold leading-none tabular-nums">
                      {score.toLocaleString("en-US")}
                    </span>
                    <span
                      className={cn(
                        "nb-font-mono text-[10px] font-bold leading-none tabular-nums",
                        d.tone,
                      )}
                    >
                      {d.text}
                    </span>
                  </div>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
