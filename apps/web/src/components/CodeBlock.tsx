import { CheckIcon, CopyIcon } from "nibble-ui";
import * as React from "react";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";

export interface CodeBlockProps {
  code: string;
  label?: string;
  className?: string;
  compact?: boolean;
}

export function CodeBlock({
  code,
  label,
  className = "",
  compact = false,
}: CodeBlockProps) {
  const { t } = useI18n();
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    await copyToClipboard(code);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={`nb-code-panel overflow-hidden ${className}`}>
      {label ? (
        <div className="flex items-center justify-between gap-3 border-b border-[var(--nb-screen-border)] bg-[var(--nb-screen-surface)] px-3 py-1.5 text-xs text-[var(--nb-screen-muted)]">
          <span className="truncate font-mono font-semibold">{label}</span>
          <button
            type="button"
            onClick={() => {
              void handleCopy();
            }}
            className="nb-interactive inline-flex shrink-0 items-center gap-1.5 border border-[var(--nb-screen-border)] bg-[var(--nb-screen-elevated)] px-2 py-0.5 text-[11px] font-bold text-[var(--nb-screen-fg)] hover:brightness-110"
            aria-label={copied ? t.common.copied : t.common.copy}
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span>{copied ? t.common.copied : t.common.copy}</span>
          </button>
        </div>
      ) : null}

      <div className="flex items-stretch justify-between">
        <pre
          className={`min-w-0 flex-1 overflow-x-auto text-[var(--nb-screen-fg)] ${
            compact ? "px-3.5 py-2.5 text-xs sm:text-sm" : "p-4 text-xs sm:text-[13px]"
          }`}
        >
          <code>{code}</code>
        </pre>
        {!label && (
          <div className="flex shrink-0 items-start border-l border-[var(--nb-screen-border)] bg-[var(--nb-screen-surface)] px-2 py-2">
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              className="nb-interactive inline-flex shrink-0 items-center gap-1 border border-[var(--nb-screen-border)] bg-[var(--nb-screen-elevated)] px-2 py-1 text-[11px] font-bold text-[var(--nb-screen-fg)] hover:brightness-110"
              aria-label={copied ? t.common.copied : t.common.copy}
            >
              {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              <span>{copied ? t.common.copied : t.common.copy}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
