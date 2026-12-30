import * as React from "react";
import type { Locale } from "../data/themes";

const STORAGE_KEY = "nibble-ui-lang";

export interface Messages {
  nav: {
    docs: string;
    components: string;
    blocks: string;
    icons: string;
    world: string;
    themeStudio: string;
    search: string;
    github: string;
    lightMode: string;
    darkMode: string;
    soundOn: string;
    soundOff: string;
    menu: string;
    close: string;
    theme: string;
  };
  common: {
    copy: string;
    copied: string;
    preview: string;
    code: string;
    reset: string;
    syncPage: string;
    synced: string;
    all: string;
    searchPlaceholder: string;
    noResults: string;
    previous: string;
    next: string;
    viewAll: string;
    openDemo: string;
    backHome: string;
    install: string;
    props: string;
    cssTokens: string;
    dependencies: string;
    registryDeps: string;
    propCol: string;
    typeCol: string;
    defaultCol: string;
    descCol: string;
    tokenCol: string;
    purposeCol: string;
    exampleCol: string;
    light: string;
    dark: string;
    on: string;
    off: string;
    crt: string;
    mode: string;
    unit: string;
    accent: string;
    controls: string;
    none: string;
    items: string;
  };
  sidebar: {
    gettingStarted: string;
    overview: string;
    baseComponents: string;
    signatureBlocks: string;
    pixelIcons: string;
    pixelWorld: string;
    tools: string;
    themeStudio: string;
  };
  home: {
    heroBadge: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroSubtitle: string;
    ctaComponents: string;
    ctaStudio: string;
    hudTitle: string;
    hudSubtitle: string;
    hudStatusLeft: string;
    hudStatusRight: string;
    hudDamage: string;
    hudHeal: string;
    hudXp: string;
    hudCrtLabel: string;
    hudSfxLabel: string;
    hudQuestLabel: string;
    hudPressHint: string;
    bentoBadge: string;
    bentoTitle: string;
    bentoSubtitle: string;
    bentoGroupClassic: string;
    bentoGroupArcade: string;
    bentoGroupRealApp: string;
    realAppBadge: string;
    realAppTitle: string;
    realAppSubtitle: string;
    realAppFormTitle: string;
    realAppSubmit: string;
    realAppSubmittedToast: string;
    realAppReset: string;
    rpgTitle: string;
    rpgReplay: string;
    rpgBranchTag: string;
    statTitle: string;
    statHint: string;
    statDamage: string;
    statHeal: string;
    statCast: string;
    statGainXp: string;
    statReset: string;
    winTitle: string;
    winHint: string;
    winMenuFile: string;
    winMenuEdit: string;
    winMenuView: string;
    winBodyTitle: string;
    winBodyText: string;
    winStatus: string;
    termTitle: string;
    termHint: string;
    termQuickLabel: string;
    playerTitle: string;
    playerHint: string;
    inventoryTitle: string;
    inventoryHint: string;
    dockTitle: string;
    dockHint: string;
    dockActiveLabel: string;
    crtTitle: string;
    crtHint: string;
    crtSampleTitle: string;
    crtSampleDesc: string;
    crtClicksLabel: string;
    erasBadge: string;
    erasTitle: string;
    erasSubtitle: string;
    erasActive: string;
    erasApply: string;
    distBadge: string;
    distTitle: string;
    distSubtitle: string;
    distNpmTitle: string;
    distNpmDesc: string;
    distRegistryTitle: string;
    distRegistryDesc: string;
    distAiTitle: string;
    distAiDesc: string;
    distOpenLink: string;
  };
  docs: {
    badge: string;
    title: string;
    subtitle: string;
    installTitle: string;
    installDesc: string;
    providerTitle: string;
    providerDesc: string;
    themesTitle: string;
    themesDesc: string;
    primitivesTitle: string;
    primitivesDesc: string;
    tokensTitle: string;
    tokensDesc: string;
    aiTitle: string;
    aiDesc: string;
    diacriticsTitle: string;
    diacriticsSample: string;
  };
  catalog: {
    componentsTitle: string;
    componentsSubtitle: string;
    blocksTitle: string;
    blocksSubtitle: string;
    filterPlaceholder: string;
    baseTag: string;
    blockTag: string;
  };
  detail: {
    interactiveStage: string;
    stageHint: string;
    installTitle: string;
    propsTitle: string;
    tokensTitle: string;
    notFoundTitle: string;
    notFoundDesc: string;
    viewCatalog: string;
  };
  icons: {
    badge: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    sizeLabel: string;
    clickHint: string;
    copiedPrefix: string;
    countLabel: string;
    allCategories: string;
    categories: Record<
      "navigation" | "actions" | "calendar" | "users" | "media" | "files" | "data" | "commerce" | "status",
      string
    >;
  };
  studio: {
    badge: string;
    title: string;
    subtitle: string;
    baseThemeLabel: string;
    modeLabel: string;
    accentLabel: string;
    presetsLabel: string;
    unitLabel: string;
    crtLabel: string;
    applyToPage: string;
    playgroundTitle: string;
    playgroundHint: string;
    cssOutputTitle: string;
    cssOutputDesc: string;
    copyCss: string;
    copiedCss: string;
    sampleFormTitle: string;
    sampleInputLabel: string;
    sampleInputPlaceholder: string;
    sampleTextareaPlaceholder: string;
    sampleCheckbox: string;
    sampleSwitch: string;
    sampleDialogSpeaker: string;
    sampleDialogText: string;
    sampleWindowTitle: string;
    sampleWindowBody: string;
    sampleTabUi: string;
    sampleTabStats: string;
  };
  world: {
    badge: string;
    title: string;
    subtitle: string;
    densityLabel: string;
    worldTitle: string;
    worldSubtitle: string;
    terrariumTitle: string;
    terrariumSubtitle: string;
    floraGridTitle: string;
    floraGridHint: string;
    tactileTitle: string;
    tactileSubtitle: string;
  };
  search: {
    title: string;
    description: string;
    placeholder: string;
    groupPages: string;
    groupComponents: string;
    groupBlocks: string;
    groupThemes: string;
    groupIcons: string;
    hintSelect: string;
    hintClose: string;
    switchThemeAction: string;
    copyIconAction: string;
  };
  footer: {
    tagline: string;
    resources: string;
    registryJson: string;
    llmsTxt: string;
    builtWith: string;
  };
  notFound: {
    code: string;
    title: string;
    desc: string;
    goHome: string;
    goDocs: string;
  };
}

const EN: Messages = {
  nav: {
    docs: "Docs",
    components: "Components",
    blocks: "Blocks",
    icons: "Icons",
    world: "Pixel World",
    themeStudio: "Theme Studio",
    search: "Search",
    github: "GitHub",
    lightMode: "Switch to light mode",
    darkMode: "Switch to dark mode",
    soundOn: "Disable 8-bit sound FX",
    soundOff: "Enable 8-bit sound FX",
    menu: "Open menu",
    close: "Close menu",
    theme: "Theme",
  },
  common: {
    copy: "Copy",
    copied: "Copied!",
    preview: "Preview",
    code: "Code",
    reset: "Reset",
    syncPage: "Sync page",
    synced: "Synced",
    all: "All",
    searchPlaceholder: "Search components, blocks, icons...",
    noResults: "No matching items found.",
    previous: "Previous",
    next: "Next",
    viewAll: "View all",
    openDemo: "Inspect",
    backHome: "Back to Home",
    install: "Install",
    props: "Props",
    cssTokens: "CSS Tokens",
    dependencies: "Dependencies",
    registryDeps: "Registry deps",
    propCol: "Prop",
    typeCol: "Type",
    defaultCol: "Default",
    descCol: "Description",
    tokenCol: "Token",
    purposeCol: "Purpose",
    exampleCol: "8-bit Light",
    light: "Light",
    dark: "Dark",
    on: "ON",
    off: "OFF",
    crt: "CRT",
    mode: "Mode",
    unit: "Pixel unit",
    accent: "Accent",
    controls: "Controls",
    none: "none",
    items: "items",
  },
  sidebar: {
    gettingStarted: "Getting Started",
    overview: "Overview & Setup",
    baseComponents: "Base Components (63)",
    signatureBlocks: "Signature Blocks (59)",
    pixelIcons: "Pixel Icons (113)",
    pixelWorld: "Pixel World",
    tools: "Customize",
    themeStudio: "Theme Studio",
  },
  home: {
    heroBadge: "63 COMPONENTS · 59 BLOCKS · 9 PAINTINGS · 16 VFX · 12 SKILLS · MCP",
    heroTitleLine1: "One pixel API.",
    heroTitleLine2: "Five nostalgic eras.",
    heroSubtitle:
      "Multi-era pixel component library built on Base UI & Tailwind v4. Switch seamlessly between 8-Bit, Game Boy, 16-Bit RPG, Win98, and Neo Pixel — in Light & Dark modes, with crisp Vietnamese typography.",
    ctaComponents: "Browse Components",
    ctaStudio: "Open Theme Studio",
    hudTitle: "HERO_HUD.EXE",
    hudSubtitle: "LV.12 PIXEL KNIGHT",
    hudStatusLeft: "ONLINE · 60 FPS",
    hudStatusRight: "PRESS ⌘K",
    hudDamage: "-25 HP",
    hudHeal: "+25 HP",
    hudXp: "+30 XP",
    hudCrtLabel: "CRT Scanlines",
    hudSfxLabel: "8-Bit SFX",
    hudQuestLabel: "Build Progress",
    hudPressHint: "Quick jump:",
    bentoBadge: "LIVE PLAYGROUND",
    bentoTitle: "Play with All 59 Signature Blocks",
    bentoSubtitle:
      "Not static screenshots — branch RPG dialogue, play real 8-bit chiptune audio, and submit real forms through an animated DataFlow pipeline that updates DataTable, PixelChart, NotificationCenter, and Kanban live.",
    bentoGroupClassic: "Classic HUD & OS",
    bentoGroupArcade: "Arcade & Audio",
    bentoGroupRealApp: "Real-App & Data Flow",
    realAppBadge: "CONNECTED REAL-APP STUDIO",
    realAppTitle: "Submit a Task → Watch Data Flow Live",
    realAppSubtitle:
      "Fill the form with clearable Input, EN/VI DatePicker, SimpleSelect, TagInput, and FileDropzone. Submitting runs the real DataFlow pipeline and updates DataTable, PixelChart, NotificationCenter, and KanbanBoard together.",
    realAppFormTitle: "Task Dispatch Form",
    realAppSubmit: "Submit & Run Flow",
    realAppSubmittedToast: "Dispatched through DataFlow pipeline!",
    realAppReset: "Reset sample",
    rpgTitle: "1. RpgDialog — Branching Quest",
    rpgReplay: "Replay",
    rpgBranchTag: "Interactive dialogue",
    statTitle: "2. StatBar — Critical Threshold",
    statHint: "Drop HP to 25% or below to trigger warning color + pixel blink.",
    statDamage: "-25 HP",
    statHeal: "+20 HP",
    statCast: "Cast -25 MP",
    statGainXp: "+35 XP",
    statReset: "Reset",
    winTitle: "3. PixelWindow — Retro OS Controls",
    winHint: "Try minimize (_), maximize (□), and close (×) with built-in Reopen.",
    winMenuFile: "File",
    winMenuEdit: "Edit",
    winMenuView: "View",
    winBodyTitle: "Pixel Desktop Environment",
    winBodyText:
      "Each era transforms this window frame: stepped corners in 8-Bit, olive dot-matrix in Game Boy, double gold borders in RPG, 3D outset bevels in Win98, and crisp 2px frames in Neo.",
    winStatus: "3 controls active · Ready",
    termTitle: "4. RetroTerminal — Live Shell",
    termHint: "Try typing commands below or click a quick chip to switch the whole site theme.",
    termQuickLabel: "Try:",
    playerTitle: "5. PixelPlayer — 8-Bit Chiptune Synth",
    playerHint: "Press Play for real Web Audio square/triangle chiptune tracks with animated equalizer bars.",
    inventoryTitle: "6. InventoryGrid — 4-Tier Loot",
    inventoryHint: "Filter by rarity, hover/click slots to inspect stats, and toggle Equip status.",
    dockTitle: "7. ArcadeDock — Stepped Magnification",
    dockHint: "Hover or focus icons to step from 1× → 1.15× → 1.35× with pixel tooltips.",
    dockActiveLabel: "Active slot:",
    crtTitle: "8. CrtOverlay — Scanline & Phosphor",
    crtHint: "Toggle scanline intensity and phosphor tint while controls stay 100% clickable.",
    crtSampleTitle: "CRT_MONITOR.SYS",
    crtSampleDesc: "Pointer-events are strictly none — click below to verify pass-through.",
    crtClicksLabel: "Pass-through clicks:",
    erasBadge: "5-ERA THEME ENGINE",
    erasTitle: "Click any era to morph the entire page",
    erasSubtitle:
      "Every component shares one unified React API driven purely by data-nibble-theme and data-nibble-mode CSS tokens.",
    erasActive: "Active",
    erasApply: "Apply theme",
    distBadge: "DUAL DISTRIBUTION",
    distTitle: "Install it your way",
    distSubtitle:
      "Ship fast as a standalone npm package, copy source components via CLI or shadcn Registry JSON, or feed /llms.txt straight to your AI coding agent.",
    distNpmTitle: "Standalone npm Package",
    distNpmDesc:
      "Includes pre-compiled dist/styles.css with all 5 themes and primitives. Zero Tailwind setup required.",
    distRegistryTitle: "shadcn Registry JSON",
    distRegistryDesc:
      "125 installable registry items (3 base + 63 ui + 59 blocks incl. 12 tactile micro-components, 4 full-app templates, Game-Dev Studio, RPG/Arcade & SaaS kits) generated from @registry JSDoc pragmas inside /r/registry.json.",
    distAiTitle: "AI-Ready llms.txt",
    distAiDesc:
      "Structured documentation index exposing APIs, theme tokens, and registry URLs for AI assistants.",
    distOpenLink: "Open file",
  },
  docs: {
    badge: "DOCUMENTATION",
    title: "Getting Started with Nibble UI",
    subtitle:
      "Set up Nibble UI in minutes using npm, the Nibble CLI, or the shadcn-compatible Registry JSON.",
    installTitle: "Installation",
    installDesc:
      "Choose standalone package installation or copy-paste source files directly into your app.",
    providerTitle: "Wrap your app with NibbleProvider",
    providerDesc:
      "NibbleProvider manages data-nibble-theme, data-nibble-mode, CRT scanlines, localStorage persistence, and optional Web Audio 8-bit synth FX. Use target=\"self\" to isolate nested preview stages.",
    themesTitle: "5 Pixel Eras & HTML Attributes",
    themesDesc:
      "Switch themes globally on <html> or on any nested container. Light and Dark modes are supported on every single era.",
    primitivesTitle: "Shared Pixel Primitive Classes",
    primitivesDesc:
      "Every component automatically morphs across themes by composing these core CSS primitives.",
    tokensTitle: "Core CSS Tokens (--nb-*)",
    tokensDesc:
      "Override any CSS custom property on :root or a scoped container to customize your palette and pixel scale.",
    aiTitle: "Registry JSON & AI Guide",
    aiDesc:
      "All 125 registry items (3 base foundation, 63 base components, 59 signature blocks including 4 full-app templates) are served statically with an AI-ready index and built-in MCP server.",
    diacriticsTitle: "Vietnamese Pixel Typography Check",
    diacriticsSample:
      "Tiếng Việt sắc nét trên cả 5 thời đại: Ă, Â, Đ, Ê, Ô, Ơ, Ư · “Chào mừng người chơi đến với Nibble UI!”",
  },
  catalog: {
    componentsTitle: "Base Components",
    componentsSubtitle:
      "63 accessible, keyboard-friendly React 19 primitives & micro-components built on Base UI & Nibble CSS tokens.",
    blocksTitle: "Signature Blocks",
    blocksSubtitle:
      "59 interactive retro blocks including Game-Dev Studio (Tilemap Editor, 8-Dir Sprite Turntable), RPG/Arcade Suite (Skill Tree, Quest Log, Leaderboard, Save Slots, Arcade 404), SaaS Kit (Pricing, Auth, Bento/Testimonials), 4 full-app templates, Creative Pixel Studio, AI Chat Suite, 64-BIT scene composer, 36 stamps, 9 paintings, and 16 VFX.",
    filterPlaceholder: "Filter by name or description...",
    baseTag: "BASE UI",
    blockTag: "BLOCK",
  },
  detail: {
    interactiveStage: "Interactive Preview Stage",
    stageHint: "Scoped with <NibbleProvider target=\"self\"> — test any era independently from the page.",
    installTitle: "Installation",
    propsTitle: "Props Reference",
    tokensTitle: "Related CSS Tokens",
    notFoundTitle: "Component not found",
    notFoundDesc: "The requested component or block does not exist in the catalog.",
    viewCatalog: "Browse Components",
  },
  icons: {
    badge: "16×16 CRISP-EDGE SVG",
    title: "Pixel Icons Gallery",
    subtitle:
      "113 hand-crafted 16×16 pixel SVG icons organized into 9 categories using currentColor and shapeRendering=\"crispEdges\". Zero external icon dependencies.",
    searchPlaceholder: "Search by name or tag...",
    sizeLabel: "Size",
    clickHint: "Click any icon to copy its JSX snippet.",
    copiedPrefix: "Copied",
    countLabel: "icons shown",
    allCategories: "All",
    categories: {
      navigation: "Navigation",
      actions: "Actions",
      calendar: "Calendar & Time",
      users: "Users & Auth",
      media: "Media & Comms",
      files: "Files & Dev",
      data: "Data & Flow",
      commerce: "Commerce & Tech",
      status: "Status & RPG",
    },
  },
  studio: {
    badge: "LIVE THEME BUILDER",
    title: "Theme Studio",
    subtitle:
      "Tune your pixel grid unit, custom accent color, CRT scanline overlay, and base era — then copy the generated CSS override.",
    baseThemeLabel: "Base Theme Era",
    modeLabel: "Color Mode",
    accentLabel: "Accent Color (--nb-accent)",
    presetsLabel: "Pixel Presets",
    unitLabel: "Micro-Pixel Density (--nb-unit)",
    crtLabel: "CRT Scanlines Overlay",
    applyToPage: "Apply era to page",
    playgroundTitle: "Live Preview Playground",
    playgroundHint: "Overrides apply live to all components & blocks inside this scoped stage.",
    cssOutputTitle: "CSS Override",
    cssOutputDesc: "Paste this into your global stylesheet after importing nibble-ui/styles.css.",
    copyCss: "Copy CSS",
    copiedCss: "Copied CSS!",
    sampleFormTitle: "Form & Controls",
    sampleInputLabel: "Player Name",
    sampleInputPlaceholder: "Enter handle...",
    sampleTextareaPlaceholder: "Write your guild bio...",
    sampleCheckbox: "Enable auto-save",
    sampleSwitch: "Hardcore mode",
    sampleDialogSpeaker: "BLACKSMITH",
    sampleDialogText: "Your custom palette is forged! Sharp pixels across every screen.",
    sampleWindowTitle: "PREVIEW_APP.EXE",
    sampleWindowBody: "PixelWindow reflects your active border unit, bevels, and accent override in real time.",
    sampleTabUi: "UI Kit",
    sampleTabStats: "Stats",
  },
  world: {
    badge: "LIVING PIXEL WORLD · 8/16/32/64-BIT · 36 STAMPS · 25 FLORA",
    title: "Pixel World & Tactile Lab",
    subtitle:
      "Explore interactive pixel dioramas, plant 25 animated flora & critter sprites in the terrarium, tune 4 micro-pixel densities (1px–4px), and play with tactile retro toys.",
    densityLabel: "Micro-Pixel Density",
    worldTitle: "1. PixelWorld — Living Diorama Stage",
    worldSubtitle: "Switch 4 landscapes, 6 weather systems, 4 times of day, and 6 animated companions in EN/VI.",
    terrariumTitle: "2. PixelTerrarium — Interactive Garden",
    terrariumSubtitle: "Click anywhere on the lawn to place trees, flowers, bees, fireflies, frogs, or ducks — toggle day/night and rain.",
    floraGridTitle: "25 Living PixelFlora Sprites",
    floraGridHint: "Filter by category and click any sprite to copy its JSX snippet.",
    tactileTitle: "3. Tactile Pixel Delight Lab",
    tactileSubtitle: "DotMatrix telemetry cards, dithered liquid meter, fanning folders, card decks, control center, and standalone weather.",
  },
  search: {
    title: "Quick Search",
    description: "Jump to any component, block, icon, doc page, or switch theme live.",
    placeholder: "Type a component, block, icon, or theme...",
    groupPages: "Pages",
    groupComponents: "Base Components",
    groupBlocks: "Signature Blocks",
    groupThemes: "Switch Theme",
    groupIcons: "Pixel Icons (click to copy)",
    hintSelect: "to open",
    hintClose: "to close",
    switchThemeAction: "Apply",
    copyIconAction: "Copy JSX",
  },
  footer: {
    tagline: "Multi-era pixel component library for React 19 & Tailwind CSS v4.",
    resources: "Resources",
    registryJson: "Registry JSON",
    llmsTxt: "llms.txt (AI)",
    builtWith: "100% built with Nibble UI primitives & pixel icons.",
  },
  notFound: {
    code: "ERR_404",
    title: "Stage Not Found",
    desc: "This cartridge slot is empty. Return to the title screen or explore the component docs.",
    goHome: "Return Home",
    goDocs: "Open Docs",
  },
};

const VI: Messages = {
  nav: {
    docs: "Tài liệu",
    components: "Components",
    blocks: "Blocks",
    icons: "Icons",
    world: "Thế giới Pixel",
    themeStudio: "Theme Studio",
    search: "Tìm kiếm",
    github: "GitHub",
    lightMode: "Chuyển sang chế độ sáng",
    darkMode: "Chuyển sang chế độ tối",
    soundOn: "Tắt âm thanh 8-bit",
    soundOff: "Bật âm thanh 8-bit",
    menu: "Mở menu",
    close: "Đóng menu",
    theme: "Theme",
  },
  common: {
    copy: "Sao chép",
    copied: "Đã chép!",
    preview: "Xem trước",
    code: "Mã nguồn",
    reset: "Đặt lại",
    syncPage: "Đồng bộ trang",
    synced: "Đã đồng bộ",
    all: "Tất cả",
    searchPlaceholder: "Tìm component, block, icon...",
    noResults: "Không tìm thấy kết quả phù hợp.",
    previous: "Trước",
    next: "Tiếp",
    viewAll: "Xem tất cả",
    openDemo: "Khám phá",
    backHome: "Về trang chủ",
    install: "Cài đặt",
    props: "Props",
    cssTokens: "CSS Tokens",
    dependencies: "Phụ thuộc npm",
    registryDeps: "Registry liên quan",
    propCol: "Prop",
    typeCol: "Kiểu",
    defaultCol: "Mặc định",
    descCol: "Mô tả",
    tokenCol: "Token",
    purposeCol: "Vai trò",
    exampleCol: "Mẫu 8-bit Sáng",
    light: "Sáng",
    dark: "Tối",
    on: "BẬT",
    off: "TẮT",
    crt: "CRT",
    mode: "Chế độ",
    unit: "Đơn vị pixel",
    accent: "Màu nhấn",
    controls: "Tùy chỉnh",
    none: "không",
    items: "mục",
  },
  sidebar: {
    gettingStarted: "Bắt đầu",
    overview: "Tổng quan & Cài đặt",
    baseComponents: "Base Components (63)",
    signatureBlocks: "Signature Blocks (59)",
    pixelIcons: "Pixel Icons (113)",
    pixelWorld: "Thế giới Pixel",
    tools: "Tùy biến",
    themeStudio: "Theme Studio",
  },
  home: {
    heroBadge: "63 COMPONENTS · 59 BLOCKS · 9 PAINTINGS · 16 VFX · 12 SKILLS · MCP",
    heroTitleLine1: "Một API pixel.",
    heroTitleLine2: "Năm thời đại hoài cổ.",
    heroSubtitle:
      "Thư viện component pixel đa thời đại xây trên Base UI & Tailwind v4. Biến hình tức thì qua 8-Bit, Game Boy, 16-Bit RPG, Win98 và Neo Pixel — đủ Sáng/Tối và tối ưu dấu tiếng Việt.",
    ctaComponents: "Xem Components",
    ctaStudio: "Mở Theme Studio",
    hudTitle: "HERO_HUD.EXE",
    hudSubtitle: "HIỆP SĨ PIXEL CẤP 12",
    hudStatusLeft: "TRỰC TUYẾN · 60 FPS",
    hudStatusRight: "NHẤN ⌘K",
    hudDamage: "-25 HP",
    hudHeal: "+25 HP",
    hudXp: "+30 XP",
    hudCrtLabel: "Quét CRT",
    hudSfxLabel: "Âm thanh 8-bit",
    hudQuestLabel: "Tiến độ build",
    hudPressHint: "Tìm nhanh:",
    bentoBadge: "TRẢI NGHIỆM TRỰC TIẾP",
    bentoTitle: "Chơi thử cả 59 Signature Blocks",
    bentoSubtitle:
      "Không phải ảnh tĩnh — chọn hội thoại rẽ nhánh, phát nhạc chiptune thật, và gửi form qua pipeline DataFlow động để tự động cập nhật DataTable, PixelChart, NotificationCenter và Kanban.",
    bentoGroupClassic: "HUD & OS Cổ điển",
    bentoGroupArcade: "Arcade & Âm thanh",
    bentoGroupRealApp: "Real-App & Data Flow",
    realAppBadge: "STUDIO ỨNG DỤNG KẾT NỐI",
    realAppTitle: "Gửi tác vụ → Xem luồng dữ liệu chạy thật",
    realAppSubtitle:
      "Nhập Form gồm Input có nút xóa, DatePicker EN/VI, SimpleSelect, TagInput và FileDropzone. Bấm Gửi sẽ chạy thật qua DataFlow pipeline và đồng bộ ngay DataTable, PixelChart, chuông NotificationCenter và KanbanBoard.",
    realAppFormTitle: "Biểu mẫu điều phối tác vụ",
    realAppSubmit: "Gửi & Chạy DataFlow",
    realAppSubmittedToast: "Đã xử lý xuyên suốt DataFlow pipeline!",
    realAppReset: "Khôi phục mẫu",
    rpgTitle: "1. RpgDialog — Hội thoại rẽ nhánh",
    rpgReplay: "Phát lại",
    rpgBranchTag: "Tương tác trực tiếp",
    statTitle: "2. StatBar — Cảnh báo HP thấp",
    statHint: "Giảm HP xuống <= 25% để xem màu cảnh báo và hiệu ứng nhấp nháy pixel.",
    statDamage: "-25 HP",
    statHeal: "+20 HP",
    statCast: "Dùng -25 MP",
    statGainXp: "+35 XP",
    statReset: "Đặt lại",
    winTitle: "3. PixelWindow — Cửa sổ OS retro",
    winHint: "Thử bấm thu gọn (_), phóng to (□) và đóng (×) kèm nút mở lại.",
    winMenuFile: "Tệp",
    winMenuEdit: "Sửa",
    winMenuView: "Xem",
    winBodyTitle: "Môi trường Pixel Desktop",
    winBodyText:
      "Mỗi thời đại thay đổi hoàn toàn khung cửa sổ này: góc bậc thang ở 8-Bit, xanh olive ở Game Boy, viền kép vàng kim ở RPG, bevel 3D ở Win98 và viền 2px sắc gọn ở Neo.",
    winStatus: "3 nút điều khiển hoạt động · Sẵn sàng",
    termTitle: "4. RetroTerminal — Terminal CRT",
    termHint: "Gõ lệnh trực tiếp bên dưới hoặc bấm chip gợi ý để đổi theme toàn trang.",
    termQuickLabel: "Thử nhanh:",
    playerTitle: "5. PixelPlayer — Nhạc 8-Bit Chiptune",
    playerHint: "Bấm Play để nghe tổng hợp Web Audio thật kèm visualizer cột pixel nhảy sống động.",
    inventoryTitle: "6. InventoryGrid — Túi đồ 4 độ hiếm",
    inventoryHint: "Lọc theo độ hiếm, bấm/di chuột xem chỉ số và bật/tắt nút Trang bị.",
    dockTitle: "7. ArcadeDock — Phóng to từng nấc",
    dockHint: "Di chuột hoặc focus để phóng nấc 1× → 1.15× → 1.35× kèm tooltip pixel.",
    dockActiveLabel: "Đang chọn:",
    crtTitle: "8. CrtOverlay — Scanline & Phosphor",
    crtHint: "Chọn độ đậm scanline và ánh phosphor — nút bên dưới vẫn bấm mượt 100%.",
    crtSampleTitle: "CRT_MONITOR.SYS",
    crtSampleDesc: "pointer-events: none tuyệt đối — bấm thử nút bên dưới để kiểm tra.",
    crtClicksLabel: "Lượt bấm xuyên lớp:",
    erasBadge: "HỆ THỐNG 5 THEME",
    erasTitle: "Bấm bất kỳ thẻ nào để đổi toàn trang",
    erasSubtitle:
      "Mọi component dùng chung một API React duy nhất, điều khiển hoàn toàn bằng token CSS data-nibble-theme và data-nibble-mode.",
    erasActive: "Đang dùng",
    erasApply: "Áp dụng theme",
    distBadge: "PHÂN PHỐI KÉP",
    distTitle: "Cài đặt theo cách của bạn",
    distSubtitle:
      "Dùng ngay gói npm độc lập, chép mã nguồn qua CLI hoặc shadcn Registry JSON, hoặc cấp /llms.txt thẳng cho trợ lý AI.",
    distNpmTitle: "Gói npm độc lập",
    distNpmDesc:
      "Kèm sẵn dist/styles.css đã biên dịch đủ 5 theme và primitive. Không cần cấu hình Tailwind.",
    distRegistryTitle: "shadcn Registry JSON",
    distRegistryDesc:
      "125 mục registry (3 base + 63 ui + 59 blocks gồm 12 micro-components, 4 full-app templates, Game-Dev Studio, bộ RPG/Arcade & SaaS) sinh tự động từ JSDoc @registry, phục vụ trực tiếp tại /r/registry.json.",
    distAiTitle: "llms.txt sẵn sàng cho AI",
    distAiDesc:
      "Chỉ mục tài liệu có cấu trúc cung cấp API, CSS token và URL registry cho AI coding agent.",
    distOpenLink: "Mở tệp",
  },
  docs: {
    badge: "TÀI LIỆU",
    title: "Bắt đầu với Nibble UI",
    subtitle:
      "Thiết lập Nibble UI trong vài phút qua npm, Nibble CLI hoặc Registry JSON tương thích shadcn.",
    installTitle: "Cài đặt",
    installDesc:
      "Chọn cài gói npm độc lập hoặc chép trực tiếp mã nguồn component vào dự án của bạn.",
    providerTitle: "Bọc ứng dụng bằng NibbleProvider",
    providerDesc:
      "NibbleProvider quản lý data-nibble-theme, data-nibble-mode, lớp quét CRT, lưu localStorage và âm thanh 8-bit Web Audio tùy chọn. Dùng target=\"self\" để cô lập vùng xem trước lồng nhau.",
    themesTitle: "5 Thời đại Pixel & Thuộc tính HTML",
    themesDesc:
      "Chuyển theme toàn cục trên thẻ <html> hoặc cục bộ trên một vùng bất kỳ. Mỗi thời đại đều hỗ trợ đầy đủ cả chế độ Sáng và Tối.",
    primitivesTitle: "Các lớp Pixel Primitive dùng chung",
    primitivesDesc:
      "Tất cả component tự động biến hình theo theme nhờ kết hợp các lớp CSS primitive lõi này.",
    tokensTitle: "Bảng CSS Token lõi (--nb-*)",
    tokensDesc:
      "Ghi đè bất kỳ biến CSS nào trên :root hoặc container riêng để tùy chỉnh bảng màu và tỉ lệ pixel.",
    aiTitle: "Registry JSON & Hướng dẫn AI",
    aiDesc:
      "Toàn bộ 125 mục registry (3 nền tảng, 63 base component, 59 signature block gồm 4 full-app templates) được xuất tĩnh kèm chỉ mục cho AI và máy chủ MCP tích hợp.",
    diacriticsTitle: "Kiểm tra dấu tiếng Việt",
    diacriticsSample:
      "Tiếng Việt sắc nét trên cả 5 thời đại: Ă, Â, Đ, Ê, Ô, Ơ, Ư · “Chào mừng người chơi đến với Nibble UI!”",
  },
  catalog: {
    componentsTitle: "Base Components",
    componentsSubtitle:
      "63 component React 19 nền tảng & micro-component, hỗ trợ bàn phím và truy cập chuẩn, xây trên Base UI & token Nibble.",
    blocksTitle: "Signature Blocks",
    blocksSubtitle:
      "59 block retro tương tác gồm Game-Dev Studio (Tilemap Editor, Bàn xoay Sprite 8 hướng), Bộ RPG/Arcade (Skill Tree, Quest Log, Leaderboard, Save Slots, Arcade 404), Gói SaaS (Pricing, Auth, Bento/Testimonials), 4 mẫu Full-App, Creative Pixel Studio, AI Chat đa phòng, xưởng ghép tranh 64-BIT, 36 stamps, 9 tranh 64-BIT và 16 VFX.",
    filterPlaceholder: "Lọc theo tên hoặc mô tả...",
    baseTag: "BASE UI",
    blockTag: "BLOCK",
  },
  detail: {
    interactiveStage: "Sân khấu xem trước tương tác",
    stageHint: "Cô lập bằng <NibbleProvider target=\"self\"> — thử từng thời đại độc lập với toàn trang.",
    installTitle: "Cài đặt",
    propsTitle: "Bảng Props",
    tokensTitle: "CSS Tokens liên quan",
    notFoundTitle: "Không tìm thấy component",
    notFoundDesc: "Component hoặc block bạn yêu cầu không có trong danh mục.",
    viewCatalog: "Xem danh sách Components",
  },
  icons: {
    badge: "SVG PIXEL 16×16 SẮC NÉT",
    title: "Thư viện Pixel Icons",
    subtitle:
      "113 icon SVG pixel 16×16 thủ công chia theo 9 danh mục, dùng currentColor và shapeRendering=\"crispEdges\". Không phụ thuộc thư viện icon ngoài.",
    searchPlaceholder: "Tìm theo tên hoặc tag...",
    sizeLabel: "Kích thước",
    clickHint: "Bấm vào bất kỳ icon nào để chép nhanh mã JSX.",
    copiedPrefix: "Đã chép",
    countLabel: "icon đang hiển thị",
    allCategories: "Tất cả",
    categories: {
      navigation: "Điều hướng",
      actions: "Thao tác",
      calendar: "Lịch & Thời gian",
      users: "Người dùng & Bảo mật",
      media: "Media & Liên lạc",
      files: "Tệp & Lập trình",
      data: "Dữ liệu & Luồng",
      commerce: "Thương mại & Thiết bị",
      status: "Trạng thái & RPG",
    },
  },
  studio: {
    badge: "TRÌNH TẠO THEME TRỰC TIẾP",
    title: "Theme Studio",
    subtitle:
      "Tinh chỉnh đơn vị lưới pixel, màu nhấn tùy chỉnh, lớp quét CRT và theme nền — sau đó chép đoạn CSS Override dùng ngay.",
    baseThemeLabel: "Theme nền (5 thời đại)",
    modeLabel: "Chế độ màu",
    accentLabel: "Màu nhấn (--nb-accent)",
    presetsLabel: "Bảng màu gợi ý",
    unitLabel: "Mật độ Micro-Pixel (--nb-unit)",
    crtLabel: "Lớp phủ quét CRT",
    applyToPage: "Áp dụng cho toàn trang",
    playgroundTitle: "Vùng xem trước trực tiếp",
    playgroundHint: "Mọi ghi đè được áp dụng trực tiếp cho toàn bộ component & block trong vùng này.",
    cssOutputTitle: "CSS Override",
    cssOutputDesc: "Dán đoạn CSS này vào stylesheet toàn cục sau khi import nibble-ui/styles.css.",
    copyCss: "Sao chép CSS",
    copiedCss: "Đã chép CSS!",
    sampleFormTitle: "Form & Điều khiển",
    sampleInputLabel: "Tên người chơi",
    sampleInputPlaceholder: "Nhập biệt danh...",
    sampleTextareaPlaceholder: "Viết tiểu sử bang hội...",
    sampleCheckbox: "Tự động lưu tiến độ",
    sampleSwitch: "Chế độ Hardcore",
    sampleDialogSpeaker: "THỢ RÈN",
    sampleDialogText: "Bảng màu tùy chỉnh đã được rèn xong! Sắc nét trên mọi màn hình pixel.",
    sampleWindowTitle: "PREVIEW_APP.EXE",
    sampleWindowBody: "PixelWindow phản ánh ngay đơn vị viền, bevel và màu nhấn bạn đang tùy chỉnh.",
    sampleTabUi: "Bộ UI",
    sampleTabStats: "Chỉ số",
  },
  world: {
    badge: "THẾ GIỚI PIXEL SỐNG · 8/16/32/64-BIT · 36 STAMPS · 25 FLORA",
    title: "Thế giới Pixel & Phòng thí nghiệm Tactile",
    subtitle:
      "Khám phá bối cảnh pixel sống động, tự tay trồng 25 loài cây & sinh vật trong terrarium, thử 4 mật độ micro-pixel (1px–4px) và trải nghiệm các widget đồ chơi cổ điển.",
    densityLabel: "Mật độ Micro-Pixel",
    worldTitle: "1. PixelWorld — Sân khấu Thế giới Sống",
    worldSubtitle: "Đổi nhanh 4 cảnh, 6 thời tiết, 4 buổi trong ngày và 6 nhân vật chạy nhảy nói chuyện song ngữ EN/VI.",
    terrariumTitle: "2. PixelTerrarium — Khu vườn Sinh vật",
    terrariumSubtitle: "Bấm bất kỳ đâu trên bãi cỏ để trồng cây, hoa, ong, bướm, đom đóm, vịt hoặc ếch — bật/tắt mưa và ngày/đêm.",
    floraGridTitle: "25 Sprites Thiên nhiên & Sinh vật",
    floraGridHint: "Lọc theo danh mục và bấm vào bất kỳ sprite nào để chép nhanh mã JSX.",
    tactileTitle: "3. Tactile Pixel Delight Lab",
    tactileSubtitle: "Thẻ cảm biến DotMatrix, bình rót nước dither, thư mục mở bung, bộ bài lật, trung tâm điều khiển và thời tiết.",
  },
  search: {
    title: "Tìm kiếm nhanh",
    description: "Nhảy thẳng tới component, block, icon, tài liệu hoặc đổi theme tức thì.",
    placeholder: "Gõ tên component, block, icon hoặc theme...",
    groupPages: "Trang",
    groupComponents: "Base Components",
    groupBlocks: "Signature Blocks",
    groupThemes: "Đổi Theme",
    groupIcons: "Pixel Icons (bấm để chép)",
    hintSelect: "để mở",
    hintClose: "để đóng",
    switchThemeAction: "Áp dụng",
    copyIconAction: "Chép JSX",
  },
  footer: {
    tagline: "Thư viện component pixel đa thời đại cho React 19 & Tailwind CSS v4.",
    resources: "Tài nguyên",
    registryJson: "Registry JSON",
    llmsTxt: "llms.txt (AI)",
    builtWith: "100% xây dựng bằng component & pixel icon của Nibble UI.",
  },
  notFound: {
    code: "ERR_404",
    title: "Không tìm thấy màn chơi",
    desc: "Khe băng này đang trống. Hãy quay lại màn hình chính hoặc khám phá tài liệu component.",
    goHome: "Về trang chủ",
    goDocs: "Mở tài liệu",
  },
};

const DICTIONARIES: Record<Locale, Messages> = { en: EN, vi: VI };

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Messages;
}

const I18nContext = React.createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
  t: EN,
});

function readInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "vi" || saved === "en") return saved;
  } catch {
    // Ignore storage errors
  }
  return "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<Locale>(readInitialLocale);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "en" ? "vi" : "en");
  }, [locale, setLocale]);

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const value = React.useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: DICTIONARIES[locale],
    }),
    [locale, setLocale, toggleLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return React.useContext(I18nContext);
}
