/**
 * @registry
 * name="command-menu"
 * type="ui"
 * title="Command Menu"
 * description="Keyboard-first pixel command palette built on Base UI Dialog with live filtering, Arrow/Enter/Escape navigation, and optional Cmd/Ctrl+K shortcut."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { SearchIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

interface CommandItemRecord {
  id: string;
  label: string;
  disabled: boolean;
  onSelect?: () => void;
}

interface CommandContextValue {
  query: string;
  setQuery: (query: string) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  items: CommandItemRecord[];
  registerItem: (record: CommandItemRecord) => () => void;
  closeMenu: () => void;
  moveActive: (delta: number) => void;
  selectActive: () => void;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);

function useCommandContext(): CommandContextValue {
  const ctx = React.useContext(CommandContext);
  if (!ctx) {
    throw new Error("Command components must be used inside <CommandMenu>.");
  }
  return ctx;
}

function matchesQuery(query: string, text: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return text.toLowerCase().includes(normalized);
}

export interface CommandMenuProps {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. Defaults to false. */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Enables global Cmd+K / Ctrl+K shortcut to toggle the menu. Defaults to true. */
  shortcut?: boolean;
  /** Accessible dialog label. Defaults to "Command Menu". */
  label?: string;
  /** Extra classes applied to the popup container. */
  className?: string;
  /** Command children (typically CommandInput and CommandList). */
  children: React.ReactNode;
}

export function CommandMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  shortcut = true,
  label = "Command Menu",
  className,
  children,
}: CommandMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState("");
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [items, setItems] = React.useState<CommandItemRecord[]>([]);

  const isOpen = controlledOpen ?? uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
      if (!next) {
        setQuery("");
        setActiveId(null);
      }
    },
    [controlledOpen, onOpenChange],
  );

  React.useEffect(() => {
    if (!shortcut || typeof window === "undefined") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcut, isOpen, setOpen]);

  const registerItem = React.useCallback((record: CommandItemRecord) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === record.id);
      if (idx >= 0) {
        const next = prev.slice();
        next[idx] = record;
        return next;
      }
      return [...prev, record];
    });

    return () => {
      setItems((prev) => prev.filter((item) => item.id !== record.id));
    };
  }, []);

  const visibleEnabledItems = React.useMemo(
    () => items.filter((item) => !item.disabled && matchesQuery(query, item.label)),
    [items, query],
  );

  React.useEffect(() => {
    if (visibleEnabledItems.length === 0) {
      setActiveId(null);
      return;
    }
    if (!activeId || !visibleEnabledItems.some((item) => item.id === activeId)) {
      setActiveId(visibleEnabledItems[0].id);
    }
  }, [visibleEnabledItems, activeId]);

  const moveActive = React.useCallback(
    (delta: number) => {
      if (visibleEnabledItems.length === 0) return;
      const currentIndex = visibleEnabledItems.findIndex((item) => item.id === activeId);
      const baseIndex = currentIndex === -1 ? (delta > 0 ? -1 : 0) : currentIndex;
      const nextIndex =
        (baseIndex + delta + visibleEnabledItems.length) % visibleEnabledItems.length;
      setActiveId(visibleEnabledItems[nextIndex].id);
    },
    [visibleEnabledItems, activeId],
  );

  const closeMenu = React.useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const selectActive = React.useCallback(() => {
    const target = visibleEnabledItems.find((item) => item.id === activeId);
    if (!target) return;
    target.onSelect?.();
    closeMenu();
  }, [visibleEnabledItems, activeId, closeMenu]);

  const contextValue = React.useMemo<CommandContextValue>(
    () => ({
      query,
      setQuery,
      activeId,
      setActiveId,
      items,
      registerItem,
      closeMenu,
      moveActive,
      selectActive,
    }),
    [query, activeId, items, registerItem, closeMenu, moveActive, selectActive],
  );

  return (
    <BaseDialog.Root open={isOpen} onOpenChange={(next) => setOpen(next)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="nb-dialog-backdrop fixed inset-0 z-50 bg-black/60" />
        <BaseDialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12dvh]">
          <BaseDialog.Popup
            aria-label={label}
            className={cn(
              "nb-frame nb-dialog-popup flex w-full max-w-lg flex-col overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
              "bg-[var(--nb-surface)]! text-[var(--nb-fg)]",
              className,
            )}
          >
            <CommandContext.Provider value={contextValue}>
              {children}
            </CommandContext.Provider>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export interface CommandInputProps
  extends Omit<React.ComponentPropsWithRef<"input">, "value" | "onChange"> {
  /** Optional controlled search query override. */
  value?: string;
  /** Optional callback invoked when the input query changes. */
  onValueChange?: (value: string) => void;
}

export function CommandInput({
  className,
  placeholder = "Type a command or search...",
  value,
  onValueChange,
  onKeyDown,
  ref,
  ...props
}: CommandInputProps) {
  const { query, setQuery, moveActive, selectActive } = useCommandContext();
  const displayValue = value ?? query;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setQuery(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectActive();
    }
    onKeyDown?.(event);
  };

  const innerInputRef = React.useRef<HTMLInputElement | null>(null);
  const assignRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      innerInputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
    },
    [ref],
  );

  React.useEffect(() => {
    innerInputRef.current?.focus();
  }, []);

  return (
    <div className="flex items-center gap-2.5 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3.5 py-2.5">
      <SearchIcon size={16} className="shrink-0 text-[var(--nb-muted)]" />
      <input
        ref={assignRef}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        value={displayValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          "w-full bg-transparent text-base sm:text-sm text-[var(--nb-fg)] focus-visible:outline-none",
          "placeholder:text-[var(--nb-muted)]",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export type CommandListProps = React.ComponentPropsWithRef<"div">;

export function CommandList({
  className,
  children,
  ref,
  ...props
}: CommandListProps) {
  return (
    <div
      ref={ref}
      role="listbox"
      className={cn("max-h-72 overflow-y-auto p-1.5", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CommandGroupProps extends React.ComponentPropsWithRef<"div"> {
  /** Optional heading rendered above the grouped commands. */
  heading?: React.ReactNode;
}

export function CommandGroup({
  className,
  heading,
  children,
  ref,
  ...props
}: CommandGroupProps) {
  return (
    <div
      ref={ref}
      role="group"
      className={cn("py-1", className)}
      {...props}
    >
      {heading && (
        <div className="nb-font-display px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {heading}
        </div>
      )}
      {children}
    </div>
  );
}

export interface CommandItemProps
  extends Omit<React.ComponentPropsWithRef<"button">, "onSelect"> {
  /** Optional text value used for filtering. Defaults to extracted text content. */
  value?: string;
  /** Callback fired when the item is selected via click or Enter. */
  onSelect?: () => void;
  /** Optional keyboard shortcut hint rendered on the right edge. */
  shortcut?: React.ReactNode;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join(" ");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

export function CommandItem({
  className,
  value,
  disabled = false,
  onSelect,
  onClick,
  onMouseEnter,
  shortcut,
  children,
  ref,
  ...props
}: CommandItemProps) {
  const id = React.useId();
  const { query, activeId, setActiveId, registerItem, closeMenu } =
    useCommandContext();

  const label = value ?? extractText(children).trim();
  const isMatch = matchesQuery(query, label);

  React.useEffect(() => {
    return registerItem({
      id,
      label,
      disabled,
      onSelect,
    });
  }, [registerItem, id, label, disabled, onSelect]);

  if (!isMatch) {
    return null;
  }

  const isActive = activeId === id;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onSelect?.();
    onClick?.(event);
    closeMenu();
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      setActiveId(id);
    }
    onMouseEnter?.(event);
  };

  return (
    <button
      ref={ref}
      type="button"
      role="option"
      aria-selected={isActive}
      data-command-item=""
      data-active={isActive ? "true" : "false"}
      disabled={disabled}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]",
        "text-[var(--nb-fg)]",
        isActive && "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2 truncate">
        {children}
      </span>
      {shortcut && (
        <span className="nb-font-mono shrink-0 text-[11px] opacity-80">
          {shortcut}
        </span>
      )}
    </button>
  );
}

export type CommandEmptyProps = React.ComponentPropsWithRef<"div">;

export function CommandEmpty({
  className,
  children = "No matching commands.",
  ref,
  ...props
}: CommandEmptyProps) {
  const { query, items } = useCommandContext();
  const hasMatch = items.some((item) => matchesQuery(query, item.label));

  if (hasMatch) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={cn(
        "px-3 py-6 text-center text-xs text-[var(--nb-muted)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type CommandSeparatorProps = React.ComponentPropsWithRef<"div">;

export function CommandSeparator({
  className,
  ref,
  ...props
}: CommandSeparatorProps) {
  return (
    <div
      ref={ref}
      role="separator"
      className={cn("my-1 h-[2px] bg-[var(--nb-border)] opacity-30", className)}
      {...props}
    />
  );
}
