import type { CatalogItem } from "./catalog";

export const PHASE15_COMPONENTS: readonly CatalogItem[] = [
  {
    name: "segmented-control",
    title: "Segmented Control",
    kind: "component",
    isNew: true,
    exportsList: ["SegmentedControl"],
    summary: {
      en: "Multi-era pixel segmented control with a transform-driven sliding indicator (no mount slide), arrow-key roving focus, and reduced-motion parity.",
      vi: "Thanh chọn phân đoạn pixel trượt indicator mượt bằng transform (không trượt lúc mount đầu), điều hướng phím mũi tên và tôn trọng reduced-motion.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-accent", "--nb-accent-fg", "--nb-surface-alt", "--nb-border", "--nb-dur-glide", "--nb-ease-glide"],
    props: [
      {
        name: "options",
        type: "SegmentedControlOption[]",
        defaultValue: "required",
        description: {
          en: "Array of { value, label, icon?, badge?, disabled? } options.",
          vi: "Danh sách các lựa chọn { value, label, icon?, badge?, disabled? }.",
        },
      },
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: "first enabled",
        description: {
          en: "Controlled or uncontrolled active option value.",
          vi: "Giá trị đang chọn (controlled hoặc uncontrolled).",
        },
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback fired whenever the selected segment changes.",
          vi: "Hàm gọi lại khi người dùng chuyển sang mục khác.",
        },
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: {
          en: "Segment height and typography scale.",
          vi: "Kích thước chiều cao và cỡ chữ của từng đoạn.",
        },
      },
      {
        name: "fullWidth",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Distributes segments evenly across container width.",
          vi: "Chia đều chiều ngang cho các mục phủ kín khung chứa.",
        },
      },
    ],
  },
  {
    name: "number-stepper",
    title: "Number Stepper",
    kind: "component",
    isNew: true,
    exportsList: ["NumberStepper"],
    summary: {
      en: "Tactile pixel quantity stepper (− / value / +) with tabular-nums readout, press-and-hold auto-repeat, min/max clamping, and spinbutton keys.",
      vi: "Bộ tăng/giảm số pixel (− / giá trị / +) hiển thị tabular-nums, nhấn giữ tăng giảm liên tục, kẹp min/max và hỗ trợ phím mũi tên.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-border"],
    props: [
      {
        name: "value / defaultValue",
        type: "number",
        defaultValue: "0",
        description: {
          en: "Controlled or uncontrolled numeric value.",
          vi: "Giá trị số hiện tại (controlled hoặc uncontrolled).",
        },
      },
      {
        name: "min / max / step",
        type: "number",
        defaultValue: "0 / 99 / 1",
        description: {
          en: "Numeric bounds and increment step.",
          vi: "Giới hạn nhỏ nhất, lớn nhất và bước nhảy mỗi lần bấm.",
        },
      },
      {
        name: "unit",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Optional compact unit suffix (e.g. px, HP, %).",
          vi: "Đơn vị ngắn hiển thị cạnh con số (vd: px, HP, %).",
        },
      },
      {
        name: "holdToRepeat",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Continuously steps while holding down the − or + button.",
          vi: "Tự động lặp bước khi nhấn giữ nút − hoặc +.",
        },
      },
    ],
  },
  {
    name: "status-dot",
    title: "Status Dot",
    kind: "component",
    isNew: true,
    exportsList: ["StatusDot"],
    summary: {
      en: "Crisp pixel status indicator (online, idle, busy, error, offline) with reduced-motion-safe stepped pulse and semantic screen-reader text.",
      vi: "Chấm trạng thái pixel sắc nét (online, idle, busy, error, offline) có nhịp pulse tôn trọng reduced-motion và văn bản ngữ nghĩa.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-success", "--nb-warning", "--nb-accent", "--nb-danger", "--nb-muted"],
    props: [
      {
        name: "status",
        type: '"online" | "idle" | "busy" | "error" | "offline"',
        defaultValue: '"online"',
        description: {
          en: "Semantic availability/health status.",
          vi: "Trạng thái hoạt động ngữ nghĩa.",
        },
      },
      {
        name: "label",
        type: "ReactNode",
        defaultValue: "sr-only fallback",
        description: {
          en: "Visible status text paired alongside the dot.",
          vi: "Nhãn chữ hiển thị bên cạnh chấm trạng thái.",
        },
      },
      {
        name: "pulse",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Adds a crisp pixel-stepped pulse ring (auto-disabled under reduced motion or offline).",
          vi: "Bật vòng pulse theo bước pixel (tự tắt khi reduced-motion hoặc offline).",
        },
      },
      {
        name: "shape",
        type: '"square" | "diamond"',
        defaultValue: '"square"',
        description: {
          en: "Square pixel dot or 45° rotated pixel diamond.",
          vi: "Chấm vuông pixel hoặc hình thoi xoay 45°.",
        },
      },
    ],
  },
  {
    name: "callout",
    title: "Callout",
    kind: "component",
    isNew: true,
    exportsList: ["Callout"],
    summary: {
      en: "Compact dialogue / system note box in 4 semantic tones (info, success, warning, danger) with pixel accent bar and optional dismiss.",
      vi: "Hộp ghi chú/cảnh báo gọn kiểu hội thoại hệ thống với 4 tông màu info/success/warning/danger và nút đóng tùy chọn.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: ["--nb-info", "--nb-success", "--nb-warning", "--nb-danger", "--nb-surface"],
    props: [
      {
        name: "tone",
        type: '"info" | "success" | "warning" | "danger"',
        defaultValue: '"info"',
        description: {
          en: "Controls left pixel stripe, subtle tint, ARIA role, and default icon.",
          vi: "Quyết định màu thanh nhấn trái, sắc nền dịu, ARIA role và icon mặc định.",
        },
      },
      {
        name: "title",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional concise display title.",
          vi: "Tiêu đề ngắn gọn ở dòng đầu.",
        },
      },
      {
        name: "dismissible",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Renders an accessible close button to dismiss the callout.",
          vi: "Hiện nút đóng cho phép ẩn hộp ghi chú.",
        },
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Tighter padding for dense sidebars or inline forms.",
          vi: "Thu gọn padding cho thanh bên hoặc biểu mẫu gọn.",
        },
      },
    ],
  },
  {
    name: "copy-field",
    title: "Copy Field",
    kind: "component",
    isNew: true,
    exportsList: ["CopyField"],
    summary: {
      en: "One-tap pixel copy field for commands, IDs, and API keys with instant pixel tick confirmation, aria-live announcement, and confirm chime.",
      vi: "Ô sao chép nhanh lệnh/mã/ID 1 chạm kèm phản hồi tick pixel, thông báo aria-live và âm xác nhận 8-bit.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-success", "--nb-accent", "--nb-border"],
    props: [
      {
        name: "value",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Exact text copied to clipboard when clicked.",
          vi: "Chuỗi chính xác được chép vào clipboard.",
        },
      },
      {
        name: "label",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional display label rendered above the field.",
          vi: "Nhãn mô tả đặt phía trên ô sao chép.",
        },
      },
      {
        name: "masked",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Masks displayed text with bullets while copying the full value.",
          vi: "Che nội dung hiển thị nhưng vẫn chép đủ chuỗi gốc.",
        },
      },
      {
        name: "copiedDuration",
        type: "number",
        defaultValue: "1800",
        description: {
          en: "Milliseconds to hold the pixel check confirmation state.",
          vi: "Thời gian (ms) giữ trạng thái tick đã sao chép.",
        },
      },
    ],
  },
  {
    name: "inline-edit",
    title: "Inline Edit",
    kind: "component",
    isNew: true,
    exportsList: ["InlineEdit"],
    summary: {
      en: "Click-to-edit inline text field for hero names and titles — Enter saves, Escape cancels, zero layout shift, and mobile >= 16px anti-zoom input.",
      vi: "Nhấp để sửa tiêu đề hoặc tên nhân vật ngay tại chỗ — Enter lưu, Esc hủy, không nhảy layout và cỡ chữ mobile >= 16px.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-success", "--nb-border"],
    props: [
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: '""',
        description: {
          en: "Controlled or uncontrolled editable text value.",
          vi: "Chuỗi văn bản đang hiển thị và chỉnh sửa.",
        },
      },
      {
        name: "onSave / onCancel",
        type: "(next: string) => void / () => void",
        defaultValue: "undefined",
        description: {
          en: "Callbacks fired when edits are committed or reverted.",
          vi: "Hàm gọi lại khi lưu thay đổi hoặc hủy bằng Esc.",
        },
      },
      {
        name: "showActions",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Displays compact save/cancel pixel icon buttons while editing.",
          vi: "Hiện cặp nút tick/hủy gọn khi đang nhập.",
        },
      },
    ],
  },
  {
    name: "avatar-group",
    title: "Avatar Group",
    kind: "component",
    isNew: true,
    exportsList: ["AvatarGroup"],
    summary: {
      en: "Overlapping pixel avatar stack with +N overflow chip, hover/focus name tooltips, status dots, and optional invite trigger.",
      vi: "Nhóm avatar pixel xếp chồng có bộ đếm +N, tooltip tên khi hover/focus, chấm trạng thái và nút mời tùy chọn.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-border", "--nb-success"],
    props: [
      {
        name: "items",
        type: "AvatarGroupItem[]",
        defaultValue: "required",
        description: {
          en: "Members list ({ name, role?, src?, fallback?, status?, tone? }).",
          vi: "Danh sách thành viên ({ name, role?, src?, fallback?, status?, tone? }).",
        },
      },
      {
        name: "max",
        type: "number",
        defaultValue: "4",
        description: {
          en: "Maximum visible avatars before collapsing remainder into +N.",
          vi: "Số avatar hiển thị tối đa trước khi gộp phần dư thành +N.",
        },
      },
      {
        name: "size / spacing",
        type: '"sm" | "md" | "lg" / "tight" | "normal"',
        defaultValue: '"md" / "normal"',
        description: {
          en: "Avatar square size and overlap tightness.",
          vi: "Kích thước ô vuông avatar và độ xếp chồng.",
        },
      },
    ],
  },
  {
    name: "rating",
    title: "Pixel Rating",
    kind: "component",
    isNew: true,
    exportsList: ["PixelRating"],
    summary: {
      en: "Interactive pixel heart, star, or EXP-gem rating control with half-step precision, arrow-key navigation, and crisp 16×16 SVG sprites.",
      vi: "Chọn điểm bằng tim/sao/EXP pips pixel 16×16 sắc nét, hỗ trợ nửa bước 0.5 và điều hướng phím mũi tên.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-danger", "--nb-warning", "--nb-success", "--nb-border", "--nb-surface-alt"],
    props: [
      {
        name: "value / defaultValue",
        type: "number",
        defaultValue: "0",
        description: {
          en: "Controlled or uncontrolled rating score (0..max).",
          vi: "Điểm đánh giá hiện tại (từ 0 tới max).",
        },
      },
      {
        name: "variant",
        type: '"heart" | "star" | "exp"',
        defaultValue: '"heart"',
        description: {
          en: "Pixel glyph shape rendered for each pip.",
          vi: "Hình biểu tượng pixel (tim, sao hoặc viên EXP).",
        },
      },
      {
        name: "allowHalf",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Enables 0.5 increments via left/right click halves and arrow keys.",
          vi: "Cho phép chọn nửa bước 0.5 bằng chuột và phím mũi tên.",
        },
      },
      {
        name: "showValue",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Shows numeric tabular readout (e.g. 4.5/5).",
          vi: "Hiện giá trị số tabular-nums cạnh dãy biểu tượng.",
        },
      },
    ],
  },
  {
    name: "sparkline",
    title: "Pixel Sparkline",
    kind: "component",
    isNew: true,
    exportsList: ["PixelSparkline"],
    summary: {
      en: "Zero-dependency crisp SVG mini sparkline with stepped pixel path, hover & arrow-key scrubbing reticle, and tabular-nums readout.",
      vi: "Biểu đồ đường mini SVG sắc nét 0 dependency, hỗ trợ hover/phím mũi tên đọc từng điểm số bằng tabular-nums.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-accent", "--nb-success", "--nb-warning", "--nb-danger", "--nb-info"],
    props: [
      {
        name: "data",
        type: "number[]",
        defaultValue: "required",
        description: {
          en: "Ordered numeric data points to plot.",
          vi: "Chuỗi giá trị số cần vẽ đồ thị.",
        },
      },
      {
        name: "stepped",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Renders crisp stepped pixel staircase line (true) or diagonal polyline (false).",
          vi: "Vẽ đường bậc thang pixel sắc cạnh hoặc đường nối thẳng.",
        },
      },
      {
        name: "tone",
        type: '"accent" | "success" | "warning" | "danger" | "info"',
        defaultValue: '"accent"',
        description: {
          en: "Semantic color token for line stroke and area tint.",
          vi: "Màu ngữ nghĩa cho nét vẽ và vùng phủ.",
        },
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Enables pointer scrub and ArrowLeft/ArrowRight keyboard inspection.",
          vi: "Bật tương tác rê chuột và phím mũi tên soi từng điểm.",
        },
      },
    ],
  },
  {
    name: "meter",
    title: "Pixel Meter",
    kind: "component",
    isNew: true,
    exportsList: ["PixelMeter", "resolveMeterZone"],
    summary: {
      en: "Semantic 3-zone segmented pixel meter (optimal / warn / critical) for HP, Mana, CPU, or quotas with role='meter' and text zone badge.",
      vi: "Thanh đo ngữ nghĩa 3 vùng optimal/warn/critical kiểu HP/Mana/CPU dùng role='meter', thanh LED pixel và nhãn vùng rõ ràng.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-success", "--nb-warning", "--nb-danger", "--nb-surface-alt", "--nb-border"],
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Measured value within [min, max].",
          vi: "Giá trị đo hiện tại trong khoảng [min, max].",
        },
      },
      {
        name: "low / high / optimum",
        type: "number",
        defaultValue: "30 / 75 / max",
        description: {
          en: "HTML <meter> zone thresholds (high optimum = HP/Mana; low optimum = CPU/Heat).",
          vi: "Ngưỡng phân vùng kiểu <meter> (optimum cao = HP/Mana; optimum thấp = CPU/Nhiệt độ).",
        },
      },
      {
        name: "segments",
        type: "number",
        defaultValue: "16",
        description: {
          en: "Discrete pixel LED cells inside the bar.",
          vi: "Số ô đèn LED pixel bên trong thanh đo.",
        },
      },
      {
        name: "showZoneBadge",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Displays OK/WARN/CRIT badge so color is never the sole indicator.",
          vi: "Hiển thị nhãn chữ OK/WARN/CRIT bên cạnh màu sắc.",
        },
      },
    ],
  },
  {
    name: "slide-to-confirm",
    title: "Slide to Confirm",
    kind: "component",
    isNew: true,
    exportsList: ["SlideToConfirm"],
    summary: {
      en: "High-stakes 1:1 pointer slide confirmation committing at >= 82% progress with glide spring-back, keyboard Enter/Space fallback, and reduced-motion parity.",
      vi: "Thanh kéo xác nhận 1:1 qua ngưỡng 82% cho tác vụ quan trọng, tự bật lại khi chưa đủ ngưỡng và hỗ trợ đầy đủ bàn phím.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-accent", "--nb-danger", "--nb-success", "--nb-dur-glide", "--nb-ease-glide"],
    props: [
      {
        name: "label / confirmedLabel",
        type: "string",
        defaultValue: '"Slide to confirm" / "Confirmed!"',
        description: {
          en: "Track copy before and after confirmation.",
          vi: "Nhãn hướng dẫn trước và sau khi xác nhận.",
        },
      },
      {
        name: "threshold",
        type: "number",
        defaultValue: "0.82",
        description: {
          en: "Track ratio (0.5..1) required to commit confirmation.",
          vi: "Tỷ lệ kéo tối thiểu để chốt xác nhận (mặc định 82%).",
        },
      },
      {
        name: "tone",
        type: '"accent" | "danger" | "success"',
        defaultValue: '"accent"',
        description: {
          en: "Semantic accent color for destructive or standard confirmations.",
          vi: "Tông màu nhấn cho hành động thường hoặc nguy hiểm.",
        },
      },
      {
        name: "resettable",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Shows a reset trigger after confirmation so users can re-arm.",
          vi: "Hiển thị nút đặt lại sau khi đã xác nhận.",
        },
      },
    ],
  },
  {
    name: "empty-state",
    title: "Empty State",
    kind: "component",
    isNew: true,
    exportsList: ["EmptyState"],
    summary: {
      en: "Quiet single-frame pixel empty state with role='status', crisp icon tile, title, concise guidance sentence, and primary action button.",
      vi: "Khung trạng thái trống gọn sạch với role='status', ô icon pixel, tiêu đề, 1 câu hướng dẫn và nút hành động chính.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-border", "--nb-muted"],
    props: [
      {
        name: "icon",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Pixel icon displayed inside a tonal tile.",
          vi: "Icon pixel đặt trong ô nền dịu.",
        },
      },
      {
        name: "title / description",
        type: "ReactNode",
        defaultValue: "required / undefined",
        description: {
          en: "Short headline and single-sentence guidance.",
          vi: "Tiêu đề ngắn và 1 câu hướng dẫn bước tiếp theo.",
        },
      },
      {
        name: "action / secondaryAction",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Primary and optional secondary action controls.",
          vi: "Nút hành động chính và hành động phụ tùy chọn.",
        },
      },
      {
        name: "bordered",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Set false when rendered inside an already bordered panel to avoid box-in-box nesting.",
          vi: "Đặt false khi đặt bên trong khung đã có viền để tránh hộp lồng hộp.",
        },
      },
    ],
  },
];
