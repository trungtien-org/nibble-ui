import * as React from "react";
import {
  Badge,
  Button,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  Input,
  PIXEL_ICONS,
  PIXEL_ICON_CATEGORIES,
  PIXEL_ICON_META,
  PIXEL_ICON_NAMES,
  SearchIcon,
  type PixelIconCategory,
  type PixelIconName,
  useNibble,
} from "nibble-ui";
import { DocsLayout } from "../components/DocsLayout";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { downloadSvgAsPng, serializeSvgElement, slugifyFilename } from "../lib/export-svg";

const ICON_SIZES = [16, 20, 24, 32] as const;

export function IconsPage() {
  const { locale, t } = useI18n();
  const isVi = locale === "vi";
  const { playSound } = useNibble();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<"all" | PixelIconCategory>("all");
  const [size, setSize] = React.useState<(typeof ICON_SIZES)[number]>(24);
  const [selectedName, setSelectedName] = React.useState<PixelIconName>(
    PIXEL_ICON_NAMES.includes("SparklesIcon" as PixelIconName)
      ? ("SparklesIcon" as PixelIconName)
      : PIXEL_ICON_NAMES[0],
  );
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [exportingPng, setExportingPng] = React.useState(false);
  const previewSvgWrapRef = React.useRef<HTMLDivElement>(null);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const flash = (message: string) => {
    setFeedback(message);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFeedback(null), 2200);
  };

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

  const activeName: PixelIconName = filtered.includes(selectedName)
    ? selectedName
    : filtered[0] ?? selectedName;
  const ActiveIcon = PIXEL_ICONS[activeName];
  const activeMeta = PIXEL_ICON_META[activeName];

  const handleSelectIcon = (name: PixelIconName) => {
    setSelectedName(name);
    playSound("click");
  };

  const handleCopyJsx = async (name: PixelIconName = activeName) => {
    const snippet = `<${name} size={${size}} />`;
    await copyToClipboard(snippet);
    playSound("confirm");
    flash(`${isVi ? "Đã chép JSX!" : "Copied JSX!"} ${snippet}`);
  };

  const handleCopySvg = async () => {
    const svg = previewSvgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const markup = serializeSvgElement(svg);
    await copyToClipboard(markup);
    playSound("confirm");
    flash(`${isVi ? "Đã chép SVG!" : "Copied SVG!"} <${activeName} />`);
  };

  const handleDownloadPng = async () => {
    const svg = previewSvgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    setExportingPng(true);
    try {
      const base = slugifyFilename(activeName.replace(/Icon$/, "")) || "pixel-icon";
      await downloadSvgAsPng(svg, `${base}.png`, { size: 128 });
      playSound("confirm");
      flash(`${isVi ? "Đã tải PNG!" : "Downloaded!"} ${base}.png (128×128)`);
    } finally {
      setExportingPng(false);
    }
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

        {/* Selected Icon Inspector & 1-Click Exporter */}
        <section
          aria-label={isVi ? "Bảng xuất icon đã chọn" : "Selected icon exporter"}
          className="nb-frame flex flex-col gap-4 bg-[var(--nb-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="flex min-w-0 items-center gap-4">
            <div
              ref={previewSvgWrapRef}
              className="nb-inset flex h-16 w-16 shrink-0 items-center justify-center bg-[var(--nb-bg)] text-[var(--nb-fg)]"
            >
              {ActiveIcon ? <ActiveIcon size={Math.max(size, 32)} /> : null}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="nb-font-display truncate text-lg font-bold">
                  {activeName}
                </span>
                {activeMeta ? (
                  <Badge variant="outline" className="text-[10px] uppercase">
                    {t.icons.categories[activeMeta.category]}
                  </Badge>
                ) : null}
              </div>
              <div className="font-mono text-[11px] text-[var(--nb-muted)]">
                &lt;{activeName} size=&#123;{size}&#125; /&gt;
              </div>
              {activeMeta?.tags?.length ? (
                <div className="truncate text-[10px] text-[var(--nb-muted)]">
                  {activeMeta.tags.join(" · ")}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                onClick={() => void handleCopyJsx(activeName)}
              >
                <CodeIcon size={13} />
                Copy JSX
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void handleCopySvg()}
              >
                <CopyIcon size={13} />
                Copy SVG
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={exportingPng}
                onClick={() => void handleDownloadPng()}
              >
                <DownloadIcon size={13} />
                Download PNG
              </Button>
            </div>
            <div className="min-h-[20px]">
              {feedback ? (
                <Badge variant="success" className="text-[10px]">
                  <CheckIcon size={11} />
                  <span>{feedback}</span>
                </Badge>
              ) : (
                <span className="text-[11px] text-[var(--nb-muted)]">
                  {isVi
                    ? "Xuất SVG sắc nét (crispEdges) hoặc PNG 128×128 không mờ."
                    : "Exports crispEdges SVG or sharp 128×128 PNG (no smoothing)."}
                </span>
              )}
            </div>
          </div>
        </section>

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
              const isSelected = activeName === name;
              const titleText = meta
                ? `${name} (${meta.category}) — ${meta.tags.join(", ")}`
                : name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleSelectIcon(name)}
                  onDoubleClick={() => void handleCopyJsx(name)}
                  aria-pressed={isSelected}
                  title={`Select ${name} to export JSX / SVG / PNG · ${titleText}`}
                  className={`nb-interactive flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 p-2.5 text-center ${
                    isSelected
                      ? "nb-frame bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!"
                      : "nb-surface"
                  }`}
                >
                  <Icon size={size} />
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
