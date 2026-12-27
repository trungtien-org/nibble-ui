/**
 * @registry
 * name="calendar"
 * type="ui"
 * title="Calendar"
 * description="Interactive pixel calendar supporting single and range selection, event dots, EN/VI localization, and quick month picking."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type DateInput = Date | string | null;

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export interface CalendarProps {
  /** Selection mode: single date or date range. Defaults to "single". */
  mode?: "single" | "range";
  /** Controlled selected date (single mode). Accepts Date or ISO string. */
  value?: DateInput;
  /** Initial selected date for uncontrolled single mode. Accepts Date or ISO string. */
  defaultValue?: DateInput;
  /** Called when the selected date changes (single mode). */
  onChange?: (date: Date | null) => void;
  /** Controlled selected range (range mode). Accepts Date or ISO string endpoints. */
  rangeValue?: { from: DateInput; to: DateInput };
  /** Initial selected range for uncontrolled range mode. Accepts Date or ISO string endpoints. */
  defaultRangeValue?: { from: DateInput; to: DateInput };
  /** Called when the selected range changes (range mode). */
  onRangeChange?: (range: DateRange) => void;
  /** Controlled visible month. */
  month?: Date;
  /** Called when the visible month changes. */
  onMonthChange?: (month: Date) => void;
  /** Event dots keyed by "YYYY-MM-DD" with label or count value. */
  events?: Record<string, string | number>;
  /** Minimum selectable date (inclusive). Accepts Date or ISO string. */
  minDate?: Date | string;
  /** Maximum selectable date (inclusive). Accepts Date or ISO string. */
  maxDate?: Date | string;
  /** Predicate returning true for dates that should be disabled. */
  disabledDates?: (date: Date) => boolean;
  /** Display language for month names and weekdays. Defaults to "en". */
  locale?: "en" | "vi";
  /** First day of week: 0 = Sunday, 1 = Monday. Defaults to 1. */
  weekStartsOn?: 0 | 1;
  /** Extra classes applied to the calendar frame. */
  className?: string;
}

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTHS_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTHS_VI = [
  "Tháng 1",
  "Tháng 2",
  "Tháng 3",
  "Tháng 4",
  "Tháng 5",
  "Tháng 6",
  "Tháng 7",
  "Tháng 8",
  "Tháng 9",
  "Tháng 10",
  "Tháng 11",
  "Tháng 12",
] as const;

const MONTHS_SHORT_VI = [
  "Th1",
  "Th2",
  "Th3",
  "Th4",
  "Th5",
  "Th6",
  "Th7",
  "Th8",
  "Th9",
  "Th10",
  "Th11",
  "Th12",
] as const;

const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const WEEKDAYS_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

const ISO_DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Safely normalizes a Date, "YYYY-MM-DD" string (parsed in local timezone to avoid UTC shift),
 * or ISO timestamp string into a local midnight Date, or null if empty/invalid.
 */
export function normalizeDate(input: DateInput | undefined): Date | null {
  if (input === null || input === undefined) return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : stripTime(input);
  }
  const trimmed = input.trim();
  if (!trimmed) return null;
  const dateOnlyMatch = ISO_DATE_ONLY_RE.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const localDate = new Date(year, month - 1, day);
    if (
      localDate.getFullYear() !== year ||
      localDate.getMonth() !== month - 1 ||
      localDate.getDate() !== day
    ) {
      return null;
    }
    return localDate;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : stripTime(parsed);
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBeforeDay(a: Date, b: Date): boolean {
  return stripTime(a).getTime() < stripTime(b).getTime();
}

function isAfterDay(a: Date, b: Date): boolean {
  return stripTime(a).getTime() > stripTime(b).getTime();
}

function buildCalendarGrid(
  year: number,
  month: number,
  weekStartsOn: 0 | 1,
): Array<{ date: Date; outside: boolean }> {
  const firstOfMonth = new Date(year, month, 1);
  const firstWeekday = firstOfMonth.getDay();
  const leadingOffset = (firstWeekday - weekStartsOn + 7) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((leadingOffset + daysInMonth) / 7) * 7;

  const cells: Array<{ date: Date; outside: boolean }> = [];
  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - leadingOffset + 1;
    const cellDate = new Date(year, month, dayOffset);
    cells.push({
      date: cellDate,
      outside: cellDate.getMonth() !== month,
    });
  }
  return cells;
}

export function Calendar({
  mode = "single",
  value,
  defaultValue = null,
  onChange,
  rangeValue,
  defaultRangeValue = { from: null, to: null },
  onRangeChange,
  month,
  onMonthChange,
  events,
  minDate,
  maxDate,
  disabledDates,
  locale = "en",
  weekStartsOn = 1,
  className,
}: CalendarProps) {
  const { playSound } = usePixelSound();
  const today = React.useMemo(() => stripTime(new Date()), []);

  const [internalDate, setInternalDate] = React.useState<Date | null>(() =>
    normalizeDate(defaultValue),
  );
  const [internalRange, setInternalRange] = React.useState<DateRange>(() => ({
    from: normalizeDate(defaultRangeValue.from),
    to: normalizeDate(defaultRangeValue.to),
  }));

  const normalizedMinDate = React.useMemo(() => normalizeDate(minDate), [minDate]);
  const normalizedMaxDate = React.useMemo(() => normalizeDate(maxDate), [maxDate]);

  const selectedDate =
    value !== undefined ? normalizeDate(value) : internalDate;
  const selectedRange: DateRange =
    rangeValue !== undefined
      ? {
          from: normalizeDate(rangeValue.from),
          to: normalizeDate(rangeValue.to),
        }
      : internalRange;

  const [internalMonth, setInternalMonth] = React.useState<Date>(() => {
    const anchor =
      month ?? selectedDate ?? selectedRange.from ?? today;
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  });

  const visibleMonth = month
    ? new Date(month.getFullYear(), month.getMonth(), 1)
    : internalMonth;

  const [pickingMonth, setPickingMonth] = React.useState(false);

  const setMonth = (next: Date) => {
    const normalized = new Date(next.getFullYear(), next.getMonth(), 1);
    if (!month) {
      setInternalMonth(normalized);
    }
    onMonthChange?.(normalized);
  };

  const monthNames = locale === "vi" ? MONTHS_VI : MONTHS_EN;
  const monthShortNames = locale === "vi" ? MONTHS_SHORT_VI : MONTHS_SHORT_EN;
  const rawWeekdays = locale === "vi" ? WEEKDAYS_VI : WEEKDAYS_EN;
  const weekdays =
    weekStartsOn === 1
      ? [...rawWeekdays.slice(1), rawWeekdays[0]]
      : [...rawWeekdays];

  const year = visibleMonth.getFullYear();
  const monthIndex = visibleMonth.getMonth();
  const cells = React.useMemo(
    () => buildCalendarGrid(year, monthIndex, weekStartsOn),
    [year, monthIndex, weekStartsOn],
  );

  const isDisabled = (date: Date): boolean => {
    if (normalizedMinDate && isBeforeDay(date, normalizedMinDate)) return true;
    if (normalizedMaxDate && isAfterDay(date, normalizedMaxDate)) return true;
    if (disabledDates && disabledDates(date)) return true;
    return false;
  };

  const handleSelectDay = (date: Date) => {
    const clean = stripTime(date);
    if (isDisabled(clean)) return;
    playSound("click");

    if (mode === "single") {
      if (value === undefined) {
        setInternalDate(clean);
      }
      onChange?.(clean);
    } else {
      let nextRange: DateRange;
      if (!selectedRange.from || (selectedRange.from && selectedRange.to)) {
        nextRange = { from: clean, to: null };
      } else if (isBeforeDay(clean, selectedRange.from)) {
        nextRange = { from: clean, to: selectedRange.from };
      } else {
        nextRange = { from: selectedRange.from, to: clean };
      }
      if (rangeValue === undefined) {
        setInternalRange(nextRange);
      }
      onRangeChange?.(nextRange);
    }

    if (clean.getMonth() !== monthIndex || clean.getFullYear() !== year) {
      setMonth(new Date(clean.getFullYear(), clean.getMonth(), 1));
    }
  };

  const headerBtnClass = cn(
    "nb-surface nb-interactive inline-flex h-7 w-7 shrink-0 items-center justify-center",
    "hover:bg-[var(--nb-surface-alt)]",
  );

  return (
    <div
      data-slot="calendar"
      data-locale={locale}
      data-mode={mode}
      className={cn(
        "nb-frame inline-flex w-[280px] max-w-full flex-col gap-2.5 p-3",
        "bg-[var(--nb-surface)] text-[var(--nb-fg)] select-none",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-1.5">
        <button
          type="button"
          aria-label={locale === "vi" ? "Tháng trước" : "Previous month"}
          onClick={() => {
            playSound("blip");
            setMonth(new Date(year, monthIndex - 1, 1));
          }}
          className={headerBtnClass}
        >
          <ChevronLeftIcon size={12} />
        </button>

        <button
          type="button"
          data-slot="calendar-month-toggle"
          aria-expanded={pickingMonth}
          onClick={() => {
            playSound("toggle");
            setPickingMonth((v) => !v);
          }}
          className={cn(
            "nb-font-display nb-interactive flex-1 px-2 py-1 text-center text-sm font-bold tracking-wide",
            "border border-transparent hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]",
          )}
        >
          {monthNames[monthIndex]} {year}
        </button>

        <button
          type="button"
          aria-label={locale === "vi" ? "Tháng sau" : "Next month"}
          onClick={() => {
            playSound("blip");
            setMonth(new Date(year, monthIndex + 1, 1));
          }}
          className={headerBtnClass}
        >
          <ChevronRightIcon size={12} />
        </button>
      </div>

      {/* Quick Month & Year Picker */}
      {pickingMonth ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-1 px-1">
            <button
              type="button"
              aria-label={locale === "vi" ? "Năm trước" : "Previous year"}
              onClick={() => setMonth(new Date(year - 1, monthIndex, 1))}
              className={headerBtnClass}
            >
              <ChevronLeftIcon size={10} />
            </button>
            <span className="nb-font-mono text-xs font-bold tabular-nums">
              {year}
            </span>
            <button
              type="button"
              aria-label={locale === "vi" ? "Năm sau" : "Next year"}
              onClick={() => setMonth(new Date(year + 1, monthIndex, 1))}
              className={headerBtnClass}
            >
              <ChevronRightIcon size={10} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {monthShortNames.map((label, idx) => {
              const active = idx === monthIndex;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setMonth(new Date(year, idx, 1));
                    setPickingMonth(false);
                  }}
                  className={cn(
                    "nb-font-display nb-interactive h-8 border border-[var(--nb-border)] text-xs font-bold",
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:brightness-105",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Weekday Headers */}
          <div
            role="row"
            className="grid grid-cols-7 gap-1 border-b-2 border-[var(--nb-border)] pb-1.5"
          >
            {weekdays.map((dayLabel) => (
              <div
                key={dayLabel}
                role="columnheader"
                className="nb-font-display text-center text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]"
              >
                {dayLabel}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div
            role="grid"
            aria-label={`${monthNames[monthIndex]} ${year}`}
            className="grid grid-cols-7 gap-1"
          >
            {cells.map(({ date, outside }) => {
              const key = formatDateKey(date);
              const disabled = isDisabled(date);
              const isToday = isSameDay(date, today);
              const eventMeta = events?.[key];
              const hasEvent = eventMeta !== undefined;

              const isSingleSelected =
                mode === "single" && isSameDay(date, selectedDate);
              const isRangeStart =
                mode === "range" && isSameDay(date, selectedRange.from);
              const isRangeEnd =
                mode === "range" && isSameDay(date, selectedRange.to);
              const isInRange =
                mode === "range" &&
                selectedRange.from !== null &&
                selectedRange.to !== null &&
                isAfterDay(date, selectedRange.from) &&
                isBeforeDay(date, selectedRange.to);

              const isSelected = isSingleSelected || isRangeStart || isRangeEnd;
              const eventTitle =
                typeof eventMeta === "string"
                  ? eventMeta
                  : typeof eventMeta === "number"
                    ? `${eventMeta} ${locale === "vi" ? "sự kiện" : eventMeta === 1 ? "event" : "events"}`
                    : undefined;

              return (
                <button
                  key={key}
                  type="button"
                  data-date={key}
                  data-outside={outside ? "true" : undefined}
                  data-today={isToday ? "true" : undefined}
                  data-selected={isSelected ? "true" : undefined}
                  data-in-range={isInRange ? "true" : undefined}
                  data-has-event={hasEvent ? "true" : undefined}
                  disabled={disabled}
                  aria-current={isToday ? "date" : undefined}
                  aria-selected={isSelected || isInRange}
                  aria-label={eventTitle ? `${key} — ${eventTitle}` : key}
                  title={eventTitle}
                  onClick={() => handleSelectDay(date)}
                  className={cn(
                    "nb-font-mono relative flex h-8 w-full flex-col items-center justify-center text-xs tabular-nums transition-colors",
                    "border border-transparent",
                    outside && "text-[var(--nb-muted)] opacity-45",
                    !isSelected &&
                      !isInRange &&
                      !disabled &&
                      "hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]",
                    isToday &&
                      !isSelected &&
                      "border-[var(--nb-accent)] font-bold text-[var(--nb-accent)]",
                    isInRange &&
                      "bg-[var(--nb-accent)]/20 text-[var(--nb-fg)] border-[var(--nb-accent)]/30",
                    isSelected &&
                      "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]! font-bold border-[var(--nb-border)]",
                    disabled && "cursor-not-allowed opacity-35 line-through",
                  )}
                >
                  <span>{date.getDate()}</span>
                  {hasEvent && (
                    <span
                      aria-hidden="true"
                      data-slot="calendar-event-dot"
                      className={cn(
                        "absolute bottom-[2px] h-[4px] w-[4px]",
                        isSelected
                          ? "bg-[var(--nb-accent-fg)]"
                          : "bg-[var(--nb-accent)]",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
