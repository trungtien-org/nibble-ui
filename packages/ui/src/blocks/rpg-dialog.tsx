/**
 * @registry
 * name="rpg-dialog"
 * type="block"
 * title="RPG Dialog"
 * description="16-bit JRPG dialogue box with smooth typewriter reveal, pixel portrait frame, speaker nameplate, blinking continue arrow, and keyboard-navigable choices."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import { ChevronDownIcon, ChevronRightIcon } from "../icons";

export interface RpgDialogChoice {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface RpgDialogProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  speaker: string;
  text: string;
  portrait?: React.ReactNode;
  portraitEmoji?: string;
  speed?: number;
  choices?: RpgDialogChoice[];
  onSelectChoice?: (choiceId: string) => void;
  onComplete?: () => void;
  onAdvance?: () => void;
  showContinueArrow?: boolean;
  className?: string;
}

function findFirstEnabledIndex(choices?: RpgDialogChoice[]): number {
  if (!choices || choices.length === 0) return -1;
  return choices.findIndex((c) => !c.disabled);
}

function findNextEnabledIndex(
  choices: RpgDialogChoice[],
  fromIndex: number,
  direction: 1 | -1,
): number {
  if (choices.length === 0) return -1;
  for (let step = 1; step <= choices.length; step++) {
    const candidate =
      (fromIndex + direction * step + choices.length) % choices.length;
    if (!choices[candidate]?.disabled) {
      return candidate;
    }
  }
  return fromIndex;
}

/**
 * JRPG dialogue frame with typewriter animation, skip-on-click/Enter/Space, and arrow-key choice menu.
 */
export function RpgDialog({
  speaker,
  text,
  portrait,
  portraitEmoji,
  speed = 24,
  choices,
  onSelectChoice,
  onComplete,
  onAdvance,
  showContinueArrow = true,
  className,
  onClick,
  onKeyDown,
  ...rest
}: RpgDialogProps) {
  const { playSound } = usePixelSound();
  const [visibleCount, setVisibleCount] = React.useState(() =>
    speed <= 0 ? text.length : 0,
  );
  const [activeChoiceIndex, setActiveChoiceIndex] = React.useState(() =>
    findFirstEnabledIndex(choices),
  );

  const completedTextRef = React.useRef<string | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;
  const playSoundRef = React.useRef(playSound);
  playSoundRef.current = playSound;

  const isComplete = visibleCount >= text.length;
  const hasChoices = Boolean(choices && choices.length > 0);
  const displayedText = text.slice(0, visibleCount);

  React.useEffect(() => {
    completedTextRef.current = null;
    setActiveChoiceIndex(findFirstEnabledIndex(choices));

    if (speed <= 0 || text.length === 0) {
      setVisibleCount(text.length);
      return;
    }

    setVisibleCount(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleCount(current);
      const ch = text[current - 1];
      if (ch && !/\s/.test(ch) && current % 3 === 1) {
        playSoundRef.current("blip");
      }
      if (current >= text.length) {
        window.clearInterval(timer);
      }
    }, speed);

    return () => {
      window.clearInterval(timer);
    };
  }, [text, speed]);

  React.useEffect(() => {
    if (isComplete && completedTextRef.current !== text) {
      completedTextRef.current = text;
      onCompleteRef.current?.();
    }
  }, [isComplete, text]);

  React.useEffect(() => {
    if (!choices || choices.length === 0) {
      setActiveChoiceIndex(-1);
      return;
    }
    setActiveChoiceIndex((prev) => {
      if (prev >= 0 && prev < choices.length && !choices[prev]?.disabled) {
        return prev;
      }
      return findFirstEnabledIndex(choices);
    });
  }, [choices]);

  const skipTypewriter = () => {
    setVisibleCount(text.length);
    playSound("blip");
  };

  const selectChoice = (index: number) => {
    if (!choices) return;
    const choice = choices[index];
    if (!choice || choice.disabled) return;
    setActiveChoiceIndex(index);
    playSound("confirm");
    onSelectChoice?.(choice.id);
  };

  const handleBoxClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    if (!isComplete) {
      skipTypewriter();
      return;
    }

    if (!hasChoices) {
      playSound("confirm");
      onAdvance?.();
    }
  };

  const handleBoxKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const isConfirmKey = event.key === "Enter" || event.key === " ";

    if (!isComplete) {
      if (isConfirmKey) {
        event.preventDefault();
        skipTypewriter();
      }
      return;
    }

    if (hasChoices && choices) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIdx = findNextEnabledIndex(choices, activeChoiceIndex, 1);
        setActiveChoiceIndex(nextIdx);
        playSound("blip");
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevIdx = findNextEnabledIndex(choices, activeChoiceIndex, -1);
        setActiveChoiceIndex(prevIdx);
        playSound("blip");
        return;
      }
      if (isConfirmKey && activeChoiceIndex >= 0) {
        event.preventDefault();
        selectChoice(activeChoiceIndex);
        return;
      }
      return;
    }

    if (isConfirmKey) {
      event.preventDefault();
      playSound("confirm");
      onAdvance?.();
    }
  };

  return (
    <div
      data-nibble-block="rpg-dialog"
      data-complete={isComplete ? "true" : "false"}
      role="region"
      aria-label={`Dialogue from ${speaker}`}
      tabIndex={0}
      onClick={handleBoxClick}
      onKeyDown={handleBoxKeyDown}
      className={cn(
        "relative pt-3 outline-none",
        !hasChoices && "cursor-pointer",
        className,
      )}
      {...rest}
    >
      <div className="nb-frame relative bg-[var(--nb-surface)] px-4 pb-4 pt-5 text-[var(--nb-fg)]">
        <div
          data-slot="speaker"
          className="nb-surface nb-font-display absolute -top-3.5 left-3 inline-flex items-center bg-[var(--nb-accent)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--nb-accent-fg)]"
        >
          {speaker}
        </div>

        <div className="flex items-start gap-3.5">
          {(portrait !== undefined || portraitEmoji !== undefined) && (
            <div
              data-slot="portrait"
              className="nb-inset flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-[var(--nb-surface-alt)]"
              aria-hidden="true"
            >
              {portrait !== undefined ? (
                portrait
              ) : (
                <span className="text-3xl leading-none">{portraitEmoji}</span>
              )}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p
              data-slot="dialog-text"
              className="min-h-[3.25rem] whitespace-pre-wrap break-words text-sm leading-relaxed nb-font-body"
            >
              {displayedText}
              {!isComplete && (
                <span
                  aria-hidden="true"
                  className="nb-blink-cursor ml-0.5 inline-block h-3.5 w-2 align-middle bg-current"
                />
              )}
            </p>

            {isComplete && hasChoices && choices && (
              <div
                role="listbox"
                aria-label="Dialog choices"
                data-slot="choices"
                className="mt-3 flex flex-col gap-1 border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] pt-2.5"
              >
                {choices.map((choice, index) => {
                  const isActive = index === activeChoiceIndex && !choice.disabled;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      disabled={choice.disabled}
                      onMouseEnter={() => {
                        if (!choice.disabled) {
                          setActiveChoiceIndex(index);
                        }
                      }}
                      onClick={(event) => {
                        event.stopPropagation();
                        selectChoice(index);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 px-2 py-1 text-left text-sm transition-colors",
                        choice.disabled
                          ? "cursor-not-allowed opacity-45"
                          : "cursor-pointer hover:bg-[var(--nb-surface-alt)]",
                        isActive &&
                          "bg-[var(--nb-surface-alt)] font-bold text-[var(--nb-accent)]",
                      )}
                    >
                      <span
                        className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
                        aria-hidden="true"
                      >
                        {isActive && (
                          <ChevronRightIcon
                            size={14}
                            className="nb-blink-cursor"
                          />
                        )}
                      </span>
                      <span className="truncate">{choice.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {isComplete && !hasChoices && showContinueArrow && (
          <div
            data-slot="continue-arrow"
            aria-hidden="true"
            className="nb-blink-cursor pointer-events-none absolute bottom-2 right-3 text-[var(--nb-accent)]"
          >
            <ChevronDownIcon size={16} />
          </div>
        )}
      </div>
    </div>
  );
}
