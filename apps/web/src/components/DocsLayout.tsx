import * as React from "react";
import { Badge, ChevronDownIcon, ChevronRightIcon } from "nibble-ui";
import { BASE_COMPONENTS, SIGNATURE_BLOCKS } from "../data/catalog";
import { useI18n } from "../i18n";
import { Link, useRouter } from "../lib/router";

export function DocsLayout({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const { pathname } = useRouter();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const sidebarContent = (
    <div className="flex flex-col gap-5 text-xs">
      <div className="space-y-1.5">
        <div className="nb-font-display px-2 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
          {t.sidebar.gettingStarted}
        </div>
        <SidebarLink to="/docs" active={pathname === "/docs"}>
          {t.sidebar.overview}
        </SidebarLink>
        <SidebarLink to="/templates" active={pathname === "/templates"}>
          <span>Templates (4 Apps)</span>
          <Badge variant="accent" className="shrink-0 px-1 py-0 text-[9px]">
            NEW
          </Badge>
        </SidebarLink>
        <SidebarLink to="/docs/icons" active={pathname === "/docs/icons"}>
          {t.sidebar.pixelIcons}
        </SidebarLink>
        <SidebarLink to="/skills" active={pathname === "/skills" || pathname === "/docs/skills"}>
          <span>AI Skills &amp; MCP</span>
          <Badge variant="accent" className="shrink-0 px-1 py-0 text-[9px]">
            12
          </Badge>
        </SidebarLink>
        <SidebarLink to="/world" active={pathname === "/world"}>
          {t.sidebar.pixelWorld}
        </SidebarLink>
        <SidebarLink to="/themes" active={pathname === "/themes"}>
          {t.sidebar.themeStudio}
        </SidebarLink>
        <SidebarLink to="/releases" active={pathname === "/releases" || pathname === "/changelog"}>
          <span>Releases</span>
          <Badge variant="accent" className="shrink-0 px-1 py-0 text-[9px]">
            v0.15
          </Badge>
        </SidebarLink>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between px-2">
          <Link
            to="/docs/components"
            className="nb-font-display text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] hover:text-[var(--nb-fg)]"
          >
            {t.sidebar.baseComponents}
          </Link>
        </div>
        {BASE_COMPONENTS.map((item) => (
          <SidebarLink
            key={item.name}
            to={`/docs/components/${item.name}`}
            active={pathname === `/docs/components/${item.name}`}
          >
            <span className="truncate">{item.title}</span>
            {item.isNew ? (
              <Badge variant="accent" className="shrink-0 px-1 py-0 text-[9px]">
                NEW
              </Badge>
            ) : null}
          </SidebarLink>
        ))}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between px-2">
          <Link
            to="/docs/blocks"
            className="nb-font-display text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)] hover:text-[var(--nb-fg)]"
          >
            {t.sidebar.signatureBlocks}
          </Link>
        </div>
        {SIGNATURE_BLOCKS.map((item) => (
          <SidebarLink
            key={item.name}
            to={`/docs/components/${item.name}`}
            active={pathname === `/docs/components/${item.name}`}
          >
            <span className="truncate">{item.title}</span>
            {item.isNew ? (
              <Badge variant="accent" className="shrink-0 px-1 py-0 text-[9px]">
                NEW
              </Badge>
            ) : null}
          </SidebarLink>
        ))}
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:py-8">
      {/* Mobile collapsible sidebar */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="nb-surface nb-interactive flex w-full items-center justify-between px-3 py-2 text-xs font-bold uppercase"
          aria-expanded={drawerOpen}
        >
          <span className="nb-font-display">{t.nav.docs} Menu</span>
          {drawerOpen ? <ChevronDownIcon size={14} /> : <ChevronRightIcon size={14} />}
        </button>
        {drawerOpen && (
          <nav
            aria-label="Mobile documentation navigation"
            className="nb-surface mt-2 p-3"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) {
                setDrawerOpen(false);
              }
            }}
          >
            {sidebarContent}
          </nav>
        )}
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-24 p-1">
          <div className="nb-surface max-h-[calc(100dvh-7.5rem)] overflow-y-auto p-3">
            {sidebarContent}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

function SidebarLink({
  to,
  active,
  children,
}: {
  to: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center justify-between gap-2 border-2 px-2.5 py-1.5 font-medium no-underline transition-colors ${
        active
          ? "border-[var(--nb-border)] bg-[var(--nb-accent)] font-bold text-[var(--nb-accent-fg)]"
          : "border-transparent text-[var(--nb-fg)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]"
      }`}
    >
      {children}
    </Link>
  );
}
