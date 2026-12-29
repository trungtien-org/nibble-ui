import { Badge, Button, ChevronRightIcon } from "nibble-ui";
import { PreviewStage } from "../components/ComponentDemo";
import { DocsLayout } from "../components/DocsLayout";
import { InstallTabs } from "../components/InstallTabs";
import { CATALOG_ITEMS, getCatalogItem } from "../data/catalog";
import { CORE_CSS_TOKENS, pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";

export function ComponentDetailPage({ name }: { name: string }) {
  const { locale, t } = useI18n();
  const item = getCatalogItem(name);

  if (!item) {
    return (
      <DocsLayout>
        <div className="nb-frame space-y-4 p-8 text-center">
          <Badge variant="danger">404</Badge>
          <h1 className="nb-font-display text-2xl font-bold">
            {t.detail.notFoundTitle}
          </h1>
          <p className="text-sm text-[var(--nb-muted)]">{t.detail.notFoundDesc}</p>
          <Link to="/docs/components" className="inline-block no-underline">
            <Button>{t.detail.viewCatalog}</Button>
          </Link>
        </div>
      </DocsLayout>
    );
  }

  const index = CATALOG_ITEMS.findIndex((entry) => entry.name === item.name);
  const prevItem = index > 0 ? CATALOG_ITEMS[index - 1] : undefined;
  const nextItem = index < CATALOG_ITEMS.length - 1 ? CATALOG_ITEMS[index + 1] : undefined;

  const relatedTokens = CORE_CSS_TOKENS.filter((tok) => item.tokens.includes(tok.token));

  return (
    <DocsLayout>
      <article className="space-y-9">
        {/* Breadcrumb & Header */}
        <header className="space-y-3 border-b-2 border-[var(--nb-border)]/40 pb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--nb-muted)]"
          >
            <Link to="/docs" className="hover:text-[var(--nb-fg)]">
              {t.nav.docs}
            </Link>
            <ChevronRightIcon size={12} />
            <Link
              to={item.kind === "block" ? "/docs/blocks" : "/docs/components"}
              className="hover:text-[var(--nb-fg)]"
            >
              {item.kind === "block" ? t.nav.blocks : t.nav.components}
            </Link>
            <ChevronRightIcon size={12} />
            <span className="font-bold text-[var(--nb-fg)]">{item.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="nb-font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {item.title}
            </h1>
            <Badge variant={item.kind === "block" ? "accent" : "default"}>
              {item.kind === "block" ? t.catalog.blockTag : t.catalog.baseTag}
            </Badge>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
            {pickText(item.summary, locale)}
          </p>

          <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
            <span className="nb-surface inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 break-words px-2.5 py-1.5">
              <strong className="shrink-0 text-[var(--nb-muted)]">{t.common.dependencies}:</strong>
              <span className="min-w-0 break-all font-mono">
                {item.dependencies.length ? item.dependencies.join(", ") : t.common.none}
              </span>
            </span>
            <span className="nb-surface inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 break-words px-2.5 py-1.5">
              <strong className="shrink-0 text-[var(--nb-muted)]">{t.common.registryDeps}:</strong>
              <span className="min-w-0 break-words font-mono">
                {item.registryDependencies.length
                  ? item.registryDependencies.join(", ")
                  : t.common.none}
              </span>
            </span>
          </div>
        </header>

        {/* Interactive Preview Stage */}
        <section className="space-y-3">
          <div>
            <h2 className="nb-font-display text-xl font-bold">
              {t.detail.interactiveStage}
            </h2>
            <p className="text-xs text-[var(--nb-muted)]">{t.detail.stageHint}</p>
          </div>
          <PreviewStage name={item.name} />
        </section>

        {/* Install Tabs */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.detail.installTitle}</h2>
          <InstallTabs itemName={item.name} defaultTab="shadcn" />
        </section>

        {/* Props Table */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.detail.propsTitle}</h2>
          <div className="nb-surface overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                <tr>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.propCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.typeCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.defaultCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.descCol}
                  </th>
                </tr>
              </thead>
              <tbody>
                {item.props.map((prop) => (
                  <tr key={prop.name} className="border-t border-[var(--nb-border)]/25">
                    <td className="px-3 py-2.5 font-mono font-bold text-[var(--nb-accent)]">
                      {prop.name}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[var(--nb-fg)]">
                      {prop.type}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[var(--nb-muted)]">
                      {prop.defaultValue}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--nb-muted)]">
                      {pickText(prop.description, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* CSS Tokens */}
        <section className="space-y-3">
          <h2 className="nb-font-display text-xl font-bold">{t.detail.tokensTitle}</h2>
          <div className="nb-surface overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)]">
                <tr>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.tokenCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.exampleCol}
                  </th>
                  <th className="nb-font-display px-3 py-2 font-bold uppercase">
                    {t.common.purposeCol}
                  </th>
                </tr>
              </thead>
              <tbody>
                {relatedTokens.map((tok) => (
                  <tr key={tok.token} className="border-t border-[var(--nb-border)]/25">
                    <td className="px-3 py-2 font-mono font-bold text-[var(--nb-fg)]">
                      {tok.token}
                    </td>
                    <td className="px-3 py-2 font-mono">
                      <span className="inline-flex items-center gap-1.5">
                        {tok.example.startsWith("#") && (
                          <span
                            className="inline-block h-3 w-3 border border-black/40"
                            style={{ backgroundColor: tok.example }}
                          />
                        )}
                        {tok.example}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-[var(--nb-muted)]">
                      {pickText(tok.purpose, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Prev / Next Navigation */}
        <nav className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--nb-border)]/40 pt-6">
          {prevItem ? (
            <Link to={`/docs/components/${prevItem.name}`} className="no-underline">
              <Button variant="outline" size="sm">
                ← {t.common.previous}: {prevItem.title}
              </Button>
            </Link>
          ) : (
            <span />
          )}
          {nextItem ? (
            <Link to={`/docs/components/${nextItem.name}`} className="no-underline">
              <Button variant="outline" size="sm">
                {t.common.next}: {nextItem.title} →
              </Button>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </DocsLayout>
  );
}
