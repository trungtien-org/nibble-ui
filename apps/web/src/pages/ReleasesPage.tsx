import * as React from "react";
import {
  Badge,
  Button,
  ChevronRightIcon,
  GithubIcon,
  Input,
  SearchIcon,
  SparklesIcon,
} from "nibble-ui";
import { DocsLayout } from "../components/DocsLayout";
import {
  RELEASES_DATA,
  RELEASE_CATEGORY_META,
  type ReleaseCategory,
} from "../data/releases";
import { pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";

const GITHUB_RELEASES_URL = "https://github.com/trungtien-org/nibble-ui/releases";

const CATEGORY_ORDER: readonly ("all" | ReleaseCategory)[] = [
  "all",
  "components",
  "gamedev-studio",
  "art-world",
  "performance",
  "skills-cli",
];

export function ReleasesPage() {
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<"all" | ReleaseCategory>("all");

  const filteredReleases = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return RELEASES_DATA.filter((rel) => {
      const catMatch =
        activeCategory === "all" || rel.categories.includes(activeCategory);
      if (!catMatch) return false;
      if (!q) return true;
      const inMeta =
        rel.version.toLowerCase().includes(q) ||
        rel.date.toLowerCase().includes(q) ||
        pickText(rel.title, locale).toLowerCase().includes(q) ||
        pickText(rel.summary, locale).toLowerCase().includes(q);
      if (inMeta) return true;
      return rel.highlights.some(
        (h) =>
          pickText(h.label, locale).toLowerCase().includes(q) ||
          (h.slug?.toLowerCase().includes(q) ?? false),
      );
    });
  }, [query, activeCategory, locale]);

  return (
    <DocsLayout>
      <div className="space-y-8">
        {/* Hero */}
        <section className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
          <div className="nb-titlebar flex items-center justify-between gap-2 text-[11px]">
            <span>{isVi ? "NHẬT KÝ PHIÊN BẢN · CHANGELOG" : "RELEASES · CHANGELOG"}</span>
            <span className="font-mono">v0.15.0</span>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 max-w-2xl space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent" className="gap-1">
                    <SparklesIcon size={12} />
                    <span>{isVi ? "MỚI NHẤT · v0.15.0" : "LATEST · v0.15.0"}</span>
                  </Badge>
                  <Badge variant="outline">2026-12-30</Badge>
                </div>

                <h1 className="nb-font-display text-2xl font-bold tracking-tight sm:text-4xl">
                  {isVi ? "Lịch Sử Phát Hành Nibble UI" : "Nibble UI Releases & Changelog"}
                </h1>
                <p className="text-sm leading-relaxed text-[var(--nb-muted)]">
                  {isVi
                    ? "Theo dõi từng phiên bản từ nền tảng v0.1.0 đến v0.15.0. Lọc theo nhóm tính năng, xem chênh lệch số lượng registry và bấm thẳng vào trang tài liệu của từng component mới."
                    : "Track every milestone from v0.1.0 to v0.15.0. Filter by category, review registry deltas, and jump straight into every newly added component or studio block."}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="no-underline"
                >
                  <Button size="sm">
                    <GithubIcon size={14} />
                    <span>{isVi ? "GitHub Releases" : "GitHub Releases"}</span>
                  </Button>
                </a>
                <Link to="/docs/blocks" className="no-underline">
                  <Button size="sm" variant="outline">
                    <span>{isVi ? "Xem Blocks" : "Browse Blocks"}</span>
                    <ChevronRightIcon size={13} />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Stats Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {[
                { val: "125", label: isVi ? "Mục Registry" : "Registry Items" },
                { val: "122", label: isVi ? "Trang Docs" : "Docs Pages" },
                { val: "113", label: isVi ? "Pixel Icons" : "Pixel Icons" },
                { val: "12", label: isVi ? "AI Skills" : "AI Skills" },
                { val: "492+", label: isVi ? "Bài Test" : "UI Tests", spanFullMobile: true },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`nb-inset min-w-0 bg-[var(--nb-surface-alt)] px-3 py-2.5 text-center ${
                    stat.spanFullMobile ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <div className="nb-font-mono text-lg font-bold tabular-nums text-[var(--nb-accent)] sm:text-xl">
                    {stat.val}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--nb-muted)]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Search & Filter Toolbar */}
        <section className="nb-surface space-y-3 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isVi
                    ? "Tìm phiên bản, block..."
                    : "Search version, block, feature..."
                }
                leading={<SearchIcon size={15} />}
                aria-label={isVi ? "Tìm bản phát hành" : "Search releases"}
              />
            </div>
            <div className="font-mono text-[11px] font-bold text-[var(--nb-muted)]">
              {filteredReleases.length}/{RELEASES_DATA.length}{" "}
              {isVi ? "phiên bản" : "releases"}
            </div>
          </div>

          <div
            role="tablist"
            aria-label={isVi ? "Lọc theo danh mục" : "Filter releases by category"}
            className="flex flex-wrap gap-1.5"
          >
            {CATEGORY_ORDER.map((cat) => {
              const active = activeCategory === cat;
              const label =
                cat === "all"
                  ? isVi
                    ? "Tất cả"
                    : "All"
                  : pickText(RELEASE_CATEGORY_META[cat].label, locale);
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`nb-font-display cursor-pointer border-2 px-2.5 py-1 text-[11px] font-bold uppercase transition-colors ${
                    active
                      ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "border-[var(--nb-border)]/50 bg-[var(--nb-surface-alt)] text-[var(--nb-fg)] hover:border-[var(--nb-border)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Vertical Stepped Pixel Timeline */}
        {filteredReleases.length === 0 ? (
          <div className="nb-frame space-y-3 p-8 text-center">
            <div className="nb-font-display text-lg font-bold">
              {isVi ? "Không tìm thấy phiên bản phù hợp" : "No matching releases"}
            </div>
            <p className="text-xs text-[var(--nb-muted)]">
              {isVi
                ? "Thử xóa từ khóa hoặc chuyển về bộ lọc Tất cả."
                : "Try clearing your search or switching back to the All filter."}
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
              }}
            >
              {isVi ? "Đặt lại bộ lọc" : "Reset Filters"}
            </Button>
          </div>
        ) : (
          <ol className="relative space-y-6 border-l-4 border-[var(--nb-border)] pl-5 sm:pl-7">
            {filteredReleases.map((rel) => {
              const visibleHighlights =
                activeCategory === "all"
                  ? rel.highlights
                  : rel.highlights.filter((h) => h.category === activeCategory);
              const highlightsToShow =
                visibleHighlights.length > 0 ? visibleHighlights : rel.highlights;

              return (
                <li key={rel.version} className="relative min-w-0">
                  {/* Stepped square timeline node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[30px] top-4 h-4 w-4 border-2 border-[var(--nb-border)] sm:-left-[38px] ${
                      rel.latest
                        ? "bg-[var(--nb-accent)]"
                        : "bg-[var(--nb-surface)]"
                    }`}
                  />

                  <article className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={rel.latest ? "accent" : "default"}>
                          {rel.version}
                        </Badge>
                        {rel.latest ? (
                          <Badge variant="success">
                            {isVi ? "MỚI NHẤT" : "LATEST"}
                          </Badge>
                        ) : null}
                        <span className="font-mono text-[11px] font-bold text-[var(--nb-muted)]">
                          {rel.date}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="nb-surface px-2 py-0.5 font-mono font-bold">
                          {rel.stats.registryItems} REG
                        </span>
                        <span className="nb-surface px-2 py-0.5 font-mono font-bold">
                          {rel.stats.docsPages} DOCS
                        </span>
                        {rel.stats.tests ? (
                          <span className="nb-surface px-2 py-0.5 font-mono font-bold text-[var(--nb-accent)]">
                            {rel.stats.tests}+ TESTS
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-4 p-4 sm:p-5">
                      <div className="space-y-1.5">
                        <h2 className="nb-font-display text-lg font-bold leading-snug sm:text-xl">
                          {pickText(rel.title, locale)}
                        </h2>
                        <p className="text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
                          {pickText(rel.summary, locale)}
                        </p>
                      </div>

                      {/* Highlight clickable chips */}
                      <div className="flex flex-wrap gap-2">
                        {highlightsToShow.map((hl) => {
                          const target = hl.slug
                            ? `/docs/components/${hl.slug}`
                            : hl.href;
                          const label = pickText(hl.label, locale);
                          if (target) {
                            return (
                              <Link
                                key={`${rel.version}-${label}`}
                                to={target}
                                className="nb-surface nb-interactive inline-flex max-w-full items-center gap-1.5 break-words px-2.5 py-1 text-[11px] font-bold text-[var(--nb-fg)] no-underline hover:border-[var(--nb-accent)] hover:text-[var(--nb-accent)]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="inline-block h-1.5 w-1.5 shrink-0 bg-[var(--nb-accent)]"
                                />
                                <span>{label}</span>
                                <ChevronRightIcon size={11} className="shrink-0 opacity-70" />
                              </Link>
                            );
                          }
                          return (
                            <span
                              key={`${rel.version}-${label}`}
                              className="nb-inset inline-flex max-w-full items-center gap-1.5 break-words bg-[var(--nb-surface-alt)] px-2.5 py-1 text-[11px] font-medium text-[var(--nb-muted)]"
                            >
                              <span
                                aria-hidden="true"
                                className="inline-block h-1.5 w-1.5 shrink-0 bg-[var(--nb-muted)]"
                              />
                              <span>{label}</span>
                            </span>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nb-border)]/25 pt-3 text-[11px]">
                        <div className="flex flex-wrap gap-1.5">
                          {rel.categories.map((cat) => (
                            <Badge key={cat} variant="outline" className="text-[10px]">
                              {pickText(RELEASE_CATEGORY_META[cat].label, locale)}
                            </Badge>
                          ))}
                        </div>
                        <a
                          href={rel.githubTagUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[var(--nb-accent)] no-underline hover:underline"
                        >
                          <GithubIcon size={12} />
                          <span>{rel.version}</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </DocsLayout>
  );
}
