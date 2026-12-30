import type { LocalizedText } from "./themes";
import { PHASE2_BLOCKS, PHASE2_COMPONENTS } from "./catalog-phase2";
import { PHASE4_BLOCKS, PHASE4_COMPONENTS } from "./catalog-phase4";
import { PHASE5_BLOCKS, PHASE5_COMPONENTS } from "./catalog-phase5";
import { PHASE6_BLOCKS } from "./catalog-phase6";
import { PHASE7_BLOCKS } from "./catalog-phase7";
import { PHASE8_BLOCKS } from "./catalog-phase8";
import { PHASE11_BLOCKS } from "./catalog-phase11";
import { PHASE12_BLOCKS, PHASE12_COMPONENTS } from "./catalog-phase12";
import { PHASE13_BLOCKS } from "./catalog-phase13";
import { PHASE15_COMPONENTS } from "./catalog-phase15";

export type CatalogKind = "component" | "block";

export interface PropDoc {
  name: string;
  type: string;
  defaultValue: string;
  description: LocalizedText;
}

export interface CatalogItem {
  name: string;
  title: string;
  kind: CatalogKind;
  isNew?: boolean;
  exportsList: string[];
  summary: LocalizedText;
  dependencies: string[];
  registryDependencies: string[];
  tokens: string[];
  props: PropDoc[];
}

const PHASE1_ITEMS: readonly CatalogItem[] = [
  {
    name: "button",
    title: "Button",
    kind: "component",
    exportsList: ["Button", "buttonVariants"],
    summary: {
      en: "Multi-era pixel button with mechanical press states, loading indicator, and optional 8-bit click FX.",
      vi: "Nút bấm pixel đa thời đại với hiệu ứng nhấn cơ học, trạng thái loading và âm thanh click 8-bit tùy chọn.",
    },
    dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: [
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-danger",
      "--nb-border",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "variant",
        type: '"primary" | "secondary" | "outline" | "ghost" | "danger"',
        defaultValue: '"primary"',
        description: {
          en: "Visual style preset adapting to the active theme era.",
          vi: "Kiểu hiển thị thích ứng theo thời đại theme đang chọn.",
        },
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "icon"',
        defaultValue: '"md"',
        description: {
          en: "Height, padding, and font scale of the button.",
          vi: "Chiều cao, khoảng đệm và cỡ chữ của nút bấm.",
        },
      },
      {
        name: "loading",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Shows a 3-dot blinking pixel spinner and disables clicks.",
          vi: "Hiện biểu tượng chờ 3 chấm pixel nhấp nháy và tạm khóa thao tác bấm.",
        },
      },
      {
        name: "sound",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Plays the 8-bit click synth when NibbleProvider soundEnabled is true.",
          vi: "Phát âm click 8-bit khi NibbleProvider đang bật âm thanh.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Disables button interaction and dims opacity.",
          vi: "Vô hiệu hóa nút bấm và giảm độ đậm.",
        },
      },
    ],
  },
  {
    name: "badge",
    title: "Badge",
    kind: "component",
    exportsList: ["Badge", "badgeVariants"],
    summary: {
      en: "Crisp pixel status badge supporting semantic variants across all 5 themes in light and dark modes.",
      vi: "Nhãn trạng thái pixel sắc nét với đầy đủ biến thể ngữ nghĩa trên 5 theme cả Sáng và Tối.",
    },
    dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-success",
      "--nb-warning",
      "--nb-danger",
      "--nb-border",
    ],
    props: [
      {
        name: "variant",
        type: '"default" | "accent" | "success" | "warning" | "danger" | "outline"',
        defaultValue: '"default"',
        description: {
          en: "Color tone. Success and warning automatically display a crisp pixel status dot.",
          vi: "Tông màu trạng thái. Biến thể success và warning tự hiện chấm pixel vuông.",
        },
      },
      {
        name: "className",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Additional Tailwind utility classes merged safely.",
          vi: "Class Tailwind bổ sung được gộp an toàn.",
        },
      },
    ],
  },
  {
    name: "card",
    title: "Card",
    kind: "component",
    exportsList: [
      "Card",
      "CardHeader",
      "CardTitle",
      "CardDescription",
      "CardContent",
      "CardFooter",
    ],
    summary: {
      en: "Multi-era pixel card container with default, elevated, and flat frame variants plus composable slots.",
      vi: "Khung thẻ pixel đa thời đại với 3 biến thể default, elevated, flat và các vùng header/content/footer.",
    },
    dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "variant",
        type: '"default" | "elevated" | "flat"',
        defaultValue: '"default"',
        description: {
          en: "Frame elevation style (nb-surface, nb-frame, or flat bordered box).",
          vi: "Độ nổi của khung (nb-surface, nb-frame hoặc nền phẳng có viền).",
        },
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: "—",
        description: {
          en: "Compose with CardHeader, CardTitle, CardDescription, CardContent, and CardFooter.",
          vi: "Kết hợp cùng CardHeader, CardTitle, CardDescription, CardContent và CardFooter.",
        },
      },
    ],
  },
  {
    name: "input",
    title: "Input",
    kind: "component",
    exportsList: ["Input", "inputWrapperVariants"],
    summary: {
      en: "Recessed pixel text input with leading/trailing slots, size variants, and error state styling.",
      vi: "Ô nhập liệu pixel dạng lõm (inset) có khe leading/trailing, 3 kích thước và trạng thái báo lỗi.",
    },
    dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-surface",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
      "--nb-danger",
      "--nb-bevel-dark",
    ],
    props: [
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: {
          en: "Visual height and padding preset of the input wrapper.",
          vi: "Chiều cao và khoảng đệm của khung ô nhập.",
        },
      },
      {
        name: "error",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Sets aria-invalid and highlights the pixel border with --nb-danger.",
          vi: "Gán aria-invalid và đổi viền pixel sang màu cảnh báo --nb-danger.",
        },
      },
      {
        name: "leading",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional icon or prefix placed before the input element.",
          vi: "Icon hoặc tiền tố đặt ở đầu ô nhập.",
        },
      },
      {
        name: "trailing",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional badge, icon, or action placed after the input element.",
          vi: "Badge, icon hoặc nút thao tác đặt ở cuối ô nhập.",
        },
      },
      {
        name: "clearable",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Shows a compact pixel clear button whenever the input has text.",
          vi: "Hiện nút X xóa nhanh pixel khi ô nhập đang có nội dung.",
        },
      },
      {
        name: "onClear / clearLabel",
        type: "() => void / string",
        defaultValue: 'undefined / "Clear"',
        description: {
          en: "Callback and aria-label for the built-in clear button.",
          vi: "Callback và nhãn aria-label cho nút xóa tích hợp.",
        },
      },
      {
        name: "wrapperClassName",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Extra classes applied to the recessed outer wrapper div.",
          vi: "Class bổ sung áp dụng lên lớp wrapper lõm bên ngoài.",
        },
      },
    ],
  },
  {
    name: "textarea",
    title: "Textarea",
    kind: "component",
    exportsList: ["Textarea"],
    summary: {
      en: "Recessed multi-line pixel textarea with error state and configurable resize behavior.",
      vi: "Vùng nhập văn bản nhiều dòng dạng lõm với trạng thái báo lỗi và tùy chọn kéo giãn.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-surface",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
      "--nb-danger",
    ],
    props: [
      {
        name: "error",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Marks the field invalid and tints border/focus ring with --nb-danger.",
          vi: "Đánh dấu không hợp lệ và tô viền bằng màu --nb-danger.",
        },
      },
      {
        name: "resize",
        type: '"none" | "vertical"',
        defaultValue: '"vertical"',
        description: {
          en: "Controls whether users can resize vertically.",
          vi: "Cho phép hoặc khóa kéo giãn theo chiều dọc.",
        },
      },
      {
        name: "showCount",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Displays a live character counter (len or len/maxLength) beneath the field.",
          vi: "Hiển thị bộ đếm ký tự trực tiếp (len hoặc len/maxLength) bên dưới.",
        },
      },
      {
        name: "autoResize",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Automatically expands height to fit multi-line text content.",
          vi: "Tự động giãn chiều cao vừa khít nội dung nhiều dòng.",
        },
      },
      {
        name: "rows",
        type: "number",
        defaultValue: "4",
        description: {
          en: "Initial visible line count.",
          vi: "Số dòng hiển thị ban đầu.",
        },
      },
    ],
  },
  {
    name: "checkbox",
    title: "Checkbox",
    kind: "component",
    exportsList: ["Checkbox"],
    summary: {
      en: "Accessible pixel checkbox powered by Base UI with crisp CheckIcon mark, indeterminate state, and 8-bit toggle FX.",
      vi: "Ô đánh dấu pixel chuẩn truy cập xây trên Base UI với CheckIcon sắc nét, trạng thái indeterminate và âm thanh 8-bit.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-surface",
      "--nb-border",
      "--nb-fg",
    ],
    props: [
      {
        name: "checked",
        type: "boolean",
        defaultValue: "undefined",
        description: {
          en: "Controlled checked state.",
          vi: "Trạng thái đã chọn (chế độ controlled).",
        },
      },
      {
        name: "defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Initial state for uncontrolled usage.",
          vi: "Trạng thái mặc định khi dùng uncontrolled.",
        },
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when the user toggles the checkbox.",
          vi: "Callback kích hoạt khi người dùng thay đổi trạng thái.",
        },
      },
      {
        name: "indeterminate",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Displays a crisp horizontal pixel bar for partial selection.",
          vi: "Hiện thanh ngang pixel biểu thị trạng thái chọn một phần.",
        },
      },
      {
        name: "label",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional inline label wrapped in a clickable <label>.",
          vi: "Nhãn văn bản hoặc phần tử đi kèm có thể bấm để toggle.",
        },
      },
      {
        name: "sound",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Plays the 8-bit toggle sound when soundEnabled is active.",
          vi: "Phát âm thanh toggle 8-bit khi provider bật SFX.",
        },
      },
    ],
  },
  {
    name: "switch",
    title: "Switch",
    kind: "component",
    exportsList: ["Switch"],
    summary: {
      en: "Accessible mechanical pixel toggle switch powered by Base UI with stepped thumb motion and 8-bit toggle FX.",
      vi: "Công tắc gạt pixel cơ học xây trên Base UI với chuyển động bậc thang và âm thanh 8-bit.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: [
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-surface",
      "--nb-border",
      "--nb-bevel-light",
      "--nb-bevel-dark",
    ],
    props: [
      {
        name: "checked",
        type: "boolean",
        defaultValue: "undefined",
        description: {
          en: "Controlled toggle state.",
          vi: "Trạng thái bật/tắt (chế độ controlled).",
        },
      },
      {
        name: "defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Initial uncontrolled state.",
          vi: "Trạng thái mặc định ban đầu.",
        },
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Called when the switch state changes.",
          vi: "Callback khi công tắc chuyển đổi trạng thái.",
        },
      },
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: {
          en: "Track and thumb dimensions.",
          vi: "Kích thước rãnh gạt và nút gạt.",
        },
      },
      {
        name: "label",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional inline label beside the toggle.",
          vi: "Nhãn văn bản hiển thị cạnh công tắc.",
        },
      },
      {
        name: "sound",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Plays the 8-bit toggle synth when soundEnabled is true.",
          vi: "Phát âm thanh toggle 8-bit khi bật SFX.",
        },
      },
    ],
  },
  {
    name: "tabs",
    title: "Tabs",
    kind: "component",
    exportsList: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
    summary: {
      en: "Accessible pixel tabs built on Base UI with distinct active tab elevation across all 5 themes.",
      vi: "Hệ thống tab pixel chuẩn truy cập xây trên Base UI với tab đang chọn nổi bật trên cả 5 theme.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "value",
        type: "string | number",
        defaultValue: "undefined",
        description: {
          en: "Controlled active tab value on <Tabs>.",
          vi: "Giá trị tab đang kích hoạt (controlled) trên <Tabs>.",
        },
      },
      {
        name: "defaultValue",
        type: "string | number",
        defaultValue: "undefined",
        description: {
          en: "Initial active tab value for uncontrolled usage.",
          vi: "Giá trị tab mặc định ban đầu.",
        },
      },
      {
        name: "onValueChange",
        type: "(value: any) => void",
        defaultValue: "undefined",
        description: {
          en: "Called when the selected tab changes.",
          vi: "Callback khi chuyển sang tab khác.",
        },
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: {
          en: "Keyboard arrow navigation orientation.",
          vi: "Hướng điều hướng bằng phím mũi tên.",
        },
      },
    ],
  },
  {
    name: "dialog",
    title: "Dialog",
    kind: "component",
    exportsList: [
      "Dialog",
      "DialogTrigger",
      "DialogPortal",
      "DialogBackdrop",
      "DialogPopup",
      "DialogHeader",
      "DialogTitle",
      "DialogDescription",
      "DialogFooter",
      "DialogClose",
    ],
    summary: {
      en: "Accessible modal dialog powered by Base UI using Nibble pixel frames, themed titlebar, and crisp close button.",
      vi: "Hộp thoại modal chuẩn truy cập trên Base UI với khung pixel, thanh tiêu đề theo theme và nút đóng sắc nét.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-border",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        defaultValue: "undefined",
        description: {
          en: "Controlled open state on <Dialog>.",
          vi: "Trạng thái mở/đóng (controlled) trên <Dialog>.",
        },
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback fired when opening or dismissing the modal.",
          vi: "Callback khi hộp thoại mở hoặc đóng.",
        },
      },
      {
        name: "showClose",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Prop on <DialogHeader> to show or hide the built-in close button.",
          vi: "Prop trên <DialogHeader> để hiện/ẩn nút đóng tích hợp.",
        },
      },
      {
        name: "closeLabel",
        type: "string",
        defaultValue: '"Close"',
        description: {
          en: "Accessible aria-label for the built-in close button.",
          vi: "Nhãn aria-label cho nút đóng ở thanh tiêu đề.",
        },
      },
    ],
  },
  {
    name: "progress",
    title: "Progress",
    kind: "component",
    exportsList: ["Progress"],
    summary: {
      en: "Segmented or continuous pixel progress bar with semantic variants and full progressbar ARIA attributes.",
      vi: "Thanh tiến độ pixel chia ô hoặc liền mạch với màu ngữ nghĩa và đầy đủ thuộc tính ARIA progressbar.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-accent",
      "--nb-success",
      "--nb-warning",
      "--nb-danger",
      "--nb-surface-alt",
      "--nb-border",
    ],
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Current progress value (automatically clamped to 0..max).",
          vi: "Giá trị tiến độ hiện tại (tự giới hạn trong khoảng 0..max).",
        },
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: {
          en: "Maximum progress value.",
          vi: "Giá trị tối đa của thanh tiến độ.",
        },
      },
      {
        name: "segments",
        type: "number",
        defaultValue: "12",
        description: {
          en: "Number of discrete pixel cells when segmented is true.",
          vi: "Số ô pixel rời khi bật chế độ chia ô (segmented).",
        },
      },
      {
        name: "segmented",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Renders discrete pixel blocks instead of a continuous fill.",
          vi: "Hiển thị dạng từng ô pixel rời thay vì dải liền mạch.",
        },
      },
      {
        name: "variant",
        type: '"accent" | "success" | "warning" | "danger"',
        defaultValue: '"accent"',
        description: {
          en: "Semantic fill token color.",
          vi: "Biến thể màu ngữ nghĩa của phần đã lấp đầy.",
        },
      },
      {
        name: "showValue",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Displays the rounded percentage readout above the bar.",
          vi: "Hiện phần trăm đã làm tròn phía trên thanh.",
        },
      },
      {
        name: "label",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Visible accessible label linked via aria-labelledby.",
          vi: "Nhãn mô tả hiển thị phía trên và liên kết qua aria-labelledby.",
        },
      },
    ],
  },
  {
    name: "kbd",
    title: "Kbd",
    kind: "component",
    exportsList: ["Kbd", "kbdVariants"],
    summary: {
      en: "Raised mechanical pixel keycap indicator with 3D light-dark bevels.",
      vi: "Phím tắt keycap pixel nổi khối với viền bevel sáng-tối 3D.",
    },
    dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-surface",
      "--nb-fg",
      "--nb-border",
      "--nb-bevel-light",
      "--nb-bevel-dark",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: {
          en: "Keycap height, border thickness, and font size.",
          vi: "Chiều cao phím, độ dày cạnh đáy và cỡ chữ.",
        },
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: "—",
        description: {
          en: "Shortcut label such as ⌘K, Enter, or Esc.",
          vi: "Ký hiệu phím tắt như ⌘K, Enter hoặc Esc.",
        },
      },
    ],
  },
  {
    name: "pixel-window",
    title: "Pixel Window",
    kind: "block",
    exportsList: ["PixelWindow"],
    summary: {
      en: "Retro OS window frame with minimize, maximize/restore, close/reopen, optional menuBar, and statusBar across all 5 pixel themes.",
      vi: "Cửa sổ OS retro có thu gọn (_), phóng to/khôi phục (□), đóng/mở lại (×), menuBar và statusBar trên cả 5 theme.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-border",
      "--nb-danger",
    ],
    props: [
      {
        name: "title",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Window title shown in the themed titlebar and aria-label.",
          vi: "Tiêu đề cửa sổ trên thanh titlebar và aria-label.",
        },
      },
      {
        name: "icon",
        type: "ReactNode",
        defaultValue: "<FolderIcon />",
        description: {
          en: "Leading icon in the titlebar. Pass null to hide it.",
          vi: "Icon bên trái tiêu đề. Truyền null để ẩn.",
        },
      },
      {
        name: "minimizable",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows the minimize (_) control button.",
          vi: "Hiện nút thu gọn (_) chỉ còn thanh tiêu đề.",
        },
      },
      {
        name: "maximizable",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows the maximize/restore (□) control button.",
          vi: "Hiện nút phóng to/khôi phục (□).",
        },
      },
      {
        name: "closable",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows the close (×) button. Without onClose, renders a built-in Reopen pill.",
          vi: "Hiện nút đóng (×). Nếu không truyền onClose, tự hiện nút mở lại.",
        },
      },
      {
        name: "defaultMinimized",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Starts the window collapsed to its titlebar.",
          vi: "Khởi tạo cửa sổ ở trạng thái thu gọn.",
        },
      },
      {
        name: "defaultMaximized",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Starts the window expanded to the viewport overlay.",
          vi: "Khởi tạo cửa sổ ở trạng thái phóng to.",
        },
      },
      {
        name: "menuBar",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional command strip rendered beneath the titlebar.",
          vi: "Thanh menu tùy chọn nằm ngay dưới titlebar.",
        },
      },
      {
        name: "statusBar",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional footer strip inside the window.",
          vi: "Thanh trạng thái tùy chọn ở đáy cửa sổ.",
        },
      },
      {
        name: "onClose",
        type: "() => void",
        defaultValue: "undefined",
        description: {
          en: "Optional custom close handler overriding built-in hide/reopen state.",
          vi: "Callback đóng cửa sổ tùy chỉnh (ghi đè cơ chế tự ẩn/mở lại).",
        },
      },
    ],
  },
  {
    name: "rpg-dialog",
    title: "RPG Dialog & Menu",
    kind: "block",
    exportsList: ["RpgDialog", "RpgMenu", "RpgGloveCursor"],
    summary: {
      en: "16-bit JRPG dialogue box and FFVII-inspired RpgMenu with glowing pixel pointing glove cursor, party HP/MP/ATB status gauges, typewriter reveal, and Web Audio SFX.",
      vi: "Hộp hội thoại JRPG 16-bit & RpgMenu kiểu FFVII với con trỏ găng tay pixel phát sáng, bảng trạng thái HP/MP/ATB, hiệu ứng typewriter và âm thanh Web Audio.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-fg",
      "--nb-border",
    ],
    props: [
      {
        name: "speaker",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Character nameplate rendered atop the dialogue frame.",
          vi: "Tên nhân vật nổi phía trên khung hội thoại.",
        },
      },
      {
        name: "text",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Dialogue text revealed character-by-character via typewriter timer.",
          vi: "Nội dung hội thoại hiện dần từng ký tự theo hiệu ứng typewriter.",
        },
      },
      {
        name: "portrait",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Custom pixel SVG or element placed inside the portrait frame.",
          vi: "Hình SVG pixel hoặc element tùy chỉnh trong khung chân dung.",
        },
      },
      {
        name: "portraitEmoji",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Fallback emoji rendered when portrait is not provided.",
          vi: "Emoji hiển thị thay thế nếu không truyền portrait.",
        },
      },
      {
        name: "speed",
        type: "number",
        defaultValue: "24",
        description: {
          en: "Milliseconds per revealed character. Set 0 to reveal immediately.",
          vi: "Thời gian (ms) mỗi ký tự. Đặt 0 để hiện toàn bộ ngay lập tức.",
        },
      },
      {
        name: "choices",
        type: "RpgDialogChoice[]",
        defaultValue: "undefined",
        description: {
          en: "Branching options ({ id, label, disabled? }) shown once typing completes.",
          vi: "Danh sách lựa chọn rẽ nhánh hiện ra sau khi gõ xong dòng thoại.",
        },
      },
      {
        name: "onSelectChoice",
        type: "(choiceId: string) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when a choice is selected via click or Arrow + Enter.",
          vi: "Callback khi chọn nhánh bằng chuột hoặc phím mũi tên + Enter.",
        },
      },
      {
        name: "onComplete",
        type: "() => void",
        defaultValue: "undefined",
        description: {
          en: "Fired once after the current line finishes revealing.",
          vi: "Callback kích hoạt khi dòng thoại hiện xong toàn bộ ký tự.",
        },
      },
      {
        name: "onAdvance",
        type: "() => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when clicking or pressing Enter/Space after completion (without choices).",
          vi: "Callback khi bấm hoặc nhấn Enter/Space để qua câu tiếp (khi không có lựa chọn).",
        },
      },
      {
        name: "showContinueArrow",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows blinking continue chevron when finished without choices.",
          vi: "Hiện mũi tên nhấp nháy báo tiếp tục ở góc phải dưới.",
        },
      },
    ],
  },
  {
    name: "stat-bar",
    title: "Stat Bar",
    kind: "block",
    exportsList: ["StatBar"],
    summary: {
      en: "Segmented pixel HP/MP/XP/custom meter with automatic low-threshold warning color and stepped pixel blink.",
      vi: "Thanh chỉ số pixel HP/MP/XP/tùy chỉnh chia ô tự đổi màu cảnh báo và nhấp nháy khi xuống dưới ngưỡng thấp.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-success",
      "--nb-info",
      "--nb-warning",
      "--nb-danger",
      "--nb-accent",
      "--nb-surface-alt",
      "--nb-muted",
    ],
    props: [
      {
        name: "label",
        type: "string",
        defaultValue: "required",
        description: {
          en: "Short uppercase metric label such as HP, MP, or XP.",
          vi: "Nhãn chỉ số ngắn như HP, MP hoặc XP.",
        },
      },
      {
        name: "value",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Current stat value (clamped between 0 and max).",
          vi: "Giá trị hiện tại (tự giới hạn từ 0 đến max).",
        },
      },
      {
        name: "max",
        type: "number",
        defaultValue: "required",
        description: {
          en: "Maximum stat value.",
          vi: "Giá trị tối đa.",
        },
      },
      {
        name: "kind",
        type: '"hp" | "mp" | "xp" | "custom"',
        defaultValue: '"custom"',
        description: {
          en: "Selects default pixel icon and semantic color. XP never blinks low.",
          vi: "Chọn icon pixel và màu ngữ nghĩa mặc định. Loại XP không nhấp nháy cảnh báo.",
        },
      },
      {
        name: "segments",
        type: "number",
        defaultValue: "10",
        description: {
          en: "Number of discrete pixel bar segments.",
          vi: "Số ô pixel chia trên thanh chỉ số.",
        },
      },
      {
        name: "lowThreshold",
        type: "number",
        defaultValue: "0.25",
        description: {
          en: "Ratio (0..1) at or below which danger color and nb-blink-low trigger.",
          vi: "Tỉ lệ (0..1) để kích hoạt màu cảnh báo và hiệu ứng nhấp nháy.",
        },
      },
      {
        name: "icon",
        type: "ReactNode",
        defaultValue: "auto",
        description: {
          en: "Custom leading icon. Pass null to remove the default icon.",
          vi: "Icon tùy chỉnh bên trái nhãn. Truyền null để ẩn icon mặc định.",
        },
      },
      {
        name: "showNumbers",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows the numeric value/max readout on the right.",
          vi: "Hiện bộ số value/max bên phải thanh.",
        },
      },
    ],
  },
  {
    name: "retro-terminal",
    title: "Retro Terminal",
    kind: "block",
    exportsList: ["RetroTerminal"],
    summary: {
      en: "CRT scanline terminal window with interactive command execution, arrow-key history, blinking block cursor, built-in commands, and quick log copy.",
      vi: "Cửa sổ terminal CRT có lớp quét scanline, chạy lệnh tương tác, lịch sử mũi tên lên/xuống, con trỏ khối nhấp nháy và nút sao chép log.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-border",
      "--nb-font-mono",
    ],
    props: [
      {
        name: "title",
        type: "string",
        defaultValue: '"NIBBLE TERMINAL"',
        description: {
          en: "Titlebar text displayed above the CRT viewport.",
          vi: "Tiêu đề trên thanh titlebar của terminal.",
        },
      },
      {
        name: "prompt",
        type: "string",
        defaultValue: '"nibble@pixel:~$"',
        description: {
          en: "Prefix string rendered before every command line.",
          vi: "Chuỗi dấu nhắc hiển thị trước mỗi dòng lệnh.",
        },
      },
      {
        name: "initialLines",
        type: "RetroTerminalLine[]",
        defaultValue: "boot banner",
        description: {
          en: "Initial array of { id?, type, text } lines shown on boot.",
          vi: "Danh sách các dòng khởi động { id?, type, text }.",
        },
      },
      {
        name: "onCommand",
        type: "(command: string) => string | string[] | void",
        defaultValue: "built-in shell",
        description: {
          en: "Custom command handler. Omit to use built-in help, theme, about, clear, date, whoami.",
          vi: "Hàm xử lý lệnh tùy chỉnh. Bỏ trống để dùng bộ lệnh mặc định (help, theme, about, clear...).",
        },
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Enables command input row, blinking block cursor, and arrow-key history.",
          vi: "Bật/tắt ô nhập lệnh, con trỏ nhấp nháy và lịch sử lệnh.",
        },
      },
      {
        name: "copyable",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Displays the quick Copy log button in the titlebar.",
          vi: "Hiện nút sao chép toàn bộ log ở thanh titlebar.",
        },
      },
      {
        name: "crt",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Applies the scoped .nb-crt scanline overlay on the dark screen.",
          vi: "Áp dụng lớp phủ scanline CRT lên màn hình terminal.",
        },
      },
    ],
  },
];

export const BASE_COMPONENTS: readonly CatalogItem[] = [
  ...PHASE1_ITEMS.filter((item) => item.kind === "component"),
  ...PHASE2_COMPONENTS.map((item) => ({ ...item, isNew: false })),
  ...PHASE4_COMPONENTS.map((item) => ({ ...item, isNew: false })),
  ...PHASE5_COMPONENTS.map((item) => ({ ...item, isNew: false })),
  ...PHASE12_COMPONENTS.map((item) => ({ ...item, isNew: false })),
  ...PHASE15_COMPONENTS,
];

export const SIGNATURE_BLOCKS: readonly CatalogItem[] = [
  ...PHASE1_ITEMS.filter((item) => item.kind === "block"),
  ...PHASE2_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE4_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE5_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE6_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE7_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE8_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE11_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE12_BLOCKS.map((item) => ({ ...item, isNew: false })),
  ...PHASE13_BLOCKS.map((item) => ({ ...item, isNew: false })),
];

export const CATALOG_ITEMS: readonly CatalogItem[] = [
  ...BASE_COMPONENTS,
  ...SIGNATURE_BLOCKS,
];

export function getCatalogItem(name: string): CatalogItem | undefined {
  return CATALOG_ITEMS.find((item) => item.name === name);
}
