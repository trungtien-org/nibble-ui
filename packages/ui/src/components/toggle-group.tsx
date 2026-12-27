/**
 * @registry
 * name="toggle-group"
 * type="ui"
 * title="Toggle Group"
 * description="Accessible single or multi-select pixel toggle group powered by Base UI with optional 8-bit toggle FX."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export type ToggleSize = "sm" | "md";

interface ToggleGroupContextValue {
  size: ToggleSize;
  sound: boolean;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: "md",
  sound: true,
});

export interface ToggleGroupProps<Value extends string = string>
  extends React.ComponentPropsWithoutRef<typeof BaseToggleGroup<Value>> {
  /** Size preset inherited by child Toggle buttons. Defaults to "md". */
  size?: ToggleSize;
  /** Plays the 8-bit toggle sound when NibbleProvider soundEnabled is true. */
  sound?: boolean;
  /** Ref forwarded to the group container element. */
  ref?: React.Ref<HTMLDivElement>;
}

export function ToggleGroup<Value extends string = string>({
  className,
  size = "md",
  sound = true,
  children,
  ref,
  ...props
}: ToggleGroupProps<Value>) {
  const contextValue = React.useMemo<ToggleGroupContextValue>(
    () => ({ size, sound }),
    [size, sound],
  );

  return (
    <ToggleGroupContext.Provider value={contextValue}>
      <BaseToggleGroup<Value>
        ref={ref}
        data-size={size}
        className={cn(
          "nb-surface bg-[var(--nb-surface-alt)]! inline-flex flex-wrap items-center gap-1 p-1",
          className,
        )}
        {...props}
      >
        {children}
      </BaseToggleGroup>
    </ToggleGroupContext.Provider>
  );
}

const SIZE_CLASSES: Record<ToggleSize, string> = {
  sm: "h-7 px-2.5 text-xs",
  md: "h-9 px-3.5 text-sm",
};

export interface ToggleProps<Value extends string = string>
  extends React.ComponentPropsWithoutRef<typeof BaseToggle<Value>> {
  /** Overrides the size preset inherited from ToggleGroup. */
  size?: ToggleSize;
  /** Overrides whether to play the 8-bit toggle sound on press. */
  sound?: boolean;
  /** Ref forwarded to the toggle button element. */
  ref?: React.Ref<HTMLButtonElement>;
}

export function Toggle<Value extends string = string>({
  className,
  size,
  sound,
  disabled = false,
  onPressedChange,
  ref,
  ...props
}: ToggleProps<Value>) {
  const ctx = React.useContext(ToggleGroupContext);
  const { playSound } = usePixelSound();
  const resolvedSize = size ?? ctx.size;
  const resolvedSound = sound ?? ctx.sound;

  const handlePressedChange: NonNullable<typeof onPressedChange> = (
    pressed,
    eventDetails,
  ) => {
    if (resolvedSound && !disabled) {
      playSound("toggle");
    }
    onPressedChange?.(pressed, eventDetails);
  };

  return (
    <BaseToggle<Value>
      ref={ref}
      disabled={disabled}
      data-size={resolvedSize}
      onPressedChange={handlePressedChange}
      className={cn(
        "nb-interactive nb-font-display inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-bold leading-none select-none",
        "border-2 border-transparent bg-transparent text-[var(--nb-muted)]",
        "hover:bg-[var(--nb-surface)]/80 hover:text-[var(--nb-fg)]",
        "data-[pressed]:bg-[var(--nb-accent)]! data-[pressed]:text-[var(--nb-accent-fg)]!",
        "data-[pressed]:border-[var(--nb-border)] data-[pressed]:shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        SIZE_CLASSES[resolvedSize],
        className,
      )}
      {...props}
    />
  );
}
