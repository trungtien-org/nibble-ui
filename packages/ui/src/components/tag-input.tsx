/**
 * @registry
 * name="tag-input"
 * type="ui"
 * title="Tag Input"
 * description="Interactive pixel chip/tag input supporting Enter or comma entry, Backspace removal, duplicate prevention, maxTags cap, and quick suggestions."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CloseIcon, PlusIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface TagInputProps {
  /** Controlled array of tags. */
  value?: string[];
  /** Initial tags for uncontrolled usage. */
  defaultValue?: string[];
  /** Called whenever the tag list changes. */
  onChange?: (tags: string[]) => void;
  /** Placeholder text shown in the input. */
  placeholder?: string;
  /** Maximum number of tags allowed. */
  maxTags?: number;
  /** Optional quick-pick suggestions rendered below the input. */
  suggestions?: string[];
  /** Allows adding duplicate tag strings. Defaults to false. */
  allowDuplicates?: boolean;
  /** Highlights the outer border with --nb-danger. */
  error?: boolean;
  /** Disables adding and removing tags. */
  disabled?: boolean;
  /** Optional input id. */
  id?: string;
  /** Extra classes applied to the outer container. */
  className?: string;
}

export function TagInput({
  value,
  defaultValue = [],
  onChange,
  placeholder = "Add tag...",
  maxTags,
  suggestions = [],
  allowDuplicates = false,
  error = false,
  disabled = false,
  id,
  className,
}: TagInputProps) {
  const { playSound } = usePixelSound();
  const isControlled = value !== undefined;
  const [internalTags, setInternalTags] = React.useState<string[]>(defaultValue);
  const [inputValue, setInputValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const tags = isControlled ? value : internalTags;
  const atMax = maxTags !== undefined && tags.length >= maxTags;

  const updateTags = (next: string[]) => {
    if (!isControlled) setInternalTags(next);
    onChange?.(next);
  };

  const addTagsFromText = (raw: string) => {
    if (disabled) return;
    const candidates = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;

    const next = [...tags];
    let added = false;

    for (const candidate of candidates) {
      if (maxTags !== undefined && next.length >= maxTags) break;
      const isDup =
        !allowDuplicates &&
        next.some((t) => t.toLowerCase() === candidate.toLowerCase());
      if (isDup) continue;
      next.push(candidate);
      added = true;
    }

    if (added) {
      playSound("confirm");
      updateTags(next);
    }
    setInputValue("");
  };

  const removeTagAt = (index: number) => {
    if (disabled) return;
    playSound("click");
    updateTags(tags.filter((_, i) => i !== index));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      if (inputValue.trim().length > 0) {
        event.preventDefault();
        addTagsFromText(inputValue);
      } else if (event.key === ",") {
        event.preventDefault();
      }
    } else if (
      event.key === "Backspace" &&
      inputValue.length === 0 &&
      tags.length > 0
    ) {
      event.preventDefault();
      removeTagAt(tags.length - 1);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = event.target.value;
    if (val.includes(",")) {
      addTagsFromText(val);
    } else {
      setInputValue(val);
    }
  };

  const availableSuggestions = suggestions.filter((suggestion) => {
    if (allowDuplicates) return true;
    return !tags.some((t) => t.toLowerCase() === suggestion.toLowerCase());
  });

  return (
    <div data-slot="tag-input" className={cn("flex w-full flex-col gap-2", className)}>
      <div
        data-error={error ? "true" : undefined}
        onMouseDown={() => inputRef.current?.focus()}
        className={cn(
          "nb-inset flex min-h-10 w-full flex-wrap items-center gap-1.5 px-2.5 py-1.5",
          "has-[:focus-visible]:outline has-[:focus-visible]:outline-[length:var(--nb-unit)] has-[:focus-visible]:outline-[var(--nb-accent)] has-[:focus-visible]:outline-offset-2",
          error && "[--nb-border:var(--nb-danger)]",
          disabled && "cursor-not-allowed opacity-55",
        )}
      >
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            data-slot="tag-chip"
            className={cn(
              "nb-font-display inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold leading-none",
              "border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]",
            )}
          >
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeTagAt(index);
                }}
                className="inline-flex h-3.5 w-3.5 items-center justify-center hover:opacity-75"
              >
                <CloseIcon size={9} />
              </button>
            )}
          </span>
        ))}

        <input
          ref={inputRef}
          id={id}
          type="text"
          disabled={disabled || atMax}
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={
            atMax
              ? `Max ${maxTags} tags`
              : tags.length === 0
                ? placeholder
                : ""
          }
          className={cn(
            "min-w-[80px] flex-1 bg-transparent py-0.5 text-base sm:text-sm font-mono",
            "placeholder:text-[var(--nb-muted)] placeholder:opacity-80",
            "outline-none! disabled:cursor-not-allowed",
          )}
        />

        {maxTags !== undefined && (
          <span
            data-slot="tag-count"
            className="nb-font-mono ml-auto text-[11px] tabular-nums text-[var(--nb-muted)]"
          >
            {tags.length}/{maxTags}
          </span>
        )}
      </div>

      {availableSuggestions.length > 0 && !atMax && !disabled && (
        <div
          data-slot="tag-suggestions"
          className="flex flex-wrap items-center gap-1.5"
        >
          {availableSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => addTagsFromText(item)}
              className={cn(
                "nb-surface nb-interactive nb-font-mono inline-flex items-center gap-1 px-2 py-0.5 text-[11px]",
                "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:border-[var(--nb-accent)] hover:text-[var(--nb-accent)]",
              )}
            >
              <PlusIcon size={9} />
              <span>{item}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
