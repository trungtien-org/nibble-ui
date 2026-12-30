/**
 * @registry
 * name="date-picker"
 * type="ui"
 * title="Date Picker"
 * description="Pixel date picker combining a recessed trigger, Base UI popover, and interactive Calendar with EN/VI formatting, Today shortcut, and clear control."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons,calendar"
 */

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { CalendarIcon, CloseIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { Calendar, normalizeDate, type DateInput, type DateRange } from "./calendar";

export interface DatePickerProps {
  /** Selection mode: single date or date range. Defaults to "single". */
  mode?: "single" | "range";
  /** Controlled selected date (single mode). Accepts Date or ISO string. */
  value?: DateInput;
  /** Initial selected date (uncontrolled single mode). Accepts Date or ISO string. */
  defaultValue?: DateInput;
  /** Called when the selected date changes (single mode). */
  onChange?: (date: Date | null) => void;
  /** Controlled selected range (range mode). Accepts Date or ISO string endpoints. */
  rangeValue?: { from: DateInput; to: DateInput };
  /** Initial selected range (uncontrolled range mode). Accepts Date or ISO string endpoints. */
  defaultRangeValue?: { from: DateInput; to: DateInput };
  /** Called when the selected range changes (range mode). */
  onRangeChange?: (range: DateRange) => void;
  /** Placeholder text when no date is selected. */
  placeholder?: string;
  /** Display & formatting locale. Defaults to "en". */
  locale?: "en" | "vi";
  /** Displays a clear button when a value is selected. Defaults to false. */
  clearable?: boolean;
  /** Highlights the trigger border with --nb-danger. */
  error?: boolean;
  /** Disables the picker trigger. */
  disabled?: boolean;
  /** Event markers forwarded to Calendar. */
  events?: Record<string, string | number>;
  /** Minimum selectable date. Accepts Date or ISO string. */
  minDate?: Date | string;
  /** Maximum selectable date. Accepts Date or ISO string. */
  maxDate?: Date | string;
  /** Predicate returning true for disabled dates. */
  disabledDates?: (date: Date) => boolean;
  /** First day of week: 0 = Sunday, 1 = Monday. Defaults to 1. */
  weekStartsOn?: 0 | 1;
  /** Optional trigger element id for pairing with FormField/label. */
  id?: string;
  /** Extra classes applied to the outer trigger wrapper. */
  className?: string;
}

function formatDisplayDate(date: Date, locale: "en" | "vi"): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return locale === "vi" ? `${d}/${m}/${y}` : `${y}-${m}-${d}`;
}

export function DatePicker({
  mode = "single",
  value,
  defaultValue = null,
  onChange,
  rangeValue,
  defaultRangeValue = { from: null, to: null },
  onRangeChange,
  placeholder,
  locale = "en",
  clearable = false,
  error = false,
  disabled = false,
  events,
  minDate,
  maxDate,
  disabledDates,
  weekStartsOn = 1,
  id,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [internalDate, setInternalDate] = React.useState<Date | null>(() =>
    normalizeDate(defaultValue),
  );
  const [internalRange, setInternalRange] = React.useState<DateRange>(() => ({
    from: normalizeDate(defaultRangeValue.from),
    to: normalizeDate(defaultRangeValue.to),
  }));

  const selectedDate =
    value !== undefined ? normalizeDate(value) : internalDate;
  const selectedRange: DateRange =
    rangeValue !== undefined
      ? {
          from: normalizeDate(rangeValue.from),
          to: normalizeDate(rangeValue.to),
        }
      : internalRange;

  const [visibleMonth, setVisibleMonth] = React.useState<Date>(() => {
    const anchor =
      normalizeDate(value) ??
      normalizeDate(defaultValue) ??
      normalizeDate(rangeValue?.from) ??
      normalizeDate(defaultRangeValue.from) ??
      new Date();
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  });

  const hasValue =
    mode === "single"
      ? selectedDate !== null
      : selectedRange.from !== null;

  const displayText = React.useMemo(() => {
    if (mode === "single") {
      return selectedDate ? formatDisplayDate(selectedDate, locale) : null;
    }
    if (!selectedRange.from) return null;
    const fromText = formatDisplayDate(selectedRange.from, locale);
    if (!selectedRange.to) return `${fromText} – ...`;
    return `${fromText} – ${formatDisplayDate(selectedRange.to, locale)}`;
  }, [mode, selectedDate, selectedRange, locale]);

  const fallbackPlaceholder =
    placeholder ??
    (locale === "vi"
      ? mode === "range"
        ? "Chọn khoảng ngày"
        : "Chọn ngày"
      : mode === "range"
        ? "Select date range"
        : "Pick a date");

  const handleSingleChange = (next: Date | null) => {
    if (value === undefined) setInternalDate(next);
    onChange?.(next);
    if (next) {
      setVisibleMonth(new Date(next.getFullYear(), next.getMonth(), 1));
      setOpen(false);
    }
  };

  const handleRangeChange = (next: DateRange) => {
    if (rangeValue === undefined) setInternalRange(next);
    onRangeChange?.(next);
    if (next.from && next.to) {
      setOpen(false);
    }
  };

  const handleToday = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    if (mode === "single") {
      handleSingleChange(today);
    } else {
      handleRangeChange({ from: today, to: today });
    }
  };

  const handleClear = () => {
    if (mode === "single") {
      if (value === undefined) setInternalDate(null);
      onChange?.(null);
    } else {
      const empty: DateRange = { from: null, to: null };
      if (rangeValue === undefined) setInternalRange(empty);
      onRangeChange?.(empty);
    }
  };

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <div
        data-slot="date-picker"
        data-error={error ? "true" : undefined}
        className={cn(
          "nb-inset relative flex h-10 w-full items-center gap-1 px-2.5",
          "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55",
          error && "[--nb-border:var(--nb-danger)]",
          className,
        )}
      >
        <BasePopover.Trigger
          id={id}
          disabled={disabled}
          aria-invalid={error || undefined}
          className={cn(
            "nb-interactive flex h-full min-w-0 flex-1 items-center gap-2 text-left text-sm font-mono",
            "bg-transparent focus-visible:outline-none!",
            displayText ? "text-[var(--nb-fg)]" : "text-[var(--nb-muted)]",
          )}
        >
          <CalendarIcon
            size={14}
            className="shrink-0 text-[var(--nb-muted)]"
          />
          <span className="min-w-0 flex-1 truncate">
            {displayText ?? fallbackPlaceholder}
          </span>
        </BasePopover.Trigger>

        {clearable && hasValue && !disabled && (
          <button
            type="button"
            aria-label={locale === "vi" ? "Xóa ngày" : "Clear date"}
            data-slot="date-picker-clear"
            onClick={handleClear}
            className={cn(
              "nb-interactive inline-flex h-5 w-5 shrink-0 items-center justify-center",
              "border border-transparent text-[var(--nb-muted)]",
              "hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)] hover:text-[var(--nb-fg)]",
            )}
          >
            <CloseIcon size={10} />
          </button>
        )}
      </div>

      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={6} align="start" className="z-50 outline-none">
          <BasePopover.Popup
            className={cn(
              "nb-frame flex max-w-[calc(100vw-1.5rem)] flex-col gap-2 p-2",
              "bg-[var(--nb-surface)]! text-[var(--nb-fg)] outline-none",
            )}
          >
            <Calendar
              mode={mode}
              value={mode === "single" ? selectedDate : undefined}
              onChange={mode === "single" ? handleSingleChange : undefined}
              rangeValue={mode === "range" ? selectedRange : undefined}
              onRangeChange={mode === "range" ? handleRangeChange : undefined}
              month={visibleMonth}
              onMonthChange={setVisibleMonth}
              events={events}
              minDate={minDate}
              maxDate={maxDate}
              disabledDates={disabledDates}
              locale={locale}
              weekStartsOn={weekStartsOn}
              className="border-0 shadow-none p-1"
            />
            <div className="flex items-center justify-between gap-2 border-t-2 border-[var(--nb-border)] px-1 pt-2">
              <button
                type="button"
                data-slot="date-picker-today"
                onClick={handleToday}
                className={cn(
                  "nb-surface nb-interactive nb-font-display px-2.5 py-1 text-xs font-bold",
                  "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!",
                )}
              >
                {locale === "vi" ? "Hôm nay" : "Today"}
              </button>
              {clearable && (
                <button
                  type="button"
                  onClick={() => {
                    handleClear();
                    setOpen(false);
                  }}
                  className="nb-surface nb-interactive nb-font-display px-2.5 py-1 text-xs font-bold hover:bg-[var(--nb-surface-alt)]"
                >
                  {locale === "vi" ? "Xóa" : "Clear"}
                </button>
              )}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
