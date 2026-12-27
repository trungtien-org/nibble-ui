/**
 * @registry
 * name="tabs"
 * type="ui"
 * title="Tabs"
 * description="Accessible pixel tabs built on Base UI with distinct active tab elevation across all 5 themes."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "../lib/cn";

export interface TabsProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.Root> {
  ref?: React.Ref<HTMLDivElement>;
}

export function Tabs({ className, ref, ...props }: TabsProps) {
  return (
    <BaseTabs.Root
      ref={ref}
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  );
}

export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof BaseTabs.List> {
  ref?: React.Ref<HTMLDivElement>;
}

export function TabsList({ className, ref, ...props }: TabsListProps) {
  return (
    <BaseTabs.List
      ref={ref}
      className={cn(
        "nb-surface bg-[var(--nb-surface-alt)]! inline-flex flex-wrap items-center gap-1 p-1",
        className,
      )}
      {...props}
    />
  );
}

export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseTabs.Tab> {
  ref?: React.Ref<HTMLElement>;
}

export function TabsTrigger({ className, ref, ...props }: TabsTriggerProps) {
  return (
    <BaseTabs.Tab
      ref={ref}
      className={cn(
        "nb-font-display inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap select-none",
        "border-2 border-transparent px-3 py-1.5 text-sm font-bold leading-none",
        "text-[var(--nb-muted)] transition-colors",
        "hover:text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]/70",
        "data-[active]:bg-[var(--nb-accent)]! data-[active]:text-[var(--nb-accent-fg)]!",
        "data-[active]:border-[var(--nb-border)] data-[active]:shadow-[2px_2px_0_0_var(--nb-shadow-color)]",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}

export interface TabsContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseTabs.Panel> {
  ref?: React.Ref<HTMLDivElement>;
}

export function TabsContent({ className, ref, ...props }: TabsContentProps) {
  return (
    <BaseTabs.Panel
      ref={ref}
      className={cn(
        "mt-3 text-[var(--nb-fg)]",
        "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
