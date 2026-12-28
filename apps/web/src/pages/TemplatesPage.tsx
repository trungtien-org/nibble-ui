import * as React from "react";
import {
  Badge,
  BarChartIcon,
  Button,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  CpuIcon,
  LayersIcon,
  MoonIcon,
  NibbleProvider,
  SparklesIcon,
  SunIcon,
  SwordIcon,
  TemplateAiWorkspace,
  TemplateOpsDashboard,
  TemplateOsDesktop,
  TemplateRpgPortfolio,
  TerminalIcon,
  type NibbleMode,
  type NibbleTheme,
  useNibble,
} from "nibble-ui";
import { THEME_ERAS } from "../data/themes";
import { useI18n } from "../i18n";
import { copyToClipboard } from "../lib/copy";
import { Link } from "../lib/router";

type TemplateId =
  | "template-os-desktop"
  | "template-rpg-portfolio"
  | "template-ai-workspace"
  | "template-ops-dashboard";

type ViewportMode = "desktop" | "tablet" | "mobile";

interface TemplateEntry {
  id: TemplateId;
  cliCommand: string;
  accentLabel: string;
  title: { en: string; vi: string };
  shortTitle: { en: string; vi: string };
  tagline: { en: string; vi: string };
  description: { en: string; vi: string };
  hint: { en: string; vi: string };
  blocks: readonly string[];
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const TEMPLATES: readonly TemplateEntry[] = [
  {
    id: "template-os-desktop",
    cliCommand: "npx @nibble-ui/cli add template-os-desktop",
    accentLabel: "64-BIT OS",
    title: {
      en: "Retro Pixel OS Desktop",
      vi: "Hệ Điều Hành Retro Pixel OS",
    },
    shortTitle: {
      en: "OS Desktop",
      vi: "OS Desktop",
    },
    tagline: {
      en: "Living 24h wallpaper + windowed apps",
      vi: "Hình nền động 24h + cửa sổ ứng dụng",
    },
    description: {
      en: "A tactile retro desktop OS floating above a 64-BIT 24-hour animated pixel wallpaper. Toggle Terminal, Chiptune Player, Weather, and Files windows, tweak controls, and launch apps from ArcadeDock.",
      vi: "Hệ điều hành desktop retro chạy trên hình nền động 64-BIT 24 giờ. Mở/đóng cửa sổ Terminal, Chiptune Player, Thời tiết, Kho tệp, chỉnh Control Center và khởi chạy ứng dụng từ ArcadeDock.",
    },
    hint: {
      en: "Try opening apps in the dock, scrubbing the 24h time presets, or typing 'help' inside Terminal.",
      vi: "Thử mở các ứng dụng trên dock, đổi khung giờ 24h, đổi thời tiết hoặc gõ 'help' trong Terminal.",
    },
    blocks: [
      "PixelScene",
      "PixelWindow",
      "RetroTerminal",
      "PixelPlayer",
      "PixelWeatherWorld",
      "InventoryGrid",
      "PixelControlCenter",
      "ArcadeDock",
    ],
    icon: TerminalIcon,
  },
  {
    id: "template-rpg-portfolio",
    cliCommand: "npx @nibble-ui/cli add template-rpg-portfolio",
    accentLabel: "5 REALMS · RPG",
    title: {
      en: "Pixel RPG Studio Portfolio",
      vi: "Portfolio Indie Studio RPG",
    },
    shortTitle: {
      en: "RPG Portfolio",
      vi: "RPG Portfolio",
    },
    tagline: {
      en: "5 cosmic realms, gallery & scenic footer",
      vi: "5 Realms Vũ Trụ, phòng tranh & footer động",
    },
    description: {
      en: "Exhibition-ready indie studio portfolio with 5 switchable mythic/cosmic realms (Sakura Forge, Saturn Observatory, World Tree Cosmos, Sky Island Citadel, Lunar Sanctum), 64-BIT PixelPainting archive, branching RpgDialog bio, StatBar skill tree, and PixelScenicFooter.",
      vi: "Trang portfolio indie studio với 5 phiên bản Vũ Trụ/Thần Thoại (Sakura Forge, Saturn Observatory, World Tree Cosmos, Sky Island Citadel, Lunar Sanctum), phòng tranh 64-BIT PixelPainting, hội thoại rẽ nhánh RpgDialog, StatBar và PixelScenicFooter.",
    },
    hint: {
      en: "Switch between the 5 cosmic realm editions below the header, branch RPG dialogue choices, and browse the gallery.",
      vi: "Thử chuyển 5 Realms Vũ Trụ ngay dưới header, bấm lựa chọn hội thoại RPG để rẽ nhánh và xem phòng tranh động.",
    },
    blocks: [
      "PixelTreeCard",
      "RpgDialog",
      "StatBar",
      "InventoryGrid",
      "PixelPainting",
      "PixelCardDeck",
      "PixelFolder",
      "PixelScenicFooter",
    ],
    icon: SwordIcon,
  },
  {
    id: "template-ai-workspace",
    cliCommand: "npx @nibble-ui/cli add template-ai-workspace",
    accentLabel: "AGENT STUDIO",
    title: {
      en: "Pixel AI Command Workspace",
      vi: "Trung Tâm Điều Khiển AI Agent",
    },
    shortTitle: {
      en: "AI Workspace",
      vi: "AI Workspace",
    },
    tagline: {
      en: "Live chat, tool traces & token meter",
      vi: "Chat AI, tool call & thanh context window",
    },
    description: {
      en: "Complete retro-modern AI agent cockpit combining ChatComposer, collapsible ToolCallCard traces, risk ApprovalPrompt, live ContextWindow token meter, RetroTerminal logs, and CodeBlock inspection.",
      vi: "Buồng lái điều khiển AI Agent đầy đủ gồm ChatComposer, thẻ theo dõi ToolCallCard, xác nhận lệnh rủi ro ApprovalPrompt, thanh ngữ cảnh ContextWindow, RetroTerminal và CodeBlock.",
    },
    hint: {
      en: "Send a prompt, switch models, approve or deny pending actions, and inspect JSON tool traces.",
      vi: "Gửi thử câu lệnh AI, đổi model, duyệt hoặc từ chối thao tác rủi ro và mở xem log JSON của tool call.",
    },
    blocks: [
      "ChatComposer",
      "ToolCallCard",
      "ApprovalPrompt",
      "ContextWindow",
      "RetroTerminal",
      "NotificationCenter",
      "CodeBlock",
      "JsonInspector",
    ],
    icon: CpuIcon,
  },
  {
    id: "template-ops-dashboard",
    cliCommand: "npx @nibble-ui/cli add template-ops-dashboard",
    accentLabel: "SAAS OPS",
    title: {
      en: "Pixel SaaS Ops Dashboard",
      vi: "Bảng Điều Hành SaaS & Ops",
    },
    shortTitle: {
      en: "Ops Dashboard",
      vi: "Ops Dashboard",
    },
    tagline: {
      en: "KPIs, uptime, table, kanban & secrets",
      vi: "KPI, uptime, bảng dữ liệu, kanban & API key",
    },
    description: {
      en: "Production-style analytics and incident response dashboard uniting AnnouncementBar, AnimatedNumber KPIs, UptimeBar, PixelHeatmap, PixelChart, DataTable, KanbanBoard, ActivityFeed, and SecretField.",
      vi: "Bảng điều hành phân tích & xử lý sự cố SaaS kết hợp AnnouncementBar, KPI AnimatedNumber, UptimeBar, PixelHeatmap, PixelChart, DataTable, KanbanBoard, ActivityFeed và SecretField.",
    },
    hint: {
      en: "Switch timeframes (24H/7D/30D), navigate dashboard tabs, filter releases, or drag Kanban cards.",
      vi: "Chuyển khung thời gian (24H/7D/30D), duyệt các tab tổng quan, lọc bảng release hoặc kéo thẻ Kanban.",
    },
    blocks: [
      "AnnouncementBar",
      "AnimatedNumber",
      "UptimeBar",
      "PixelHeatmap",
      "PixelChart",
      "DataTable",
      "KanbanBoard",
      "ActivityFeed",
      "SecretField",
    ],
    icon: BarChartIcon,
  },
];

const TEMPLATE_IDS = new Set<string>(TEMPLATES.map((item) => item.id));

function getInitialTemplateId(): TemplateId {
  if (typeof window === "undefined") return "template-os-desktop";
  const params = new URLSearchParams(window.location.search);
  const candidate = params.get("template");
  if (candidate && TEMPLATE_IDS.has(candidate)) {
    return candidate as TemplateId;
  }
  const hash = window.location.hash.replace(/^#/, "");
  if (hash && TEMPLATE_IDS.has(hash)) {
    return hash as TemplateId;
  }
  return "template-os-desktop";
}

function getViewportMaxWidth(vp: ViewportMode): string | undefined {
  if (vp === "tablet") return "768px";
  if (vp === "mobile") return "390px";
  return undefined;
}

export function TemplatesPage() {
  const { theme: pageTheme, mode: pageMode, density: pageDensity, playSound } = useNibble();
  const { locale } = useI18n();
  const isVi = locale === "vi";
  const lang = isVi ? "vi" : "en";

  const [activeId, setActiveId] = React.useState<TemplateId>(getInitialTemplateId);
  const [stageTheme, setStageTheme] = React.useState<NibbleTheme>(pageTheme);
  const [stageMode, setStageMode] = React.useState<NibbleMode>(pageMode);
  const [synced, setSynced] = React.useState(true);
  const [viewport, setViewport] = React.useState<ViewportMode>("desktop");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const stageSectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    if (synced) {
      setStageTheme(pageTheme);
      setStageMode(pageMode);
    }
  }, [synced, pageTheme, pageMode]);

  const activeTemplate =
    TEMPLATES.find((item) => item.id === activeId) ?? TEMPLATES[0]!;

  const selectTemplate = (id: TemplateId, scrollToStage = false) => {
    setActiveId(id);
    playSound("click");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("template", id);
      window.history.replaceState({}, "", url.pathname + url.search);
    }
    if (scrollToStage) {
      stageSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCopyCli = async (cmd: string, id: string) => {
    await copyToClipboard(cmd);
    setCopiedId(id);
    playSound("confirm");
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1800);
  };

  const renderActiveTemplate = () => {
    switch (activeId) {
      case "template-os-desktop":
        return <TemplateOsDesktop key={`os-${lang}`} locale={lang} />;
      case "template-rpg-portfolio":
        return <TemplateRpgPortfolio key={`rpg-${lang}`} locale={lang} />;
      case "template-ai-workspace":
        return <TemplateAiWorkspace key={`ai-${lang}`} locale={lang} />;
      case "template-ops-dashboard":
        return <TemplateOpsDashboard key={`ops-${lang}`} locale={lang} />;
    }
  };

  const frameMaxWidth = getViewportMaxWidth(viewport);

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 overflow-x-clip px-3 py-7 sm:px-6 lg:py-10">
      {/* HERO HEADER */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">
            <SparklesIcon size={12} />
            <span>
              {isVi
                ? "MỚI TRONG v0.8 · 4 MẪU FULL-APP"
                : "NEW IN v0.8 · 4 FULL-APP TEMPLATES"}
            </span>
          </Badge>
          <Badge variant="outline">CLI &amp; shadcn Registry Ready</Badge>
        </div>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-2.5">
            <h1 className="nb-font-display text-3xl font-bold leading-snug tracking-tight sm:text-4xl lg:text-5xl">
              {isVi
                ? "Kho Mẫu Ứng Dụng Pixel Trực Tiếp"
                : "Live Full-App Pixel Templates"}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
              {isVi
                ? "Bấm chơi thử trực tiếp 4 ứng dụng hoàn chỉnh ghép từ Nibble UI ngay bên dưới — đổi nóng 5 thời đại theme, chế độ Sáng/Tối và khung nhìn Desktop/Tablet/Mobile rồi cài về dự án chỉ với 1 dòng CLI."
                : "Play directly with 4 complete applications built from Nibble UI blocks — hot-swap all 5 pixel eras, Light/Dark modes, and Desktop/Tablet/Mobile viewports, then install any template with one CLI command."}
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-2.5">
            {[
              { val: "4", label: isVi ? "Mẫu App" : "Templates" },
              { val: "5×2", label: isVi ? "Theme L/D" : "Eras L/D" },
              { val: "113", label: isVi ? "Mục Reg." : "Registry" },
              { val: "EN/VI", label: isVi ? "Song ngữ" : "Bilingual" },
            ].map((stat) => (
              <div key={stat.label} className="nb-surface min-w-[78px] px-3 py-2 text-center">
                <div className="nb-font-display text-base font-bold text-[var(--nb-accent)] sm:text-lg">
                  {stat.val}
                </div>
                <div className="text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4-TEMPLATE SWITCHER BAR */}
        <div
          role="tablist"
          aria-label={isVi ? "Chọn mẫu ứng dụng" : "Select template"}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {TEMPLATES.map((tpl, idx) => {
            const Icon = tpl.icon;
            const active = tpl.id === activeId;
            return (
              <button
                key={tpl.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTemplate(tpl.id)}
                className={`nb-interactive flex cursor-pointer items-start gap-3 border-[length:var(--nb-border-width)] p-3 text-left transition-colors ${
                  active
                    ? "border-[var(--nb-border)] bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                    : "border-[var(--nb-border)] bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                }`}
                style={
                  active
                    ? { boxShadow: "var(--nb-shadow-offset) var(--nb-shadow-offset) 0 0 var(--nb-shadow-color)" }
                    : undefined
                }
              >
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] ${
                    active
                      ? "bg-[var(--nb-bg)] text-[var(--nb-fg)]"
                      : "bg-[var(--nb-surface-alt)] text-[var(--nb-accent)]"
                  }`}
                >
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="nb-font-mono text-[10px] font-bold uppercase opacity-80">
                      0{idx + 1} · {tpl.accentLabel}
                    </span>
                  </div>
                  <div className="nb-font-display truncate text-xs font-bold uppercase tracking-wide sm:text-[13px]">
                    {tpl.shortTitle[lang]}
                  </div>
                  <div className="truncate text-[11px] opacity-85">
                    {tpl.tagline[lang]}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* LIVE PREVIEW STAGE */}
      <section ref={stageSectionRef} className="scroll-mt-20 space-y-3">
        <div className="nb-frame overflow-hidden bg-[var(--nb-surface)]">
          {/* STAGE TOOLBAR */}
          <div className="flex min-w-0 flex-col gap-3 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] p-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Left: Isolated Theme + Mode */}
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={isVi ? "Đổi theme khung xem trước" : "Preview stage theme"}
                className="flex flex-wrap items-center gap-0.5 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5"
              >
                {THEME_ERAS.map((era) => {
                  const isActive = era.id === stageTheme;
                  return (
                    <button
                      key={era.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setSynced(false);
                        setStageTheme(era.id);
                        playSound("click");
                      }}
                      className={`nb-font-display cursor-pointer whitespace-nowrap px-2 py-1 text-[10px] font-bold uppercase transition-colors ${
                        isActive
                          ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                          : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                      }`}
                    >
                      {era.shortLabel}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSynced(false);
                  setStageMode((m) => (m === "light" ? "dark" : "light"));
                  playSound("toggle");
                }}
                className="nb-surface nb-interactive inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[11px] font-bold uppercase"
                aria-label={stageMode === "light" ? "Switch stage to dark" : "Switch stage to light"}
              >
                {stageMode === "light" ? <MoonIcon size={13} /> : <SunIcon size={13} />}
                <span>{stageMode === "light" ? (isVi ? "Tối" : "Dark") : (isVi ? "Sáng" : "Light")}</span>
              </button>

              {!synced ? (
                <button
                  type="button"
                  onClick={() => {
                    setSynced(true);
                    setStageTheme(pageTheme);
                    setStageMode(pageMode);
                    playSound("confirm");
                  }}
                  className="nb-surface nb-interactive inline-flex h-8 cursor-pointer items-center px-2.5 text-[10px] font-bold uppercase text-[var(--nb-accent)]"
                >
                  {isVi ? "Đồng bộ trang" : "Sync page"}
                </button>
              ) : (
                <Badge variant="outline" className="hidden h-7 items-center text-[10px] sm:inline-flex">
                  {isVi ? "Đồng bộ" : "Synced"}
                </Badge>
              )}
            </div>

            {/* Right: Viewport + CLI Copy + Docs */}
            <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={isVi ? "Kích thước khung nhìn" : "Viewport width"}
                className="hidden items-center gap-0.5 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] p-0.5 md:inline-flex"
              >
                {(
                  [
                    { id: "desktop", label: "100%" },
                    { id: "tablet", label: "768px" },
                    { id: "mobile", label: "390px" },
                  ] as const
                ).map((vp) => {
                  const isActive = viewport === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setViewport(vp.id);
                        playSound("blip");
                      }}
                      className={`nb-font-mono cursor-pointer px-2 py-1 text-[10px] font-bold uppercase ${
                        isActive
                          ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                          : "text-[var(--nb-fg)] hover:bg-[var(--nb-surface-alt)]"
                      }`}
                    >
                      {vp.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => void handleCopyCli(activeTemplate.cliCommand, activeTemplate.id)}
                className="nb-surface nb-interactive inline-flex h-8 min-w-0 max-w-full cursor-pointer items-center gap-1.5 overflow-hidden px-2.5 font-mono text-[11px] font-bold"
                title={activeTemplate.cliCommand}
              >
                {copiedId === activeTemplate.id ? (
                  <CheckIcon size={13} className="shrink-0 text-[var(--nb-success)]" />
                ) : (
                  <CopyIcon size={13} className="shrink-0" />
                )}
                <span className="min-w-0 truncate">
                  {copiedId === activeTemplate.id
                    ? isVi
                      ? "Đã chép CLI!"
                      : "Copied CLI!"
                    : activeTemplate.cliCommand}
                </span>
              </button>

              <Link
                to={`/docs/components/${activeTemplate.id}`}
                className="no-underline"
              >
                <Button size="sm" variant="primary" className="h-8">
                  <span>{isVi ? "Docs & Code" : "Docs & Code"}</span>
                  <ChevronRightIcon size={13} />
                </Button>
              </Link>
            </div>
          </div>

          {/* LIVE HINT BAR */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)]/40 bg-[var(--nb-surface)] px-3 py-2 text-[11px]">
            <div className="flex min-w-0 items-center gap-2">
              <Badge variant="success" className="shrink-0 px-1.5 py-0 text-[9px]">
                LIVE
              </Badge>
              <span className="truncate font-bold text-[var(--nb-fg)]">
                {activeTemplate.title[lang]}
              </span>
              <span className="hidden text-[var(--nb-muted)] md:inline">
                — {activeTemplate.hint[lang]}
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase text-[var(--nb-muted)]">
              {stageTheme} · {stageMode}
              {viewport !== "desktop" ? ` · ${frameMaxWidth}` : ""}
            </span>
          </div>

          {/* INTERACTIVE STAGE CANVAS */}
          <div
            className="w-full overflow-x-hidden p-2 sm:p-4"
            style={{
              backgroundColor: "var(--nb-bg)",
              backgroundImage:
                "radial-gradient(color-mix(in srgb, var(--nb-border) 22%, transparent) 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
          >
            <div
              className={`mx-auto w-full min-w-0 transition-[max-width] duration-200 ${
                viewport !== "desktop"
                  ? "border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-bg)]"
                  : ""
              }`}
              style={frameMaxWidth ? { maxWidth: frameMaxWidth } : undefined}
            >
              <NibbleProvider
                target="self"
                theme={stageTheme}
                mode={stageMode}
                density={pageDensity}
                onThemeChange={(next) => {
                  setSynced(false);
                  setStageTheme(next);
                }}
                onModeChange={(next) => {
                  setSynced(false);
                  setStageMode(next);
                }}
                className="w-full min-w-0 overflow-x-hidden"
              >
                {renderActiveTemplate()}
              </NibbleProvider>
            </div>
          </div>
        </div>
      </section>

      {/* 4 TEMPLATE SUMMARY CARDS */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-1">
            <Badge variant="outline">
              <LayersIcon size={12} />
              <span>{isVi ? "CẤU TRÚC & BLOCKS" : "ARCHITECTURE & BLOCKS"}</span>
            </Badge>
            <h2 className="nb-font-display text-2xl font-bold tracking-tight">
              {isVi ? "Tổng Quan 4 Mẫu Full-App" : "All 4 Full-App Templates"}
            </h2>
          </div>
          <Link to="/docs/blocks" className="no-underline">
            <Button size="sm" variant="outline">
              {isVi ? "Xem cả 49 Blocks" : "Browse All 49 Blocks"}
              <ChevronRightIcon size={13} />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TEMPLATES.map((tpl, idx) => {
            const Icon = tpl.icon;
            const active = tpl.id === activeId;
            return (
              <div
                key={tpl.id}
                className={`nb-frame flex h-full min-w-0 flex-col justify-between gap-4 bg-[var(--nb-surface)] p-4 sm:p-5 ${
                  active ? "ring-2 ring-[var(--nb-accent)] ring-offset-2 ring-offset-[var(--nb-bg)]" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="nb-surface inline-flex h-10 w-10 shrink-0 items-center justify-center text-[var(--nb-accent)]">
                        <Icon size={20} />
                      </span>
                      <div className="min-w-0">
                        <div className="nb-font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                          0{idx + 1} · {tpl.id}
                        </div>
                        <h3 className="nb-font-display truncate text-base font-bold sm:text-lg">
                          {tpl.title[lang]}
                        </h3>
                      </div>
                    </div>
                    <Badge variant={active ? "accent" : "outline"} className="shrink-0 text-[9px]">
                      {active ? (isVi ? "ĐANG XEM" : "ACTIVE") : tpl.accentLabel}
                    </Badge>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--nb-muted)] sm:text-sm">
                    {tpl.description[lang]}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {tpl.blocks.map((blockName) => (
                      <span
                        key={blockName}
                        className="nb-inset px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--nb-fg)]"
                      >
                        {blockName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--nb-border)]/30 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={active ? "secondary" : "primary"}
                      onClick={() => selectTemplate(tpl.id, true)}
                    >
                      {active
                        ? isVi
                          ? "Quay lại khung Live"
                          : "Back to Live Stage"
                        : isVi
                          ? "Mở Live Preview"
                          : "Launch Live Preview"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleCopyCli(tpl.cliCommand, `card-${tpl.id}`)}
                    >
                      {copiedId === `card-${tpl.id}` ? (
                        <>
                          <CheckIcon size={13} />
                          <span>{isVi ? "Đã chép CLI" : "Copied CLI"}</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon size={13} />
                          <span>CLI</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <Link
                    to={`/docs/components/${tpl.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--nb-accent)] no-underline hover:underline"
                  >
                    <span>{isVi ? "Docs & Code" : "Docs & Code"}</span>
                    <ChevronRightIcon size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
