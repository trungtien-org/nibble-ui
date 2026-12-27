/**
 * @registry
 * name="breadcrumb"
 * type="ui"
 * title="Breadcrumb"
 * description="Semantic pixel breadcrumb navigation trail with crisp ChevronRight separators and current-page indicator."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,pixel-icons"
 */

import * as React from "react";
import { ChevronRightIcon } from "../icons/PixelIcon";
import { cn } from "../lib/cn";

export type BreadcrumbProps = React.ComponentPropsWithRef<"nav">;

export function Breadcrumb({ className, ref, ...props }: BreadcrumbProps) {
  return (
    <nav
      ref={ref}
      aria-label="Breadcrumb"
      data-slot="breadcrumb"
      className={cn("w-full", className)}
      {...props}
    />
  );
}

export type BreadcrumbListProps = React.ComponentPropsWithRef<"ol">;

export function BreadcrumbList({
  className,
  ref,
  ...props
}: BreadcrumbListProps) {
  return (
    <ol
      ref={ref}
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[var(--nb-muted)]",
        className,
      )}
      {...props}
    />
  );
}

export type BreadcrumbItemProps = React.ComponentPropsWithRef<"li">;

export function BreadcrumbItem({
  className,
  ref,
  ...props
}: BreadcrumbItemProps) {
  return (
    <li
      ref={ref}
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

export type BreadcrumbLinkProps = React.ComponentPropsWithRef<"a">;

export function BreadcrumbLink({
  className,
  ref,
  ...props
}: BreadcrumbLinkProps) {
  return (
    <a
      ref={ref}
      data-slot="breadcrumb-link"
      className={cn(
        "nb-font-display font-bold tracking-wide text-[var(--nb-muted)] transition-colors",
        "hover:text-[var(--nb-accent)] hover:underline underline-offset-4",
        className,
      )}
      {...props}
    />
  );
}

export type BreadcrumbSeparatorProps = React.ComponentPropsWithRef<"li">;

export function BreadcrumbSeparator({
  children,
  className,
  ref,
  ...props
}: BreadcrumbSeparatorProps) {
  return (
    <li
      ref={ref}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      className={cn(
        "inline-flex items-center text-[var(--nb-muted)] opacity-75",
        className,
      )}
      {...props}
    >
      {children ?? <ChevronRightIcon size={12} />}
    </li>
  );
}

export type BreadcrumbPageProps = React.ComponentPropsWithRef<"span">;

export function BreadcrumbPage({
  className,
  ref,
  ...props
}: BreadcrumbPageProps) {
  return (
    <span
      ref={ref}
      role="link"
      aria-disabled="true"
      aria-current="page"
      data-slot="breadcrumb-page"
      className={cn(
        "nb-font-display font-bold tracking-wide text-[var(--nb-fg)]",
        className,
      )}
      {...props}
    />
  );
}
