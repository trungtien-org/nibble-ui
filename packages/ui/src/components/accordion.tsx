/**
 * @registry
 * name="accordion"
 * type="ui"
 * title="Accordion"
 * description="Accessible collapsible pixel accordion powered by Base UI with rotating ChevronDownIcon and themed frames."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export interface AccordionProps
  extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Root> {
  ref?: React.Ref<HTMLDivElement>;
}

export function Accordion({ className, ref, ...props }: AccordionProps) {
  return (
    <BaseAccordion.Root
      ref={ref}
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    />
  );
}

export interface AccordionItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Item> {
  ref?: React.Ref<HTMLDivElement>;
}

export function AccordionItem({
  className,
  ref,
  ...props
}: AccordionItemProps) {
  return (
    <BaseAccordion.Item
      ref={ref}
      className={cn("nb-frame overflow-hidden bg-[var(--nb-surface)]!", className)}
      {...props}
    />
  );
}

export interface AccordionTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Trigger> {
  ref?: React.Ref<HTMLButtonElement>;
}

export function AccordionTrigger({
  className,
  children,
  ref,
  ...props
}: AccordionTriggerProps) {
  return (
    <BaseAccordion.Header className="m-0 flex">
      <BaseAccordion.Trigger
        ref={ref}
        className={cn(
          "nb-font-display group/nb-acc flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3",
          "bg-[var(--nb-surface-alt)] text-left text-sm font-bold leading-snug text-[var(--nb-fg)]",
          "transition-colors hover:bg-[var(--nb-surface)]",
          "data-[panel-open]:border-b-2 data-[panel-open]:border-[var(--nb-border)]",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55",
          "focus-visible:outline focus-visible:outline-[length:var(--nb-unit)] focus-visible:outline-[var(--nb-accent)] focus-visible:-outline-offset-2",
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1">{children}</span>
        <ChevronDownIcon
          size={14}
          className="shrink-0 text-[var(--nb-muted)] transition-transform duration-100 group-data-[panel-open]/nb-acc:rotate-180"
        />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export interface AccordionContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Panel> {
  ref?: React.Ref<HTMLDivElement>;
}

export function AccordionContent({
  className,
  children,
  ref,
  ...props
}: AccordionContentProps) {
  return (
    <BaseAccordion.Panel
      ref={ref}
      className={cn(
        "overflow-hidden bg-[var(--nb-surface)] text-sm leading-relaxed text-[var(--nb-fg)]",
        "data-[ending-style]:h-0 data-[starting-style]:h-0",
        className,
      )}
      {...props}
    >
      <div className="px-4 py-3">{children}</div>
    </BaseAccordion.Panel>
  );
}
