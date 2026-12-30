import * as React from "react";
import {
  ArcadeDock,
  Badge,
  BoltIcon,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckIcon,
  ChevronRightIcon,
  CoinIcon,
  CrtOverlay,
  InventoryGrid,
  Kbd,
  NibbleProvider,
  PixelLivingCard,
  PixelPlayer,
  PixelScenicFooter,
  PixelWindow,
  Progress,
  RetroTerminal,
  RpgDialog,
  ShieldIcon,
  SparklesIcon,
  StatBar,
  Switch,
  SwordIcon,
  TerminalIcon,
  TrophyIcon,
  type CrtIntensity,
  type CrtPhosphor,
  type InventoryItem,
  useNibble,
} from "nibble-ui";
import { HeroPortraitSvg, WizardPortraitSvg } from "../components/BrandMark";
import { InstallTabs } from "../components/InstallTabs";
import { MicroComponentsLab } from "../components/Phase15Demos";
import { createSampleDockItems, createSampleInventory } from "../components/Phase2Demos";
import { THEME_ERAS, pickText } from "../data/themes";
import { useI18n } from "../i18n";
import { Link, assetUrl } from "../lib/router";

const ConnectedAppShowcase = React.lazy(() =>
  import("../components/ConnectedAppShowcase").then((m) => ({
    default: m.ConnectedAppShowcase,
  })),
);

interface RpgNode {
  speaker: { en: string; vi: string };
  portrait: "hero" | "wizard";
  text: { en: string; vi: string };
  choices: Array<{ id: string; next: string; label: { en: string; vi: string } }>;
}

const RPG_SCRIPT: Record<string, RpgNode> = {
  start: {
    speaker: { en: "ARCHIVE MAGE", vi: "PHÁP SƯ LƯU TRỮ" },
    portrait: "wizard",
    text: {
      en: "Welcome, builder! Five pixel eras await inside this single React API. Where shall we quest first?",
      vi: "Chào mừng nhà phát triển! Năm thời đại pixel đang chờ trong một API React duy nhất. Bạn muốn bắt đầu từ đâu?",
    },
    choices: [
      {
        id: "themes",
        next: "themes",
        label: { en: "Explore the 5 pixel eras", vi: "Khám phá 5 thời đại pixel" },
      },
      {
        id: "registry",
        next: "registry",
        label: { en: "Ask about shadcn Registry & llms.txt", vi: "Hỏi về shadcn Registry & llms.txt" },
      },
    ],
  },
  themes: {
    speaker: { en: "PIXEL KNIGHT", vi: "HIỆP SĨ PIXEL" },
    portrait: "hero",
    text: {
      en: "With data-nibble-theme, every card, window, and button shifts from 8-Bit Arcade to Game Boy DMG, JRPG, Win98, or Neo!",
      vi: "Chỉ cần data-nibble-theme, mọi thẻ, cửa sổ và nút bấm sẽ biến hình từ 8-Bit sang Game Boy, JRPG, Win98 hay Neo!",
    },
    choices: [
      {
        id: "try_studio",
        next: "end",
        label: { en: "Forge custom tokens in Theme Studio", vi: "Rèn token riêng trong Theme Studio" },
      },
      {
        id: "back",
        next: "start",
        label: { en: "Back to start", vi: "Quay lại đầu" },
      },
    ],
  },
  registry: {
    speaker: { en: "ARCHIVE MAGE", vi: "PHÁP SƯ LƯU TRỮ" },
    portrait: "wizard",
    text: {
      en: "All 125 items compile into /r/*.json and /llms.txt automatically — ready for CLI, built-in MCP server, or AI coding agents!",
      vi: "Toàn bộ 125 mục tự động xuất ra /r/*.json và /llms.txt — sẵn sàng cài qua CLI, MCP server tích hợp hoặc trợ lý AI!",
    },
    choices: [
      {
        id: "back",
        next: "start",
        label: { en: "Choose another path", vi: "Chọn nhánh khác" },
      },
      {
        id: "finish",
        next: "end",
        label: { en: "Accept the quest!", vi: "Nhận nhiệm vụ ngay!" },
      },
    ],
  },
  end: {
    speaker: { en: "PIXEL KNIGHT", vi: "HIỆP SĨ PIXEL" },
    portrait: "hero",
    text: {
      en: "Quest accepted! Scroll down to test StatBar, PixelWindow, and RetroTerminal — or press Ctrl+K anytime.",
      vi: "Đã nhận nhiệm vụ! Cuộn xuống để thử StatBar, PixelWindow và RetroTerminal — hoặc nhấn Ctrl+K bất cứ lúc nào.",
    },
    choices: [
      {
        id: "restart",
        next: "start",
        label: { en: "Replay story", vi: "Bắt đầu lại câu chuyện" },
      },
    ],
  },
};

export function HomePage({ onOpenSearch }: { onOpenSearch: () => void }) {
  const {
    theme,
    setTheme,
    mode,
    crtEnabled,
    setCrtEnabled,
    soundEnabled,
    setSoundEnabled,
    playSound,
  } = useNibble();
  const { locale, t } = useI18n();

  // Hero Mini HUD state
  const [hudHp, setHudHp] = React.useState(82);
  const [hudMp, setHudMp] = React.useState(65);
  const [hudXp, setHudXp] = React.useState(45);

  // Bento RpgDialog state
  const [rpgNodeId, setRpgNodeId] = React.useState("start");
  const [rpgReplayKey, setRpgReplayKey] = React.useState(0);

  // Bento StatBar state
  const [statHp, setStatHp] = React.useState(70);
  const [statMp, setStatMp] = React.useState(60);
  const [statXp, setStatXp] = React.useState(35);

  // Bento RetroTerminal quick command injection
  const [termKey, setTermKey] = React.useState(0);
  const [termPresetLines, setTermPresetLines] = React.useState<
    Array<{ id: string; type: "input" | "output" | "error" | "system"; text: string }>
  >([
    { id: "b1", type: "system", text: "Nibble OS v0.15.0 — Connected." },
    {
      id: "b2",
      type: "system",
      text: "Type 'help', 'about', 'theme rpg', or 'theme win98'.",
    },
  ]);

  // Bento Phase 2: InventoryGrid, ArcadeDock, CrtOverlay
  const isVi = locale === "vi";
  const [bentoInventory, setBentoInventory] = React.useState<InventoryItem[]>(() =>
    createSampleInventory(isVi),
  );
  React.useEffect(() => {
    setBentoInventory((prev) => {
      const equippedMap = new Map(prev.map((i) => [i.id, i.equipped]));
      return createSampleInventory(isVi).map((item) => ({
        ...item,
        equipped: equippedMap.get(item.id) ?? item.equipped,
      }));
    });
  }, [isVi]);

  const [bentoDockActive, setBentoDockActive] = React.useState("quests");
  const [bentoCrtEnabled, setBentoCrtEnabled] = React.useState(true);
  const [bentoCrtIntensity, setBentoCrtIntensity] = React.useState<CrtIntensity>("medium");
  const [bentoCrtPhosphor, setBentoCrtPhosphor] = React.useState<CrtPhosphor>("green");
  const [bentoCrtClicks, setBentoCrtClicks] = React.useState(0);

  const currentRpg = RPG_SCRIPT[rpgNodeId] ?? RPG_SCRIPT.start!;

  const runQuickTerminalCmd = (cmd: string) => {
    const [head, arg] = cmd.split(" ");
    if (head === "clear") {
      setTermPresetLines([]);
      setTermKey((k) => k + 1);
      playSound("toggle");
      return;
    }
    const nextLines = [...termPresetLines, { id: `q-in-${Date.now()}`, type: "input" as const, text: cmd }];
    if (head === "theme" && arg && ["8bit", "gameboy", "rpg", "win98", "neo"].includes(arg)) {
      setTheme(arg as typeof theme);
      nextLines.push({
        id: `q-out-${Date.now()}`,
        type: "system",
        text: `Switched theme to '${arg}'.`,
      });
      playSound("confirm");
    } else if (head === "help") {
      nextLines.push({
        id: `q-out-${Date.now()}`,
        type: "output",
        text: "Commands: help | clear | theme [8bit|gameboy|rpg|win98|neo] | about | whoami",
      });
      playSound("blip");
    } else if (head === "about") {
      nextLines.push({
        id: `q-out-${Date.now()}`,
        type: "output",
        text: "Nibble UI — Multi-era pixel components for React 19 & Tailwind v4.",
      });
      playSound("blip");
    }
    setTermPresetLines(nextLines.slice(-10));
    setTermKey((k) => k + 1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:py-14">
      {/* HERO */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent" className="max-w-full whitespace-nowrap leading-snug">
              <SparklesIcon size={12} className="shrink-0" />
              <span className="nb-font-mono tabular-nums">
                {locale === "vi"
                  ? "125 REGISTRY · 5 KỶ NGUYÊN · MCP"
                  : "125 REGISTRY · 5 PIXEL ERAS · MCP"}
              </span>
            </Badge>
            <Link
              to="/releases"
              className="nb-surface nb-interactive inline-flex min-h-6 items-center gap-1 px-2.5 py-0.5 nb-font-mono text-[11px] font-bold tabular-nums text-[var(--nb-accent)] no-underline"
            >
              <span>{locale === "vi" ? "v0.15.0 · Có gì mới →" : "v0.15.0 · What's New →"}</span>
            </Link>
          </div>

          <h1 className="nb-font-display text-4xl font-bold leading-[1.16] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            <span className="block">{t.home.heroTitleLine1}</span>
            <span className="block" style={{ color: "var(--nb-accent)" }}>
              {t.home.heroTitleLine2}
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
            {t.home.heroSubtitle}
          </p>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            <Link to="/docs/components" className="col-span-2 no-underline sm:col-auto">
              <Button size="md" className="w-full sm:w-auto">
                <SwordIcon size={15} />
                {t.home.ctaComponents}
              </Button>
            </Link>
            <Link to="/templates" className="no-underline">
              <Button variant="secondary" size="md" className="w-full sm:w-auto">
                <SparklesIcon size={15} />
                {locale === "vi" ? "4 Mẫu App" : "4 App Templates"}
              </Button>
            </Link>
            <Link to="/themes" className="no-underline">
              <Button variant="ghost" size="md" className="w-full sm:w-auto">
                {t.home.ctaStudio}
              </Button>
            </Link>
          </div>

          <div className="max-w-lg pt-1">
            <InstallTabs defaultTab="shadcn" />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--nb-muted)]">
            <span>{t.home.hudPressHint}</span>
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex min-h-6 cursor-pointer items-center gap-1 bg-transparent px-1 text-[var(--nb-fg)] hover:underline"
            >
              <Kbd size="sm">⌘</Kbd>
              <Kbd size="sm">K</Kbd>
            </button>
          </div>
        </div>

        {/* Hero Interactive Mini Pixel Desktop / Game HUD */}
        <div className="min-w-0 lg:col-span-6">
          <PixelWindow
            title={t.home.hudTitle}
            icon={<ShieldIcon size={14} />}
            statusBar={
              <>
                <span className="font-mono text-[11px]">{t.home.hudStatusLeft}</span>
                <span className="font-mono text-[11px]">{t.home.hudStatusRight}</span>
              </>
            }
          >
            <div className="space-y-4 p-1">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--nb-border)]/30 pb-3">
                <div className="flex items-center gap-3">
                  <div className="nb-inset flex h-14 w-14 shrink-0 items-center justify-center bg-[var(--nb-surface-alt)]">
                    <HeroPortraitSvg size={44} />
                  </div>
                  <div>
                    <div className="nb-font-display text-sm font-bold uppercase tracking-wide">
                      {t.home.hudSubtitle}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge variant="success">{theme.toUpperCase()}</Badge>
                      <Badge variant="outline">{mode.toUpperCase()}</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <CoinIcon size={16} style={{ color: "var(--nb-warning)" }} />
                  <span className="nb-font-mono tabular-nums">
                    {new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(1337)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <StatBar label="HP" value={hudHp} max={100} kind="hp" />
                <StatBar label="MP" value={hudMp} max={100} kind="mp" />
                <Progress
                  label={t.home.hudQuestLabel}
                  value={hudXp}
                  variant="warning"
                  showValue
                  segments={10}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  className="nb-font-mono tabular-nums"
                  onClick={() => setHudHp((v) => Math.max(0, v - 25))}
                >
                  {t.home.hudDamage}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="nb-font-mono tabular-nums"
                  onClick={() => {
                    setHudHp((v) => Math.min(100, v + 25));
                    setHudMp((v) => Math.min(100, v + 15));
                  }}
                >
                  {t.home.hudHeal}
                </Button>
                <Button
                  size="sm"
                  className="nb-font-mono tabular-nums"
                  onClick={() => setHudXp((v) => (v >= 100 ? 15 : Math.min(100, v + 30)))}
                >
                  <TrophyIcon size={14} />
                  {t.home.hudXp}
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--nb-border)]/30 pt-3">
                <Switch
                  size="sm"
                  label={t.home.hudCrtLabel}
                  checked={crtEnabled}
                  onCheckedChange={setCrtEnabled}
                />
                <Switch
                  size="sm"
                  label={t.home.hudSfxLabel}
                  checked={soundEnabled}
                  onCheckedChange={(checked) => {
                    setSoundEnabled(checked);
                    if (checked) window.setTimeout(() => playSound("confirm"), 20);
                  }}
                />
              </div>
            </div>
          </PixelWindow>
        </div>
      </section>

      {/* 12 MICRO-COMPONENTS LIVE LAB (v0.15.0) */}
      <MicroComponentsLab />

      {/* BENTO SHOWCASE — ALL 8 SIGNATURE BLOCKS */}
      <section id="bento-showcase" className="space-y-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge variant="accent">{t.home.bentoBadge}</Badge>
            <h2 className="nb-font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {t.home.bentoTitle}
            </h2>
            <p className="max-w-2xl text-sm text-[var(--nb-muted)]">
              {t.home.bentoSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a href="#bento-classic" className="no-underline">
              <Button variant="outline" size="sm">
                {t.home.bentoGroupClassic}
              </Button>
            </a>
            <a href="#bento-arcade" className="no-underline">
              <Button variant="outline" size="sm">
                {t.home.bentoGroupArcade}
              </Button>
            </a>
            <a href="#bento-realapp" className="no-underline">
              <Button variant="outline" size="sm">
                {t.home.bentoGroupRealApp}
              </Button>
            </a>
            <Link to="/docs/blocks" className="no-underline">
              <Button size="sm">
                {t.common.viewAll}
                <ChevronRightIcon size={14} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Group 1: Classic HUD & OS (4 Blocks) */}
        <div id="bento-classic" className="space-y-4 scroll-mt-24">
          <div className="flex items-center gap-2 border-b-2 border-[var(--nb-border)]/30 pb-2">
            <Badge variant="outline">01–04</Badge>
            <h3 className="nb-font-display text-lg font-bold tracking-wide uppercase">
              {t.home.bentoGroupClassic}
            </h3>
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
          {/* 1. RpgDialog — open editorial showcase without outer box-in-box clutter */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                  {t.home.rpgTitle}
                </h4>
                <p className="text-xs text-[var(--nb-muted)]">{t.home.rpgBranchTag}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setRpgNodeId("start");
                  setRpgReplayKey((k) => k + 1);
                }}
              >
                {t.home.rpgReplay}
              </Button>
            </div>
            <RpgDialog
              key={`${rpgNodeId}-${rpgReplayKey}-${locale}`}
              speaker={pickText(currentRpg.speaker, locale)}
              portrait={
                currentRpg.portrait === "wizard" ? (
                  <WizardPortraitSvg size={48} />
                ) : (
                  <HeroPortraitSvg size={48} />
                )
              }
              text={pickText(currentRpg.text, locale)}
              speed={18}
              choices={currentRpg.choices.map((c) => ({
                id: c.id,
                label: pickText(c.label, locale),
              }))}
              onSelectChoice={(choiceId) => {
                const chosen = currentRpg.choices.find((c) => c.id === choiceId);
                if (chosen) {
                  setRpgNodeId(chosen.next);
                  setRpgReplayKey((k) => k + 1);
                }
              }}
            />
          </div>

          {/* 2. StatBar */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="space-y-0.5">
              <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                {t.home.statTitle}
              </h4>
              <p className="text-xs text-[var(--nb-muted)]">{t.home.statHint}</p>
            </div>
            <div className="nb-surface flex flex-1 flex-col justify-between gap-4 bg-[var(--nb-surface)] p-5">
              <div className="space-y-3.5">
                <StatBar label="HP" value={statHp} max={100} kind="hp" />
                <StatBar label="MP" value={statMp} max={100} kind="mp" />
                <StatBar label="XP" value={statXp} max={100} kind="xp" />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setStatHp((v) => Math.max(0, v - 25))}
                >
                  {t.home.statDamage}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setStatHp((v) => Math.min(100, v + 20))}
                >
                  {t.home.statHeal}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStatMp((v) => Math.max(0, v - 25))}
                >
                  <BoltIcon size={14} />
                  {t.home.statCast}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setStatXp((v) => (v >= 100 ? 0 : Math.min(100, v + 35)))}
                >
                  {t.home.statGainXp}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setStatHp(70);
                    setStatMp(60);
                    setStatXp(35);
                  }}
                >
                  {t.home.statReset}
                </Button>
              </div>
            </div>
          </div>

          {/* 3. PixelWindow — standalone hero frame without redundant outer Card */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="space-y-0.5">
              <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                {t.home.winTitle}
              </h4>
              <p className="text-xs text-[var(--nb-muted)]">{t.home.winHint}</p>
            </div>
            <PixelWindow
                title="WORKSPACE.WIN"
                menuBar={
                  <div className="flex gap-3 text-[11px] font-bold">
                    <span>{t.home.winMenuFile}</span>
                    <span>{t.home.winMenuEdit}</span>
                    <span>{t.home.winMenuView}</span>
                  </div>
                }
                statusBar={<span>{t.home.winStatus}</span>}
              >
                <div className="space-y-2 p-1">
                  <div className="nb-font-display text-sm font-bold">
                    {t.home.winBodyTitle}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                    {t.home.winBodyText}
                  </p>
                </div>
              </PixelWindow>
          </div>

          {/* 4. RetroTerminal — standalone hero frame without redundant outer Card */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="space-y-0.5">
              <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                {t.home.termTitle}
              </h4>
              <p className="text-xs text-[var(--nb-muted)]">{t.home.termHint}</p>
            </div>
            <div className="space-y-3">
              <RetroTerminal
                key={termKey}
                title="NIBBLE_SHELL.SH"
                initialLines={termPresetLines}
              />
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-[var(--nb-muted)]">
                  {t.home.termQuickLabel}
                </span>
                {["help", "theme rpg", "theme win98", "theme gameboy", "about", "clear"].map(
                  (cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => runQuickTerminalCmd(cmd)}
                      className="nb-surface nb-tactile-chip cursor-pointer px-2 py-0.5 font-mono text-[11px] font-bold"
                    >
                      {cmd}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Group 2: Arcade & Audio (4 Phase 2 Blocks) */}
        <div id="bento-arcade" className="space-y-4 scroll-mt-24">
          <div className="flex items-center gap-2 border-b-2 border-[var(--nb-border)]/30 pb-2">
            <Badge variant="accent">05–08 · NEW</Badge>
            <h3 className="nb-font-display text-lg font-bold tracking-wide uppercase">
              {t.home.bentoGroupArcade}
            </h3>
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            {/* 5. PixelPlayer — standalone hero frame */}
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                    {t.home.playerTitle}
                  </h4>
                  <p className="text-xs text-[var(--nb-muted)]">{t.home.playerHint}</p>
                </div>
                <Link to="/docs/components/pixel-player" className="shrink-0 whitespace-nowrap no-underline">
                  <Button variant="ghost" size="sm">
                    {t.common.openDemo} →
                  </Button>
                </Link>
              </div>
              <div className="nb-well flex flex-1 items-center justify-center p-5">
                <PixelPlayer className="max-w-full" />
              </div>
            </div>

            {/* 6. InventoryGrid — standalone hero frame */}
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                    {t.home.inventoryTitle}
                  </h4>
                  <p className="text-xs text-[var(--nb-muted)]">{t.home.inventoryHint}</p>
                </div>
                <Link to="/docs/components/inventory-grid" className="shrink-0 whitespace-nowrap no-underline">
                  <Button variant="ghost" size="sm">
                    {t.common.openDemo} →
                  </Button>
                </Link>
              </div>
              <InventoryGrid
                title={isVi ? "TÚI ĐỒ HIỆP SĨ" : "HERO INVENTORY"}
                items={bentoInventory}
                columns={4}
                totalSlots={8}
                onEquip={(item) =>
                  setBentoInventory((prev) =>
                    prev.map((entry) =>
                      entry.id === item.id
                        ? { ...entry, equipped: !entry.equipped }
                        : entry,
                    ),
                  )
                }
              />
            </div>

            {/* 7. ArcadeDock */}
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                    {t.home.dockTitle}
                  </h4>
                  <p className="text-xs text-[var(--nb-muted)]">{t.home.dockHint}</p>
                </div>
                <Link to="/docs/components/arcade-dock" className="shrink-0 whitespace-nowrap no-underline">
                  <Button variant="ghost" size="sm">
                    {t.common.openDemo} →
                  </Button>
                </Link>
              </div>
              <div className="nb-well flex flex-1 flex-col items-center justify-center gap-4 p-5">
                <div className="w-full max-w-full overflow-x-auto px-2 pt-8 pb-2 text-center">
                  <ArcadeDock
                    items={createSampleDockItems(isVi)}
                    activeId={bentoDockActive}
                    onSelect={(item) => setBentoDockActive(item.id)}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--nb-muted)]">
                  <span>{t.home.dockActiveLabel}</span>
                  <Badge variant="accent">{bentoDockActive.toUpperCase()}</Badge>
                </div>
              </div>
            </div>

            {/* 8. CrtOverlay */}
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <h4 className="nb-font-display text-base font-bold text-[var(--nb-fg)]">
                    {t.home.crtTitle}
                  </h4>
                  <p className="text-xs text-[var(--nb-muted)]">{t.home.crtHint}</p>
                </div>
                <Link to="/docs/components/crt-overlay" className="shrink-0 whitespace-nowrap no-underline">
                  <Button variant="ghost" size="sm">
                    {t.common.openDemo} →
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                <div className="nb-frame relative isolate overflow-hidden bg-[var(--nb-bg)] p-5">
                  <div className="relative z-10 space-y-2.5 text-center">
                    <Badge variant="outline">{t.home.crtSampleTitle}</Badge>
                    <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nb-muted)]">
                      {t.home.crtSampleDesc}
                    </p>
                    <Button size="sm" onClick={() => setBentoCrtClicks((c) => c + 1)}>
                      {t.home.crtClicksLabel} {bentoCrtClicks}
                    </Button>
                  </div>
                  <CrtOverlay
                    enabled={bentoCrtEnabled}
                    intensity={bentoCrtIntensity}
                    phosphor={bentoCrtPhosphor}
                    scope="container"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Switch
                    size="sm"
                    label="CRT"
                    checked={bentoCrtEnabled}
                    onCheckedChange={setBentoCrtEnabled}
                  />
                  <div className="flex flex-wrap gap-1">
                    {(["subtle", "medium", "heavy"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setBentoCrtIntensity(lvl)}
                        className={`nb-surface nb-tactile-chip cursor-pointer px-2 py-0.5 text-[10px] font-bold uppercase ${
                          bentoCrtIntensity === lvl
                            ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!"
                            : ""
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(["none", "green", "amber", "cyan"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setBentoCrtPhosphor(p)}
                        className={`nb-surface nb-tactile-chip cursor-pointer px-2 py-0.5 text-[10px] font-bold uppercase ${
                          bentoCrtPhosphor === p
                            ? "bg-[var(--nb-accent)]! text-[var(--nb-accent-fg)]!"
                            : ""
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Group 3: Real-App & Data Flow (Phase 4 Connected App Studio) */}
        <React.Suspense
          fallback={
            <div className="nb-frame p-8 text-center text-xs font-bold text-[var(--nb-muted)]">
              Loading Connected App Studio...
            </div>
          }
        >
          <ConnectedAppShowcase />
        </React.Suspense>
      </section>

      {/* 5-ERA THEME CARDS */}
      <section className="space-y-6">
        <div className="space-y-2">
          <Badge variant="outline">{t.home.erasBadge}</Badge>
          <h2 className="nb-font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {t.home.erasTitle}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--nb-muted)]">
            {t.home.erasSubtitle}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {THEME_ERAS.map((era) => {
            const active = era.id === theme;
            const swatches = era.swatches[mode];
            return (
              <NibbleProvider key={era.id} target="self" theme={era.id} mode={mode}>
                <button
                  type="button"
                  onClick={() => {
                    setTheme(era.id);
                    playSound("confirm");
                  }}
                  aria-pressed={active}
                  className="nb-frame nb-interactive flex h-full w-full cursor-pointer flex-col justify-between gap-3 p-4 text-left"
                  style={
                    active
                      ? { outline: "3px solid var(--nb-accent)", outlineOffset: "2px" }
                      : undefined
                  }
                >
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="nb-font-display text-xs font-bold uppercase tracking-wider opacity-80">
                        {era.eraTag}
                      </span>
                      {active ? (
                        <CheckIcon size={14} style={{ color: "var(--nb-accent)" }} />
                      ) : null}
                    </div>
                    <div className="nb-font-display text-lg font-bold leading-tight">
                      {pickText(era.name, locale)}
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: "var(--nb-muted)" }}>
                      {pickText(era.traits, locale)}
                    </p>
                  </div>

                  <div className="w-full space-y-2.5 pt-1">
                    <div className="grid grid-cols-4 gap-1">
                      {swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-5 border border-black/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div
                      className="nb-font-display px-2 py-1 text-center text-[11px] font-bold uppercase"
                      style={{
                        backgroundColor: "var(--nb-accent)",
                        color: "var(--nb-accent-fg)",
                      }}
                    >
                      {active ? t.home.erasActive : t.home.erasApply}
                    </div>
                  </div>
                </button>
              </NibbleProvider>
            );
          })}
        </div>
      </section>

      {/* FULL-APP TEMPLATES TEASER */}
      <section className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <Badge variant="accent">
                <SparklesIcon size={12} />
                <span>
                  {locale === "vi"
                    ? "MỚI TRONG v0.15 · 4 MẪU ỨNG DỤNG CHẠY THẬT"
                    : "NEW IN v0.15 · 4 LIVE FULL-APP TEMPLATES"}
                </span>
              </Badge>
              <h2 className="nb-font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {locale === "vi"
                  ? "Khởi Động Nhanh Với 4 Full-App Templates"
                  : "Ship Faster With 4 Full-App Templates"}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--nb-muted)]">
                {locale === "vi"
                  ? "Xem trực tiếp và chơi thử 4 ứng dụng hoàn chỉnh (Retro OS Desktop, RPG Studio Portfolio, AI Command Workspace, SaaS Ops Dashboard) đổi nóng qua 5 thời đại theme × Sáng/Tối — cài ngay qua CLI."
                  : "Preview and interact live with 4 complete apps (Retro OS Desktop, RPG Studio Portfolio, AI Command Workspace, SaaS Ops Dashboard) across 5 pixel eras × Light/Dark — install in one CLI command."}
              </p>
            </div>
            <Link to="/templates" className="shrink-0 no-underline">
              <Button size="md">
                {locale === "vi" ? "Mở Live Preview" : "Open Live Preview"}
                <ChevronRightIcon size={14} />
              </Button>
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                id: "template-os-desktop",
                tag: "64-BIT OS",
                titleEn: "Retro Pixel OS",
                titleVi: "Retro Pixel OS",
                descEn: "24h animated wallpaper, windows, terminal, chiptune & dock.",
                descVi: "Hình nền động 24h, cửa sổ ứng dụng, terminal & dock.",
                gradient: "linear-gradient(135deg, #173668 0%, #5aa6ee 55%, #f59e0b 100%)",
              },
              {
                id: "template-rpg-portfolio",
                tag: "PORTFOLIO",
                titleEn: "RPG Studio Portfolio",
                titleVi: "Portfolio RPG Studio",
                descEn: "Living hero, branching RpgDialog, gallery & scenic footer.",
                descVi: "Hero sống 24h, RpgDialog rẽ nhánh, tranh & footer động.",
                gradient: "linear-gradient(135deg, #4b316b 0%, #c85866 60%, #ffc074 100%)",
              },
              {
                id: "template-ai-workspace",
                tag: "AI AGENT",
                titleEn: "AI Command Workspace",
                titleVi: "AI Command Workspace",
                descEn: "ChatComposer, ToolCallCard, ApprovalPrompt & token bar.",
                descVi: "ChatComposer, ToolCallCard, duyệt lệnh & context bar.",
                gradient: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #06b6d4 100%)",
              },
              {
                id: "template-ops-dashboard",
                tag: "SAAS OPS",
                titleEn: "SaaS Ops Dashboard",
                titleVi: "SaaS Ops Dashboard",
                descEn: "KPIs, uptime heatmap, charts, data table & kanban.",
                descVi: "KPI, uptime heatmap, biểu đồ, bảng & kanban.",
                gradient: "linear-gradient(135deg, #132215 0%, #15803d 55%, #4ade80 100%)",
              },
            ].map((tpl) => (
              <Link
                key={tpl.id}
                to={`/templates?template=${tpl.id}`}
                className="nb-surface nb-interactive flex flex-col overflow-hidden text-[var(--nb-fg)] no-underline"
              >
                <div
                  className="flex h-16 items-end justify-between px-3 py-2 text-white"
                  style={{ background: tpl.gradient }}
                >
                  <span className="border border-white/50 bg-black/35 px-1.5 py-0.5 font-mono text-[9px] font-bold">
                    {tpl.tag}
                  </span>
                  <span className="font-mono text-[10px] font-bold opacity-90">LIVE &gt;</span>
                </div>
                <div className="space-y-1 p-3">
                  <div className="nb-font-display text-xs font-bold uppercase tracking-wide">
                    {locale === "vi" ? tpl.titleVi : tpl.titleEn}
                  </div>
                  <p className="text-[11px] leading-snug text-[var(--nb-muted)]">
                    {locale === "vi" ? tpl.descVi : tpl.descEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PIXEL WORLD & PHASE 6 LIVING SHOWCASE TEASER */}
      <section className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
        <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="accent">
              <SparklesIcon size={12} />
              <span>{locale === "vi" ? "64-BIT, COMPOSER & 36 STAMPS" : "64-BIT, COMPOSER & 36 STAMPS"}</span>
            </Badge>
            <h2 className="nb-font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {locale === "vi"
                ? "Xưởng Ghép Tranh 64-BIT, 36 Stamps & MCP"
                : "64-BIT Scene Composer, 36 Stamps & MCP"}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--nb-muted)]">
              {locale === "vi"
                ? "Kéo-thả 36 mảnh ghép 32px/64px trên PixelSceneComposer xuất ảnh PNG HD & React JSX, 4 thế giới PixelLivingCard kéo 24h chuẩn 8/16/32/64-BIT, PixelVfxStudio, PixelScenicFooter cùng Skills Pack & MCP mã nguồn mở."
                : "Drag and drop 36 animated 32px/64px stamps inside PixelSceneComposer with HD PNG & JSX export, four 24h 8/16/32/64-BIT PixelLivingCard worlds, PixelVfxStudio, PixelScenicFooter, plus open-source Skills & MCP server."}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="nb-surface space-y-0.5 p-2.5">
                <div className="nb-font-mono text-lg font-bold tabular-nums text-[var(--nb-accent)]">63</div>
                <div className="text-[10px] font-bold uppercase text-[var(--nb-muted)]">UI Components</div>
              </div>
              <div className="nb-surface space-y-0.5 p-2.5">
                <div className="nb-font-mono text-lg font-bold tabular-nums text-[var(--nb-accent)]">59</div>
                <div className="text-[10px] font-bold uppercase text-[var(--nb-muted)]">Blocks (4 Apps)</div>
              </div>
              <div className="nb-surface space-y-0.5 p-2.5">
                <div className="nb-font-mono text-lg font-bold tabular-nums text-[var(--nb-accent)]">113</div>
                <div className="text-[10px] font-bold uppercase text-[var(--nb-muted)]">Pixel Icons</div>
              </div>
              <div className="nb-surface space-y-0.5 p-2.5">
                <div className="nb-font-mono text-lg font-bold tabular-nums text-[var(--nb-accent)]">36</div>
                <div className="text-[10px] font-bold uppercase text-[var(--nb-muted)]">64px Stamps</div>
              </div>
              <div className="nb-surface space-y-0.5 p-2.5">
                <div className="nb-font-mono text-lg font-bold tabular-nums text-[var(--nb-accent)]">125</div>
                <div className="text-[10px] font-bold uppercase text-[var(--nb-muted)]">Registry Items</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link to="/world" className="no-underline">
                <Button size="sm">
                  {locale === "vi" ? "Mở Xưởng Ghép Tranh" : "Open Scene Composer"}
                  <ChevronRightIcon size={14} />
                </Button>
              </Link>
              <Link to="/docs/components/pixel-scene-composer" className="no-underline">
                <Button size="sm" variant="secondary">
                  {locale === "vi" ? "Docs Composer" : "Composer Docs"}
                </Button>
              </Link>
              <Link to="/docs/skills" className="no-underline">
                <Button size="sm" variant="outline">
                  {locale === "vi" ? "AI Skills & MCP" : "AI Skills & MCP"}
                </Button>
              </Link>
              <Link to="/docs/icons" className="no-underline">
                <Button size="sm" variant="outline">
                  {locale === "vi" ? "Xuất Icon JSX/SVG/PNG" : "Icon Exporter"}
                </Button>
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[300px] lg:col-span-5 lg:max-w-[320px]">
            <PixelLivingCard
              defaultWorld="alpine-weather"
              defaultHour={9.5}
              bitDepth="32bit"
              locale={locale === "vi" ? "vi" : "en"}
              location={locale === "vi" ? "Đỉnh Núi · 24H" : "Alpine Ridge · 24H"}
              showWorldSwitcher
              showScrubber
            />
          </div>
        </div>
      </section>

      {/* SCENIC FOOTER PREVIEW */}
      <section className="nb-frame overflow-hidden">
        <PixelScenicFooter
          variant="meadow-sky"
          bitDepth="32bit"
          interactiveSwitcher
          locale={locale === "vi" ? "vi" : "en"}
          onSubscribe={() => playSound("confirm")}
        />
      </section>

      {/* DUAL DISTRIBUTION */}
      <section className="space-y-6">
        <div className="space-y-2">
          <Badge variant="success">{t.home.distBadge}</Badge>
          <h2 className="nb-font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {t.home.distTitle}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--nb-muted)]">
            {t.home.distSubtitle}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Card variant="elevated">
            <CardHeader>
              <Badge variant="default" className="w-fit">
                NPM
              </Badge>
              <CardTitle className="mt-1">{t.home.distNpmTitle}</CardTitle>
              <CardDescription>{t.home.distNpmDesc}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 pb-5">
              <div className="nb-inset p-2.5 font-mono text-xs">
                npm i nibble-ui
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <Badge variant="accent" className="w-fit">
                REGISTRY
              </Badge>
              <CardTitle className="mt-1">{t.home.distRegistryTitle}</CardTitle>
              <CardDescription>{t.home.distRegistryDesc}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 pb-5">
              <a
                href={assetUrl("/r/registry.json")}
                target="_blank"
                rel="noreferrer"
                className="nb-surface nb-interactive inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--nb-fg)] no-underline"
              >
                <TerminalIcon size={13} />
                /r/registry.json
              </a>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                AI READY
              </Badge>
              <CardTitle className="mt-1">{t.home.distAiTitle}</CardTitle>
              <CardDescription>{t.home.distAiDesc}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 pb-5">
              <a
                href={assetUrl("/llms.txt")}
                target="_blank"
                rel="noreferrer"
                className="nb-surface nb-interactive inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--nb-fg)] no-underline"
              >
                <SparklesIcon size={13} />
                /llms.txt
              </a>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
