/**
 * @registry
 * name="template-rpg-portfolio"
 * type="block"
 * title="Pixel RPG Studio Portfolio Template"
 * description="Interactive multi-edition indie developer & cosmic pixel RPG portfolio template (Sakura Forge, Saturn Observatory, World Tree Cosmos, Sky Island Citadel, Lunar & Eclipse Sanctum) combining PixelLivingCard heroes, branching RpgDialog bios, StatBar skill trees, InventoryGrid loadouts, 64-BIT PixelPainting gallery, PixelCardDeck quests, and animated PixelScenicFooter."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons,pixel-living-card,rpg-dialog,stat-bar,inventory-grid,pixel-painting,pixel-folder-deck,pixel-scenic-footer"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useNibble, usePixelSound } from "../provider/NibbleProvider";
import {
  ActivityIcon,
  BoltIcon,
  BookmarkIcon,
  ClockIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  EyeIcon,
  FlameIcon,
  GlobeIcon,
  KeyIcon,
  LayersIcon,
  MapPinIcon,
  MoonIcon,
  MusicIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  SunIcon,
  SwordIcon,
  TrophyIcon,
  WarningIcon,
} from "../icons";
import { InventoryGrid, type InventoryItem } from "./inventory-grid";
import {
  PixelCardDeck,
  PixelFolder,
  type PixelCardDeckItem,
  type PixelFolderCardItem,
} from "./pixel-folder-deck";
import {
  PixelCelestialCard,
  PixelTreeCard,
  PixelWeatherWorld,
} from "./pixel-living-card";
import { PixelPainting, type PixelPaintingScene } from "./pixel-paintings";
import {
  PixelScenicFooter,
  type PixelScenicVariant,
} from "./pixel-scenic-footer";
import { RpgDialog, type RpgDialogChoice } from "./rpg-dialog";
import { StatBar } from "./stat-bar";

export type PortfolioDialogNodeId = "intro" | "skills" | "projects" | "contact";

export type RpgPortfolioEdition =
  | "sakura-forge"
  | "saturn-observatory"
  | "world-tree-cosmos"
  | "sky-island-citadel"
  | "lunar-sanctum";

export const RPG_PORTFOLIO_EDITIONS: readonly RpgPortfolioEdition[] = [
  "sakura-forge",
  "saturn-observatory",
  "world-tree-cosmos",
  "sky-island-citadel",
  "lunar-sanctum",
] as const;

export interface TemplateRpgPortfolioProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  edition?: RpgPortfolioEdition;
  defaultEdition?: RpgPortfolioEdition;
  onEditionChange?: (edition: RpgPortfolioEdition) => void;
  showEditionSwitcher?: boolean;
  locale?: "en" | "vi";
  dialogSpeed?: number;
  className?: string;
}

export type RpgPortfolioPresetProps = Omit<
  TemplateRpgPortfolioProps,
  "edition" | "defaultEdition"
>;

interface DialogNode {
  speaker: string;
  text: string;
  choices: RpgDialogChoice[];
}

interface StatSpec {
  label: string;
  value: number;
}

interface FolderSpec {
  title: string;
  subtitle: string;
  cards: PixelFolderCardItem[];
}

interface DeckCardCopy {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  tags: string[];
}

interface EditionLocaleCopy {
  switcherLabel: string;
  brand: string;
  levelBadge: string;
  nav: Array<{ id: string; label: string }>;
  eyebrow: string;
  headline: string;
  lead: string;
  stats: {
    hp: StatSpec;
    mp: StatSpec;
    xp: StatSpec;
  };
  stackEyebrow: string;
  stackTitle: string;
  stackGridTitle: string;
  guildCardTitle: string;
  guildStats: Array<{ label: string; value: string }>;
  guildNote: string;
  galleryEyebrow: string;
  galleryTitle: string;
  artCaption: string;
  deckHeading: string;
  deckCards: DeckCardCopy[];
  folders: FolderSpec[];
  footerTagline: string;
  footerCols: Array<{
    title: string;
    links: Array<{ label: string; href: string }>;
  }>;
  dialogNodes: Record<PortfolioDialogNodeId, DialogNode>;
  heroLocation: string;
}

interface EditionConfig {
  id: RpgPortfolioEdition;
  defaultPainting: PixelPaintingScene;
  footerVariant: PixelScenicVariant;
  heroKind: "tree" | "celestial" | "weather";
  heroHour: number;
  heroSeason?: "spring" | "summer" | "autumn" | "winter";
  heroWeather?: "sunny" | "cloudy" | "rain" | "snow" | "storm";
  copy: Record<"en" | "vi", EditionLocaleCopy>;
  buildEquipment: (locale: "en" | "vi") => InventoryItem[];
}

function renderEditionIcon(edition: RpgPortfolioEdition, size = 14) {
  switch (edition) {
    case "sakura-forge":
      return <SwordIcon size={size} aria-hidden="true" />;
    case "saturn-observatory":
      return <StarIcon size={size} aria-hidden="true" />;
    case "world-tree-cosmos":
      return <SparklesIcon size={size} aria-hidden="true" />;
    case "sky-island-citadel":
      return <CloudIcon size={size} aria-hidden="true" />;
    case "lunar-sanctum":
      return <MoonIcon size={size} aria-hidden="true" />;
  }
}

function buildSakuraEquipment(locale: "en" | "vi"): InventoryItem[] {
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

function buildSaturnEquipment(locale: "en" | "vi"): InventoryItem[] {
  const vi = locale === "vi";
  return [
    {
      id: "cassini-lens",
      name: vi ? "Thấu kính Cassini" : "Cassini Lens",
      rarity: "legendary",
      category: vi ? "Quang học" : "Optics",
      icon: <EyeIcon size={28} />,
      equipped: true,
      description: vi
        ? "Tách rõ khe Cassini giữa vành đai A và B trong từng pixel 64-BIT."
        : "Resolves the iconic Cassini division across tilted golden ring bands.",
      stats: [
        { label: "OPT", value: "+99" },
        { label: "ZOOM", value: "64×" },
      ],
    },
    {
      id: "saturn-ring-core",
      name: vi ? "Lõi Vành Đai Sao Thổ" : "Saturn Ring Core",
      rarity: "legendary",
      category: vi ? "Di vật" : "Relic",
      icon: <GlobeIcon size={28} />,
      equipped: true,
      description: vi
        ? "Kết tinh băng và bụi thiên hà phản chiếu ánh sáng cực quang hổ phách."
        : "Crystallized ice rings scattering warm ochre bands across space.",
      stats: [
        { label: "ORB", value: "29.4y" },
        { label: "GLOW", value: "S+" },
      ],
    },
    {
      id: "star-atlas",
      name: vi ? "Bản đồ Tinh tú" : "Star Atlas",
      rarity: "epic",
      category: vi ? "Dữ liệu" : "Archive",
      icon: <BookmarkIcon size={28} />,
      equipped: true,
      description: vi
        ? "Cuộn giấy ghi chép quỹ đạo vệ tinh Titan, Enceladus và các chòm sao."
        : "Illustrated orbital chart indexing Titan, Enceladus, and deep stars.",
      stats: [
        { label: "MAP", value: "360°" },
        { label: "LORE", value: "+92" },
      ],
    },
    {
      id: "gravity-compass",
      name: vi ? "La bàn Trọng lực" : "Gravity Compass",
      rarity: "epic",
      category: vi ? "Điều hướng" : "Nav",
      icon: <MapPinIcon size={28} />,
      equipped: true,
      description: vi
        ? "Định vị đường cong hấp dẫn để dựng ánh sáng mặt cầu ray-cast chuẩn xác."
        : "Locks gravitational vectors for smooth ray-cast planetary shading.",
      stats: [
        { label: "VEC", value: "3D" },
        { label: "ERR", value: "0.01" },
      ],
    },
    {
      id: "ion-thruster",
      name: vi ? "Động cơ Ion" : "Ion Thruster",
      rarity: "epic",
      category: vi ? "Đẩy" : "Propulsion",
      icon: <BoltIcon size={28} />,
      equipped: true,
      description: vi
        ? "Giữ vòng lặp khung hình 60fps êm ái xuyên suốt vành đai sao băng."
        : "Sustains silky 60fps orbital drift with minimal CPU burn.",
      stats: [
        { label: "FPS", value: 60 },
        { label: "FUEL", value: "INF" },
      ],
    },
    {
      id: "telemetry-scroll",
      name: vi ? "Cuộn Viễn trắc" : "Telemetry Scroll",
      rarity: "rare",
      category: vi ? "Tín hiệu" : "Signal",
      icon: <ActivityIcon size={28} />,
      description: vi
        ? "Giải mã nhiễu sóng cực sâu từ trạm thiên văn thành dải màu Bayer 4×4."
        : "Decodes deep-space radio pulses into crisp Bayer 4×4 gradients.",
      stats: [
        { label: "SNR", value: "+42dB" },
        { label: "HZ", value: "432" },
      ],
    },
    {
      id: "pulsar-clock",
      name: vi ? "Đồng hồ Pulsar" : "Pulsar Clock",
      rarity: "rare",
      category: vi ? "Thời gian" : "Chrono",
      icon: <ClockIcon size={28} />,
      description: vi
        ? "Bộ đếm nhịp sao neutron đồng bộ hoàn hảo giữa bóng hành tinh và mặt trăng."
        : "Neutron-star oscillator keeping twin moons and shadows in exact sync.",
      stats: [
        { label: "SYNC", value: "±1ms" },
        { label: "DAY", value: "10.7h" },
      ],
    },
    {
      id: "solar-sail",
      name: vi ? "Cánh buồm Quang năng" : "Solar Sail",
      rarity: "common",
      category: vi ? "Năng lượng" : "Energy",
      icon: <SunIcon size={28} />,
      description: vi
        ? "Đón gió Mặt Trời ở rìa hệ hành tinh để nạp sáng cho đài thiên văn."
        : "Catches faint outer-system sunlight to brighten observatory domes.",
      stats: [
        { label: "LUX", value: "+48" },
        { label: "MASS", value: "LOW" },
      ],
    },
  ];
}

function buildWorldTreeEquipment(locale: "en" | "vi"): InventoryItem[] {
  const vi = locale === "vi";
  return [
    {
      id: "star-embracing-root",
      name: vi ? "Rễ Ôm Ngôi Sao" : "Star-Embracing Root",
      rarity: "legendary",
      category: vi ? "Cổ thụ" : "Roots",
      icon: <SparklesIcon size={28} />,
      equipped: true,
      description: vi
        ? "Bộ rễ thần thoại uốn quanh ngôi sao sống, dẫn mạch sáng nuôi cả tán trời."
        : "Mythic root network cradling a living star and feeding the canopy.",
      stats: [
        { label: "LIFE", value: "+99" },
        { label: "STAR", value: "1 CORE" },
      ],
    },
    {
      id: "living-planet-seed",
      name: vi ? "Hạt mầm Hành tinh" : "Living Planet Seed",
      rarity: "legendary",
      category: vi ? "Di vật" : "Relic",
      icon: <GlobeIcon size={28} />,
      equipped: true,
      description: vi
        ? "Chứa mầm sinh thái vũ trụ, nảy nở thành các thế giới pixel độc lập."
        : "Dormant biosphere seed waiting to sprout new self-contained worlds.",
      stats: [
        { label: "SEED", value: "S+" },
        { label: "ERA", value: "∞" },
      ],
    },
    {
      id: "emerald-dew",
      name: vi ? "Sương Ngọc Lục Bảo" : "Emerald Dew",
      rarity: "epic",
      category: vi ? "Tán lá" : "Canopy",
      icon: <FlameIcon size={28} />,
      equipped: true,
      description: vi
        ? "Giọt sương bình minh đọng trên lá non, làm dịu bảng màu xanh lam–ngọc."
        : "Dawn droplets infusing emerald canopies with crisp morning sheen.",
      stats: [
        { label: "HEAL", value: "+94" },
        { label: "TINT", value: "JADE" },
      ],
    },
    {
      id: "astral-bark",
      name: vi ? "Vỏ cây Tinh hà" : "Astral Bark",
      rarity: "epic",
      category: vi ? "Giáp" : "Armor",
      icon: <ShieldIcon size={28} />,
      equipped: true,
      description: vi
        ? "Lớp vỏ cổ thụ khắc vân sáng, bảo vệ hệ thống token bền vững qua 5 theme."
        : "Rune-etched timber shielding design tokens across five pixel eras.",
      stats: [
        { label: "DEF", value: "+96" },
        { label: "AGE", value: "9000y" },
      ],
    },
    {
      id: "firefly-lantern",
      name: vi ? "Đèn Đom Đóm" : "Firefly Lantern",
      rarity: "epic",
      category: vi ? "Ánh sáng" : "Light",
      icon: <SunIcon size={28} />,
      equipped: true,
      description: vi
        ? "Thắp sáng khoảng trống giữa những nhánh cây cổ đại và ngân hà sâu thẳm."
        : "Keeps warm amber embers drifting between ancient boughs and nebulae.",
      stats: [
        { label: "LUX", value: "+88" },
        { label: "SFX", value: "CHIME" },
      ],
    },
    {
      id: "world-map",
      name: vi ? "Bản đồ Cửu Giới" : "World Map",
      rarity: "rare",
      category: vi ? "Tri thức" : "Lore",
      icon: <MapPinIcon size={28} />,
      description: vi
        ? "Kết nối chín cõi sáng tạo từ rễ sao dưới sâu đến đỉnh tán rực nắng."
        : "Links nine creative realms from star-roots to sunlit upper branches.",
      stats: [
        { label: "REALM", value: "9" },
        { label: "NAV", value: "FAST" },
      ],
    },
    {
      id: "sun-blossom",
      name: vi ? "Hoa Mặt Trời" : "Sun Blossom",
      rarity: "rare",
      category: vi ? "Thực vật" : "Flora",
      icon: <StarIcon size={28} />,
      description: vi
        ? "Nở rộ đúng khoảnh khắc 6.5h bình minh khi vạt sáng đầu tiên xuyên tán lá."
        : "Blooms precisely at 06:30 dawn as golden rays pierce the foliage.",
      stats: [
        { label: "DAWN", value: "06:30" },
        { label: "AURA", value: "WARM" },
      ],
    },
    {
      id: "bifrost-key",
      name: vi ? "Chìa khóa Cầu Vồng" : "Bifrost Key",
      rarity: "common",
      category: vi ? "Cổng" : "Portal",
      icon: <KeyIcon size={28} />,
      description: vi
        ? "Mở lối chuyển mượt giữa các phiên bản thế giới trong một lần chạm."
        : "Unlocks instant traversal across every portfolio realm edition.",
      stats: [
        { label: "JUMP", value: "0ms" },
        { label: "PASS", value: "ALL" },
      ],
    },
  ];
}

function buildSkyIslandEquipment(locale: "en" | "vi"): InventoryItem[] {
  const vi = locale === "vi";
  return [
    {
      id: "levitation-crystal",
      name: vi ? "Pha lê Phù không" : "Levitation Crystal",
      rarity: "legendary",
      category: vi ? "Lõi bay" : "Lift Core",
      icon: <SparklesIcon size={28} />,
      equipped: true,
      description: vi
        ? "Giữ cả quần đảo đá cổ lơ lửng tĩnh tại giữa biển mây buổi sáng."
        : "Suspends terraced stone sanctuaries serenely above drifting clouds.",
      stats: [
        { label: "LIFT", value: "+98" },
        { label: "ALT", value: "4200m" },
      ],
    },
    {
      id: "cloud-anchor",
      name: vi ? "Mỏ neo Mây" : "Cloud Anchor",
      rarity: "legendary",
      category: vi ? "Neo giữ" : "Anchor",
      icon: <CloudIcon size={28} />,
      equipped: true,
      description: vi
        ? "Cố định khung bố cục responsive không trôi lệch ngay cả trên màn 390px."
        : "Stabilizes responsive layouts calmly across desktop and 390px sky ports.",
      stats: [
        { label: "STB", value: "S+" },
        { label: "DRIFT", value: "0px" },
      ],
    },
    {
      id: "sky-compass",
      name: vi ? "La bàn Bầu trời" : "Sky Compass",
      rarity: "epic",
      category: vi ? "Điều hướng" : "Nav",
      icon: <MapPinIcon size={28} />,
      equipped: true,
      description: vi
        ? "Chỉ hướng luồng gió và sương sớm 9.5h để dẫn đường cho thủy thủ mây."
        : "Tracks 09:30 morning haze currents across floating archipelagos.",
      stats: [
        { label: "WIND", value: "NE 12" },
        { label: "HAZE", value: "LIGHT" },
      ],
    },
    {
      id: "waterfall-vial",
      name: vi ? "Bình nước Thác đôi" : "Waterfall Vial",
      rarity: "epic",
      category: vi ? "Thủy lực" : "Flow",
      icon: <ActivityIcon size={28} />,
      equipped: true,
      description: vi
        ? "Dòng thác đôi rơi vô tận vào tầng mây trắng, nuôi giữ hiệu ứng chuyển động."
        : "Bottled twin-cascade mist powering continuous vertical waterfall loops.",
      stats: [
        { label: "FLOW", value: "+93" },
        { label: "LOOP", value: "60fps" },
      ],
    },
    {
      id: "ancient-dome-key",
      name: vi ? "Chìa vòm Đền cổ" : "Ancient Dome Key",
      rarity: "epic",
      category: vi ? "Kiến trúc" : "Citadel",
      icon: <KeyIcon size={28} />,
      equipped: true,
      description: vi
        ? "Mở kho lưu trữ bản thiết kế mái vòm đá trắng và cột trụ thiên thanh."
        : "Opens the ivory-domed sanctuary vault containing archival schematics.",
      stats: [
        { label: "LOCK", value: "OPEN" },
        { label: "TIER", value: "CITADEL" },
      ],
    },
    {
      id: "wind-glider",
      name: vi ? "Cánh lượn Gió" : "Wind Glider",
      rarity: "rare",
      category: vi ? "Cơ động" : "Transit",
      icon: <BoltIcon size={28} />,
      description: vi
        ? "Lướt nhanh giữa các đảo khối UI và thư mục dự án không độ trễ."
        : "Skims between floating UI islands and archive folders effortlessly.",
      stats: [
        { label: "SPD", value: "+91" },
        { label: "WEIGHT", value: "AIR" },
      ],
    },
    {
      id: "sunstone-tablet",
      name: vi ? "Bia Đá Nắng" : "Sunstone Tablet",
      rarity: "rare",
      category: vi ? "Tri thức" : "Archive",
      icon: <SunIcon size={28} />,
      description: vi
        ? "Ghi lại quy chuẩn độ tương phản Sáng/Tối rõ nét dưới bầu trời rực sáng."
        : "Carved luminance guide guaranteeing crisp daytime contrast ratios.",
      stats: [
        { label: "CONT", value: "AA+" },
        { label: "MODE", value: "LIGHT" },
      ],
    },
    {
      id: "bird-whistle",
      name: vi ? "Sáo gọi Chim trời" : "Bird Whistle",
      rarity: "common",
      category: vi ? "Âm thanh" : "Audio",
      icon: <MusicIcon size={28} />,
      description: vi
        ? "Tạo tiếng gió và hợp âm 8-bit trong trẻo khi lữ khách chạm nút chuyển cảnh."
        : "Calls airy chiptune harmonics whenever travelers switch realms.",
      stats: [
        { label: "TONE", value: "FLUTE" },
        { label: "SIZE", value: "0KB" },
      ],
    },
  ];
}

function buildLunarEquipment(locale: "en" | "vi"): InventoryItem[] {
  const vi = locale === "vi";
  return [
    {
      id: "lunar-astrolabe",
      name: vi ? "Thước đo Mặt Trăng" : "Lunar Astrolabe",
      rarity: "legendary",
      category: vi ? "Thiên văn" : "Astral",
      icon: <MoonIcon size={28} />,
      equipped: true,
      description: vi
        ? "Tính chuẩn từng pha trăng khuyết–tròn trên mặt cầu 3D xoay liên tục."
        : "Charts exact crescent-to-full shading across a rotating 3D sphere.",
      stats: [
        { label: "PHASE", value: "29.5d" },
        { label: "ACC", value: "S+" },
      ],
    },
    {
      id: "diamond-ring-prism",
      name: vi ? "Lăng kính Nhẫn Kim Cương" : "Diamond Ring Prism",
      rarity: "legendary",
      category: vi ? "Nhật thực" : "Eclipse",
      icon: <SparklesIcon size={28} />,
      equipped: true,
      description: vi
        ? "Tái hiện tia bùng sáng kim cương và nhật hoa bạc khi mặt trời bị che khuất."
        : "Refracts the diamond-ring flare and coronal halo during totality.",
      stats: [
        { label: "FLARE", value: "+99" },
        { label: "RING", value: "TOTAL" },
      ],
    },
    {
      id: "earthshine-cloak",
      name: vi ? "Áo choàng Ánh Trái Đất" : "Earthshine Cloak",
      rarity: "epic",
      category: vi ? "Giáp" : "Armor",
      icon: <ShieldIcon size={28} />,
      equipped: true,
      description: vi
        ? "Phản xạ sắc xanh bạc dịu nhẹ lên phần tối của đĩa trăng lúc nửa đêm."
        : "Casts subtle blue-silver bounce light onto shadowed lunar craters.",
      stats: [
        { label: "DEF", value: "+92" },
        { label: "TINT", value: "SILVER" },
      ],
    },
    {
      id: "tide-grimoire",
      name: vi ? "Cổ thư Thủy triều" : "Tide Grimoire",
      rarity: "epic",
      category: vi ? "Phép thuật" : "Tome",
      icon: <BookmarkIcon size={28} />,
      equipped: true,
      description: vi
        ? "Lưu giữ công thức sóng, nhịp chảy và đổ bóng chuyển sắc 4×4."
        : "Holds harmonic wave equations driving fluid midnight transitions.",
      stats: [
        { label: "MANA", value: "+96" },
        { label: "WAVE", value: "4×4" },
      ],
    },
    {
      id: "eclipse-crown",
      name: vi ? "Vương miện Nhật thực" : "Eclipse Crown",
      rarity: "epic",
      category: vi ? "Di vật" : "Relic",
      icon: <WarningIcon size={28} />,
      equipped: true,
      description: vi
        ? "Vòng hào quang rực lửa ôm lấy đỉnh tháp rune trong khoảnh khắc bóng tối cực đại."
        : "Coronal circlet crowning the rune spire at peak solar alignment.",
      stats: [
        { label: "CRIT", value: "+35%" },
        { label: "AURA", value: "DARK" },
      ],
    },
    {
      id: "crater-map",
      name: vi ? "Bản đồ Hố trăng" : "Crater Map",
      rarity: "rare",
      category: vi ? "Bề mặt" : "Surface",
      icon: <MapPinIcon size={28} />,
      description: vi
        ? "Phác họa biển bazan và các hố thiên thạch bằng nhiễu thủ tục Bayer."
        : "Charts lunar maria and impact rims sculpted via procedural noise.",
      stats: [
        { label: "CRAT", value: "64+" },
        { label: "RES", value: "64BIT" },
      ],
    },
    {
      id: "starlight-ink",
      name: vi ? "Mực Ánh Sao" : "Starlight Ink",
      rarity: "rare",
      category: vi ? "Chữ viết" : "Script",
      icon: <FlameIcon size={28} />,
      description: vi
        ? "Giữ nét chữ pixel tiếng Việt và tiếng Anh sắc lẹm trên nền đêm sâu."
        : "Renders crisp EN/VI typography glowing softly against obsidian night.",
      stats: [
        { label: "FONT", value: "CRISP" },
        { label: "LANG", value: "EN/VI" },
      ],
    },
    {
      id: "obsidian-pendulum",
      name: vi ? "Con lắc Hắc diện thạch" : "Obsidian Pendulum",
      rarity: "common",
      category: vi ? "Thời gian" : "Chrono",
      icon: <ClockIcon size={28} />,
      description: vi
        ? "Gõ nhịp 23.0h êm đềm cho những nghi thức thiên văn giữa đêm sao."
        : "Measures calm 23:00 sidereal beats inside the eclipse sanctum.",
      stats: [
        { label: "BEAT", value: "23:00" },
        { label: "CALM", value: "+85" },
      ],
    },
  ];
}

const EDITION_CONFIGS: Record<RpgPortfolioEdition, EditionConfig> = {
  "sakura-forge": {
    id: "sakura-forge",
    defaultPainting: "solar-cosmos",
    footerVariant: "sakura-pagoda",
    heroKind: "tree",
    heroHour: 17.2,
    heroSeason: "spring",
    buildEquipment: buildSakuraEquipment,
    copy: {
      en: {
        switcherLabel: "Sakura Forge",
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
          hp: { label: "FRONTEND HP", value: 98 },
          mp: { label: "PIXEL ART MP", value: 92 },
          xp: { label: "OPEN SOURCE XP", value: 87 },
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
        artCaption: "Interactive Bayer 4×4 Museum Plate · 64-BIT",
        deckHeading: "Shipped Quest Log",
        deckCards: [
          {
            id: "nibble-ui",
            title: "Nibble UI v1.0",
            subtitle: "5-Era Pixel Design System",
            badge: "LEGENDARY",
            description:
              "One unified component API morphing across 8-BIT, GameBoy, RPG, Win98 & Neo in Light and Dark modes.",
            tags: ["React 19", "80+ Registry"],
          },
          {
            id: "os-desktop",
            title: "Retro OS Desktop",
            subtitle: "64-BIT Living Wallpaper OS",
            badge: "EPIC",
            description:
              "Interactive desktop environment with 24h animated wallpaper, shell terminal, chiptune player & ArcadeDock.",
            tags: ["640×360", "4 Apps"],
          },
          {
            id: "scenic-engine",
            title: "Scenic Footer Engine",
            subtitle: "Animated Bayer 4×4 Footers",
            badge: "RARE",
            description:
              "Three handcrafted landscapes: meadow clouds, drifting sakura pagoda, and starry ancient night temple.",
            tags: ["Canvas 2D", "EN / VI"],
          },
          {
            id: "stamp-studio",
            title: "Pixel Stamp Studio",
            subtitle: "36 Stamps & PNG Exporter",
            badge: "RARE",
            description:
              "Drag-and-drop scene composer packing 36 themed pixel stamps, live weather, and one-click JSX export.",
            tags: ["Drag & Drop", "PNG / JSX"],
          },
        ],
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
        },
        heroLocation: "Sakura Shrine",
      },
      vi: {
        switcherLabel: "Xưởng Anh Đào",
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
          hp: { label: "FRONTEND HP", value: 98 },
          mp: { label: "PIXEL ART MP", value: 92 },
          xp: { label: "OPEN SOURCE XP", value: 87 },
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
        artCaption: "Bản in Bảo tàng Bayer 4×4 Tương tác · 64-BIT",
        deckHeading: "Hồ Sơ Dự Án",
        deckCards: [
          {
            id: "nibble-ui",
            title: "Nibble UI v1.0",
            subtitle: "Hệ thống UI 5 Thời đại",
            badge: "LEGENDARY",
            description:
              "Một API component duy nhất chuyển mượt qua 8-BIT, GameBoy, RPG, Win98 & Neo cùng chế độ Sáng/Tối.",
            tags: ["React 19", "80+ Registry"],
          },
          {
            id: "os-desktop",
            title: "Retro OS Desktop",
            subtitle: "Cửa sổ đa nhiệm 64-BIT",
            badge: "EPIC",
            description:
              "Môi trường desktop hoàn chỉnh với hình nền động 24 giờ, Terminal gõ lệnh thật, Player và ArcadeDock.",
            tags: ["640×360", "4 Apps"],
          },
          {
            id: "scenic-engine",
            title: "Scenic Footer Engine",
            subtitle: "Chân trang hoạt họa 60fps",
            badge: "RARE",
            description:
              "Ba cảnh nền thủ công: cánh đồng mây trôi, chùa anh đào rơi và cổ tự đêm đầy sao.",
            tags: ["Canvas 2D", "EN / VI"],
          },
          {
            id: "stamp-studio",
            title: "Pixel Stamp Studio",
            subtitle: "36 Con dấu & Xuất PNG",
            badge: "RARE",
            description:
              "Xưởng ghép cảnh sống kéo thả với 36 pixel stamp đa chủ đề, thời tiết động và xuất JSX một chạm.",
            tags: ["Drag & Drop", "PNG / JSX"],
          },
        ],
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
        },
        heroLocation: "Cây Anh Đào Cổ",
      },
    },
  },

  "saturn-observatory": {
    id: "saturn-observatory",
    defaultPainting: "saturn-rings",
    footerVariant: "night-cottage",
    heroKind: "celestial",
    heroHour: 22.5,
    buildEquipment: buildSaturnEquipment,
    copy: {
      en: {
        switcherLabel: "Saturn Observatory",
        brand: "CASSINI DOME",
        levelBadge: "ORBIT VI",
        nav: [
          { id: "hero", label: "Dome" },
          { id: "stack", label: "Optics" },
          { id: "gallery", label: "Atlas" },
          { id: "projects", label: "Logs" },
        ],
        eyebrow: "DEEP SPACE EXPEDITION · 64-BIT",
        headline: "LV.99 ASTRO CARTOGRAPHER",
        lead: "Charting tilted gas-giant ring bands, Cassini gaps, and twin orbiting moons through real-time ray-cast math and luminous Bayer 4×4 optics.",
        stats: {
          hp: { label: "ORBITAL MATH", value: 97 },
          mp: { label: "RING OPTICS", value: 95 },
          xp: { label: "DEEP SPACE", value: 91 },
        },
        stackEyebrow: "OBSERVATORY INSTRUMENTS",
        stackTitle: "Optics & Ring Instruments",
        stackGridTitle: "ASTRO INVENTORY",
        guildCardTitle: "TELEMETRY LOG",
        guildStats: [
          { label: "Rings", value: "A / B / Cassini" },
          { label: "Moons", value: "2 Orbiting" },
          { label: "Shader", value: "Ray-Cast 2D" },
          { label: "Exposure", value: "22.5h Aurora" },
        ],
        guildNote:
          "Every planetary band and ring shadow is computed live on Canvas 2D with zero static textures or external WebGL overhead.",
        galleryEyebrow: "CELESTIAL PLATE NO. 03",
        galleryTitle: "Saturn & Ring Archive",
        artCaption: "Saturn & Rings · Cassini Gap 64-BIT Study",
        deckHeading: "Observatory Expedition Logs",
        deckCards: [
          {
            id: "cassini-pass",
            title: "Cassini Gap Survey",
            subtitle: "Ring Plane Inclination 26.7°",
            badge: "LEGENDARY",
            description:
              "Analytical ellipse intersection separates sunlit upper arcs from ring shadows cast softly over golden cloud bands.",
            tags: ["Ray-Cast", "64-BIT"],
          },
          {
            id: "aurora-watch",
            title: "Polar Aurora Watch",
            subtitle: "22.5h Night Sky Calibration",
            badge: "EPIC",
            description:
              "Pairs the Celestial Sky living card at late twilight with a starry ancient temple footer for quiet depth.",
            tags: ["22.5h", "Aurora"],
          },
          {
            id: "moon-ephemeris",
            title: "Twin Moon Ephemeris",
            subtitle: "Titan & Enceladus Drift",
            badge: "RARE",
            description:
              "Synchronizes foreground and background moon depth sorting with smooth orbital occlusion behind the rings.",
            tags: ["Z-Sort", "60fps"],
          },
          {
            id: "nebula-dither",
            title: "Amber Dust Dithering",
            subtitle: "Bayer 4×4 Band Control",
            badge: "RARE",
            description:
              "Replaces harsh color banding with warm atmospheric dither across cream, ochre, and deep indigo space.",
            tags: ["Bayer 4×4", "Zero Img"],
          },
        ],
        folders: [
          {
            title: "Ring Charts",
            subtitle: "Cassini · A/B/C rings",
            cards: [
              { id: "sr1", title: "rings.eq", subtitle: "Tilt math" },
              { id: "sr2", title: "cassini.gap", subtitle: "Shadow pass" },
              { id: "sr3", title: "bands.pal", subtitle: "Ochre ramp" },
            ],
          },
          {
            title: "Star Logs",
            subtitle: "22.5h · Deep field",
            cards: [
              { id: "st1", title: "titan.orb", subtitle: "Front arc" },
              { id: "st2", title: "icy.moon", subtitle: "Far arc" },
              { id: "st3", title: "aurora.px", subtitle: "Live card" },
            ],
          },
        ],
        footerTagline:
          "Quiet pixel astronomy under starry night skies and tilted amber rings.",
        footerCols: [
          {
            title: "Observatory",
            links: [
              { label: "Dome", href: "#portfolio-hero" },
              { label: "Instruments", href: "#portfolio-stack" },
              { label: "Star Atlas", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Plates",
            links: [
              { label: "Saturn & Rings", href: "#portfolio-gallery" },
              { label: "Lunar Phase", href: "#portfolio-gallery" },
              { label: "Eclipse Spire", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "ASTRO CARTOGRAPHER",
            text: "Welcome to Cassini Dome. The rings of Saturn are clear tonight at 22.5h. Which orbital ledger shall we open?",
            choices: [
              { id: "skills", label: "Inspect Ring Optics" },
              { id: "projects", label: "Browse Expedition Logs" },
              { id: "contact", label: "Transmit Signal" },
            ],
          },
          skills: {
            speaker: "OPTICS BENCH",
            text: "Ray-cast gas giant shading, exact Cassini gap masking, dual-moon depth sorting, and Bayer 4×4 nebula gradients.",
            choices: [
              { id: "projects", label: "Open Star Logs" },
              { id: "contact", label: "Schedule Observation" },
              { id: "intro", label: "Return to Dome" },
            ],
          },
          projects: {
            speaker: "STAR ARCHIVE",
            text: "Current highlights: Saturn & Rings 64-BIT museum plate, polar aurora lighting card, and ancient night-temple backdrop.",
            choices: [
              { id: "skills", label: "Check Ring Optics" },
              { id: "contact", label: "Send Coordinates" },
              { id: "intro", label: "Return to Dome" },
            ],
          },
          contact: {
            speaker: "RADIO DISH",
            text: "Deep-space beacon listening on hello@nibble-studio.dev. Drop your mission coordinates for custom pixel worlds.",
            choices: [
              { id: "skills", label: "Inspect Ring Optics" },
              { id: "projects", label: "Browse Expedition Logs" },
              { id: "intro", label: "Return to Dome" },
            ],
          },
        },
        heroLocation: "Cassini Ring Ridge",
      },
      vi: {
        switcherLabel: "Đài Sao Thổ",
        brand: "ĐÀI CASSINI",
        levelBadge: "QUỸ ĐẠO VI",
        nav: [
          { id: "hero", label: "Vòm đài" },
          { id: "stack", label: "Quang học" },
          { id: "gallery", label: "Tinh đồ" },
          { id: "projects", label: "Hành trình" },
        ],
        eyebrow: "VIỄN CHINH KHÔNG GIAN SÂU · 64-BIT",
        headline: "LV.99 NHÀ THIÊN VĂN PIXEL",
        lead: "Vẽ bản đồ vành đai Sao Thổ nghiêng, khe Cassini và hai vệ tinh quay quanh bằng toán học ray-cast thời gian thực cùng ánh sáng Bayer 4×4.",
        stats: {
          hp: { label: "ORBITAL MATH", value: 97 },
          mp: { label: "RING OPTICS", value: 95 },
          xp: { label: "DEEP SPACE", value: 91 },
        },
        stackEyebrow: "THIẾT BỊ THIÊN VĂN",
        stackTitle: "Thấu Kính & Dụng Cụ Vành Đai",
        stackGridTitle: "HÀNH TRANG THIÊN VĂN",
        guildCardTitle: "NHẬT KÝ VIỄN TRẮC",
        guildStats: [
          { label: "Vành đai", value: "A / B / Cassini" },
          { label: "Vệ tinh", value: "2 Quay quanh" },
          { label: "Thuật toán", value: "Ray-Cast 2D" },
          { label: "Phơi sáng", value: "22.5h Cực quang" },
        ],
        guildNote:
          "Mọi dải mây khí và bóng vành đai đều được tính trực tiếp trên Canvas 2D, không dùng ảnh tĩnh hay WebGL nặng.",
        galleryEyebrow: "BẢN IN THIÊN VĂN SỐ 03",
        galleryTitle: "Lưu Trữ Sao Thổ & Vành Đai",
        artCaption: "Sao Thổ & Vành Đai · Nghiên cứu khe Cassini 64-BIT",
        deckHeading: "Nhật Ký Viễn Chinh",
        deckCards: [
          {
            id: "cassini-pass",
            title: "Khảo sát Khe Cassini",
            subtitle: "Độ nghiêng vành đai 26.7°",
            badge: "LEGENDARY",
            description:
              "Phép cắt ellipse giải tích tách bạch cung sáng phía trước với bóng vành đai đổ êm lên dải khí vàng.",
            tags: ["Ray-Cast", "64-BIT"],
          },
          {
            id: "aurora-watch",
            title: "Quan trắc Cực quang",
            subtitle: "Hiệu chuẩn bầu trời 22.5h",
            badge: "EPIC",
            description:
              "Ghép thẻ Celestial Sky lúc đêm sâu cùng cổ tự đầy sao để tạo chiều sâu tĩnh lặng.",
            tags: ["22.5h", "Cực quang"],
          },
          {
            id: "moon-ephemeris",
            title: "Quỹ đạo Hai Vệ tinh",
            subtitle: "Titan & Enceladus luân chuyển",
            badge: "RARE",
            description:
              "Đồng bộ thứ tự chiều sâu trước–sau để hai mặt trăng khuất dần sau vành đai thật mượt mà.",
            tags: ["Z-Sort", "60fps"],
          },
          {
            id: "nebula-dither",
            title: "Đổ hạt Bụi Hổ phách",
            subtitle: "Kiểm soát dải Bayer 4×4",
            badge: "RARE",
            description:
              "Thay vệt màu gãy bằng lớp dither mượt từ kem ấm, hổ phách tới nền trời chàm sâu.",
            tags: ["Bayer 4×4", "0 Ảnh"],
          },
        ],
        folders: [
          {
            title: "Sơ đồ Vành đai",
            subtitle: "Cassini · A/B/C",
            cards: [
              { id: "sr1", title: "rings.eq", subtitle: "Góc nghiêng" },
              { id: "sr2", title: "cassini.gap", subtitle: "Bóng đổ" },
              { id: "sr3", title: "bands.pal", subtitle: "Sắc hổ phách" },
            ],
          },
          {
            title: "Nhật ký Sao",
            subtitle: "22.5h · Không gian sâu",
            cards: [
              { id: "st1", title: "titan.orb", subtitle: "Cung trước" },
              { id: "st2", title: "icy.moon", subtitle: "Cung sau" },
              { id: "st3", title: "aurora.px", subtitle: "Thẻ sống" },
            ],
          },
        ],
        footerTagline:
          "Nghệ thuật thiên văn pixel tĩnh lặng dưới đêm đầy sao và vành đai hổ phách.",
        footerCols: [
          {
            title: "Đài quan trắc",
            links: [
              { label: "Vòm đài", href: "#portfolio-hero" },
              { label: "Thiết bị", href: "#portfolio-stack" },
              { label: "Tinh đồ", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Bản in",
            links: [
              { label: "Sao Thổ & Vành đai", href: "#portfolio-gallery" },
              { label: "Mặt Trăng chuyển pha", href: "#portfolio-gallery" },
              { label: "Tháp Nhật thực", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "NHÀ THIÊN VĂN",
            text: "Chào mừng đến Đài Cassini. Đêm nay 22.5h vành đai Sao Thổ hiện rõ tuyệt đẹp. Bạn muốn mở cuốn tinh đồ nào trước?",
            choices: [
              { id: "skills", label: "Xem kỹ thuật quang học" },
              { id: "projects", label: "Xem nhật ký viễn chinh" },
              { id: "contact", label: "Gửi tín hiệu liên lạc" },
            ],
          },
          skills: {
            speaker: "BÀN QUANG HỌC",
            text: "Đổ bóng hành tinh khí bằng ray-cast, tách khe Cassini chính xác, xếp lớp 2 vệ tinh và dải tinh vân Bayer 4×4.",
            choices: [
              { id: "projects", label: "Mở nhật ký sao" },
              { id: "contact", label: "Đặt lịch quan trắc" },
              { id: "intro", label: "Quay lại vòm đài" },
            ],
          },
          projects: {
            speaker: "KHO TINH TÚ",
            text: "Tác phẩm nổi bật: bức tranh Sao Thổ 64-BIT, thẻ bầu trời cực quang 22.5h và chân trang cổ tự đêm sao.",
            choices: [
              { id: "skills", label: "Xem quang học" },
              { id: "contact", label: "Gửi tọa độ hợp tác" },
              { id: "intro", label: "Quay lại vòm đài" },
            ],
          },
          contact: {
            speaker: "TRẠM PHÁT SÓNG",
            text: "Ăng-ten đang lắng nghe tại hello@nibble-studio.dev. Hãy gửi tọa độ dự án thế giới pixel của bạn nhé.",
            choices: [
              { id: "skills", label: "Xem kỹ thuật quang học" },
              { id: "projects", label: "Xem nhật ký viễn chinh" },
              { id: "intro", label: "Quay lại vòm đài" },
            ],
          },
        },
        heroLocation: "Đỉnh Vành Đai Cassini",
      },
    },
  },

  "world-tree-cosmos": {
    id: "world-tree-cosmos",
    defaultPainting: "world-tree-star",
    footerVariant: "sakura-pagoda",
    heroKind: "tree",
    heroHour: 6.5,
    heroSeason: "spring",
    buildEquipment: buildWorldTreeEquipment,
    copy: {
      en: {
        switcherLabel: "World Tree",
        brand: "YGGDRASIL GROVE",
        levelBadge: "ERA IX",
        nav: [
          { id: "hero", label: "Grove" },
          { id: "stack", label: "Roots" },
          { id: "gallery", label: "Canopy" },
          { id: "projects", label: "Realms" },
        ],
        eyebrow: "MYTHIC COSMOS · 06:30 DAWN",
        headline: "LV.99 WORLD TREE KEEPER",
        lead: "Guardian of the celestial Yggdrasil whose luminous roots cradle a living star while emerald canopies shelter blossoming pixel realms.",
        stats: {
          hp: { label: "STAR ROOTS", value: 99 },
          mp: { label: "CANOPY LIFE", value: 94 },
          xp: { label: "COSMIC LORE", value: 90 },
        },
        stackEyebrow: "SACRED RELICS",
        stackTitle: "Star Roots & Grove Relics",
        stackGridTitle: "KEEPER INVENTORY",
        guildCardTitle: "GROVE CHRONICLE",
        guildStats: [
          { label: "Core", value: "Living Star" },
          { label: "Canopy", value: "Emerald Glow" },
          { label: "Dawn", value: "06:30 Spring" },
          { label: "Realms", value: "9 Linked" },
        ],
        guildNote:
          "Twining roots, radiant bark runes, and floating fireflies animate smoothly inside a crisp 64-BIT archival frame.",
        galleryEyebrow: "MYTHIC PLATE NO. 04",
        galleryTitle: "World Tree & Star Archive",
        artCaption: "Yggdrasil · Roots Cradling a Living Star (64-BIT)",
        deckHeading: "Nine Realms Chronicle",
        deckCards: [
          {
            id: "star-cradle",
            title: "Star-Cradle Roots",
            subtitle: "Bioluminescent Root Lattice",
            badge: "LEGENDARY",
            description:
              "Organic curved root tendrils wrap around a pulsing golden starcore, radiating warm rim light into the cosmic soil.",
            tags: ["64-BIT", "Star Core"],
          },
          {
            id: "dawn-canopy",
            title: "06:30 Dawn Canopy",
            subtitle: "Spring Blossom Atmosphere",
            badge: "EPIC",
            description:
              "Matches the Sacred Tree living card at gentle sunrise with drifting sakura petals across the footer sanctuary.",
            tags: ["06:30h", "Spring"],
          },
          {
            id: "firefly-drift",
            title: "Firefly Nebula",
            subtitle: "Ambient Particle Chorus",
            badge: "RARE",
            description:
              "Layered golden embers drift effortlessly between ancient bark silhouettes and distant teal-indigo starfields.",
            tags: ["Particles", "60fps"],
          },
          {
            id: "realm-bridge",
            title: "Bifrost Realm Switch",
            subtitle: "Unified Multi-Theme Tree",
            badge: "RARE",
            description:
              "Every design token branches neatly from one shared root contract across five themes and both light modes.",
            tags: ["Tokens", "EN / VI"],
          },
        ],
        folders: [
          {
            title: "Root Codex",
            subtitle: "Star core · Ancient bark",
            cards: [
              { id: "wt1", title: "roots.curve", subtitle: "Star cradle" },
              { id: "wt2", title: "bark.rune", subtitle: "Rim glow" },
              { id: "wt3", title: "seed.core", subtitle: "Living star" },
            ],
          },
          {
            title: "Canopy",
            subtitle: "06:30 dawn · Fireflies",
            cards: [
              { id: "wc1", title: "leaf.jade", subtitle: "Layered" },
              { id: "wc2", title: "ember.fx", subtitle: "Fireflies" },
              { id: "wc3", title: "sakura.px", subtitle: "Shrine" },
            ],
          },
        ],
        footerTagline:
          "Ancient roots, living stars, and calm blossoming pixel craft across nine realms.",
        footerCols: [
          {
            title: "Sanctuary",
            links: [
              { label: "Grove", href: "#portfolio-hero" },
              { label: "Sacred Relics", href: "#portfolio-stack" },
              { label: "World Tree", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Mythos",
            links: [
              { label: "Star Roots", href: "#portfolio-gallery" },
              { label: "Sakura Shrine", href: "#portfolio-hero" },
              { label: "Solar Cosmos", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "TREE KEEPER",
            text: "Dawn breaks softly across Yggdrasil. Beneath our roots a young star hums warmly. What wisdom do you seek?",
            choices: [
              { id: "skills", label: "Explore Star Roots" },
              { id: "projects", label: "Read Nine Realms Log" },
              { id: "contact", label: "Offer a Collaboration" },
            ],
          },
          skills: {
            speaker: "ROOT CODEX",
            text: "Living tree silhouettes, radial starcore illumination, organic firefly drift, and shared design-token roots across 5 eras.",
            choices: [
              { id: "projects", label: "View Realm Chronicles" },
              { id: "contact", label: "Plant a New Project" },
              { id: "intro", label: "Back to Grove" },
            ],
          },
          projects: {
            speaker: "CANOPY ARCHIVE",
            text: "Featured relics: the 64-BIT World Tree cradling a star, 06:30 Spring living tree card, and Sakura Pagoda sanctuary footer.",
            choices: [
              { id: "skills", label: "Inspect Star Roots" },
              { id: "contact", label: "Meet the Keeper" },
              { id: "intro", label: "Back to Grove" },
            ],
          },
          contact: {
            speaker: "BIFROST GATE",
            text: "Bring your seed idea to hello@nibble-studio.dev and we will grow a resilient, sunlit pixel product together.",
            choices: [
              { id: "skills", label: "Explore Star Roots" },
              { id: "projects", label: "Read Nine Realms Log" },
              { id: "intro", label: "Back to Grove" },
            ],
          },
        },
        heroLocation: "Yggdrasil Root Well",
      },
      vi: {
        switcherLabel: "Cây Thế Giới",
        brand: "VƯỜN YGGDRASIL",
        levelBadge: "CỬU GIỚI",
        nav: [
          { id: "hero", label: "Khu vườn" },
          { id: "stack", label: "Bộ rễ" },
          { id: "gallery", label: "Tán cây" },
          { id: "projects", label: "Chín cõi" },
        ],
        eyebrow: "THẦN THOẠI VŨ TRỤ · 06:30 BÌNH MINH",
        headline: "LV.99 NGƯỜI GÁC CÂY THẾ GIỚI",
        lead: "Người canh giữ cổ thụ Yggdrasil với bộ rễ phát sáng ôm trọn một ngôi sao sống, che chở tán lá ngọc lục bảo và chín cõi pixel rực nở.",
        stats: {
          hp: { label: "STAR ROOTS", value: 99 },
          mp: { label: "CANOPY LIFE", value: 94 },
          xp: { label: "COSMIC LORE", value: 90 },
        },
        stackEyebrow: "THÁNH VẬT CỔ THỤ",
        stackTitle: "Rễ Sao & Di Vật Khu Vườn",
        stackGridTitle: "HÀNH TRANG NGƯỜI GÁC",
        guildCardTitle: "BIÊN NIÊN SỬ",
        guildStats: [
          { label: "Tâm sáng", value: "Ngôi sao sống" },
          { label: "Tán lá", value: "Ngọc lục bảo" },
          { label: "Bình minh", value: "06:30 Mùa xuân" },
          { label: "Kết nối", value: "9 Thế giới" },
        ],
        guildNote:
          "Những nhánh rễ uốn lượn, cổ tự phát sáng và đom đóm trôi bồng bềnh được dựng trọn vẹn trong khung tranh 64-BIT.",
        galleryEyebrow: "BẢN IN THẦN THOẠI SỐ 04",
        galleryTitle: "Lưu Trữ Cây Thế Giới",
        artCaption: "Yggdrasil · Bộ Rễ Ôm Ngôi Sao Sống (64-BIT)",
        deckHeading: "Biên Niên Chín Cõi",
        deckCards: [
          {
            id: "star-cradle",
            title: "Rễ Ôm Ngôi Sao",
            subtitle: "Mạng rễ phát quang sinh học",
            badge: "LEGENDARY",
            description:
              "Các dải rễ cong tự nhiên ôm trọn lõi sao vàng rực, tỏa ánh viền ấm áp xuyên qua tầng đất tinh hà.",
            tags: ["64-BIT", "Lõi Sao"],
          },
          {
            id: "dawn-canopy",
            title: "Tán Lá Bình Minh 06:30",
            subtitle: "Sắc xuân dịu nhẹ",
            badge: "EPIC",
            description:
              "Hòa quyện thẻ Cây Cổ Thụ lúc rạng đông cùng cánh hoa anh đào rơi nhẹ trên chân trang chùa cổ.",
            tags: ["06:30h", "Mùa xuân"],
          },
          {
            id: "firefly-drift",
            title: "Tinh Vân Đom Đóm",
            subtitle: "Hợp xướng hạt sáng",
            badge: "RARE",
            description:
              "Những đốm sáng vàng ấm trôi chậm giữa thân cây cổ và bầu trời chàm–ngọc lục bảo sâu thẳm.",
            tags: ["Hạt sáng", "60fps"],
          },
          {
            id: "realm-bridge",
            title: "Cầu Vồng Cửu Giới",
            subtitle: "Một gốc token đa theme",
            badge: "RARE",
            description:
              "Toàn bộ design token mọc từ một gốc chung duy nhất, tỏa nhánh mượt ra 5 thời đại × Sáng/Tối.",
            tags: ["Tokens", "EN / VI"],
          },
        ],
        folders: [
          {
            title: "Mật thư Rễ",
            subtitle: "Lõi sao · Vỏ cổ thụ",
            cards: [
              { id: "wt1", title: "roots.curve", subtitle: "Ôm ngôi sao" },
              { id: "wt2", title: "bark.rune", subtitle: "Viền sáng" },
              { id: "wt3", title: "seed.core", subtitle: "Sao sống" },
            ],
          },
          {
            title: "Tán Cây",
            subtitle: "06:30 · Đom đóm",
            cards: [
              { id: "wc1", title: "leaf.jade", subtitle: "Đa tầng" },
              { id: "wc2", title: "ember.fx", subtitle: "Đom đóm" },
              { id: "wc3", title: "sakura.px", subtitle: "Anh đào" },
            ],
          },
        ],
        footerTagline:
          "Bộ rễ cổ xưa, ngôi sao sống và nghệ thuật pixel dịu dàng xuyên chín cõi.",
        footerCols: [
          {
            title: "Thánh địa",
            links: [
              { label: "Khu vườn", href: "#portfolio-hero" },
              { label: "Thánh vật", href: "#portfolio-stack" },
              { label: "Cây Thế Giới", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Huyền thoại",
            links: [
              { label: "Rễ sao", href: "#portfolio-gallery" },
              { label: "Chùa Anh Đào", href: "#portfolio-hero" },
              { label: "Vũ Trụ Mặt Trời", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "NGƯỜI GÁC CÂY",
            text: "Bình minh 06:30 vừa hé trên tán Yggdrasil. Dưới bộ rễ sâu kia, một ngôi sao non đang ngân vang ấm áp. Bạn tìm điều gì?",
            choices: [
              { id: "skills", label: "Khám phá bộ rễ sao" },
              { id: "projects", label: "Đọc biên niên chín cõi" },
              { id: "contact", label: "Gieo mầm dự án mới" },
            ],
          },
          skills: {
            speaker: "MẬT THƯ RỄ",
            text: "Dáng cây cổ thụ nhiều tầng, ánh sáng tỏa tâm từ lõi sao, đom đóm chuyển động và gốc token chung cho cả 5 thời đại.",
            choices: [
              { id: "projects", label: "Xem biên niên chín cõi" },
              { id: "contact", label: "Liên hệ hợp tác" },
              { id: "intro", label: "Quay lại khu vườn" },
            ],
          },
          projects: {
            speaker: "LƯU TRỮ TÁN LÁ",
            text: "Nổi bật nhất: tranh Cây Thế Giới ôm ngôi sao 64-BIT, thẻ cây bình minh 06:30 và chân trang Chùa Anh Đào.",
            choices: [
              { id: "skills", label: "Xem bộ rễ sao" },
              { id: "contact", label: "Gặp người gác cây" },
              { id: "intro", label: "Quay lại khu vườn" },
            ],
          },
          contact: {
            speaker: "CỔNG BIFROST",
            text: "Hãy gửi hạt giống ý tưởng tới hello@nibble-studio.dev để cùng ươm mầm một sản phẩm pixel bền vững.",
            choices: [
              { id: "skills", label: "Khám phá bộ rễ sao" },
              { id: "projects", label: "Đọc biên niên chín cõi" },
              { id: "intro", label: "Quay lại khu vườn" },
            ],
          },
        },
        heroLocation: "Giếng Rễ Yggdrasil",
      },
    },
  },

  "sky-island-citadel": {
    id: "sky-island-citadel",
    defaultPainting: "sky-island",
    footerVariant: "meadow-sky",
    heroKind: "weather",
    heroHour: 9.5,
    heroWeather: "sunny",
    buildEquipment: buildSkyIslandEquipment,
    copy: {
      en: {
        switcherLabel: "Sky Island",
        brand: "SKY CITADEL",
        levelBadge: "ALT 4200M",
        nav: [
          { id: "hero", label: "Port" },
          { id: "stack", label: "Gear" },
          { id: "gallery", label: "Sanctum" },
          { id: "projects", label: "Routes" },
        ],
        eyebrow: "FLOATING ARCHIPELAGO · 09:30 HAZE",
        headline: "LV.99 SKY CITADEL NAVIGATOR",
        lead: "Charting levitating stone domes, twin sunlit waterfalls, and endless meadow skies sculpted in airy morning haze and buoyant 64-BIT craft.",
        stats: {
          hp: { label: "CLOUD LIFT", value: 96 },
          mp: { label: "WATERFALL FLOW", value: 93 },
          xp: { label: "WIND CRAFT", value: 89 },
        },
        stackEyebrow: "NAVIGATOR FLIGHT GEAR",
        stackTitle: "Cloud Anchors & Wind Gear",
        stackGridTitle: "AIRSHIP INVENTORY",
        guildCardTitle: "FLIGHT LOG",
        guildStats: [
          { label: "Altitude", value: "4,200 m" },
          { label: "Cascades", value: "Twin Falls" },
          { label: "Weather", value: "Morning Haze" },
          { label: "Horizon", value: "Meadow Sky" },
        ],
        guildNote:
          "Airy cumulus layers, animated twin waterfalls, and crisp daytime contrast built to breathe effortlessly on desktop and 390px.",
        galleryEyebrow: "AERIAL PLATE NO. 05",
        galleryTitle: "Sky Island & Cloud Archive",
        artCaption: "Floating Sanctuary · Twin Falls & Sea of Clouds (64-BIT)",
        deckHeading: "Sky Route Chart",
        deckCards: [
          {
            id: "floating-sanctum",
            title: "Floating Sanctuary",
            subtitle: "Ivory Dome & Hanging Cliffs",
            badge: "LEGENDARY",
            description:
              "Carved limestone strata, lush emerald turf, and sunlit arches suspended cleanly over drifting cumulus banks.",
            tags: ["64-BIT", "Daylight"],
          },
          {
            id: "twin-falls",
            title: "Twin Waterfall Loop",
            subtitle: "Continuous Vertical Mist",
            badge: "EPIC",
            description:
              "Whitewater ribbons plunge smoothly into lower cloud wisps without breaking the serene morning silhouette.",
            tags: ["60fps", "Cascades"],
          },
          {
            id: "morning-haze",
            title: "09:30 Morning Haze",
            subtitle: "Alpine Weather Living Card",
            badge: "RARE",
            description:
              "Pairs bright sunny sky diffusion with crisp mountain depth so every light-mode surface feels uplifting.",
            tags: ["09:30h", "Sunny"],
          },
          {
            id: "meadow-horizon",
            title: "Meadow Cloud Footer",
            subtitle: "Open Sky Continuation",
            badge: "RARE",
            description:
              "Transitions straight from the aerial plate into breezy azure clouds and rolling sunlit meadow hills.",
            tags: ["Meadow", "EN / VI"],
          },
        ],
        folders: [
          {
            title: "Air Charts",
            subtitle: "4,200m · Cloud sea",
            cards: [
              { id: "si1", title: "dome.map", subtitle: "Sanctuary" },
              { id: "si2", title: "falls.fx", subtitle: "Twin flow" },
              { id: "si3", title: "haze.lut", subtitle: "09:30 sky" },
            ],
          },
          {
            title: "Wind Craft",
            subtitle: "Gliders · Meadow",
            cards: [
              { id: "sw1", title: "lift.core", subtitle: "Crystal" },
              { id: "sw2", title: "cloud.nav", subtitle: "Compass" },
              { id: "sw3", title: "meadow.px", subtitle: "Footer" },
            ],
          },
        ],
        footerTagline:
          "Floating sanctuaries, twin waterfalls, and sunlit pixel horizons crafted for smooth journeys.",
        footerCols: [
          {
            title: "Citadel",
            links: [
              { label: "Sky Port", href: "#portfolio-hero" },
              { label: "Flight Gear", href: "#portfolio-stack" },
              { label: "Sanctuary", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Currents",
            links: [
              { label: "Sky Island", href: "#portfolio-gallery" },
              { label: "Meadow Sky", href: "#portfolio-hero" },
              { label: "Sunlit Ruins", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "SKY NAVIGATOR",
            text: "Clear updrafts over Cloudbreak Citadel! The twin waterfalls sparkle in 09:30 haze. Which route should we chart?",
            choices: [
              { id: "skills", label: "Check Flight Systems" },
              { id: "projects", label: "Open Sky Routes" },
              { id: "contact", label: "Hail the Airship" },
            ],
          },
          skills: {
            speaker: "FLIGHT DECK",
            text: "Layered cumulus parallax, animated twin waterfalls, sunlit architectural shading, and calm daylight contrast across screens.",
            choices: [
              { id: "projects", label: "View Aerial Archive" },
              { id: "contact", label: "Book a Voyage" },
              { id: "intro", label: "Back to Port" },
            ],
          },
          projects: {
            speaker: "ROUTE LOG",
            text: "Highlights: 64-BIT Sky Island sanctuary plate, 09:30 sunny alpine living card, and open meadow-sky footer.",
            choices: [
              { id: "skills", label: "Check Flight Systems" },
              { id: "contact", label: "Send Dispatch" },
              { id: "intro", label: "Back to Port" },
            ],
          },
          contact: {
            speaker: "CLOUD POST",
            text: "Send wind-borne letters to hello@nibble-studio.dev and we will launch your next buoyant web interface.",
            choices: [
              { id: "skills", label: "Check Flight Systems" },
              { id: "projects", label: "Open Sky Routes" },
              { id: "intro", label: "Back to Port" },
            ],
          },
        },
        heroLocation: "Cloudbreak Citadel",
      },
      vi: {
        switcherLabel: "Đảo Thiên Không",
        brand: "THÀNH ĐẢO MÂY",
        levelBadge: "CAO 4200M",
        nav: [
          { id: "hero", label: "Cảng trời" },
          { id: "stack", label: "Khí tài" },
          { id: "gallery", label: "Đảo cổ" },
          { id: "projects", label: "Hải trình" },
        ],
        eyebrow: "QUẦN ĐẢO LƠ LỬNG · SƯƠNG SỚM 09:30",
        headline: "LV.99 THỦY THỦ ĐẢO THIÊN KHÔNG",
        lead: "Vẽ hải trình qua mái vòm đá cổ, dòng thác đôi đổ vào biển mây và bầu trời đồng cỏ khoáng đạt trong ánh nắng 64-BIT dịu nhẹ.",
        stats: {
          hp: { label: "CLOUD LIFT", value: 96 },
          mp: { label: "WATERFALL FLOW", value: 93 },
          xp: { label: "WIND CRAFT", value: 89 },
        },
        stackEyebrow: "KHÍ TÀI BAY LƯỢN",
        stackTitle: "Mỏ Neo Mây & Đạo Cụ Gió",
        stackGridTitle: "HÀNH TRANG KHÍ CẦU",
        guildCardTitle: "NHẬT KÝ BAY",
        guildStats: [
          { label: "Độ cao", value: "4.200 m" },
          { label: "Thác nước", value: "Thác đôi" },
          { label: "Thời tiết", value: "Sương nắng sớm" },
          { label: "Chân trời", value: "Đồng cỏ mây" },
        ],
        guildNote:
          "Những tầng mây trắng, dòng thác đôi chuyển động và độ tương phản ban ngày trong trẻo, gọn gàng trên cả 390px.",
        galleryEyebrow: "BẢN IN KHÔNG TRUNG SỐ 05",
        galleryTitle: "Lưu Trữ Đảo Thiên Không",
        artCaption: "Đảo Bay Cổ Tích · Thác Đôi & Biển Mây Nắng (64-BIT)",
        deckHeading: "Hải Đồ Trên Mây",
        deckCards: [
          {
            id: "floating-sanctum",
            title: "Thánh Địa Lơ Lửng",
            subtitle: "Mái vòm trắng & vách đá treo",
            badge: "LEGENDARY",
            description:
              "Địa tầng đá vôi chạm khắc, thảm cỏ xanh mướt và mái vòm nắng treo êm trên biển mây bồng bềnh.",
            tags: ["64-BIT", "Nắng sớm"],
          },
          {
            id: "twin-falls",
            title: "Dòng Thác Đôi Vô Tận",
            subtitle: "Sương mù rơi thẳng đứng",
            badge: "EPIC",
            description:
              "Hai dải nước bạc đổ xuống tầng mây dưới mà vẫn giữ trọn vẻ thanh thoát của buổi sáng yên bình.",
            tags: ["60fps", "Thác đôi"],
          },
          {
            id: "morning-haze",
            title: "Sương Sớm 09:30",
            subtitle: "Thẻ thời tiết núi cao",
            badge: "RARE",
            description:
              "Kết hợp ánh nắng trong vắt với chiều sâu dãy núi xanh khiến chế độ Sáng luôn thoáng đãng.",
            tags: ["09:30h", "Nắng"],
          },
          {
            id: "meadow-horizon",
            title: "Chân Trang Đồng Cỏ Mây",
            subtitle: "Khoảng trời tiếp nối",
            badge: "RARE",
            description:
              "Nối liền bức tranh đảo bay với bầu trời xanh lộng gió và ngọn đồi cỏ dịu mắt.",
            tags: ["Đồng cỏ", "EN / VI"],
          },
        ],
        folders: [
          {
            title: "Bản đồ Mây",
            subtitle: "4.200m · Biển mây",
            cards: [
              { id: "si1", title: "dome.map", subtitle: "Mái vòm" },
              { id: "si2", title: "falls.fx", subtitle: "Thác đôi" },
              { id: "si3", title: "haze.lut", subtitle: "Nắng 09:30" },
            ],
          },
          {
            title: "Khí cụ Gió",
            subtitle: "Cánh lượn · Đồng cỏ",
            cards: [
              { id: "sw1", title: "lift.core", subtitle: "Pha lê" },
              { id: "sw2", title: "cloud.nav", subtitle: "La bàn" },
              { id: "sw3", title: "meadow.px", subtitle: "Chân trang" },
            ],
          },
        ],
        footerTagline:
          "Đảo bay cổ tích, thác nước đôi và chân trời đồng cỏ sáng trong cho mọi hành trình web.",
        footerCols: [
          {
            title: "Thành cổ",
            links: [
              { label: "Cảng trời", href: "#portfolio-hero" },
              { label: "Khí tài", href: "#portfolio-stack" },
              { label: "Đảo cổ", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Luồng gió",
            links: [
              { label: "Đảo Thiên Không", href: "#portfolio-gallery" },
              { label: "Đồng cỏ mây", href: "#portfolio-hero" },
              { label: "Phế tích đón nắng", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "THỦY THỦ MÂY",
            text: "Gió nâng đang thuận trên Thành Đảo Mây! Thác đôi lấp lánh dưới sương sớm 09:30. Bạn muốn vẽ hải trình nào trước?",
            choices: [
              { id: "skills", label: "Xem hệ thống bay" },
              { id: "projects", label: "Mở hải đồ trên mây" },
              { id: "contact", label: "Gọi khí cầu hợp tác" },
            ],
          },
          skills: {
            speaker: "KHOANG LÁI",
            text: "Đa tầng mây trôi, thác đôi hoạt họa, đổ bóng kiến trúc nắng sớm và độ tương phản ban ngày rõ nét trên mọi màn hình.",
            choices: [
              { id: "projects", label: "Xem bản in không trung" },
              { id: "contact", label: "Đặt chuyến bay mới" },
              { id: "intro", label: "Quay lại cảng trời" },
            ],
          },
          projects: {
            speaker: "SỔ HẢI TRÌNH",
            text: "Nổi bật: tranh Đảo Thiên Không 64-BIT, thẻ thời tiết núi nắng 09:30 và chân trang đồng cỏ mây trôi.",
            choices: [
              { id: "skills", label: "Xem hệ thống bay" },
              { id: "contact", label: "Gửi thư gió" },
              { id: "intro", label: "Quay lại cảng trời" },
            ],
          },
          contact: {
            speaker: "BƯU CỤC MÂY",
            text: "Gửi thư theo gió về hello@nibble-studio.dev để cùng chắp cánh cho giao diện web kế tiếp của bạn.",
            choices: [
              { id: "skills", label: "Xem hệ thống bay" },
              { id: "projects", label: "Mở hải đồ trên mây" },
              { id: "intro", label: "Quay lại cảng trời" },
            ],
          },
        },
        heroLocation: "Thành Cổ Đảo Mây",
      },
    },
  },

  "lunar-sanctum": {
    id: "lunar-sanctum",
    defaultPainting: "lunar-orbit",
    footerVariant: "night-cottage",
    heroKind: "celestial",
    heroHour: 23.0,
    buildEquipment: buildLunarEquipment,
    copy: {
      en: {
        switcherLabel: "Lunar Sanctum",
        brand: "LUNAR SANCTUM",
        levelBadge: "ECLIPSE",
        nav: [
          { id: "hero", label: "Sanctum" },
          { id: "stack", label: "Runes" },
          { id: "gallery", label: "Phases" },
          { id: "projects", label: "Rites" },
        ],
        eyebrow: "TOTALITY ALIGNMENT · 23:00 NIGHT",
        headline: "LV.99 LUNAR & ECLIPSE MAGE",
        lead: "Weaving rotating 3D lunar phases, cool earthshine shadows, and diamond-ring solar eclipses beside the rune spire and starry ancient temple.",
        stats: {
          hp: { label: "LUNAR PHASE", value: 98 },
          mp: { label: "ECLIPSE CORONA", value: 96 },
          xp: { label: "RUNE ASTRAL", value: 93 },
        },
        stackEyebrow: "SANCTUM ARTIFACTS",
        stackTitle: "Lunar Relics & Eclipse Runes",
        stackGridTitle: "ASTRAL INVENTORY",
        guildCardTitle: "ECLIPSE CODEX",
        guildStats: [
          { label: "Cycle", value: "29.5d Phase" },
          { label: "Bonus", value: "Eclipse Citadel" },
          { label: "Hour", value: "23:00 Midnight" },
          { label: "Render", value: "3D Sphere 2D" },
        ],
        guildNote:
          "Start on Lunar Phase (No. 02) and tap Eclipse Citadel (No. 06) inside the 8-painting switcher to witness the diamond-ring spire.",
        galleryEyebrow: "ASTRAL PLATES NO. 02 & 06",
        galleryTitle: "Lunar Phases & Eclipse Citadel",
        artCaption: "Switch between Lunar Phase & Eclipse Citadel · 64-BIT",
        deckHeading: "Astral Rites Log",
        deckCards: [
          {
            id: "lunar-sphere",
            title: "Rotating Lunar Sphere",
            subtitle: "Earthshine & Crater Shading",
            badge: "LEGENDARY",
            description:
              "Procedural maria and impact craters rotate smoothly under crisp directional sunlight with subtle blue-silver earthshine.",
            tags: ["3D Math", "64-BIT"],
          },
          {
            id: "eclipse-spire",
            title: "Eclipse Citadel Sighting",
            subtitle: "Diamond-Ring Coronal Flare",
            badge: "EPIC",
            description:
              "Click Plate No. 06 in the gallery switcher to reveal the obsidian spire framed by a blazing total solar eclipse.",
            tags: ["Plate 06", "Corona"],
          },
          {
            id: "midnight-sky",
            title: "23:00 Celestial Card",
            subtitle: "Deep Indigo Starlight",
            badge: "RARE",
            description:
              "Pairs late-midnight moonlight with crisp silver stars and glowing reflections along the lower horizon.",
            tags: ["23:00h", "Stars"],
          },
          {
            id: "temple-vigil",
            title: "Night Temple Vigil",
            subtitle: "Ancient Lantern Footer",
            badge: "RARE",
            description:
              "Warm golden temple lanterns anchor the deep indigo skyline with balanced dark-mode contrast.",
            tags: ["64-BIT", "EN / VI"],
          },
        ],
        folders: [
          {
            title: "Moon Phases",
            subtitle: "No. 02 · Earthshine",
            cards: [
              { id: "ln1", title: "phase.3d", subtitle: "29.5d cycle" },
              { id: "ln2", title: "crater.px", subtitle: "Maria map" },
              { id: "ln3", title: "earth.rim", subtitle: "Bounce light" },
            ],
          },
          {
            title: "Eclipse",
            subtitle: "No. 06 · Rune spire",
            cards: [
              { id: "ec1", title: "corona.fx", subtitle: "Totality" },
              { id: "ec2", title: "prism.px", subtitle: "Diamond ring" },
              { id: "ec3", title: "temple.px", subtitle: "Night vigil" },
            ],
          },
        ],
        footerTagline:
          "Silver moonlight, blazing diamond rings, and quiet starry temple vigils in 64-BIT pixel craft.",
        footerCols: [
          {
            title: "Sanctum",
            links: [
              { label: "Sanctum", href: "#portfolio-hero" },
              { label: "Artifacts", href: "#portfolio-stack" },
              { label: "Moon Phases", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Plates",
            links: [
              { label: "Lunar Phase", href: "#portfolio-gallery" },
              { label: "Eclipse Citadel", href: "#portfolio-gallery" },
              { label: "Saturn & Rings", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "ECLIPSE MAGE",
            text: "Midnight reaches 23:00 inside the sanctum. Silver earthshine lights the Moon—tap Eclipse Citadel in the gallery for totality.",
            choices: [
              { id: "skills", label: "Study Lunar Magic" },
              { id: "projects", label: "Inspect Astral Rites" },
              { id: "contact", label: "Summon the Guild" },
            ],
          },
          skills: {
            speaker: "RUNE GRIMOIRE",
            text: "3D-projected lunar craters, animated eclipse diamond-ring flares, subtle earthshine shading, and crisp EN/VI starlight text.",
            choices: [
              { id: "projects", label: "View Eclipse Plates" },
              { id: "contact", label: "Open Ritual Slot" },
              { id: "intro", label: "Return to Sanctum" },
            ],
          },
          projects: {
            speaker: "ASTRAL LOG",
            text: "Featured studies: Lunar Phase (No. 02), Eclipse Citadel (No. 06), 23:00 Celestial Card, and Night Temple Vigil.",
            choices: [
              { id: "skills", label: "Study Lunar Magic" },
              { id: "contact", label: "Begin Collaboration" },
              { id: "intro", label: "Return to Sanctum" },
            ],
          },
          contact: {
            speaker: "LANTERN ALTAR",
            text: "Light a beacon at hello@nibble-studio.dev to commission atmospheric dark-mode pixel worlds and design systems.",
            choices: [
              { id: "skills", label: "Study Lunar Magic" },
              { id: "projects", label: "Inspect Astral Rites" },
              { id: "intro", label: "Return to Sanctum" },
            ],
          },
        },
        heroLocation: "Eclipse Sanctum",
      },
      vi: {
        switcherLabel: "Thánh Điện Trăng",
        brand: "THÁNH ĐIỆN TRĂNG",
        levelBadge: "NHẬT THỰC",
        nav: [
          { id: "hero", label: "Thánh điện" },
          { id: "stack", label: "Cổ ngữ" },
          { id: "gallery", label: "Pha trăng" },
          { id: "projects", label: "Nghi thức" },
        ],
        eyebrow: "NHẬT THỰC TOÀN PHẦN · 23:00 ĐÊM",
        headline: "LV.99 PHÁP SƯ TRĂNG & NHẬT THỰC",
        lead: "Dệt nên mặt trăng 3D chuyển pha, ánh Trái Đất dịu bạc và khoảnh khắc nhẫn kim cương bên tháp cổ ngữ cùng cổ tự đêm sao.",
        stats: {
          hp: { label: "LUNAR PHASE", value: 98 },
          mp: { label: "ECLIPSE CORONA", value: 96 },
          xp: { label: "RUNE ASTRAL", value: 93 },
        },
        stackEyebrow: "THÁNH VẬT THÁNH ĐIỆN",
        stackTitle: "Bảo Vật Trăng & Cổ Ngữ Nhật Thực",
        stackGridTitle: "HÀNH TRANG TINH TÚ",
        guildCardTitle: "CỔ THƯ NHẬT THỰC",
        guildStats: [
          { label: "Chu kỳ", value: "29.5 ngày" },
          { label: "Bức phụ", value: "Tháp Nhật Thực" },
          { label: "Giờ đêm", value: "23:00 Nửa đêm" },
          { label: "Kết xuất", value: "Cầu 3D trên 2D" },
        ],
        guildNote:
          "Mở đầu bằng Mặt Trăng Chuyển Pha (No. 02) — bấm qua Tháp Nhật Thực (No. 06) ngay trên thanh 8 tranh để ngắm hào quang kim cương.",
        galleryEyebrow: "BẢN IN SỐ 02 & 06",
        galleryTitle: "Pha Trăng & Tháp Nhật Thực",
        artCaption: "Bấm chuyển giữa Mặt Trăng & Tháp Nhật Thực · 64-BIT",
        deckHeading: "Nhật Ký Nghi Thức",
        deckCards: [
          {
            id: "lunar-sphere",
            title: "Mặt Cầu Trăng 3D Xoay",
            subtitle: "Ánh Trái Đất & hố thiên thạch",
            badge: "LEGENDARY",
            description:
              "Bề mặt biển bazan và hố trăng quay đều dưới nắng định hướng kết hợp ánh phản xạ xanh bạc từ Trái Đất.",
            tags: ["Toán 3D", "64-BIT"],
          },
          {
            id: "eclipse-spire",
            title: "Tháp Nhật Thực Toàn Phần",
            subtitle: "Tia lóe nhẫn kim cương",
            badge: "EPIC",
            description:
              "Chọn Bản in số 06 trong phòng tranh để chiêm ngưỡng tháp cổ ngữ sừng sững dưới vầng nhật hoa rực sáng.",
            tags: ["Số 06", "Nhật hoa"],
          },
          {
            id: "midnight-sky",
            title: "Thẻ Bầu Trời 23:00",
            subtitle: "Ánh sao chàm đêm sâu",
            badge: "RARE",
            description:
              "Ghép ánh trăng nửa đêm với trời sao bạc sắc nét và bóng phản chiếu lung linh phía chân trời.",
            tags: ["23:00h", "Trời sao"],
          },
          {
            id: "temple-vigil",
            title: "Đêm Canh Cổ Tự",
            subtitle: "Đèn lồng vàng ấm áp",
            badge: "RARE",
            description:
              "Ánh đèn cổ tự vàng ấm neo lại nền trời chàm đêm sâu với độ tương phản tối hoàn hảo.",
            tags: ["64-BIT", "EN / VI"],
          },
        ],
        folders: [
          {
            title: "Pha Trăng",
            subtitle: "Số 02 · Ánh Trái Đất",
            cards: [
              { id: "ln1", title: "phase.3d", subtitle: "29.5 ngày" },
              { id: "ln2", title: "crater.px", subtitle: "Hố trăng" },
              { id: "ln3", title: "earth.rim", subtitle: "Ánh bạc" },
            ],
          },
          {
            title: "Nhật Thực",
            subtitle: "Số 06 · Tháp cổ ngữ",
            cards: [
              { id: "ec1", title: "corona.fx", subtitle: "Toàn phần" },
              { id: "ec2", title: "prism.px", subtitle: "Kim cương" },
              { id: "ec3", title: "temple.px", subtitle: "Cổ tự đêm" },
            ],
          },
        ],
        footerTagline:
          "Ánh trăng bạc, tia lóe nhật thực và cổ tự đêm đầy sao được khắc họa bằng pixel 64-BIT.",
        footerCols: [
          {
            title: "Thánh điện",
            links: [
              { label: "Thánh điện", href: "#portfolio-hero" },
              { label: "Bảo vật", href: "#portfolio-stack" },
              { label: "Pha trăng", href: "#portfolio-gallery" },
            ],
          },
          {
            title: "Bản in",
            links: [
              { label: "Mặt Trăng chuyển pha", href: "#portfolio-gallery" },
              { label: "Tháp Nhật Thực", href: "#portfolio-gallery" },
              { label: "Sao Thổ & Vành đai", href: "#portfolio-gallery" },
            ],
          },
        ],
        dialogNodes: {
          intro: {
            speaker: "PHÁP SƯ NHẬT THỰC",
            text: "Đồng hồ điểm 23:00 trong thánh điện. Ánh Trái Đất soi dịu đĩa trăng — bấm qua Tháp Nhật Thực ở phòng tranh để ngắm toàn phần.",
            choices: [
              { id: "skills", label: "Xem cổ ngữ trăng sao" },
              { id: "projects", label: "Xem nhật ký nghi thức" },
              { id: "contact", label: "Triệu hồi hội quán" },
            ],
          },
          skills: {
            speaker: "CỔ THƯ RUNE",
            text: "Mặt cầu trăng 3D, tia lóe nhật thực nhẫn kim cương, đổ bóng ánh Trái Đất và chữ EN/VI sắc nét trên nền đêm.",
            choices: [
              { id: "projects", label: "Xem tranh nhật thực" },
              { id: "contact", label: "Đặt lịch nghi thức" },
              { id: "intro", label: "Quay lại thánh điện" },
            ],
          },
          projects: {
            speaker: "NHẬT KÝ TINH TÚ",
            text: "Nổi bật: Mặt Trăng Chuyển Pha (02), Tháp Nhật Thực (06), thẻ bầu trời 23:00 và chân trang cổ tự đêm sao.",
            choices: [
              { id: "skills", label: "Xem cổ ngữ trăng sao" },
              { id: "contact", label: "Bắt đầu hợp tác" },
              { id: "intro", label: "Quay lại thánh điện" },
            ],
          },
          contact: {
            speaker: "ĐÀI ĐÈN LỒNG",
            text: "Thắp tín hiệu tại hello@nibble-studio.dev để đặt thiết kế thế giới pixel và giao diện chế độ Tối giàu khí chất.",
            choices: [
              { id: "skills", label: "Xem cổ ngữ trăng sao" },
              { id: "projects", label: "Xem nhật ký nghi thức" },
              { id: "intro", label: "Quay lại thánh điện" },
            ],
          },
        },
        heroLocation: "Thánh Điện Nhật Thực",
      },
    },
  },
};

function buildDeckItems(cards: DeckCardCopy[]): PixelCardDeckItem[] {
  return cards.map((card) => ({
    id: card.id,
    title: card.title,
    subtitle: card.subtitle,
    badge: card.badge,
    content: (
      <div className="space-y-2 text-xs leading-relaxed">
        <p>{card.description}</p>
        <div className="flex flex-wrap gap-1.5 nb-font-mono text-[10px]">
          {card.tags.map((tag) => (
            <span
              key={tag}
              className="border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  }));
}

/**
 * Full-app Pixel RPG Studio Portfolio template supporting 5 distinct cosmic & mythic
 * editions (Sakura Forge, Saturn Observatory, World Tree Cosmos, Sky Island Citadel,
 * Lunar & Eclipse Sanctum) with instant realm switching, branching RpgDialog bios,
 * StatBar skill trees, InventoryGrid loadouts, 64-BIT PixelPainting gallery,
 * PixelCardDeck quests, PixelFolder archives, and animated PixelScenicFooter.
 */
export function TemplateRpgPortfolio({
  edition: controlledEdition,
  defaultEdition = "sakura-forge",
  onEditionChange,
  showEditionSwitcher = true,
  locale = "en",
  dialogSpeed = 0,
  className,
  ...rest
}: TemplateRpgPortfolioProps) {
  const { theme } = useNibble();
  const { playSound } = usePixelSound();

  const [internalEdition, setInternalEdition] =
    React.useState<RpgPortfolioEdition>(defaultEdition);
  const activeEdition = controlledEdition ?? internalEdition;
  const editionConfig = EDITION_CONFIGS[activeEdition];
  const t = editionConfig.copy[locale];

  const [dialogNode, setDialogNode] =
    React.useState<PortfolioDialogNodeId>("intro");
  const [paintingScene, setPaintingScene] = React.useState<PixelPaintingScene>(
    editionConfig.defaultPainting,
  );

  const prevEditionRef = React.useRef<RpgPortfolioEdition>(activeEdition);
  React.useEffect(() => {
    if (prevEditionRef.current !== activeEdition) {
      prevEditionRef.current = activeEdition;
      setDialogNode("intro");
      setPaintingScene(EDITION_CONFIGS[activeEdition].defaultPainting);
    }
  }, [activeEdition]);

  const equipment = React.useMemo(
    () => editionConfig.buildEquipment(locale),
    [editionConfig, locale],
  );
  const projectDeck = React.useMemo(
    () => buildDeckItems(t.deckCards),
    [t.deckCards],
  );
  const currentDialog = t.dialogNodes[dialogNode];
  const editionIndex = RPG_PORTFOLIO_EDITIONS.indexOf(activeEdition);

  const handleEditionSelect = (next: RpgPortfolioEdition) => {
    if (next === activeEdition) return;
    playSound("toggle");
    if (controlledEdition === undefined) {
      setInternalEdition(next);
    }
    setDialogNode("intro");
    setPaintingScene(EDITION_CONFIGS[next].defaultPainting);
    onEditionChange?.(next);
  };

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
      data-edition={activeEdition}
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
        <div className="flex min-w-0 items-center gap-2">
          <span className="nb-surface inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]">
            {renderEditionIcon(activeEdition, 15)}
          </span>
          <span className="truncate nb-font-display text-sm font-bold tracking-wider sm:text-base">
            {t.brand}
          </span>
          <span className="shrink-0 border border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-1.5 py-0.5 nb-font-mono text-[10px] font-bold">
            {t.levelBadge}
          </span>
        </div>

        <nav
          aria-label={
            locale === "vi" ? "Điều hướng portfolio" : "Portfolio sections"
          }
          className="flex flex-wrap items-center gap-1.5"
        >
          {t.nav.map((item) => (
            <a
              key={item.id}
              href={`#portfolio-${item.id === "projects" ? "projects" : item.id}`}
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

      {/* Compact 5-Realm Switcher */}
      {showEditionSwitcher && (
        <div
          data-slot="rpg-edition-switcher"
          role="group"
          aria-label={
            locale === "vi"
              ? "Chọn phiên bản thế giới RPG"
              : "Select RPG realm edition"
          }
          className="flex flex-wrap items-center justify-between gap-2 border-b-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface-alt)] px-3 py-2 sm:px-6"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {RPG_PORTFOLIO_EDITIONS.map((edId) => {
              const active = edId === activeEdition;
              const edLabel = EDITION_CONFIGS[edId].copy[locale].switcherLabel;
              return (
                <button
                  key={edId}
                  type="button"
                  data-edition-option={edId}
                  aria-pressed={active}
                  onClick={() => handleEditionSelect(edId)}
                  className={cn(
                    "nb-interactive inline-flex max-w-full cursor-pointer items-center gap-1.5 border border-[var(--nb-border)] px-2 py-1 nb-font-display text-[11px] font-bold leading-tight transition-colors",
                    active
                      ? "bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]"
                      : "bg-[var(--nb-surface)] text-[var(--nb-fg)] hover:bg-[var(--nb-bg)]",
                  )}
                >
                  <span className="shrink-0">{renderEditionIcon(edId, 13)}</span>
                  <span className="truncate">{edLabel}</span>
                </button>
              );
            })}
          </div>

          <span className="hidden shrink-0 nb-font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)] md:inline-block">
            {`0${editionIndex + 1}/0${RPG_PORTFOLIO_EDITIONS.length} · 64-BIT`}
          </span>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Section: Left Bio + Stats + Branching RpgDialog | Right PixelLivingCard */}
        <section
          id="portfolio-hero"
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
        >
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
            <div className="inline-flex w-fit max-w-full items-center gap-2 border-[length:var(--nb-border-width)] border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 nb-font-mono text-[11px] font-bold tracking-wider">
              {renderEditionIcon(activeEdition, 12)}
              <span className="truncate">{t.eyebrow}</span>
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
                label={t.stats.hp.label}
                value={t.stats.hp.value}
                max={100}
                kind="hp"
                segments={8}
              />
              <StatBar
                label={t.stats.mp.label}
                value={t.stats.mp.value}
                max={100}
                kind="mp"
                segments={8}
              />
              <StatBar
                label={t.stats.xp.label}
                value={t.stats.xp.value}
                max={100}
                kind="xp"
                segments={8}
              />
            </div>

            {/* Interactive Branching RPG Dialog */}
            <RpgDialog
              key={`${activeEdition}-${dialogNode}-${locale}`}
              speaker={currentDialog.speaker}
              text={currentDialog.text}
              speed={dialogSpeed}
              choices={currentDialog.choices}
              onSelectChoice={handleDialogChoice}
              portrait={
                <span className="flex h-full w-full items-center justify-center bg-[var(--nb-accent)] text-[var(--nb-accent-fg)]">
                  {renderEditionIcon(activeEdition, 28)}
                </span>
              }
            />
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            {editionConfig.heroKind === "celestial" ? (
              <PixelCelestialCard
                key={activeEdition}
                locale={locale}
                location={t.heroLocation}
                defaultHour={editionConfig.heroHour}
                showWorldSwitcher={false}
                className="w-full max-w-[350px]"
              />
            ) : editionConfig.heroKind === "weather" ? (
              <PixelWeatherWorld
                key={activeEdition}
                locale={locale}
                location={t.heroLocation}
                defaultHour={editionConfig.heroHour}
                weather={editionConfig.heroWeather ?? "sunny"}
                showWorldSwitcher={false}
                className="w-full max-w-[350px]"
              />
            ) : (
              <PixelTreeCard
                key={activeEdition}
                locale={locale}
                location={t.heroLocation}
                defaultHour={editionConfig.heroHour}
                season={editionConfig.heroSeason ?? "spring"}
                showWorldSwitcher={false}
                className="w-full max-w-[350px]"
              />
            )}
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
                key={activeEdition}
                title={t.stackGridTitle}
                items={equipment}
                columns={4}
                totalSlots={8}
                filterable
                defaultSelectedId={equipment[0]?.id}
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
                    className="nb-inset min-w-0 bg-[var(--nb-surface-alt)] px-2.5 py-2"
                  >
                    <dt className="truncate nb-font-mono text-[10px] font-bold uppercase text-[var(--nb-muted)]">
                      {stat.label}
                    </dt>
                    <dd className="mt-0.5 truncate nb-font-display text-sm font-bold text-[var(--nb-fg)]">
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
                defaultBitDepth="64bit"
                interactiveSwitcher
                locale={locale}
                subtitle={t.artCaption}
                className="w-full max-w-none"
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
                <PixelCardDeck key={activeEdition} cards={projectDeck} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {t.folders.map((folder) => (
                  <PixelFolder
                    key={`${activeEdition}-${folder.title}`}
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
        variant={editionConfig.footerVariant}
        bitDepth="64bit"
        interactiveSwitcher
        locale={locale}
        brand={
          <span className="inline-flex items-center gap-2 nb-font-display text-base font-bold">
            {renderEditionIcon(activeEdition, 16)}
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

/* -------------------------------------------------------------------------- */
/* Convenience Edition Wrappers                                               */
/* -------------------------------------------------------------------------- */

export function TemplateSaturnPortfolio(props: RpgPortfolioPresetProps) {
  return <TemplateRpgPortfolio {...props} defaultEdition="saturn-observatory" />;
}

export function TemplateWorldTreePortfolio(props: RpgPortfolioPresetProps) {
  return <TemplateRpgPortfolio {...props} defaultEdition="world-tree-cosmos" />;
}

export function TemplateSkyIslandPortfolio(props: RpgPortfolioPresetProps) {
  return <TemplateRpgPortfolio {...props} defaultEdition="sky-island-citadel" />;
}

export function TemplateLunarPortfolio(props: RpgPortfolioPresetProps) {
  return <TemplateRpgPortfolio {...props} defaultEdition="lunar-sanctum" />;
}
