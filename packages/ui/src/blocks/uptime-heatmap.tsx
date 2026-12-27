/**
 * @registry
 * name="uptime-heatmap"
 * type="block"
 * title="Uptime Bar & Pixel Heatmap"
 * description="Service status uptime bar (30-60 days) with day detail inspector and GitHub-style pixel contribution heatmap with 5 theme-aware intensity levels."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ActivityIcon,
  CheckCircleIcon,
  ClockIcon,
  WarningIcon,
  XCircleIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* UptimeBar                                                                  */
/* ========================================================================== */

export type UptimeStatus = "operational" | "degraded" | "outage" | "maintenance";

export interface UptimeDay {
  date: string;
  status: UptimeStatus;
  latencyMs?: number;
  note?: string;
}

export interface UptimeBarLabels {
  operational?: string;
  degraded?: string;
  outage?: string;
  maintenance?: string;
  latency?: string;
  uptime?: string;
  selectHint?: string;
}

export interface UptimeBarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  serviceName: string;
  days: UptimeDay[];
  uptimePercent?: number;
  status?: UptimeStatus;
  description?: string;
  selectedDate?: string | null;
  onSelectDay?: (day: UptimeDay) => void;
  labels?: UptimeBarLabels;
}

const DEFAULT_UPTIME_LABELS: Required<UptimeBarLabels> = {
  operational: "Operational",
  degraded: "Degraded",
  outage: "Outage",
  maintenance: "Maintenance",
  latency: "Latency",
  uptime: "uptime",
  selectHint: "Hover or click a day bar to inspect details",
};

const UPTIME_STATUS_COLOR: Record<UptimeStatus, string> = {
  operational: "var(--nb-success)",
  degraded: "var(--nb-warning)",
  outage: "var(--nb-danger)",
  maintenance: "var(--nb-info)",
};

function getUptimeBarStyle(status: UptimeStatus): React.CSSProperties {
  const base = UPTIME_STATUS_COLOR[status];
  if (status === "degraded") {
    return {
      backgroundColor: base,
      backgroundImage:
        "repeating-linear-gradient(45deg, transparent 0px, transparent 3px, rgba(0,0,0,0.22) 3px, rgba(0,0,0,0.22) 5px)",
    };
  }
  if (status === "outage") {
    return {
      backgroundColor: base,
      backgroundImage:
        "repeating-linear-gradient(-45deg, transparent 0px, transparent 2px, rgba(0,0,0,0.28) 2px, rgba(0,0,0,0.28) 4px)",
    };
  }
  if (status === "maintenance") {
    return {
      backgroundColor: base,
      backgroundImage:
        "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(255,255,255,0.28) 3px, rgba(255,255,255,0.28) 5px)",
    };
  }
  return { backgroundColor: base };
}

function StatusIcon({ status, size = 14 }: { status: UptimeStatus; size?: number }) {
  switch (status) {
    case "degraded":
      return <WarningIcon size={size} className="shrink-0" />;
    case "outage":
      return <XCircleIcon size={size} className="shrink-0" />;
    case "maintenance":
      return <ClockIcon size={size} className="shrink-0" />;
    case "operational":
    default:
      return <CheckCircleIcon size={size} className="shrink-0" />;
  }
}

function computeUptimePercent(days: UptimeDay[]): number {
  if (days.length === 0) return 100;
  let score = 0;
  for (const day of days) {
    if (day.status === "operational" || day.status === "maintenance") {
      score += 1;
    } else if (day.status === "degraded") {
      score += 0.5;
    }
  }
  return Number(((score / days.length) * 100).toFixed(2));
}

export function UptimeBar({
  serviceName,
  days,
  uptimePercent,
  status,
  description,
  selectedDate: controlledSelectedDate,
  onSelectDay,
  labels,
  className,
  ...rest
}: UptimeBarProps) {
  const { playSound } = usePixelSound();
  const mergedLabels = { ...DEFAULT_UPTIME_LABELS, ...labels };

  const [hoveredDate, setHoveredDate] = React.useState<string | null>(null);
  const [internalSelectedDate, setInternalSelectedDate] = React.useState<string | null>(
    null,
  );

  const selectedDate =
    controlledSelectedDate !== undefined ? controlledSelectedDate : internalSelectedDate;

  const activeDate = hoveredDate ?? selectedDate;
  const activeDay = React.useMemo(
    () => (activeDate ? days.find((d) => d.date === activeDate) ?? null : null),
    [activeDate, days],
  );

  const resolvedPercent =
    uptimePercent !== undefined ? uptimePercent : computeUptimePercent(days);
  const resolvedStatus: UptimeStatus =
    status ?? (days.length > 0 ? days[days.length - 1].status : "operational");

  const startDate = days.length > 0 ? days[0].date : "";
  const endDate = days.length > 0 ? days[days.length - 1].date : "";

  const handleSelect = (day: UptimeDay) => {
    playSound("blip");
    if (controlledSelectedDate === undefined) {
      setInternalSelectedDate((prev) => (prev === day.date ? null : day.date));
    }
    onSelectDay?.(day);
  };

  return (
    <div
      data-slot="uptime-bar"
      className={cn("nb-frame p-3 sm:p-4 space-y-3 min-w-0", className)}
      {...rest}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            style={{ color: UPTIME_STATUS_COLOR[resolvedStatus] }}
            className="inline-flex shrink-0"
          >
            <StatusIcon status={resolvedStatus} size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-bold truncate nb-font-display">
              {serviceName}
            </h3>
            {description ? (
              <p className="m-0 text-[11px] text-[var(--nb-muted)] truncate">
                {description}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]"
            style={{ color: UPTIME_STATUS_COLOR[resolvedStatus] }}
          >
            {mergedLabels[resolvedStatus]}
          </span>
          <span className="text-xs font-bold tabular-nums text-[var(--nb-fg)]">
            {resolvedPercent.toFixed(resolvedPercent % 1 === 0 ? 0 : 2)}%{" "}
            <span className="font-normal text-[var(--nb-muted)]">
              {mergedLabels.uptime}
            </span>
          </span>
        </div>
      </div>

      {/* Bars */}
      <div className="overflow-x-auto pb-1">
        <div
          role="group"
          aria-label={`${serviceName} uptime history`}
          className="flex items-end gap-[2px] h-9 w-full min-w-[220px]"
        >
          {days.map((day) => {
            const isActive = activeDay?.date === day.date;
            const isSelected = selectedDate === day.date;
            const statusText = mergedLabels[day.status];
            const ariaLabel = [
              day.date,
              statusText,
              day.latencyMs !== undefined ? `${day.latencyMs}ms` : null,
              day.note ?? null,
            ]
              .filter(Boolean)
              .join(" - ");

            return (
              <button
                key={day.date}
                type="button"
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                data-status={day.status}
                data-date={day.date}
                onMouseEnter={() => setHoveredDate(day.date)}
                onMouseLeave={() => setHoveredDate(null)}
                onFocus={() => setHoveredDate(day.date)}
                onBlur={() => setHoveredDate(null)}
                onClick={() => handleSelect(day)}
                style={getUptimeBarStyle(day.status)}
                className={cn(
                  "flex-1 min-w-[4px] border border-[var(--nb-border)] p-0 m-0 cursor-pointer transition-transform duration-75 rounded-none",
                  day.status === "outage" ? "h-full" : day.status === "degraded" ? "h-[92%]" : "h-[86%]",
                  isActive && "h-full -translate-y-0.5 outline-2 outline-[var(--nb-fg)] outline-offset-1 z-10",
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Range Footer */}
      <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--nb-muted)] font-mono">
        <span>{startDate}</span>
        <span className="truncate">{days.length}d</span>
        <span>{endDate}</span>
      </div>

      {/* Inspector Card */}
      <div
        data-slot="uptime-day-detail"
        className="nb-inset px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2 min-h-[38px]"
      >
        {activeDay ? (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <span
                style={{ color: UPTIME_STATUS_COLOR[activeDay.status] }}
                className="inline-flex shrink-0"
              >
                <StatusIcon status={activeDay.status} size={14} />
              </span>
              <span className="font-bold font-mono shrink-0">{activeDay.date}</span>
              <span
                className="font-bold shrink-0"
                style={{ color: UPTIME_STATUS_COLOR[activeDay.status] }}
              >
                {mergedLabels[activeDay.status]}
              </span>
              {activeDay.note ? (
                <span className="text-[var(--nb-muted)] truncate">{activeDay.note}</span>
              ) : null}
            </div>
            {activeDay.latencyMs !== undefined ? (
              <span className="font-mono font-bold tabular-nums inline-flex items-center gap-1 shrink-0 text-[var(--nb-fg)]">
                <ActivityIcon size={12} />
                {mergedLabels.latency}: {activeDay.latencyMs}ms
              </span>
            ) : null}
          </>
        ) : (
          <span className="text-[var(--nb-muted)]">{mergedLabels.selectHint}</span>
        )}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* PixelHeatmap                                                               */
/* ========================================================================== */

export interface HeatmapDay {
  date: string;
  count: number;
  label?: string;
}

export interface PixelHeatmapLegendLabels {
  less?: string;
  more?: string;
  totalLabel?: string;
}

export interface PixelHeatmapProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  data: HeatmapDay[];
  title?: React.ReactNode;
  weeks?: number;
  maxLevel?: number;
  onSelectDay?: (day: HeatmapDay) => void;
  legendLabels?: PixelHeatmapLegendLabels;
  weekDayLabels?: string[];
}

function getHeatmapLevelColor(level: number, maxLevel: number): string {
  if (level <= 0) return "var(--nb-surface-alt)";
  if (level >= maxLevel) return "var(--nb-accent)";
  const ratio = level / maxLevel;
  const pct = Math.round(22 + ratio * 66);
  return `color-mix(in srgb, var(--nb-accent) ${pct}%, var(--nb-surface-alt))`;
}

function computeLevel(count: number, maxCount: number, maxLevel: number): number {
  if (count <= 0 || maxCount <= 0) return 0;
  return Math.min(maxLevel, Math.max(1, Math.ceil((count / maxCount) * maxLevel)));
}

function parseIsoDayOfWeek(dateStr: string): number {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt.getUTCDay(); // 0 = Sun ... 6 = Sat
}

export function PixelHeatmap({
  data,
  title,
  weeks,
  maxLevel = 4,
  onSelectDay,
  legendLabels,
  weekDayLabels = ["S", "M", "T", "W", "T", "F", "S"],
  className,
  ...rest
}: PixelHeatmapProps) {
  const { playSound } = usePixelSound();
  const safeMaxLevel = Math.max(1, maxLevel);
  const lessLabel = legendLabels?.less ?? "Less";
  const moreLabel = legendLabels?.more ?? "More";
  const totalLabel = legendLabels?.totalLabel ?? "total";

  const [hoveredDay, setHoveredDay] = React.useState<HeatmapDay | null>(null);
  const [selectedDay, setSelectedDay] = React.useState<HeatmapDay | null>(null);

  const visibleData = React.useMemo(() => {
    const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
    if (weeks && weeks > 0) {
      const limit = weeks * 7;
      return sorted.length > limit ? sorted.slice(sorted.length - limit) : sorted;
    }
    return sorted;
  }, [data, weeks]);

  const { columns, maxCount, totalCount } = React.useMemo(() => {
    let max = 0;
    let total = 0;
    for (const d of visibleData) {
      if (d.count > max) max = d.count;
      total += d.count;
    }

    const cols: Array<Array<HeatmapDay | null>> = [];
    if (visibleData.length === 0) {
      return { columns: cols, maxCount: 0, totalCount: 0 };
    }

    const firstDow = parseIsoDayOfWeek(visibleData[0].date);
    let currentCol: Array<HeatmapDay | null> = Array.from(
      { length: firstDow },
      () => null,
    );

    for (const day of visibleData) {
      if (currentCol.length === 7) {
        cols.push(currentCol);
        currentCol = [];
      }
      currentCol.push(day);
    }
    while (currentCol.length < 7) {
      currentCol.push(null);
    }
    cols.push(currentCol);

    return { columns: cols, maxCount: max, totalCount: total };
  }, [visibleData]);

  const activeDay = hoveredDay ?? selectedDay;
  const levelSteps = React.useMemo(
    () => Array.from({ length: safeMaxLevel + 1 }, (_, i) => i),
    [safeMaxLevel],
  );

  const handleCellClick = (day: HeatmapDay) => {
    playSound("blip");
    setSelectedDay((prev) => (prev?.date === day.date ? null : day));
    onSelectDay?.(day);
  };

  return (
    <div
      data-slot="pixel-heatmap"
      className={cn("nb-frame p-3 sm:p-4 space-y-3 min-w-0", className)}
      {...rest}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        {title ? (
          <h3 className="m-0 text-sm font-bold nb-font-display truncate">{title}</h3>
        ) : (
          <span />
        )}
        <span className="text-xs font-mono text-[var(--nb-muted)] tabular-nums shrink-0">
          <strong className="text-[var(--nb-fg)]">{totalCount.toLocaleString()}</strong>{" "}
          {totalLabel}
        </span>
      </div>

      {/* Scrollable Pixel Grid */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5 items-start min-w-max">
          {/* Day-of-week rail */}
          <div
            aria-hidden="true"
            className="grid grid-rows-7 gap-[3px] pr-1 text-[9px] font-mono text-[var(--nb-muted)] leading-none select-none"
          >
            {weekDayLabels.slice(0, 7).map((lbl, idx) => (
              <span
                key={`${lbl}-${idx}`}
                className="h-3.5 flex items-center justify-end"
              >
                {idx % 2 === 1 ? lbl : ""}
              </span>
            ))}
          </div>

          {/* Week columns */}
          <div
            role="grid"
            aria-label={typeof title === "string" ? title : "Activity heatmap"}
            className="flex gap-[3px]"
          >
            {columns.map((col, colIdx) => (
              <div key={`week-${colIdx}`} role="row" className="grid grid-rows-7 gap-[3px]">
                {col.map((cell, rowIdx) => {
                  if (!cell) {
                    return (
                      <div
                        key={`empty-${colIdx}-${rowIdx}`}
                        aria-hidden="true"
                        className="w-3.5 h-3.5"
                      />
                    );
                  }
                  const level = computeLevel(cell.count, maxCount, safeMaxLevel);
                  const isSelected = selectedDay?.date === cell.date;
                  const isActive = activeDay?.date === cell.date;
                  const ariaText = cell.label
                    ? `${cell.date}: ${cell.count} (${cell.label})`
                    : `${cell.date}: ${cell.count}`;

                  return (
                    <button
                      key={cell.date}
                      type="button"
                      role="gridcell"
                      aria-label={ariaText}
                      aria-pressed={isSelected}
                      data-date={cell.date}
                      data-level={level}
                      data-count={cell.count}
                      onMouseEnter={() => setHoveredDay(cell)}
                      onMouseLeave={() => setHoveredDay(null)}
                      onFocus={() => setHoveredDay(cell)}
                      onBlur={() => setHoveredDay(null)}
                      onClick={() => handleCellClick(cell)}
                      style={{
                        backgroundColor: getHeatmapLevelColor(level, safeMaxLevel),
                      }}
                      className={cn(
                        "w-3.5 h-3.5 p-0 m-0 border border-[var(--nb-border)] rounded-none cursor-pointer transition-transform duration-75",
                        isActive &&
                          "scale-110 outline-2 outline-[var(--nb-fg)] outline-offset-1 z-10 relative",
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Tooltip + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div
          data-slot="heatmap-tooltip"
          className="nb-inset px-2.5 py-1 min-h-[26px] flex items-center gap-2 font-mono min-w-0"
        >
          {activeDay ? (
            <>
              <span className="font-bold shrink-0">{activeDay.date}</span>
              <span className="text-[var(--nb-accent)] font-bold tabular-nums shrink-0">
                {activeDay.count}
              </span>
              {activeDay.label ? (
                <span className="text-[var(--nb-muted)] truncate">{activeDay.label}</span>
              ) : null}
            </>
          ) : (
            <span className="text-[var(--nb-muted)]">—</span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--nb-muted)] shrink-0">
          <span>{lessLabel}</span>
          {levelSteps.map((lvl) => (
            <span
              key={lvl}
              aria-hidden="true"
              data-legend-level={lvl}
              style={{
                backgroundColor: getHeatmapLevelColor(lvl, safeMaxLevel),
              }}
              className="inline-block w-3 h-3 border border-[var(--nb-border)]"
            />
          ))}
          <span>{moreLabel}</span>
        </div>
      </div>
    </div>
  );
}
