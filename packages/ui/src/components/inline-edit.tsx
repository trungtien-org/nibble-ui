/**
 * @registry
 * name="inline-edit"
 * type="ui"
 * title="Inline Edit"
 * description="Click-to-edit inline pixel text control with Enter to commit, Escape to cancel, zero layout shift, and mobile-safe >= 16px input typography."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CheckIcon, CloseIcon, EditIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface InlineEditProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onChange"> {
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial text value. */
  defaultValue?: string;
  /** Called when the user commits an edit via Enter, Save button, or blur. */
  onSave?: (nextValue: string) => void;
  /** Called when the user cancels an edit via Escape or Cancel button. */
  onCancel?: () => void;
  /** Input placeholder while editing. */
  placeholder?: string;
  /** Fallback text displayed when the committed value is empty. */
  emptyText?: string;
  /** Accessible name for the editable field. */
  "aria-label"?: string;
  /** Selects all text automatically when entering edit mode. Defaults to true. */
  selectOnEdit?: boolean;
  /** Disables entering edit mode. */
  disabled?: boolean;
  /** Maximum allowed characters. */
  maxLength?: number;
  /** Shows compact pixel confirm/cancel action buttons while editing. Defaults to true. */
  showActions?: boolean;
  /** Plays 8-bit confirm/cancel sounds. Defaults to true. */
  sound?: boolean;
}

export function InlineEdit({
  value,
  defaultValue = "",
  onSave,
  onCancel,
  placeholder = "Enter text...",
  emptyText = "Untitled",
  "aria-label": ariaLabel = "Edit value",
  selectOnEdit = true,
  disabled = false,
  maxLength,
  showActions = true,
  sound = true,
  className,
  ref,
  ...props
}: InlineEditProps) {
  const { playSound } = usePixelSound();
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const committedValue = isControlled ? value : internalValue;

  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(committedValue);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const cancellingRef = React.useRef(false);

  React.useEffect(() => {
    if (!editing) {
      setDraft(committedValue);
    }
  }, [committedValue, editing]);

  React.useEffect(() => {
    if (!editing) return;
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    if (selectOnEdit) {
      input.select();
    }
  }, [editing, selectOnEdit]);

  const enterEdit = () => {
    if (disabled) return;
    cancellingRef.current = false;
    setDraft(committedValue);
    setEditing(true);
    if (sound) playSound("blip");
  };

  const commit = (restoreFocus = false) => {
    const trimmed = draft.trim();
    const nextValue = trimmed.length > 0 ? trimmed : committedValue;
    if (!isControlled) setInternalValue(nextValue);
    setEditing(false);
    if (nextValue !== committedValue) {
      if (sound) playSound("confirm");
      onSave?.(nextValue);
    }
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  const cancel = (restoreFocus = false) => {
    cancellingRef.current = true;
    setDraft(committedValue);
    setEditing(false);
    if (sound) playSound("close");
    onCancel?.();
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancel(true);
    }
  };

  const sharedBoxClasses =
    "min-h-10 min-w-0 flex-1 border-2 px-2.5 py-1.5 text-base sm:text-sm leading-snug font-bold";

  return (
    <div
      ref={ref}
      data-slot="inline-edit"
      data-editing={editing ? "true" : "false"}
      className={cn("inline-flex w-full min-w-0 items-center gap-1.5", className)}
      {...props}
    >
      {editing ? (
        <>
          <input
            ref={inputRef}
            type="text"
            aria-label={ariaLabel}
            value={draft}
            maxLength={maxLength}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={(e) => {
              if (cancellingRef.current) {
                cancellingRef.current = false;
                return;
              }
              const nextTarget = e.relatedTarget as HTMLElement | null;
              if (nextTarget?.dataset.inlineEditAction) {
                return;
              }
              commit(false);
            }}
            className={cn(
              "nb-inset bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
              sharedBoxClasses,
            )}
          />
          {showActions && (
            <div className="inline-flex shrink-0 items-center gap-1">
              <button
                type="button"
                data-inline-edit-action="save"
                aria-label="Save edit"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commit(true)}
                className="nb-tactile-chip nb-touch-target inline-flex h-8 w-8 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-success)] text-[var(--nb-bg)]"
              >
                <CheckIcon size={12} />
              </button>
              <button
                type="button"
                data-inline-edit-action="cancel"
                aria-label="Cancel edit"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => cancel(true)}
                className="nb-tactile-chip nb-touch-target inline-flex h-8 w-8 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
              >
                <CloseIcon size={12} />
              </button>
            </div>
          )}
        </>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-label={`${ariaLabel}: ${committedValue || emptyText}`}
          onClick={enterEdit}
          className={cn(
            "group inline-flex cursor-pointer items-center justify-between gap-2 border-dashed border-transparent text-left text-[var(--nb-fg)]",
            "hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]",
            "disabled:cursor-not-allowed disabled:opacity-55",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
            sharedBoxClasses,
          )}
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              !committedValue && "italic text-[var(--nb-muted)]",
            )}
          >
            {committedValue || emptyText}
          </span>
          <EditIcon
            size={14}
            className="shrink-0 text-[var(--nb-muted)] opacity-70 transition-opacity duration-150 group-hover:opacity-100"
          />
        </button>
      )}
    </div>
  );
}
