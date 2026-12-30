/**
 * @registry
 * name="input-group"
 * type="ui"
 * title="Input Group"
 * description="Combine icons, prefixes, units, and action buttons inside one unified pixel input frame."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-provider"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type InputGroupSize = "sm" | "md" | "lg";

interface InputGroupContextValue {
  size: InputGroupSize;
  invalid: boolean;
  disabled: boolean;
}

const InputGroupContext = React.createContext<InputGroupContextValue>({
  size: "md",
  invalid: false,
  disabled: false,
});

const SIZE_CLASSES: Record<InputGroupSize, string> = {
  sm: "h-9 sm:h-8 text-base sm:text-xs",
  md: "h-10 text-base sm:text-sm",
  lg: "h-12 text-base",
};

export interface InputGroupProps extends React.ComponentPropsWithRef<"div"> {
  /** Shared height & typography scale. Defaults to "md". */
  size?: InputGroupSize;
  /** Highlights the unified pixel border with --nb-danger. */
  invalid?: boolean;
  /** Disables nested inputs/buttons and dims the frame. */
  disabled?: boolean;
}

export function InputGroup({
  size = "md",
  invalid = false,
  disabled = false,
  className,
  children,
  ref,
  ...props
}: InputGroupProps) {
  const ctx = React.useMemo(() => ({ size, invalid, disabled }), [size, invalid, disabled]);

  return (
    <InputGroupContext.Provider value={ctx}>
      <div
        ref={ref}
        role="group"
        data-slot="input-group"
        data-size={size}
        data-invalid={invalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        className={cn(
          "nb-inset flex w-full min-w-0 items-stretch overflow-hidden transition-colors",
          SIZE_CLASSES[size],
          invalid
            ? "[--nb-border:var(--nb-danger)] focus-within:border-[var(--nb-danger)] focus-within:outline focus-within:outline-[length:var(--nb-unit)] focus-within:outline-[var(--nb-danger)] focus-within:outline-offset-2"
            : "focus-within:border-[var(--nb-accent)] focus-within:outline focus-within:outline-[length:var(--nb-unit)] focus-within:outline-[var(--nb-accent)] focus-within:outline-offset-2",
          disabled && "cursor-not-allowed opacity-55",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </InputGroupContext.Provider>
  );
}

export interface InputGroupAddonProps extends React.ComponentPropsWithRef<"div"> {
  /** Placement edge inside the group with matching pixel divider. Defaults to "start". */
  align?: "start" | "end";
}

export function InputGroupAddon({
  align = "start",
  className,
  ref,
  ...props
}: InputGroupAddonProps) {
  return (
    <div
      ref={ref}
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "flex shrink-0 items-center gap-1.5 px-2.5",
        "bg-[var(--nb-surface-alt)] text-[var(--nb-muted)]",
        align === "start"
          ? "border-r-[length:var(--nb-border-width)] border-[var(--nb-border)]"
          : "border-l-[length:var(--nb-border-width)] border-[var(--nb-border)]",
        className,
      )}
      {...props}
    />
  );
}

export type InputGroupInputProps = React.ComponentPropsWithRef<"input">;

export function InputGroupInput({
  className,
  disabled,
  type = "text",
  ref,
  ...props
}: InputGroupInputProps) {
  const ctx = React.useContext(InputGroupContext);
  const isDisabled = disabled ?? ctx.disabled;

  return (
    <input
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-invalid={props["aria-invalid"] ?? (ctx.invalid ? true : undefined)}
      data-slot="input-group-input"
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent px-3 text-[var(--nb-fg)]",
        "font-mono placeholder:text-[var(--nb-muted)] placeholder:opacity-80",
        "outline-none! disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

export interface InputGroupButtonProps extends React.ComponentPropsWithRef<"button"> {
  /** Visual fill style inside the frame. Defaults to "ghost". */
  variant?: "ghost" | "accent" | "surface";
}

const BUTTON_VARIANT_CLASSES = {
  ghost: "bg-transparent text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]",
  surface: "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]",
  accent: "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] hover:brightness-105",
};

export function InputGroupButton({
  type = "button",
  variant = "ghost",
  disabled,
  className,
  ref,
  ...props
}: InputGroupButtonProps) {
  const ctx = React.useContext(InputGroupContext);
  const isDisabled = disabled ?? ctx.disabled;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      data-slot="input-group-button"
      data-variant={variant}
      className={cn(
        "nb-interactive inline-flex h-full shrink-0 items-center justify-center gap-1.5 px-3 font-bold",
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--nb-accent)]",
        BUTTON_VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}

export type InputGroupTextProps = React.ComponentPropsWithRef<"span">;

export function InputGroupText({ className, ref, ...props }: InputGroupTextProps) {
  return (
    <span
      ref={ref}
      data-slot="input-group-text"
      className={cn("whitespace-nowrap font-mono text-[var(--nb-muted)] select-none", className)}
      {...props}
    />
  );
}
