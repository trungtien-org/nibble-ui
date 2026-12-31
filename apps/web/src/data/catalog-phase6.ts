import type { CatalogItem } from "./catalog";

export const PHASE6_BLOCKS: readonly CatalogItem[] = [
  {
    name: "pixel-living-card",
    title: "Pixel Living Card",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelLivingCard",
      "PixelWeatherWorld",
      "PixelTreeCard",
      "PixelCelestialCard",
      "PixelGardenCard",
    ],
    summary: {
      en: "Interactive 24-hour living pixel world cards (Alpine Weather, Sacred Tree, Celestial Sky, Bloom Garden) with real-time Bayer-dithered lighting scrubber and 8/16/32-bit modes.",
      vi: "Thẻ thế giới pixel sống 24 giờ (Thời tiết Núi, Cây Thần, Bầu Trời Thiên Văn, Vườn Hoa Nở) với thanh kéo thời gian thực phủ dither Bayer và hỗ trợ 8/16/32-bit.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "world / defaultWorld",
        type: '"alpine-weather" | "sacred-tree" | "celestial-sky" | "bloom-garden"',
        defaultValue: '"alpine-weather"',
        description: {
          en: "Selects which living 24-hour pixel diorama is rendered inside the card.",
          vi: "Chọn thế giới pixel 24 giờ được trình diễn bên trong thẻ.",
        },
      },
      {
        name: "hour / defaultHour",
        type: "number (0–24)",
        defaultValue: "9.5",
        description: {
          en: "Controls the sun/moon arc, sky palette, clouds, lanterns, and firefly lighting across 24 hours.",
          vi: "Điều khiển góc mặt trời/mặt trăng, màu bầu trời, mây, đèn lồng và đom đóm theo 24 giờ.",
        },
      },
      {
        name: "weather",
        type: '"sunny" | "cloudy" | "rain" | "snow" | "storm"',
        defaultValue: '"sunny"',
        description: {
          en: "Atmospheric weather overlay rendered across the alpine scene.",
          vi: "Hiệu ứng thời tiết khí quyển phủ lên cảnh sắc.",
        },
      },
      {
        name: "season",
        type: '"spring" | "summer" | "autumn" | "winter"',
        defaultValue: '"spring"',
        description: {
          en: "Seasonal foliage palette for Sacred Tree and Bloom Garden worlds.",
          vi: "Bảng màu tán lá theo mùa cho thế giới Cây Thần và Vườn Hoa.",
        },
      },
      {
        name: "bitDepth",
        type: '"8bit" | "16bit" | "32bit"',
        defaultValue: '"32bit"',
        description: {
          en: "Logical pixel canvas resolution (120×160, 180×240, or 240×320).",
          vi: "Độ phân giải canvas pixel logic (120×160, 180×240 hoặc 240×320).",
        },
      },
      {
        name: "showWorldSwitcher / showScrubber",
        type: "boolean",
        defaultValue: "true / true",
        description: {
          en: "Displays built-in world selector pills and the interactive 24-hour play/scrub bar.",
          vi: "Hiển thị thanh chuyển thế giới và thanh kéo/chạy tự động 24 giờ.",
        },
      },
      {
        name: "autoPlay / locale",
        type: 'boolean / "en" | "vi"',
        defaultValue: 'false / "en"',
        description: {
          en: "Continuously advances the 24-hour cycle and switches EN/VI labels.",
          vi: "Tự động tua chu kỳ 24 giờ và chuyển đổi nhãn song ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-scenic-footer",
    title: "Pixel Scenic Footer",
    kind: "block",
    isNew: true,
    exportsList: ["PixelScenicFooter", "PixelScenicCanvas"],
    summary: {
      en: "Animated 8/16/32/64-bit pixel-art scenic footer and canvas banner featuring 8 curated presets (Sakura Canal, Koi Terrarium, Autumn Bridge, Alpine Aurora, Lantern Harbor, Meadow Sky, Sakura Pagoda, and Night Cottage) with Bayer 4×4 dithering and newsletter signup.",
      vi: "Footer phong cảnh pixel động 8/16/32/64-bit gồm 8 preset tuyển chọn (Kênh Hoa Đào, Ao Cá Terrarium, Cầu Lá Đỏ, Cực Quang Bắc Âu, Bến Đèn Lồng, Đồng Cỏ Mây, Chùa Anh Đào, Cổ Tự Đêm) với phủ dither Bayer 4×4, form đăng ký bản tin và nút đổi cảnh trực tiếp.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "variant",
        type: '"meadow-sky" | "sakura-pagoda" | "night-cottage" | "sakura-canal" | "koi-terrarium" | "autumn-bridge" | "alpine-aurora" | "lantern-harbor"',
        defaultValue: '"sakura-pagoda"',
        description: {
          en: "Curated animated pixel landscape preset (8 scenes).",
          vi: "Bối cảnh phong cảnh pixel động được tuyển chọn (8 cảnh).",
        },
      },
      {
        name: "bitDepth",
        type: '"8bit" | "16bit" | "32bit" | "64bit"',
        defaultValue: '"32bit"',
        description: {
          en: "Switches canvas pixel density between 160×90, 288×162, 480×270, and 640×360.",
          vi: "Chuyển độ sâu pixel canvas giữa 160×90, 288×162, 480×270 và 640×360.",
        },
      },
      {
        name: "interactiveSwitcher",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Renders bottom controls to switch all 8 scenes and bit-depth presets live.",
          vi: "Hiển thị thanh nút đổi cả 8 bối cảnh và bit-depth ngay trên footer.",
        },
      },
      {
        name: "showNewsletter / onSubscribe",
        type: "boolean / (email: string) => void",
        defaultValue: "true / undefined",
        description: {
          en: "Enables the validated newsletter email signup bar and callback.",
          vi: "Bật/tắt ô đăng ký bản tin có kiểm tra email hợp lệ.",
        },
      },
      {
        name: "columns / navLinks / socialLinks",
        type: "FooterColumn[] / Link[] / SocialLink[]",
        defaultValue: "curated defaults",
        description: {
          en: "Customizable navigation columns, quick links, and crisp pixel social icons.",
          vi: "Tùy chỉnh các cột liên kết, điều hướng nhanh và icon mạng xã hội pixel.",
        },
      },
      {
        name: "animated / locale",
        type: 'boolean / "en" | "vi"',
        defaultValue: 'true / "en"',
        description: {
          en: "Controls 60fps Canvas 2D motion (honors reduced motion) and EN/VI copy.",
          vi: "Bật/tắt hoạt ảnh Canvas 2D 60fps (tự tôn trọng reduced motion) và ngôn ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-terrarium",
    title: "Pixel Pond Terrarium",
    kind: "block",
    isNew: true,
    exportsList: ["PixelPondTerrarium", "PixelPondTerrariumCanvas"],
    summary: {
      en: "Interactive living pixel-art pond terrarium with Bayer 4×4 dithering, 8/16/32/64-bit scaling, 4 time-of-day moods (Sunlit, Golden, Dusk, Firefly), leaping frogs, darting Koi, schooling Medaka, butterflies, ripples, feeding pellets, and bilingual EN/VI controls.",
      vi: "Hồ thủy sinh pixel tương tác với phủ dither Bayer 4×4, độ phân giải 8/16/32/64-bit, 4 chế độ ánh sáng (Nắng trưa, Hoàng hôn, Chạng vạng, Đêm đom đóm), ếch nhảy, cá Koi, đàn Medaka, bướm, sóng nước, cho ăn và điều khiển song ngữ EN/VI.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "bitDepth / defaultBitDepth",
        type: '"8bit" | "16bit" | "32bit" | "64bit"',
        defaultValue: '"64bit"',
        description: {
          en: "Pixel resolution preset from 160×90 (8-BIT) up to 640×360 (64-BIT).",
          vi: "Độ phân giải pixel từ 160×90 (8-BIT) đến 640×360 (64-BIT).",
        },
      },
      {
        name: "timeOfDay / defaultTimeOfDay",
        type: '"sunlit" | "golden" | "dusk" | "firefly-night"',
        defaultValue: '"sunlit"',
        description: {
          en: "Lighting mood with dynamic sunbeams, caustics, lantern glow, and fireflies.",
          vi: "Chế độ ánh sáng với tia nắng, caustic, ánh đèn đá và đom đóm ban đêm.",
        },
      },
      {
        name: "tool / defaultTool",
        type: '"ripple" | "feed" | "leap"',
        defaultValue: '"ripple"',
        description: {
          en: "Click/keyboard interaction tool: ripple water, drop food pellets, or make frogs leap.",
          vi: "Công cụ tương tác khi nhấn: tạo sóng, thả thức ăn hoặc làm ếch nhảy.",
        },
      },
      {
        name: "interactive / showControls",
        type: "boolean / boolean",
        defaultValue: "true / true",
        description: {
          en: "Enables pond pointer/keyboard interactions and toggles the control toolbar.",
          vi: "Bật tương tác chuột/bàn phím trên mặt hồ và ẩn/hiện thanh công cụ điều khiển.",
        },
      },
      {
        name: "animated / locale",
        type: 'boolean / "en" | "vi"',
        defaultValue: 'true / "en"',
        description: {
          en: "Controls Canvas 2D animation (respects reduced motion) and EN/VI copy.",
          vi: "Bật/tắt chuyển động Canvas 2D (tôn trọng reduced motion) và ngôn ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-sea-town",
    title: "Pixel Sea Town",
    kind: "block",
    isNew: true,
    exportsList: ["PixelSeaTown", "PixelSeaTownCanvas"],
    summary: {
      en: "Interactive floating coastal island city block in 3/4 isometric pixel art featuring 640×360 64-bit rendering, Bayer 4×4 dithering, emerald shallow reefs with dynamic caustics, three instant architectural styles (Riviera, Cyclades, Sakura), four lighting presets, click-to-build terraced towers, gliding sailboats, circling seagulls, harbor reflections, and bilingual EN/VI controls.",
      vi: "Đảo biển nổi pixel tương tác góc nhìn 3/4 isometric với chuẩn 64-bit 640×360, phủ dither Bayer 4×4, rạn san hô xanh ngọc có ánh nước caustic, 3 phong cách kiến trúc (Riviera, Cyclades, Sakura), 4 thời điểm ánh sáng, bấm xây/hạ tầng tháp, thuyền buồm, hải âu và điều khiển song ngữ EN/VI.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "styleTheme / defaultStyleTheme",
        type: '"riviera" | "cyclades" | "sakura"',
        defaultValue: '"riviera"',
        description: {
          en: "Architectural style preset for island terraces, roofs, flora, and harbor.",
          vi: "Phong cách kiến trúc của đảo, mái nhà, cây cối và bến cảng.",
        },
      },
      {
        name: "timeOfDay / defaultTimeOfDay",
        type: '"morning" | "midday" | "golden" | "lantern-night"',
        defaultValue: '"midday"',
        description: {
          en: "Atmospheric lighting mood across sky, water reflections, and harbor lanterns.",
          vi: "Thời điểm ánh sáng trên bầu trời, mặt biển phản chiếu và đèn cảng.",
        },
      },
      {
        name: "bitDepth / defaultBitDepth",
        type: '"8bit" | "16bit" | "32bit" | "64bit"',
        defaultValue: '"64bit"',
        description: {
          en: "Pixel resolution preset from 160×90 (8-BIT) up to 640×360 (64-BIT).",
          vi: "Độ phân giải pixel từ 160×90 (8-BIT) đến 640×360 (64-BIT).",
        },
      },
      {
        name: "interactive / showControls",
        type: "boolean / boolean",
        defaultValue: "true / true",
        description: {
          en: "Enables clicking island lots to build/lower terraced towers and shows the toolbar.",
          vi: "Bật tương tác bấm lên các ô đảo để xây/hạ tầng nhà và ẩn/hiện thanh công cụ.",
        },
      },
      {
        name: "animated / locale",
        type: 'boolean / "en" | "vi"',
        defaultValue: 'true / "en"',
        description: {
          en: "Controls Canvas 2D motion (respects reduced motion) and EN/VI copy.",
          vi: "Bật/tắt chuyển động Canvas 2D (tôn trọng reduced motion) và ngôn ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-vfx-studio",
    title: "Pixel VFX Studio",
    kind: "block",
    isNew: true,
    exportsList: ["PixelVfxStudio", "PixelVfxCanvas", "renderPixelVfxFrame"],
    summary: {
      en: "Deterministic seeded pixel VFX sprite-sheet studio (16 effects across Elements, Combat, Arcane & Arcade) with a 6-stage procedural pipeline, strip/grid PNG export, and Aseprite-compatible JSON atlas.",
      vi: "Studio tạo hiệu ứng VFX pixel theo seed (16 hiệu ứng qua 4 nhóm Nguyên tố, Chiến đấu, Phép thuật & Arcade) kèm pipeline 6 bước, xuất sprite-sheet PNG strip/grid và Aseprite JSON atlas.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "defaultEffect",
        type: '"fusion-core" | "fire" | "smoke" | "water-splash" | "frost-nova" | "lightning-strike" | "sparks" | "explosion" | "slash-arc" | "magic" | "black-hole" | "arcane-portal" | "healing-ring" | "coin-burst" | "confetti-pop" | "glitch-wipe"',
        defaultValue: '"fusion-core"',
        description: {
          en: "Initial procedural VFX simulation preset (16 total across 4 categories).",
          vi: "Hiệu ứng mô phỏng VFX khởi tạo mặc định (đủ 16 hiệu ứng thuộc 4 nhóm).",
        },
      },
      {
        name: "defaultPalette",
        type: '"plasma" | "amber" | "cyan" | "magenta" | "emerald" | "ash"',
        defaultValue: '"plasma"',
        description: {
          en: "Hue-shifted color ramp used in the Colorize pipeline stage.",
          vi: "Bảng dải màu chuyển sắc dùng trong bước Colorize.",
        },
      },
      {
        name: "defaultSeed",
        type: "number",
        defaultValue: "42",
        description: {
          en: "Deterministic RNG seed so identical settings always yield identical sprite sheets.",
          vi: "Seed ngẫu nhiên xác định giúp cùng tham số luôn tạo đúng sprite sheet giống nhau.",
        },
      },
      {
        name: "defaultFrameSize / defaultFrames / defaultFps",
        type: "24|32|48|64 / 6|8|12|16 / 8|12|24",
        defaultValue: "32 / 8 / 12",
        description: {
          en: "Controls per-frame resolution, animation loop frame count, and playback rate.",
          vi: "Điều khiển kích thước mỗi frame, số lượng frame lặp và tốc độ phát FPS.",
        },
      },
      {
        name: "showPipeline",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows the 6-stage visual node breakdown (Source → Distort → Colorize → Bloom → Outline → Posterize).",
          vi: "Hiện sơ đồ 6 bước xử lý (Source → Distort → Colorize → Bloom → Outline → Posterize).",
        },
      },
      {
        name: "onExport / onExportAtlas / locale",
        type: 'callback / callback / "en" | "vi"',
        defaultValue: 'undefined / undefined / "en"',
        description: {
          en: "Receives exported PNG dataUrl or Aseprite-compatible JSON atlas + metadata; switches EN/VI UI copy.",
          vi: "Nhận dataUrl ảnh PNG hoặc JSON atlas chuẩn Aseprite kèm metadata; hỗ trợ song ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-isometric-weather",
    title: "Pixel Isometric Weather",
    kind: "block",
    isNew: true,
    exportsList: ["PixelIsometricWeather"],
    summary: {
      en: "64-bit Studio Ghibli-inspired floating isometric pixel island weather diorama with cascading waterfall, curved-roof cottage, seasonal swaying trees, Tōrō lantern, volumetric cloud sea, hourly curve, and 5-day forecast.",
      vi: "Sa bàn thời tiết đảo nổi isometric 64-bit cảm hứng Ghibli với thác nước đổ xuống biển mây, nhà gỗ mái cong, cây đung đưa theo mùa, đèn Tōrō, biểu đồ nhiệt độ theo giờ và dự báo 5 ngày.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "condition / defaultCondition",
        type: '"sunny" | "cloudy" | "rain" | "snow" | "night"',
        defaultValue: '"sunny"',
        description: {
          en: "Active weather atmosphere rendered on the floating isometric island.",
          vi: "Điều kiện thời tiết hiển thị trên hòn đảo nổi isometric.",
        },
      },
      {
        name: "bitDepth",
        type: '"8bit" | "16bit" | "32bit" | "64bit"',
        defaultValue: '"64bit"',
        description: {
          en: "Logical pixel rendering resolution up to crisp 64-BIT HD.",
          vi: "Độ phân giải pixel logic lên tới chuẩn 64-BIT sắc nét.",
        },
      },
      {
        name: "location / temperatureC / humidity / windKmh",
        type: "string / number",
        defaultValue: "condition preset",
        description: {
          en: "Optional overrides for city label and live telemetry stats.",
          vi: "Tùy chỉnh tên địa điểm, nhiệt độ, độ ẩm và tốc độ gió.",
        },
      },
      {
        name: "hourly / forecast",
        type: "HourlyPoint[] / ForecastDay[]",
        defaultValue: "preset data",
        description: {
          en: "Custom hourly curve series and 5-day forecast entries.",
          vi: "Dữ liệu tùy biến cho biểu đồ giờ và dự báo 5 ngày.",
        },
      },
      {
        name: "interactive / animated / locale",
        type: 'boolean / boolean / "en" | "vi"',
        defaultValue: 'true / true / "en"',
        description: {
          en: "Enables weather condition chips, live Canvas motion, and EN/VI copy.",
          vi: "Bật nút chuyển thời tiết, hoạt ảnh đảo nổi và nhãn song ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-painting",
    title: "Pixel Painting",
    kind: "block",
    isNew: true,
    exportsList: ["PixelPainting"],
    summary: {
      en: "Museum-framed 64-bit animated pixel art gallery featuring 26 Bayer 4×4 procedural paintings including Solar Cosmos, Lunar Phase, Saturn & Rings, World Tree, Sky Island, Eclipse Citadel, Sunlit Ruins, Hex Wave Orb, Sun & Moon Sea, Long Way Home, Sunlit Forest Glade, Spring Sky Well, Golden Blade Sanctum, Moebius Lighthouse Isle, Wisteria Courtyard, Crimson Maple Eaves, Sunlit Sky Ruins, Crescent Starlit Sky, Moebius Canyon Orrery, Midnight Ramen Alley, Moonlit Oak Cottage, Moonlit Bench, Saturn Over Cumulus, Emerald Pond Cat, Celestial Tarot, and Prism Rose Cathedral.",
      vi: "Bộ sưu tập 26 tranh pixel động 64-bit đóng khung bảo tàng vẽ bằng Bayer 4×4 gồm Vũ Trụ Mặt Trời, Mặt Trăng Chuyển Pha, Sao Thổ & Vành Đai, Cây Thế Giới, Đảo Thiên Không, Tháp Nhật Thực, Phế Tích Đón Nắng, Cầu Sóng Lục Giác, Biển Nhật Nguyệt, Đường Dài Về Nhà, Khu Rừng Nắng Xiên, Giếng Trời Hoa Đào, Thánh Kiếm Ánh Kim, Đảo Hải Đăng Moebius, Hành Lang Tử Đằng, Mái Cổ Lá Đỏ Hoàng Hôn, Cột Đá Cổ Đón Nắng, Trăng Khuyết Biển Mây, Đài Thiên Văn Hẻm Núi, Hẻm Mì Đêm Mưa, Nhà Nhỏ Dưới Cây Sồi, Ghế Đá Mặt Trăng, Sao Thổ Trên Biển Mây, Mèo Đen Trên Mặt Nước Ngọc, Nhật Nguyệt Tarot và Kính Màu Thánh Đường.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "scene / defaultScene",
        type: '"solar-cosmos" | "lunar-orbit" | "saturn-rings" | "world-tree-star" | "sky-island" | "eclipse-citadel" | "sunlit-ruins" | "hex-wave-orb" | "twin-horizon-sea" | "monochrome-rain-bridge" | "sunlit-elf-glade" | "courtyard-sky-well" | "golden-blade-sanctum" | "moebius-isometric-isle" | "wisteria-courtyard" | "crimson-eaves-sunset" | "ancient-sky-ruins" | "crescent-cloud-sea" | "moebius-canyon-orrery" | "rainy-neon-ramen" | "hilltop-oak-cottage" | "lunar-bench-astronaut" | "saturn-over-cumulus" | "emerald-pond-cat" | "tarot-sun-moon" | "cathedral-stained-glass"',
        defaultValue: '"solar-cosmos"',
        description: {
          en: "Selects which of the 26 museum study canvases is displayed.",
          vi: "Chọn 1 trong 26 tác phẩm tranh pixel động được trưng bày.",
        },
      },
      {
        name: "bitDepth / defaultBitDepth",
        type: '"8bit" | "16bit" | "32bit" | "64bit"',
        defaultValue: '"64bit"',
        description: {
          en: "Pixel granularity of the painting canvas (8-BIT through 64-BIT HD).",
          vi: "Độ mịn pixel của bức tranh (từ 8-BIT đến 64-BIT HD).",
        },
      },
      {
        name: "framed",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Wraps the painting in a beveled museum mat frame with title plaque.",
          vi: "Bọc bức tranh trong khung viền bảo tàng kèm biển tên tác phẩm.",
        },
      },
      {
        name: "interactiveSwitcher",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows built-in controls to cycle scenes and bit-depth resolutions.",
          vi: "Hiển thị thanh nút đổi tranh và độ phân giải 8/16/32-bit.",
        },
      },
      {
        name: "animated / locale",
        type: 'boolean / "en" | "vi"',
        defaultValue: 'true / "en"',
        description: {
          en: "Toggles continuous animation (respects reduced motion) and EN/VI plaque copy.",
          vi: "Bật/tắt chuyển động tranh và nội dung biển tên song ngữ EN/VI.",
        },
      },
    ],
  },
];
