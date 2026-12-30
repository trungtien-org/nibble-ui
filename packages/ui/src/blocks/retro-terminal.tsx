/**
 * @registry
 * name="retro-terminal"
 * type="block"
 * title="Retro Terminal"
 * description="CRT scanline terminal window with interactive command execution, arrow-key history, blinking block cursor, built-in commands, and quick log copy."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { NIBBLE_THEMES, type NibbleTheme } from "../lib/types";
import { useNibble } from "../provider/NibbleProvider";
import { CheckIcon, CopyIcon, TerminalIcon } from "../icons";

export interface RetroTerminalLine {
  id?: string;
  type: "input" | "output" | "error" | "system";
  text: string;
}

export interface RetroTerminalProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onCommand"> {
  title?: string;
  prompt?: string;
  initialLines?: RetroTerminalLine[];
  onCommand?: (command: string) => string | string[] | void;
  interactive?: boolean;
  copyable?: boolean;
  crt?: boolean;
  className?: string;
}

const DEFAULT_INITIAL_LINES: RetroTerminalLine[] = [
  { id: "boot-1", type: "system", text: "Nibble OS v0.1.0 — Ready." },
  {
    id: "boot-2",
    type: "system",
    text: "Type 'help' to see available commands.",
  },
];

function isNibbleTheme(value: string): value is NibbleTheme {
  return (NIBBLE_THEMES as readonly string[]).includes(value);
}

/**
 * Interactive retro CRT terminal window with command history, blinking block cursor, and quick copy.
 */
export function RetroTerminal({
  title = "NIBBLE TERMINAL",
  prompt = "nibble@pixel:~$",
  initialLines = DEFAULT_INITIAL_LINES,
  onCommand,
  interactive = true,
  copyable = true,
  crt = true,
  className,
  ...rest
}: RetroTerminalProps) {
  const { theme, mode, setTheme, playSound } = useNibble();
  const idCounterRef = React.useRef(0);
  const nextLineId = () => `term-line-${++idCounterRef.current}`;

  const [lines, setLines] = React.useState<RetroTerminalLine[]>(() =>
    initialLines.map((line, idx) => ({
      ...line,
      id: line.id ?? `init-${idx}`,
    })),
  );
  const [inputValue, setInputValue] = React.useState("");
  const [history, setHistory] = React.useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = React.useState<number | null>(null);
  const [draft, setDraft] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [lines]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const appendLines = (entries: Array<Omit<RetroTerminalLine, "id">>) => {
    if (entries.length === 0) return;
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({ ...entry, id: nextLineId() })),
    ]);
  };

  const runBuiltInCommand = (raw: string): void => {
    const [cmdRaw = "", ...args] = raw.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();

    switch (cmd) {
      case "help":
        appendLines([
          { type: "output", text: "Available commands:" },
          { type: "output", text: "  help              Show this command list" },
          { type: "output", text: "  clear             Clear terminal output" },
          {
            type: "output",
            text: `  theme [name]      Inspect or switch theme (${NIBBLE_THEMES.join(" | ")})`,
          },
          { type: "output", text: "  about             About Nibble UI" },
          { type: "output", text: "  date              Show current UTC timestamp" },
          { type: "output", text: "  whoami            Print active user" },
        ]);
        playSound("blip");
        break;
      case "clear":
        setLines([]);
        playSound("toggle");
        break;
      case "theme": {
        const target = args[0]?.toLowerCase();
        if (!target) {
          appendLines([
            {
              type: "output",
              text: `Current theme: ${theme} (${mode})`,
            },
            {
              type: "output",
              text: `Available: ${NIBBLE_THEMES.join(", ")}`,
            },
          ]);
          playSound("blip");
        } else if (isNibbleTheme(target)) {
          setTheme(target);
          appendLines([
            { type: "system", text: `Switched theme to '${target}'.` },
          ]);
          playSound("confirm");
        } else {
          appendLines([
            {
              type: "error",
              text: `Unknown theme '${target}'. Choose: ${NIBBLE_THEMES.join(", ")}.`,
            },
          ]);
          playSound("error");
        }
        break;
      }
      case "about":
        appendLines([
          {
            type: "output",
            text: "Nibble UI — Multi-era pixel component library for React 19 & Tailwind CSS v4.",
          },
          {
            type: "output",
            text: "5 pixel eras (8bit, gameboy, rpg, win98, neo) × Light & Dark modes.",
          },
        ]);
        playSound("blip");
        break;
      case "date":
        appendLines([{ type: "output", text: new Date().toISOString() }]);
        playSound("blip");
        break;
      case "whoami":
        appendLines([{ type: "output", text: "player1@nibble-ui" }]);
        playSound("blip");
        break;
      default:
        appendLines([
          {
            type: "error",
            text: `Command not found: ${cmdRaw}. Type 'help' for commands.`,
          },
        ]);
        playSound("error");
        break;
    }
  };

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    appendLines([{ type: "input", text: trimmed }]);

    if (!trimmed) {
      return;
    }

    setHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(null);
    setDraft("");

    if (onCommand) {
      const result = onCommand(trimmed);
      if (typeof result === "string") {
        appendLines([{ type: "output", text: result }]);
      } else if (Array.isArray(result)) {
        appendLines(result.map((text) => ({ type: "output" as const, text })));
      }
      playSound("blip");
      return;
    }

    runBuiltInCommand(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const submitted = inputValue;
      setInputValue("");
      executeCommand(submitted);
      return;
    }

    if (event.key === "ArrowUp") {
      if (history.length === 0) return;
      event.preventDefault();
      if (historyIndex === null) {
        setDraft(inputValue);
        const nextIdx = history.length - 1;
        setHistoryIndex(nextIdx);
        setInputValue(history[nextIdx] ?? "");
      } else if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputValue(history[nextIdx] ?? "");
      }
      return;
    }

    if (event.key === "ArrowDown") {
      if (historyIndex === null) return;
      event.preventDefault();
      if (historyIndex < history.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInputValue(history[nextIdx] ?? "");
      } else {
        setHistoryIndex(null);
        setInputValue(draft);
      }
    }
  };

  const handleCopy = async () => {
    const payload = lines
      .map((line) => (line.type === "input" ? `${prompt} ${line.text}` : line.text))
      .join("\n");

    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(payload);
      }
    } catch {
      // Ignore clipboard permission errors in restricted contexts.
    }

    playSound("confirm");
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  const handleScreenClick = () => {
    if (!interactive) return;
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (!selection) {
      inputRef.current?.focus();
    }
  };

  const lineColorClass = (type: RetroTerminalLine["type"]): string => {
    switch (type) {
      case "input":
        return "text-[var(--nb-screen-fg)]";
      case "error":
        return "text-[var(--nb-screen-red)]";
      case "system":
        return "text-[var(--nb-screen-cyan)]";
      case "output":
      default:
        return "text-[var(--nb-screen-green)]";
    }
  };

  return (
    <div
      data-nibble-block="retro-terminal"
      data-crt={crt ? "true" : "false"}
      role="region"
      aria-label={title}
      className={cn(
        "nb-frame flex flex-col overflow-hidden bg-[var(--nb-surface)]",
        className,
      )}
      {...rest}
    >
      <div className="nb-titlebar min-h-[2.25rem] select-none">
        <div className="flex min-w-0 items-center gap-2">
          <TerminalIcon size={14} className="shrink-0" aria-hidden="true" />
          <span className="truncate text-sm leading-tight">{title}</span>
        </div>

        {copyable && (
          <button
            type="button"
            onClick={() => {
              void handleCopy();
            }}
            aria-label={copied ? "Copied terminal log" : "Copy terminal log"}
            className="nb-surface nb-interactive inline-flex shrink-0 items-center gap-1.5 bg-[var(--nb-surface)] px-2 py-0.5 text-xs font-medium text-[var(--nb-fg)]"
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span>{copied ? "Copied!" : "Copy"}</span>
          </button>
        )}
      </div>

      <div
        data-slot="viewport"
        className={cn("relative overflow-hidden bg-[var(--nb-screen-bg)]", crt && "nb-crt")}
      >
        <div
          ref={scrollRef}
          onMouseDown={handleScreenClick}
          data-slot="screen"
          className={cn(
            "nb-font-mono max-h-80 min-h-[14rem] overflow-y-auto p-3.5 text-xs leading-relaxed text-[var(--nb-screen-green)] sm:text-sm",
            interactive && "cursor-text",
          )}
        >
          <div data-slot="output" className="flex flex-col gap-1">
            {lines.map((line, index) => (
              <div
                key={line.id ?? index}
                data-line-type={line.type}
                className={cn(
                  "whitespace-pre-wrap break-words",
                  lineColorClass(line.type),
                )}
              >
                {line.type === "input" ? (
                  <>
                    <span className="mr-2 select-none font-bold text-[var(--nb-screen-amber)]">
                      {prompt}
                    </span>
                    <span>{line.text}</span>
                  </>
                ) : (
                  line.text
                )}
              </div>
            ))}
          </div>

          {interactive && (
            <div
              data-slot="prompt-row"
              className="mt-1.5 flex items-center gap-2 text-[var(--nb-screen-fg)]"
            >
              <span className="shrink-0 select-none font-bold text-[var(--nb-screen-amber)]">
                {prompt}
              </span>
              <div className="relative flex min-w-0 flex-1 items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none whitespace-pre"
                >
                  {inputValue}
                </span>
                <span
                  aria-hidden="true"
                  className="nb-blink-cursor pointer-events-none inline-block h-4 w-2 shrink-0 bg-[var(--nb-screen-surface)]"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-label="Terminal command input"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="absolute inset-0 h-full w-full bg-transparent text-base sm:text-sm text-transparent caret-transparent outline-none focus-visible:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
