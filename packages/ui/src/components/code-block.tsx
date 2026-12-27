/**
 * @registry
 * name="code-block"
 * type="ui"
 * title="Code Block & JSON Inspector"
 * description="Pixel CodeBlock with line numbers, highlight lines, collapse toggle, and copy feedback, plus recursive JsonInspector tree with path copying."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CodeIcon,
  CopyIcon,
} from "../icons/PixelIcon";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

async function copyTextSafe(text: string): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
  } catch {
    // Ignore clipboard errors in restricted environments.
  }
}

/* -------------------------------------------------------------------------- */
/*                                 CodeBlock                                  */
/* -------------------------------------------------------------------------- */

export interface CodeBlockProps {
  /** Source code string to display. */
  code: string;
  /** Optional language badge label (e.g. "tsx", "bash", "json"). */
  language?: string;
  /** Optional filename rendered in the header bar. */
  filename?: string;
  /** 1-indexed line numbers to emphasize. */
  highlightLines?: number[];
  /** Renders line numbers in the left gutter. Defaults to true. */
  showLineNumbers?: boolean;
  /** Enables collapsing/expanding the code body. Defaults to false. */
  collapsible?: boolean;
  /** Starts collapsed when collapsible is true. Defaults to false. */
  defaultCollapsed?: boolean;
  /** Optionally caps initially visible lines with a "Show all" toggle. */
  maxLines?: number;
  /** Shows the copy-to-clipboard button. Defaults to true. */
  copyable?: boolean;
  /** Wraps long lines instead of horizontal scrolling. Defaults to false. */
  wrap?: boolean;
  /** Extra classes applied to the outer container. */
  className?: string;
}

export function CodeBlock({
  code,
  language,
  filename,
  highlightLines = [],
  showLineNumbers = true,
  collapsible = false,
  defaultCollapsed = false,
  maxLines,
  copyable = true,
  wrap = false,
  className,
}: CodeBlockProps) {
  const { playSound } = usePixelSound();
  const [copied, setCopied] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(collapsible && defaultCollapsed);
  const [expandedAll, setExpandedAll] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const allLines = React.useMemo(() => {
    const normalized = code.replace(/\n$/, "");
    return normalized.length === 0 ? [""] : normalized.split("\n");
  }, [code]);

  const highlightSet = React.useMemo(
    () => new Set(highlightLines),
    [highlightLines],
  );

  const isTruncated =
    maxLines !== undefined && maxLines > 0 && allLines.length > maxLines && !expandedAll;
  const visibleLines = isTruncated ? allLines.slice(0, maxLines) : allLines;

  const handleCopy = async () => {
    await copyTextSafe(code);
    if (!mountedRef.current) return;
    playSound("confirm");
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setCopied(false);
    }, 1600);
  };

  const hasHeader = Boolean(filename || language || collapsible || copyable);

  return (
    <div
      data-slot="code-block"
      data-collapsed={collapsed ? "true" : undefined}
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col overflow-hidden bg-[var(--nb-surface)]",
        className,
      )}
    >
      {hasHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            {collapsible ? (
              <button
                type="button"
                onClick={() => {
                  playSound("toggle");
                  setCollapsed((prev) => !prev);
                }}
                aria-expanded={!collapsed}
                data-slot="code-block-toggle"
                className="nb-interactive inline-flex items-center gap-1 text-xs font-bold text-[var(--nb-fg)]"
              >
                {collapsed ? (
                  <ChevronRightIcon size={12} />
                ) : (
                  <ChevronDownIcon size={12} />
                )}
                <CodeIcon size={12} className="text-[var(--nb-accent)]" />
                <span className="nb-font-mono truncate">
                  {filename ?? language ?? "code"}
                </span>
              </button>
            ) : (
              <div className="flex min-w-0 items-center gap-1.5">
                <CodeIcon size={12} className="shrink-0 text-[var(--nb-accent)]" />
                {filename && (
                  <span className="nb-font-mono truncate text-xs font-bold text-[var(--nb-fg)]">
                    {filename}
                  </span>
                )}
              </div>
            )}
            {language && (
              <span className="nb-font-display shrink-0 border border-[var(--nb-border)] bg-[var(--nb-bg)] px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-[var(--nb-muted)]">
                {language}
              </span>
            )}
          </div>

          {copyable && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "Copied!" : "Copy code"}
              data-slot="code-block-copy"
              className={cn(
                "nb-interactive nb-font-display inline-flex h-7 shrink-0 items-center gap-1 border border-[var(--nb-border)] px-2 text-[11px] font-bold",
                copied
                  ? "border-[var(--nb-success)] bg-[var(--nb-success)] text-[var(--nb-bg)]"
                  : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
              )}
            >
              {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              <span>{copied ? "Copied!" : "Copy"}</span>
            </button>
          )}
        </div>
      )}

      {!collapsed && (
        <>
          <div className={cn("w-full min-w-0", wrap ? "overflow-x-hidden" : "overflow-x-auto")}>
            <pre className="nb-font-mono m-0 py-2.5 text-xs leading-relaxed text-[var(--nb-fg)]">
              <code>
                {visibleLines.map((line, index) => {
                  const lineNo = index + 1;
                  const isHighlighted = highlightSet.has(lineNo);
                  return (
                    <div
                      key={lineNo}
                      data-slot="code-line"
                      data-highlighted={isHighlighted ? "true" : undefined}
                      className={cn(
                        "flex min-w-fit px-3",
                        wrap && "min-w-0 whitespace-pre-wrap break-words",
                        isHighlighted &&
                          "border-l-4 border-[var(--nb-accent)] bg-[var(--nb-accent)]/15 pl-2",
                      )}
                    >
                      {showLineNumbers && (
                        <span
                          aria-hidden="true"
                          className="mr-4 inline-block w-7 shrink-0 select-none text-right tabular-nums text-[var(--nb-muted)]"
                        >
                          {lineNo}
                        </span>
                      )}
                      <span className={cn(wrap ? "min-w-0 flex-1" : "whitespace-pre")}>
                        {line.length > 0 ? line : " "}
                      </span>
                    </div>
                  );
                })}
              </code>
            </pre>
          </div>
          {maxLines !== undefined && maxLines > 0 && allLines.length > maxLines && (
            <button
              type="button"
              onClick={() => {
                playSound("toggle");
                setExpandedAll((prev) => !prev);
              }}
              data-slot="code-block-expand"
              className="nb-interactive nb-font-display border-t-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5 text-xs font-bold text-[var(--nb-accent)] hover:bg-[var(--nb-bg)]"
            >
              {expandedAll
                ? "Show less"
                : `Show all ${allLines.length} lines`}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               JsonInspector                                */
/* -------------------------------------------------------------------------- */

export interface JsonInspectorProps {
  /** Arbitrary JSON-like data structure to inspect. */
  data: unknown;
  /** Depth expanded by default. Defaults to 2. */
  defaultExpandedDepth?: number;
  /** Optional header label. Defaults to "JSON". */
  title?: string;
  /** Enables click-to-copy JSON path on nodes. Defaults to true. */
  copyPath?: boolean;
  /** Extra classes applied to the outer container. */
  className?: string;
}

function formatJsonPath(parentPath: string, key: string | number): string {
  if (typeof key === "number") {
    return `${parentPath}[${key}]`;
  }
  const safeIdent = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key);
  if (!parentPath) {
    return safeIdent ? key : `["${key.replace(/"/g, '\\"')}"]`;
  }
  return safeIdent
    ? `${parentPath}.${key}`
    : `${parentPath}["${key.replace(/"/g, '\\"')}"]`;
}

function isObjectLike(val: unknown): val is Record<string, unknown> | unknown[] {
  return typeof val === "object" && val !== null;
}

interface JsonNodeProps {
  label?: string | number;
  value: unknown;
  path: string;
  depth: number;
  defaultExpandedDepth: number;
  copyPath: boolean;
  onCopyPath: (path: string) => void;
  copiedPath: string | null;
  ancestors: Set<object>;
}

function JsonNode({
  label,
  value,
  path,
  depth,
  defaultExpandedDepth,
  copyPath,
  onCopyPath,
  copiedPath,
  ancestors,
}: JsonNodeProps) {
  const isComplex = isObjectLike(value);
  const isCircular = isComplex && ancestors.has(value);
  const [expanded, setExpanded] = React.useState(depth < defaultExpandedDepth);
  const keyLabel =
    label !== undefined ? (
      <span className="font-bold text-[var(--nb-accent)]">
        {typeof label === "number" ? `[${label}]` : `"${label}"`}
        <span className="text-[var(--nb-muted)]">: </span>
      </span>
    ) : null;

  const pathButton =
    copyPath && path ? (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCopyPath(path);
        }}
        aria-label={`Copy path ${path}`}
        title={`Copy path: ${path}`}
        data-slot="json-copy-path"
        className={cn(
          "ml-1.5 inline-flex items-center border border-transparent px-1 text-[10px] font-bold opacity-80 hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)] hover:opacity-100",
          copiedPath === path
            ? "text-[var(--nb-success)]"
            : "text-[var(--nb-muted)]",
        )}
      >
        {copiedPath === path ? "Copied" : path}
      </button>
    ) : null;

  if (!isComplex || isCircular) {
    let rendered: React.ReactNode;
    if (isCircular) {
      rendered = <span className="italic text-[var(--nb-muted)]">[Circular]</span>;
    } else if (typeof value === "string") {
      rendered = (
        <span className="break-all text-[var(--nb-success)]">
          &quot;{value}&quot;
        </span>
      );
    } else if (typeof value === "number") {
      rendered = (
        <span className="tabular-nums text-[var(--nb-info)]">{String(value)}</span>
      );
    } else if (typeof value === "boolean") {
      rendered = (
        <span className="font-bold text-[var(--nb-warning)]">
          {String(value)}
        </span>
      );
    } else if (value === null) {
      rendered = <span className="italic text-[var(--nb-muted)]">null</span>;
    } else if (value === undefined) {
      rendered = <span className="italic text-[var(--nb-muted)]">undefined</span>;
    } else {
      rendered = <span className="text-[var(--nb-fg)]">{String(value)}</span>;
    }

    return (
      <div
        data-slot="json-leaf"
        className="flex flex-wrap items-baseline py-0.5 pl-4 leading-snug"
      >
        {keyLabel}
        {rendered}
        {pathButton}
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries: Array<[string | number, unknown]> = isArray
    ? value.map((item, idx) => [idx, item])
    : Object.entries(value);
  const count = entries.length;
  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";

  const nextAncestors = new Set(ancestors);
  nextAncestors.add(value);

  return (
    <div data-slot="json-branch" data-expanded={expanded ? "true" : "false"}>
      <div className="flex flex-wrap items-center py-0.5 leading-snug">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          data-slot="json-toggle"
          className="inline-flex items-center gap-0.5 text-left hover:text-[var(--nb-accent)]"
        >
          <span className="inline-flex w-3.5 shrink-0 justify-center text-[var(--nb-muted)]">
            {expanded ? (
              <ChevronDownIcon size={10} />
            ) : (
              <ChevronRightIcon size={10} />
            )}
          </span>
          {keyLabel}
          <span className="text-[var(--nb-muted)]">
            {openBracket}
            {!expanded && (
              <span className="px-1 text-[11px]">
                {count} {count === 1 ? "item" : "items"}
              </span>
            )}
            {!expanded && closeBracket}
          </span>
        </button>
        {pathButton}
      </div>

      {expanded && (
        <div className="ml-2 border-l border-dashed border-[var(--nb-border)] pl-2">
          {count === 0 ? (
            <div className="py-0.5 pl-4 text-[11px] italic text-[var(--nb-muted)]">
              empty
            </div>
          ) : (
            entries.map(([k, v]) => (
              <JsonNode
                key={String(k)}
                label={k}
                value={v}
                path={formatJsonPath(path, k)}
                depth={depth + 1}
                defaultExpandedDepth={defaultExpandedDepth}
                copyPath={copyPath}
                onCopyPath={onCopyPath}
                copiedPath={copiedPath}
                ancestors={nextAncestors}
              />
            ))
          )}
          <div className="py-0.5 pl-4 text-[var(--nb-muted)]">{closeBracket}</div>
        </div>
      )}
    </div>
  );
}

export function JsonInspector({
  data,
  defaultExpandedDepth = 2,
  title = "JSON",
  copyPath = true,
  className,
}: JsonInspectorProps) {
  const { playSound } = usePixelSound();
  const [copiedPath, setCopiedPath] = React.useState<string | null>(null);
  const [copiedAll, setCopiedAll] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);
  const allTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (allTimerRef.current !== null) window.clearTimeout(allTimerRef.current);
    };
  }, []);

  const handleCopyPath = async (targetPath: string) => {
    await copyTextSafe(targetPath);
    playSound("confirm");
    setCopiedPath(targetPath);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopiedPath(null);
    }, 1500);
  };

  const handleCopyAll = async () => {
    let serialized = "";
    try {
      serialized = JSON.stringify(data, null, 2) ?? String(data);
    } catch {
      serialized = String(data);
    }
    await copyTextSafe(serialized);
    playSound("confirm");
    setCopiedAll(true);
    if (allTimerRef.current !== null) window.clearTimeout(allTimerRef.current);
    allTimerRef.current = window.setTimeout(() => {
      setCopiedAll(false);
    }, 1500);
  };

  return (
    <div
      data-slot="json-inspector"
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col overflow-hidden bg-[var(--nb-surface)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5">
        <span className="nb-font-display text-xs font-bold uppercase tracking-wide text-[var(--nb-fg)]">
          {title}
        </span>
        <button
          type="button"
          onClick={handleCopyAll}
          data-slot="json-copy-all"
          className={cn(
            "nb-interactive nb-font-display inline-flex h-7 items-center gap-1 border border-[var(--nb-border)] px-2 text-[11px] font-bold",
            copiedAll
              ? "border-[var(--nb-success)] bg-[var(--nb-success)] text-[var(--nb-bg)]"
              : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
          )}
        >
          {copiedAll ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>{copiedAll ? "Copied!" : "Copy JSON"}</span>
        </button>
      </div>
      <div className="nb-font-mono overflow-x-auto p-3 text-xs text-[var(--nb-fg)]">
        <JsonNode
          value={data}
          path=""
          depth={0}
          defaultExpandedDepth={defaultExpandedDepth}
          copyPath={copyPath}
          onCopyPath={handleCopyPath}
          copiedPath={copiedPath}
          ancestors={new Set<object>()}
        />
      </div>
    </div>
  );
}
