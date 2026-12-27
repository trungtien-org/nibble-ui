/**
 * @registry
 * name="app-shell"
 * type="block"
 * title="App Shell"
 * description="Responsive pixel application shell with collapsible icon-rail sidebar, mobile drawer, topbar slots, and contained embed mode for previews."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExternalLinkIcon,
  MenuIcon,
} from "../icons";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";

export interface AppShellNavItem {
  id: string;
  label: string;
  href?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
  external?: boolean;
}

export interface AppShellNavGroup {
  id?: string;
  label?: string;
  items: AppShellNavItem[];
}

export interface AppShellProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  brand?: React.ReactNode;
  brandHref?: string;
  onBrandClick?: () => void;
  navGroups: AppShellNavGroup[];
  activeId?: string;
  defaultActiveId?: string;
  activeHref?: string;
  onSelectNav?: (item: AppShellNavItem) => void;
  onNavigate?: (item: AppShellNavItem) => void;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  defaultMobileOpen?: boolean;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  contained?: boolean;
  collapseLabel?: string;
  expandLabel?: string;
  menuLabel?: string;
  closeMenuLabel?: string;
  navAriaLabel?: string;
  children?: React.ReactNode;
}

interface SidebarContentProps {
  brand?: React.ReactNode;
  brandHref?: string;
  onBrandClick?: () => void;
  navGroups: AppShellNavGroup[];
  resolvedActiveId?: string;
  resolvedActiveHref?: string;
  collapsed: boolean;
  isDrawer?: boolean;
  sidebarFooter?: React.ReactNode;
  collapseLabel: string;
  expandLabel: string;
  closeMenuLabel: string;
  navAriaLabel: string;
  onItemClick: (item: AppShellNavItem, e: React.MouseEvent) => void;
  onToggleCollapse: () => void;
  onCloseDrawer: () => void;
}

function SidebarContent({
  brand,
  brandHref,
  onBrandClick,
  navGroups,
  resolvedActiveId,
  resolvedActiveHref,
  collapsed,
  isDrawer = false,
  sidebarFooter,
  collapseLabel,
  expandLabel,
  closeMenuLabel,
  navAriaLabel,
  onItemClick,
  onToggleCollapse,
  onCloseDrawer,
}: SidebarContentProps) {
  const showLabels = isDrawer || !collapsed;

  const brandInner = (
    <div
      className={cn(
        "flex items-center gap-2 min-w-0 font-bold text-sm tracking-tight nb-font-display",
        !showLabels && "justify-center",
      )}
    >
      {brand ?? <span className="truncate">APP</span>}
    </div>
  );

  return (
    <div className="flex flex-col h-full min-h-0 bg-[var(--nb-surface)] text-[var(--nb-fg)]">
      {/* Sidebar Brand Header */}
      <div
        className={cn(
          "flex items-center gap-2 h-12 px-3 shrink-0 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]",
          showLabels ? "justify-between" : "justify-center px-1.5",
        )}
      >
        {brandHref ? (
          <a
            href={brandHref}
            onClick={(e) => {
              if (onBrandClick) {
                e.preventDefault();
                onBrandClick();
              }
            }}
            className="min-w-0 flex-1 no-underline text-inherit hover:text-[var(--nb-accent)] transition-colors"
          >
            {brandInner}
          </a>
        ) : onBrandClick ? (
          <button
            type="button"
            onClick={onBrandClick}
            className="min-w-0 flex-1 text-left bg-transparent border-0 p-0 text-inherit cursor-pointer hover:text-[var(--nb-accent)]"
          >
            {brandInner}
          </button>
        ) : (
          <div className="min-w-0 flex-1">{brandInner}</div>
        )}

        {isDrawer ? (
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label={closeMenuLabel}
            className="nb-btn inline-flex items-center justify-center w-7 h-7 shrink-0 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)]"
          >
            <CloseIcon size={14} />
          </button>
        ) : null}
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label={navAriaLabel}
        className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4 min-h-0"
      >
        {navGroups.map((group, groupIndex) => (
          <div key={group.id ?? group.label ?? `group-${groupIndex}`} className="space-y-1">
            {group.label && showLabels ? (
              <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)] truncate">
                {group.label}
              </div>
            ) : null}
            {!showLabels && groupIndex > 0 ? (
              <div
                aria-hidden="true"
                className="mx-2 my-2 border-t-2 border-[var(--nb-border)] opacity-30"
              />
            ) : null}

            <ul className="list-none m-0 p-0 space-y-1">
              {group.items.map((item) => {
                const isActive =
                  (resolvedActiveId !== undefined && item.id === resolvedActiveId) ||
                  (resolvedActiveId === undefined &&
                    resolvedActiveHref !== undefined &&
                    item.href === resolvedActiveHref);

                const itemClassName = cn(
                  "nb-btn w-full flex items-center gap-2.5 text-xs font-medium no-underline border-2 transition-colors",
                  showLabels ? "px-2.5 py-2 justify-start" : "px-0 py-2 justify-center",
                  isActive
                    ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)] border-[var(--nb-border)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                    : "bg-transparent text-[var(--nb-fg)] border-transparent hover:bg-[var(--nb-surface-alt)] hover:border-[var(--nb-border)]",
                  item.disabled && "opacity-50 pointer-events-none",
                );

                const inner = (
                  <>
                    {item.icon ? (
                      <span className="shrink-0 inline-flex items-center justify-center">
                        {item.icon}
                      </span>
                    ) : !showLabels ? (
                      <span className="shrink-0 text-[11px] font-bold uppercase nb-font-display">
                        {item.label.slice(0, 2)}
                      </span>
                    ) : null}
                    {showLabels ? (
                      <>
                        <span className="flex-1 truncate text-left">{item.label}</span>
                        {item.badge !== undefined ? (
                          <span
                            className={cn(
                              "shrink-0 px-1.5 py-0.5 text-[10px] font-bold leading-none border border-[var(--nb-border)]",
                              isActive
                                ? "bg-[var(--nb-surface)] text-[var(--nb-fg)]"
                                : "bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
                            )}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                        {item.external ? (
                          <ExternalLinkIcon size={12} className="shrink-0 opacity-75" />
                        ) : null}
                      </>
                    ) : null}
                  </>
                );

                return (
                  <li key={item.id}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noreferrer noopener" : undefined}
                        aria-current={isActive ? "page" : undefined}
                        aria-disabled={item.disabled || undefined}
                        title={!showLabels ? item.label : undefined}
                        onClick={(e) => onItemClick(item, e)}
                        className={itemClassName}
                      >
                        {inner}
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled={item.disabled}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={!showLabels ? item.label : undefined}
                        title={!showLabels ? item.label : undefined}
                        onClick={(e) => onItemClick(item, e)}
                        className={cn(itemClassName, "cursor-pointer")}
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer + Desktop Collapse Toggle */}
      <div className="shrink-0 border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-2 space-y-2">
        {sidebarFooter && showLabels ? (
          <div className="min-w-0 text-xs">{sidebarFooter}</div>
        ) : null}
        {!isDrawer ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? expandLabel : collapseLabel}
            aria-expanded={!collapsed}
            data-testid="app-shell-collapse-btn"
            className={cn(
              "nb-btn w-full flex items-center gap-2 px-2 py-1.5 text-xs font-bold border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)]",
              showLabels ? "justify-between" : "justify-center",
            )}
          >
            {showLabels ? <span className="truncate">{collapseLabel}</span> : null}
            {collapsed ? (
              <ChevronRightIcon size={14} className="shrink-0" />
            ) : (
              <ChevronLeftIcon size={14} className="shrink-0" />
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function AppShell({
  brand,
  brandHref,
  onBrandClick,
  navGroups,
  activeId,
  defaultActiveId,
  activeHref,
  onSelectNav,
  onNavigate,
  headerLeft,
  headerRight,
  sidebarFooter,
  defaultCollapsed = false,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  defaultMobileOpen = false,
  mobileOpen: controlledMobileOpen,
  onMobileOpenChange,
  contained = false,
  collapseLabel = "Collapse",
  expandLabel = "Expand sidebar",
  menuLabel = "Open menu",
  closeMenuLabel = "Close menu",
  navAriaLabel = "Primary navigation",
  className,
  children,
  ...rest
}: AppShellProps) {
  const { playSound } = usePixelSound();

  const [internalCollapsed, setInternalCollapsed] = React.useState(defaultCollapsed);
  const [internalMobileOpen, setInternalMobileOpen] = React.useState(defaultMobileOpen);
  const [internalActiveId, setInternalActiveId] = React.useState<string | undefined>(
    defaultActiveId,
  );

  const isCollapsed = controlledCollapsed ?? internalCollapsed;
  const isMobileOpen = controlledMobileOpen ?? internalMobileOpen;
  const resolvedActiveId = activeId ?? (activeHref === undefined ? internalActiveId : undefined);

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (controlledCollapsed === undefined) setInternalCollapsed(next);
      onCollapsedChange?.(next);
    },
    [controlledCollapsed, onCollapsedChange],
  );

  const setMobileOpen = React.useCallback(
    (next: boolean) => {
      if (controlledMobileOpen === undefined) setInternalMobileOpen(next);
      onMobileOpenChange?.(next);
    },
    [controlledMobileOpen, onMobileOpenChange],
  );

  const handleToggleCollapse = React.useCallback(() => {
    playSound("toggle");
    setCollapsed(!isCollapsed);
  }, [isCollapsed, playSound, setCollapsed]);

  const handleOpenDrawer = React.useCallback(() => {
    playSound("open");
    setMobileOpen(true);
  }, [playSound, setMobileOpen]);

  const handleCloseDrawer = React.useCallback(() => {
    playSound("close");
    setMobileOpen(false);
  }, [playSound, setMobileOpen]);

  const handleItemClick = React.useCallback(
    (item: AppShellNavItem, e: React.MouseEvent) => {
      if (item.disabled) {
        e.preventDefault();
        return;
      }
      playSound("click");
      if (item.href && (onSelectNav || onNavigate) && !item.external) {
        e.preventDefault();
      }
      if (activeId === undefined) {
        setInternalActiveId(item.id);
      }
      onSelectNav?.(item);
      onNavigate?.(item);
      if (isMobileOpen) {
        setMobileOpen(false);
      }
    },
    [activeId, isMobileOpen, onNavigate, onSelectNav, playSound, setMobileOpen],
  );

  React.useEffect(() => {
    if (!isMobileOpen || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseDrawer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleCloseDrawer, isMobileOpen]);

  const desktopSidebarVisibility = contained
    ? "hidden @2xl:flex"
    : "hidden md:flex";
  const mobileMenuVisibility = contained
    ? "inline-flex @2xl:hidden"
    : "inline-flex md:hidden";
  const drawerPositionClass = contained ? "absolute" : "fixed";
  const drawerContainerVisibility = contained ? "@2xl:hidden" : "md:hidden";

  return (
    <div
      data-slot="app-shell"
      data-contained={contained ? "true" : "false"}
      data-collapsed={isCollapsed ? "true" : "false"}
      className={cn(
        "relative flex w-full min-w-0 bg-[var(--nb-bg)] text-[var(--nb-fg)]",
        contained
          ? "@container nb-frame overflow-hidden h-[460px] min-h-[340px]"
          : "min-h-screen",
        className,
      )}
      {...rest}
    >
      {/* Desktop Collapsible Sidebar */}
      <aside
        data-slot="app-shell-sidebar"
        data-collapsed={isCollapsed ? "true" : "false"}
        className={cn(
          desktopSidebarVisibility,
          "flex-col shrink-0 border-r-2 border-[var(--nb-border)] transition-[width] duration-150",
          isCollapsed ? "w-14" : "w-56",
        )}
      >
        <SidebarContent
          brand={brand}
          brandHref={brandHref}
          onBrandClick={onBrandClick}
          navGroups={navGroups}
          resolvedActiveId={resolvedActiveId}
          resolvedActiveHref={activeHref}
          collapsed={isCollapsed}
          sidebarFooter={sidebarFooter}
          collapseLabel={collapseLabel}
          expandLabel={expandLabel}
          closeMenuLabel={closeMenuLabel}
          navAriaLabel={navAriaLabel}
          onItemClick={handleItemClick}
          onToggleCollapse={handleToggleCollapse}
          onCloseDrawer={handleCloseDrawer}
        />
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen ? (
        <div
          data-slot="app-shell-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={navAriaLabel}
          className={cn(drawerPositionClass, "inset-0 z-50 flex", drawerContainerVisibility)}
        >
          <button
            type="button"
            aria-label={closeMenuLabel}
            onClick={handleCloseDrawer}
            className="absolute inset-0 bg-black/50 border-0 p-0 m-0 cursor-pointer"
          />
          <aside className="relative z-10 flex flex-col w-64 max-w-[82%] h-full border-r-2 border-[var(--nb-border)] shadow-[6px_0_0_0_var(--nb-shadow-color)]">
            <SidebarContent
              brand={brand}
              brandHref={brandHref}
              onBrandClick={onBrandClick}
              navGroups={navGroups}
              resolvedActiveId={resolvedActiveId}
              resolvedActiveHref={activeHref}
              collapsed={false}
              isDrawer
              sidebarFooter={sidebarFooter}
              collapseLabel={collapseLabel}
              expandLabel={expandLabel}
              closeMenuLabel={closeMenuLabel}
              navAriaLabel={navAriaLabel}
              onItemClick={handleItemClick}
              onToggleCollapse={handleToggleCollapse}
              onCloseDrawer={handleCloseDrawer}
            />
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex flex-col flex-1 min-w-0 min-h-0">
        {/* Topbar */}
        <header
          data-slot="app-shell-header"
          className="h-12 shrink-0 flex items-center justify-between gap-2 px-3 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface)]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleOpenDrawer}
              aria-label={menuLabel}
              aria-expanded={isMobileOpen}
              data-testid="app-shell-menu-btn"
              className={cn(
                mobileMenuVisibility,
                "nb-btn items-center justify-center w-8 h-8 shrink-0 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]",
              )}
            >
              <MenuIcon size={16} />
            </button>
            {headerLeft ? (
              <div className="flex items-center gap-2 min-w-0 truncate text-sm font-bold nb-font-display">
                {headerLeft}
              </div>
            ) : (
              <div
                className={cn(
                  mobileMenuVisibility,
                  "items-center gap-2 min-w-0 truncate text-sm font-bold nb-font-display",
                )}
              >
                {brand}
              </div>
            )}
          </div>
          {headerRight ? (
            <div className="flex items-center gap-2 shrink-0">{headerRight}</div>
          ) : null}
        </header>

        {/* Main Content Viewport */}
        <main
          data-slot="app-shell-main"
          className="flex-1 min-w-0 min-h-0 overflow-y-auto p-3 sm:p-4"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
