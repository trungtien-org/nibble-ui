import type { CatalogItem } from "./catalog";

export const PHASE13_BLOCKS: readonly CatalogItem[] = [
  {
    name: "pixel-tilemap-editor",
    title: "Pixel Tilemap Editor",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelTilemapEditor",
      "TILEMAP_TERRAINS",
      "computeAutoTileMask",
      "generatePixelIslandMap",
      "buildTilemapJson",
    ],
    summary: {
      en: "Interactive 2D pixel tilemap painter with Wang 16-bitmask auto-tiling, top-down and side-scroller modes, deterministic island generator, undo/redo, and PNG/JSON export.",
      vi: "Trình vẽ bản đồ tile 2D pixel với auto-tile bitmask Wang 16, chế độ nhìn từ trên xuống/màn hình ngang, bộ tạo đảo theo seed, hoàn tác/làm lại và xuất PNG/JSON.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-muted"],
    props: [
      {
        name: "width",
        type: "number",
        defaultValue: "16",
        description: {
          en: "Number of tile columns in the map grid.",
          vi: "Số cột ô gạch trên lưới bản đồ.",
        },
      },
      {
        name: "height",
        type: "number",
        defaultValue: "10",
        description: {
          en: "Number of tile rows in the map grid.",
          vi: "Số hàng ô gạch trên lưới bản đồ.",
        },
      },
      {
        name: "defaultViewMode",
        type: '"topdown" | "sidescroller"',
        defaultValue: '"topdown"',
        description: {
          en: "Initial projection switching terrain labels and auto-tile rules.",
          vi: "Góc nhìn khởi tạo chuyển đổi nhãn địa hình và quy tắc nối ô.",
        },
      },
      {
        name: "defaultSeed",
        type: "number",
        defaultValue: "42",
        description: {
          en: "Initial deterministic seed for the island generator.",
          vi: "Hạt giống ngẫu nhiên xác định ban đầu cho bộ tạo đảo.",
        },
      },
      {
        name: "defaultShowGrid",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Whether the pixel tile grid overlay is visible on mount.",
          vi: "Hiển thị lớp lưới chia ô ngay khi khởi tạo.",
        },
      },
      {
        name: "animated",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Enables subtle water shimmer and drifting sky clouds.",
          vi: "Bật hiệu ứng mặt nước lấp lánh và mây trôi nhẹ.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for tool labels, terrains, and export controls.",
          vi: "Ngôn ngữ giao diện cho công cụ, địa hình và nút xuất tệp.",
        },
      },
      {
        name: "onChange",
        type: "(grid: TilemapTerrainId[][], viewMode: TilemapViewMode) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback invoked whenever tiles are painted or generated.",
          vi: "Hàm gọi lại mỗi khi lưới gạch được vẽ hoặc tạo mới.",
        },
      },
    ],
  },
  {
    name: "pixel-sprite-turntable",
    title: "Pixel Sprite Turntable",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelSpriteTurntable",
      "TURNTABLE_DIRECTIONS",
      "TURNTABLE_DIRECTION_DEGREES",
      "TURNTABLE_ANIMATIONS",
      "TURNTABLE_CLASSES",
      "TURNTABLE_WEAPONS",
      "TURNTABLE_PALETTES",
      "drawTurntableCharacterFrame",
      "buildTurntableAsepriteJson",
    ],
    summary: {
      en: "8-direction pixel character turntable with live idle/walk/run/attack animations, 3 classes, 4 outfit palettes, weapon swaps, and Aseprite JSON / sprite-sheet PNG export.",
      vi: "Bàn xoay nhân vật pixel 8 hướng với 4 hoạt ảnh (đứng yên/đi/chạy/tấn công), 3 lớp nhân vật, 4 bảng màu trang phục, đổi vũ khí và xuất sprite-sheet PNG/Aseprite JSON.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-fg"],
    props: [
      {
        name: "defaultDirection",
        type: '"S" | "SW" | "W" | "NW" | "N" | "NE" | "E" | "SE"',
        defaultValue: '"S"',
        description: {
          en: "Initial compass facing direction on the 8-way turntable.",
          vi: "Hướng nhìn la bàn ban đầu trên bàn xoay 8 hướng.",
        },
      },
      {
        name: "defaultAnimation",
        type: '"idle" | "walk" | "run" | "attack"',
        defaultValue: '"idle"',
        description: {
          en: "Initial animation clip rendered on the canvas.",
          vi: "Hoạt ảnh khởi tạo được phát trên canvas.",
        },
      },
      {
        name: "defaultClass",
        type: '"knight" | "mage" | "ranger"',
        defaultValue: '"knight"',
        description: {
          en: "Initial RPG character silhouette and equipment style.",
          vi: "Lớp nhân vật RPG khởi tạo (hiệp sĩ, pháp sư, cung thủ).",
        },
      },
      {
        name: "defaultPalette",
        type: '"crimson-guard" | "emerald-sage" | "cobalt-drift" | "gold-paladin"',
        defaultValue: '"crimson-guard"',
        description: {
          en: "Curated armor and cape color palette preset.",
          vi: "Bộ màu giáp và áo choàng thiết kế sẵn.",
        },
      },
      {
        name: "defaultWeapon",
        type: '"blade" | "staff" | "blaster"',
        defaultValue: '"blade"',
        description: {
          en: "Initial equipped weapon rendered with directional depth sorting.",
          vi: "Vũ khí trang bị ban đầu sắp xếp lớp theo hướng nhìn.",
        },
      },
      {
        name: "defaultFps",
        type: "4 | 6 | 8 | 12",
        defaultValue: "6",
        description: {
          en: "Initial sprite playback frame rate.",
          vi: "Tốc độ khung hình phát hoạt ảnh ban đầu.",
        },
      },
      {
        name: "defaultPlaying",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Plays animation loop automatically on mount.",
          vi: "Tự động chạy vòng lặp hoạt ảnh khi hiển thị.",
        },
      },
      {
        name: "defaultAutoRotate",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Automatically cycles through all 8 facing angles.",
          vi: "Tự động xoay liên tục qua cả 8 góc nhìn.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for class, weapon, palette, and export labels.",
          vi: "Ngôn ngữ giao diện cho nhãn lớp nhân vật, vũ khí và xuất tệp.",
        },
      },
      {
        name: "onConfigChange",
        type: "(config: TurntableConfig) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires whenever direction, animation, class, palette, or weapon changes.",
          vi: "Kích hoạt khi người dùng đổi hướng, hoạt ảnh, lớp, bảng màu hoặc vũ khí.",
        },
      },
    ],
  },
  {
    name: "pixel-skill-tree",
    title: "Pixel Skill Tree",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelSkillTree",
      "DEFAULT_SKILL_TREE",
      "getSpentSkillPoints",
      "canUnlockSkillNode",
    ],
    summary: {
      en: "Interactive 3-branch RPG skill tree with stepped pixel connectors, prerequisite validation, multi-rank skill point budgeting, and one-click respec.",
      vi: "Cây kỹ năng RPG 3 nhánh tương tác với đường nối pixel bậc thang, kiểm tra điều kiện tiên quyết, quản lý điểm kỹ năng và nút tẩy điểm nhanh.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-success"],
    props: [
      {
        name: "nodes",
        type: "readonly SkillTreeNode[]",
        defaultValue: "DEFAULT_SKILL_TREE",
        description: {
          en: "Custom node definitions across branches and tiers.",
          vi: "Danh sách nút kỹ năng tùy chỉnh theo nhánh và tầng.",
        },
      },
      {
        name: "totalPoints",
        type: "number",
        defaultValue: "10",
        description: {
          en: "Total skill point budget available before allocation.",
          vi: "Tổng số điểm kỹ năng có thể phân bổ.",
        },
      },
      {
        name: "ranks / defaultRanks",
        type: "Record<string, number>",
        defaultValue: "undefined",
        description: {
          en: "Controlled or initial map of unlocked node ranks.",
          vi: "Bản đồ cấp độ đã mở khóa theo ID nút (controlled/uncontrolled).",
        },
      },
      {
        name: "onRanksChange",
        type: "(ranks: Record<string, number>, availablePoints: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Called when a skill is upgraded or the tree is reset.",
          vi: "Gọi lại khi nâng cấp kỹ năng hoặc tẩy điểm cây kỹ năng.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for branch names, bonuses, and action labels.",
          vi: "Ngôn ngữ giao diện cho tên nhánh, hiệu ứng cộng thêm và nút thao tác.",
        },
      },
    ],
  },
  {
    name: "pixel-quest-log",
    title: "Pixel Quest Log",
    kind: "block",
    isNew: true,
    exportsList: ["PixelQuestLog", "DEFAULT_PIXEL_QUESTS"],
    summary: {
      en: "RPG quest tracker and roadmap board with main/side filters, interactive objective checkboxes, level/XP progress bars, and claimable rewards.",
      vi: "Nhật ký nhiệm vụ RPG và bảng lộ trình với bộ lọc nhiệm vụ chính/phụ, checkbox mục tiêu tương tác, thanh cấp độ/XP và nút nhận thưởng.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-warning"],
    props: [
      {
        name: "quests / defaultQuests",
        type: "PixelQuestItem[]",
        defaultValue: "DEFAULT_PIXEL_QUESTS",
        description: {
          en: "Controlled or initial list of quests with objectives and XP rewards.",
          vi: "Danh sách nhiệm vụ kèm mục tiêu và phần thưởng XP.",
        },
      },
      {
        name: "baseXp",
        type: "number",
        defaultValue: "450",
        description: {
          en: "Starting hero XP before claiming completed quest rewards.",
          vi: "Điểm XP khởi đầu trước khi nhận thưởng nhiệm vụ.",
        },
      },
      {
        name: "xpPerLevel",
        type: "number",
        defaultValue: "500",
        description: {
          en: "XP threshold required to advance each hero level.",
          vi: "Ngưỡng XP cần thiết để tăng mỗi cấp độ.",
        },
      },
      {
        name: "onQuestsChange",
        type: "(quests: PixelQuestItem[]) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires when any objective is toggled or reward claimed.",
          vi: "Kích hoạt khi đánh dấu mục tiêu hoặc nhận thưởng.",
        },
      },
      {
        name: "onClaimReward",
        type: "(quest: PixelQuestItem, totalXp: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires with the claimed quest and updated total XP.",
          vi: "Kích hoạt kèm nhiệm vụ đã nhận và tổng XP mới.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for tabs, priorities, and reward buttons.",
          vi: "Ngôn ngữ giao diện cho tab, độ ưu tiên và nút nhận thưởng.",
        },
      },
    ],
  },
  {
    name: "pixel-leaderboard",
    title: "Pixel Leaderboard",
    kind: "block",
    isNew: true,
    exportsList: ["PixelLeaderboard", "DEFAULT_LEADERBOARD_ENTRIES"],
    summary: {
      en: "Arcade and RPG leaderboard featuring a top-3 pixel podium, medal ranks, delta indicators, Weekly/Season/All-Time tabs, and segmented score meters.",
      vi: "Bảng xếp hạng arcade và RPG gồm bục vinh quang top 3, huy chương pixel, chỉ báo tăng/giảm hạng, tab Tuần/Mùa/Mọi thời đại và thanh điểm chia đoạn.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-warning"],
    props: [
      {
        name: "entries",
        type: "readonly LeaderboardEntry[]",
        defaultValue: "DEFAULT_LEADERBOARD_ENTRIES",
        description: {
          en: "Array of players with scores and rank deltas per period.",
          vi: "Danh sách người chơi kèm điểm và biến động hạng theo kỳ.",
        },
      },
      {
        name: "period / defaultPeriod",
        type: '"weekly" | "season" | "all-time"',
        defaultValue: '"weekly"',
        description: {
          en: "Controlled or initial leaderboard timeframe tab.",
          vi: "Kỳ xếp hạng đang hiển thị (Tuần, Mùa giải, Mọi thời đại).",
        },
      },
      {
        name: "onPeriodChange",
        type: "(period: LeaderboardPeriod) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback fired when switching period tabs.",
          vi: "Gọi lại khi chuyển đổi tab thời gian xếp hạng.",
        },
      },
      {
        name: "onSelectEntry",
        type: "(entry: LeaderboardEntry) => void",
        defaultValue: "undefined",
        description: {
          en: "Optional click callback when selecting a player row or podium card.",
          vi: "Callback khi nhấp chọn một hàng hoặc thẻ bục vinh quang.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for period tabs, ranks, and empty states.",
          vi: "Ngôn ngữ giao diện cho các tab thời gian và nhãn xếp hạng.",
        },
      },
    ],
  },
  {
    name: "pixel-save-slots",
    title: "Pixel Save Slots & Game Menu",
    kind: "block",
    isNew: true,
    exportsList: ["PixelSaveSlots", "GameMenuOverlay", "DEFAULT_SAVE_SLOTS"],
    summary: {
      en: "Retro RPG save/load slot manager with illustrated pixel biome thumbnails plus a classic Main / Pause / Game Over game menu overlay.",
      vi: "Trình quản lý ô lưu game RPG cổ điển kèm ảnh thu nhỏ cảnh pixel và lớp phủ menu Chính / Tạm dừng / Kết thúc.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-danger"],
    props: [
      {
        name: "slots / defaultSlots",
        type: "PixelSaveSlot[]",
        defaultValue: "DEFAULT_SAVE_SLOTS",
        description: {
          en: "Controlled or initial array of save slots with biome scene art.",
          vi: "Danh sách ô lưu (controlled hoặc mặc định có 3 bản lưu + 1 ô trống).",
        },
      },
      {
        name: "onLoad / onSave / onDelete",
        type: "(slot: PixelSaveSlot) => void",
        defaultValue: "undefined",
        description: {
          en: "Callbacks invoked when loading, creating/overwriting, or clearing a slot.",
          vi: "Hàm xử lý khi tải, lưu mới/ghi đè hoặc xóa một ô lưu.",
        },
      },
      {
        name: "onSlotsChange",
        type: "(slots: PixelSaveSlot[]) => void",
        defaultValue: "undefined",
        description: {
          en: "Called whenever the save slot list changes.",
          vi: "Gọi lại mỗi khi trạng thái các ô lưu cập nhật.",
        },
      },
      {
        name: "mode (GameMenuOverlay)",
        type: '"main" | "pause" | "gameover"',
        defaultValue: '"main"',
        description: {
          en: "Active game screen mode displayed by <GameMenuOverlay>.",
          vi: "Chế độ màn hình menu hiển thị trên <GameMenuOverlay>.",
        },
      },
      {
        name: "title / subtitle / stage",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Optional title, tagline, and stage label on <GameMenuOverlay>.",
          vi: "Tiêu đề, khẩu hiệu và tên màn chơi tùy chọn trên <GameMenuOverlay>.",
        },
      },
      {
        name: "score / highScore",
        type: "number",
        defaultValue: "undefined",
        description: {
          en: "Numeric score readout shown in pause/gameover summaries.",
          vi: "Điểm số và điểm kỷ lục hiển thị trong màn tạm dừng hoặc thua cuộc.",
        },
      },
      {
        name: "onAction",
        type: "(action: GameMenuAction) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires with start, continue, resume, restart, save, settings, or quit.",
          vi: "Gọi lại kèm hành động người chơi chọn trên menu game.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for both save slots and menu overlay controls.",
          vi: "Ngôn ngữ giao diện cho cả ô lưu và menu overlay.",
        },
      },
    ],
  },
  {
    name: "pixel-arcade-404",
    title: "Pixel Arcade 404",
    kind: "block",
    isNew: true,
    exportsList: ["PixelArcade404"],
    summary: {
      en: "Playable 8-bit Brick Breaker mini-game inside a retro 404 cabinet with keyboard, pointer, and mobile touch controls plus persistent high score and viewport auto-freeze.",
      vi: "Mini-game phá gạch 8-bit chơi được ngay trên màn hình lỗi 404 với điều khiển bàn phím, chuột, cảm ứng di động, lưu điểm kỷ lục và tự đóng băng khi cuộn khỏi màn hình.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-bg", "--nb-border", "--nb-accent", "--nb-warning"],
    props: [
      {
        name: "homeHref",
        type: "string",
        defaultValue: '"/"',
        description: {
          en: "Destination href for the Back to Home anchor button.",
          vi: "Đường dẫn đích cho nút quay về trang chủ.",
        },
      },
      {
        name: "onGoHome",
        type: "() => void",
        defaultValue: "undefined",
        description: {
          en: "Optional router navigation callback overriding default link navigation.",
          vi: "Hàm điều hướng tùy chọn tích hợp với router của ứng dụng.",
        },
      },
      {
        name: "onScoreChange",
        type: "(score: number, bestScore: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires whenever bricks break and score or best score updates.",
          vi: "Kích hoạt khi phá gạch và cập nhật điểm hoặc điểm kỷ lục.",
        },
      },
      {
        name: "onGameStateChange",
        type: '(state: "idle" | "playing" | "paused" | "won" | "gameover") => void',
        defaultValue: "undefined",
        description: {
          en: "Tracks transitions across idle, playing, paused, won, and gameover.",
          vi: "Theo dõi chuyển đổi trạng thái ván chơi.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for game HUD, buttons, and messages.",
          vi: "Ngôn ngữ giao diện cho HUD, nút bấm và thông báo trong game.",
        },
      },
    ],
  },
  {
    name: "pixel-pricing-table",
    title: "Pixel Pricing Table",
    kind: "block",
    isNew: true,
    exportsList: ["PixelPricingTable", "DEFAULT_PRICING_TIERS"],
    summary: {
      en: "Multi-tier pixel pricing grid with monthly/yearly billing toggle, savings badge, featured popular tier emphasis, and crisp feature inclusion checklists.",
      vi: "Bảng giá pixel đa gói với công tắc thanh toán theo tháng/năm, huy hiệu tiết kiệm, làm nổi bật gói phổ biến và danh sách tính năng rõ ràng.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-success"],
    props: [
      {
        name: "tiers",
        type: "PixelPricingTier[]",
        defaultValue: "DEFAULT_PRICING_TIERS",
        description: {
          en: "Array of pricing tier cards with prices, badges, and feature rows.",
          vi: "Danh sách các gói giá kèm giá tháng/năm, nhãn và danh sách tính năng.",
        },
      },
      {
        name: "billingCycle / defaultBillingCycle",
        type: '"monthly" | "yearly"',
        defaultValue: '"monthly"',
        description: {
          en: "Controlled or initial billing cadence toggle.",
          vi: "Chu kỳ thanh toán (tháng hoặc năm).",
        },
      },
      {
        name: "onBillingCycleChange",
        type: "(cycle: PricingBillingCycle) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when switching between monthly and yearly billing.",
          vi: "Gọi lại khi chuyển đổi giữa chu kỳ tháng và năm.",
        },
      },
      {
        name: "selectedTierId",
        type: "string | null",
        defaultValue: "null",
        description: {
          en: "Highlights the currently selected plan card.",
          vi: "Đánh dấu thẻ gói dịch vụ đang được chọn.",
        },
      },
      {
        name: "onSelectTier",
        type: "(tier: PixelPricingTier, billingCycle: PricingBillingCycle) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback invoked when a tier CTA button is clicked.",
          vi: "Kích hoạt khi người dùng bấm nút chọn gói.",
        },
      },
      {
        name: "yearlySavingsPercent",
        type: "number",
        defaultValue: "20",
        description: {
          en: "Discount percentage displayed inside the yearly savings badge.",
          vi: "Phần trăm tiết kiệm hiển thị trên huy hiệu thanh toán năm.",
        },
      },
      {
        name: "title / subtitle",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Optional section heading and supporting description.",
          vi: "Tiêu đề và mô tả phụ tùy chọn cho khu vực bảng giá.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for billing labels and default tier copy.",
          vi: "Ngôn ngữ giao diện cho nhãn thanh toán và nội dung gói mặc định.",
        },
      },
    ],
  },
  {
    name: "pixel-auth-card",
    title: "Pixel Auth Card",
    kind: "block",
    isNew: true,
    exportsList: ["PixelAuthCard"],
    summary: {
      en: "Complete retro authentication card with Sign In, Sign Up, and Password Reset tabs, client-side validation, password visibility toggle, remember-me checkbox, and OAuth actions.",
      vi: "Thẻ xác thực pixel đầy đủ gồm tab Đăng nhập, Đăng ký và Quên mật khẩu, kiểm tra hợp lệ phía client, nút hiện/ẩn mật khẩu, ghi nhớ đăng nhập và nút OAuth.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-danger"],
    props: [
      {
        name: "mode / defaultMode",
        type: '"signin" | "signup" | "reset"',
        defaultValue: '"signin"',
        description: {
          en: "Controlled or initial authentication view mode.",
          vi: "Chế độ xác thực đang mở (Đăng nhập, Đăng ký, Đặt lại mật khẩu).",
        },
      },
      {
        name: "onModeChange",
        type: "(mode: PixelAuthMode) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback fired when switching tabs or footer links.",
          vi: "Gọi lại khi chuyển đổi giữa các tab xác thực.",
        },
      },
      {
        name: "onSubmitAuth",
        type: "(payload: PixelAuthPayload) => void",
        defaultValue: "undefined",
        description: {
          en: "Invoked with validated credentials on form submission.",
          vi: "Nhận dữ liệu form đã kiểm tra hợp lệ khi người dùng gửi biểu mẫu.",
        },
      },
      {
        name: "onOAuthClick",
        type: '(provider: "github" | "passkey") => void',
        defaultValue: "undefined",
        description: {
          en: "Invoked when GitHub or Passkey quick-action buttons are clicked.",
          vi: "Gọi lại khi bấm nút đăng nhập nhanh GitHub hoặc Passkey.",
        },
      },
      {
        name: "showOAuth / showRememberMe",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Toggles OAuth quick actions and the Sign In remember-me checkbox.",
          vi: "Ẩn/hiện khu vực OAuth và ô ghi nhớ đăng nhập.",
        },
      },
      {
        name: "defaultEmail",
        type: "string",
        defaultValue: '""',
        description: {
          en: "Pre-filled email address in the auth input.",
          vi: "Địa chỉ email điền sẵn trong ô nhập.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Disables form controls while an external submission runs.",
          vi: "Vô hiệu hóa các trường nhập trong khi đang xử lý gửi dữ liệu.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for tabs, labels, validation errors, and confirmation.",
          vi: "Ngôn ngữ giao diện cho tab, nhãn, thông báo lỗi và xác nhận.",
        },
      },
    ],
  },
  {
    name: "pixel-marketing-showcase",
    title: "Pixel Feature Bento & Testimonials",
    kind: "block",
    isNew: true,
    exportsList: [
      "PixelFeatureBento",
      "PixelTestimonialWall",
      "DEFAULT_FEATURE_BENTO",
      "DEFAULT_TESTIMONIALS",
    ],
    summary: {
      en: "Asymmetric pixel feature bento grid with crisp vector motifs and metrics alongside an 8-bit star-rated customer testimonial wall with tag & rating filters.",
      vi: "Lưới bento tính năng bất đối xứng kèm họa tiết pixel sắc nét và số liệu nổi bật, đi cùng tường đánh giá khách hàng xếp hạng sao 8-bit có bộ lọc thẻ và số sao.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-border", "--nb-accent", "--nb-warning"],
    props: [
      {
        name: "items (PixelFeatureBento)",
        type: "FeatureBentoItem[]",
        defaultValue: "DEFAULT_FEATURE_BENTO",
        description: {
          en: "Bento feature cards with span, motif, metric, and bilingual labels.",
          vi: "Danh sách thẻ tính năng bento kèm độ rộng cột, họa tiết và chỉ số.",
        },
      },
      {
        name: "onSelectItem / selectedId",
        type: "(item: FeatureBentoItem) => void / string | null",
        defaultValue: "undefined / null",
        description: {
          en: "Makes bento cards interactively selectable with highlight feedback.",
          vi: "Cho phép chọn tương tác các thẻ bento kèm hiệu ứng làm nổi bật.",
        },
      },
      {
        name: "items (PixelTestimonialWall)",
        type: "PixelTestimonialItem[]",
        defaultValue: "DEFAULT_TESTIMONIALS",
        description: {
          en: "Customer quote cards with pixel star ratings, tags, and verified badges.",
          vi: "Danh sách đánh giá khách hàng kèm sao pixel, thẻ phân loại và huy hiệu xác minh.",
        },
      },
      {
        name: "showFilters",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Displays interactive tag and minimum-star filter controls on the testimonial wall.",
          vi: "Hiển thị thanh lọc theo chủ đề và số sao tối thiểu trên tường đánh giá.",
        },
      },
      {
        name: "title / subtitle",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Optional section heading and supporting subtitle for both components.",
          vi: "Tiêu đề và mô tả phụ tùy chọn cho cả hai component.",
        },
      },
      {
        name: "locale",
        type: '"en" | "vi"',
        defaultValue: '"en"',
        description: {
          en: "UI language for default copy, filter pills, and badge text.",
          vi: "Ngôn ngữ giao diện cho nội dung mặc định, bộ lọc và nhãn.",
        },
      },
    ],
  },
];
