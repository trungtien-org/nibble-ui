/**
 * @registry
 * name="kbd"
 * type="ui"
 * title="Kbd"
 * description="Raised mechanical pixel keycap indicator with 3D light-dark bevels."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

export const kbdVariants = cva(
  [
    "nb-font-mono inline-flex items-center justify-center whitespace-nowrap select-none",
    "font-bold leading-none text-[var(--nb-fg)] bg-[var(--nb-surface)]",
    "border-2 border-[var(--nb-border)]",
    "shadow-[inset_1px_1px_0_0_var(--nb-bevel-light),inset_-1px_-1px_0_0_var(--nb-bevel-dark),0_2px_0_0_var(--nb-shadow-color)]",
  ],
  {
    variants: {
      size: {
        sm: "min-w-5 h-5 px-1 text-[10px] border-b-[3px]",
        md: "min-w-6 h-6 px-1.5 text-xs border-b-[4px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface KbdProps
  extends React.ComponentPropsWithRef<"kbd">,
    VariantProps<typeof kbdVariants> {}

export function Kbd({ className, size = "md", ref, ...props }: KbdProps) {
  return (
    <kbd
      ref={ref}
      data-size={size ?? "md"}
      className={cn(kbdVariants({ size }), className)}
      {...props}
    />
  );
}
