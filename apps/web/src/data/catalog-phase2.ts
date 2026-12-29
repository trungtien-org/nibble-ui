import type { CatalogItem } from "./catalog";

export const PHASE2_COMPONENTS: readonly CatalogItem[] = [
  {
    name: "select",
    title: "Select",
    kind: "component",
    isNew: true,
    exportsList: [
      "Select",
      "SelectTrigger",
      "SelectValue",
      "SelectPortal",
      "SelectPositioner",
      "SelectPopup",
      "SelectItem",
      "SelectGroup",
      "SelectGroupLabel",
      "SimpleSelect",
    ],
    summary: {
      en: "Accessible pixel dropdown select powered by Base UI — use composable primitives or the one-line <SimpleSelect options={...} /> wrapper.",
      vi: "Menu chọn thả xuống pixel chuẩn truy cập trên Base UI — dùng primitive đầy đủ hoặc wrapper gọn nhẹ <SimpleSelect options={...} />.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-bevel-dark",
    ],
    props: [
      {
        name: "items",
        type: "Array<{ value: string; label: ReactNode }> | Record<string, ReactNode>",
        defaultValue: "undefined",
        description: {
          en: "Label map passed to <Select> so <SelectValue> renders the selected label immediately on mount.",
          vi: "Bản đồ nhãn truyền vào <Select> giúp <SelectValue> hiển thị đúng label ngay khi khởi tạo.",
        },
      },
      {
        name: "value",
        type: "T",
        defaultValue: "undefined",
        description: {
          en: "Controlled selected value on <Select>.",
          vi: "Giá trị đang chọn (controlled) trên <Select>.",
        },
      },
      {
        name: "defaultValue",
        type: "T",
        defaultValue: "undefined",
        description: {
          en: "Initial value for uncontrolled usage.",
          vi: "Giá trị mặc định khi dùng uncontrolled.",
        },
      },
      {
        name: "onValueChange",
        type: "(value: T | null) => void",
        defaultValue: "undefined",
        description: {
          en: "Called when the user selects an option.",
          vi: "Callback kích hoạt khi người dùng chọn một mục.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Disables opening the dropdown and dims trigger opacity.",
          vi: "Khóa tương tác mở dropdown và giảm độ đậm nút.",
        },
      },
      {
        name: "sideOffset",
        type: "number",
        defaultValue: "4",
        description: {
          en: "Gap in pixels between trigger and popup on <SelectPositioner>.",
          vi: "Khoảng cách pixel giữa nút mở và danh sách trên <SelectPositioner>.",
        },
      },
      {
        name: "SimpleSelect.options",
        type: "Array<{ value: string; label: string; disabled?: boolean; group?: string }>",
        defaultValue: "required on SimpleSelect",
        description: {
          en: "One-line data-driven wrapper automatically building items and option groups.",
          vi: "Wrapper truyền mảng dữ liệu gọn nhẹ, tự dựng item và nhóm option.",
        },
      },
      {
        name: "alignItemWithTrigger",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Aligns the active item directly over the trigger on <SelectPositioner>.",
          vi: "Căn mục đang chọn trùng lên vị trí trigger trên <SelectPositioner>.",
        },
      },
    ],
  },
  {
    name: "slider",
    title: "Slider",
    kind: "component",
    isNew: true,
    exportsList: ["Slider"],
    summary: {
      en: "Accessible pixel slider powered by Base UI with sharp square thumb, optional segmented track, and live value readout.",
      vi: "Thanh trượt pixel chuẩn truy cập trên Base UI với nút kéo vuông sắc cạnh, chế độ chia ô và hiển thị giá trị trực tiếp.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-accent",
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-bevel-light",
      "--nb-bevel-dark",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "undefined",
        description: {
          en: "Controlled numeric value.",
          vi: "Giá trị số (controlled).",
        },
      },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "min",
        description: {
          en: "Uncontrolled initial numeric value.",
          vi: "Giá trị số mặc định ban đầu.",
        },
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Called whenever the slider value changes.",
          vi: "Callback gọi mỗi khi giá trị thanh trượt thay đổi.",
        },
      },
      {
        name: "min",
        type: "number",
        defaultValue: "0",
        description: {
          en: "Minimum selectable value.",
          vi: "Giá trị nhỏ nhất.",
        },
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: {
          en: "Maximum selectable value.",
          vi: "Giá trị lớn nhất.",
        },
      },
      {
        name: "step",
        type: "number",
        defaultValue: "1",
        description: {
          en: "Step increment for drag and keyboard arrows.",
          vi: "Bước nhảy khi kéo chuột hoặc bấm mũi tên.",
        },
      },
      {
        name: "label",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Visible and accessible label rendered above the track.",
          vi: "Nhãn mô tả hiển thị phía trên thanh trượt.",
        },
      },
      {
        name: "showValue",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Displays the current numeric readout next to the label.",
          vi: "Hiện giá trị số hiện tại cạnh nhãn.",
        },
      },
      {
        name: "segmented",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Renders discrete pixel cells inside the track.",
          vi: "Chia rãnh trượt thành các ô pixel rời.",
        },
      },
      {
        name: "segments",
        type: "number",
        defaultValue: "12",
        description: {
          en: "Number of discrete cells when segmented is true.",
          vi: "Số ô pixel khi bật segmented.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Disables interaction and reduces opacity.",
          vi: "Vô hiệu hóa kéo và giảm độ đậm.",
        },
      },
    ],
  },
  {
    name: "accordion",
    title: "Accordion",
    kind: "component",
    isNew: true,
    exportsList: [
      "Accordion",
      "AccordionItem",
      "AccordionTrigger",
      "AccordionContent",
    ],
    summary: {
      en: "Accessible collapsible pixel accordion powered by Base UI with rotating ChevronDownIcon and themed frames.",
      vi: "Khối thu gọn accordion pixel chuẩn truy cập trên Base UI với mũi tên xoay và khung theo từng thời đại.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-accent",
    ],
    props: [
      {
        name: "value",
        type: "any[]",
        defaultValue: "undefined",
        description: {
          en: "Controlled array of expanded item values on <Accordion>.",
          vi: "Mảng giá trị các mục đang mở (controlled) trên <Accordion>.",
        },
      },
      {
        name: "defaultValue",
        type: "any[]",
        defaultValue: "[]",
        description: {
          en: "Initially expanded item values for uncontrolled usage.",
          vi: "Mảng các mục mở sẵn ban đầu.",
        },
      },
      {
        name: "onValueChange",
        type: "(value: any[]) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when any panel expands or collapses.",
          vi: "Callback khi có mục mở rộng hoặc thu gọn.",
        },
      },
      {
        name: "openMultiple",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Allows multiple accordion panels to remain open simultaneously.",
          vi: "Cho phép mở đồng thời nhiều mục cùng lúc.",
        },
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Disables expanding/collapsing on the root or individual <AccordionItem>.",
          vi: "Khóa đóng/mở trên toàn nhóm hoặc từng <AccordionItem>.",
        },
      },
    ],
  },
  {
    name: "tooltip",
    title: "Tooltip",
    kind: "component",
    isNew: true,
    exportsList: [
      "TooltipProvider",
      "Tooltip",
      "TooltipTrigger",
      "TooltipPortal",
      "TooltipPositioner",
      "TooltipPopup",
      "SimpleTooltip",
    ],
    summary: {
      en: "Crisp pixel tooltip powered by Base UI with composable primitives and a SimpleTooltip convenience wrapper.",
      vi: "Chú thích tooltip pixel sắc nét trên Base UI gồm đầy đủ primitive và wrapper tiện dụng SimpleTooltip.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-fg",
      "--nb-bg",
      "--nb-border",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "content",
        type: "ReactNode",
        defaultValue: "required",
        description: {
          en: "Tooltip body rendered inside TooltipPopup (on SimpleTooltip).",
          vi: "Nội dung hiển thị trong hộp tooltip (trên SimpleTooltip).",
        },
      },
      {
        name: "side",
        type: '"top" | "right" | "bottom" | "left"',
        defaultValue: '"top"',
        description: {
          en: "Preferred anchor edge for the popup.",
          vi: "Phía ưu tiên hiển thị so với phần tử gốc.",
        },
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        defaultValue: '"center"',
        description: {
          en: "Alignment along the chosen anchor edge.",
          vi: "Căn lề dọc theo cạnh được chọn.",
        },
      },
      {
        name: "sideOffset",
        type: "number",
        defaultValue: "6",
        description: {
          en: "Distance in pixels between trigger and tooltip.",
          vi: "Khoảng cách pixel giữa trigger và tooltip.",
        },
      },
      {
        name: "delay",
        type: "number",
        defaultValue: "200",
        description: {
          en: "Hover delay in milliseconds before opening.",
          vi: "Độ trễ hover (ms) trước khi hiện tooltip.",
        },
      },
      {
        name: "children",
        type: "ReactElement",
        defaultValue: "required",
        description: {
          en: "Single ReactElement trigger passed directly to Base UI's render prop.",
          vi: "Một ReactElement duy nhất làm trigger qua render prop của Base UI.",
        },
      },
    ],
  },
  {
    name: "toast",
    title: "Toast",
    kind: "component",
    isNew: true,
    exportsList: ["ToastProvider", "ToastViewport", "useToast"],
    summary: {
      en: "Accessible pixel toast notifications powered by Base UI with 4 semantic variants, close button, and optional 8-bit sound FX.",
      vi: "Thông báo toast pixel chuẩn truy cập trên Base UI với 4 biến thể màu, nút đóng và âm thanh 8-bit tùy chọn.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-fg",
      "--nb-muted",
      "--nb-accent",
      "--nb-success",
      "--nb-warning",
      "--nb-danger",
      "--nb-border",
    ],
    props: [
      {
        name: "timeout",
        type: "number",
        defaultValue: "4500",
        description: {
          en: "Default auto-dismiss duration in ms on <ToastProvider>.",
          vi: "Thời gian tự ẩn mặc định (ms) trên <ToastProvider>.",
        },
      },
      {
        name: "limit",
        type: "number",
        defaultValue: "4",
        description: {
          en: "Maximum simultaneous toasts displayed by <ToastProvider>.",
          vi: "Số lượng toast tối đa hiển thị cùng lúc.",
        },
      },
      {
        name: "closeLabel",
        type: "string",
        defaultValue: '"Close notification"',
        description: {
          en: "Accessible aria-label for each toast's close button on <ToastViewport>.",
          vi: "Nhãn aria-label cho nút đóng từng thông báo trên <ToastViewport>.",
        },
      },
      {
        name: "toast.title",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Primary heading passed to useToast().toast({ ... }).",
          vi: "Tiêu đề chính truyền vào useToast().toast({ ... }).",
        },
      },
      {
        name: "toast.description",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Supporting message shown under the title.",
          vi: "Nội dung phụ hiển thị dưới tiêu đề.",
        },
      },
      {
        name: "toast.variant",
        type: '"default" | "success" | "warning" | "danger"',
        defaultValue: '"default"',
        description: {
          en: "Semantic style preset; danger also plays the error SFX.",
          vi: "Kiểu màu ngữ nghĩa; danger phát âm thanh error 8-bit.",
        },
      },
      {
        name: "toast.duration",
        type: "number",
        defaultValue: "provider timeout",
        description: {
          en: "Per-toast auto-dismiss delay in ms (0 disables auto-dismiss).",
          vi: "Thời gian tự ẩn riêng cho toast (0 là giữ nguyên tới khi đóng).",
        },
      },
    ],
  },
  {
    name: "avatar",
    title: "Avatar",
    kind: "component",
    isNew: true,
    exportsList: ["Avatar", "AvatarImage", "AvatarFallback"],
    summary: {
      en: "Sharp square pixel avatar powered by Base UI with fallback initials and optional online/busy/offline status dot.",
      vi: "Ảnh đại diện pixel vuông sắc cạnh trên Base UI với chữ viết tắt fallback và chấm trạng thái online/busy/offline.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-success",
      "--nb-danger",
      "--nb-muted",
      "--nb-border",
    ],
    props: [
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: {
          en: "Square frame dimensions (32px / 40px / 56px).",
          vi: "Kích thước khung vuông pixel (32px / 40px / 56px).",
        },
      },
      {
        name: "status",
        type: '"online" | "busy" | "offline"',
        defaultValue: "undefined",
        description: {
          en: "Optional corner presence indicator dot.",
          vi: "Chấm trạng thái hiện diện ở góc phải dưới.",
        },
      },
      {
        name: "src / alt",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Image source and alt text passed to <AvatarImage> (renders crisp pixelated).",
          vi: "Đường dẫn và mô tả ảnh trên <AvatarImage> (render dạng pixelated).",
        },
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: "—",
        description: {
          en: "Compose <AvatarImage> and <AvatarFallback> inside <Avatar>.",
          vi: "Kết hợp <AvatarImage> và <AvatarFallback> bên trong <Avatar>.",
        },
      },
    ],
  },
  {
    name: "toggle-group",
    title: "Toggle Group",
    kind: "component",
    isNew: true,
    exportsList: ["ToggleGroup", "Toggle"],
    summary: {
      en: "Accessible single or multi-select pixel toggle group powered by Base UI with optional 8-bit toggle FX.",
      vi: "Nhóm nút bật/tắt pixel chọn đơn hoặc chọn nhiều trên Base UI kèm âm thanh toggle 8-bit tùy chọn.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-provider"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-fg",
      "--nb-muted",
      "--nb-border",
      "--nb-shadow-color",
    ],
    props: [
      {
        name: "value",
        type: "Value[]",
        defaultValue: "undefined",
        description: {
          en: "Controlled array of pressed toggle values.",
          vi: "Mảng giá trị các nút đang bật (controlled).",
        },
      },
      {
        name: "defaultValue",
        type: "Value[]",
        defaultValue: "[]",
        description: {
          en: "Initial array of pressed toggle values.",
          vi: "Mảng giá trị bật sẵn ban đầu.",
        },
      },
      {
        name: "onValueChange",
        type: "(groupValue: Value[]) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback invoked when any toggle changes state.",
          vi: "Callback khi người dùng thay đổi lựa chọn.",
        },
      },
      {
        name: "toggleMultiple",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Allows multiple items to stay pressed at once.",
          vi: "Cho phép nhấn giữ đồng thời nhiều nút.",
        },
      },
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: {
          en: "Size preset inherited by child <Toggle> items.",
          vi: "Cỡ nút áp dụng cho toàn bộ <Toggle> con.",
        },
      },
      {
        name: "sound",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Plays the 8-bit toggle synth when soundEnabled is active.",
          vi: "Phát âm toggle 8-bit khi provider bật âm thanh.",
        },
      },
    ],
  },
  {
    name: "spinner",
    title: "Spinner",
    kind: "component",
    isNew: true,
    exportsList: ["Spinner"],
    summary: {
      en: "Pure pixel loading spinner with dots, blocks, and orbit variants and full status ARIA semantics.",
      vi: "Vòng xoay tải pixel thuần CSS với 3 kiểu dots, blocks, orbit và đầy đủ ngữ nghĩa ARIA status.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles"],
    tokens: ["--nb-accent"],
    props: [
      {
        name: "variant",
        type: '"dots" | "blocks" | "orbit"',
        defaultValue: '"blocks"',
        description: {
          en: "Pixel animation style preset.",
          vi: "Kiểu hoạt ảnh pixel (3 chấm, 4 cột, hoặc quỹ đạo 3×3).",
        },
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: {
          en: "Scale of the pixel cells.",
          vi: "Kích thước các ô pixel.",
        },
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"Loading..."',
        description: {
          en: "Accessible status label announced to screen readers.",
          vi: "Nhãn trạng thái dành cho trình đọc màn hình.",
        },
      },
    ],
  },
  {
    name: "command-menu",
    title: "Command Menu",
    kind: "component",
    isNew: true,
    exportsList: [
      "CommandMenu",
      "CommandInput",
      "CommandList",
      "CommandGroup",
      "CommandItem",
      "CommandEmpty",
      "CommandSeparator",
    ],
    summary: {
      en: "Keyboard-first pixel command palette built on Base UI Dialog with live filtering, Arrow/Enter/Escape navigation, and optional Cmd/Ctrl+K shortcut.",
      vi: "Bảng lệnh pixel ưu tiên bàn phím xây trên Base UI Dialog với lọc trực tiếp, điều hướng mũi tên/Enter/Escape và phím tắt Cmd/Ctrl+K.",
    },
    dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-muted",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-border",
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        defaultValue: "undefined",
        description: {
          en: "Controlled open state on <CommandMenu>.",
          vi: "Trạng thái mở/đóng (controlled) trên <CommandMenu>.",
        },
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Initial open state for uncontrolled usage.",
          vi: "Trạng thái mở mặc định ban đầu.",
        },
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "undefined",
        description: {
          en: "Called when the command palette opens or closes.",
          vi: "Callback khi bảng lệnh mở hoặc đóng.",
        },
      },
      {
        name: "shortcut",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Enables global Cmd+K / Ctrl+K toggle shortcut.",
          vi: "Bật phím tắt toàn cục Cmd+K / Ctrl+K để mở/đóng.",
        },
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"Command Menu"',
        description: {
          en: "Accessible dialog aria-label.",
          vi: "Nhãn aria-label cho hộp thoại bảng lệnh.",
        },
      },
      {
        name: "CommandItem.onSelect",
        type: "() => void",
        defaultValue: "undefined",
        description: {
          en: "Triggered on click or Enter; automatically closes the menu.",
          vi: "Gọi khi click hoặc bấm Enter và tự đóng bảng lệnh.",
        },
      },
      {
        name: "CommandItem.shortcut",
        type: "ReactNode",
        defaultValue: "undefined",
        description: {
          en: "Optional right-aligned shortcut hint label.",
          vi: "Gợi ý phím tắt hiển thị bên phải mục lệnh.",
        },
      },
    ],
  },
];

export const PHASE2_BLOCKS: readonly CatalogItem[] = [
  {
    name: "pixel-player",
    title: "Pixel Player",
    kind: "block",
    isNew: true,
    exportsList: ["PixelPlayer"],
    summary: {
      en: "Winamp-inspired 8-bit chiptune mini player with LED/LCD readout, animated pixel bar visualizer, seek/volume controls, track list, and real Web Audio synthesis.",
      vi: "Trình phát nhạc 8-bit mini phong cách Winamp với màn LCD, visualizer cột nhảy, thanh tua/âm lượng, playlist và tổng hợp Web Audio thật.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-bg",
      "--nb-fg",
      "--nb-muted",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-border",
    ],
    props: [
      {
        name: "tracks",
        type: "readonly ChiptuneTrack[]",
        defaultValue: "CHIPTUNE_TRACKS",
        description: {
          en: "Playlist of 8-bit tracks (defaults to 3 built-in chiptune tracks).",
          vi: "Danh sách bài chiptune (mặc định 3 bản nhạc 8-bit có sẵn).",
        },
      },
      {
        name: "defaultTrackIndex",
        type: "number",
        defaultValue: "0",
        description: {
          en: "Initial track index loaded on mount.",
          vi: "Vị trí bài hát nạp sẵn khi khởi tạo.",
        },
      },
      {
        name: "autoPlay",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Attempts to start playback automatically on mount.",
          vi: "Tự động bắt đầu phát khi gắn component.",
        },
      },
      {
        name: "bars",
        type: "number",
        defaultValue: "12",
        description: {
          en: "Number of visualizer bars (clamped between 4 and 32).",
          vi: "Số cột visualizer pixel (từ 4 đến 32).",
        },
      },
      {
        name: "showTrackList",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Shows or hides the interactive playlist panel.",
          vi: "Hiện hoặc ẩn danh sách chọn bài.",
        },
      },
      {
        name: "defaultVolume",
        type: "number",
        defaultValue: "0.65",
        description: {
          en: "Initial output volume between 0 and 1.",
          vi: "Âm lượng khởi tạo từ 0 đến 1.",
        },
      },
      {
        name: "title",
        type: "string",
        defaultValue: '"PIXEL PLAYER"',
        description: {
          en: "Titlebar heading text.",
          vi: "Tiêu đề trên thanh titlebar.",
        },
      },
      {
        name: "onTrackChange",
        type: "(track: ChiptuneTrack, index: number) => void",
        defaultValue: "undefined",
        description: {
          en: "Callback invoked when switching tracks.",
          vi: "Callback gọi khi chuyển bài hát.",
        },
      },
    ],
  },
  {
    name: "inventory-grid",
    title: "Inventory Grid",
    kind: "block",
    isNew: true,
    exportsList: ["InventoryGrid"],
    summary: {
      en: "RPG equipment inventory grid with 4 rarity tiers (common, rare, epic, legendary), rarity filter bar, empty pixel slots, item detail inspector, and equip SFX.",
      vi: "Lưới túi đồ RPG với 4 độ hiếm (common, rare, epic, legendary), thanh lọc độ hiếm, ô trống pixel, khung soi chỉ số và âm thanh trang bị.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider", "pixel-icons"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-bg",
      "--nb-fg",
      "--nb-muted",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-info",
      "--nb-success",
      "--nb-border",
    ],
    props: [
      {
        name: "items",
        type: "InventoryItem[]",
        defaultValue: "required",
        description: {
          en: "List of items with id, name, rarity, icon, description, category, quantity, equipped, and stats.",
          vi: "Danh sách vật phẩm gồm id, name, rarity, icon, description, category, quantity, equipped và stats.",
        },
      },
      {
        name: "columns",
        type: "number",
        defaultValue: "4",
        description: {
          en: "Number of slot columns in the grid.",
          vi: "Số cột ô trang bị trên lưới.",
        },
      },
      {
        name: "totalSlots",
        type: "number",
        defaultValue: "auto",
        description: {
          en: "Total visible slots including dashed empty pixel placeholders.",
          vi: "Tổng số ô hiển thị bao gồm cả các ô trống viền đứt.",
        },
      },
      {
        name: "selectedId",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Controlled selected item ID shown in the detail inspector.",
          vi: "ID vật phẩm đang chọn (controlled) ở khung chi tiết.",
        },
      },
      {
        name: "defaultSelectedId",
        type: "string",
        defaultValue: "items[0]?.id",
        description: {
          en: "Initially selected item ID for uncontrolled usage.",
          vi: "ID vật phẩm chọn sẵn ban đầu.",
        },
      },
      {
        name: "onSelect",
        type: "(item: InventoryItem) => void",
        defaultValue: "undefined",
        description: {
          en: "Fired when the user clicks an inventory slot.",
          vi: "Callback khi bấm chọn một ô vật phẩm.",
        },
      },
      {
        name: "onEquip",
        type: "(item: InventoryItem) => void",
        defaultValue: "undefined",
        description: {
          en: "Shows the Equip / Unequip action button and plays equip SFX on click.",
          vi: "Hiện nút Trang bị / Gỡ bỏ và phát âm thanh equip khi bấm.",
        },
      },
      {
        name: "filterable",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Displays the rarity filter bar (All, Common, Rare, Epic, Legendary).",
          vi: "Hiện thanh lọc theo 4 độ hiếm ở đầu khung.",
        },
      },
      {
        name: "title",
        type: "string",
        defaultValue: '"INVENTORY"',
        description: {
          en: "Titlebar heading text.",
          vi: "Tiêu đề trên thanh titlebar.",
        },
      },
    ],
  },
  {
    name: "arcade-dock",
    title: "Arcade Dock",
    kind: "block",
    isNew: true,
    exportsList: ["ArcadeDock"],
    summary: {
      en: "Pixel icon launcher dock with stepped magnification (1x / 1.15x / 1.35x), crisp pixel tooltip labels, active dot indicator, keyboard navigation, and inline/bottom placement.",
      vi: "Thanh dock launcher icon pixel phóng to từng nấc (1x / 1.15x / 1.35x), tooltip nhãn pixel, chấm chỉ báo active và điều hướng bàn phím.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: [
      "--nb-surface",
      "--nb-surface-alt",
      "--nb-fg",
      "--nb-bg",
      "--nb-accent",
      "--nb-accent-fg",
      "--nb-danger",
      "--nb-muted",
      "--nb-border",
    ],
    props: [
      {
        name: "items",
        type: "ArcadeDockItem[]",
        defaultValue: "required",
        description: {
          en: "Dock entries with id, label, icon, optional badge, and disabled flag.",
          vi: "Danh sách mục dock gồm id, label, icon, badge tùy chọn và disabled.",
        },
      },
      {
        name: "activeId",
        type: "string",
        defaultValue: "undefined",
        description: {
          en: "Controlled active item ID.",
          vi: "ID mục đang kích hoạt (controlled).",
        },
      },
      {
        name: "defaultActiveId",
        type: "string",
        defaultValue: "items[0]?.id",
        description: {
          en: "Initially active item ID for uncontrolled usage.",
          vi: "ID mục kích hoạt ban đầu.",
        },
      },
      {
        name: "onSelect",
        type: "(item: ArcadeDockItem) => void",
        defaultValue: "undefined",
        description: {
          en: "Called when clicking or activating a dock item.",
          vi: "Callback khi chọn một mục trên thanh dock.",
        },
      },
      {
        name: "magnification",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Enables stepped pixel scaling (1x / 1.15x / 1.35x) on hover/focus.",
          vi: "Bật phóng to theo nấc pixel (1x / 1.15x / 1.35x) khi hover/focus.",
        },
      },
      {
        name: "position",
        type: '"inline" | "bottom"',
        defaultValue: '"inline"',
        description: {
          en: "Renders inline inside a layout or fixed at bottom center.",
          vi: "Đặt nội tuyến trong bố cục hoặc cố định ở đáy màn hình.",
        },
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: '"Arcade dock"',
        description: {
          en: "Accessible nav landmark label.",
          vi: "Nhãn aria-label cho thanh điều hướng.",
        },
      },
    ],
  },
  {
    name: "crt-overlay",
    title: "CRT Overlay",
    kind: "block",
    isNew: true,
    exportsList: ["CrtOverlay"],
    summary: {
      en: "Non-interactive CRT monitor overlay with configurable scanline intensity, phosphor tint, RGB aperture grille, subtle barrel glass curvature, vignette, and motion-safe flicker.",
      vi: "Lớp phủ màn hình CRT không chặn chuột (pointer-events-none) tùy chỉnh đường quét, ánh phosphor, lưới RGB aperture grille, độ cong mặt kính nhẹ, vignette và chống nhấp nháy theo reduced-motion.",
    },
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["nibble-styles", "nibble-provider"],
    tokens: [
      "--nb-surface",
      "--nb-bg",
      "--nb-fg",
      "--nb-border",
    ],
    props: [
      {
        name: "enabled",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Toggles the overlay on or off (returns null when false).",
          vi: "Bật hoặc tắt lớp phủ CRT.",
        },
      },
      {
        name: "intensity",
        type: '"subtle" | "medium" | "heavy"',
        defaultValue: '"medium"',
        description: {
          en: "Controls scanline, vignette, and phosphor glow alpha.",
          vi: "Điều chỉnh độ đậm của đường quét, tối góc và ánh phosphor.",
        },
      },
      {
        name: "phosphor",
        type: '"none" | "green" | "amber" | "cyan"',
        defaultValue: '"none"',
        description: {
          en: "Optional CRT monitor phosphor color cast.",
          vi: "Ánh màu màn hình phosphor cổ điển tùy chọn.",
        },
      },
      {
        name: "vignette",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Adds subtle darkened CRT tube edges.",
          vi: "Thêm viền tối nhẹ mô phỏng ống kính CRT cong.",
        },
      },
      {
        name: "curvature",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Adds subtle retro monitor glass curvature bevel and corner specular sheen.",
          vi: "Thêm độ cong mặt kính màn hình CRT cổ điển và ánh phản chiếu nhẹ ở góc.",
        },
      },
      {
        name: "apertureGrille",
        type: "boolean",
        defaultValue: "false",
        description: {
          en: "Adds subtle vertical RGB phosphor subpixel triad micro-stripes.",
          vi: "Thêm lưới sọc dọc phosphor RGB tinh tế như màn hình Trinitron.",
        },
      },
      {
        name: "flicker",
        type: "boolean",
        defaultValue: "true",
        description: {
          en: "Gentle stepped CRT flicker (automatically disabled under prefers-reduced-motion).",
          vi: "Nhấp nháy CRT rất nhẹ (tự động tắt khi hệ điều hành bật prefers-reduced-motion).",
        },
      },
      {
        name: "scope",
        type: '"container" | "fullscreen"',
        defaultValue: '"container"',
        description: {
          en: "Uses absolute positioning for a relative container or fixed fullscreen overlay.",
          vi: "Áp dụng trong khung container (absolute) hoặc toàn màn hình (fixed).",
        },
      },
    ],
  },
];
