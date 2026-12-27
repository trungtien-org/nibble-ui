/**
 * @registry
 * name="template-rpg-portfolio"
 * type="block"
 * title="Pixel RPG Studio Portfolio Template"
 * description="Interactive indie developer & pixel studio portfolio combining PixelLivingCard hero, branching RpgDialog bio, StatBar skill tree, InventoryGrid tech stack, PixelPainting gallery, PixelCardDeck projects, and animated PixelScenicFooter."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,pixel-living-card,rpg-dialog,stat-bar,inventory-grid,pixel-painting,pixel-folder-deck,pixel-scenic-footer"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useNibble } from "../provider/NibbleProvider";
import {
  BoltIcon,
  CodeIcon,
  CpuIcon,
  FlameIcon,
  LayersIcon,
  MusicIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  SwordIcon,
  TrophyIcon,
} from "../icons";
import { InventoryGrid, type InventoryItem } from "./inventory-grid";
import {
  PixelCardDeck,
  PixelFolder,
  type PixelCardDeckItem,
} from "./pixel-folder-deck";
import { PixelTreeCard } from "./pixel-living-card";
import { PixelPainting, type PixelPaintingScene } from "./pixel-paintings";
import { PixelScenicFooter } from "./pixel-scenic-footer";
import { RpgDialog, type RpgDialogChoice } from "./rpg-dialog";
import { StatBar } from "./stat-bar";

export type PortfolioDialogNodeId = "intro" | "skills" | "projects" | "contact";

export interface TemplateRpgPortfolioProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  locale?: "en" | "vi";
  dialogSpeed?: number;
  className?: string;
}

interface DialogNode {
  speaker: string;
  text: string;
  choices: RpgDialogChoice[];
}

const COPY = {
  en: {
    brand: "NIBBLE STUDIO",
    levelBadge: "LV.99",
    nav: [
      { id: "hero", label: "Hero" },
      { id: "stack", label: "Stack" },
      { id: "gallery", label: "Gallery" },
      { id: "projects", label: "Quests" },
    ],
    eyebrow: "OPEN FOR QUESTS · 2026",
    headline: "LV.99 PIXEL ARCHITECT",
    lead: "Indie studio crafting tactile multi-era UI systems, real-time Bayer 4×4 pixel worlds, and zero-asset Web Audio experiences for the modern web.",
    stats: {
      hp: "FRONTEND HP",
      mp: "PIXEL ART MP",
      xp: "OPEN SOURCE XP",
    },
    stackEyebrow: "EQUIPPED LOADOUT",
    stackTitle: "Tech Stack & Equipment",
    stackGridTitle: "STUDIO INVENTORY",
    guildCardTitle: "GUILD RECORD",
    guildStats: [
      { label: "Themes", value: "5 Eras × L/D" },
      { label: "Registry", value: "82 Items" },
      { label: "Dither", value: "Bayer 4×4" },
      { label: "Audio", value: "Web Audio" },
    ],
    guildNote:
      "Every slot in this loadout ships as a copy-paste shadcn registry item with strict TypeScript & EN/VI typography.",
    galleryEyebrow: "ANIMATED ARCHIVE",
    galleryTitle: "Featured Artworks & Quests",
    artCaption: "Interactive Bayer 4×4 Museum Plate",
    deckHeading: "Shipped Quest Log",
    folders: [
      {
        title: "Core Kit",
        subtitle: "5 themes · 80+ items",
        cards: [
          { id: "f1", title: "tokens.css", subtitle: "5 eras" },
          { id: "f2", title: "provider.tsx", subtitle: "SFX + CRT" },
          { id: "f3", title: "registry.json", subtitle: "CLI ready" },
        ],
      },
      {
        title: "Pixel Art",
        subtitle: "Bayer 4×4 · 64-BIT",
        cards: [
          { id: "p1", title: "sakura.px", subtitle: "Living Card" },
          { id: "p2", title: "cosmos.px", subtitle: "Painting" },
          { id: "p3", title: "cottage.px", subtitle: "Desktop" },
        ],
      },
    ],
    footerTagline:
      "Multi-era pixel craft built for developers, studios, and curious players.",
    footerCols: [
      {
        title: "Portfolio",
        links: [
          { label: "Hero", href: "#portfolio-hero" },
          { label: "Equipment", href: "#portfolio-stack" },
          { label: "Art Gallery", href: "#portfolio-gallery" },
        ],
      },
      {
        title: "Eras",
        links: [
          { label: "8-BIT Arcade", href: "#portfolio-hero" },
          { label: "16-BIT RPG", href: "#portfolio-stack" },
          { label: "64-BIT Living", href: "#portfolio-gallery" },
        ],
      },
    ],
    dialogNodes: {
      intro: {
        speaker: "ARCHITECT",
        text: "Greetings, traveler! Welcome to our indie pixel forge. Which scroll would you like to inspect?",
        choices: [
          { id: "skills", label: "View Skills & Craft" },
          { id: "projects", label: "View Shipped Projects" },
          { id: "contact", label: "Book a Quest / Contact" },
        ],
      },
      skills: {
        speaker: "SKILL TREE",
        text: "Specialized in React 19, Tailwind v4, strict TypeScript, Bayer 4×4 Canvas 2D shaders, and Web Audio chiptunes.",
        choices: [
          { id: "projects", label: "See Projects in Action" },
          { id: "contact", label: "Hire for a Quest" },
          { id: "intro", label: "Back to Greeting" },
        ],
      },
      projects: {
        speaker: "QUEST LOG",
        text: "Recent launches: Nibble UI (5 themes × Light/Dark), Retro Pixel OS Desktop 64-BIT, and the Scenic Footer engine.",
        choices: [
          { id: "skills", label: "Inspect Skill Tree" },
          { id: "contact", label: "Start a Collaboration" },
          { id: "intro", label: "Back to Greeting" },
        ],
      },
      contact: {
        speaker: "GUILD DESK",
        text: "Quest slots open for Q1–Q2! Send a raven to hello@nibble-studio.dev or fork the open-source guild repo.",
        choices: [
          { id: "skills", label: "View Skills & Craft" },
          { id: "projects", label: "View Shipped Projects" },
          { id: "intro", label: "Back to Greeting" },
        ],
      },
    } satisfies Record<PortfolioDialogNodeId, DialogNode>,
    treeLocation: "Sakura Shrine",
  },
  vi: {
    brand: "NIBBLE STUDIO",
    levelBadge: "LV.99",
    nav: [
      { id: "hero", label: "Giới thiệu" },
      { id: "stack", label: "Trang bị" },
      { id: "gallery", label: "Tranh" },
      { id: "projects", label: "Dự án" },
    ],
    eyebrow: "SẴN SÀNG NHẬN QUEST · 2026",
    headline: "LV.99 KIẾN TRÚC SƯ PIXEL",
    lead: "Studio indie chuyên xây dựng hệ thống UI đa thời đại, thế giới pixel Bayer 4×4 sống động và âm thanh Web Audio thuần cho web hiện đại.",
    stats: {
      hp: "FRONTEND HP",
      mp: "PIXEL ART MP",
      xp: "OPEN SOURCE XP",
    },
    stackEyebrow: "TRANG BỊ ĐANG DÙNG",
    stackTitle: "Kho Công Nghệ & Kỹ Năng",
    stackGridTitle: "HÀNH TRANG STUDIO",
    guildCardTitle: "THÀNH TÍCH STUDIO",
    guildStats: [
      { label: "Theme", value: "5 Thời đại × L/D" },
      { label: "Registry", value: "82 Mục" },
      { label: "Dither", value: "Bayer 4×4" },
      { label: "Âm thanh", value: "Web Audio" },
    ],
    guildNote:
      "Mỗi trang bị đều đóng gói thành mục registry copy-paste độc lập với TypeScript strict & hỗ trợ EN/VI.",
    galleryEyebrow: "PHÒNG TRANH ĐỘNG",
    galleryTitle: "Tác Phẩm & Dự Án Nổi Bật",
    artCaption: "Bản in Bảo tàng Bayer 4×4 Tương tác",
    deckHeading: "Hồ Sơ Dự Án",
    folders: [
      {
        title: "Lõi Giao diện",
        subtitle: "5 theme · 80+ mục",
        cards: [
          { id: "f1", title: "tokens.css", subtitle: "5 thời đại" },
          { id: "f2", title: "provider.tsx", subtitle: "SFX + CRT" },
          { id: "f3", title: "registry.json", subtitle: "Cài qua CLI" },
        ],
      },
      {
        title: "Thế giới Pixel",
        subtitle: "Bayer 4×4 · 64-BIT",
        cards: [
          { id: "p1", title: "sakura.px", subtitle: "Thẻ sống" },
          { id: "p2", title: "cosmos.px", subtitle: "Tranh động" },
          { id: "p3", title: "cottage.px", subtitle: "Desktop" },
        ],
      },
    ],
    footerTagline:
      "Nghệ thuật pixel đa thời đại dành cho lập trình viên, studio và người chơi.",
    footerCols: [
      {
        title: "Danh mục",
        links: [
          { label: "Giới thiệu", href: "#portfolio-hero" },
          { label: "Trang bị", href: "#portfolio-stack" },
          { label: "Phòng tranh", href: "#portfolio-gallery" },
        ],
      },
      {
        title: "Thời đại",
        links: [
          { label: "8-BIT Arcade", href: "#portfolio-hero" },
          { label: "16-BIT RPG", href: "#portfolio-stack" },
          { label: "64-BIT Living", href: "#portfolio-gallery" },
        ],
      },
    ],
    dialogNodes: {
      intro: {
        speaker: "KIẾN TRÚC SƯ",
        text: "Chào lữ khách! Chào mừng đến với xưởng rèn pixel indie của chúng tôi. Bạn muốn mở cuộn giấy nào trước?",
        choices: [
          { id: "skills", label: "Xem kỹ năng" },
          { id: "projects", label: "Xem dự án" },
          { id: "contact", label: "Liên hệ hợp tác" },
        ],
      },
      skills: {
        speaker: "CÂY KỸ NĂNG",
        text: "Thế mạnh: React 19, Tailwind v4, TypeScript strict, đổ bóng Bayer 4×4 trên Canvas 2D và âm thanh chiptune Web Audio.",
        choices: [
          { id: "projects", label: "Xem dự án thực tế" },
          { id: "contact", label: "Liên hệ hợp tác" },
          { id: "intro", label: "Quay lại lời chào" },
        ],
      },
      projects: {
        speaker: "NHẬT KÝ DỰ ÁN",
        text: "Các bản phát hành mới nhất: Nibble UI (5 theme × Sáng/Tối), Desktop OS 64-BIT và bộ Scenic Footer sống động.",
        choices: [
          { id: "skills", label: "Xem cây kỹ năng" },
          { id: "contact", label: "Bắt đầu dự án mới" },
          { id: "intro", label: "Quay lại lời chào" },
        ],
      },
      contact: {
        speaker: "QUẦY HỢP TÁC",
        text: "Chúng tôi đang mở nhận quest mới! Gửi thư tới hello@nibble-studio.dev hoặc ghé thăm kho mã nguồn mở GitHub.",
        choices: [
          { id: "skills", label: "Xem kỹ năng" },
          { id: "projects", label: "Xem dự án" },
          { id: "intro", label: "Quay lại lời chào" },
        ],
      },
    } satisfies Record<PortfolioDialogNodeId, DialogNode>,
    treeLocation: "Cây Anh Đào Cổ",
  },
};

function buildEquipment(locale: "en" | "vi"): InventoryItem[] {
  const vi = locale === "vi";
  return [
    {
      id: "react-19",
      name: "React 19",
      rarity: "legendary",
      category: vi ? "Cốt lõi" : "Core",
      icon: <SparklesIcon size={28} />,
      equipped: true,
      description: vi
        ? "Kiến trúc component phản hồi nhanh, hỗ trợ SSR & Concurrent."
        : "Fast component architecture built for concurrent & SSR apps.",
      stats: [
        { label: "ATK", value: "+98" },
        { label: "DX", value: "S+" },
      ],
    },
    {
      id: "bayer-engine",
      name: "Bayer 4×4",
      rarity: "legendary",
      category: vi ? "Đồ họa" : "Graphics",
      icon: <FlameIcon size={28} />,
      equipped: true,
      description: vi
        ? "Thuật toán dither tạo chiều sâu hội họa từ bảng màu cổ điển."
        : "Ordered dithering engine delivering painterly retro palettes.",
      stats: [
        { label: "FPS", value: 60 },
        { label: "ART", value: "+99" },
      ],
    },
    {
      id: "tailwind-v4",
      name: "Tailwind v4",
      rarity: "epic",
      category: vi ? "Giao diện" : "Styling",
      icon: <LayersIcon size={28} />,
      equipped: true,
      description: vi
        ? "Thiết kế token hóa bằng biến CSS @import linh hoạt 5 theme."
        : "Tokenized CSS variables enabling instant 5-era theme switches.",
      stats: [
        { label: "DEF", value: "+90" },
        { label: "SIZE", value: "TINY" },
      ],
    },
    {
      id: "canvas-2d",
      name: "Canvas 2D",
      rarity: "epic",
      category: vi ? "Đồ họa" : "Graphics",
      icon: <CpuIcon size={28} />,
      equipped: true,
      description: vi
        ? "Vẽ trực tiếp pixel crisp-edge không phụ thuộc WebGL nặng nề."
        : "Direct crisp-edge pixel rendering with zero heavy WebGL deps.",
      stats: [
        { label: "RES", value: "640p" },
        { label: "ZERO", value: "IMG" },
      ],
    },
    {
      id: "typescript-59",
      name: "TypeScript 5.9",
      rarity: "epic",
      category: vi ? "Ngôn ngữ" : "Language",
      icon: <CodeIcon size={28} />,
      equipped: true,
      description: vi
        ? "Chế độ strict toàn monorepo, type-safe cho mọi block & registry."
        : "Strict typing across the monorepo, blocks, and registry CLI.",
      stats: [
        { label: "BUG", value: "-95%" },
        { label: "TYPE", value: "STRICT" },
      ],
    },
    {
      id: "web-audio",
      name: "Web Audio",
      rarity: "rare",
      category: vi ? "Âm thanh" : "Audio",
      icon: <MusicIcon size={28} />,
      description: vi
        ? "Tổng hợp tiếng beep, click và nhạc nền 8-bit trực tiếp trong trình duyệt."
        : "Synthesizes retro UI clicks and 8-bit chiptunes in browser.",
      stats: [
        { label: "MP3", value: "0KB" },
        { label: "WAVE", value: "SQ/TRI" },
      ],
    },
    {
      id: "base-ui",
      name: "@base-ui/react",
      rarity: "rare",
      category: vi ? "A11y" : "A11y",
      icon: <ShieldIcon size={28} />,
      description: vi
        ? "Nền tảng truy cập chuẩn ARIA cho dialog, menu, tabs và combobox."
        : "Accessible headless primitives powering dialogs, menus & tabs.",
      stats: [
        { label: "A11Y", value: "AA+" },
        { label: "KBD", value: "FULL" },
      ],
    },
    {
      id: "vite-tsup",
      name: "Vite 6 + tsup",
      rarity: "common",
      category: vi ? "Build" : "Build",
      icon: <BoltIcon size={28} />,
      description: vi
        ? "Đóng gói thư viện ESM/CJS & showcase siêu tốc chỉ vài giây."
        : "Sub-second dev loop and dual ESM/CJS package bundling.",
      stats: [
        { label: "SPD", value: "FAST" },
        { label: "OUT", value: "ESM/CJS" },
      ],
    },
  ];
}

function buildProjectDeck(locale: "en" | "vi"): PixelCardDeckItem[] {
  const vi = locale === "vi";
  return [
    {
      id: "nibble-ui",
      title: "Nibble UI v1.0",
      subtitle: vi ? "Hệ thống UI 5 Thời đại" : "5-Era Pixel Design System",
      badge: "LEGENDARY",
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            {vi
              ? "Một API component duy nhất chuyển mượt qua 8-BIT, GameBoy, RPG, Win98 & Neo cùng chế độ Sáng/Tối."
              : "One unified component API morphing across 8-BIT, GameBoy, RPG, Win98 & Neo in Light and Dark modes."}
          </p>
          <div className="flex flex-wrap gap-1.5 nb-font-mono text-[10px]">
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              React 19
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              80+ Registry
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "os-desktop",
      title: vi ? "Retro OS Desktop" : "Retro OS Desktop",
      subtitle: vi ? "Cửa sổ đa nhiệm 64-BIT" : "64-BIT Living Wallpaper OS",
      badge: "EPIC",
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            {vi
              ? "Môi trường desktop hoàn chỉnh với hình nền động 24 giờ, Terminal gõ lệnh thật, Player và ArcadeDock."
              : "Interactive desktop environment with 24h animated wallpaper, shell terminal, chiptune player & ArcadeDock."}
          </p>
          <div className="flex flex-wrap gap-1.5 nb-font-mono text-[10px]">
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              640×360
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              4 Apps
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "scenic-engine",
      title: "Scenic Footer Engine",
      subtitle: vi ? "Chân trang hoạt họa 60fps" : "Animated Bayer 4×4 Footers",
      badge: "RARE",
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            {vi
              ? "Ba cảnh nền thủ công: cánh đồng mây trôi, chùa anh đào rơi và ngôi nhà gỗ đêm đầy sao."
              : "Three handcrafted landscapes: meadow clouds, drifting sakura pagoda, and starry night cottage."}
          </p>
          <div className="flex flex-wrap gap-1.5 nb-font-mono text-[10px]">
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              Canvas 2D
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              EN / VI
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "stamp-studio",
      title: "Pixel Stamp Studio",
      subtitle: vi ? "36 Con dấu & Xuất PNG" : "36 Stamps & PNG Exporter",
      badge: "RARE",
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            {vi
              ? "Xưởng ghép cảnh sống kéo thả với 36 pixel stamp đa chủ đề, thời tiết động và xuất JSX một chạm."
              : "Drag-and-drop scene composer packing 36 themed pixel stamps, live weather, and one-click JSX export."}
          </p>
          <div className="flex flex-wrap gap-1.5 nb-font-mono text-[10px]">
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              Drag & Drop
            </span>
            <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5">
              PNG / JSX
            </span>
          </div>
        </div>
      ),
    },
  ];
}

/**
 * Full-app Pixel RPG Studio Portfolio template combining PixelTreeCard hero,
 * branching RpgDialog bio, StatBar skill tree, InventoryGrid tech stack,
 * PixelPainting gallery, PixelCardDeck projects, PixelFolder archives, and PixelScenicFooter.
 */
export function TemplateRpgPortfolio({
  locale = "en",
  dialogSpeed = 0,
  className,
  ...rest
}: TemplateRpgPortfolioProps) {
  const { theme } = useNibble();
  const t = COPY[locale];

  const [dialogNode, setDialogNode] =
    React.useState<PortfolioDialogNodeId>("intro");
  const [paintingScene, setPaintingScene] =
    React.useState<PixelPaintingScene>("solar-cosmos");

  const equipment = React.useMemo(() => buildEquipment(locale), [locale]);
  const projectDeck = React.useMemo(() => buildProjectDeck(locale), [locale]);
  const currentDialog = t.dialogNodes[dialogNode];

  const handleDialogChoice = (choiceId: string) => {
    if (
      choiceId === "intro" ||
      choiceId === "skills" ||
      choiceId === "projects" ||
      choiceId === "contact"
    ) {
      setDialogNode(choiceId);
    }
  };

  return (
    <div
      data-nibble-block="template-rpg-portfolio"
      data-dialog-node={dialogNode}
      data-painting-scene={paintingScene}
      className={cn(
        "nb-frame flex w-full min-w-0 flex-col overflow-hidden bg-[var(--nb-bg)] text-[var(--nb-fg)]",
        className,
      )}
      {...rest}
    >
      {/* Top Studio Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="nb-surface inline-flex h-7 w-7 items-center justify-center bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]">
            <SwordIcon size={15} aria-hidden="true" />
          </span>
          <span className="nb-font-display text-sm font-bold tracking-wider sm:text-base">
            {t.brand}
          </span>
          <span className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 nb-font-mono text-[10px] font-bold">
            {t.levelBadge}
          </span>
        </div>

        <nav
          aria-label={locale === "vi" ? "Điều hướng portfolio" : "Portfolio sections"}
          className="flex flex-wrap items-center gap-1.5"
        >
          {t.nav.map((item) => (
            <a
              key={item.id}
              href={`#portfolio-${item.id === "projects" ? "gallery" : item.id}`}
              className="nb-surface nb-interactive px-2 py-0.5 nb-font-display text-[11px] font-bold bg-[var(--nb-surface-alt)] text-[var(--nb-fg)]"
            >
              {item.label}
            </a>
          ))}
          <span className="hidden border border-[var(--nb-border)] bg-[var(--nb-bg)] px-2 py-0.5 nb-font-mono text-[10px] font-bold uppercase sm:inline-block">
            {theme}
          </span>
        </nav>
      </header>

      {/* Main Content */}
      <div className="flex flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Section: Left Bio + Stats + Branching RpgDialog | Right PixelTreeCard */}
        <section
          id="portfolio-hero"
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
        >
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 nb-font-mono text-[11px] font-bold tracking-wider">
              <StarIcon size={12} aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </div>

            <div className="space-y-3">
              <h1 className="nb-font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {t.headline}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--nb-muted)] sm:text-base">
                {t.lead}
              </p>
            </div>

            {/* Skill Tree StatBars */}
            <div className="nb-frame grid grid-cols-1 gap-3 bg-[var(--nb-surface)] p-4 sm:grid-cols-3">
              <StatBar
                label={t.stats.hp}
                value={98}
                max={100}
                kind="hp"
                segments={8}
              />
              <StatBar
                label={t.stats.mp}
                value={92}
                max={100}
                kind="mp"
                segments={8}
              />
              <StatBar
                label={t.stats.xp}
                value={87}
                max={100}
                kind="xp"
                segments={8}
              />
            </div>

            {/* Interactive Branching RPG Dialog */}
            <RpgDialog
              speaker={currentDialog.speaker}
              text={currentDialog.text}
              speed={dialogSpeed}
              choices={currentDialog.choices}
              onSelectChoice={handleDialogChoice}
              portrait={
                <span className="flex h-full w-full items-center justify-center bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]">
                  <TrophyIcon size={28} aria-hidden="true" />
                </span>
              }
            />
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <PixelTreeCard
              locale={locale}
              location={t.treeLocation}
              defaultHour={17.2}
              season="spring"
              showWorldSwitcher={false}
              className="w-full max-w-[350px]"
            />
          </div>
        </section>

        {/* Tech Stack & Equipment Section */}
        <section id="portfolio-stack" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="nb-font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--nb-accent)]">
                {t.stackEyebrow}
              </p>
              <h2 className="nb-font-display text-2xl font-bold sm:text-3xl">
                {t.stackTitle}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <InventoryGrid
                title={t.stackGridTitle}
                items={equipment}
                columns={4}
                totalSlots={8}
                filterable
                defaultSelectedId="react-19"
              />
            </div>

            <aside className="nb-frame flex flex-col gap-3 bg-[var(--nb-surface)] p-4 lg:col-span-4">
              <div className="flex items-center justify-between border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] pb-2">
                <span className="nb-font-display text-sm font-bold tracking-wider">
                  {t.guildCardTitle}
                </span>
                <TrophyIcon size={16} aria-hidden="true" />
              </div>

              <dl className="grid grid-cols-2 gap-2.5">
                {t.guildStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="nb-inset bg-[var(--nb-surface-alt)] px-2.5 py-2"
                  >
                    <dt className="nb-font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                      {stat.label}
                    </dt>
                    <dd className="mt-0.5 nb-font-display text-sm font-bold text-[var(--nb-fg)]">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="text-xs leading-relaxed text-[var(--nb-muted)]">
                {t.guildNote}
              </p>
            </aside>
          </div>
        </section>

        {/* Featured Artworks & Projects */}
        <section id="portfolio-gallery" className="min-w-0 space-y-4">
          <div>
            <p className="nb-font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--nb-accent)]">
              {t.galleryEyebrow}
            </p>
            <h2 className="nb-font-display text-2xl font-bold sm:text-3xl">
              {t.galleryTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            <div className="min-w-0 xl:col-span-7">
              <PixelPainting
                scene={paintingScene}
                onSceneChange={setPaintingScene}
                interactiveSwitcher
                locale={locale}
                subtitle={t.artCaption}
                className="w-full"
              />
            </div>

            <div
              id="portfolio-projects"
              className="flex min-w-0 flex-col gap-5 xl:col-span-5"
            >
              <div className="nb-frame bg-[var(--nb-surface)] p-4">
                <p className="mb-3 nb-font-display text-base font-bold">
                  {t.deckHeading}
                </p>
                <PixelCardDeck cards={projectDeck} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {t.folders.map((folder) => (
                  <PixelFolder
                    key={folder.title}
                    title={folder.title}
                    subtitle={folder.subtitle}
                    cards={folder.cards}
                    className="mx-auto max-w-full"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Animated Living Footer */}
      <PixelScenicFooter
        variant="sakura-pagoda"
        interactiveSwitcher
        locale={locale}
        brand={
          <span className="inline-flex items-center gap-2 nb-font-display text-base font-bold">
            <SwordIcon size={16} aria-hidden="true" />
            <span>{t.brand}</span>
          </span>
        }
        tagline={t.footerTagline}
        columns={t.footerCols}
        copyright={`© 2026 ${t.brand}`}
        showNewsletter
      />
    </div>
  );
}
