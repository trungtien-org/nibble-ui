import type { CatalogItem } from "./catalog";

export const PHASE7_BLOCKS: readonly CatalogItem[] = [
  {
    name: "pixel-scene-composer",
    title: "Pixel Scene Composer",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelSceneComposer",
      "PixelComposedScene",
      "COMPOSER_PRESETS",
      "COMPOSER_BACKDROPS",
      "COMPOSER_WEATHERS",
      "exportComposedScenePng",
      "buildComposedSceneJsx",
    ],
    summary: {
      en: "Interactive drag-and-drop living pixel art studio uniting 62 animated 32px/64px stamps, 24h Bayer-dithered lighting, 4 backdrops, 5 weather overlays, 6 presets, and 1-click HD PNG / React JSX export.",
      vi: "Xưởng kéo-thả ghép tranh pixel sống 60fps gồm 62 mảnh ghép 32px/64px, ánh sáng dither Bayer 24h, 4 nền cảnh, 5 thời tiết, 6 preset có sẵn và xuất ảnh PNG HD / mã React JSX 1-click.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "defaultPreset",
        type: '"alpine-cabin" | "sakura-shrine" | "starry-lighthouse" | "sunlit-garden" | "koi-karst-garden" | "coastal-lantern-lane"',
        defaultValue: '"alpine-cabin"',
        description: {
          en: "Loads one of 6 curated multi-layer living pixel scene presets on mount.",
          vi: "Nạp một trong 6 bức tranh mẫu nhiều lớp khi khởi tạo.",
        },
      },
      {
        name: "defaultBackdrop",
        type: '"alpine-lake" | "sakura-meadow" | "starry-sea" | "forest-valley"',
        defaultValue: "preset backdrop",
        description: {
          en: "Selects the 24-hour Bayer-dithered sky, horizon, and water backdrop.",
          vi: "Chọn lớp nền bầu trời, núi và mặt nước dither Bayer 24 giờ.",
        },
      },
      {
        name: "defaultHour",
        type: "number (0–24)",
        defaultValue: "17.5",
        description: {
          en: "Controls sun/moon arc, sky palette, lake reflections, and night glow emissions.",
          vi: "Điều khiển quỹ đạo mặt trời/trăng, màu trời, bóng phản chiếu hồ và đèn đêm.",
        },
      },
      {
        name: "defaultWeather",
        type: '"clear" | "rain" | "snow" | "sakura" | "fireflies"',
        defaultValue: "preset weather",
        description: {
          en: "Atmospheric particle overlay rendered over the composed scene.",
          vi: "Hiệu ứng hạt thời tiết phủ lên bức tranh sống.",
        },
      },
      {
        name: "defaultResolution",
        type: "32 | 64",
        defaultValue: "64",
        description: {
          en: "Canvas resolution mode: 32 (320×180 crisp retro) or 64 (640×360 HD pixel art).",
          vi: "Độ phân giải canvas: 32 (320×180 cổ điển) hoặc 64 (640×360 HD 64-BIT).",
        },
      },
      {
        name: "onSceneChange / animated / locale",
        type: 'callback / boolean / "en" | "vi"',
        defaultValue: 'undefined / true / "en"',
        description: {
          en: "Emits live scene state updates, toggles 60fps rAF motion, and switches EN/VI studio labels.",
          vi: "Nhận trạng thái cảnh khi người dùng kéo thả, bật/tắt 60fps và đổi nhãn song ngữ EN/VI.",
        },
      },
    ],
  },
  {
    name: "pixel-stamp",
    title: "Pixel Stamp Library",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelStamp",
      "PixelStampGallery",
      "exportStampPng",
      "PIXEL_STAMP_CATALOG",
      "PIXEL_STAMP_CATEGORIES",
      "getPixelStampMeta",
    ],
    summary: {
      en: "Library of 72 standalone animated 32px/64px Bayer-dithered pixel art stamps across 10 categories with 24-hour diurnal lighting, automatic night glow, and transparent PNG export.",
      vi: "Kho 62 mảnh ghép pixel art 32px/64px Bayer-dither động chia làm 10 danh mục, tự đổi ánh sáng ngày/đêm, phát sáng ban đêm và xuất PNG nền trong suốt.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-muted", "--nb-border", "--nb-accent"],
    props: [
      {
        name: "stamp",
        type: "PixelStampId (72 assets)",
        defaultValue: "required",
        description: {
          en: "Selects which of the 72 stamps (mountains, fish, paths, celestial, trees, flowers, buildings, terrain, critters, atmosphere) to render.",
          vi: "Chọn một trong 72 mảnh pixel (núi, cá, đường, bầu trời, cây, hoa, nhà cửa, địa hình, sinh vật, khí quyển).",
        },
      },
      {
        name: "resolution",
        type: "32 | 64",
        defaultValue: "64",
        description: {
          en: "Internal pixel-art grid resolution (32px retro or 64px detailed).",
          vi: "Độ phân giải lưới pixel nội bộ (32px cổ điển hoặc 64px chi tiết cao).",
        },
      },
      {
        name: "size",
        type: "number",
        defaultValue: "64",
        description: {
          en: "Rendered square CSS pixel dimensions of the stamp canvas.",
          vi: "Kích thước vuông hiển thị theo CSS pixel.",
        },
      },
      {
        name: "hour",
        type: "number (0–24)",
        defaultValue: "11",
        description: {
          en: "Shifts diurnal tint and triggers warm lantern/cabin/firefly glow emissions at dusk and night.",
          vi: "Chuyển tông ánh sáng theo giờ và bật hiệu ứng phát sáng đèn lồng, nhà gỗ, đom đóm về đêm.",
        },
      },
      {
        name: "flipX / animated / interactive",
        type: "boolean",
        defaultValue: "false / true / false",
        description: {
          en: "Mirrors horizontally, runs ambient motion (respects reduced motion), and adds hover lift.",
          vi: "Lật ngang, chạy hoạt ảnh mượt (tôn trọng reduced motion) và thêm hiệu ứng nhấc nhẹ khi hover.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Language for accessible aria-labels, tooltips, and PixelStampGallery UI.",
          vi: "Ngôn ngữ cho aria-label, chú thích và toàn bộ giao diện PixelStampGallery.",
        },
      },
    ],
  },
  {
    name: "pixel-stamp-sprite",
    title: "Pixel Stamp Sprite",
    kind: "block",
    isNew: true,
    exportsList: ["PixelStampSprite", "exportStampTransparentPng", "downloadStampTransparentPng"],
    summary: {
      en: "Drop any of the 72 transparent animated stamps into a page with <PixelStampSprite />, including 64/256/512 PNG export.",
      vi: "Nhúng bất kỳ mảnh nào trong 62 mảnh ghép nền trong suốt bằng <PixelStampSprite />, kèm tải PNG 64/256/512.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-border"],
    props: [
      {
        name: "id",
        type: "PixelStampId (72 assets)",
        defaultValue: "required",
        description: {
          en: "Which reusable stamp to draw on a transparent canvas.",
          vi: "Mảnh ghép cần vẽ trên canvas nền trong suốt.",
        },
      },
      {
        name: "size / hour / animated / flipX",
        type: "number / number / boolean / boolean",
        defaultValue: "96 / 11 / true / false",
        description: {
          en: "Display size, 24-hour lighting, viewport-paused motion, and horizontal mirror.",
          vi: "Kích thước hiển thị, ánh sáng 24 giờ, chuyển động tự dừng khi khuất màn hình, và lật ngang.",
        },
      },
    ],
  },
];
