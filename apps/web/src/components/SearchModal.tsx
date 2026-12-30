import * as React from "react";
import {
  Badge,
  CheckIcon,
  Dialog,
  DialogBackdrop,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  Input,
  Kbd,
  PIXEL_ICONS,
  PIXEL_ICON_META,
  PIXEL_ICON_NAMES,
  SearchIcon,
  useNibble,
} from "nibble-ui";
import { BASE_COMPONENTS, SIGNATURE_BLOCKS } from "../data/catalog";
import { THEME_ERAS, pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { useRouter } from "../lib/router";

interface SearchResult {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  badge?: string;
  icon?: React.ReactNode;
  action: () => void;
}

export function SearchModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { locale, t } = useI18n();
  const { setTheme, playSound } = useNibble();
  const { navigate } = useRouter();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [copiedIcon, setCopiedIcon] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setCopiedIcon(null);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = React.useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResult[] = [];

    const pages = [
      { id: "page-docs", title: t.nav.docs, subtitle: "/docs", to: "/docs" },
      { id: "page-components", title: t.catalog.componentsTitle, subtitle: "/docs/components", to: "/docs/components" },
      { id: "page-blocks", title: t.catalog.blocksTitle, subtitle: "/docs/blocks", to: "/docs/blocks" },
      {
        id: "page-templates",
        title: locale === "vi" ? "Mẫu Full-App (Templates)" : "Full-App Templates",
        subtitle: "/templates — Retro OS, RPG Portfolio, AI Workspace, Ops Dashboard",
        to: "/templates",
      },
      { id: "page-icons", title: t.icons.title, subtitle: "/docs/icons", to: "/docs/icons" },
      { id: "page-skills", title: "AI Skills & MCP", subtitle: "/docs/skills — Skills Pack & stdio MCP", to: "/docs/skills" },
      { id: "page-world", title: t.nav.world, subtitle: "/world — 9 Paintings, 16 VFX, Game-Dev Studio & Flora", to: "/world" },
      { id: "page-themes", title: t.nav.themeStudio, subtitle: "/themes", to: "/themes" },
      {
        id: "page-releases",
        title: locale === "vi" ? "Phiên bản & Changelog (v0.15.0)" : "Releases / Changelog / What's New",
        subtitle: "/releases — v0.15.0 to v0.1.0 timeline & CHANGELOG",
        to: "/releases",
      },
    ];

    for (const p of pages) {
      if (!q || p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)) {
        list.push({
          id: p.id,
          group: t.search.groupPages,
          title: p.title,
          subtitle: p.subtitle,
          action: () => {
            navigate(p.to);
            onOpenChange(false);
          },
        });
      }
    }

    for (const item of BASE_COMPONENTS) {
      const desc = pickText(item.summary, locale);
      if (
        !q ||
        item.name.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q)
      ) {
        list.push({
          id: `comp-${item.name}`,
          group: t.search.groupComponents,
          title: item.title,
          subtitle: desc,
          badge: "UI",
          action: () => {
            navigate(`/docs/components/${item.name}`);
            onOpenChange(false);
          },
        });
      }
    }

    for (const item of SIGNATURE_BLOCKS) {
      const desc = pickText(item.summary, locale);
      if (
        !q ||
        item.name.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q)
      ) {
        list.push({
          id: `block-${item.name}`,
          group: t.search.groupBlocks,
          title: item.title,
          subtitle: desc,
          badge: "BLOCK",
          action: () => {
            navigate(`/docs/components/${item.name}`);
            onOpenChange(false);
          },
        });
      }
    }

    for (const era of THEME_ERAS) {
      const eraName = pickText(era.name, locale);
      if (!q || era.id.includes(q) || eraName.toLowerCase().includes(q) || "theme".includes(q)) {
        list.push({
          id: `theme-${era.id}`,
          group: t.search.groupThemes,
          title: `${eraName} (${era.shortLabel})`,
          subtitle: pickText(era.traits, locale),
          badge: t.search.switchThemeAction,
          action: () => {
            setTheme(era.id);
            playSound("confirm");
            onOpenChange(false);
          },
        });
      }
    }

    const matchedIcons = PIXEL_ICON_NAMES.filter((name) => {
      if (!q || "icon".includes(q)) return true;
      if (name.toLowerCase().includes(q)) return true;
      const meta = PIXEL_ICON_META[name];
      if (!meta) return false;
      return (
        meta.category.toLowerCase().includes(q) ||
        meta.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }).slice(0, q ? 16 : 6);

    for (const iconName of matchedIcons) {
      const Icon = PIXEL_ICONS[iconName];
      const meta = PIXEL_ICON_META[iconName];
      list.push({
        id: `icon-${iconName}`,
        group: t.search.groupIcons,
        title: iconName,
        subtitle: meta
          ? `<${iconName} size={20} /> · ${meta.tags.slice(0, 3).join(", ")}`
          : `<${iconName} size={20} />`,
        badge: copiedIcon === iconName ? t.common.copied : t.search.copyIconAction,
        icon: copiedIcon === iconName ? <CheckIcon size={16} /> : <Icon size={16} />,
        action: () => {
          void copyToClipboard(`<${iconName} size={20} />`);
          setCopiedIcon(iconName);
          playSound("confirm");
        },
      });
    }

    return list;
  }, [query, locale, t, navigate, onOpenChange, setTheme, playSound, copiedIcon]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  React.useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [open, activeIndex]);

  const grouped = React.useMemo(() => {
    const map = new Map<string, Array<{ result: SearchResult; index: number }>>();
    results.forEach((result, index) => {
      const existing = map.get(result.group) ?? [];
      existing.push({ result, index });
      map.set(result.group, existing);
    });
    return Array.from(map.entries());
  }, [results]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0,
      );
    } else if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      results[activeIndex].action();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup className="max-w-xl overflow-hidden" onKeyDown={handleKeyDown}>
        <DialogHeader closeLabel={t.nav.close}>
          <DialogTitle>{t.search.title}</DialogTitle>
          <DialogDescription>{t.search.description}</DialogDescription>
        </DialogHeader>

        <div className="border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-3">
          <Input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search.placeholder}
            leading={<SearchIcon size={16} />}
            trailing={<Kbd size="sm">Esc</Kbd>}
          />
        </div>

        <div
          role="listbox"
          aria-label={t.search.title}
          className="max-h-[52dvh] overflow-y-auto bg-[var(--nb-surface)] p-2"
        >
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--nb-muted)]">
              {t.common.noResults}
            </div>
          ) : (
            grouped.map(([groupName, entries]) => (
              <div key={groupName} role="group" aria-label={groupName} className="mb-3 last:mb-0">
                <div className="nb-font-display px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                  {groupName}
                </div>
                <div className="flex flex-col gap-1">
                  {entries.map(({ result, index }) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={result.id}
                        ref={(el) => {
                          optionRefs.current[index] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={result.action}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 border-2 px-2.5 py-2 text-left transition-colors ${
                          isActive
                            ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                            : "border-transparent bg-transparent text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {result.icon ? (
                            <span className="inline-flex shrink-0">{result.icon}</span>
                          ) : null}
                          <div className="min-w-0">
                            <div className="nb-font-display truncate text-sm font-bold">
                              {result.title}
                            </div>
                            <div
                              className={`truncate text-xs ${
                                isActive ? "opacity-90" : "text-[var(--nb-muted)]"
                              }`}
                            >
                              {result.subtitle}
                            </div>
                          </div>
                        </div>
                        {result.badge ? (
                          <Badge
                            variant={isActive ? "default" : "outline"}
                            className="shrink-0 text-[10px]"
                          >
                            {result.badge}
                          </Badge>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2 text-[11px] text-[var(--nb-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Kbd size="sm">↑</Kbd>
            <Kbd size="sm">↓</Kbd>
            <Kbd size="sm">↵</Kbd>
            {t.search.hintSelect}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd size="sm">Esc</Kbd>
            {t.search.hintClose}
          </span>
        </div>
      </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
