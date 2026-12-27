/**
 * @registry
 * name="card"
 * type="ui"
 * title="Card"
 * description="Multi-era pixel card container with default, elevated, and flat frame variants plus header, content, and footer slots."
 * dependencies="class-variance-authority,clsx,tailwind-merge"
 * registryDependencies="nibble-styles"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

export const cardVariants = cva("flex flex-col text-[var(--nb-fg)]", {
  variants: {
    variant: {
      default: "nb-surface",
      elevated: "nb-frame",
      flat: "bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border)]",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface CardProps
  extends React.ComponentPropsWithRef<"div">,
    VariantProps<typeof cardVariants> {}

export function Card({ className, variant = "default", ref, ...props }: CardProps) {
  return (
    <div
      ref={ref}
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant }), className)}
      {...props}
    />
  );
}

export type CardHeaderProps = React.ComponentPropsWithRef<"div">;

export function CardHeader({ className, ref, ...props }: CardHeaderProps) {
  return (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1.5 px-5 pt-5 pb-3", className)}
      {...props}
    />
  );
}

export type CardTitleProps = React.ComponentPropsWithRef<"h3">;

export function CardTitle({ className, ref, ...props }: CardTitleProps) {
  return (
    <h3
      ref={ref}
      className={cn(
        "nb-font-display text-lg font-bold leading-snug tracking-tight text-[var(--nb-fg)]",
        className,
      )}
      {...props}
    />
  );
}

export type CardDescriptionProps = React.ComponentPropsWithRef<"p">;

export function CardDescription({ className, ref, ...props }: CardDescriptionProps) {
  return (
    <p
      ref={ref}
      className={cn("text-sm leading-relaxed text-[var(--nb-muted)]", className)}
      {...props}
    />
  );
}

export type CardContentProps = React.ComponentPropsWithRef<"div">;

export function CardContent({ className, ref, ...props }: CardContentProps) {
  return <div ref={ref} className={cn("px-5 py-3 flex-1", className)} {...props} />;
}

export type CardFooterProps = React.ComponentPropsWithRef<"div">;

export function CardFooter({ className, ref, ...props }: CardFooterProps) {
  return (
    <div
      ref={ref}
      className={cn("flex items-center gap-2 px-5 pt-3 pb-5", className)}
      {...props}
    />
  );
}
