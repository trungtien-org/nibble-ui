import * as React from "react";
import {
  CloseIcon,
  GithubIcon,
  GlobeIcon,
  Kbd,
  MenuIcon,
  MoonIcon,
  NIBBLE_THEMES,
  SearchIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  useNibble,
} from "nibble-ui";
import { SIGNATURE_BLOCKS } from "../data/catalog";
import { THEME_ERAS } from "../data/themes";
import { useI18n } from "../i18n";
import { Link, useRouter } from "../lib/router";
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

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isTemplateDetail = pathname.startsWith("/docs/components/template-");
  const isBlockDetail =
    !isTemplateDetail &&
    SIGNATURE_BLOCKS.some((b) => pathname === `/docs/components/${b.name}`);
  const navItems = [
    { to: "/docs", label: t.nav.docs, shortLabel: t.nav.docs, active: pathname === "/docs" },
    {
      to: "/docs/components",
      label: t.nav.components,
      shortLabel: "UI",
      active:
        pathname === "/docs/components" ||
        (pathname.startsWith("/docs/components/") && !isBlockDetail && !isTemplateDetail),
    },
    {
      to: "/docs/blocks",
      label: t.nav.blocks,
      shortLabel: t.nav.blocks,
      active: pathname === "/docs/blocks" || isBlockDetail,
    },
    {
      to: "/templates",
      label: locale === "vi" ? "Mẫu App" : "Templates",
      shortLabel: locale === "vi" ? "Mẫu" : "Apps",
      active: pathname === "/templates" || isTemplateDetail,
      highlight: true,
    },
    {
      to: "/world",
      label: locale === "vi" ? "Thế giới" : "World",
      shortLabel: "World",
      active: pathname === "/world",
    },
    {
      to: "/themes",
      label: "Themes",
      shortLabel: "Themes",
      active: pathname === "/themes",
    },
    {
      to: "/skills",
      label: locale === "vi" ? "AI & MCP" : "Skills",
      shortLabel: "Skills",
      active: pathname === "/skills" || pathname === "/docs/skills",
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
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Logo + Primary Nav */}
        <div className="flex min-w-0 items-center gap-2 lg:gap-4">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-[var(--nb-fg)] no-underline"
          >
            <BrandMark size={24} />
            <span className="nb-font-display text-base font-bold tracking-wider whitespace-nowrap lg:text-lg">
              NIBBLE UI
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 md:flex lg:gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nb-font-display whitespace-nowrap border-2 px-1.5 py-1 text-[10px] font-bold uppercase tracking-tight no-underline transition-colors lg:px-2 lg:text-[11px] lg:tracking-wide ${
                  item.active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : item.highlight
                      ? "border-[var(--nb-accent)]/60 bg-[var(--nb-accent)]/10 text-[var(--nb-accent)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-accent)] hover:text-[var(--nb-accent-fg)]"
                      : "border-transparent text-[var(--nb-fg)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-surface-alt)]"
                }`}
              >
                <span className="xl:hidden">{item.shortLabel}</span>
                <span className="hidden xl:inline">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Desktop 5-theme live switcher */}
          <div
            role="group"
            aria-label={t.nav.theme}
            className="hidden items-center gap-0.5 border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-0.5 xl:flex"
          >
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
                  aria-pressed={active}
                  className={`nb-font-display cursor-pointer whitespace-nowrap px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface)]"
                  }`}
                >
                  {era.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Compact theme selector for tablet/laptop widths */}
          <label className="sr-only" htmlFor="nb-header-theme-select">
            {t.nav.theme}
          </label>
          <select
            id="nb-header-theme-select"
            value={theme}
            onChange={(event) => {
              const next = event.target.value as (typeof NIBBLE_THEMES)[number];
              setTheme(next);
              playSound("click");
            }}
            className="nb-inset nb-font-display hidden h-8 max-w-[76px] cursor-pointer px-1.5 text-[11px] font-bold uppercase sm:block xl:hidden"
            aria-label={t.nav.theme}
          >
            {THEME_ERAS.map((era) => (
              <option key={era.id} value={era.id}>
                {era.shortLabel}
              </option>
            ))}
          </select>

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
            className={`nb-surface nb-interactive nb-font-display hidden h-8 items-center gap-1 px-2 text-[10px] font-bold uppercase sm:inline-flex ${
              cursor === "pixel" ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!" : ""
            }`}
            aria-label={cursor === "pixel" ? "Switch to native cursor" : "Enable pixel cursor"}
            aria-pressed={cursor === "pixel"}
            title={
              locale === "vi"
                ? `Con trỏ Pixel: ${cursor === "pixel" ? "BẬT" : "TẮT"}`
                : `Pixel Cursor: ${cursor === "pixel" ? "ON" : "OFF"}`
            }
          >
            <span>PTR</span>
          </button>

          {/* 8-bit SFX toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            className={`nb-surface nb-interactive hidden h-8 w-8 items-center justify-center p-0 sm:inline-flex ${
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

          {/* Mobile Drawer toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="nb-surface nb-interactive inline-flex h-8 w-8 items-center justify-center p-0 md:hidden"
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <CloseIcon size={14} /> : <MenuIcon size={14} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nb-font-display border-2 px-3 py-2 text-sm font-bold uppercase no-underline ${
                  item.active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-[var(--nb-border)] bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/docs/icons"
              className="nb-font-display border-2 border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2 text-sm font-bold uppercase text-[var(--nb-fg)] no-underline"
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
