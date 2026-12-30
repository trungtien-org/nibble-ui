import * as React from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  GithubIcon,
  GlobeIcon,
  Kbd,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  useNibble,
} from "nibble-ui";
import { SIGNATURE_BLOCKS } from "../data/catalog";
import { THEME_ERAS, pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { Link, canonicalRoutePath, useRouter } from "../lib/router";
import { BrandMark } from "./BrandMark";

export interface HeaderProps {
  onOpenSearch: () => void;
}

const GITHUB_URL = "https://github.com/trungtien-org/nibble-ui";

export function Header({ onOpenSearch }: HeaderProps) {
  const {
    theme,
    setTheme,
    mode,
    toggleMode,
    cursor,
    setCursor,
    soundEnabled,
    setSoundEnabled,
    playSound,
  } = useNibble();
  const { locale, toggleLocale, t } = useI18n();
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const menuButton = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (!mobileOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [mobileOpen]);
  const [themeMenuOpen, setThemeMenuOpen] = React.useState(false);
  const themeMenuRef = React.useRef<HTMLDivElement>(null);
  const themeTriggerRef = React.useRef<HTMLButtonElement>(null);
  const themeItemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const activeEra = THEME_ERAS.find((era) => era.id === theme) ?? THEME_ERAS[0]!;

  React.useEffect(() => {
    setMobileOpen(false);
    setThemeMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!themeMenuOpen) return;
    const activeIdx = Math.max(
      0,
      THEME_ERAS.findIndex((era) => era.id === theme),
    );
    window.setTimeout(() => themeItemRefs.current[activeIdx]?.focus(), 10);

    const onPointerDown = (event: PointerEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setThemeMenuOpen(false);
        themeTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [themeMenuOpen, theme]);

  const handleThemeMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = themeItemRefs.current.filter(Boolean) as HTMLButtonElement[];
    if (items.length === 0) return;
    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIdx + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIdx - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const activePath = canonicalRoutePath(pathname);
  const isTemplateDetail = activePath.startsWith("/docs/components/template-");
  const isBlockDetail =
    !isTemplateDetail &&
    SIGNATURE_BLOCKS.some((b) => activePath === `/docs/components/${b.name}`);
  const navItems = [
    { to: "/docs", label: t.nav.docs, shortLabel: t.nav.docs, active: activePath === "/docs" },
    {
      to: "/docs/components",
      label: t.nav.components,
      shortLabel: "UI",
      active:
        activePath === "/docs/components" ||
        (activePath.startsWith("/docs/components/") && !isBlockDetail && !isTemplateDetail),
    },
    {
      to: "/docs/blocks",
      label: t.nav.blocks,
      shortLabel: t.nav.blocks,
      active: activePath === "/docs/blocks" || isBlockDetail,
    },
    {
      to: "/templates",
      label: locale === "vi" ? "Mẫu App" : "Templates",
      shortLabel: locale === "vi" ? "Mẫu" : "Apps",
      active: activePath === "/templates" || isTemplateDetail,
      highlight: true,
    },
    {
      to: "/world",
      label: locale === "vi" ? "Thế giới" : "World",
      shortLabel: "World",
      active: activePath === "/world",
    },
    {
      to: "/img",
      label: locale === "vi" ? "Ảnh động" : "Img",
      shortLabel: "Img",
      active: activePath === "/img",
      highlight: true,
    },
    {
      to: "/themes",
      label: t.nav.theme,
      shortLabel: t.nav.theme,
      active: activePath === "/themes",
    },
    {
      to: "/skills",
      label: locale === "vi" ? "AI & MCP" : "Skills",
      shortLabel: "Skills",
      active: activePath === "/skills",
    },
    {
      to: "/releases",
      label: locale === "vi" ? "Phiên bản" : "Releases",
      shortLabel: "v0.15",
      active: activePath === "/releases",
    },
  ];

  const handleToggleMode = () => {
    toggleMode();
    playSound("toggle");
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      // Trigger after state flip via short microtask or direct audio feedback
      window.setTimeout(() => playSound("confirm"), 20);
    }
  };

  const handleToggleLocale = () => {
    toggleLocale();
    playSound("blip");
  };

  const handleToggleCursor = () => {
    const next = cursor === "pixel" ? "native" : "pixel";
    setCursor(next);
    playSound("toggle");
  };

  return (
    <header
      className="sticky top-0 z-40 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)]"
      style={{ boxShadow: "0 3px 0 0 color-mix(in srgb, var(--nb-shadow-color) 20%, transparent)" }}
    >
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Logo + Primary Nav */}
        <div className="flex min-w-0 items-center gap-2 lg:gap-4">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-[var(--nb-fg)] no-underline"
          >
            <BrandMark size={24} />
            <span className="nb-font-display text-sm font-bold whitespace-nowrap sm:text-lg">
              NIBBLE UI
            </span>
          </Link>

          <nav aria-label={locale === 'vi' ? 'Điều hướng chính' : 'Primary'} className="hidden items-center gap-1 lg:flex">
            {navItems.slice(0, 6).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nb-font-display inline-flex items-center gap-1.5 whitespace-nowrap border-2 px-2 py-1 text-sm font-bold no-underline transition-colors ${
                  item.active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-transparent text-[var(--nb-fg)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]"
                }`}
              >
                <span className="xl:hidden">{item.shortLabel}</span>
                <span className="hidden xl:inline">{item.label}</span>
                {item.highlight && !item.active && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 shrink-0 bg-[var(--nb-accent)]"
                  />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Compact 5-theme pixel dropdown switcher */}
          <div ref={themeMenuRef} className="relative hidden sm:block">
            <button
              ref={themeTriggerRef}
              type="button"
              onClick={() => {
                setThemeMenuOpen((open) => !open);
                playSound("blip");
              }}
              aria-haspopup="menu"
              aria-expanded={themeMenuOpen}
              aria-label={`${t.nav.theme}: ${activeEra.shortLabel}`}
              title={`${t.nav.theme}: ${pickText(activeEra.name, locale)}`}
              className={`nb-surface nb-interactive nb-font-display inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[11px] font-bold uppercase whitespace-nowrap ${
                themeMenuOpen ? "border-[var(--nb-accent)]!" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 border border-[var(--nb-border)]"
                style={{ backgroundColor: activeEra.swatches[mode][3] }}
              />
              <span>{activeEra.shortLabel}</span>
              <ChevronDownIcon
                size={12}
                className={`shrink-0 transition-transform duration-[var(--nb-dur-fast)] ${
                  themeMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {themeMenuOpen && (
              <div
                role="menu"
                aria-label={t.nav.theme}
                data-side="bottom"
                onKeyDown={handleThemeMenuKeyDown}
                className="nb-frame nb-popover-popup absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-1rem)] origin-top-right overflow-hidden bg-[var(--nb-surface)]"
              >
                <div className="flex items-center justify-between border-b-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-1.5">
                  <span className="nb-font-display text-[10px] font-bold uppercase tracking-wider text-[var(--nb-muted)]">
                    {t.nav.theme}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                    5 × {mode}
                  </span>
                </div>
                <div className="flex flex-col p-1">
                  {THEME_ERAS.map((era, index) => {
                    const active = era.id === theme;
                    const swatches = era.swatches[mode];
                    return (
                      <button
                        key={era.id}
                        ref={(el) => {
                          themeItemRefs.current[index] = el;
                        }}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setTheme(era.id);
                          setThemeMenuOpen(false);
                          themeTriggerRef.current?.focus();
                          playSound("click");
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 border-2 px-2.5 py-2 text-left transition-colors ${
                          active
                            ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                            : "border-transparent text-[var(--nb-fg)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="grid h-6 w-6 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden border border-[var(--nb-border)]"
                          >
                            <span style={{ backgroundColor: swatches[0] }} />
                            <span style={{ backgroundColor: swatches[1] }} />
                            <span style={{ backgroundColor: swatches[2] }} />
                            <span style={{ backgroundColor: swatches[3] }} />
                          </span>
                          <div className="min-w-0">
                            <div className="nb-font-display flex items-center gap-1.5 text-[11px] font-bold uppercase leading-tight">
                              <span>{era.shortLabel}</span>
                              <span className="font-mono text-[9px] font-normal opacity-80">
                                {era.eraTag}
                              </span>
                            </div>
                            <div
                              className={`truncate text-[10px] leading-snug ${
                                active ? "opacity-90" : "text-[var(--nb-muted)]"
                              }`}
                            >
                              {pickText(era.traits, locale)}
                            </div>
                          </div>
                        </div>
                        {active && <CheckIcon size={13} className="shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Cmd+K Search button */}
          <button
            type="button"
            onClick={() => {
              onOpenSearch();
              playSound("blip");
            }}
            className="nb-surface nb-interactive inline-flex h-8 items-center gap-1.5 px-2 text-xs font-bold"
            aria-label={`${t.nav.search} (Ctrl+K)`}
            title={`${t.nav.search} (⌘K)`}
          >
            <SearchIcon size={14} />
            <span className="hidden lg:inline">{t.nav.search}</span>
            <Kbd size="sm" className="hidden lg:inline-flex">
              ⌘K
            </Kbd>
          </button>

          {/* Light/Dark */}
          <button
            type="button"
            onClick={handleToggleMode}
            className="nb-surface nb-interactive inline-flex h-8 w-8 items-center justify-center p-0"
            aria-label={mode === "light" ? t.nav.darkMode : t.nav.lightMode}
            title={mode === "light" ? t.nav.darkMode : t.nav.lightMode}
          >
            {mode === "light" ? <MoonIcon size={14} /> : <SunIcon size={14} />}
          </button>

          {/* EN/VI */}
          <button
            type="button"
            onClick={handleToggleLocale}
            className="nb-surface nb-interactive inline-flex h-8 items-center gap-1 px-2 text-[11px] font-bold uppercase"
            aria-label="Toggle EN/VI"
            title="EN / VI"
          >
            <GlobeIcon size={13} className="hidden sm:inline-block" />
            <span>{locale.toUpperCase()}</span>
          </button>

          {/* Pixel Cursor toggle */}
          <button
            type="button"
            onClick={handleToggleCursor}
            className={`nb-surface nb-interactive nb-font-display hidden h-8 items-center gap-1 px-2 text-[10px] font-bold uppercase xl:inline-flex ${
              cursor === "pixel" ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
            }`}
            aria-label={locale === 'vi' ? 'Con trỏ pixel' : 'Pixel cursor'}
            aria-pressed={cursor === "pixel"}
            title={
              locale === "vi"
                ? `Con trỏ Pixel: ${cursor === "pixel" ? "BẬT" : "TẮT"}`
                : `Pixel Cursor: ${cursor === "pixel" ? "ON" : "OFF"}`
            }
          >
            <span>{locale === 'vi' ? 'Con trỏ' : 'Cursor'}</span>
          </button>

          {/* 8-bit SFX toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            className={`nb-surface nb-interactive hidden h-8 w-8 items-center justify-center p-0 xl:inline-flex ${
              soundEnabled ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
            }`}
            aria-label={soundEnabled ? t.nav.soundOn : t.nav.soundOff}
            aria-pressed={soundEnabled}
            title={soundEnabled ? t.nav.soundOn : t.nav.soundOff}
          >
            {soundEnabled ? <VolumeOnIcon size={14} /> : <VolumeOffIcon size={14} />}
          </button>

          {/* GitHub */}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="nb-surface nb-interactive hidden h-8 w-8 items-center justify-center p-0 text-[var(--nb-fg)] no-underline lg:inline-flex"
            aria-label={t.nav.github}
            title={GITHUB_URL}
          >
            <GithubIcon size={14} />
          </a>

          {/* Mobile / Tablet Drawer toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="nb-surface nb-interactive inline-flex h-8 w-8 items-center justify-center p-0 lg:hidden"
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            ref={menuButton}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <CloseIcon size={14} /> : <MenuIcon size={14} />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nb-font-display flex items-center justify-between px-3 py-2.5 text-sm font-bold uppercase no-underline ${
                  item.active
                    ? "border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-b border-[var(--nb-border)]/15 bg-transparent text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                }`}
              >
                <span>{item.label}</span>
                {item.highlight && !item.active && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 bg-[var(--nb-accent)]"
                  />
                )}
              </Link>
            ))}
            <Link
              to="/docs/icons"
              className={`nb-font-display flex items-center justify-between px-3 py-2.5 text-sm font-bold uppercase no-underline ${
                activePath === "/docs/icons"
                  ? "border-2 border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                  : "border-b border-[var(--nb-border)]/15 bg-transparent text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
              }`}
            >
              {t.nav.icons}
            </Link>
          </nav>

          <div className="mt-4 space-y-2 border-t-2 border-[var(--nb-border)] pt-3">
            <div className="nb-font-display text-xs font-bold uppercase text-[var(--nb-muted)]">
              {t.nav.theme}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {THEME_ERAS.map((era) => {
                const active = era.id === theme;
                return (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => {
                      setTheme(era.id);
                      playSound("click");
                    }}
                    className={`nb-surface nb-font-display px-2 py-1.5 text-[11px] font-bold uppercase ${
                      active ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
                    }`}
                  >
                    {era.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-[var(--nb-border)] pt-3">
            <button
              type="button"
              onClick={handleToggleCursor}
              aria-pressed={cursor === "pixel"}
              className={`nb-surface nb-interactive inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold ${
                cursor === "pixel" ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
              }`}
            >
              <span>{locale === "vi" ? "Con trỏ" : "Cursor"}: {cursor === "pixel" ? "PIXEL" : "OS"}</span>
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              className={`nb-surface nb-interactive inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold ${
                soundEnabled ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
              }`}
            >
              {soundEnabled ? <VolumeOnIcon size={14} /> : <VolumeOffIcon size={14} />}
              <span>SFX: {soundEnabled ? t.common.on : t.common.off}</span>
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="nb-surface nb-interactive inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[var(--nb-fg)] no-underline"
            >
              <GithubIcon size={14} />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
