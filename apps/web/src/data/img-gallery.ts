import type {
  IsometricCondition,
  PixelBitDepth,
  PixelLivingSeason,
  PixelLivingWeather,
  PixelPaintingScene,
  PixelPondTerrariumTime,
  PixelSceneKind,
  PixelScenicVariant,
  PixelSeaTownStyle,
  PixelSeaTownTime,
  PixelTimeOfDay,
  PixelWeatherKind,
} from "nibble-ui";

export type ImgGalleryCategory =
  | "terrarium"
  | "scenic"
  | "paintings"
  | "worlds"
  | "weather";

export type ImgGalleryFilter = "all" | "new" | ImgGalleryCategory;

export interface LocalizedText {
  en: string;
  vi: string;
}

export type ImgGalleryDescriptor =
  | { kind: "terrarium"; timeOfDay: PixelPondTerrariumTime }
  | {
      kind: "seatown";
      styleTheme: PixelSeaTownStyle;
      timeOfDay: PixelSeaTownTime;
    }
  | { kind: "scenic"; variant: PixelScenicVariant }
  | { kind: "painting"; scene: PixelPaintingScene; plateNo: string }
  | {
      kind: "living-weather";
      defaultHour: number;
      weather: PixelLivingWeather;
      location: LocalizedText;
    }
  | {
      kind: "living-tree";
      defaultHour: number;
      season: PixelLivingSeason;
      location: LocalizedText;
    }
  | {
      kind: "living-celestial";
      defaultHour: number;
      location: LocalizedText;
    }
  | {
      kind: "living-garden";
      defaultHour: number;
      season: PixelLivingSeason;
      location: LocalizedText;
    }
  | {
      kind: "scene";
      scene: PixelSceneKind;
      weather: PixelWeatherKind;
      timeOfDay: PixelTimeOfDay;
    }
  | { kind: "isometric"; condition: IsometricCondition }
  | {
      kind: "weather";
      weather: PixelWeatherKind;
      location: LocalizedText;
      temperatureC: number;
    };

export type ImgGalleryAspect = "16/9" | "16/10" | "4/3" | "1/1" | "4/5" | "3/4";

export const IMG_GALLERY_ASPECT_FACTOR: Record<ImgGalleryAspect, number> = {
  "16/9": 9 / 16,
  "16/10": 10 / 16,
  "4/3": 3 / 4,
  "1/1": 1,
  "4/5": 5 / 4,
  "3/4": 4 / 3,
};

export function getImgGalleryAspect(item: ImgGalleryItem): ImgGalleryAspect {
  if (item.aspect) return item.aspect;
  switch (item.descriptor.kind) {
    case "living-weather":
    case "living-tree":
    case "living-celestial":
    case "living-garden":
      return "3/4";
    case "isometric":
      return "1/1";
    case "weather":
      return "4/3";
    case "painting":
      return "16/10";
    case "terrarium":
    case "seatown":
    case "scenic":
    case "scene":
      return "16/9";
  }
}

export interface ImgGalleryItem {
  id: string;
  category: ImgGalleryCategory;
  aspect?: ImgGalleryAspect;
  title: LocalizedText;
  subtitle: LocalizedText;
  componentName: string;
  docsPath: string;
  isNew?: boolean;
  tags?: string[];
  jsxSnippet: (bitDepth: PixelBitDepth) => string;
  descriptor: ImgGalleryDescriptor;
}

export interface ImgGalleryCategoryMeta {
  id: ImgGalleryFilter;
  label: LocalizedText;
}

export const IMG_GALLERY_CATEGORIES: readonly ImgGalleryCategoryMeta[] = [
  { id: "all", label: { en: "All", vi: "Tất cả" } },
  { id: "paintings", label: { en: "Paintings", vi: "Tranh" } },
  { id: "scenic", label: { en: "Scenic", vi: "Phong cảnh" } },
  { id: "terrarium", label: { en: "Islands & Pond", vi: "Đảo & Thủy sinh" } },
  { id: "worlds", label: { en: "Worlds", vi: "Thế giới" } },
  { id: "weather", label: { en: "Weather", vi: "Thời tiết" } },
];

/*
 * Newly commissioned museum paintings (NO. 21–26, then NO. 15–20 and NO. 10–14)
 * live at the front of IMG_GALLERY_ITEMS so visitors landing on /img see them
 * immediately above the fold, while sharing category "paintings" and isNew: true.
 */
const NEW_PAINTING_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "painting-hilltop-oak-cottage",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Moonlit Oak Cottage", vi: "Nhà Nhỏ Dưới Cây Sồi" },
    subtitle: {
      en: "Fairytale hilltop · Golden oak canopy, warm cottage, boat & rippling pond",
      vi: "Đồi cổ tích đêm trăng · Cây sồi ánh vàng, nhà đá ấm & hồ phản chiếu",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["oak", "cottage", "moonlight", "pond", "fairytale", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="hilltop-oak-cottage" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "hilltop-oak-cottage",
      plateNo: "NO. 21",
    },
  },
  {
    id: "painting-lunar-bench-astronaut",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Moonlit Bench", vi: "Ghế Đá Mặt Trăng" },
    subtitle: {
      en: "Lunar solitude · Ice-blue limb glow, hazy streetlamp & drifting dust",
      vi: "Đêm tĩnh trên mặt trăng · Cột đèn cô độc, phi hành gia & bụi sáng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["astronaut", "moon", "bench", "streetlamp", "space", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="lunar-bench-astronaut" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "lunar-bench-astronaut",
      plateNo: "NO. 22",
    },
  },
  {
    id: "painting-saturn-over-cumulus",
    category: "paintings",
    aspect: "16/10",
    isNew: true,
    title: { en: "Saturn Over Cumulus", vi: "Sao Thổ Trên Biển Mây" },
    subtitle: {
      en: "Deep cosmos · Ice-blue ringed Saturn above moon-rimmed thunderheads",
      vi: "Trời đêm sâu thẳm · Sao Thổ xanh băng trên biển mây viền ánh trăng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["saturn", "cumulus", "clouds", "space", "night", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="saturn-over-cumulus" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "saturn-over-cumulus",
      plateNo: "NO. 23",
    },
  },
  {
    id: "painting-emerald-pond-cat",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Emerald Pond Cat", vi: "Mèo Đen Trên Mặt Nước Ngọc" },
    subtitle: {
      en: "Painterly night pond · Glowing emerald eyes, arched tail & golden ripples",
      vi: "Hồ đêm xanh ngọc · Mèo đen mắt lục bước chạm mặt nước gợn sóng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["cat", "emerald", "pond", "ripples", "night", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="emerald-pond-cat" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "emerald-pond-cat",
      plateNo: "NO. 24",
    },
  },
  {
    id: "painting-tarot-sun-moon",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Celestial Tarot", vi: "Nhật Nguyệt Tarot" },
    subtitle: {
      en: "Woodcut engraving · 16 wavy solar rays, crescent profile & swirling clouds",
      vi: "Khắc gỗ Tarot cổ điển · Mặt trời 16 tia lửa, trăng khuyết & mây xoắn",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["tarot", "sun", "moon", "woodcut", "celestial", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="tarot-sun-moon" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "tarot-sun-moon",
      plateNo: "NO. 25",
    },
  },
  {
    id: "painting-cathedral-stained-glass",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Prism Rose Cathedral", vi: "Kính Màu Thánh Đường" },
    subtitle: {
      en: "Gothic stained glass · Golden rose window, glass lilies & prism light beams",
      vi: "Vòm kính màu Gothic · Hoa hồng vàng kim, hoa thủy tinh & tia cầu vồng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["cathedral", "stained-glass", "rose", "prism", "gothic", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="cathedral-stained-glass" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "cathedral-stained-glass",
      plateNo: "NO. 26",
    },
  },
  {
    id: "painting-wisteria-courtyard",
    category: "paintings",
    aspect: "4/3",
    isNew: true,
    title: { en: "Wisteria Courtyard", vi: "Hành Lang Tử Đằng" },
    subtitle: {
      en: "Upward eaves · Cobalt sky, swaying wisteria & sunlit lattice",
      vi: "Mái ngói cổ · Trời xanh coban, hoa tử đằng rũ & nắng sớm",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["wisteria", "courtyard", "eaves", "spring", "cobalt", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="wisteria-courtyard" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "wisteria-courtyard",
      plateNo: "NO. 15",
    },
  },
  {
    id: "painting-crimson-eaves-sunset",
    category: "paintings",
    aspect: "16/10",
    isNew: true,
    title: { en: "Crimson Maple Eaves", vi: "Mái Cổ Lá Đỏ Hoàng Hôn" },
    subtitle: {
      en: "Golden sunset · Backlit maple canopy, temple eaves & falling leaves",
      vi: "Hoàng hôn vàng rực · Lá phong đỏ ngược sáng & đèn đá cổ",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["maple", "autumn", "sunset", "crimson", "eaves", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="crimson-eaves-sunset" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "crimson-eaves-sunset",
      plateNo: "NO. 16",
    },
  },
  {
    id: "painting-ancient-sky-ruins",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Sunlit Sky Ruins", vi: "Cột Đá Cổ Đón Nắng" },
    subtitle: {
      en: "Morning ruins · Vine-draped columns, blue wildflowers & travelers",
      vi: "Cột đá cổ phủ dây leo · Đồi hoa xanh biếc & ánh bình minh",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["ruins", "columns", "vines", "morning", "sky", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="ancient-sky-ruins" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "ancient-sky-ruins",
      plateNo: "NO. 17",
    },
  },
  {
    id: "painting-crescent-cloud-sea",
    category: "paintings",
    aspect: "4/3",
    isNew: true,
    title: { en: "Crescent Starlit Sky", vi: "Trăng Khuyết Biển Mây" },
    subtitle: {
      en: "Abyssal night · Swirling silver clouds, crescent moon & meteors",
      vi: "Trời đêm đầy sao · Mây bạc xoáy, trăng khuyết & sao băng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["crescent", "moon", "stars", "clouds", "meteor", "night", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="crescent-cloud-sea" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "crescent-cloud-sea",
      plateNo: "NO. 18",
    },
  },
  {
    id: "painting-moebius-canyon-orrery",
    category: "paintings",
    aspect: "16/10",
    isNew: true,
    title: { en: "Moebius Canyon Orrery", vi: "Đài Thiên Văn Hẻm Núi" },
    subtitle: {
      en: "Ligne claire canyon · Turquoise chasm, stone bridge & rotating brass orrery",
      vi: "Hẻm núi đá đỏ · Cầu vòm, trạm gác & vòng thiên cầu đồng xoay",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["moebius", "canyon", "orrery", "observatory", "bridge", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="moebius-canyon-orrery" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "moebius-canyon-orrery",
      plateNo: "NO. 19",
    },
  },
  {
    id: "painting-rainy-neon-ramen",
    category: "paintings",
    aspect: "4/3",
    isNew: true,
    title: { en: "Midnight Ramen Alley", vi: "Hẻm Mì Đêm Mưa" },
    subtitle: {
      en: "Cozy rain alley · Swaying lanterns, steam, neon ripples & splash rain",
      vi: "Hẻm Tokyo đêm mưa · Đèn lồng đỏ, khói mì & bóng neon gợn sóng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["ramen", "neon", "rain", "alley", "lantern", "tokyo", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="rainy-neon-ramen" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "rainy-neon-ramen",
      plateNo: "NO. 20",
    },
  },
  {
    id: "painting-monochrome-rain-bridge",
    category: "paintings",
    aspect: "16/10",
    isNew: true,
    title: { en: "Long Way Home", vi: "Đường Dài Về Nhà" },
    subtitle: {
      en: "Monochrome noir · Arched bridge, umbrella & falling snow",
      vi: "Đơn sắc khắc gỗ · Cầu vòm Nhật, ô giấy & tuyết rơi",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["monochrome", "noir", "rain", "snow", "bridge", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="monochrome-rain-bridge" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "monochrome-rain-bridge",
      plateNo: "NO. 10",
    },
  },
  {
    id: "painting-sunlit-elf-glade",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Sunlit Forest Glade", vi: "Khu Rừng Nắng Xiên" },
    subtitle: {
      en: "Woodland clearing · God-rays, wildflowers & traveler",
      vi: "Rừng cổ thụ · Tia nắng xiên, hoa tím & lữ khách",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["forest", "glade", "sunbeams", "butterfly", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="sunlit-elf-glade" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "sunlit-elf-glade",
      plateNo: "NO. 11",
    },
  },
  {
    id: "painting-courtyard-sky-well",
    category: "paintings",
    aspect: "1/1",
    isNew: true,
    title: { en: "Spring Sky Well", vi: "Giếng Trời Hoa Đào" },
    subtitle: {
      en: "Octagonal eaves · Cobalt sky, sakura boughs & drifting petals",
      vi: "Giếng trời bát giác · Trời xanh, hoa anh đào & cánh rơi",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["courtyard", "skywell", "sakura", "spring", "eaves", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="courtyard-sky-well" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "courtyard-sky-well",
      plateNo: "NO. 12",
    },
  },
  {
    id: "painting-golden-blade-sanctum",
    category: "paintings",
    aspect: "4/5",
    isNew: true,
    title: { en: "Golden Blade Sanctum", vi: "Thánh Kiếm Ánh Kim" },
    subtitle: {
      en: "Obsidian chiaroscuro · Radiant blade, flare & rising embers",
      vi: "Nền đen huyền bí · Đại kiếm ánh kim, tia lóe & tro vàng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["blade", "sword", "golden", "sanctum", "embers", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="golden-blade-sanctum" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "golden-blade-sanctum",
      plateNo: "NO. 13",
    },
  },
  {
    id: "painting-moebius-isometric-isle",
    category: "paintings",
    aspect: "4/3",
    isNew: true,
    title: { en: "Moebius Lighthouse Isle", vi: "Đảo Hải Đăng Moebius" },
    subtitle: {
      en: "Ligne claire diorama · Striped lighthouse, whale shark & cloud pump",
      vi: "Đảo cắt lớp Isometric · Hải đăng, cá mập voi & bơm mây",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["moebius", "isometric", "lighthouse", "island", "whale-shark", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="moebius-isometric-isle" bitDepth="${bitDepth}" framed animated />`,
    descriptor: {
      kind: "painting",
      scene: "moebius-isometric-isle",
      plateNo: "NO. 14",
    },
  },
];

const SEA_TOWN_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "sea-town-riviera",
    category: "terrarium",
    aspect: "16/9",
    isNew: true,
    title: { en: "Riviera Sea Town", vi: "Đảo Biển Riviera Trưa" },
    subtitle: {
      en: "Interactive floating coastal island · Click lots to build terraced towers",
      vi: "Đảo biển nổi tương tác · Nhấn vào từng ô để xây tháp ven biển",
    },
    componentName: "PixelSeaTownCanvas",
    docsPath: "/docs/components/pixel-sea-town",
    tags: ["seatown", "island", "riviera", "coastal", "isometric", "interactive"],
    jsxSnippet: (bitDepth) =>
      `<PixelSeaTown styleTheme="riviera" timeOfDay="midday" bitDepth="${bitDepth}" interactive showControls />`,
    descriptor: { kind: "seatown", styleTheme: "riviera", timeOfDay: "midday" },
  },
  {
    id: "sea-town-sakura",
    category: "terrarium",
    aspect: "16/9",
    isNew: true,
    title: { en: "Sakura Coastal Sunset", vi: "Phố Biển Anh Đào Hoàng Hôn" },
    subtitle: {
      en: "Golden-hour cherry blossoms over emerald reef caustics & harbor boats",
      vi: "Hoàng hôn anh đào trên rạn san hô xanh ngọc & bến thuyền buồm",
    },
    componentName: "PixelSeaTownCanvas",
    docsPath: "/docs/components/pixel-sea-town",
    tags: ["seatown", "island", "sakura", "golden", "sunset", "interactive"],
    jsxSnippet: (bitDepth) =>
      `<PixelSeaTown styleTheme="sakura" timeOfDay="golden" bitDepth="${bitDepth}" interactive showControls />`,
    descriptor: { kind: "seatown", styleTheme: "sakura", timeOfDay: "golden" },
  },
  {
    id: "sea-town-cyclades",
    category: "terrarium",
    aspect: "16/9",
    isNew: true,
    title: { en: "Cyclades Morning Isle", vi: "Đảo Santorini Sáng" },
    subtitle: {
      en: "Whitewashed Aegean domes, azure roofs & circling morning gulls",
      vi: "Mái vòm trắng xanh Aegean, biển sáng & đàn hải âu lượn vòng",
    },
    componentName: "PixelSeaTownCanvas",
    docsPath: "/docs/components/pixel-sea-town",
    tags: ["seatown", "island", "cyclades", "santorini", "morning", "interactive"],
    jsxSnippet: (bitDepth) =>
      `<PixelSeaTown styleTheme="cyclades" timeOfDay="morning" bitDepth="${bitDepth}" interactive showControls />`,
    descriptor: { kind: "seatown", styleTheme: "cyclades", timeOfDay: "morning" },
  },
];

const TERRARIUM_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "pond-sunlit",
    category: "terrarium",
    isNew: true,
    title: { en: "Sunlit Pond Terrarium", vi: "Hồ Thủy Sinh Nắng Trưa" },
    subtitle: {
      en: "Sunbeams, caustics, leaping frogs & schooling Koi",
      vi: "Tia nắng xuyên nước, ếch nhảy & đàn cá Koi",
    },
    componentName: "PixelPondTerrariumCanvas",
    docsPath: "/docs/components/pixel-terrarium",
    tags: ["pond", "koi", "frog", "water", "sunlit"],
    jsxSnippet: (bitDepth) =>
      `<PixelPondTerrariumCanvas timeOfDay="sunlit" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "terrarium", timeOfDay: "sunlit" },
  },
  {
    id: "pond-golden",
    category: "terrarium",
    isNew: true,
    title: { en: "Golden Hour Pond", vi: "Hồ Cá Hoàng Hôn" },
    subtitle: {
      en: "Amber reflections across floating lily pads",
      vi: "Ánh chiều vàng ấm phản chiếu trên lá sen",
    },
    componentName: "PixelPondTerrariumCanvas",
    docsPath: "/docs/components/pixel-terrarium",
    tags: ["pond", "sunset", "golden", "koi"],
    jsxSnippet: (bitDepth) =>
      `<PixelPondTerrariumCanvas timeOfDay="golden" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "terrarium", timeOfDay: "golden" },
  },
  {
    id: "pond-dusk",
    category: "terrarium",
    isNew: true,
    title: { en: "Dusk Lantern Pond", vi: "Hồ Cá Chạng Vạng" },
    subtitle: {
      en: "Twilight indigo ripples and glowing bank lanterns",
      vi: "Sóng nước xanh chạng vạng & ánh đèn ven bờ",
    },
    componentName: "PixelPondTerrariumCanvas",
    docsPath: "/docs/components/pixel-terrarium",
    tags: ["pond", "dusk", "twilight", "lantern"],
    jsxSnippet: (bitDepth) =>
      `<PixelPondTerrariumCanvas timeOfDay="dusk" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "terrarium", timeOfDay: "dusk" },
  },
  {
    id: "pond-firefly-night",
    category: "terrarium",
    isNew: true,
    title: { en: "Firefly Night Pond", vi: "Hồ Cá Đêm Đom Đóm" },
    subtitle: {
      en: "Nocturnal fireflies drifting above moonlit water",
      vi: "Đàn đom đóm lấp lánh trên mặt hồ ánh trăng",
    },
    componentName: "PixelPondTerrariumCanvas",
    docsPath: "/docs/components/pixel-terrarium",
    tags: ["pond", "night", "firefly", "moonlight"],
    jsxSnippet: (bitDepth) =>
      `<PixelPondTerrariumCanvas timeOfDay="firefly-night" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "terrarium", timeOfDay: "firefly-night" },
  },
];

const SCENIC_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "scenic-sakura-canal",
    category: "scenic",
    isNew: true,
    title: { en: "Sakura Canal", vi: "Kênh Hoa Đào" },
    subtitle: {
      en: "Overarching cherry blossoms above a village canal",
      vi: "Vòm hoa anh đào soi bóng xuống dòng kênh cổ",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["sakura", "canal", "japan", "footer", "spring"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="sakura-canal" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "sakura-canal" },
  },
  {
    id: "scenic-koi-terrarium",
    category: "scenic",
    isNew: true,
    title: { en: "Koi Terrarium Backdrop", vi: "Ao Cá Terrarium" },
    subtitle: {
      en: "Sunlit aquatic diorama rendered as a wide backdrop",
      vi: "Tiểu cảnh ao cá nắng ấm dạng phong cảnh rộng",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["koi", "terrarium", "pond", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="koi-terrarium" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "koi-terrarium" },
  },
  {
    id: "scenic-autumn-bridge",
    category: "scenic",
    isNew: true,
    title: { en: "Autumn Bridge", vi: "Cầu Lá Đỏ" },
    subtitle: {
      en: "Kyoto vermilion bridge framed by drifting maple leaves",
      vi: "Cầu son Kyoto giữa rừng phong lá đỏ bay",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["autumn", "maple", "kyoto", "bridge", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="autumn-bridge" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "autumn-bridge" },
  },
  {
    id: "scenic-alpine-aurora",
    category: "scenic",
    isNew: true,
    title: { en: "Alpine Aurora", vi: "Cực Quang Bắc Âu" },
    subtitle: {
      en: "Nordic fjords glowing beneath emerald aurora curtains",
      vi: "Dãy núi tuyết Bắc Âu dưới dải cực quang ngọc lục bảo",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["aurora", "nordic", "mountain", "night", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="alpine-aurora" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "alpine-aurora" },
  },
  {
    id: "scenic-lantern-harbor",
    category: "scenic",
    isNew: true,
    title: { en: "Lantern Harbor", vi: "Bến Đèn Lồng" },
    subtitle: {
      en: "Twilight wooden pier with rising sky lanterns",
      vi: "Bến gỗ hoàng hôn & hàng đèn lồng bay lên trời",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["lantern", "harbor", "twilight", "water", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="lantern-harbor" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "lantern-harbor" },
  },
  {
    id: "scenic-meadow-sky",
    category: "scenic",
    title: { en: "Meadow Sky", vi: "Đồng Cỏ Mây" },
    subtitle: {
      en: "Rolling sunlit hills beneath drifting pixel clouds",
      vi: "Đồi cỏ xanh trải dài dưới tầng mây trôi êm",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["meadow", "sky", "clouds", "grass", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="meadow-sky" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "meadow-sky" },
  },
  {
    id: "scenic-sakura-pagoda",
    category: "scenic",
    title: { en: "Sakura Pagoda", vi: "Chùa Anh Đào" },
    subtitle: {
      en: "Tiered wooden pagoda framed by drifting pink petals",
      vi: "Ngôi chùa cổ giữa màn hoa anh đào rơi",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["sakura", "pagoda", "temple", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="sakura-pagoda" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "sakura-pagoda" },
  },
  {
    id: "scenic-night-cottage",
    category: "scenic",
    title: { en: "Ancient Night Temple", vi: "Cổ Tự Đêm" },
    subtitle: {
      en: "Grand illuminated temple reflected under a moonlit sky",
      vi: "Ngôi đền cổ rực đèn lồng dưới bầu trời đêm",
    },
    componentName: "PixelScenicCanvas",
    docsPath: "/docs/components/pixel-scenic-footer",
    tags: ["temple", "night", "lantern", "footer"],
    jsxSnippet: (bitDepth) =>
      `<PixelScenicCanvas variant="night-cottage" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "scenic", variant: "night-cottage" },
  },
];

/*
 * To add new museum paintings (e.g. NO. 10–14), prepend entries right at the
 * top of PAINTING_ITEMS below — counts, filters, search, and lightbox update
 * automatically without touching ImgGalleryPage.tsx.
 */
const PAINTING_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "painting-solar-cosmos",
    category: "paintings",
    aspect: "1/1",
    title: { en: "Solar Cosmos", vi: "Vũ Trụ Mặt Trời" },
    subtitle: {
      en: "Plasma corona · Bayer 4×4 procedural study",
      vi: "Nhật hoa plasma · Nghiên cứu Bayer 4×4",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["sun", "space", "cosmos", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="solar-cosmos" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "solar-cosmos", plateNo: "NO. 01" },
  },
  {
    id: "painting-lunar-orbit",
    category: "paintings",
    aspect: "1/1",
    title: { en: "Lunar Phase", vi: "Mặt Trăng Chuyển Pha" },
    subtitle: {
      en: "Rotating 3D sphere · Phase shadow & earthshine",
      vi: "Mặt cầu 3D xoay đều · Đổ bóng pha & ánh Trái Đất",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["moon", "orbit", "space", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="lunar-orbit" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "lunar-orbit", plateNo: "NO. 02" },
  },
  {
    id: "painting-saturn-rings",
    category: "paintings",
    aspect: "16/10",
    title: { en: "Saturn & Rings", vi: "Sao Thổ & Vành Đai" },
    subtitle: {
      en: "Ray-cast gas giant · Cassini gap & twin moons",
      vi: "Hành tinh khí 3D · Khe Cassini & hai vệ tinh",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["saturn", "rings", "space", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="saturn-rings" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "saturn-rings", plateNo: "NO. 03" },
  },
  {
    id: "painting-world-tree-star",
    category: "paintings",
    aspect: "4/5",
    title: { en: "World Tree", vi: "Cây Thế Giới" },
    subtitle: {
      en: "Mythic Yggdrasil · Roots cradling a living star",
      vi: "Yggdrasil thần thoại · Bộ rễ ôm ngôi sao sống",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["tree", "mythic", "star", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="world-tree-star" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "world-tree-star", plateNo: "NO. 04" },
  },
  {
    id: "painting-sky-island",
    category: "paintings",
    aspect: "16/10",
    title: { en: "Sky Island", vi: "Đảo Thiên Không" },
    subtitle: {
      en: "Floating sanctuary · Twin falls & sea of clouds",
      vi: "Đảo bay cổ tích · Thác đôi & biển mây nắng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["island", "sky", "waterfall", "clouds", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="sky-island" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "sky-island", plateNo: "NO. 05" },
  },
  {
    id: "painting-eclipse-citadel",
    category: "paintings",
    aspect: "4/3",
    title: { en: "Eclipse Citadel", vi: "Tháp Nhật Thực" },
    subtitle: {
      en: "Gothic spire silhouetted under a radiant eclipse",
      vi: "Tòa tháp cổ dưới vành nhật thực rực sáng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["eclipse", "citadel", "tower", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="eclipse-citadel" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "eclipse-citadel", plateNo: "NO. 06" },
  },
  {
    id: "painting-sunlit-ruins",
    category: "paintings",
    aspect: "4/3",
    title: { en: "Sunlit Ruins", vi: "Phế Tích Đón Nắng" },
    subtitle: {
      en: "Overgrown stone arches bathed in warm golden rays",
      vi: "Vòm đá phủ rêu tắm trong luồng nắng chiều vàng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["ruins", "sunlit", "stone", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="sunlit-ruins" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "sunlit-ruins", plateNo: "NO. 07" },
  },
  {
    id: "painting-hex-wave-orb",
    category: "paintings",
    aspect: "1/1",
    title: { en: "Hex Wave Orb", vi: "Cầu Sóng Lục Giác" },
    subtitle: {
      en: "Crystalline hexagonal sphere over rippled light",
      vi: "Quả cầu lục giác pha lê trên làn sóng ánh sáng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["orb", "hex", "wave", "abstract", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="hex-wave-orb" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "hex-wave-orb", plateNo: "NO. 08" },
  },
  {
    id: "painting-twin-horizon-sea",
    category: "paintings",
    aspect: "16/10",
    title: { en: "Sun & Moon Sea", vi: "Biển Nhật Nguyệt" },
    subtitle: {
      en: "Split-horizon ocean mirroring dawn and moonlight",
      vi: "Mặt biển đôi phản chiếu cùng lúc bình minh & ánh trăng",
    },
    componentName: "PixelPainting",
    docsPath: "/docs/components/pixel-painting",
    tags: ["sea", "ocean", "sun", "moon", "horizon", "painting"],
    jsxSnippet: (bitDepth) =>
      `<PixelPainting scene="twin-horizon-sea" bitDepth="${bitDepth}" framed animated />`,
    descriptor: { kind: "painting", scene: "twin-horizon-sea", plateNo: "NO. 09" },
  },
];

const WORLD_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "living-alpine-weather",
    category: "worlds",
    aspect: "3/4",
    title: { en: "Alpine Morning World", vi: "Thế Giới Núi Alpine" },
    subtitle: {
      en: "24-hour diurnal alpine sky & mountain cabin",
      vi: "Thẻ thế giới sống 24h với bầu trời núi sáng sớm",
    },
    componentName: "PixelWeatherWorld",
    docsPath: "/docs/components/pixel-living-card",
    tags: ["living", "alpine", "morning", "24h"],
    jsxSnippet: (bitDepth) =>
      `<PixelWeatherWorld defaultHour={8.5} weather="sunny" bitDepth="${bitDepth}" showWorldSwitcher={false} showScrubber />`,
    descriptor: {
      kind: "living-weather",
      defaultHour: 8.5,
      weather: "sunny",
      location: { en: "Alpine Morning", vi: "Sa Pa · Bình Minh" },
    },
  },
  {
    id: "living-sacred-tree",
    category: "worlds",
    aspect: "4/5",
    title: { en: "Sacred Tree Dusk", vi: "Cây Thần Hoàng Hôn" },
    subtitle: {
      en: "24-hour autumn sanctuary with swaying canopy",
      vi: "Tán cây mùa thu lung linh trong ánh hoàng hôn",
    },
    componentName: "PixelTreeCard",
    docsPath: "/docs/components/pixel-living-card",
    tags: ["living", "tree", "autumn", "dusk", "24h"],
    jsxSnippet: (bitDepth) =>
      `<PixelTreeCard defaultHour={17.5} season="autumn" bitDepth="${bitDepth}" showWorldSwitcher={false} showScrubber />`,
    descriptor: {
      kind: "living-tree",
      defaultHour: 17.5,
      season: "autumn",
      location: { en: "Sacred Dusk", vi: "Cây Thần · Hoàng Hôn" },
    },
  },
  {
    id: "living-celestial-sky",
    category: "worlds",
    aspect: "3/4",
    title: { en: "Celestial Starlight", vi: "Đêm Sao Thiên Văn" },
    subtitle: {
      en: "24-hour sun & moon observatory across night sky",
      vi: "Bầu trời thiên văn với trăng sao chuyển dịch 24h",
    },
    componentName: "PixelCelestialCard",
    docsPath: "/docs/components/pixel-living-card",
    tags: ["living", "celestial", "stars", "night", "24h"],
    jsxSnippet: (bitDepth) =>
      `<PixelCelestialCard defaultHour={22.5} bitDepth="${bitDepth}" showWorldSwitcher={false} showScrubber />`,
    descriptor: {
      kind: "living-celestial",
      defaultHour: 22.5,
      location: { en: "Celestial Night", vi: "Đêm Sao Thiên Văn" },
    },
  },
  {
    id: "living-bloom-garden",
    category: "worlds",
    aspect: "4/5",
    title: { en: "Bloom Garden Noon", vi: "Vườn Hoa Nở Rộ" },
    subtitle: {
      en: "24-hour spring meadow blooming with sunlight",
      vi: "Khu vườn mùa xuân bừng nở theo ánh mặt trời",
    },
    componentName: "PixelGardenCard",
    docsPath: "/docs/components/pixel-living-card",
    tags: ["living", "garden", "spring", "flowers", "24h"],
    jsxSnippet: (bitDepth) =>
      `<PixelGardenCard defaultHour={12.5} season="spring" bitDepth="${bitDepth}" showWorldSwitcher={false} showScrubber />`,
    descriptor: {
      kind: "living-garden",
      defaultHour: 12.5,
      season: "spring",
      location: { en: "Bloom Garden", vi: "Vườn Hoa Nở" },
    },
  },
  {
    id: "scene-meadow-sakura",
    category: "worlds",
    aspect: "16/10",
    title: { en: "Sakura Meadow Sunset", vi: "Đồng Cỏ Hoa Đào" },
    subtitle: {
      en: "Painterly meadow landscape at sunset with drifting petals",
      vi: "Đồng cỏ hoàng hôn kết hợp mưa cánh hoa anh đào",
    },
    componentName: "PixelScene",
    docsPath: "/docs/components/pixel-scene",
    tags: ["scene", "meadow", "sakura", "sunset"],
    jsxSnippet: (bitDepth) =>
      `<PixelScene scene="meadow" weather="sakura" timeOfDay="sunset" bitDepth="${bitDepth}" animated />`,
    descriptor: {
      kind: "scene",
      scene: "meadow",
      weather: "sakura",
      timeOfDay: "sunset",
    },
  },
  {
    id: "scene-cottage-sunny",
    category: "worlds",
    aspect: "16/9",
    title: { en: "Sunlit Valley Cottage", vi: "Nhà Gỗ Nắng Sớm" },
    subtitle: {
      en: "Cozy mountain cottage reflected in a clear daytime lake",
      vi: "Ngôi nhà gỗ ven hồ trong trẻo dưới nắng ban ngày",
    },
    componentName: "PixelScene",
    docsPath: "/docs/components/pixel-scene",
    tags: ["scene", "cottage", "sunny", "day"],
    jsxSnippet: (bitDepth) =>
      `<PixelScene scene="cottage" weather="sunny" timeOfDay="day" bitDepth="${bitDepth}" animated />`,
    descriptor: {
      kind: "scene",
      scene: "cottage",
      weather: "sunny",
      timeOfDay: "day",
    },
  },
  {
    id: "scene-castle-snow",
    category: "worlds",
    aspect: "4/3",
    title: { en: "Winter Night Castle", vi: "Lâu Đài Tuyết Đêm" },
    subtitle: {
      en: "Towering highland citadel under drifting nocturnal snow",
      vi: "Lâu đài đá sừng sững giữa màn tuyết rơi ban đêm",
    },
    componentName: "PixelScene",
    docsPath: "/docs/components/pixel-scene",
    tags: ["scene", "castle", "snow", "night", "winter"],
    jsxSnippet: (bitDepth) =>
      `<PixelScene scene="castle" weather="snow" timeOfDay="night" bitDepth="${bitDepth}" animated />`,
    descriptor: {
      kind: "scene",
      scene: "castle",
      weather: "snow",
      timeOfDay: "night",
    },
  },
  {
    id: "scene-cybercity-rain",
    category: "worlds",
    aspect: "16/10",
    title: { en: "Neon Cybercity Rain", vi: "Thành Phố Mưa Neon" },
    subtitle: {
      en: "Rain-soaked neon skyline shimmering in the night mist",
      vi: "Đô thị tương lai rực ánh neon trong cơn mưa đêm",
    },
    componentName: "PixelScene",
    docsPath: "/docs/components/pixel-scene",
    tags: ["scene", "cybercity", "neon", "rain", "night"],
    jsxSnippet: (bitDepth) =>
      `<PixelScene scene="cybercity" weather="rain" timeOfDay="night" bitDepth="${bitDepth}" animated />`,
    descriptor: {
      kind: "scene",
      scene: "cybercity",
      weather: "rain",
      timeOfDay: "night",
    },
  },
  {
    id: "iso-sunny",
    category: "worlds",
    aspect: "1/1",
    title: { en: "Floating Island · Sunny", vi: "Đảo Nổi · Nắng Đẹp" },
    subtitle: {
      en: "Ghibli-style isometric diorama with waterfall & cloud sea",
      vi: "Đảo bay isometric với thác nước & biển mây nắng",
    },
    componentName: "PixelIsometricWeather",
    docsPath: "/docs/components/pixel-isometric-weather",
    tags: ["isometric", "island", "sunny", "diorama"],
    jsxSnippet: (bitDepth) =>
      `<PixelIsometricWeather condition="sunny" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "isometric", condition: "sunny" },
  },
  {
    id: "iso-rain",
    category: "worlds",
    aspect: "4/3",
    title: { en: "Floating Island · Rain", vi: "Đảo Nổi · Mưa Rào" },
    subtitle: {
      en: "Soft rain curtains drifting past the glowing cottage",
      vi: "Cơn mưa mát lành phủ quanh ngôi nhà mái cong",
    },
    componentName: "PixelIsometricWeather",
    docsPath: "/docs/components/pixel-isometric-weather",
    tags: ["isometric", "island", "rain", "diorama"],
    jsxSnippet: (bitDepth) =>
      `<PixelIsometricWeather condition="rain" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "isometric", condition: "rain" },
  },
  {
    id: "iso-snow",
    category: "worlds",
    aspect: "1/1",
    title: { en: "Floating Island · Snow", vi: "Đảo Nổi · Tuyết Rơi" },
    subtitle: {
      en: "Frosty floating sanctuary dusted with drifting snow",
      vi: "Đảo nổi phủ tuyết trắng mịn bay theo gió lạnh",
    },
    componentName: "PixelIsometricWeather",
    docsPath: "/docs/components/pixel-isometric-weather",
    tags: ["isometric", "island", "snow", "winter"],
    jsxSnippet: (bitDepth) =>
      `<PixelIsometricWeather condition="snow" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "isometric", condition: "snow" },
  },
  {
    id: "iso-night",
    category: "worlds",
    aspect: "4/3",
    title: { en: "Floating Island · Night", vi: "Đảo Nổi · Đêm Trăng" },
    subtitle: {
      en: "Lantern-lit Tōrō shrine floating across starry clouds",
      vi: "Đảo thiêng thắp đèn lồng Tōrō giữa biển mây đêm",
    },
    componentName: "PixelIsometricWeather",
    docsPath: "/docs/components/pixel-isometric-weather",
    tags: ["isometric", "island", "night", "lantern"],
    jsxSnippet: (bitDepth) =>
      `<PixelIsometricWeather condition="night" bitDepth="${bitDepth}" animated />`,
    descriptor: { kind: "isometric", condition: "night" },
  },
];

const WEATHER_ITEMS: readonly ImgGalleryItem[] = [
  {
    id: "weather-sakura",
    category: "weather",
    aspect: "4/3",
    title: { en: "Sakura Breeze", vi: "Mưa Hoa Anh Đào" },
    subtitle: {
      en: "Drifting blossom petals over an alpine lake sky",
      vi: "Cánh hoa đào bay lả tả trên nền hồ núi mùa xuân",
    },
    componentName: "PixelWeather",
    docsPath: "/docs/components/pixel-weather",
    tags: ["weather", "sakura", "spring", "petals"],
    jsxSnippet: (bitDepth) =>
      `<PixelWeather weather="sakura" bitDepth="${bitDepth}" location="Kyoto" temperatureC={19} animated />`,
    descriptor: {
      kind: "weather",
      weather: "sakura",
      location: { en: "Kyoto", vi: "Kyoto" },
      temperatureC: 19,
    },
  },
  {
    id: "weather-rain",
    category: "weather",
    aspect: "4/3",
    title: { en: "Alpine Rain", vi: "Mưa Rào Núi Hồ" },
    subtitle: {
      en: "Slanted pixel rain streaks across misty mountain peaks",
      vi: "Hạt mưa chéo trên nền đỉnh núi mù sương",
    },
    componentName: "PixelWeather",
    docsPath: "/docs/components/pixel-weather",
    tags: ["weather", "rain", "mist"],
    jsxSnippet: (bitDepth) =>
      `<PixelWeather weather="rain" bitDepth="${bitDepth}" location="Da Lat" temperatureC={17} animated />`,
    descriptor: {
      kind: "weather",
      weather: "rain",
      location: { en: "Da Lat", vi: "Đà Lạt" },
      temperatureC: 17,
    },
  },
  {
    id: "weather-storm",
    category: "weather",
    aspect: "4/3",
    title: { en: "Thunderstorm", vi: "Giông Sét" },
    subtitle: {
      en: "Electric sky flashes illuminating brooding storm clouds",
      vi: "Tia chớp xé ngang tầng mây giông tối sầm",
    },
    componentName: "PixelWeather",
    docsPath: "/docs/components/pixel-weather",
    tags: ["weather", "storm", "lightning", "thunder"],
    jsxSnippet: (bitDepth) =>
      `<PixelWeather weather="storm" bitDepth="${bitDepth}" location="Hoi An" temperatureC={22} animated />`,
    descriptor: {
      kind: "weather",
      weather: "storm",
      location: { en: "Hoi An", vi: "Hội An" },
      temperatureC: 22,
    },
  },
  {
    id: "weather-snow",
    category: "weather",
    aspect: "4/3",
    title: { en: "Snowfall", vi: "Tuyết Rơi" },
    subtitle: {
      en: "Gentle winter flakes drifting down frosted alpine slopes",
      vi: "Bông tuyết rơi chậm phủ trắng sườn núi mùa đông",
    },
    componentName: "PixelWeather",
    docsPath: "/docs/components/pixel-weather",
    tags: ["weather", "snow", "winter"],
    jsxSnippet: (bitDepth) =>
      `<PixelWeather weather="snow" bitDepth="${bitDepth}" location="Sapporo" temperatureC={-3} animated />`,
    descriptor: {
      kind: "weather",
      weather: "snow",
      location: { en: "Sapporo", vi: "Sapporo" },
      temperatureC: -3,
    },
  },
  {
    id: "weather-night",
    category: "weather",
    aspect: "4/3",
    title: { en: "Starry Night", vi: "Đêm Đầy Sao" },
    subtitle: {
      en: "Clear crescent sky twinkling above calm mirrored water",
      vi: "Trăng lưỡi liềm & trời sao phản chiếu trên mặt hồ",
    },
    componentName: "PixelWeather",
    docsPath: "/docs/components/pixel-weather",
    tags: ["weather", "night", "stars", "moon"],
    jsxSnippet: (bitDepth) =>
      `<PixelWeather weather="night" bitDepth="${bitDepth}" location="Sa Pa" temperatureC={12} animated />`,
    descriptor: {
      kind: "weather",
      weather: "night",
      location: { en: "Sa Pa", vi: "Sa Pa" },
      temperatureC: 12,
    },
  },
];

/**
 * Curated display order for `/img` ("All" tab).
 * Opens above the fold with the two sharpest 640×360 showcase canvases
 * (`pond-sunlit` + `scenic-sakura-canal`), followed by the newly refined
 * museum paintings (NO. 10–20), signature scenics & night pond, classic
 * museum studies, 24h worlds/islands, and weather canvases.
 *
 * Any newly added entry placed in the group arrays above automatically
 * appends at the end if not listed here, so nothing is ever dropped.
 */
const CURATED_GALLERY_ORDER: readonly string[] = [
  // Row 1 (above the fold): Wave v0.20 islands + Pond Terrarium + new paintings
  "sea-town-riviera",
  "painting-hilltop-oak-cottage",
  "pond-sunlit",
  "painting-cathedral-stained-glass",
  // Row 2: interlocking rhythm mixing sea towns, new NO. 21–26 & flagships
  "painting-saturn-over-cumulus",
  "sea-town-sakura",
  "painting-lunar-bench-astronaut",
  "painting-emerald-pond-cat",
  // Row 3: Tarot + Cyclades + Sakura Canal + NO. 15–20
  "painting-tarot-sun-moon",
  "sea-town-cyclades",
  "scenic-sakura-canal",
  "painting-crimson-eaves-sunset",
  "painting-monochrome-rain-bridge",
  "living-alpine-weather",
  "painting-crescent-cloud-sea",
  "painting-courtyard-sky-well",
  "painting-sunlit-elf-glade",
  // Row 3–5: curated mix of paintings, living cards, dioramas & scenics
  "painting-rainy-neon-ramen",
  "living-sacred-tree",
  "painting-wisteria-courtyard",
  "iso-sunny",
  "painting-ancient-sky-ruins",
  "scenic-autumn-bridge",
  "painting-world-tree-star",
  "pond-firefly-night",
  "living-celestial-sky",
  "painting-moebius-isometric-isle",
  "painting-golden-blade-sanctum",
  "scenic-alpine-aurora",
  "painting-moebius-canyon-orrery",
  "living-bloom-garden",
  "scenic-koi-terrarium",
  "painting-twin-horizon-sea",
  "iso-night",
  "scenic-lantern-harbor",
  "painting-sky-island",
  "painting-saturn-rings",
  "weather-sakura",
  "painting-eclipse-citadel",
  "pond-golden",
  "painting-sunlit-ruins",
  "iso-snow",
  "scene-meadow-sakura",
  "painting-solar-cosmos",
  "pond-dusk",
  "painting-lunar-orbit",
  "weather-night",
  "painting-hex-wave-orb",
  "scene-cybercity-rain",
  "scenic-sakura-pagoda",
  "iso-rain",
  "scene-castle-snow",
  "scenic-night-cottage",
  "weather-rain",
  "scenic-meadow-sky",
  "scene-cottage-sunny",
  "weather-snow",
  "weather-storm",
];

const ALL_RAW_GALLERY_ITEMS: readonly ImgGalleryItem[] = [
  ...SEA_TOWN_ITEMS,
  ...NEW_PAINTING_ITEMS,
  ...TERRARIUM_ITEMS,
  ...SCENIC_ITEMS,
  ...PAINTING_ITEMS,
  ...WORLD_ITEMS,
  ...WEATHER_ITEMS,
];

function buildCuratedGalleryItems(
  items: readonly ImgGalleryItem[],
  order: readonly string[],
): readonly ImgGalleryItem[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const curated: ImgGalleryItem[] = [];
  const seen = new Set<string>();

  for (const id of order) {
    const found = byId.get(id);
    if (found && !seen.has(id)) {
      curated.push(found);
      seen.add(id);
    }
  }
  for (const item of items) {
    if (!seen.has(item.id)) {
      curated.push(item);
      seen.add(item.id);
    }
  }
  return curated;
}

/**
 * Single source of truth for `/img` animated pixel art gallery.
 * Add new artwork entries in their group array above — tabs, counts,
 * search, pagination, PNG export, and JSX snippets wire up automatically.
 */
/** Same subject shown again as another hour, weather, or cut of a painting already on the wall. */
const GALLERY_MERGED_AWAY = new Set<string>([
  "pond-golden",
  "pond-dusk",
  "pond-firefly-night",
  "sea-town-sakura",
  "iso-rain",
  "iso-snow",
  "iso-night",
  "weather-sakura",
  "weather-rain",
  "weather-snow",
  "scenic-koi-terrarium",
  "scenic-autumn-bridge",
  "scenic-alpine-aurora",
  "scenic-meadow-sky",
  "scenic-sakura-pagoda",
  "scenic-night-cottage",
  "painting-sunlit-ruins",
  "painting-saturn-rings",
  "living-alpine-weather",
  "living-sacred-tree",
  "living-celestial-sky",
  "living-bloom-garden",
]);

export const IMG_GALLERY_ITEMS: readonly ImgGalleryItem[] = buildCuratedGalleryItems(
  ALL_RAW_GALLERY_ITEMS.filter((item) => !GALLERY_MERGED_AWAY.has(item.id)),
  CURATED_GALLERY_ORDER.filter((id) => !GALLERY_MERGED_AWAY.has(id)),
);

export function countImgGalleryByFilter(filter: ImgGalleryFilter): number {
  if (filter === "all") return IMG_GALLERY_ITEMS.length;
  if (filter === "new") return IMG_GALLERY_ITEMS.filter((item) => item.isNew).length;
  return IMG_GALLERY_ITEMS.filter((item) => item.category === filter).length;
}
