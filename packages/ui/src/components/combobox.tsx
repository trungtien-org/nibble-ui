/**
 * @registry
 * name="combobox"
 * type="ui"
 * title="Combobox"
 * description="Searchable single or multi-select pixel combobox with grouped options, removable tag chips, clear button, and full keyboard navigation."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  SearchIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  disabled?: boolean;
}

interface ComboboxBaseProps {
  /** Selectable option list. */
  options: ComboboxOption[];
  /** Placeholder text displayed when nothing is selected. */
  placeholder?: string;
  /** Placeholder text displayed in the search input. */
  searchPlaceholder?: string;
  /** Message displayed when no options match the query. */
  emptyText?: string;
  /** Shows a button to clear the current selection. */
  clearable?: boolean;
  /** Disables the combobox. */
  disabled?: boolean;
  /** Highlights the trigger with --nb-danger. */
  error?: boolean;
  /** Optional trigger element id. */
  id?: string;
  /** Optional hidden input name for native forms. */
  name?: string;
  /** Accessible label for the combobox trigger. */
  ariaLabel?: string;
  /** Extra classes applied to the trigger wrapper. */
  className?: string;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

export function Combobox(props: ComboboxProps) {
  const {
    options,
    multiple = false,
    placeholder = "Select option...",
    searchPlaceholder = "Search...",
    emptyText = "No matches found.",
    clearable = false,
    disabled = false,
    error = false,
    id,
    name,
    ariaLabel,
    className,
  } = props;

  const { playSound } = usePixelSound();
  const listboxId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  const isControlled = props.value !== undefined;
  const [internalSingle, setInternalSingle] = React.useState<string | null>(
    !props.multiple ? (props.defaultValue ?? null) : null,
  );
  const [internalMulti, setInternalMulti] = React.useState<string[]>(
    props.multiple ? (props.defaultValue ?? []) : [],
  );

  const selectedValues: string[] = React.useMemo(() => {
    if (props.multiple) {
      return isControlled ? (props.value ?? []) : internalMulti;
    }
    const single = isControlled ? (props.value ?? null) : internalSingle;
    return single ? [single] : [];
  }, [props.multiple, props.value, isControlled, internalMulti, internalSingle]);

  const optionMap = React.useMemo(() => {
    const map = new Map<string, ComboboxOption>();
    for (const opt of options) map.set(opt.value, opt);
    return map;
  }, [options]);

  const filteredOptions = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false) ||
        (opt.group?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

  const groupedOptions = React.useMemo(() => {
    const groups: Array<{ name: string | null; items: Array<{ option: ComboboxOption; flatIndex: number }> }> = [];
    const groupIdx = new Map<string, number>();

    filteredOptions.forEach((option, flatIndex) => {
      const key = option.group ?? "";
      if (!groupIdx.has(key)) {
        groupIdx.set(key, groups.length);
        groups.push({ name: option.group ?? null, items: [] });
      }
      groups[groupIdx.get(key) as number].items.push({ option, flatIndex });
    });

    return groups;
  }, [filteredOptions]);

  const findNextEnabledIndex = (start: number, delta: 1 | -1): number => {
    if (filteredOptions.length === 0) return -1;
    let idx = start;
    for (let step = 0; step < filteredOptions.length; step++) {
      idx = (idx + delta + filteredOptions.length) % filteredOptions.length;
      if (!filteredOptions[idx].disabled) return idx;
    }
    return -1;
  };

  React.useEffect(() => {
    if (open) {
      const firstEnabled = filteredOptions.findIndex((opt) => !opt.disabled);
      setActiveIndex(firstEnabled);
    } else {
      setQuery("");
      setActiveIndex(-1);
    }
  }, [open, filteredOptions]);

  React.useEffect(() => {
    if (open) {
      searchInputRef.current?.focus();
    }
  }, [open]);

  const commitSingle = (next: string | null) => {
    if (props.multiple) return;
    if (!isControlled) setInternalSingle(next);
    props.onChange?.(next);
  };

  const commitMulti = (next: string[]) => {
    if (!props.multiple) return;
    if (!isControlled) setInternalMulti(next);
    props.onChange?.(next);
  };

  const handleSelectOption = (option: ComboboxOption) => {
    if (option.disabled || disabled) return;
    if (props.multiple) {
      const exists = selectedValues.includes(option.value);
      const next = exists
        ? selectedValues.filter((v) => v !== option.value)
        : [...selectedValues, option.value];
      playSound("toggle");
      commitMulti(next);
    } else {
      playSound("confirm");
      commitSingle(option.value);
      setOpen(false);
    }
  };

  const handleRemoveChip = (valueToRemove: string, event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    if (disabled || !props.multiple) return;
    playSound("click");
    commitMulti(selectedValues.filter((v) => v !== valueToRemove));
  };

  const handleClear = (event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    if (disabled) return;
    playSound("click");
    if (props.multiple) {
      commitMulti([]);
    } else {
      commitSingle(null);
    }
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => findNextEnabledIndex(prev < 0 ? -1 : prev, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        findNextEnabledIndex(prev < 0 ? 0 : prev, -1),
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
        handleSelectOption(filteredOptions[activeIndex]);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Home" && filteredOptions.length > 0) {
      const first = filteredOptions.findIndex((o) => !o.disabled);
      if (first >= 0) {
        event.preventDefault();
        setActiveIndex(first);
      }
    } else if (event.key === "End" && filteredOptions.length > 0) {
      for (let i = filteredOptions.length - 1; i >= 0; i--) {
        if (!filteredOptions[i].disabled) {
          event.preventDefault();
          setActiveIndex(i);
          break;
        }
      }
    }
  };

  const hasSelection = selectedValues.length > 0;
  const activeOptionId =
    activeIndex >= 0 && activeIndex < filteredOptions.length
      ? `${listboxId}-opt-${activeIndex}`
      : undefined;

  return (
    <BasePopover.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (disabled) return;
        setOpen(nextOpen);
      }}
    >
      <div className={cn("relative w-full min-w-0", className)} data-slot="combobox">
        {name && (
          <input
            type="hidden"
            name={name}
            value={multiple ? selectedValues.join(",") : (selectedValues[0] ?? "")}
          />
        )}
        <div
          className={cn(
            "nb-inset flex min-h-10 w-full items-center gap-1.5 px-2.5 py-1.5",
            "bg-[var(--nb-surface)] text-[var(--nb-fg)]",
            open && "border-[var(--nb-accent)]",
            error && "border-[var(--nb-danger)]",
            disabled && "cursor-not-allowed opacity-55",
          )}
        >
          <BasePopover.Trigger
            id={id}
            type="button"
            disabled={disabled}
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-haspopup="listbox"
            aria-label={ariaLabel}
            aria-invalid={error || undefined}
            data-slot="combobox-trigger"
            className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
          >
            {!hasSelection && (
              <span className="truncate text-[var(--nb-muted)]">{placeholder}</span>
            )}
            {hasSelection && !multiple && (
              <span className="truncate font-bold text-[var(--nb-fg)]">
                {optionMap.get(selectedValues[0])?.label ?? selectedValues[0]}
              </span>
            )}
            {hasSelection &&
              multiple &&
              selectedValues.map((val) => {
                const label = optionMap.get(val)?.label ?? val;
                const onRemoveClick = (e: React.MouseEvent) => handleRemoveChip(val, e);
                const onRemoveKeyDown = (e: React.KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    if (props.multiple) {
                      commitMulti(selectedValues.filter((v) => v !== val));
                    }
                  }
                };
                return (
                  <span
                    key={val}
                    data-slot="combobox-chip"
                    className="inline-flex max-w-full items-center gap-1 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 text-xs font-bold leading-none text-[var(--nb-fg)]"
                  >
                    <span className="truncate">{label}</span>
                    {!disabled && (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Remove ${label}`}
                        onClick={onRemoveClick}
                        onKeyDown={onRemoveKeyDown}
                        className="inline-flex shrink-0 cursor-pointer items-center text-[var(--nb-muted)] hover:text-[var(--nb-danger)]"
                      >
                        <CloseIcon size={10} />
                      </span>
                    )}
                  </span>
                );
              })}
          </BasePopover.Trigger>

          {clearable && hasSelection && !disabled && (
            <button
              type="button"
              aria-label="Clear selection"
              data-slot="combobox-clear"
              onClick={handleClear}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-[var(--nb-muted)] hover:text-[var(--nb-danger)]"
            >
              <CloseIcon size={12} />
            </button>
          )}

          <span
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 text-[var(--nb-muted)] transition-transform duration-100",
              open && "rotate-180",
            )}
          >
            <ChevronDownIcon size={14} />
          </span>
        </div>

        <BasePopover.Portal>
          <BasePopover.Positioner
            sideOffset={4}
            align="start"
            className="z-50 outline-none"
          >
            <BasePopover.Popup
              data-slot="combobox-popup"
              className={cn(
                "nb-frame w-[var(--anchor-width)] min-w-[200px] max-w-[calc(100vw-1.5rem)] overflow-hidden",
                "bg-[var(--nb-surface)]! text-[var(--nb-fg)] outline-none",
              )}
            >
              <div className="flex items-center gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-2.5 py-2">
                <SearchIcon size={14} className="shrink-0 text-[var(--nb-muted)]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  aria-controls={listboxId}
                  aria-activedescendant={activeOptionId}
                  data-slot="combobox-search"
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className="min-w-0 flex-1 bg-transparent text-base sm:text-sm text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)] focus:outline-none"
                />
              </div>

              <div
                id={listboxId}
                role="listbox"
                aria-multiselectable={multiple || undefined}
                data-slot="combobox-list"
                className="max-h-60 overflow-y-auto p-1"
              >
                {filteredOptions.length === 0 ? (
                  <p
                    data-slot="combobox-empty"
                    className="px-3 py-4 text-center text-xs text-[var(--nb-muted)]"
                  >
                    {emptyText}
                  </p>
                ) : (
                  groupedOptions.map((group) => (
                    <div key={group.name ?? "__default"} role="group">
                      {group.name && (
                        <div className="nb-font-display px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                          {group.name}
                        </div>
                      )}
                      {group.items.map(({ option, flatIndex }) => {
                        const isSelected = selectedValues.includes(option.value);
                        const isActive = flatIndex === activeIndex;
                        return (
                          <div
                            key={option.value}
                            id={`${listboxId}-opt-${flatIndex}`}
                            role="option"
                            aria-selected={isSelected}
                            aria-disabled={option.disabled || undefined}
                            data-slot="combobox-option"
                            data-active={isActive ? "true" : undefined}
                            data-selected={isSelected ? "true" : undefined}
                            onMouseEnter={() => {
                              if (!option.disabled) setActiveIndex(flatIndex);
                            }}
                            onClick={() => handleSelectOption(option)}
                            className={cn(
                              "flex cursor-pointer items-start justify-between gap-2 px-2.5 py-2 text-sm select-none",
                              option.disabled && "cursor-not-allowed opacity-45",
                              isActive &&
                                !option.disabled &&
                                "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]",
                              !isActive &&
                                isSelected &&
                                "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                            )}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-bold leading-snug">
                                {option.label}
                              </div>
                              {option.description && (
                                <div
                                  className={cn(
                                    "truncate text-xs leading-snug",
                                    isActive && !option.disabled
                                      ? "text-[var(--nb-accent-fg)]/85"
                                      : "text-[var(--nb-muted)]",
                                  )}
                                >
                                  {option.description}
                                </div>
                              )}
                            </div>
                            {isSelected && (
                              <span className="mt-0.5 inline-flex shrink-0">
                                <CheckIcon size={14} />
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </div>
    </BasePopover.Root>
  );
}
