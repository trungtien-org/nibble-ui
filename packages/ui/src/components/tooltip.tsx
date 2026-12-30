/**
 * @registry
 * name="tooltip"
 * type="ui"
 * title="Tooltip"
 * description="Crisp pixel tooltip powered by Base UI with composable primitives and a SimpleTooltip convenience wrapper."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "../lib/cn";

export const Tooltip = BaseTooltip.Root;
export const TooltipPortal = BaseTooltip.Portal;

export interface TooltipProviderProps
  extends React.ComponentPropsWithoutRef<typeof BaseTooltip.Provider> {}

export function TooltipProvider({
  delay = 200,
  ...props
}: TooltipProviderProps) {
  return <BaseTooltip.Provider delay={delay} {...props} />;
}

export interface TooltipTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseTooltip.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function TooltipTrigger({
  className,
  ref,
  ...props
}: TooltipTriggerProps) {
  return (
    <BaseTooltip.Trigger ref={ref} className={cn(className)} {...props} />
  );
}

export interface TooltipPositionerProps
  extends React.ComponentPropsWithoutRef<typeof BaseTooltip.Positioner> {
  ref?: React.Ref<HTMLDivElement>;
}

export function TooltipPositioner({
  className,
  sideOffset = 6,
  ref,
  ...props
}: TooltipPositionerProps) {
  return (
    <BaseTooltip.Positioner
      ref={ref}
      sideOffset={sideOffset}
      className={cn("z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nb-accent)]", className)}
      {...props}
    />
  );
}

export interface TooltipPopupProps
  extends React.ComponentPropsWithoutRef<typeof BaseTooltip.Popup> {
  ref?: React.Ref<HTMLDivElement>;
}

export function TooltipPopup({
  className,
  ref,
  ...props
}: TooltipPopupProps) {
  return (
    <BaseTooltip.Popup
      ref={ref}
      className={cn(
        "nb-surface nb-popover-popup nb-font-display z-50 max-w-xs px-2.5 py-1",
        "bg-[var(--nb-fg)]! text-[var(--nb-bg)]! border-2 border-[var(--nb-border)]",
        "shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
        "text-xs font-bold leading-snug tracking-wide outline-none",
        className,
      )}
      {...props}
    />
  );
}

export interface SimpleTooltipProps {
  /** Content displayed inside the tooltip popup. */
  content: React.ReactNode;
  /** Preferred side of the anchor element. Defaults to "top". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment along the anchor edge. Defaults to "center". */
  align?: "start" | "center" | "end";
  /** Offset in pixels from the anchor element. Defaults to 6. */
  sideOffset?: number;
  /** Hover delay in milliseconds. Defaults to 200. */
  delay?: number;
  /** Trigger element rendered directly via Base UI's render prop. */
  children: React.ReactElement;
  /** Optional class name applied to TooltipPopup. */
  className?: string;
}

export function SimpleTooltip({
  content,
  side = "top",
  align = "center",
  sideOffset = 6,
  delay = 200,
  children,
  className,
}: SimpleTooltipProps) {
  return (
    <TooltipProvider delay={delay}>
      <Tooltip>
        <TooltipTrigger delay={delay} render={children} />
        <TooltipPortal>
          <TooltipPositioner side={side} align={align} sideOffset={sideOffset}>
            <TooltipPopup className={className}>{content}</TooltipPopup>
          </TooltipPositioner>
        </TooltipPortal>
      </Tooltip>
    </TooltipProvider>
  );
}
