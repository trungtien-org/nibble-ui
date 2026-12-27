import type { CatalogItem } from "./catalog";

export const PHASE5_COMPONENTS: readonly CatalogItem[] = [
  {
    name: "pixel-art",
    title: "Pixel Art Primitives",
    kind: "component",
    isNew: true,
    exportsList: ["PixelSprite", "PixelDither", "PixelFrame"],
    summary: {
      en: "Micro-pixel composition primitives: animated/multi-layer ASCII PixelSprite, ordered Bayer/scanline PixelDither overlays, and stepped PixelFrame containers.",
      vi: "Bộ primitive micro-pixel: PixelSprite vẽ lưới ASCII động/đa lớp, PixelDither phủ họa tiết Bayer/scanline theo theme và khung bậc thang PixelFrame.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-fg", "--nb-accent", "--nb-muted", "--nb-surface", "--nb-border", "--nb-unit", "--nb-px"],
    props: [
      {
        name: "grid / frames / layers",
        type: "PixelGrid | PixelGrid[] | PixelLayer[]",
        defaultValue: "undefined",
        description: {
          en: "Static ASCII matrix, animation frame array, or offset multi-layer sprite stack for PixelSprite.",
          vi: "Lưới ký tự ASCII tĩnh, mảng frame động hoặc các lớp sprite xếp chồng cho PixelSprite.",
        },
      },
      {
        name: "palette",
        type: "PixelPalette",
        defaultValue: "undefined",
        description: {
          en: "Maps single-character symbols to CSS colors or theme tokens (e.g. var(--nb-accent)).",
          vi: "Ánh xạ ký tự đơn sang mã màu CSS hoặc token theme (vd var(--nb-accent)).",
        },
      },
      {
        name: "pixelSize",
        type: "1 | 2 | 3 | 4 | number",
        defaultValue: "2",
        description: {
          en: "Rendered CSS pixel size for each sprite cell (1px micro up to 4px chunky).",
          vi: "Kích thước CSS pixel cho mỗi ô lưới (1px micro đến 4px chunky).",
        },
      },
      {
        name: "fps / animated",
        type: "number / boolean",
        defaultValue: "6 / true",
        description: {
          en: "Frame cycling speed and toggle when multiple frames are provided.",
          vi: "Tốc độ lặp khung hình và bật/tắt hoạt ảnh khi truyền nhiều frame.",
        },
      },
      {
        name: "pattern / tone / fade",
        type: 'PixelDitherPattern / "fg" | "accent" | "muted" / "none" | "top" | "bottom" | "radial"',
        defaultValue: '"bayer4x4" / "fg" / "none"',
        description: {
          en: "PixelDither ordered matrix pattern, semantic color tint, and directional fade mask.",
          vi: "Mẫu ma trận dither, màu token ngữ nghĩa và mặt nạ mờ dần của PixelDither.",
        },
      },
      {
        name: "variant / step / ditherBg",
        type: '"notched" | "bevel" | "double" | "brackets" | "crt" / 1 | 2 | 3 / boolean',
        defaultValue: '"notched" / 1 / false',
        description: {
          en: "PixelFrame border style, corner notch multiplier, and optional micro-pixel dither background.",
          vi: "Kiểu viền khung PixelFrame, hệ số góc bậc thang và nền dither tùy chọn.",
        },
      },
    ],
  },
  {
    name: "otp-input",
    title: "OTP Input",
    kind: "component",
    isNew: true,
    exportsList: ["OtpInput"],
    summary: {
      en: "Multi-slot pixel verification code input with clipboard paste distribution, arrow/backspace navigation, masked mode, and mobile-safe sizing.",
      vi: "Ô nhập mã xác thực OTP nhiều khe với tự động chia chuỗi dán, điều hướng Backspace/mũi tên, chế độ ẩn ký tự và cỡ chữ gọn trên di động.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-fg", "--nb-accent", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "length",
        type: "number",
        defaultValue: "6",
        description: {
          en: "Number of character slots rendered.",
          vi: "Số lượng ô nhập mã OTP.",
        },
      },
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: '""',
        description: {
          en: "Controlled or initial OTP string value.",
          vi: "Giá trị OTP có kiểm soát hoặc mặc định.",
        },
      },
      {
        name: "onChange / onComplete",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: {
          en: "Fires on every edit and when all slots are filled.",
          vi: "Gọi mỗi khi giá trị đổi và khi đã điền đủ toàn bộ ô.",
        },
      },
      {
        name: "masked",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Masks entered digits like a password input.",
          vi: "Ẩn ký tự vừa nhập giống ô mật khẩu.",
        },
      },
      {
        name: "alphanumeric",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Allows letters in addition to digits.",
          vi: "Cho phép nhập cả chữ cái bên cạnh chữ số.",
        },
      },
      {
        name: "error / disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Applies danger outline with aria-invalid or disables all slots.",
          vi: "Báo viền lỗi đỏ (aria-invalid) hoặc khóa toàn bộ ô nhập.",
        },
      },
    ],
  },
  {
    name: "radio-group",
    title: "Radio Group & Segmented Control",
    kind: "component",
    isNew: true,
    exportsList: ["RadioGroup", "RadioGroupItem", "SegmentedControl"],
    summary: {
      en: "Accessible Base UI RadioGroup supporting classic and rich card layouts, plus a compact keyboard-navigable SegmentedControl.",
      vi: "RadioGroup truy cập chuẩn xây trên Base UI (hỗ trợ kiểu danh sách và kiểu thẻ card), kèm SegmentedControl gọn nhẹ điều khiển bằng phím.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        defaultValue: '"vertical"',
        description: {
          en: "Layout direction of RadioGroup items.",
          vi: "Hướng sắp xếp các mục trong RadioGroup.",
        },
      },
      {
        name: "variant",
        type: '"default" | "card"',
        defaultValue: '"default"',
        description: {
          en: "Compact pixel dots or selectable card tiles with icon/badge support.",
          vi: "Hiển thị dạng nút tròn/vuông gọn hoặc dạng thẻ card kèm icon/nhãn.",
        },
      },
      {
        name: "label / description / icon / badge",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Rich content slots on RadioGroupItem.",
          vi: "Các vùng nội dung mở rộng cho RadioGroupItem.",
        },
      },
      {
        name: "options",
        type: "SegmentedControlOption[]",
        defaultValue: "[]",
        description: {
          en: "Option items ({ value, label, icon?, disabled? }) for SegmentedControl.",
          vi: "Danh sách lựa chọn ({ value, label, icon?, disabled? }) của SegmentedControl.",
        },
      },
      {
        name: "size / fullWidth",
        type: '"sm" | "md" | "lg" / boolean',
        defaultValue: '"md" / false',
        description: {
          en: "Height/padding scale and full-width stretch mode for SegmentedControl.",
          vi: "Cỡ kích thước và chế độ giãn kín chiều ngang của SegmentedControl.",
        },
      },
    ],
  },
  {
    name: "combobox",
    title: "Combobox",
    kind: "component",
    isNew: true,
    exportsList: ["Combobox"],
    summary: {
      en: "Searchable single and multi-select pixel combobox built on Base UI with option groups, chip removal, clear button, and keyboard navigation.",
      vi: "Combobox pixel tìm kiếm hỗ trợ chọn 1 hoặc nhiều mục xây trên Base UI, có nhóm tùy chọn, thẻ chip, nút xóa nhanh và phím tắt đầy đủ.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-accent-fg", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "options",
        type: "ComboboxOption[]",
        defaultValue: "[]",
        description: {
          en: "List of { value, label, description?, group?, disabled? } options.",
          vi: "Mảng tùy chọn gồm { value, label, description?, group?, disabled? }.",
        },
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Enables multi-select chip mode returning string[].",
          vi: "Bật chế độ chọn nhiều mục dạng thẻ chip (trả về string[]).",
        },
      },
      {
        name: "value / defaultValue / onChange",
        type: "string | null | string[]",
        defaultValue: "null / []",
        description: {
          en: "Controlled or initial value matching single or multiple mode.",
          vi: "Giá trị có kiểm soát hoặc mặc định tương ứng chế độ chọn.",
        },
      },
      {
        name: "searchPlaceholder / emptyText",
        type: "string",
        defaultValue: 'localized defaults',
        description: {
          en: "Placeholder inside the filter input and message when no option matches.",
          vi: "Chữ gợi ý trong ô lọc và thông báo khi không tìm thấy kết quả.",
        },
      },
      {
        name: "clearable / error / disabled",
        type: "boolean",
        defaultValue: "true / false / false",
        description: {
          en: "Shows clear button, danger validation border, or disables control.",
          vi: "Hiện nút xóa nhanh, viền lỗi đỏ hoặc vô hiệu hóa.",
        },
      },
    ],
  },
  {
    name: "action-button",
    title: "Action & Hold Button",
    kind: "component",
    isNew: true,
    exportsList: ["ActionButton", "HoldButton"],
    summary: {
      en: "Stateful async ActionButton (idle → loading → success/error with auto-reset) and safety HoldButton with pixel fill progress for destructive actions.",
      vi: "ActionButton tự quản lý trạng thái bất đồng bộ (chờ → thành công/lỗi, tự đặt lại) và HoldButton nhấn-giữ đầy thanh pixel an toàn cho thao tác nguy hiểm.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-accent", "--nb-accent-fg", "--nb-success", "--nb-danger", "--nb-surface", "--nb-border"],
    props: [
      {
        name: "onAction",
        type: "() => Promise<void> | void",
        defaultValue: "undefined",
        description: {
          en: "Async handler that drives idle → loading → success/error automatically.",
          vi: "Hàm bất đồng bộ tự động chuyển trạng thái chờ → thành công hoặc lỗi.",
        },
      },
      {
        name: "status",
        type: '"idle" | "loading" | "success" | "error"',
        defaultValue: "undefined",
        description: {
          en: "Optional controlled status override for ActionButton.",
          vi: "Ghi đè trạng thái chủ động cho ActionButton.",
        },
      },
      {
        name: "loadingText / successText / errorText",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Custom labels displayed during each async state.",
          vi: "Nhãn tùy chỉnh cho từng trạng thái khi chạy tác vụ.",
        },
      },
      {
        name: "durationMs",
        type: "number",
        defaultValue: "1200",
        description: {
          en: "Press-and-hold duration required to confirm HoldButton.",
          vi: "Thời gian nhấn giữ (ms) để xác nhận HoldButton.",
        },
      },
      {
        name: "onConfirm",
        type: "() => void",
        defaultValue: "required",
        description: {
          en: "Triggered once HoldButton reaches 100% fill.",
          vi: "Gọi khi thanh nhấn giữ đạt 100%.",
        },
      },
      {
        name: "variant / size / resetDelayMs",
        type: '"primary" | "secondary" | "outline" | "danger" / "sm" | "md" | "lg" / number',
        defaultValue: '"primary" / "md" / 1800',
        description: {
          en: "Visual tone, button size, and delay before returning to idle.",
          vi: "Màu sắc, kích thước và thời gian trễ trước khi trở về trạng thái nghỉ.",
        },
      },
    ],
  },
  {
    name: "secret-field",
    title: "Secret Field",
    kind: "component",
    isNew: true,
    exportsList: ["SecretField"],
    summary: {
      en: "Masked API key and token field with reveal toggle, prefix preview, copy-to-clipboard feedback, and async key rotation action.",
      vi: "Ô hiển thị API key / token bảo mật với nút hiện/ẩn, giữ tiền tố nhận diện, sao chép nhanh và nút xoay khóa (rotate) bất đồng bộ.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-border"],
    props: [
      {
        name: "value",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Secret value such as an API key or webhook token.",
          vi: "Chuỗi bí mật như API key hoặc webhook token.",
        },
      },
      {
        name: "label / description",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional field heading and helper caption.",
          vi: "Nhãn tiêu đề và chú thích phụ tùy chọn.",
        },
      },
      {
        name: "maskedByDefault",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Starts masked with bullet/asterisk characters.",
          vi: "Mặc định ẩn giá trị bằng ký tự che.",
        },
      },
      {
        name: "showPrefix",
        type: "number",
        defaultValue: "6",
        description: {
          en: "Number of leading characters kept visible when masked.",
          vi: "Số ký tự đầu được giữ lại để dễ nhận diện khi đang ẩn.",
        },
      },
      {
        name: "copyable / onRotate",
        type: "boolean / () => Promise<void> | void",
        defaultValue: "true / undefined",
        description: {
          en: "Enables copy button and optional async secret rotation button.",
          vi: "Bật nút sao chép và nút tạo lại khóa bất đồng bộ tùy chọn.",
        },
      },
    ],
  },
  {
    name: "skeleton",
    title: "Skeleton & Empty State",
    kind: "component",
    isNew: true,
    exportsList: ["Skeleton", "EmptyState"],
    summary: {
      en: "Theme-reactive stepped pixel Skeleton placeholders (block, text, avatar, card) and centered EmptyState panels with icon and CTA slot.",
      vi: "Skeleton khung chờ pixel nhấp nháy theo bước (block, text, avatar, card) và EmptyState trình bày trạng thái trống gọn gàng kèm nút hành động.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-muted", "--nb-border"],
    props: [
      {
        name: "variant",
        type: '"block" | "text" | "avatar" | "card"',
        defaultValue: '"block"',
        description: {
          en: "Preset skeleton geometry matching text rows, avatars, or cards.",
          vi: "Hình dáng khung chờ dựng sẵn cho dòng chữ, avatar hoặc thẻ card.",
        },
      },
      {
        name: "lines / width / height",
        type: "number / number | string",
        defaultValue: "3 / undefined",
        description: {
          en: "Number of text lines or explicit box dimensions.",
          vi: "Số dòng văn bản hoặc kích thước chiều rộng/cao cụ thể.",
        },
      },
      {
        name: "animated",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Enables stepped pixel shimmer animation.",
          vi: "Bật/tắt hiệu ứng nhấp nháy pixel từng nấc.",
        },
      },
      {
        name: "icon / title / description / action",
        type: "ReactNode",
        defaultValue: "required: title",
        description: {
          en: "Content slots rendered inside EmptyState.",
          vi: "Các vùng hiển thị biểu tượng, tiêu đề, mô tả và nút CTA trong EmptyState.",
        },
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Reduces vertical padding for inline cards and sidebars.",
          vi: "Giảm khoảng đệm dọc cho thẻ nhỏ hoặc thanh bên.",
        },
      },
    ],
  },
  {
    name: "animated-number",
    title: "Animated Number & Countdown",
    kind: "component",
    isNew: true,
    exportsList: ["AnimatedNumber", "Countdown"],
    summary: {
      en: "Tabular stepped counter AnimatedNumber that smoothly rolls between values, paired with a pixel Countdown timer supporting target dates or durations.",
      vi: "Bộ đếm AnimatedNumber chạy số mượt theo nhịp tabular và đồng hồ đếm ngược Countdown hỗ trợ mốc thời gian đích hoặc số giây.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-fg", "--nb-muted", "--nb-accent", "--nb-surface", "--nb-border"],
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Target numeric value AnimatedNumber rolls toward.",
          vi: "Con số đích mà AnimatedNumber sẽ cuộn tới.",
        },
      },
      {
        name: "prefix / suffix / decimals",
        type: "string / string / number",
        defaultValue: '"" / "" / 0',
        description: {
          en: "Formatting prefix, suffix, and fixed decimal precision.",
          vi: "Tiền tố, hậu tố và số chữ số thập phân hiển thị.",
        },
      },
      {
        name: "durationMs / locale",
        type: "number / string",
        defaultValue: "600 / undefined",
        description: {
          en: "Roll animation duration and optional Intl locale.",
          vi: "Thời lượng chuyển số và mã locale định dạng Intl.",
        },
      },
      {
        name: "targetDate / durationSec",
        type: "Date | string / number",
        defaultValue: "undefined",
        description: {
          en: "Countdown endpoint as Date/ISO string or relative seconds.",
          vi: "Mốc đích theo ngày giờ hoặc tổng số giây đếm ngược.",
        },
      },
      {
        name: "paused / labels / onComplete",
        type: "boolean / CountdownLabels / () => void",
        defaultValue: "false / d,h,m,s / undefined",
        description: {
          en: "Pause toggle, localized unit suffixes, and completion callback.",
          vi: "Tạm dừng, nhãn đơn vị tùy chỉnh và callback khi đếm xong.",
        },
      },
    ],
  },
  {
    name: "code-block",
    title: "Code Block & JSON Inspector",
    kind: "component",
    isNew: true,
    exportsList: ["CodeBlock", "JsonInspector"],
    summary: {
      en: "Theme-aware pixel CodeBlock with filename bar, line numbers, line highlights, collapse & copy, plus an interactive collapsible JsonInspector tree.",
      vi: "Khối hiển thị mã nguồn CodeBlock có thanh tên file, số dòng, tô sáng dòng, thu gọn/sao chép, đi kèm cây xem dữ liệu JsonInspector tương tác.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-muted", "--nb-border"],
    props: [
      {
        name: "code",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Source code string displayed inside CodeBlock.",
          vi: "Chuỗi mã nguồn hiển thị trong CodeBlock.",
        },
      },
      {
        name: "filename / language",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Header filename label and language badge.",
          vi: "Tên tệp và nhãn ngôn ngữ trên thanh tiêu đề.",
        },
      },
      {
        name: "highlightLines / showLineNumbers",
        type: "number[] / boolean",
        defaultValue: "[] / true",
        description: {
          en: "1-indexed line numbers to accent and toggle for gutter numbers.",
          vi: "Mảng số dòng cần nhấn mạnh và bật/tắt cột số dòng.",
        },
      },
      {
        name: "collapsible / maxLines / copyable / wrap",
        type: "boolean / number / boolean / boolean",
        defaultValue: "false / undefined / true / false",
        description: {
          en: "Collapse toggle, line clamp limit, copy button, and soft wrap.",
          vi: "Thu gọn/mở rộng, giới hạn dòng, nút sao chép và tự xuống dòng.",
        },
      },
      {
        name: "data / defaultExpandedDepth / copyPath",
        type: "unknown / number / boolean",
        defaultValue: "required / 2 / true",
        description: {
          en: "Arbitrary JSON payload, initial expand depth, and JSON path copy for JsonInspector.",
          vi: "Dữ liệu JSON bất kỳ, độ sâu mở sẵn và nút chép đường dẫn cho JsonInspector.",
        },
      },
    ],
  },
  {
    name: "announcement-bar",
    title: "Announcement Bar",
    kind: "component",
    isNew: true,
    exportsList: ["AnnouncementBar"],
    summary: {
      en: "Dismissible retro announcement ribbon with semantic tones, inline countdown timer, optional CTA button/link, and persistent dismissal via id.",
      vi: "Thanh thông báo retro có thể đóng, hỗ trợ màu ngữ nghĩa, đồng hồ đếm ngược, nút/link kêu gọi hành động và ghi nhớ trạng thái đóng theo id.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: ["--nb-accent", "--nb-accent-fg", "--nb-info", "--nb-success", "--nb-warning", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "message",
        type: "ReactNode",
        defaultValue: "required",
        description: {
          en: "Primary announcement message text or inline nodes.",
          vi: "Nội dung thông báo chính trên thanh banner.",
        },
      },
      {
        name: "variant",
        type: '"accent" | "info" | "warning" | "success"',
        defaultValue: '"accent"',
        description: {
          en: "Semantic visual tone adapting across all 5 themes.",
          vi: "Màu sắc ngữ nghĩa tự biến đổi theo cả 5 theme.",
        },
      },
      {
        name: "actionLabel / actionHref / onAction",
        type: "ReactNode / string / () => void",
        defaultValue: "undefined",
        description: {
          en: "Optional CTA link or button rendered beside the message.",
          vi: "Nút hoặc đường dẫn hành động tùy chọn.",
        },
      },
      {
        name: "countdownSec",
        type: "number",
        defaultValue: "undefined",
        description: {
          en: "Optional ticking countdown pill inside the bar.",
          vi: "Đồng hồ đếm ngược hiển thị ngay trong thanh thông báo.",
        },
      },
      {
        name: "dismissible / persistDismiss / id",
        type: "boolean / boolean / string",
        defaultValue: "true / false / undefined",
        description: {
          en: "Shows close button and optionally persists dismissal in localStorage.",
          vi: "Hiện nút đóng và tùy chọn ghi nhớ đã đóng qua localStorage.",
        },
      },
    ],
  },
  {
    name: "context-menu",
    title: "Context Menu & Menubar",
    kind: "component",
    isNew: true,
    exportsList: ["ContextMenu", "Menubar"],
    summary: {
      en: "Right-click ContextMenu and desktop-style Menubar built on Base UI with checkbox items, radio groups, submenus, separators, and keyboard shortcuts.",
      vi: "ContextMenu (chuột phải) và thanh Menubar kiểu OS cổ điển xây trên Base UI, hỗ trợ checkbox, radio, menu con, vạch ngăn và hiển thị phím tắt.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-accent-fg", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "ContextMenuTrigger",
        type: "ReactNode",
        defaultValue: "required",
        description: {
          en: "Surface area that opens the menu on right-click or long-press.",
          vi: "Vùng bề mặt mở menu khi nhấn chuột phải hoặc chạm giữ.",
        },
      },
      {
        name: "destructive / inset",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Danger red item styling or left padding alignment on menu items.",
          vi: "Kiểu chữ đỏ cảnh báo hoặc căn lề trái đồng bộ icon cho mục menu.",
        },
      },
      {
        name: "ContextMenuCheckboxItem / RadioGroup",
        type: "Base UI Menu primitives",
        defaultValue: "undefined",
        description: {
          en: "Toggleable boolean options and mutually exclusive radio groups.",
          vi: "Mục đánh dấu bật/tắt và nhóm chọn radio loại trừ lẫn nhau.",
        },
      },
      {
        name: "Menubar / MenubarMenu / MenubarTrigger",
        type: "Composable desktop menu bar",
        defaultValue: "undefined",
        description: {
          en: "Classic File / Edit / View top bar with arrow-key traversal between menus.",
          vi: "Thanh menu File / Edit / View cổ điển cho phép di chuyển phím mũi tên.",
        },
      },
    ],
  },
];

export const PHASE5_BLOCKS: readonly CatalogItem[] = [
  {
    name: "app-shell",
    title: "App Shell",
    kind: "block",
    isNew: true,
    exportsList: ["AppShell"],
    summary: {
      en: "Complete retro application layout with sticky header, collapsible sidebar nav groups, badges, mobile drawer, and contained preview support.",
      vi: "Khung bố cục ứng dụng hoàn chỉnh gồm thanh header, sidebar chia nhóm thu gọn được, badge, drawer mobile và chế độ contained xem trước gọn.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-bg", "--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "navGroups",
        type: "AppShellNavGroup[]",
        defaultValue: "required",
        description: {
          en: "Grouped navigation sections with items ({ id, label, icon?, badge?, href? }).",
          vi: "Danh sách nhóm điều hướng gồm các mục ({ id, label, icon?, badge?, href? }).",
        },
      },
      {
        name: "brand / headerLeft / headerRight / sidebarFooter",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Slots for logo, breadcrumb/search, user controls, and footer status.",
          vi: "Các khe đặt logo, thanh tìm kiếm, công cụ header và chân sidebar.",
        },
      },
      {
        name: "activeId / defaultActiveId / onSelectNav",
        type: "string / (item) => void",
        defaultValue: "undefined",
        description: {
          en: "Tracks active sidebar item and handles SPA selection.",
          vi: "Theo dõi mục đang chọn và bắt sự kiện điều hướng SPA.",
        },
      },
      {
        name: "collapsed / defaultCollapsed / onCollapsedChange",
        type: "boolean / (c: boolean) => void",
        defaultValue: "false",
        description: {
          en: "Collapses desktop sidebar to compact icon rail.",
          vi: "Thu gọn sidebar desktop thành thanh icon nhỏ gọn.",
        },
      },
      {
        name: "contained",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Constrains shell height and overlays to its parent frame for docs & embedded previews.",
          vi: "Giới hạn khung và drawer bên trong container cha để nhúng vào tài liệu.",
        },
      },
    ],
  },
  {
    name: "uptime-heatmap",
    title: "Uptime Bar & Heatmap",
    kind: "block",
    isNew: true,
    exportsList: ["UptimeBar", "PixelHeatmap"],
    summary: {
      en: "Status-page UptimeBar showing 30–90 days of incidents & latency plus a GitHub-style PixelHeatmap activity grid with crisp pixel cells.",
      vi: "Thanh theo dõi UptimeBar 30–90 ngày kèm độ trễ và biểu đồ nhiệt hoạt động PixelHeatmap kiểu GitHub với từng ô pixel sắc nét.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-success", "--nb-warning", "--nb-danger", "--nb-accent", "--nb-border"],
    props: [
      {
        name: "serviceName / days",
        type: "string / UptimeDay[]",
        defaultValue: "required",
        description: {
          en: "Service title and chronological array of { date, status, latencyMs?, note? }.",
          vi: "Tên dịch vụ và mảng trạng thái từng ngày { date, status, latencyMs?, note? }.",
        },
      },
      {
        name: "uptimePercent / status / onSelectDay",
        type: "number / UptimeStatus / (day) => void",
        defaultValue: "computed / undefined",
        description: {
          en: "Optional SLA override badge and click handler to inspect an incident day.",
          vi: "Phần trăm SLA ghi đè và hàm chọn xem chi tiết sự cố theo ngày.",
        },
      },
      {
        name: "data",
        type: "HeatmapDay[]",
        defaultValue: "required",
        description: {
          en: "Contribution activity records ({ date, count, label? }) for PixelHeatmap.",
          vi: "Dữ liệu tần suất hoạt động ({ date, count, label? }) cho PixelHeatmap.",
        },
      },
      {
        name: "weeks / maxLevel / legendLabels",
        type: "number / number / PixelHeatmapLegendLabels",
        defaultValue: "16 / 4 / EN defaults",
        description: {
          en: "Visible column span, intensity bucket scale, and localized legend labels.",
          vi: "Số tuần hiển thị, thang màu và nhãn chú thích song ngữ.",
        },
      },
    ],
  },
  {
    name: "ai-agent",
    title: "AI Agent Kit",
    kind: "block",
    isNew: true,
    exportsList: ["ChatComposer", "ToolCallCard", "ApprovalPrompt", "ContextWindow"],
    summary: {
      en: "Complete retro AI interface kit: ChatComposer with model picker & attachments, collapsible ToolCallCard, risk-aware ApprovalPrompt, and segmented ContextWindow gauge.",
      vi: "Bộ giao diện AI agent trọn gói: khung soạn ChatComposer (chọn model, đính kèm), thẻ ToolCallCard, hộp duyệt rủi ro ApprovalPrompt và thanh ngữ cảnh ContextWindow.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-success", "--nb-warning", "--nb-danger", "--nb-border"],
    props: [
      {
        name: "onSend / onStop / streaming",
        type: "(text, meta) => void / () => void / boolean",
        defaultValue: "required / undefined / false",
        description: {
          en: "ChatComposer message dispatch, stop generation action, and live streaming flag.",
          vi: "Hàm gửi tin, dừng sinh nội dung và trạng thái streaming của ChatComposer.",
        },
      },
      {
        name: "models / quickPrompts / attachments",
        type: "ChatModelOption[] / string[] / ChatAttachment[]",
        defaultValue: "[]",
        description: {
          en: "Model selector options, quick prompt chips, and attached files list.",
          vi: "Danh sách model AI, gợi ý prompt nhanh và tệp đính kèm.",
        },
      },
      {
        name: "toolName / status / input / output",
        type: "string / ToolCallStatus / unknown / unknown",
        defaultValue: "required / required",
        description: {
          en: "ToolCallCard execution name, status badge, and collapsible JSON payloads.",
          vi: "Tên công cụ, trạng thái chạy và payload JSON thu gọn trong ToolCallCard.",
        },
      },
      {
        name: "risk / command / onApprove / onDeny",
        type: '"low" | "medium" | "high" / string / () => void',
        defaultValue: '"medium"',
        description: {
          en: "Human-in-the-loop ApprovalPrompt risk indicator, command preview, and decisions.",
          vi: "Mức độ rủi ro, lệnh xem trước và nút duyệt/từ chối của ApprovalPrompt.",
        },
      },
      {
        name: "usedTokens / maxTokens / segments / onCompact",
        type: "number / number / ContextSegment[] / () => void",
        defaultValue: "required / required / []",
        description: {
          en: "Segmented token utilization bar with warning threshold and compact action.",
          vi: "Thanh token phân đoạn kèm ngưỡng cảnh báo và nút nén ngữ cảnh.",
        },
      },
    ],
  },
  {
    name: "decode-text",
    title: "Decode Text",
    kind: "block",
    isNew: true,
    exportsList: ["DecodeText"],
    summary: {
      en: "Cipher-scramble glyph decoder revealing retro titles and headings cleanly on mount, hover, or replay trigger.",
      vi: "Hiệu ứng giải mã ký tự retro làm lộ tiêu đề mượt mà khi xuất hiện, khi di chuột hoặc bấm phát lại.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-fg", "--nb-accent", "--nb-muted"],
    props: [
      {
        name: "text",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Final target text revealed after scrambling.",
          vi: "Chuỗi văn bản đích hiện ra sau khi giải mã.",
        },
      },
      {
        name: "trigger",
        type: '"mount" | "hover" | "inView" | "manual"',
        defaultValue: '"mount"',
        description: {
          en: "Event that starts the glyph decoding animation.",
          vi: "Sự kiện kích hoạt hiệu ứng giải mã.",
        },
      },
      {
        name: "speedMs / charset",
        type: "number / string",
        defaultValue: "30 / default glyphs",
        description: {
          en: "Interval speed per step and scramble character pool.",
          vi: "Tốc độ mỗi nhịp giải mã và tập ký tự nhiễu.",
        },
      },
      {
        name: "as / replayable / playKey",
        type: 'DecodeTextTag / boolean / string | number',
        defaultValue: '"span" / false / undefined',
        description: {
          en: "Rendered HTML tag, optional inline replay button, and imperative trigger key.",
          vi: "Thẻ HTML hiển thị, nút phát lại tích hợp và khóa kích hoạt thủ công.",
        },
      },
    ],
  },
  {
    name: "pixel-weather",
    title: "Pixel Weather",
    kind: "block",
    isNew: true,
    exportsList: ["PixelWeather"],
    summary: {
      en: "Interactive pixel weather widget with 6 animated atmospheric scenes (sunny, rain, storm, snow, night, sakura), °C/°F toggle, and bilingual EN/VI forecast.",
      vi: "Widget thời tiết pixel tương tác với 6 hiệu ứng thời tiết sống động (nắng, mưa, bão, tuyết, đêm, hoa anh đào), đổi °C/°F và dự báo EN/VI.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-border"],
    props: [
      {
        name: "weather / defaultWeather / onWeatherChange",
        type: '"sunny" | "rain" | "storm" | "snow" | "night" | "sakura"',
        defaultValue: '"sunny"',
        description: {
          en: "Active atmospheric condition driving sky art and particles.",
          vi: "Trạng thái thời tiết điều khiển bầu trời và hiệu ứng hạt.",
        },
      },
      {
        name: "location / temperatureC / unit",
        type: 'string / number / "C" | "F"',
        defaultValue: '"Tokyo" / 24 / "C"',
        description: {
          en: "City name, baseline Celsius temperature, and display unit toggle.",
          vi: "Tên địa điểm, nhiệt độ gốc (°C) và đơn vị hiển thị.",
        },
      },
      {
        name: "humidity / windKmh / forecast",
        type: "number / number / PixelForecastDay[]",
        defaultValue: "62 / 14 / default",
        description: {
          en: "Environmental stats and multi-day forecast strip.",
          vi: "Thông số độ ẩm, gió và dải dự báo nhiều ngày.",
        },
      },
      {
        name: "interactive / locale / compact",
        type: 'boolean / "en" | "vi" / boolean',
        defaultValue: 'true / "en" / false',
        description: {
          en: "Shows clickable weather switch chips, EN/VI copy, and compact card mode.",
          vi: "Hiện nút đổi thời tiết, ngôn ngữ EN/VI và chế độ gọn.",
        },
      },
    ],
  },
  {
    name: "pixel-scene",
    title: "Pixel Scene",
    kind: "block",
    isNew: true,
    exportsList: ["PixelScene"],
    summary: {
      en: "Layered parallax SVG pixel dioramas across 4 environments (meadow, cottage, castle, cybercity), 4 times of day, and 6 animated weather overlays.",
      vi: "Phông cảnh pixel đa lớp gồm 4 môi trường (đồng cỏ, ngôi nhà, lâu đài, thành phố), 4 buổi trong ngày và 6 hiệu ứng thời tiết sống động.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-border", "--nb-surface", "--nb-accent"],
    props: [
      {
        name: "scene",
        type: '"meadow" | "cottage" | "castle" | "cybercity"',
        defaultValue: '"cottage"',
        description: {
          en: "Selects the layered pixel landscape diorama.",
          vi: "Chọn bối cảnh pixel đa lớp hiển thị.",
        },
      },
      {
        name: "timeOfDay",
        type: '"dawn" | "day" | "sunset" | "night"',
        defaultValue: '"day"',
        description: {
          en: "Shifts sky gradient, stars, moon/sun, and warm window lights.",
          vi: "Đổi màu trời, sao, mặt trời/trăng và ánh đèn cửa sổ ấm.",
        },
      },
      {
        name: "weather",
        type: '"sunny" | "rain" | "storm" | "snow" | "night" | "sakura"',
        defaultValue: '"sunny"',
        description: {
          en: "Overlays animated raindrops, lightning, snow, or sakura petals.",
          vi: "Phủ hiệu ứng hạt mưa, sấm chớp, tuyết rơi hoặc cánh hoa anh đào.",
        },
      },
      {
        name: "width / height / animated",
        type: "number / number / boolean",
        defaultValue: "320 / 160 / true",
        description: {
          en: "Logical pixel canvas aspect dimensions and motion toggle.",
          vi: "Kích thước khung logic và công tắc bật/tắt chuyển động.",
        },
      },
    ],
  },
  {
    name: "pixel-character",
    title: "Pixel Character",
    kind: "block",
    isNew: true,
    exportsList: ["PixelCharacter"],
    summary: {
      en: "6 animated retro sprite companions (knight, mage, robot, cat, slime, astronaut) with 5 actions, facing flip, speech bubble, and optional HP bar.",
      vi: "6 nhân vật sprite pixel đáng yêu (hiệp sĩ, pháp sư, robot, mèo, slime, phi hành gia) với 5 hành động, lật hướng, bong bóng thoại và thanh HP.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-fg", "--nb-accent", "--nb-surface", "--nb-success", "--nb-border"],
    props: [
      {
        name: "character",
        type: '"knight" | "mage" | "robot" | "cat" | "slime" | "astronaut"',
        defaultValue: '"knight"',
        description: {
          en: "Selects the animated pixel sprite companion.",
          vi: "Chọn tạo hình nhân vật pixel.",
        },
      },
      {
        name: "action",
        type: '"idle" | "walk" | "jump" | "attack" | "celebrate"',
        defaultValue: '"idle"',
        description: {
          en: "Drives stepped sprite keyframes and motion physics.",
          vi: "Điều khiển chuyển động sprite theo từng bước pixel.",
        },
      },
      {
        name: "facing / size / animated",
        type: '"left" | "right" / number / boolean',
        defaultValue: '"right" / 48 / true',
        description: {
          en: "Horizontal mirror direction, rendered pixel height, and animation toggle.",
          vi: "Hướng quay trái/phải, kích thước hiển thị và bật/tắt hoạt ảnh.",
        },
      },
      {
        name: "speech / name / hp / maxHp",
        type: "string / string / number / number",
        defaultValue: "undefined",
        description: {
          en: "Optional speech bubble text, nameplate, and overhead HP gauge.",
          vi: "Bong bóng lời thoại, tên nhân vật và thanh máu phía trên.",
        },
      },
    ],
  },
  {
    name: "pixel-world",
    title: "Pixel World",
    kind: "block",
    isNew: true,
    exportsList: ["PixelWorld"],
    summary: {
      en: "Living interactive playground combining PixelScene, PixelCharacter, and PixelWeather with full scene/time/weather/character switchers in EN/VI.",
      vi: "Sân khấu thế giới pixel sống động kết hợp trọn bộ PixelScene, PixelCharacter và PixelWeather kèm bộ điều khiển cảnh, giờ, thời tiết song ngữ EN/VI.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons", "pixel-scene", "pixel-weather", "pixel-character"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-accent-fg", "--nb-border"],
    props: [
      {
        name: "defaultScene",
        type: '"meadow" | "cottage" | "castle" | "cybercity"',
        defaultValue: '"cottage"',
        description: {
          en: "Initial landscape diorama loaded inside the stage.",
          vi: "Bối cảnh mặc định khi mở sân khấu.",
        },
      },
      {
        name: "defaultWeather / defaultTimeOfDay",
        type: "PixelWeatherKind / PixelTimeOfDay",
        defaultValue: '"sunny" / "day"',
        description: {
          en: "Initial weather condition and lighting period.",
          vi: "Thời tiết và thời điểm trong ngày ban đầu.",
        },
      },
      {
        name: "defaultCharacter",
        type: "PixelCharacterKind",
        defaultValue: '"knight"',
        description: {
          en: "Active pixel companion placed in the world.",
          vi: "Nhân vật đồng hành mặc định.",
        },
      },
      {
        name: "locale / showControls / interactive / location",
        type: '"en" | "vi" / boolean / boolean / string',
        defaultValue: '"en" / true / true / undefined',
        description: {
          en: "Language labels, control bar visibility, click interactions, and city label.",
          vi: "Ngôn ngữ EN/VI, thanh điều khiển, tương tác nhấp chuột và nhãn địa điểm.",
        },
      },
    ],
  },
  {
    name: "dot-matrix",
    title: "Dot Matrix Display & Card",
    kind: "block",
    isNew: true,
    exportsList: ["DotMatrixDisplay", "DotMatrixCard"],
    summary: {
      en: "Teenage Engineering-inspired 5×7 crisp LED dot-matrix typography and sensor/telemetry cards with bars, wave, or grid micro-charts.",
      vi: "Màn hình chấm LED 5×7 lấy cảm hứng từ Teenage Engineering kèm thẻ cảm biến DotMatrixCard tích hợp biểu đồ cột, sóng hoặc lưới chấm.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-fg", "--nb-accent", "--nb-muted", "--nb-border"],
    props: [
      {
        name: "value",
        type: "string | number",
        defaultValue: "required",
        description: {
          en: "Characters rendered using the 5×7 DOT_MATRIX_FONT glyph map.",
          vi: "Chuỗi số/chữ được vẽ bằng bộ glyph ma trận 5×7 DOT_MATRIX_FONT.",
        },
      },
      {
        name: "dotSize / gap / charGap",
        type: "number",
        defaultValue: "3 / 1 / 2",
        description: {
          en: "Individual LED square size, intra-dot spacing, and spacing between glyphs.",
          vi: "Cỡ mỗi chấm LED, khoảng cách chấm và khoảng cách giữa các ký tự.",
        },
      },
      {
        name: "accent / color",
        type: "boolean / string",
        defaultValue: "false / undefined",
        description: {
          en: "Paints dots with --nb-accent or a custom CSS color.",
          vi: "Tô chấm bằng màu nhấn --nb-accent hoặc mã màu tùy chọn.",
        },
      },
      {
        name: "title / subtitle / unit / chartType / bars",
        type: 'string / string / string / "bars" | "wave" | "grid" / number[]',
        defaultValue: 'chartType="bars"',
        description: {
          en: "DotMatrixCard metadata header, unit suffix, and inline micro-chart.",
          vi: "Tiêu đề, phụ đề, đơn vị và biểu đồ chấm mini của DotMatrixCard.",
        },
      },
    ],
  },
  {
    name: "pixel-liquid",
    title: "Pixel Liquid Meter",
    kind: "block",
    isNew: true,
    exportsList: ["PixelLiquidMeter"],
    summary: {
      en: "Tactile dithered liquid vessel meter with animated faucet pouring, stepped wave surface, increment (+ glass), and Undo actions.",
      vi: "Bình đo chất lỏng pixel phủ họa tiết dither có vòi rót động, mặt sóng từng nấc, nút rót thêm và nút Hoàn tác.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-success", "--nb-warning", "--nb-border"],
    props: [
      {
        name: "title / subtitle / unitLabel",
        type: "string",
        defaultValue: "required: title",
        description: {
          en: "Heading, caption, and measurement unit shown beside the counter.",
          vi: "Tiêu đề, mô tả ngắn và đơn vị hiển thị cạnh bộ đếm.",
        },
      },
      {
        name: "value / defaultValue / max / onChange",
        type: "number / number / number / (v: number) => void",
        defaultValue: "0 / 0 / 8",
        description: {
          en: "Current liquid fill level, capacity maximum, and change handler.",
          vi: "Mức chất lỏng hiện tại, dung tích tối đa và callback khi thay đổi.",
        },
      },
      {
        name: "liquidTone",
        type: '"cyan" | "accent" | "success" | "warning"',
        defaultValue: '"cyan"',
        description: {
          en: "Color palette for the dithered liquid fill and pouring stream.",
          vi: "Tông màu của phần nước dither và tia rót.",
        },
      },
      {
        name: "showFaucet / incrementLabel / undoLabel",
        type: "boolean / string / string",
        defaultValue: "true",
        description: {
          en: "Controls animated pixel faucet display and button labels.",
          vi: "Bật/tắt vòi rót động và tùy chỉnh nhãn nút tăng/hoàn tác.",
        },
      },
    ],
  },
  {
    name: "pixel-folder-deck",
    title: "Pixel Folder & Card Deck",
    kind: "block",
    isNew: true,
    exportsList: ["PixelFolder", "PixelCardDeck"],
    summary: {
      en: "Tactile OS PixelFolder that opens to fan out note cards, paired with a stacked PixelCardDeck supporting click and arrow-key flipping.",
      vi: "Thư mục PixelFolder mở bung các thẻ ghi chú bên trong và bộ bài PixelCardDeck xếp chồng lật bằng chuột hoặc phím mũi tên.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-fg", "--nb-border"],
    props: [
      {
        name: "title / subtitle / itemCount / locked",
        type: "string / string / number / boolean",
        defaultValue: "required: title",
        description: {
          en: "PixelFolder tab label, subtitle, count badge, and lock indicator.",
          vi: "Nhãn thư mục, phụ đề, số lượng mục và trạng thái khóa.",
        },
      },
      {
        name: "cards / open / defaultOpen / onAdd",
        type: "PixelFolderCardItem[] / boolean / () => void",
        defaultValue: "[] / false",
        description: {
          en: "Peeked cards inside the folder, controlled open state, and add action.",
          vi: "Danh sách thẻ lộ ra khi mở thư mục và thao tác thêm mới.",
        },
      },
      {
        name: "cards (PixelCardDeck)",
        type: "PixelCardDeckItem[]",
        defaultValue: "required",
        description: {
          en: "Deck items ({ id, title, subtitle?, badge?, content }).",
          vi: "Mảng thẻ ({ id, title, subtitle?, badge?, content }).",
        },
      },
      {
        name: "index / defaultIndex / onIndexChange / loop",
        type: "number / number / (i: number) => void / boolean",
        defaultValue: "0 / 0 / undefined / true",
        description: {
          en: "Active top card index and wrap-around flipping toggle.",
          vi: "Chỉ số thẻ đang trên cùng và chế độ xoay vòng vô tận.",
        },
      },
    ],
  },
  {
    name: "control-center",
    title: "Control Center & Avatar Group",
    kind: "block",
    isNew: true,
    exportsList: ["PixelControlCenter", "AvatarGroup"],
    summary: {
      en: "Retro OS PixelControlCenter featuring a 2×2 quick-toggle grid and vertical Brightness/Volume pixel sliders, plus a stacked AvatarGroup with +N overflow.",
      vi: "Trung tâm điều khiển kiểu OS gồm lưới 2×2 nút bật/tắt nhanh và 2 thanh trượt dọc Độ sáng/Âm lượng, đi kèm AvatarGroup xếp chồng có +N và nút mời.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-accent-fg", "--nb-success", "--nb-border"],
    props: [
      {
        name: "toggles / onToggleChange",
        type: "ControlCenterToggle[] / (id, active) => void",
        defaultValue: "default 2×2",
        description: {
          en: "Quick toggle tiles (Wi-Fi, Bluetooth, DND, Airplane) and change callback.",
          vi: "Các ô bật/tắt nhanh (Wi-Fi, Bluetooth, Không làm phiền, Máy bay).",
        },
      },
      {
        name: "brightness / volume",
        type: "number (0–100)",
        defaultValue: "72 / 58",
        description: {
          en: "Values for the draggable vertical Brightness and Volume pixel sliders.",
          vi: "Giá trị cho 2 thanh trượt dọc Độ sáng và Âm lượng.",
        },
      },
      {
        name: "items / max / size",
        type: 'AvatarGroupItem[] / number / "sm" | "md" | "lg"',
        defaultValue: 'required / 4 / "md"',
        description: {
          en: "Avatar list, overflow cutoff triggering +N badge, and square size.",
          vi: "Danh sách thành viên, số hiển thị tối đa trước khi gom +N và kích thước.",
        },
      },
      {
        name: "onInvite / inviteLabel",
        type: "() => void / string",
        defaultValue: "undefined",
        description: {
          en: "Adds a crisp dashed + invite slot button beside the avatar stack.",
          vi: "Thêm nút mời thành viên nét đứt bên cạnh chồng avatar.",
        },
      },
    ],
  },
  {
    name: "pixel-flora",
    title: "Pixel Flora & Terrarium",
    kind: "block",
    isNew: true,
    exportsList: ["PixelFlora", "PixelTerrarium", "PIXEL_FLORA_NAMES", "PIXEL_FLORA_META"],
    summary: {
      en: "25 vibrant multicolor 16×16/24×24 pixel nature & critter sprites with subtle living animations, plus an interactive PixelTerrarium garden builder.",
      vi: "25 sprite thiên nhiên & sinh vật pixel đa sắc 16×16/24×24 có hoạt ảnh sống động, kèm khu vườn tương tác PixelTerrarium cho phép tự trồng cây, gọi mưa và đổi ngày/đêm.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: ["--nb-surface", "--nb-surface-alt", "--nb-accent", "--nb-border"],
    props: [
      {
        name: "name",
        type: "PixelFloraName (25 sprites)",
        defaultValue: "required",
        description: {
          en: "Sprite identifier from PIXEL_FLORA_NAMES (trees, flowers, critters, props).",
          vi: "Mã sprite trong PIXEL_FLORA_NAMES (cây, hoa, sinh vật, tiểu cảnh).",
        },
      },
      {
        name: "size / animated / title",
        type: "number / boolean / string",
        defaultValue: "32 / true / meta.label",
        description: {
          en: "Rendered pixel size, animation toggle, and accessible label.",
          vi: "Kích thước hiển thị, bật/tắt chuyển động và nhãn truy cập.",
        },
      },
      {
        name: "locale / timeOfDay / raining",
        type: '"en" | "vi" / "day" | "night" / boolean',
        defaultValue: '"en" / "day" / false',
        description: {
          en: "PixelTerrarium UI language, lighting cycle, and animated rainstorm.",
          vi: "Ngôn ngữ giao diện, chu kỳ ngày/đêm và hiệu ứng mưa của PixelTerrarium.",
        },
      },
      {
        name: "items / defaultItems / onItemsChange / maxItems",
        type: "TerrariumItem[] / number",
        defaultValue: "curated scene / 36",
        description: {
          en: "Placed sprite coordinates inside the lawn and maximum item capacity.",
          vi: "Danh sách vị trí sprite đã trồng trên bãi cỏ và giới hạn tối đa.",
        },
      },
    ],
  },
];
