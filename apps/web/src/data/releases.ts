import type { LocalizedText } from "./themes";

export type ReleaseCategory =
  | "components"
  | "gamedev-studio"
  | "art-world"
  | "performance"
  | "skills-cli";

export interface ReleaseHighlight {
  label: LocalizedText;
  category: ReleaseCategory;
  href?: string;
  slug?: string;
}

export interface ReleaseEntry {
  version: string;
  date: string;
  latest?: boolean;
  githubTagUrl: string;
  title: LocalizedText;
  summary: LocalizedText;
  stats: {
    registryItems: number;
    docsPages: number;
    tests?: number;
  };
  categories: ReleaseCategory[];
  highlights: ReleaseHighlight[];
}

export const RELEASE_CATEGORY_META: Record<
  ReleaseCategory,
  { label: LocalizedText }
> = {
  components: {
    label: { en: "Components", vi: "Component" },
  },
  "gamedev-studio": {
    label: { en: "Game-Dev & Studio", vi: "Game-Dev & Studio" },
  },
  "art-world": {
    label: { en: "64-BIT Art & World", vi: "Nghệ thuật 64-BIT" },
  },
  performance: {
    label: { en: "Performance", vi: "Hiệu năng" },
  },
  "skills-cli": {
    label: { en: "Skills & CLI", vi: "Skills & CLI" },
  },
};

export const RELEASES_DATA: readonly ReleaseEntry[] = [
  {
    version: "v0.15.0",
    date: "2026-12-30",
    latest: true,
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.15.0",
    title: {
      en: "12 Tactile Pixel Micro-Components, Anti-Clutter Visual Craft & 6/6 Strict UI Audits",
      vi: "12 Micro-Component Pixel Tinh Xảo, Đại Tu Thẩm Mỹ Chống Rối & 6/6 Kiểm Định Nghiêm Ngặt",
    },
    summary: {
      en: "Adds 12 essential everyday pixel micro-components (SegmentedControl with transform-sliding indicator, NumberStepper with hold-to-repeat, StatusDot, Callout, CopyField, InlineEdit, AvatarGroup, PixelRating, PixelSparkline, PixelMeter, SlideToConfirm, EmptyState), declutters Homepage & Catalog to max 2 bordered layers, calibrates WCAG AA contrast across all 5 eras × Light/Dark, introduces asymmetric 180ms/120ms dialog choreography, overflow-x: clip, and passes all 6 strict surface/alignment/accessibility/data/motion/responsive checks with 0 issues.",
      vi: "Bổ sung 12 micro-component pixel thiết yếu (SegmentedControl trượt indicator bằng transform, NumberStepper nhấn giữ, StatusDot, Callout, CopyField, InlineEdit, AvatarGroup, PixelRating, PixelSparkline, PixelMeter, SlideToConfirm, EmptyState), giảm rối hộp lồng hộp (tối đa 2 lớp viền) trên Trang chủ & Catalog, hiệu chỉnh tương phản WCAG AA trên cả 5 theme × Sáng/Tối, chuyển động mở/đóng bất đối xứng 180ms/120ms, overflow-x: clip và đạt 0 lỗi trên cả 6 bộ kiểm định nghiêm ngặt.",
    },
    stats: {
      registryItems: 125,
      docsPages: 122,
      tests: 492,
    },
    categories: ["components", "performance", "skills-cli"],
    highlights: [
      {
        label: { en: "SegmentedControl (Transform Sliding Pill)", vi: "SegmentedControl (Trượt Indicator Transform)" },
        category: "components",
        slug: "segmented-control",
      },
      {
        label: { en: "NumberStepper (Hold-to-Repeat & Tabular Nums)", vi: "NumberStepper (Nhấn Giữ & Tabular Nums)" },
        category: "components",
        slug: "number-stepper",
      },
      {
        label: { en: "StatusDot & Callout (4 Semantic Tones)", vi: "StatusDot & Callout (4 Tông Ngữ Nghĩa)" },
        category: "components",
        slug: "callout",
      },
      {
        label: { en: "CopyField & InlineEdit (Zero Layout Shift)", vi: "CopyField & InlineEdit (Không Nhảy Layout)" },
        category: "components",
        slug: "inline-edit",
      },
      {
        label: { en: "AvatarGroup & PixelRating (Heart / Star / EXP)", vi: "AvatarGroup & PixelRating (Tim / Sao / EXP)" },
        category: "components",
        slug: "rating",
      },
      {
        label: { en: "PixelSparkline & PixelMeter (3-Zone HP/CPU)", vi: "PixelSparkline & PixelMeter (3 Vùng HP/CPU)" },
        category: "components",
        slug: "meter",
      },
      {
        label: { en: "SlideToConfirm (82% Threshold) & EmptyState", vi: "SlideToConfirm (Ngưỡng 82%) & EmptyState" },
        category: "components",
        slug: "slide-to-confirm",
      },
    ],
  },
  {
    version: "v0.14.0",
    date: "2026-12-29",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.14.0",
    title: {
      en: "JRPG RpgMenu, CRT Curvature & OS 95/98 Audio, Verified shadcn Registry & Standalone CLI/MCP",
      vi: "RpgMenu phong cách JRPG, CRT Cong & Âm Thanh OS 95/98, Registry shadcn Chuẩn & CLI/MCP Độc Lập",
    },
    summary: {
      en: "Inspired by live competitor evaluation (8bitcn, Materia UI, UI95, grasscn), v0.14.0 introduces FFVII-style RpgMenu with glowing pixel glove cursor & HP/MP/ATB gauges, toggleable CRT glass curvature & RGB aperture grille, OS 95/98 window audio cues, OS prefers-reduced-motion sync in NibbleProvider, 100% smoke-tested shadcn registry URLs with zero ../ imports, and offline-bundled CLI/MCP.",
      vi: "Đúc kết từ khảo sát trực tiếp đối thủ (8bitcn, Materia UI, UI95, grasscn), v0.14.0 ra mắt RpgMenu kiểu FFVII kèm con trỏ găng tay pixel & thanh HP/MP/ATB, chế độ kính cong CRT & lưới phosphor RGB, âm thanh đóng/mở cửa sổ OS 95/98, đồng bộ prefers-reduced-motion trong NibbleProvider, registry shadcn chuẩn URL HTTPS tuyệt đối không còn import ../ và CLI/MCP tự đủ 100%.",
    },
    stats: {
      registryItems: 113,
      docsPages: 110,
      tests: 472,
    },
    categories: ["components", "gamedev-studio", "skills-cli", "performance"],
    highlights: [
      {
        label: { en: "RpgMenu + Glowing Glove Cursor & HP/MP/ATB", vi: "RpgMenu + Con trỏ găng tay & HP/MP/ATB" },
        category: "gamedev-studio",
        slug: "rpg-dialog",
      },
      {
        label: { en: "CrtOverlay Curvature & Aperture Grille", vi: "CrtOverlay Kính cong & Lưới Phosphor" },
        category: "components",
        slug: "crt-overlay",
      },
      {
        label: { en: "PixelWindow OS 95/98 Open/Close SFX", vi: "PixelWindow Âm thanh Đóng/Mở OS 95/98" },
        category: "components",
        slug: "pixel-window",
      },
      {
        label: { en: "NibbleProvider prefers-reduced-motion Sync", vi: "NibbleProvider Đồng bộ prefers-reduced-motion" },
        category: "performance",
        href: "/docs",
      },
      {
        label: { en: "100% Verified shadcn Registry (Full URLs, 0 ../)", vi: "Registry shadcn Kiểm chứng Thật (URL đầy đủ, 0 ../)" },
        category: "skills-cli",
        href: "/docs/components",
      },
      {
        label: { en: "Standalone CLI & MCP (113 items + 12 Skills)", vi: "CLI & MCP Độc lập (113 mục + 12 Skills)" },
        category: "skills-cli",
        href: "/skills",
      },
    ],
  },
  {
    version: "v0.13.0",
    date: "2026-12-28",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.13.0",
    title: {
      en: "Game-Dev Studio, RPG/Arcade Suite, SaaS Kit & Releases Hub",
      vi: "Game-Dev Studio, Bộ RPG/Arcade, Gói SaaS & Trung Tâm Phiên Bản",
    },
    summary: {
      en: "Adds 10 major interactive blocks spanning 2D tilemap editing, 8-direction sprite turntables, RPG progression UI, playable 404 Brick Breaker, and SaaS marketing blocks — plus CHANGELOG.md and this bilingual /releases hub.",
      vi: "Bổ sung 10 block tương tác lớn trải dài từ trình vẽ tilemap 2D, bàn xoay sprite 8 hướng, giao diện tiến trình RPG, game phá gạch 404 chơi trực tiếp đến gói SaaS/marketing — kèm CHANGELOG.md và trang /releases song ngữ.",
    },
    stats: {
      registryItems: 113,
      docsPages: 110,
      tests: 466,
    },
    categories: ["gamedev-studio", "components", "performance"],
    highlights: [
      {
        label: { en: "PixelTilemapEditor (Wang Auto-Tile)", vi: "PixelTilemapEditor (Auto-Tile Wang)" },
        category: "gamedev-studio",
        slug: "pixel-tilemap-editor",
      },
      {
        label: { en: "PixelSpriteTurntable (8-Dir + Aseprite)", vi: "PixelSpriteTurntable (8 hướng + Aseprite)" },
        category: "gamedev-studio",
        slug: "pixel-sprite-turntable",
      },
      {
        label: { en: "PixelSkillTree (3 Branches + Respec)", vi: "PixelSkillTree (3 nhánh + tẩy điểm)" },
        category: "gamedev-studio",
        slug: "pixel-skill-tree",
      },
      {
        label: { en: "PixelQuestLog (Objectives + XP)", vi: "PixelQuestLog (Mục tiêu + XP)" },
        category: "gamedev-studio",
        slug: "pixel-quest-log",
      },
      {
        label: { en: "PixelLeaderboard (Podium + Medals)", vi: "PixelLeaderboard (Bục vinh quang + huy chương)" },
        category: "gamedev-studio",
        slug: "pixel-leaderboard",
      },
      {
        label: { en: "PixelSaveSlots & GameMenuOverlay", vi: "PixelSaveSlots & GameMenuOverlay" },
        category: "gamedev-studio",
        slug: "pixel-save-slots",
      },
      {
        label: { en: "PixelArcade404 (Playable Brick Breaker)", vi: "PixelArcade404 (Game phá gạch chơi được)" },
        category: "gamedev-studio",
        slug: "pixel-arcade-404",
      },
      {
        label: { en: "PixelPricingTable (Monthly/Yearly)", vi: "PixelPricingTable (Tháng/Năm)" },
        category: "components",
        slug: "pixel-pricing-table",
      },
      {
        label: { en: "PixelAuthCard (Sign In/Up/Reset)", vi: "PixelAuthCard (Đăng nhập/Đăng ký/Đặt lại)" },
        category: "components",
        slug: "pixel-auth-card",
      },
      {
        label: { en: "PixelFeatureBento & TestimonialWall", vi: "PixelFeatureBento & TestimonialWall" },
        category: "components",
        slug: "pixel-marketing-showcase",
      },
      {
        label: { en: "/world#gamedev-studio Live Deck", vi: "Sân khấu /world#gamedev-studio" },
        category: "gamedev-studio",
        href: "/world#gamedev-studio",
      },
      {
        label: { en: "Vite Phase 13 Chunk Splits (0 > 500 kB)", vi: "Tách chunk Vite Phase 13 (0 > 500 kB)" },
        category: "performance",
      },
    ],
  },
  {
    version: "v0.12.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.12.0",
    title: {
      en: "Base UI Primitives, Studio Workflow & AI Chat Suite",
      vi: "Primitive Base UI, Quy Trình Studio & Bộ AI Chat",
    },
    summary: {
      en: "Ships 16 new registry items: 8 accessible Base UI layout/input primitives, 4 pixel studio workflow tools, and a complete 4-block multi-room AI chat and execution trace suite.",
      vi: "Phát hành 16 mục registry mới: 8 primitive bố cục/nhập liệu Base UI, 4 công cụ quy trình Pixel Studio và bộ AI Chat đa phòng kèm execution trace 4 block.",
    },
    stats: {
      registryItems: 103,
      docsPages: 100,
    },
    categories: ["components", "gamedev-studio", "performance"],
    highlights: [
      { label: { en: "Resizable Panels", vi: "Resizable Panels" }, category: "components", slug: "resizable" },
      { label: { en: "Carousel", vi: "Carousel" }, category: "components", slug: "carousel" },
      { label: { en: "Drawer", vi: "Drawer" }, category: "components", slug: "drawer" },
      { label: { en: "HoverCard", vi: "HoverCard" }, category: "components", slug: "hover-card" },
      { label: { en: "ScrollArea", vi: "ScrollArea" }, category: "components", slug: "scroll-area" },
      { label: { en: "Collapsible", vi: "Collapsible" }, category: "components", slug: "collapsible" },
      { label: { en: "InputGroup", vi: "InputGroup" }, category: "components", slug: "input-group" },
      { label: { en: "Layout Primitives", vi: "Layout Primitives" }, category: "components", slug: "layout-primitives" },
      { label: { en: "PixelPalettePicker", vi: "PixelPalettePicker" }, category: "gamedev-studio", slug: "pixel-palette-picker" },
      { label: { en: "PixelExportPanel", vi: "PixelExportPanel" }, category: "gamedev-studio", slug: "pixel-export-panel" },
      { label: { en: "PixelProjectChecklist", vi: "PixelProjectChecklist" }, category: "gamedev-studio", slug: "pixel-project-checklist" },
      { label: { en: "PixelPromptLibrary", vi: "PixelPromptLibrary" }, category: "gamedev-studio", slug: "pixel-prompt-library" },
      { label: { en: "SpeechBubble & Attachments", vi: "SpeechBubble & Đính kèm" }, category: "components", slug: "pixel-speech-bubble" },
      { label: { en: "PixelQuestionnaire", vi: "PixelQuestionnaire" }, category: "components", slug: "pixel-questionnaire" },
      { label: { en: "ExecutionTrace", vi: "ExecutionTrace" }, category: "components", slug: "pixel-execution-trace" },
      { label: { en: "PixelFullChat", vi: "PixelFullChat" }, category: "components", slug: "pixel-full-chat" },
    ],
  },
  {
    version: "v0.11.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.11.0",
    title: {
      en: "Creative Studio, 9 Paintings, 16 VFX & Viewport Auto-Freeze",
      vi: "Creative Studio, 9 Tranh 64-BIT, 16 VFX & Tự Đóng Băng Khung Hình",
    },
    summary: {
      en: "Introduces zero-asset browser creation tools, expands the museum gallery to 9 64-BIT paintings and 5 cosmic RPG realms, rebuilds the floating isometric island, and adds automatic viewport/tab animation freeze.",
      vi: "Ra mắt bộ 3 công cụ sáng tạo chạy thẳng trong trình duyệt, mở rộng bảo tàng lên 9 tranh 64-BIT cùng 5 vương quốc RPG, đại tu đảo bay isometric và thêm cơ chế tự đóng băng animation ngoài viewport.",
    },
    stats: {
      registryItems: 87,
      docsPages: 84,
    },
    categories: ["gamedev-studio", "art-world", "performance"],
    highlights: [
      { label: { en: "PixelSpriteEditor", vi: "PixelSpriteEditor" }, category: "gamedev-studio", slug: "pixel-sprite-editor" },
      { label: { en: "PixelSoundStudio (8-Bit Synth)", vi: "PixelSoundStudio (Synth 8-Bit)" }, category: "gamedev-studio", slug: "pixel-sound-studio" },
      { label: { en: "PixelFocusTimer (Pomodoro)", vi: "PixelFocusTimer (Pomodoro)" }, category: "gamedev-studio", slug: "pixel-focus-timer" },
      { label: { en: "9 Paintings (3×3 Museum Switcher)", vi: "9 Tranh 64-BIT (Bộ chọn 3×3)" }, category: "art-world", slug: "pixel-painting" },
      { label: { en: "16 VFX Effects + Aseprite JSON", vi: "16 VFX + Xuất Aseprite JSON" }, category: "art-world", slug: "pixel-vfx-studio" },
      { label: { en: "64-BIT Floating Waterfall Island", vi: "Đảo Bay Isometric 64-BIT" }, category: "art-world", slug: "pixel-isometric-weather" },
      { label: { en: "Viewport & Tab Auto-Freeze Hook", vi: "Hook tự đóng băng viewport & tab" }, category: "performance" },
      { label: { en: "5 Cosmic RPG Portfolio Realms", vi: "5 Vương quốc RPG Portfolio" }, category: "art-world", href: "/templates" },
    ],
  },
  {
    version: "v0.9.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.9.0",
    title: {
      en: "12 Modular nbl-* AI Skills, Skills Hub & Art Refinements",
      vi: "12 AI Skill nbl-* Dạng Mô-Đun, Skills Hub & Nâng Cấp Nghệ Thuật",
    },
    summary: {
      en: "Launches 12 modular open-source AI skills (6 executable Node 22 scripts + 6 playbooks), CLI skill installers, 2 new MCP tools, the /skills Hub, draggable OS windows, and lunar-orbit painting.",
      vi: "Phát hành 12 AI skill nbl-* mã nguồn mở (6 script Node 22 thực thi được + 6 playbook), lệnh CLI cài skill, 2 công cụ MCP mới, trang /skills, cửa sổ OS kéo thả và tranh lunar-orbit.",
    },
    stats: {
      registryItems: 84,
      docsPages: 81,
    },
    categories: ["skills-cli", "art-world"],
    highlights: [
      { label: { en: "12 Modular nbl-* Skills Pack", vi: "Bộ 12 AI Skills nbl-*" }, category: "skills-cli", href: "/skills" },
      { label: { en: "CLI: skill add / list", vi: "CLI: skill add / list" }, category: "skills-cli", href: "/skills" },
      { label: { en: "MCP: list_skills & get_skill", vi: "MCP: list_skills & get_skill" }, category: "skills-cli", href: "/skills" },
      { label: { en: "Cybercity & Night Temple Upgrade", vi: "Nâng cấp Cybercity & Đền Đêm" }, category: "art-world", href: "/world" },
      { label: { en: "Draggable OS Desktop Windows", vi: "Cửa sổ OS Desktop kéo thả" }, category: "components", slug: "template-os-desktop" },
    ],
  },
  {
    version: "v0.8.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.8.0",
    title: {
      en: "4 Full-App Templates & Unified 64-BIT Depth",
      vi: "4 Mẫu Full-App & Chuẩn Hóa Độ Sâu 64-BIT",
    },
    summary: {
      en: "Delivers four interactive full-app templates with a dedicated /templates live preview studio and unifies 64-BIT pixel rendering depth across all canvas blocks.",
      vi: "Ra mắt 4 mẫu ứng dụng hoàn chỉnh cùng trang xem trước tương tác /templates và thống nhất chế độ pixel 64-BIT trên mọi block canvas.",
    },
    stats: {
      registryItems: 84,
      docsPages: 81,
    },
    categories: ["components", "art-world"],
    highlights: [
      { label: { en: "TemplateOsDesktop", vi: "TemplateOsDesktop" }, category: "components", slug: "template-os-desktop" },
      { label: { en: "TemplateRpgPortfolio", vi: "TemplateRpgPortfolio" }, category: "art-world", slug: "template-rpg-portfolio" },
      { label: { en: "TemplateAiWorkspace", vi: "TemplateAiWorkspace" }, category: "components", slug: "template-ai-workspace" },
      { label: { en: "TemplateOpsDashboard", vi: "TemplateOpsDashboard" }, category: "components", slug: "template-ops-dashboard" },
      { label: { en: "Live /templates Studio", vi: "Trang xem trước /templates" }, category: "components", href: "/templates" },
    ],
  },
  {
    version: "v0.7.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.7.0",
    title: {
      en: "Pixel Scene Composer, 36 Stamps & Bayer Overhaul",
      vi: "Xưởng Ghép Tranh, 36 Pixel Stamp & Đại Tu Bayer 4×4",
    },
    summary: {
      en: "Adds a drag-and-drop living scene studio, 36 animated 32px/64px Bayer-dithered pixel stamps with PNG export, and upgrades world blocks to 64-BIT depth.",
      vi: "Thêm xưởng ghép tranh kéo-thả sống động, 36 mảnh stamp 32px/64px phủ dither Bayer xuất PNG và nâng cấp các block thế giới lên chuẩn 64-BIT.",
    },
    stats: {
      registryItems: 80,
      docsPages: 77,
    },
    categories: ["art-world", "gamedev-studio"],
    highlights: [
      { label: { en: "PixelSceneComposer (PNG & JSX)", vi: "PixelSceneComposer (PNG & JSX)" }, category: "gamedev-studio", slug: "pixel-scene-composer" },
      { label: { en: "36 Animated 32/64px Stamps", vi: "36 Stamp động 32/64px" }, category: "art-world", slug: "pixel-stamp" },
      { label: { en: "Bayer 4×4 Dithering Overhaul", vi: "Đại tu dither Bayer 4×4" }, category: "art-world", href: "/world" },
    ],
  },
  {
    version: "v0.6.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.6.0",
    title: {
      en: "HD Living Worlds, VFX Studio, PixelCursor & MCP Server",
      vi: "Thế Giới Sống HD, VFX Studio, PixelCursor & Máy Chủ MCP",
    },
    summary: {
      en: "Upgrades art blocks to 8/16/32-BIT HD pixel rendering, ships 4 scrubbable 24h worlds, VFX Studio, scenic footers, PixelCursor toggle, and the built-in zero-dependency stdio MCP server.",
      vi: "Nâng cấp đồ họa lên 8/16/32-BIT HD, ra mắt 4 thẻ thế giới sống 24h, VFX Studio, scenic footer, nút bật/tắt PixelCursor và máy chủ MCP stdio không cần phụ thuộc ngoài.",
    },
    stats: {
      registryItems: 78,
      docsPages: 75,
    },
    categories: ["art-world", "skills-cli"],
    highlights: [
      { label: { en: "PixelLivingCard (4 × 24h Worlds)", vi: "PixelLivingCard (4 thế giới 24h)" }, category: "art-world", slug: "pixel-living-card" },
      { label: { en: "PixelScenicFooter", vi: "PixelScenicFooter" }, category: "art-world", slug: "pixel-scenic-footer" },
      { label: { en: "PixelVfxStudio", vi: "PixelVfxStudio" }, category: "art-world", slug: "pixel-vfx-studio" },
      { label: { en: "PixelIsometricWeather", vi: "PixelIsometricWeather" }, category: "art-world", slug: "pixel-isometric-weather" },
      { label: { en: "Built-in stdio MCP Server", vi: "Máy chủ MCP stdio tích hợp" }, category: "skills-cli", href: "/skills" },
      { label: { en: "PixelCursor Toggle", vi: "Công tắc con trỏ PixelCursor" }, category: "components" },
    ],
  },
  {
    version: "v0.5.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.5.0",
    title: {
      en: "Micro-Pixel Densities, 25 Flora Sprites & Pro UI",
      vi: "Mật Độ Micro-Pixel, 25 Sprite Thiên Nhiên & Bộ Pro UI",
    },
    summary: {
      en: "Adds 4 pixel densities (1px–4px), pixel-art primitives, 25 animated flora and critter sprites, AppShell, AI agent cards, tactile dot-matrix/liquid meters, and 9 pro base components.",
      vi: "Thêm 4 mật độ pixel (1px–4px), primitive đồ họa pixel, 25 sprite cây cối/sinh vật động, AppShell, bộ thẻ AI agent, đồng hồ dot-matrix/bình nước và 9 component Pro.",
    },
    stats: {
      registryItems: 73,
      docsPages: 70,
    },
    categories: ["components", "art-world"],
    highlights: [
      { label: { en: "Micro-Pixel Densities (1–4px)", vi: "Mật độ Micro-Pixel (1–4px)" }, category: "components", slug: "pixel-art" },
      { label: { en: "25 Flora & Critter Sprites", vi: "25 Sprite thiên nhiên & sinh vật" }, category: "art-world", slug: "pixel-flora" },
      { label: { en: "AI Agent Blocks", vi: "Bộ block AI Agent" }, category: "components", slug: "ai-agent" },
      { label: { en: "AppShell & Uptime Heatmap", vi: "AppShell & Uptime Heatmap" }, category: "components", slug: "app-shell" },
      { label: { en: "DotMatrix & PixelLiquid", vi: "DotMatrix & PixelLiquid" }, category: "components", slug: "dot-matrix" },
      { label: { en: "OTP / Combobox / RadioGroup", vi: "OTP / Combobox / RadioGroup" }, category: "components", slug: "combobox" },
    ],
  },
  {
    version: "v0.4.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.4.0",
    title: {
      en: "113 Pixel Icons, DataFlow, Kanban & Responsive Polish",
      vi: "113 Pixel Icons, DataFlow, Kanban & Tối Ưu Responsive",
    },
    summary: {
      en: "Expands the crisp 16×16 pixel icon pack to 113 icons across 9 categories, introduces calendar/date forms, DataTable, DataFlow pipeline, KanbanBoard, and NotificationCenter.",
      vi: "Mở rộng bộ icon SVG 16×16 lên 113 biểu tượng thuộc 9 danh mục, ra mắt biểu mẫu ngày/lịch, DataTable, DataFlow, KanbanBoard và NotificationCenter.",
    },
    stats: {
      registryItems: 49,
      docsPages: 46,
    },
    categories: ["components", "performance"],
    highlights: [
      { label: { en: "113 Pixel Icons Gallery", vi: "Thư viện 113 Pixel Icons" }, category: "components", href: "/docs/icons" },
      { label: { en: "DataFlow Pipeline Inspector", vi: "DataFlow Pipeline Inspector" }, category: "components", slug: "data-flow" },
      { label: { en: "DataTable & PixelChart", vi: "DataTable & PixelChart" }, category: "components", slug: "data-table" },
      { label: { en: "KanbanBoard & DraggableFrame", vi: "KanbanBoard & DraggableFrame" }, category: "components", slug: "kanban-board" },
      { label: { en: "Calendar & DatePicker", vi: "Calendar & DatePicker" }, category: "components", slug: "date-picker" },
    ],
  },
  {
    version: "v0.2.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.2.0",
    title: {
      en: "8-Bit Web Audio Synth, CLI & Phase 2 Blocks",
      vi: "Synth Web Audio 8-Bit, CLI & Block Phase 2",
    },
    summary: {
      en: "Adds built-in Web Audio 8-bit sound effects, 9 base UI components, 4 signature retro blocks, @nibble-ui/cli packaging, and automated CI/Pages deployment.",
      vi: "Tích hợp bộ tổng hợp âm thanh Web Audio 8-bit, thêm 9 component nền tảng, 4 block retro đặc trưng, đóng gói @nibble-ui/cli và quy trình CI/Pages tự động.",
    },
    stats: {
      registryItems: 31,
      docsPages: 28,
    },
    categories: ["components", "skills-cli"],
    highlights: [
      { label: { en: "PixelPlayer (8-Bit Audio)", vi: "PixelPlayer (Âm thanh 8-Bit)" }, category: "components", slug: "pixel-player" },
      { label: { en: "InventoryGrid & ArcadeDock", vi: "InventoryGrid & ArcadeDock" }, category: "gamedev-studio", slug: "inventory-grid" },
      { label: { en: "CrtOverlay", vi: "CrtOverlay" }, category: "art-world", slug: "crt-overlay" },
      { label: { en: "@nibble-ui/cli & GitHub Pages CI", vi: "@nibble-ui/cli & GitHub Pages CI" }, category: "skills-cli", href: "/docs" },
    ],
  },
  {
    version: "v0.1.0",
    date: "2026-12-27",
    githubTagUrl: "https://github.com/trungtien-org/nibble-ui/releases/tag/v0.1.0",
    title: {
      en: "Foundation, 5 Pixel Eras & Bilingual Showcase",
      vi: "Nền Tảng, 5 Kỷ Nguyên Pixel & Trang Trưng Bày Song Ngữ",
    },
    summary: {
      en: "Initial launch of the React 19 + Tailwind CSS v4 multi-era pixel design system with 5 switchable themes in Light/Dark, @registry JSON generator, /llms.txt, and EN/VI documentation.",
      vi: "Ra mắt hệ thống thiết kế pixel đa thời đại cho React 19 + Tailwind CSS v4 với 5 chủ đề Sáng/Tối, bộ sinh registry JSON @registry, /llms.txt và tài liệu song ngữ EN/VI.",
    },
    stats: {
      registryItems: 18,
      docsPages: 15,
    },
    categories: ["components", "skills-cli"],
    highlights: [
      { label: { en: "5 Pixel Eras (Light & Dark)", vi: "5 Kỷ nguyên Pixel (Sáng & Tối)" }, category: "components", href: "/themes" },
      { label: { en: "11 Core UI Primitives", vi: "11 Component nền tảng" }, category: "components", href: "/docs/components" },
      { label: { en: "PixelWindow, RpgDialog, RetroTerminal", vi: "PixelWindow, RpgDialog, RetroTerminal" }, category: "components", slug: "pixel-window" },
      { label: { en: "shadcn Registry JSON & /llms.txt", vi: "Registry JSON shadcn & /llms.txt" }, category: "skills-cli", href: "/docs" },
    ],
  },
];
