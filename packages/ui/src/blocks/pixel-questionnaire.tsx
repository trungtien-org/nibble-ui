/**
 * @registry
 * name="pixel-questionnaire"
 * type="block"
 * title="Pixel Questionnaire"
 * description="Collect a single or multi-choice decision inline inside an AI or studio conversation."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { CheckIcon, EditIcon } from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

/* ========================================================================== */
/* Localization                                                               */
/* ========================================================================== */

type QuestionnaireLocale = "en" | "vi";

const QUESTIONNAIRE_COPY: Record<
  QuestionnaireLocale,
  {
    single: string;
    multiple: string;
    other: string;
    otherPlaceholder: string;
    submit: string;
    change: string;
    confirmed: string;
    shortcutHint: string;
  }
> = {
  en: {
    single: "Single choice",
    multiple: "Multi-select",
    other: "Other",
    otherPlaceholder: "Type a custom answer...",
    submit: "Submit",
    change: "Change",
    confirmed: "Confirmed",
    shortcutHint: "Press 1–9 to pick",
  },
  vi: {
    single: "Chọn một",
    multiple: "Chọn nhiều",
    other: "Khác",
    otherPlaceholder: "Nhập câu trả lời khác...",
    submit: "Xác nhận",
    change: "Đổi lựa chọn",
    confirmed: "Đã xác nhận",
    shortcutHint: "Nhấn 1–9 để chọn",
  },
};

/* ========================================================================== */
/* Types                                                                      */
/* ========================================================================== */

export type QuestionnaireMode = "single" | "multiple";

export interface QuestionnaireOption {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface QuestionnaireResult {
  selectedIds: string[];
  otherText?: string;
  isOtherSelected?: boolean;
}

export interface PixelQuestionnaireProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit" | "onChange"> {
  question: string;
  subtitle?: string;
  badge?: string;
  options: QuestionnaireOption[];
  mode?: QuestionnaireMode;
  allowOther?: boolean;
  otherLabel?: string;
  otherPlaceholder?: string;
  defaultSelectedIds?: string[];
  defaultOtherText?: string;
  defaultSubmitted?: boolean;
  allowEdit?: boolean;
  submitLabel?: string;
  editLabel?: string;
  locale?: QuestionnaireLocale;
  onSubmit?: (result: QuestionnaireResult) => void;
  onChange?: (result: QuestionnaireResult) => void;
}

/* ========================================================================== */
/* Indicators                                                                 */
/* ========================================================================== */

function PixelRadioIndicator({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center w-4 h-4 shrink-0 border-2 border-[var(--nb-border)]",
        checked ? "bg-[var(--nb-accent)]" : "bg-[var(--nb-bg)]",
      )}
    >
      {checked ? (
        <span className="w-2 h-2 bg-[var(--nb-accent-fg)]" />
      ) : null}
    </span>
  );
}

function PixelCheckboxIndicator({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center w-4 h-4 shrink-0 border-2 border-[var(--nb-border)]",
        checked
          ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
          : "bg-[var(--nb-bg)]",
      )}
    >
      {checked ? <CheckIcon size={11} /> : null}
    </span>
  );
}

/* ========================================================================== */
/* Component                                                                  */
/* ========================================================================== */

export function PixelQuestionnaire({
  question,
  subtitle,
  badge,
  options,
  mode = "single",
  allowOther = false,
  otherLabel,
  otherPlaceholder,
  defaultSelectedIds = [],
  defaultOtherText = "",
  defaultSubmitted = false,
  allowEdit = true,
  submitLabel,
  editLabel,
  locale = "en",
  onSubmit,
  onChange,
  className,
  onKeyDown,
  ...rest
}: PixelQuestionnaireProps) {
  const { playSound } = usePixelSound();
  const copy = QUESTIONNAIRE_COPY[locale];
  const otherInputRef = React.useRef<HTMLInputElement | null>(null);

  const [selectedIds, setSelectedIds] = React.useState<string[]>(() =>
    mode === "single" ? defaultSelectedIds.slice(0, 1) : defaultSelectedIds,
  );
  const [otherSelected, setOtherSelected] = React.useState(
    () => allowOther && defaultOtherText.trim().length > 0,
  );
  const [otherText, setOtherText] = React.useState(defaultOtherText);
  const [submitted, setSubmitted] = React.useState(defaultSubmitted);

  const buildResult = React.useCallback(
    (nextIds: string[], nextOtherSelected: boolean, nextOtherText: string): QuestionnaireResult => {
      const trimmed = nextOtherText.trim();
      return {
        selectedIds: nextIds,
        isOtherSelected: allowOther ? nextOtherSelected : false,
        otherText: allowOther && nextOtherSelected && trimmed ? trimmed : undefined,
      };
    },
    [allowOther],
  );

  const toggleOption = React.useCallback(
    (option: QuestionnaireOption) => {
      if (submitted || option.disabled) return;
      playSound("toggle");

      let nextIds: string[];
      let nextOtherSelected = otherSelected;

      if (mode === "single") {
        nextIds = [option.id];
        nextOtherSelected = false;
      } else {
        nextIds = selectedIds.includes(option.id)
          ? selectedIds.filter((id) => id !== option.id)
          : [...selectedIds, option.id];
      }

      setSelectedIds(nextIds);
      setOtherSelected(nextOtherSelected);
      onChange?.(buildResult(nextIds, nextOtherSelected, otherText));
    },
    [buildResult, mode, onChange, otherSelected, otherText, playSound, selectedIds, submitted],
  );

  const toggleOther = React.useCallback(() => {
    if (submitted || !allowOther) return;
    playSound("toggle");

    let nextIds = selectedIds;
    let nextOtherSelected = !otherSelected;

    if (mode === "single") {
      nextIds = [];
      nextOtherSelected = true;
    }

    setSelectedIds(nextIds);
    setOtherSelected(nextOtherSelected);
    onChange?.(buildResult(nextIds, nextOtherSelected, otherText));

    if (nextOtherSelected) {
      queueMicrotask(() => otherInputRef.current?.focus());
    }
  }, [allowOther, buildResult, mode, onChange, otherSelected, otherText, playSound, selectedIds, submitted]);

  const handleOtherTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextText = e.target.value;
    setOtherText(nextText);
    const nextOtherSelected = true;
    let nextIds = selectedIds;
    if (mode === "single" && nextIds.length > 0) {
      nextIds = [];
      setSelectedIds([]);
    }
    if (!otherSelected) setOtherSelected(true);
    onChange?.(buildResult(nextIds, nextOtherSelected, nextText));
  };

  const canSubmit =
    selectedIds.length > 0 || (allowOther && otherSelected && otherText.trim().length > 0);

  const handleSubmit = () => {
    if (!canSubmit || submitted) return;
    playSound("confirm");
    setSubmitted(true);
    onSubmit?.(buildResult(selectedIds, otherSelected, otherText));
  };

  const handleEdit = () => {
    playSound("click");
    setSubmitted(false);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || submitted) return;

    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable)
    ) {
      return;
    }

    if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const idx = Number(e.key) - 1;
      if (idx < options.length) {
        e.preventDefault();
        toggleOption(options[idx]);
      } else if (allowOther && idx === options.length) {
        e.preventDefault();
        toggleOther();
      }
    }
  };

  const selectedLabels = options
    .filter((opt) => selectedIds.includes(opt.id))
    .map((opt) => opt.label);
  if (allowOther && otherSelected && otherText.trim()) {
    selectedLabels.push(otherText.trim());
  }

  return (
    <div
      data-slot="pixel-questionnaire"
      data-mode={mode}
      data-submitted={submitted ? "true" : "false"}
      tabIndex={-1}
      onKeyDown={handleCardKeyDown}
      className={cn("nb-frame overflow-hidden min-w-0", className)}
      {...rest}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 px-3 py-2.5 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
        <div className="min-w-0 flex-1 space-y-0.5">
          {badge ? (
            <span className="inline-block px-1.5 py-0.5 mb-1 text-[10px] font-bold font-mono uppercase border border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]">
              {badge}
            </span>
          ) : null}
          <h4 className="m-0 text-xs sm:text-sm font-bold nb-font-display text-[var(--nb-fg)] break-words">
            {question}
          </h4>
          {subtitle ? (
            <p className="m-0 text-[11px] font-mono text-[var(--nb-muted)] leading-snug break-words">
              {subtitle}
            </p>
          ) : null}
        </div>

        <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-muted)] shrink-0">
          {submitted ? copy.confirmed : mode === "single" ? copy.single : copy.multiple}
        </span>
      </div>

      {/* Body */}
      {submitted ? (
        <div
          data-slot="questionnaire-summary"
          className="p-3 flex flex-wrap items-center justify-between gap-2.5 bg-[var(--nb-surface)]"
        >
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <span className="inline-flex items-center justify-center w-5 h-5 mt-0.5 shrink-0 border-2 border-[var(--nb-border)] bg-[var(--nb-success)] text-[var(--nb-accent-fg)]">
              <CheckIcon size={12} />
            </span>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {selectedLabels.map((label, i) => (
                <span
                  key={`${label}-${i}`}
                  className="inline-flex items-center px-2 py-0.5 text-xs font-mono font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] break-words"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {allowEdit ? (
            <button
              type="button"
              onClick={handleEdit}
              className="nb-btn inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold font-mono border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] shrink-0"
            >
              <EditIcon size={11} />
              {editLabel ?? copy.change}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="p-3 space-y-2.5 bg-[var(--nb-surface)]">
          <div
            role={mode === "single" ? "radiogroup" : "group"}
            aria-label={question}
            className="space-y-1.5"
          >
            {options.map((option, idx) => {
              const checked = selectedIds.includes(option.id);
              const keycap = idx < 9 ? String(idx + 1) : null;

              return (
                <button
                  key={option.id}
                  type="button"
                  role={mode === "single" ? "radio" : "checkbox"}
                  aria-checked={checked}
                  disabled={option.disabled}
                  onClick={() => toggleOption(option)}
                  className={cn(
                    "nb-btn w-full flex items-start gap-2.5 px-2.5 py-2 text-left border-2 border-[var(--nb-border)] min-w-0",
                    checked
                      ? "bg-[var(--nb-surface-alt)] shadow-[2px_2px_0_0_var(--nb-accent)]"
                      : "bg-[var(--nb-bg)] hover:bg-[var(--nb-surface-alt)]",
                  )}
                >
                  <span className="mt-0.5 flex items-center gap-1.5 shrink-0">
                    {mode === "single" ? (
                      <PixelRadioIndicator checked={checked} />
                    ) : (
                      <PixelCheckboxIndicator checked={checked} />
                    )}
                    {keycap ? (
                      <kbd className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] shadow-[1px_1px_0_0_var(--nb-shadow-color)]">
                        {keycap}
                      </kbd>
                    ) : null}
                  </span>

                  <span className="flex-1 min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold font-mono text-[var(--nb-fg)] break-words">
                        {option.label}
                      </span>
                      {option.badge ? (
                        <span className="px-1 py-0.5 text-[9px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-accent)]">
                          {option.badge}
                        </span>
                      ) : null}
                    </span>
                    {option.description ? (
                      <span className="block mt-0.5 text-[11px] font-mono text-[var(--nb-muted)] leading-snug break-words">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}

            {allowOther ? (
              <div
                className={cn(
                  "border-2 border-[var(--nb-border)] min-w-0",
                  otherSelected
                    ? "bg-[var(--nb-surface-alt)] shadow-[2px_2px_0_0_var(--nb-accent)]"
                    : "bg-[var(--nb-bg)]",
                )}
              >
                <button
                  type="button"
                  role={mode === "single" ? "radio" : "checkbox"}
                  aria-checked={otherSelected}
                  onClick={toggleOther}
                  className="nb-btn w-full flex items-center gap-2.5 px-2.5 py-2 text-left bg-transparent border-0"
                >
                  <span className="flex items-center gap-1.5 shrink-0">
                    {mode === "single" ? (
                      <PixelRadioIndicator checked={otherSelected} />
                    ) : (
                      <PixelCheckboxIndicator checked={otherSelected} />
                    )}
                    {options.length < 9 ? (
                      <kbd className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-mono font-bold border border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] shadow-[1px_1px_0_0_var(--nb-shadow-color)]">
                        {options.length + 1}
                      </kbd>
                    ) : null}
                  </span>
                  <span className="text-xs font-bold font-mono text-[var(--nb-fg)]">
                    {otherLabel ?? copy.other}
                  </span>
                </button>

                {otherSelected ? (
                  <div className="px-2.5 pb-2.5">
                    <input
                      ref={otherInputRef}
                      type="text"
                      value={otherText}
                      onChange={handleOtherTextChange}
                      placeholder={otherPlaceholder ?? copy.otherPlaceholder}
                      aria-label={otherLabel ?? copy.other}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && canSubmit) {
                          e.preventDefault();
                          handleSubmit();
                        }
                      }}
                      className="nb-inset w-full px-2.5 py-1.5 text-base sm:text-xs font-mono text-[var(--nb-fg)] placeholder:text-[var(--nb-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]"
                    />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[10px] font-mono text-[var(--nb-muted)]">
              {copy.shortcutHint}
            </span>
            <button
              type="button"
              data-slot="questionnaire-submit"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="nb-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-mono border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
            >
              <CheckIcon size={12} />
              {submitLabel ?? copy.submit}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
