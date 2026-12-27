/**
 * @registry
 * name="collapsible"
 * type="ui"
 * title="Collapsible"
 * description="Lightweight pixel disclosure container for toggling details open or closed."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

interface CollapsibleContextValue {
  open: boolean;
  disabled: boolean;
  toggle: () => void;
  triggerId: string;
  contentId: string;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

function useCollapsibleContext(component: string): CollapsibleContextValue {
  const ctx = React.useContext(CollapsibleContext);
  if (!ctx) {
    throw new Error(`<${component}> must be used within <Collapsible>.`);
  }
  return ctx;
}

export interface CollapsibleProps extends React.ComponentPropsWithRef<"div"> {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled starting open state. Defaults to false. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Prevents toggling. Defaults to false. */
  disabled?: boolean;
}

export function Collapsible({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
  children,
  ref,
  ...props
}: CollapsibleProps) {
  const { playSound } = usePixelSound();
  const baseId = React.useId();
  const triggerId = `${baseId}-trigger`;
  const contentId = `${baseId}-content`;

  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const open = isControlled ? controlledOpen : internalOpen;

  const toggle = React.useCallback(() => {
    if (disabled) return;
    const next = !open;
    if (!isControlled) {
      setInternalOpen(next);
    }
    playSound("click");
    onOpenChange?.(next);
  }, [disabled, open, isControlled, playSound, onOpenChange]);

  const contextValue = React.useMemo<CollapsibleContextValue>(
    () => ({ open, disabled, toggle, triggerId, contentId }),
    [open, disabled, toggle, triggerId, contentId],
  );

  return (
    <CollapsibleContext.Provider value={contextValue}>
      <div
        ref={ref}
        data-slot="collapsible"
        data-state={open ? "open" : "closed"}
        data-disabled={disabled ? "" : undefined}
        className={cn("w-full", className)}
        {...props}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

export type CollapsibleTriggerProps = React.ComponentPropsWithRef<"button">;

export function CollapsibleTrigger({
  type = "button",
  className,
  disabled,
  onClick,
  ref,
  ...props
}: CollapsibleTriggerProps) {
  const { open, disabled: rootDisabled, toggle, triggerId, contentId } =
    useCollapsibleContext("CollapsibleTrigger");
  const isDisabled = disabled ?? rootDisabled;

  return (
    <button
      ref={ref}
      id={triggerId}
      type={type}
      disabled={isDisabled}
      aria-expanded={open}
      aria-controls={contentId}
      data-slot="collapsible-trigger"
      data-state={open ? "open" : "closed"}
      data-disabled={isDisabled ? "" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !isDisabled) toggle();
      }}
      className={cn(
        "nb-interactive inline-flex items-center justify-between gap-2",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}

export interface CollapsibleContentProps extends React.ComponentPropsWithRef<"div"> {
  /** Keeps children mounted in DOM while hidden when closed. Defaults to false. */
  forceMount?: boolean;
}

export function CollapsibleContent({
  forceMount = false,
  className,
  children,
  ref,
  ...props
}: CollapsibleContentProps) {
  const { open, triggerId, contentId } = useCollapsibleContext("CollapsibleContent");

  return (
    <div
      ref={ref}
      id={contentId}
      role="region"
      aria-labelledby={triggerId}
      data-slot="collapsible-content"
      data-state={open ? "open" : "closed"}
      hidden={!open}
      className={cn("overflow-hidden", className)}
      {...props}
    >
      {open || forceMount ? children : null}
    </div>
  );
}
