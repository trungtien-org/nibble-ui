import * as React from "react";
import {
  Badge,
  CheckIcon,
  Input,
  PIXEL_ICONS,
  PIXEL_ICON_CATEGORIES,
  PIXEL_ICON_META,
  PIXEL_ICON_NAMES,
  SearchIcon,
  type PixelIconCategory,
  useNibble,
} from "nibble-ui";
import { DocsLayout } from "../components/DocsLayout";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";

const ICON_SIZES = [16, 20, 24, 32] as const;

export function IconsPage() {
  const { t } = useI18n();
  const { playSound } = useNibble();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<"all" | PixelIconCategory>("all");
  const [size, setSize] = React.useState<(typeof ICON_SIZES)[number]>(24);
  const [copiedName, setCopiedName] = React.useState<string | null>(null);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const categoryCounts = React.useMemo(() => {
    const counts = { all: PIXEL_ICON_NAMES.length } as Record<"all" | PixelIconCategory, number>;
    for (const cat of PIXEL_ICON_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const name of PIXEL_ICON_NAMES) {
      const meta = PIXEL_ICON_META[name];
      if (meta) {
        counts[meta.category] += 1;
      }
    }
    return counts;
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return PIXEL_ICON_NAMES.filter((name) => {
      const meta = PIXEL_ICON_META[name];
      if (category !== "all" && meta?.category !== category) {
        return false;
      }
      if (!q) return true;
      if (name.toLowerCase().includes(q)) return true;
      if (!meta) return false;
      return (
        meta.category.toLowerCase().includes(q) ||
        meta.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const handleCopyIcon = async (name: string) => {
    const snippet = `<${name} size={${size}} />`;
    await copyToClipboard(snippet);
    setCopiedName(name);
    playSound("confirm");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedName(null), 1800);
  };

  return (
    <DocsLayout>
      <div className="space-y-6">
        <header className="space-y-3 border-b-2 border-[var(--nb-border)]/40 pb-6">
          <Badge variant="accent">{t.icons.badge}</Badge>
          <h1 className="nb-font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.icons.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)]">
            {t.icons.subtitle}
          </p>
        </header>

        {/* Search + Size Controls */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:max-w-sm">
            <Input
              size="sm"
              clearable
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onClear={() => setQuery("")}
              placeholder={t.icons.searchPlaceholder}
              leading={<SearchIcon size={14} />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-[var(--nb-muted)]">
              {t.icons.sizeLabel}:
            </span>
            <div className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5">
              {ICON_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSize(s);
                    playSound("click");
                  }}
                  aria-pressed={size === s}
                  className={`nb-font-display cursor-pointer px-2.5 py-1 text-xs font-bold ${
                    size === s
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                  }`}
                >
                  {s}px
                </button>
              ))}
            </div>
            <Badge variant="outline">
              {filtered.length} {t.icons.countLabel}
            </Badge>
          </div>
        </div>

        {/* 9 Category Filter Chips */}
        <div
          role="group"
          aria-label="Icon categories"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              playSound("blip");
            }}
            aria-pressed={category === "all"}
            className={`nb-surface nb-interactive nb-font-display cursor-pointer px-2.5 py-1 text-[11px] font-bold uppercase ${
              category === "all"
                ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!"
                : "text-[var(--nb-fg)]"
            }`}
          >
            {t.icons.allCategories} ({categoryCounts.all})
          </button>
          {PIXEL_ICON_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  playSound("blip");
                }}
                aria-pressed={active}
                className={`nb-surface nb-interactive nb-font-display cursor-pointer px-2.5 py-1 text-[11px] font-bold uppercase ${
                  active
                    ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!"
                    : "text-[var(--nb-fg)]"
                }`}
              >
                {t.icons.categories[cat]} ({categoryCounts[cat]})
              </button>
            );
          })}
        </div>

        <div className="flex min-h-[28px] flex-wrap items-center justify-between gap-2 text-xs text-[var(--nb-muted)]">
          <span>{t.icons.clickHint}</span>
          {copiedName ? (
            <Badge variant="success">
              <CheckIcon size={12} />
              {t.icons.copiedPrefix}: &lt;{copiedName} size=&#123;{size}&#125; /&gt;
            </Badge>
          ) : null}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="nb-surface py-12 text-center text-sm text-[var(--nb-muted)]">
            {t.common.noResults}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {filtered.map((name) => {
              const Icon = PIXEL_ICONS[name];
              const meta = PIXEL_ICON_META[name];
              const isCopied = copiedName === name;
              const titleText = meta
                ? `${name} (${meta.category}) — ${meta.tags.join(", ")}`
                : name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    void handleCopyIcon(name);
                  }}
                  title={`Click to copy <${name} size={${size}} /> · ${titleText}`}
                  className={`nb-frame nb-interactive flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 p-2.5 text-center ${
                    isCopied ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                  }`}
                >
                  {isCopied ? <CheckIcon size={size} /> : <Icon size={size} />}
                  <span className="w-full truncate font-mono text-[10px]">
                    {name.replace(/Icon$/, "")}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </DocsLayout>
  );
}
