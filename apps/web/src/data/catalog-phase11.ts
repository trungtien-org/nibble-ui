import type { CatalogItem } from "./catalog";

export const PHASE11_BLOCKS: readonly CatalogItem[] = [
  {
    name: "pixel-sprite-editor",
    title: "Pixel Sprite Editor",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelSpriteEditor",
      "SPRITE_EDITOR_PALETTES",
      "createStarterFrames",
      "floodFillPixels",
      "buildSpriteSvg",
      "buildPixelSpriteJsx",
      "buildAsepriteJson",
      "buildSpritePngDataUrl",
    ],
    summary: {
      en: "Interactive browser pixel sprite editor with 8×8, 16×16, and 32×32 grids, up to 4 animation frames, BFS flood-fill bucket, mirror X, undo/redo, 4 curated palettes, and PNG/SVG/Aseprite JSON/JSX export.",
      vi: "Trình vẽ pixel sprite ngay trên trình duyệt với lưới 8×8, 16×16, 32×32, tối đa 4 frame hoạt ảnh, đổ màu BFS, lật gương X, hoàn tác/làm lại, 4 bảng màu và xuất PNG/SVG/Aseprite JSON/JSX.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: [
      "--nb-bg",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
      "--nb-accent-fg",
    ],
    props: [
      {
        name: "defaultSize",
        type: "8 | 16 | 32",
        defaultValue: "16",
        description: {
          en: "Initial sprite grid resolution.",
          vi: "Độ phân giải lưới pixel khởi tạo.",
        },
      },
      {
        name: "defaultStarter",
        type: '"heart" | "potion" | "sword"',
        defaultValue: '"heart"',
        description: {
          en: "Preloaded starter sprite template for instant editing.",
          vi: "Mẫu sprite có sẵn khi mở trình vẽ để chỉnh sửa ngay.",
        },
      },
      {
        name: "defaultPalette",
        type: '"pico8" | "gameboy" | "pastel" | "cyber"',
        defaultValue: '"pico8"',
        description: {
          en: "Initial curated color palette.",
          vi: "Bảng màu pixel mặc định ban đầu.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Switches toolbar labels, hints, and export messages between EN and VI.",
          vi: "Chuyển toàn bộ nhãn công cụ, gợi ý và thông báo xuất file giữa EN/VI.",
        },
      },
      {
        name: "onChange",
        type: "(frames: (string | null)[][], size: SpriteEditorGridSize) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires whenever sprite pixels or animation frames are updated.",
          vi: "Callback gọi lại mỗi khi pixel hoặc frame hoạt ảnh thay đổi.",
        },
      },
    ],
  },
  {
    name: "pixel-sound-studio",
    title: "Pixel Sound Studio",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelSoundStudio",
      "SOUND_STUDIO_PRESETS",
      "playSynthParams",
      "buildSynthJsSnippet",
    ],
    summary: {
      en: "Zero-asset 8-bit Web Audio API synthesizer with square, triangle, sawtooth, and noise waveforms, 8 classic SFX presets, pitch sweep sliders, live 60fps pixel oscilloscope canvas, randomizer, and copyable JS snippet.",
      vi: "Bộ tổng hợp âm thanh 8-bit Web Audio không cần asset với sóng square/triangle/sawtooth/noise, 8 preset SFX kinh điển, kéo tần số quét pitch, màn dao động ký pixel 60fps, tạo ngẫu nhiên và chép code JS.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: [
      "--nb-bg",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
      "--nb-accent-fg",
    ],
    props: [
      {
        name: "defaultPreset",
        type: '"jump" | "coin" | "laser" | "explosion" | "powerup" | "hit" | "confirm" | "blip"',
        defaultValue: '"coin"',
        description: {
          en: "Initial retro game SFX preset loaded on mount.",
          vi: "Preset âm thanh retro được nạp mặc định khi khởi tạo.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "Switches waveforms, presets, and parameter labels between EN and VI.",
          vi: "Chuyển nhãn dạng sóng, preset và thanh chỉnh tham số giữa EN/VI.",
        },
      },
      {
        name: "onPlay",
        type: "(params: SynthParams) => void",
        defaultValue: "undefined",
        description: {
          en: "Optional callback triggered whenever a sound effect is auditioned.",
          vi: "Callback tùy chọn gọi khi người dùng bấm phát thử hiệu ứng.",
        },
      },
    ],
  },
  {
    name: "pixel-focus-timer",
    title: "Pixel Focus Timer",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelFocusTimer",
      "DEFAULT_FOCUS_DURATIONS",
      "formatTimerSeconds",
    ],
    summary: {
      en: "Pomodoro focus timer featuring 60fps Bayer-dithered pixel hourglass and candle animations, Focus/Short Break/Long Break modes, 8-bit chime on completion, and persistent completed session counter.",
      vi: "Đồng hồ Pomodoro tập trung với hoạt ảnh đồng hồ cát và nến pixel phủ dither Bayer 60fps, 3 chế độ Focus / Nghỉ ngắn / Nghỉ dài, chuông báo 8-bit và bộ đếm phiên hoàn thành lưu tự động.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: [
      "--nb-bg",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
      "--nb-accent-fg",
    ],
    props: [
      {
        name: "defaultMode",
        type: '"focus" | "short" | "long"',
        defaultValue: '"focus"',
        description: {
          en: "Starting Pomodoro countdown mode.",
          vi: "Chế độ đếm ngược Pomodoro mặc định ban đầu.",
        },
      },
      {
        name: "defaultVisual",
        type: '"hourglass" | "candle"',
        defaultValue: '"hourglass"',
        description: {
          en: "Starting 64×64 Bayer-dithered pixel visual animation.",
          vi: "Hoạt ảnh pixel 64×64 dither Bayer mặc định (đồng hồ cát hoặc nến).",
        },
      },
      {
        name: "durations",
        type: "Partial<{ focus: number; short: number; long: number }>",
        defaultValue: "{ focus: 1500, short: 300, long: 900 }",
        description: {
          en: "Overrides countdown durations in seconds.",
          vi: "Tùy chỉnh thời lượng mỗi chế độ tính bằng giây.",
        },
      },
      {
        name: "defaultSessions / storageKey",
        type: "number / string",
        defaultValue: "0 / undefined",
        description: {
          en: "Initial completed focus count and optional localStorage persistence key.",
          vi: "Số phiên tập trung ban đầu và khóa localStorage tùy chọn để lưu trữ.",
        },
      },
      {
        name: "onComplete / locale",
        type: '(mode, totalSessions) => void / "en" | "vi"',
        defaultValue: 'undefined / "en"',
        description: {
          en: "Fired when the countdown hits 00:00; switches EN/VI copy.",
          vi: "Gọi khi đồng hồ về 00:00; hỗ trợ giao diện song ngữ EN/VI.",
        },
      },
    ],
  },
];
